import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { Easing, FadeIn, ReduceMotion, RollInRight, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L26 (Homotecia). Mecánicas propias: arrastrar el centro O hasta que la imagen calce
 * en un marco (los rayos salen de O), clavar la imagen de un punto en una cuadrícula con el centro
 * fuera del origen, y elegir la razón k que lleva la figura a su sombra: la figura viaja por los
 * rayos y, si k es negativo, cruza el centro y se da vuelta.
 */

const colors = Colors.dark;
const C_ORIG = '#22d3ee';
const C_IMG = '#fbbf24';
const C_O = '#f472b6';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const C_GUIA = '#f8fafc';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

type Punto = { x: number; y: number };

// ─── Intro: mover el centro O ────────────────────────────────────────────────────────────

const COLS = 14;
const FILAS = 10;
const ORIGINAL: Punto[] = [
  { x: 5, y: 3 },
  { x: 7, y: 3 },
  { x: 5, y: 5 },
];
const K_INTRO = 2;
const O_META = { x: 2, y: 1 };
const MARCO = ORIGINAL.map((p) => ({ x: O_META.x + K_INTRO * (p.x - O_META.x), y: O_META.y + K_INTRO * (p.y - O_META.y) }));
// O solo llega hasta donde la imagen sigue entera dentro de la cuadrícula (0 ≤ 2·v − O ≤ borde).
const O_MIN_X = Math.max(0, Math.max(...ORIGINAL.map((p) => K_INTRO * p.x - COLS)) / (K_INTRO - 1));
const O_MAX_X = Math.min(COLS, Math.min(...ORIGINAL.map((p) => K_INTRO * p.x)) / (K_INTRO - 1));
const O_MIN_Y = Math.max(0, Math.max(...ORIGINAL.map((p) => K_INTRO * p.y - FILAS)) / (K_INTRO - 1));
const O_MAX_Y = Math.min(FILAS, Math.min(...ORIGINAL.map((p) => K_INTRO * p.y)) / (K_INTRO - 1));

const PISTAS_INTRO = [
  'Pista: cada línea rosada sale de O, pasa por una esquina celeste y llega a una amarilla. Con k = 2, la amarilla queda al doble de distancia de O que la celeste.',
  'Pista: une una esquina del marco con la esquina celeste que le corresponde y sigue de largo. O tiene que estar en esa línea, detrás del triángulo celeste.',
  'Pista: haz lo mismo con otra esquina. O está donde se cruzan las dos líneas.',
];
// Línea guía: sale de una esquina del marco, pasa por su esquina original y sigue un poco más allá de O.
const guia = (i: number) => {
  const m = MARCO[i];
  const o = ORIGINAL[i];
  return { de: m, a: { x: m.x + 2.3 * (o.x - m.x), y: m.y + 2.3 * (o.y - m.y) } };
};

/** Fase Descubrir: con k = 2, la imagen se mueve cuando se mueve O. Hay que calzarla en el marco. */
export function EscenaCentroHomotecia({ onMeta }: { onMeta: () => void }) {
  const [ancho, setAncho] = useState(0);
  const [O, setO] = useState<Punto>({ x: 9, y: 6 });
  const metaAvisada = useRef(false);
  const [soltadas, setSoltadas] = useState(0);
  const [pedidas, setPedidas] = useState(0);
  const ultimo = useSharedValue(9 * 100 + 6);
  const completo = O.x === O_META.x && O.y === O_META.y;
  // Las pistas se abren solas cada dos intentos fallidos, o antes si el alumno las pide.
  const nivelPista = completo ? 0 : Math.min(PISTAS_INTRO.length, Math.max(pedidas, Math.floor(soltadas / 2)));

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const u = Math.max(10, Math.min((ancho - 20) / COLS, 26));
  const x0 = (ancho - COLS * u) / 2;
  const y0 = 12;
  const alto = FILAS * u + 24;
  const px = (p: Punto) => ({ x: x0 + p.x * u, y: y0 + p.y * u });
  const imagen = ORIGINAL.map((p) => ({ x: O.x + K_INTRO * (p.x - O.x), y: O.y + K_INTRO * (p.y - O.y) }));
  const puntos = (lista: Punto[]) => lista.map((p) => `${px(p).x},${px(p).y}`).join(' ');

  // Una vez calzado en el marco, O queda fijo.
  const fijar = (x: number, y: number) => setO((prev) => (prev.x === O_META.x && prev.y === O_META.y ? prev : { x, y }));
  const mover = (fx: number, fy: number) => {
    'worklet';
    const x = Math.max(O_MIN_X, Math.min(O_MAX_X, Math.round((fx - x0) / u)));
    const y = Math.max(O_MIN_Y, Math.min(O_MAX_Y, Math.round((fy - y0) / u)));
    if (x * 100 + y !== ultimo.get()) {
      ultimo.set(x * 100 + y);
      scheduleOnRN(fijar, x, y);
    }
  };
  const soltar = () => setSoltadas((n) => n + 1);
  const pan = Gesture.Pan()
    .activeOffsetX([-3, 3])
    .activeOffsetY([-3, 3])
    .onStart((e) => mover(e.x, e.y))
    .onUpdate((e) => mover(e.x, e.y))
    .onEnd(() => scheduleOnRN(soltar));
  const toque = Gesture.Tap().onEnd((e) => {
    mover(e.x, e.y);
    scheduleOnRN(soltar);
  });
  const gesto = Gesture.Exclusive(pan, toque);

  const pO = px(O);

  return (
    <Tarjeta logrado={completo}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={gesto}>
          <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                {Array.from({ length: COLS + 1 }, (_, i) => (
                  <Line key={`v${i}`} x1={x0 + i * u} y1={y0} x2={x0 + i * u} y2={y0 + FILAS * u} stroke="#1e293b" strokeWidth={1} />
                ))}
                {Array.from({ length: FILAS + 1 }, (_, j) => (
                  <Line key={`h${j}`} x1={x0} y1={y0 + j * u} x2={x0 + COLS * u} y2={y0 + j * u} stroke="#1e293b" strokeWidth={1} />
                ))}
                <Polygon points={puntos(MARCO)} fill="none" stroke={completo ? C_OK : C_K} strokeWidth={2.5} strokeDasharray="6 5" />
                {imagen.map((q, i) => {
                  const b = px(q);
                  return <Line key={`r${i}`} x1={pO.x} y1={pO.y} x2={b.x} y2={b.y} stroke={C_O} strokeWidth={1.2} strokeDasharray="4 4" />;
                })}
                <Polygon points={puntos(imagen)} fill={`${C_IMG}44`} stroke={C_IMG} strokeWidth={2.5} />
                <Polygon points={puntos(ORIGINAL)} fill={`${C_ORIG}55`} stroke={C_ORIG} strokeWidth={2.5} />
                {[0, 1]
                  .filter((i) => nivelPista >= i + 2)
                  .map((i) => {
                    const g = guia(i);
                    const de = px(g.de);
                    const a = px(g.a);
                    const o = px(ORIGINAL[i]);
                    return (
                      <G key={`g${i}`}>
                        <Line x1={de.x} y1={de.y} x2={a.x} y2={a.y} stroke={C_GUIA} strokeWidth={2} strokeDasharray="7 4" />
                        <Circle cx={de.x} cy={de.y} r={5} fill={C_GUIA} />
                        <Circle cx={o.x} cy={o.y} r={5} fill={C_GUIA} />
                      </G>
                    );
                  })}
                <Circle cx={pO.x} cy={pO.y} r={12} fill={C_O} stroke="#ffffff" strokeWidth={2.5} />
                <SvgText x={pO.x} y={pO.y + 4} fill="#0B1020" fontSize={12} fontWeight="bold" textAnchor="middle">
                  O
                </SvgText>
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.leyenda}>
        <Chip color={C_ORIG} texto="Original" />
        <Chip color={C_IMG} texto="Imagen (k = 2)" />
        <Chip color={C_K} texto="Marco" />
      </View>
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'Cada vértice de la imagen está en la recta que sale de O y pasa por el vértice original, al doble de distancia de O.'
          : 'Arrastra o toca para mover el centro O. Haz que la imagen amarilla calce en el marco punteado.'}
      </Text>
      {nivelPista > 0 && (
        <Animated.Text key={nivelPista} entering={FadeIn.duration(300).reduceMotion(RM)} style={styles.pista}>
          {PISTAS_INTRO[nivelPista - 1]}
        </Animated.Text>
      )}
      {!completo && nivelPista < PISTAS_INTRO.length && (
        <BotonMarca texto="Ver una pista" icono="bulb-outline" compacto onPress={() => setPedidas(nivelPista + 1)} />
      )}
    </Tarjeta>
  );
}

function Chip({ color, texto }: { color: string; texto: string }) {
  return (
    <View style={[styles.chip, { borderColor: color }]}>
      <Text style={[styles.chipTxt, { color }]}>{texto}</Text>
    </View>
  );
}

// ─── Paso: clavar la imagen en la cuadrícula ─────────────────────────────────────────────

const GX = 10;
const GY = 7;
const O_PASO: Punto = { x: 1, y: 1 };
const K_PASO = 2;
const PUNTOS_PASO = [
  { nombre: 'P', p: { x: 3, y: 2 } },
  { nombre: 'Q', p: { x: 2, y: 3 } },
];
const imagenDe = (p: Punto): Punto => ({ x: O_PASO.x + K_PASO * (p.x - O_PASO.x), y: O_PASO.y + K_PASO * (p.y - O_PASO.y) });
const AnimatedLine = Animated.createAnimatedComponent(Line);

function Elastico({ de, a, tendido }: { de: Punto; a: Punto; tendido: boolean }) {
  const p = useSharedValue(tendido ? 1 : 0);
  useEffect(() => {
    p.set(withTiming(1, { duration: 650, easing: EASE_IN_OUT, reduceMotion: RM }));
  }, [p]);
  const props = useAnimatedProps(() => ({ x2: de.x + (a.x - de.x) * p.get(), y2: de.y + (a.y - de.y) * p.get() }));
  return <AnimatedLine x1={de.x} y1={de.y} animatedProps={props} stroke={C_O} strokeWidth={2} strokeDasharray="5 4" />;
}

/** Salto en escalera: primero en horizontal y después en vertical, con lo que avanza en cada eje. */
function Escalon({
  de,
  d,
  px,
  color,
  punteado = false,
  etiquetas = true,
  arriba = false,
}: {
  de: Punto;
  d: Punto;
  px: (p: Punto) => Punto;
  color: string;
  punteado?: boolean;
  etiquetas?: boolean;
  arriba?: boolean;
}) {
  const a = px(de);
  const b = px({ x: de.x + d.x, y: de.y });
  const c = px({ x: de.x + d.x, y: de.y + d.y });
  return (
    <G>
      <Path
        d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinejoin="round"
        strokeDasharray={punteado ? '6 4' : undefined}
      />
      {etiquetas && (
        <>
          <SvgText x={(a.x + b.x) / 2} y={arriba ? a.y - 7 : a.y + 15} fill={color} fontSize={12} fontWeight="bold" textAnchor="middle">
            +{d.x} →
          </SvgText>
          <SvgText x={b.x + 6} y={(b.y + c.y) / 2 + 4} fill={color} fontSize={12} fontWeight="bold">
            +{d.y} ↑
          </SvgText>
        </>
      )}
    </G>
  );
}

/** Centro O = (1, 1), k = 2: P(3, 2) → P'(5, 3) y Q(2, 3) → Q'(3, 5). No basta con multiplicar por 2. */
export function EscenaClavarImagen({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [hechos, setHechos] = useState(acertado ? PUNTOS_PASO.length : 0);
  const [marca, setMarca] = useState<Punto | null>(null);
  // Errores en el punto actual: con 1 aparece la recta desde O, con 2 el segundo salto.
  const [errores, setErrores] = useState(0);
  const logrado = hechos >= PUNTOS_PASO.length;
  const actual = PUNTOS_PASO[hechos];
  const salto = actual ? { x: actual.p.x - O_PASO.x, y: actual.p.y - O_PASO.y } : null;
  const u = Math.max(10, Math.min((ancho - 40) / GX, 32));
  const x0 = 26;
  const yBase = 14 + GY * u;
  const alto = yBase + 26;
  const px = (p: Punto) => ({ x: x0 + p.x * u, y: yBase - p.y * u });

  const tocar = (lx: number, ly: number) => {
    if (logrado) return;
    const punto = PUNTOS_PASO[hechos];
    if (!punto) return;
    const x = Math.round((lx - x0) / u);
    const y = Math.round((yBase - ly) / u);
    if (x < 0 || x > GX || y < 0 || y > GY) return;
    const meta = imagenDe(punto.p);
    setMarca({ x, y });
    if (x === meta.x && y === meta.y) {
      setMarca(null);
      setErrores(0);
      const n = hechos + 1;
      setHechos(n);
      if (n === PUNTOS_PASO.length) onCompletado();
      return;
    }
    const { nombre, p } = punto;
    setErrores((n) => n + 1);
    if (x === K_PASO * p.x && y === K_PASO * p.y) {
      onError(
        `Multiplicaste las coordenadas de ${nombre} por 2, pero eso solo funciona si el centro es (0, 0). Aquí hay que partir desde O = (1, 1) y dar dos veces el salto de O a ${nombre}.`,
      );
      return;
    }
    // ¿Está en la recta O → P?
    const cruz = (p.x - O_PASO.x) * (y - O_PASO.y) - (p.y - O_PASO.y) * (x - O_PASO.x);
    if (cruz === 0) {
      onError(
        `Vas por la recta correcta, pero no a la distancia correcta. Con k = 2, ${nombre}' queda después de dar dos veces el salto de O a ${nombre}: ni más ni menos.`,
      );
      return;
    }
    onError(
      `Ese punto no está en la recta que sale de O y pasa por ${nombre}. Cuenta el salto de O a ${nombre} (→ y ↑) y repítelo una vez más desde ${nombre}.`,
    );
  };

  // Las coordenadas del toque se miden siempre desde la cuadrícula (no desde el elemento tocado).
  const toqueGrilla = Gesture.Tap().onEnd((e) => {
    scheduleOnRN(tocar, e.x, e.y);
  });

  const pO = px(O_PASO);

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>
        {logrado ? (
          'P′ = (5, 3) y Q′ = (3, 5)'
        ) : (
          <>
            Centro O = (1, 1), k = 2. Toca dónde queda <Text style={{ color: C_IMG }}>{actual?.nombre}′</Text>
          </>
        )}
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={toqueGrilla}>
          <View
            accessible
            accessibilityRole="button"
            accessibilityLabel="Cuadrícula: toca un punto"
            style={styles.lienzo}
            onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto} pointerEvents="none">
                {Array.from({ length: GX + 1 }, (_, i) => (
                  <Line key={`v${i}`} x1={x0 + i * u} y1={yBase} x2={x0 + i * u} y2={yBase - GY * u} stroke="#1e293b" strokeWidth={1} />
                ))}
                {Array.from({ length: GY + 1 }, (_, j) => (
                  <Line key={`h${j}`} x1={x0} y1={yBase - j * u} x2={x0 + GX * u} y2={yBase - j * u} stroke="#1e293b" strokeWidth={1} />
                ))}
                <Line x1={x0} y1={yBase} x2={x0 + GX * u} y2={yBase} stroke="#64748b" strokeWidth={2} />
                <Line x1={x0} y1={yBase} x2={x0} y2={yBase - GY * u} stroke="#64748b" strokeWidth={2} />
                {Array.from({ length: GX + 1 }, (_, i) => (
                  <SvgText key={`nx${i}`} x={x0 + i * u} y={yBase + 16} fill={colors.textMuted} fontSize={11} fontWeight="bold" textAnchor="middle">
                    {i}
                  </SvgText>
                ))}
                {Array.from({ length: GY }, (_, j) => (
                  <SvgText
                    key={`ny${j}`}
                    x={x0 - 10}
                    y={yBase - (j + 1) * u + 4}
                    fill={colors.textMuted}
                    fontSize={11}
                    fontWeight="bold"
                    textAnchor="middle">
                    {j + 1}
                  </SvgText>
                ))}
                {PUNTOS_PASO.slice(0, hechos).map(({ nombre, p }) => {
                  const a = px(p);
                  const b = px(imagenDe(p));
                  return [
                    <Elastico key={`e${nombre}`} de={pO} a={b} tendido={acertado} />,
                    <Circle key={`i${nombre}`} cx={b.x} cy={b.y} r={7} fill={C_IMG} stroke="#ffffff" strokeWidth={2} />,
                    <SvgText key={`t${nombre}`} x={b.x + 10} y={b.y - 8} fill={C_IMG} fontSize={13} fontWeight="bold">
                      {nombre}′
                    </SvgText>,
                    <Line key={`l${nombre}`} x1={pO.x} y1={pO.y} x2={a.x} y2={a.y} stroke={C_ORIG} strokeWidth={2} />,
                    <Escalon key={`s${nombre}`} de={p} d={{ x: p.x - O_PASO.x, y: p.y - O_PASO.y }} px={px} color={C_IMG} etiquetas={false} />,
                  ];
                })}
                {logrado && (
                  <>
                    <Line
                      x1={px(PUNTOS_PASO[0].p).x}
                      y1={px(PUNTOS_PASO[0].p).y}
                      x2={px(PUNTOS_PASO[1].p).x}
                      y2={px(PUNTOS_PASO[1].p).y}
                      stroke={C_ORIG}
                      strokeWidth={3}
                    />
                    <Line
                      x1={px(imagenDe(PUNTOS_PASO[0].p)).x}
                      y1={px(imagenDe(PUNTOS_PASO[0].p)).y}
                      x2={px(imagenDe(PUNTOS_PASO[1].p)).x}
                      y2={px(imagenDe(PUNTOS_PASO[1].p)).y}
                      stroke={C_IMG}
                      strokeWidth={3}
                    />
                  </>
                )}
                {actual && salto && (
                  <>
                    {errores >= 1 && (
                      <Line
                        x1={pO.x}
                        y1={pO.y}
                        x2={px({ x: O_PASO.x + 3 * salto.x, y: O_PASO.y + 3 * salto.y }).x}
                        y2={px({ x: O_PASO.x + 3 * salto.x, y: O_PASO.y + 3 * salto.y }).y}
                        stroke={C_O}
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                      />
                    )}
                    <Escalon de={O_PASO} d={salto} px={px} color={C_ORIG} />
                    {errores >= 2 && <Escalon de={actual.p} d={salto} px={px} color={C_IMG} punteado arriba />}
                  </>
                )}
                {marca && <Circle cx={px(marca).x} cy={px(marca).y} r={8} fill="none" stroke={C_ROJO} strokeWidth={2.5} />}
                {PUNTOS_PASO.map(({ nombre, p }) => {
                  const a = px(p);
                  return [
                    <Circle key={`c${nombre}`} cx={a.x} cy={a.y} r={6} fill={C_ORIG} />,
                    <SvgText key={`n${nombre}`} x={a.x - 7} y={a.y - 7} fill={C_ORIG} fontSize={13} fontWeight="bold" textAnchor="end">
                      {nombre}
                    </SvgText>,
                  ];
                })}
                <Circle cx={pO.x} cy={pO.y} r={7} fill={C_O} stroke="#ffffff" strokeWidth={2} />
                <SvgText x={pO.x - 11} y={pO.y - 6} fill={C_O} fontSize={13} fontWeight="bold" textAnchor="end">
                  O
                </SvgText>
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {logrado ? (
        <Resultado texto="P′ = O + 2·(P − O). Y el lado P′Q′ es paralelo a PQ y mide el doble" />
      ) : (
        <>
          {actual && salto && (
            <Text style={styles.estado}>
              De O = (1, 1) a {actual.nombre} = ({actual.p.x}, {actual.p.y}) hay un salto de <Text style={{ color: C_ORIG }}>{salto.x} →</Text> y{' '}
              <Text style={{ color: C_ORIG }}>{salto.y} ↑</Text>. Con k = 2, ese salto se da dos veces desde O.
            </Text>
          )}
          <Text style={styles.progreso}>
            Punto {hechos + 1} de {PUNTOS_PASO.length}
          </Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: elegir k para llegar a la sombra ──────────────────────────────────────────────

const FIGURA: Punto[] = [
  { x: 2, y: 1 },
  { x: 4, y: 1 },
  { x: 2, y: 3 },
]; // relativa a O, con y hacia arriba
const OPCIONES_K = [
  { k: 2, txt: '2' },
  { k: 0.5, txt: '½' },
  { k: -0.5, txt: '−½' },
  { k: -2, txt: '−2' },
];
const K_META = -0.5;
const AnimatedPath = Animated.createAnimatedComponent(Path);

/** La sombra está al otro lado de O y a la mitad del tamaño: k = −½. La figura viaja por los rayos. */
export function EscenaRazonNegativa({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [logrado, setLogrado] = useState(acertado);
  const [elegida, setElegida] = useState<number | null>(acertado ? 2 : null);
  const kAnim = useSharedValue(acertado ? K_META : 1);
  // Con k = ±2 la figura llega a 8 cuadros a cada lado de O y 6 hacia arriba o abajo: todo tiene que caber.
  const u = Math.max(8, Math.min((ancho - 24) / 16, 26));
  const O = { x: ancho / 2, y: 6 * u + 12 };
  const alto = O.y + 6 * u + 12;

  const props = useAnimatedProps(() => {
    const k = kAnim.get();
    const p = FIGURA.map((q) => `${O.x + k * q.x * u} ${O.y - k * q.y * u}`);
    return { d: `M ${p[0]} L ${p[1]} L ${p[2]} Z` };
  });

  const elegir = (i: number) => {
    if (logrado) return;
    const op = OPCIONES_K[i];
    if (!op) return;
    setElegida(i);
    kAnim.set(withTiming(op.k, { duration: 1100, easing: EASE_IN_OUT, reduceMotion: RM }));
    if (op.k === K_META) {
      setTimeout(() => {
        setLogrado(true);
        onCompletado();
      }, 1150);
      return;
    }
    if (op.k === 0.5) {
      onError(
        'El tamaño es correcto (la mitad), pero la imagen quedó del mismo lado que la original. La sombra está al otro lado de O: la razón tiene que ser negativa.',
      );
      return;
    }
    if (op.k === -2) {
      onError('Cruzó al otro lado de O, bien, pero quedó el doble de grande. La sombra es la mitad de la figura.');
      return;
    }
    onError('Con k = 2 la figura crece y queda del mismo lado. La sombra es más chica y está al otro lado del centro.');
  };

  const pts = (k: number) => FIGURA.map((q) => `${O.x + k * q.x * u},${O.y - k * q.y * u}`).join(' ');

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            {FIGURA.map((q, i) => (
              <Line
                key={`r${i}`}
                x1={O.x + 2 * q.x * u}
                y1={O.y - 2 * q.y * u}
                x2={O.x - 2 * q.x * u}
                y2={O.y + 2 * q.y * u}
                stroke={C_O}
                strokeWidth={1.2}
                strokeDasharray="4 4"
              />
            ))}
            <Polygon points={pts(K_META)} fill="rgba(148,163,184,0.18)" stroke={logrado ? C_OK : '#94a3b8'} strokeWidth={2} strokeDasharray="5 4" />
            <Polygon points={pts(1)} fill={`${C_ORIG}44`} stroke={C_ORIG} strokeWidth={2.5} />
            {elegida !== null && <AnimatedPath animatedProps={props} fill={`${C_IMG}55`} stroke={C_IMG} strokeWidth={2.5} strokeLinejoin="round" />}
            <Circle cx={O.x} cy={O.y} r={7} fill={C_O} stroke="#ffffff" strokeWidth={2} />
            <SvgText x={O.x + 8} y={O.y + 18} fill={C_O} fontSize={13} fontWeight="bold">
              O
            </SvgText>
            <SvgText x={O.x - 1.5 * u} y={O.y + 2.5 * u} fill={colors.textMuted} fontSize={12} fontWeight="bold" textAnchor="middle">
              sombra
            </SvgText>
          </Svg>
        )}
      </View>
      {logrado ? (
        <Resultado texto="k = −½: la mitad del tamaño y al otro lado de O. Un k negativo da vuelta la figura" />
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¿Qué razón k lleva la figura celeste a su sombra gris?</Text>
          <Segmentado opciones={OPCIONES_K.map((o) => `k = ${o.txt}`)} elegida={elegida} onElegir={elegir} color={C_IMG} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: "P' = O + k · (P − O)", detalle: 'Si O = (0, 0), basta con multiplicar por k', color: C_O },
  { regla: 'k = imagen / original', detalle: 'k > 1 amplía · entre 0 y 1 reduce', color: C_K },
  { regla: 'k negativo: al otro lado de O', detalle: 'La figura cruza el centro y se da vuelta', color: C_IMG },
  { regla: 'Lados × |k| · áreas × k²', detalle: 'Escala 1:50 → medida real = plano × 50', color: C_ORIG },
];

/** Gráfico de cierre de L26. */
export function GraficoHomoteciaReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={RollInRight.duration(460)
            .delay(i * 160)
            .reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(780).reduceMotion(RM)} style={styles.trampa}>
        k² es solo para áreas: los lados y el perímetro se multiplican por |k|.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  lienzo: { borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5 },
  chipTxt: { fontSize: 12, fontWeight: '900' },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 16, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  pista: { color: '#c4b5fd', fontSize: 13, fontWeight: '700', textAlign: 'center' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
