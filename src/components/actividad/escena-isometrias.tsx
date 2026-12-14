import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  RotateInDownRight,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L45 (Transformaciones isométricas). Mecánicas propias: papel de calco que se desliza,
 * se gira o se da vuelta para cubrir siluetas (solo darlo vuelta logra la imagen en espejo), rieles
 * que trasladan un triángulo y después piden el vector (no el punto de llegada), giro alrededor del
 * origen eligiendo sentido y ángulo (el rastro del giro queda dibujado) y espejos que se tocan para
 * reflejar una figura que se pliega sobre la recta elegida.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_C = '#f472b6';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const C_TXT = colors.textSecondary;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.77, 0, 0.175, 1);

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedG = Animated.createAnimatedComponent(G);

type Punto = { x: number; y: number };

const fmtN = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `${n}`);
const fmtP = (p: Punto) => `(${fmtN(p.x)}, ${fmtN(p.y)})`;
const puntos = (lista: Punto[], px: (p: Punto) => Punto) =>
  lista
    .map((p) => {
      const q = px(p);
      return `${q.x},${q.y}`;
    })
    .join(' ');

/** Cuadrícula con ejes y números. `px` lleva coordenadas del plano (y hacia arriba) a la pantalla. */
function Cuadricula({
  xmin,
  xmax,
  ymin,
  ymax,
  px,
  numeros = true,
}: {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  px: (p: Punto) => Punto;
  numeros?: boolean;
}) {
  const xs = Array.from({ length: xmax - xmin + 1 }, (_, i) => xmin + i);
  const ys = Array.from({ length: ymax - ymin + 1 }, (_, j) => ymin + j);
  const o = px({ x: 0, y: 0 });
  return (
    <G>
      {xs.map((x) => (
        <Line
          key={`v${x}`}
          x1={px({ x, y: ymin }).x}
          y1={px({ x, y: ymin }).y}
          x2={px({ x, y: ymax }).x}
          y2={px({ x, y: ymax }).y}
          stroke="#1e293b"
          strokeWidth={1}
        />
      ))}
      {ys.map((y) => (
        <Line
          key={`h${y}`}
          x1={px({ x: xmin, y }).x}
          y1={px({ x: xmin, y }).y}
          x2={px({ x: xmax, y }).x}
          y2={px({ x: xmax, y }).y}
          stroke="#1e293b"
          strokeWidth={1}
        />
      ))}
      {ymin <= 0 && ymax >= 0 && (
        <Line x1={px({ x: xmin, y: 0 }).x} y1={o.y} x2={px({ x: xmax, y: 0 }).x} y2={o.y} stroke="#64748b" strokeWidth={1.8} />
      )}
      {xmin <= 0 && xmax >= 0 && (
        <Line x1={o.x} y1={px({ x: 0, y: ymin }).y} x2={o.x} y2={px({ x: 0, y: ymax }).y} stroke="#64748b" strokeWidth={1.8} />
      )}
      {numeros &&
        xs
          .filter((x) => x !== 0)
          .map((x) => {
            const tx = px({ x, y: 0 }).x;
            const ty = Math.min(px({ x, y: ymin }).y, Math.max(o.y, px({ x, y: ymax }).y)) + 13;
            const w = fmtN(x).length * 6 + 4;
            // Fondo del color del lienzo: la línea de la cuadrícula no cruza el número.
            return (
              <G key={`nx${x}`}>
                <Rect x={tx - w / 2} y={ty - 9} width={w} height={11} fill="#0B1020" />
                <SvgText x={tx} y={ty} fill={colors.textMuted} fontSize={9.5} fontWeight="bold" textAnchor="middle">
                  {fmtN(x)}
                </SvgText>
              </G>
            );
          })}
      {numeros &&
        ys
          .filter((y) => y !== 0)
          .map((y) => {
            const tx = Math.max(px({ x: xmin, y }).x, Math.min(o.x, px({ x: xmax, y }).x)) - 5;
            const ty = px({ x: 0, y }).y + 3.5;
            const w = fmtN(y).length * 6 + 3;
            return (
              <G key={`ny${y}`}>
                <Rect x={tx - w + 1} y={ty - 9} width={w} height={11} fill="#0B1020" />
                <SvgText x={tx} y={ty} fill={colors.textMuted} fontSize={9.5} fontWeight="bold" textAnchor="end">
                  {fmtN(y)}
                </SvgText>
              </G>
            );
          })}
    </G>
  );
}

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

// ─── Intro: el papel de calco ───────────────────────────────────────────────────────────

const COLS = 12;
const FILAS = 8;
/** Una «F» en una caja de 3 × 4 (y hacia arriba): no tiene simetrías, así se nota cada movimiento. */
const LETRA: Punto[] = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 1, y: 1.5 },
  { x: 2, y: 1.5 },
  { x: 2, y: 2.5 },
  { x: 1, y: 2.5 },
  { x: 1, y: 3 },
  { x: 3, y: 3 },
  { x: 3, y: 4 },
  { x: 0, y: 4 },
];
type EstadoCalco = { c: Punto; vueltas: number; flip: boolean };

function figuraCalco(c: Punto, rot: number, flip: boolean): Punto[] {
  return LETRA.map((q) => {
    let dx = q.x - 1.5;
    let dy = q.y - 2;
    if (flip) dx = -dx;
    for (let i = 0; i < rot; i++) {
      const t = dx;
      dx = -dy;
      dy = t;
    }
    return { x: c.x + dx, y: c.y + dy };
  });
}
const clave = (lista: Punto[]) =>
  lista
    .map((p) => `${Math.round(p.x * 2)},${Math.round(p.y * 2)}`)
    .sort()
    .join(' ');

const SILUETAS = [
  { pts: figuraCalco({ x: 8.5, y: 4 }, 0, false), nombre: 'Traslación', color: C_A },
  { pts: figuraCalco({ x: 8, y: 3.5 }, 1, false), nombre: 'Rotación', color: C_B },
  { pts: figuraCalco({ x: 5.5, y: 4 }, 0, true), nombre: 'Reflexión', color: C_C },
];
const INICIO_CALCO: EstadoCalco = { c: { x: 2.5, y: 3 }, vueltas: 0, flip: false };

/** Fase Descubrir: el calco se desliza (arrastrar), se gira y se da vuelta para cubrir tres siluetas. */
export function EscenaCalco({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [est, setEst] = useState<EstadoCalco>(INICIO_CALCO);
  const [idx, setIdx] = useState(0);
  const [girosUltima, setGirosUltima] = useState(0);
  const giro = useSharedValue(0);
  const espejo = useSharedValue(1);
  const inicio = useSharedValue({ x: 0, y: 0 });
  const toque = useSharedValue({ x: 0, y: 0 });
  const ultimo = useSharedValue('');

  const rot = est.vueltas % 4;
  const completo = idx >= SILUETAS.length;
  const actual = SILUETAS[idx];
  const coincide = !!actual && clave(figuraCalco(est.c, rot, est.flip)) === clave(actual.pts);

  // Al calzar una silueta, se marca y aparece la siguiente.
  useEffect(() => {
    if (!coincide) return;
    const t = setTimeout(() => setIdx((i) => i + 1), 750);
    return () => clearTimeout(t);
  }, [coincide]);
  useEffect(() => {
    if (completo) onMeta();
  }, [completo, onMeta]);

  const u = Math.max(12, Math.min((ancho - 16) / COLS, 30));
  const x0 = (ancho - COLS * u) / 2;
  const y0 = 8;
  const alto = FILAS * u + 16;
  const px = (p: Punto) => ({ x: x0 + p.x * u, y: y0 + (FILAS - p.y) * u });
  const hx = rot % 2 ? 2 : 1.5;
  const hy = rot % 2 ? 1.5 : 2;

  const mover = (x: number, y: number) => setEst((e) => ({ ...e, c: { x, y } }));
  const bloquearScroll = useBloqueoScroll();
  const pan = Gesture.Pan()
    .activeOffsetX([-3, 3])
    .activeOffsetY([-3, 3])
    .enabled(!completo && !coincide)
    // El avance se mide desde donde tocó el dedo (no desde la activación), igual en web y en el teléfono.
    // Sin esto, en el teléfono la página se queda con el arrastre vertical.
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set({ x: est.c.x, y: est.c.y });
      toque.set({ x: e.x, y: e.y });
    })
    .onUpdate((e) => {
      const dx = (e.x - toque.get().x) / u;
      const dy = (e.y - toque.get().y) / u;
      const nx = Math.max(hx, Math.min(COLS - hx, Math.round((inicio.get().x + dx) * 2) / 2));
      const ny = Math.max(hy, Math.min(FILAS - hy, Math.round((inicio.get().y - dy) * 2) / 2));
      const k = `${nx},${ny}`;
      if (k !== ultimo.get()) {
        ultimo.set(k);
        scheduleOnRN(mover, nx, ny);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const girar = () => {
    const vueltas = est.vueltas + 1;
    const r = vueltas % 4;
    const ax = r % 2 ? 2 : 1.5;
    const ay = r % 2 ? 1.5 : 2;
    giro.set(withTiming(-90 * vueltas, { duration: 450, easing: EASE, reduceMotion: RM }));
    setEst((e) => ({
      ...e,
      vueltas,
      c: { x: Math.max(ax, Math.min(COLS - ax, e.c.x)), y: Math.max(ay, Math.min(FILAS - ay, e.c.y)) },
    }));
    if (idx === 2 && !est.flip) setGirosUltima((n) => n + 1);
  };
  const darVuelta = () => {
    espejo.set(withTiming(est.flip ? 1 : -1, { duration: 450, easing: EASE, reduceMotion: RM }));
    setEst((e) => ({ ...e, flip: !e.flip }));
  };

  const estiloCalco = useAnimatedStyle(() => ({ transform: [{ rotate: `${giro.get()}deg` }, { scaleX: espejo.get() }] }));

  const estado = completo
    ? 'Deslizar es una traslación, girar es una rotación y dar vuelta es una reflexión. La F nunca cambió de tamaño ni de forma.'
    : idx === 0
      ? 'Arrastra el calco (la F celeste) hasta cubrir la silueta punteada.'
      : idx === 1
        ? 'Esta silueta está girada. Gira el calco y deslízalo encima.'
        : girosUltima >= 3
          ? 'Girando no se logra: esta silueta está al revés, como en un espejo. Prueba «Dar vuelta».'
          : 'Y esta otra: ¿cómo la cubres?';

  return (
    <Tarjeta logrado={completo}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <>
                <Svg width={ancho} height={alto}>
                  {Array.from({ length: COLS + 1 }, (_, i) => (
                    <Line key={`v${i}`} x1={x0 + i * u} y1={y0} x2={x0 + i * u} y2={y0 + FILAS * u} stroke="#1e293b" strokeWidth={1} />
                  ))}
                  {Array.from({ length: FILAS + 1 }, (_, j) => (
                    <Line key={`h${j}`} x1={x0} y1={y0 + j * u} x2={x0 + COLS * u} y2={y0 + j * u} stroke="#1e293b" strokeWidth={1} />
                  ))}
                  {actual && (
                    <Polygon
                      points={puntos(actual.pts, px)}
                      fill={coincide ? `${C_OK}33` : 'none'}
                      stroke={coincide ? C_OK : actual.color}
                      strokeWidth={2.5}
                      strokeDasharray="6 5"
                    />
                  )}
                </Svg>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.calco,
                    { left: x0 + (est.c.x - 1.5) * u, top: y0 + (FILAS - est.c.y - 2) * u, width: 3 * u, height: 4 * u },
                    estiloCalco,
                  ]}>
                  <Svg width={3 * u} height={4 * u}>
                    <Polygon
                      points={LETRA.map((q) => `${q.x * u},${(4 - q.y) * u}`).join(' ')}
                      fill={`${C_A}88`}
                      stroke={C_A}
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                    />
                  </Svg>
                </Animated.View>
              </>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.fila}>
        <View style={styles.flex}>
          <BotonMarca texto="Girar 90°" icono="refresh-outline" compacto onPress={girar} deshabilitado={completo || coincide} />
        </View>
        <View style={styles.flex}>
          <BotonMarca texto="Dar vuelta" icono="swap-horizontal-outline" compacto onPress={darVuelta} deshabilitado={completo || coincide} />
        </View>
      </View>
      <View style={styles.chips}>
        {SILUETAS.map((s, i) => (
          <View key={s.nombre} style={[styles.chip, { borderColor: i < idx ? C_OK : '#334155' }]}>
            <Text style={[styles.chipTxt, { color: i < idx ? C_OK : colors.textMuted }]}>{i < idx ? `${s.nombre} ✓` : `Silueta ${i + 1}`}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>{estado}</Text>
    </Tarjeta>
  );
}

// ─── Paso 1: rieles de traslación ───────────────────────────────────────────────────────

const RX = { min: -1, max: 9 };
const RY = { min: -1, max: 7 };
const TRI_T: Punto[] = [
  { x: 1, y: 4 },
  { x: 3, y: 4 },
  { x: 1, y: 6 },
];
const V_META = { x: 3, y: -2 };
const RANGO_A = { min: -1, max: 5 };
const RANGO_B = { min: -4, max: 1 };
const OPC_VECTOR = [
  { txt: '(4, 2)', pista: 'Ese es el punto al que llegó A, no el vector. El vector dice cuánto se movió: compara A(1, 4) con A′(4, 2).' },
  { txt: '(3, −2)', pista: '' },
  { txt: '(1, 4)', pista: 'Ese es el punto A, donde empezó. El vector es el desplazamiento: llegada menos salida.' },
  { txt: '(−3, 2)', pista: 'Tiene el sentido contrario: eso llevaría A′ de vuelta a A. El triángulo fue hacia la derecha y hacia abajo.' },
];

/** El triángulo se traslada con dos rieles (a abajo, b a la derecha). Al calzar, hay que decir el vector. */
export function EscenaRielesVector({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [v, setV] = useState<Punto>(acertado ? V_META : { x: 0, y: 0 });
  const [elegida, setElegida] = useState<number | null>(acertado ? 1 : null);
  const [logrado, setLogrado] = useState(acertado);
  const inicio = useSharedValue({ x: 0, y: 0 });
  const toque = useSharedValue({ x: 0, y: 0 });
  const modo = useSharedValue(0);
  const ultimo = useSharedValue('');
  const calzado = v.x === V_META.x && v.y === V_META.y;

  const u = Math.max(12, Math.min((ancho - 70) / (RX.max - RX.min), 30));
  const x0 = 26;
  const y0 = 8;
  const gw = (RX.max - RX.min) * u;
  const gh = (RY.max - RY.min) * u;
  const railY = y0 + gh + 26;
  const railX = x0 + gw + 22;
  const alto = railY + 16;
  const px = (p: Punto) => ({ x: x0 + (p.x - RX.min) * u, y: y0 + (RY.max - p.y) * u });
  const A = TRI_T[0];

  const mover = (x: number, y: number) => setV({ x, y });
  const bloquearScroll = useBloqueoScroll();
  const pan = Gesture.Pan()
    .activeOffsetX([-3, 3])
    .activeOffsetY([-3, 3])
    .enabled(!calzado)
    // Sin esto, en el teléfono la página se queda con el arrastre vertical.
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set({ x: v.x, y: v.y });
      toque.set({ x: e.x, y: e.y });
      modo.set(e.y > y0 + gh + 6 ? 1 : e.x > x0 + gw + 6 ? 2 : 0);
    })
    .onUpdate((e) => {
      const m = modo.get();
      const dx = (e.x - toque.get().x) / u;
      const dy = (e.y - toque.get().y) / u;
      const nx = m === 2 ? inicio.get().x : Math.max(RANGO_A.min, Math.min(RANGO_A.max, Math.round(inicio.get().x + dx)));
      const ny = m === 1 ? inicio.get().y : Math.max(RANGO_B.min, Math.min(RANGO_B.max, Math.round(inicio.get().y - dy)));
      const k = `${nx},${ny}`;
      if (k !== ultimo.get()) {
        ultimo.set(k);
        scheduleOnRN(mover, nx, ny);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const elegir = (i: number) => {
    if (logrado) return;
    const op = OPC_VECTOR[i];
    if (!op) return;
    setElegida(i);
    if (!op.pista) {
      setLogrado(true);
      onCompletado();
      return;
    }
    onError(op.pista);
  };

  const movido = TRI_T.map((p) => ({ x: p.x + v.x, y: p.y + v.y }));
  const meta = TRI_T.map((p) => ({ x: p.x + V_META.x, y: p.y + V_META.y }));
  const pA = px(A);
  const pA2 = px({ x: A.x + v.x, y: A.y + v.y });
  const largo = Math.hypot(pA2.x - pA.x, pA2.y - pA.y);
  const dir = largo > 0 ? { x: (pA2.x - pA.x) / largo, y: (pA2.y - pA.y) / largo } : { x: 0, y: 0 };
  const punta = `${pA2.x},${pA2.y} ${pA2.x - 10 * dir.x - 5 * dir.y},${pA2.y - 10 * dir.y + 5 * dir.x} ${pA2.x - 10 * dir.x + 5 * dir.y},${pA2.y - 10 * dir.y - 5 * dir.x}`;
  const knobA = px({ x: A.x + v.x, y: RY.min });
  const knobB = px({ x: RX.max, y: A.y + v.y });

  return (
    <Tarjeta logrado={logrado}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                <Cuadricula xmin={RX.min} xmax={RX.max} ymin={RY.min} ymax={RY.max} px={px} />
                <Polygon
                  points={puntos(meta, px)}
                  fill={calzado ? `${C_OK}33` : 'none'}
                  stroke={calzado ? C_OK : C_K}
                  strokeWidth={2}
                  strokeDasharray="6 5"
                />
                <Polygon points={puntos(TRI_T, px)} fill={`${C_A}33`} stroke={C_A} strokeWidth={2} />
                <Polygon points={puntos(movido, px)} fill={`${C_B}55`} stroke={C_B} strokeWidth={2.5} />
                {largo > 4 && (
                  <>
                    <Line x1={pA.x} y1={pA.y} x2={pA2.x} y2={pA2.y} stroke={C_C} strokeWidth={2.5} />
                    <Polygon points={punta} fill={C_C} />
                  </>
                )}
                <SvgText x={pA.x - 6} y={pA.y + 4} fill={C_A} fontSize={12} fontWeight="bold" textAnchor="end">
                  A
                </SvgText>
                <Line
                  x1={px({ x: RX.min, y: 0 }).x}
                  y1={railY}
                  x2={px({ x: RX.max, y: 0 }).x}
                  y2={railY}
                  stroke="#334155"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <Line
                  x1={railX}
                  y1={px({ x: 0, y: RY.max }).y}
                  x2={railX}
                  y2={px({ x: 0, y: RY.min }).y}
                  stroke="#334155"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <Circle cx={knobA.x} cy={railY} r={10} fill={C_C} stroke="#ffffff" strokeWidth={2} />
                <Circle cx={railX} cy={knobB.y} r={10} fill={C_C} stroke="#ffffff" strokeWidth={2} />
                <SvgText x={knobA.x} y={railY + 4} fill="#0B1020" fontSize={11} fontWeight="bold" textAnchor="middle">
                  a
                </SvgText>
                <SvgText x={railX} y={knobB.y + 4} fill="#0B1020" fontSize={11} fontWeight="bold" textAnchor="middle">
                  b
                </SvgText>
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={styles.consigna}>
        Desplazamiento: <Text style={{ color: C_C }}>{fmtN(v.x)} en horizontal</Text> y <Text style={{ color: C_C }}>{fmtN(v.y)} en vertical</Text>
      </Text>
      {logrado ? (
        <Resultado texto="v = (3, −2): cada vértice se movió 3 a la derecha y 2 hacia abajo" />
      ) : calzado ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¡Calzó! ¿Cuál es el vector de esta traslación?</Text>
          <Segmentado opciones={OPC_VECTOR.map((o) => o.txt)} elegida={elegida} onElegir={elegir} color={C_C} />
        </Animated.View>
      ) : (
        <Text style={styles.estado}>Arrastra la perilla de abajo (a) y la de la derecha (b), o el triángulo mismo, hasta la silueta.</Text>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: girar alrededor del origen ─────────────────────────────────────────────────

const GM = 5;
const TRI_G: Punto[] = [
  { x: 3, y: 1 },
  { x: 5, y: 1 },
  { x: 3, y: 2 },
];
const RONDAS_GIRO = [
  { ang: 90, txt: '90° antihorario (↺)' },
  { ang: -90, txt: '90° horario (↻)' },
];
const ANGULOS_GIRO = [90, 180, 270];
const rotar = (p: Punto, grados: number): Punto => {
  const t = (grados * Math.PI) / 180;
  const x = p.x * Math.cos(t) - p.y * Math.sin(t);
  const y = p.x * Math.sin(t) + p.y * Math.cos(t);
  return { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 };
};
const normal = (g: number) => ((g % 360) + 360) % 360;

const C_BRAZO_Y = '#fb923c';
const DIRECCIONES = ['a la derecha', 'hacia arriba', 'a la izquierda', 'hacia abajo'];
const REGLAS_GIRO: { txt: string; pista: string }[][] = [
  [
    {
      txt: '(x, y) → (y, −x)',
      pista: 'Esa regla lleva P(3, 1) a (1, −3), abajo: es el giro horario. En el dibujo el brazo de 3 quedó apuntando hacia arriba, así que la y nueva es 3.',
    },
    { txt: '(x, y) → (−y, x)', pista: '' },
    {
      txt: '(x, y) → (−x, y)',
      pista: 'Eso solo cambia el signo de x (un espejo en el eje y). En un giro de 90° las coordenadas además se intercambian: el 3, que era la x, pasó a ser la y.',
    },
  ],
  [
    { txt: '(x, y) → (y, −x)', pista: '' },
    {
      txt: '(x, y) → (−y, x)',
      pista: 'Esa regla lleva P(3, 1) a (−1, 3), arriba: es el giro antihorario. En el dibujo el brazo de 3 quedó apuntando hacia abajo, así que la y nueva es −3.',
    },
    {
      txt: '(x, y) → (x, −y)',
      pista: 'Eso solo cambia el signo de y (un espejo en el eje x). En un giro de 90° las coordenadas además se intercambian: el 3, que era la x, pasó a ser la y.',
    },
  ],
];
const REGLA_CORRECTA = [1, 0];

/** Etiqueta con fondo, corrida desde el punto en la dirección (dx, dy) de pantalla, sin salirse del lienzo. */
function EtiquetaPunto({
  x,
  y,
  dx,
  dy,
  texto,
  color,
  ancho,
  alto,
}: {
  x: number;
  y: number;
  dx: number;
  dy: number;
  texto: string;
  color: string;
  ancho: number;
  alto: number;
}) {
  const w = texto.length * 6.6 + 8;
  const h = 16;
  const n = Math.hypot(dx, dy) || 1;
  const sep = 8 + (Math.abs(dx / n) * w) / 2 + (Math.abs(dy / n) * h) / 2;
  const cx = Math.max(w / 2 + 2, Math.min(ancho - w / 2 - 2, x + (dx / n) * sep));
  const cy = Math.max(h / 2 + 2, Math.min(alto - h / 2 - 2, y + (dy / n) * sep));
  return (
    <G>
      <Rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={5} fill="#0B1020" opacity={0.9} />
      <SvgText x={cx} y={cy + 4} fill={color} fontSize={11.5} fontWeight="bold" textAnchor="middle">
        {texto}
      </SvgText>
    </G>
  );
}

/** Lista vertical de opciones (las reglas no caben lado a lado en un teléfono). */
function ListaOpciones({
  opciones,
  elegida,
  correcta,
  onElegir,
}: {
  opciones: string[];
  elegida: number | null;
  correcta: number;
  onElegir: (i: number) => void;
}) {
  return (
    <View style={styles.lista}>
      {opciones.map((o, i) => {
        const sel = elegida === i;
        const color = sel ? (i === correcta ? C_OK : C_ROJO) : '#2A3550';
        return (
          <Pressable
            key={o}
            onPress={() => onElegir(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: sel }}
            style={({ pressed }) => [
              styles.opcion,
              { borderColor: color, backgroundColor: sel ? `${color}22` : 'transparent' },
              { transform: [{ scale: pressed ? 0.98 : 1 }] },
            ]}>
            <Text style={[styles.opcionTxt, sel && { color: '#ffffff' }]}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Rotación con centro en el origen. El giro se aplica en vivo al elegir sentido y ángulo; dos brazos
 * (3 a la derecha y 1 hacia arriba, el camino de O a P) giran con la figura y muestran por qué las
 * coordenadas se intercambian. Al calzar, hay que elegir la regla que lo explica.
 */
export function EscenaGiroOrigen({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const ultima = RONDAS_GIRO.length - 1;
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [sentido, setSentido] = useState<number | null>(acertado ? 1 : null);
  const [angulo, setAngulo] = useState<number | null>(acertado ? 0 : null);
  const [final, setFinal] = useState<number | null>(acertado ? RONDAS_GIRO[ultima].ang : null);
  const [regla, setRegla] = useState<number | null>(acertado ? REGLA_CORRECTA[ultima] : null);
  const [aviso, setAviso] = useState('');
  const [logrado, setLogrado] = useState(acertado);
  const theta = useSharedValue(acertado ? RONDAS_GIRO[ultima].ang : 0);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (reloj.current) clearTimeout(reloj.current);
    },
    [],
  );

  const u = Math.max(12, Math.min((ancho - 30) / (2 * GM), 30));
  const o = { x: ancho / 2, y: GM * u + 8 };
  const alto = 2 * GM * u + 22;
  const px = (p: Punto) => ({ x: o.x + p.x * u, y: o.y - p.y * u });
  const meta = RONDAS_GIRO[ronda] ?? RONDAS_GIRO[0];
  const P = TRI_G[0];
  const radio = Math.hypot(P.x, P.y) * u;
  const centroide = { x: (TRI_G[0].x + TRI_G[1].x + TRI_G[2].x) / 3, y: (TRI_G[0].y + TRI_G[1].y + TRI_G[2].y) / 3 };

  const figura = useAnimatedProps(() => {
    const t = (theta.get() * Math.PI) / 180;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const q = TRI_G.map((p) => `${o.x + (p.x * c - p.y * s) * u} ${o.y - (p.x * s + p.y * c) * u}`);
    return { d: `M ${q[0]} L ${q[1]} L ${q[2]} Z` };
  });
  const rastro = useAnimatedProps(() => {
    const g = theta.get();
    const a0 = Math.atan2(P.y, P.x);
    const a1 = a0 + (g * Math.PI) / 180;
    const sx = o.x + Math.cos(a0) * radio;
    const sy = o.y - Math.sin(a0) * radio;
    const ex = o.x + Math.cos(a1) * radio;
    const ey = o.y - Math.sin(a1) * radio;
    if (Math.abs(g) < 0.5) return { d: `M ${sx} ${sy}` };
    return { d: `M ${sx} ${sy} A ${radio} ${radio} 0 ${Math.abs(g) > 180 ? 1 : 0} ${g > 0 ? 0 : 1} ${ex} ${ey}` };
  });
  // Brazo de la x: 3 pasos hacia donde gira «derecha». Brazo de la y: 1 paso hacia donde gira «arriba».
  const brazoX = useAnimatedProps(() => {
    const t = (theta.get() * Math.PI) / 180;
    return { x1: o.x, y1: o.y, x2: o.x + P.x * Math.cos(t) * u, y2: o.y - P.x * Math.sin(t) * u };
  });
  const brazoY = useAnimatedProps(() => {
    const t = (theta.get() * Math.PI) / 180;
    const bx = o.x + P.x * Math.cos(t) * u;
    const by = o.y - P.x * Math.sin(t) * u;
    return { x1: bx, y1: by, x2: bx - P.y * Math.sin(t) * u, y2: by - P.y * Math.cos(t) * u };
  });

  const calzado = final !== null && normal(final) === normal(meta.ang);

  const aplicar = (s: number | null, a: number | null) => {
    if (logrado || calzado) return;
    setSentido(s);
    setAngulo(a);
    if (s === null || a === null) return;
    const ang = (s === 0 ? 1 : -1) * (ANGULOS_GIRO[a] ?? 90);
    setFinal(null);
    if (reloj.current) clearTimeout(reloj.current);
    theta.set(withTiming(ang, { duration: 750, easing: EASE, reduceMotion: RM }));
    reloj.current = setTimeout(() => setFinal(ang), 780);
  };

  const elegirRegla = (i: number) => {
    if (logrado || aviso) return;
    const op = REGLAS_GIRO[ronda]?.[i];
    if (!op) return;
    setRegla(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    if (ronda < ultima) {
      setAviso(`¡Correcto! ${meta.txt}: ${op.txt}.`);
      reloj.current = setTimeout(() => {
        setRonda((r) => r + 1);
        setSentido(null);
        setAngulo(null);
        setFinal(null);
        setRegla(null);
        setAviso('');
        theta.set(withTiming(0, { duration: 500, easing: EASE, reduceMotion: RM }));
      }, 1600);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const n = final !== null ? normal(final) : null;
  const imagenP = final !== null ? rotar(P, final) : null;
  const finBrazoX = final !== null ? rotar({ x: P.x, y: 0 }, final) : null;
  const pA = px(P);
  const pO = px({ x: 0, y: 0 });
  // Las etiquetas se corren hacia afuera de la figura para no quedar sobre sus lados.
  const lejosDe = (q: Punto, c: Punto) => ({ x: q.x - c.x, y: -(q.y - c.y) });
  const dP = lejosDe(P, centroide);
  const dP2 = imagenP && final !== null ? lejosDe(imagenP, rotar(centroide, final)) : { x: 0, y: 0 };
  const medioBrazoY = final !== null ? rotar({ x: P.x, y: P.y / 2 }, final) : null;
  const dY = medioBrazoY && final !== null ? lejosDe(medioBrazoY, rotar(centroide, final)) : null;

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>
        Ronda {ronda + 1} de {RONDAS_GIRO.length}: gira <Text style={{ color: C_B }}>{meta.txt}</Text> con centro en O
      </Text>
      <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            <Cuadricula xmin={-GM} xmax={GM} ymin={-GM} ymax={GM} px={px} />
            <Polygon
              points={puntos(
                TRI_G.map((p) => rotar(p, meta.ang)),
                px,
              )}
              fill={calzado ? `${C_OK}33` : 'none'}
              stroke={calzado ? C_OK : C_K}
              strokeWidth={2}
              strokeDasharray="6 5"
            />
            <Polygon points={puntos(TRI_G, px)} fill={`${C_A}22`} stroke={C_A} strokeWidth={1.5} strokeDasharray="3 3" />
            <AnimatedPath animatedProps={rastro} fill="none" stroke={C_C} strokeWidth={2} strokeDasharray="5 4" />
            <AnimatedPath animatedProps={figura} fill={`${C_B}55`} stroke={C_B} strokeWidth={2.5} strokeLinejoin="round" />
            <AnimatedLine animatedProps={brazoX} stroke={C_A} strokeWidth={3.5} strokeLinecap="round" />
            <AnimatedLine animatedProps={brazoY} stroke={C_BRAZO_Y} strokeWidth={3.5} strokeLinecap="round" />
            <Circle cx={o.x} cy={o.y} r={5} fill={C_C} stroke="#ffffff" strokeWidth={1.5} />
            <EtiquetaPunto x={pO.x} y={pO.y} dx={-1} dy={-1} texto="O" color={C_C} ancho={ancho} alto={alto} />
            <EtiquetaPunto x={pA.x} y={pA.y} dx={dP.x} dy={dP.y} texto="P(3, 1)" color={C_A} ancho={ancho} alto={alto} />
            {imagenP && finBrazoX && (
              <>
                <EtiquetaPunto
                  x={(pO.x + px(finBrazoX).x) / 2}
                  y={(pO.y + px(finBrazoX).y) / 2}
                  dx={px(finBrazoX).x - px(imagenP).x}
                  dy={px(finBrazoX).y - px(imagenP).y}
                  texto="3"
                  color={C_A}
                  ancho={ancho}
                  alto={alto}
                />
                {medioBrazoY && dY && (
                  <EtiquetaPunto
                    x={px(medioBrazoY).x}
                    y={px(medioBrazoY).y}
                    dx={dY.x}
                    dy={dY.y}
                    texto="1"
                    color={C_BRAZO_Y}
                    ancho={ancho}
                    alto={alto}
                  />
                )}
                <EtiquetaPunto
                  x={px(imagenP).x}
                  y={px(imagenP).y}
                  dx={dP2.x}
                  dy={dP2.y}
                  texto={`P′${fmtP(imagenP)}`}
                  color={calzado ? C_OK : C_ROJO}
                  ancho={ancho}
                  alto={alto}
                />
              </>
            )}
          </Svg>
        )}
      </View>
      {n !== null && imagenP && (
        <Animated.View key={`${ronda}-${final}`} entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.explica}>
          <Text style={styles.explicaTxt}>
            Los <Text style={{ color: C_A }}>3 pasos a la derecha</Text> ahora van {DIRECCIONES[n / 90]} y el{' '}
            <Text style={{ color: C_BRAZO_Y }}>1 hacia arriba</Text> ahora va {DIRECCIONES[(n / 90 + 1) % 4]}: P′{fmtP(imagenP)}.
          </Text>
          {n === 180 ? (
            <Text style={styles.explicaNota}>
              Media vuelta: los brazos no pasan de horizontal a vertical, solo se dan vuelta. Por eso cambian los dos signos y nada se intercambia.
            </Text>
          ) : Math.abs(final ?? 0) === 270 ? (
            <Text style={styles.explicaNota}>270° hacia un lado termina en el mismo lugar que 90° hacia el otro.</Text>
          ) : null}
          {!calzado && <Text style={[styles.explicaNota, { color: C_ROJO }]}>No calza con la silueta: prueba otro giro.</Text>}
        </Animated.View>
      )}
      {logrado ? (
        <Resultado texto="↺ 90°: (x, y) → (−y, x) · ↻ 90° (= ↺ 270°): (x, y) → (y, −x)" />
      ) : calzado && imagenP ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¡Calzó! ¿Qué regla explica que P(3, 1) llegara a P′{fmtP(imagenP)}?</Text>
          <ListaOpciones
            opciones={(REGLAS_GIRO[ronda] ?? []).map((r) => r.txt)}
            elegida={regla}
            correcta={REGLA_CORRECTA[ronda] ?? 0}
            onElegir={elegirRegla}
          />
          {aviso ? <Text style={[styles.estado, { color: '#86efac' }]}>{aviso}</Text> : null}
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <Segmentado opciones={['↺ Antihorario', '↻ Horario']} elegida={sentido} onElegir={(i) => aplicar(i, angulo)} color={C_C} />
          <Segmentado opciones={ANGULOS_GIRO.map((a) => `${a}°`)} elegida={angulo} onElegir={(i) => aplicar(sentido, i)} color={C_B} />
          {(sentido === null || angulo === null) && (
            <Text style={styles.estado}>Elige el sentido y el ángulo: la figura gira apenas tengas los dos.</Text>
          )}
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: el espejo ──────────────────────────────────────────────────────────────────

type Eje = 'x' | 'y' | 'yx';
const EM = 5;
const TRI_E: Punto[] = [
  { x: 1, y: 3 },
  { x: 3, y: 4 },
  { x: 1, y: 5 },
];
const reflejar = (p: Punto, eje: Eje): Punto => (eje === 'x' ? { x: p.x, y: -p.y } : eje === 'y' ? { x: -p.x, y: p.y } : { x: p.y, y: p.x });
const RONDAS_ESPEJO: ('y' | 'yx')[] = ['y', 'yx'];
const NOMBRE_EJE: Record<Eje, string> = { x: 'eje x', y: 'eje y', yx: 'y = x' };
const COLOR_EJE: Record<Eje, string> = { x: C_A, y: C_B, yx: C_C };
const PISTA_ESPEJO: Record<'y' | 'yx', Partial<Record<Eje, string>>> = {
  y: {
    x: 'Con el eje x de espejo cambia el signo de y: (x, y) → (x, −y). La silueta no está abajo: está a la izquierda.',
    yx: 'Con y = x las coordenadas se intercambian: (x, y) → (y, x). En la silueta solo cambió el signo de x.',
  },
  yx: {
    x: 'Con el eje x solo cambia el signo de y. En la silueta, la x y la y se intercambiaron: A(1, 3) → (3, 1).',
    y: 'Con el eje y solo cambia el signo de x. En la silueta, la x y la y se intercambiaron: A(1, 3) → (3, 1).',
  },
};

/** Reflexión: se toca la recta espejo y la figura se pliega sobre ella hasta su imagen. */
export function EscenaEspejoEjes({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? RONDAS_ESPEJO.length - 1 : 0);
  const [elegido, setElegido] = useState<Eje | null>(acertado ? 'yx' : null);
  const [ocupado, setOcupado] = useState(false);
  const [logrado, setLogrado] = useState(acertado);
  const [aviso, setAviso] = useState('');
  const t = useSharedValue(acertado ? 1 : 0);

  const u = Math.max(12, Math.min((ancho - 30) / (2 * EM), 30));
  const o = { x: ancho / 2, y: EM * u + 8 };
  const alto = 2 * EM * u + 18;
  const px = (p: Punto) => ({ x: o.x + p.x * u, y: o.y - p.y * u });
  const meta = RONDAS_ESPEJO[ronda] ?? 'y';
  const eje = elegido;

  const figura = useAnimatedProps(() => {
    const k = t.get();
    const q = TRI_E.map((p) => {
      const r = eje === null ? p : eje === 'x' ? { x: p.x, y: -p.y } : eje === 'y' ? { x: -p.x, y: p.y } : { x: p.y, y: p.x };
      return `${o.x + (p.x + (r.x - p.x) * k) * u} ${o.y - (p.y + (r.y - p.y) * k) * u}`;
    });
    return { d: `M ${q[0]} L ${q[1]} L ${q[2]} Z` };
  });

  const tocar = (e: Eje) => {
    if (ocupado || logrado) return;
    setElegido(e);
    setOcupado(true);
    setAviso('');
    t.set(0);
    t.set(withTiming(1, { duration: 900, easing: EASE, reduceMotion: RM }));
    setTimeout(() => {
      setOcupado(false);
      if (e === meta) {
        if (ronda < RONDAS_ESPEJO.length - 1) {
          setAviso('¡Calzó! Con el eje y solo cambia el signo de x: (x, y) → (−x, y).');
          setTimeout(() => {
            setRonda((r) => r + 1);
            setElegido(null);
            setAviso('');
            t.set(0);
          }, 1500);
        } else {
          setLogrado(true);
          onCompletado();
        }
        return;
      }
      onError(PISTA_ESPEJO[meta][e] ?? 'Ese espejo no lleva la figura a la silueta.');
    }, 950);
  };

  const lineaEje = (e: Eje) =>
    e === 'x'
      ? { a: px({ x: -EM, y: 0 }), b: px({ x: EM, y: 0 }) }
      : e === 'y'
        ? { a: px({ x: 0, y: -EM }), b: px({ x: 0, y: EM }) }
        : { a: px({ x: -EM, y: -EM }), b: px({ x: EM, y: EM }) };
  const ok = elegido === meta && !ocupado;

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>
        Ronda {ronda + 1} de {RONDAS_ESPEJO.length}: toca el espejo que lleva el triángulo a la silueta
      </Text>
      <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            <Cuadricula xmin={-EM} xmax={EM} ymin={-EM} ymax={EM} px={px} numeros={false} />
            {(['x', 'y', 'yx'] as Eje[]).map((e) => {
              const { a, b } = lineaEje(e);
              return (
                <Line
                  key={e}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={COLOR_EJE[e]}
                  strokeWidth={elegido === e ? 4 : 2.5}
                  strokeOpacity={elegido === null || elegido === e ? 0.95 : 0.4}
                  strokeDasharray="8 5"
                />
              );
            })}
            {/* Nombres de los espejos en zonas libres, lejos de las tres rectas. */}
            <EtiquetaPunto {...px({ x: 4.2, y: -0.55 })} dx={0} dy={0} texto="eje x" color={COLOR_EJE.x} ancho={ancho} alto={alto} />
            <EtiquetaPunto {...px({ x: -0.9, y: -4.5 })} dx={0} dy={0} texto="eje y" color={COLOR_EJE.y} ancho={ancho} alto={alto} />
            <EtiquetaPunto {...px({ x: -3.2, y: -4.3 })} dx={0} dy={0} texto="y = x" color={COLOR_EJE.yx} ancho={ancho} alto={alto} />
            <Polygon
              points={puntos(
                TRI_E.map((p) => reflejar(p, meta)),
                px,
              )}
              fill={ok ? `${C_OK}33` : 'none'}
              stroke={ok ? C_OK : C_K}
              strokeWidth={2}
              strokeDasharray="6 5"
            />
            <Polygon points={puntos(TRI_E, px)} fill={`${C_A}22`} stroke={C_A} strokeWidth={1.5} strokeDasharray="3 3" />
            <AnimatedPath animatedProps={figura} fill={`${C_A}66`} stroke={C_A} strokeWidth={2.5} strokeLinejoin="round" />
            {/* Bajo A, entre el eje y y la recta y = x. */}
            <EtiquetaPunto {...px({ x: 1.2, y: 2.4 })} dx={0} dy={0} texto="A(1, 3)" color={C_A} ancho={ancho} alto={alto} />
            {(['x', 'y', 'yx'] as Eje[]).map((e) => {
              const { a, b } = lineaEje(e);
              return (
                <Line
                  key={`z${e}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#ffffff"
                  strokeOpacity={0.01}
                  strokeWidth={26}
                  onPress={() => tocar(e)}
                />
              );
            })}
          </Svg>
        )}
      </View>
      {logrado ? (
        <Resultado texto="Eje y: (x, y) → (−x, y) · y = x: (x, y) → (y, x). Cada punto queda a la misma distancia del espejo" />
      ) : aviso ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>{aviso}</Text>
      ) : (
        <View style={styles.chips}>
          {(['x', 'y', 'yx'] as Eje[]).map((e) => (
            <BotonMarca
              key={e}
              texto={NOMBRE_EJE[e]}
              compacto
              accesible={`Espejo ${NOMBRE_EJE[e]}`}
              onPress={() => tocar(e)}
              deshabilitado={ocupado}
            />
          ))}
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Pizarras de los pasos numéricos ────────────────────────────────────────────────────

function Marco({
  onLayout,
  pie,
  resuelto,
  children,
}: {
  onLayout: (e: LayoutChangeEvent) => void;
  pie: string;
  resuelto: boolean;
  children: ReactNode;
}) {
  return (
    <View style={styles.contenedor} onLayout={onLayout}>
      {children}
      <Text style={[styles.pie, resuelto && { color: '#86efac' }]}>{pie}</Text>
    </View>
  );
}

function useAvance(retraso: number, duracion: number) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(retraso, withTiming(1, { duration: duracion, easing: EASE, reduceMotion: RM })));
  }, [p, retraso, duracion]);
  return p;
}
function useAcierto(resuelto: boolean) {
  const r = useSharedValue(resuelto ? 1 : 0);
  useEffect(() => {
    r.set(withTiming(resuelto ? 1 : 0, { duration: 900, easing: EASE, reduceMotion: RM }));
  }, [r, resuelto]);
  return r;
}

/** Paso 4: el vector v = (4, −3) nace en el origen (no es un lugar) y, al acertar, se traslada hasta A. */
export function VisualVectorDesdeA({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useAvance(300, 900);
  const r = useAcierto(resuelto);
  const X = { min: -3, max: 5 };
  const Y = { min: -4, max: 6 };
  const u = Math.max(12, Math.min((ancho - 40) / (X.max - X.min), 24));
  const x0 = (ancho - (X.max - X.min) * u) / 2;
  const px = (q: Punto) => ({ x: x0 + (q.x - X.min) * u, y: 8 + (Y.max - q.y) * u });
  const alto = (Y.max - Y.min) * u + 22;
  const A = { x: -2, y: 5 };
  const V = { x: 4, y: -3 };
  const O = px({ x: 0, y: 0 });
  const pA = px(A);
  const flecha = useAnimatedProps(() => {
    const k = r.get();
    const sx = O.x + (pA.x - O.x) * k;
    const sy = O.y + (pA.y - O.y) * k;
    return { x1: sx, y1: sy, x2: sx + V.x * u * p.get(), y2: sy - V.y * u * p.get() };
  });
  const llegada = useAnimatedProps(() => ({ opacity: Math.max(0, (r.get() - 0.8) / 0.2) }));
  const pA2 = px({ x: A.x + V.x, y: A.y + V.y });
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'A′ = (−2 + 4, 5 + (−3)) = (2, 2)' : 'v = (4, −3) no es un lugar: es moverse 4 a la derecha y 3 hacia abajo desde A'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Cuadricula xmin={X.min} xmax={X.max} ymin={Y.min} ymax={Y.max} px={px} />
          <AnimatedLine animatedProps={flecha} stroke={C_C} strokeWidth={3} strokeLinecap="round" />
          <Circle cx={pA.x} cy={pA.y} r={5} fill={C_A} />
          <SvgText x={pA.x - 7} y={pA.y - 7} fill={C_A} fontSize={12} fontWeight="bold" textAnchor="end">
            A(−2, 5)
          </SvgText>
          <SvgText x={O.x + V.x * u * 0.5 + 6} y={O.y - V.y * u * 0.5 + 4} fill={C_C} fontSize={12} fontWeight="bold">
            {resuelto ? '' : 'v'}
          </SvgText>
          <AnimatedG animatedProps={llegada}>
            <Circle cx={pA2.x} cy={pA2.y} r={6} fill={C_B} stroke="#ffffff" strokeWidth={2} />
            <SvgText x={pA2.x + 8} y={pA2.y - 6} fill={C_OK} fontSize={12} fontWeight="bold">
              A′(2, 2)
            </SvgText>
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

/** Paso 5: P(2, 5) y una flecha curva que indica el sentido antihorario; al acertar, el giro se completa. */
export function VisualGiroAntihorario({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useAvance(300, 900);
  const r = useAcierto(resuelto);
  const X = 6;
  const Y = { min: -1, max: 6 };
  const u = Math.max(12, Math.min((ancho - 40) / (2 * X), 24));
  const o = { x: ancho / 2, y: 10 + Y.max * u };
  const alto = (Y.max - Y.min) * u + 24;
  const px = (q: Punto) => ({ x: o.x + q.x * u, y: o.y - q.y * u });
  const P = { x: 2, y: 5 };
  const R = Math.hypot(P.x, P.y) * u;
  const a0 = Math.atan2(P.y, P.x);
  const arco = useAnimatedProps(() => {
    const g = (Math.PI / 2) * (0.35 * p.get() + 0.65 * r.get());
    const a1 = a0 + g;
    return {
      d: `M ${o.x + Math.cos(a0) * R} ${o.y - Math.sin(a0) * R} A ${R} ${R} 0 0 0 ${o.x + Math.cos(a1) * R} ${o.y - Math.sin(a1) * R}`,
    };
  });
  const brazo = useAnimatedProps(() => ({ opacity: r.get() }));
  const pP = px(P);
  const pP2 = px({ x: -5, y: 2 });
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={
        resuelto
          ? '(2, 5) → (−5, 2): la y pasa adelante con el signo cambiado'
          : 'Antihorario: contrario a las agujas del reloj. Regla: (x, y) → (−y, x)'
      }>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Cuadricula xmin={-X} xmax={X} ymin={Y.min} ymax={Y.max} px={px} />
          <Line x1={o.x} y1={o.y} x2={pP.x} y2={pP.y} stroke={C_A} strokeWidth={2.5} />
          <AnimatedPath animatedProps={arco} fill="none" stroke={C_C} strokeWidth={2.5} strokeDasharray="6 4" />
          <AnimatedG animatedProps={brazo}>
            <Line x1={o.x} y1={o.y} x2={pP2.x} y2={pP2.y} stroke={C_B} strokeWidth={2.5} />
            <Circle cx={pP2.x} cy={pP2.y} r={6} fill={C_B} stroke="#ffffff" strokeWidth={2} />
            <SvgText x={pP2.x} y={pP2.y + 20} fill={C_OK} fontSize={12} fontWeight="bold" textAnchor="middle">
              P′(−5, 2)
            </SvgText>
          </AnimatedG>
          <Circle cx={pP.x} cy={pP.y} r={5} fill={C_A} />
          <SvgText x={pP.x + 8} y={pP.y + 4} fill={C_A} fontSize={12} fontWeight="bold">
            P(2, 5)
          </SvgText>
          <SvgText
            x={o.x + Math.cos(a0 + Math.PI / 3.2) * R * 0.78}
            y={o.y - Math.sin(a0 + Math.PI / 3.2) * R * 0.78}
            fill={C_C}
            fontSize={13}
            fontWeight="bold"
            textAnchor="middle">
            ↺ 90°
          </SvgText>
          <Circle cx={o.x} cy={o.y} r={4} fill={C_TXT} />
        </Svg>
      )}
    </Marco>
  );
}

/** Desafío: P(3, −2), primero el espejo (eje x) y después el vector (−1, 4). */
export function VisualReflejarTrasladar({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const X = { min: -1, max: 5 };
  const Y = { min: -3, max: 7 };
  const u = Math.max(12, Math.min((ancho - 40) / (X.max - X.min), 22));
  const x0 = (ancho - (X.max - X.min) * u) / 2;
  const px = (q: Punto) => ({ x: x0 + (q.x - X.min) * u, y: 8 + (Y.max - q.y) * u });
  const alto = (Y.max - Y.min) * u + 22;
  const P = px({ x: 3, y: -2 });
  const P1 = px({ x: 3, y: 2 });
  const P2 = px({ x: 2, y: 6 });
  const camino = useAnimatedProps(() => ({ opacity: r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '(3, −2) → (3, 2) → (3 − 1, 2 + 4) = (2, 6)' : 'El orden importa: 1° espejo en el eje x, 2° moverse con el vector (−1, 4)'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Cuadricula xmin={X.min} xmax={X.max} ymin={Y.min} ymax={Y.max} px={px} />
          <Line
            x1={px({ x: X.min, y: 0 }).x}
            y1={px({ x: 0, y: 0 }).y}
            x2={px({ x: X.max, y: 0 }).x}
            y2={px({ x: 0, y: 0 }).y}
            stroke={C_A}
            strokeWidth={3}
            strokeDasharray="8 5"
          />
          <AnimatedG animatedProps={camino}>
            <Line x1={P.x} y1={P.y} x2={P1.x} y2={P1.y} stroke={C_A} strokeWidth={2} strokeDasharray="4 4" />
            <Line x1={P1.x} y1={P1.y} x2={P2.x} y2={P2.y} stroke={C_C} strokeWidth={2.5} />
            <Circle cx={P1.x} cy={P1.y} r={5} fill={C_A} />
            <Circle cx={P2.x} cy={P2.y} r={6} fill={C_B} stroke="#ffffff" strokeWidth={2} />
            <SvgText x={P1.x + 8} y={P1.y + 4} fill={C_A} fontSize={11} fontWeight="bold">
              (3, 2)
            </SvgText>
            <SvgText x={P2.x + 8} y={P2.y + 4} fill={C_OK} fontSize={12} fontWeight="bold">
              (2, 6)
            </SvgText>
          </AnimatedG>
          <Circle cx={P.x} cy={P.y} r={5} fill={C_K} />
          <SvgText x={P.x + 8} y={P.y + 4} fill={C_K} fontSize={12} fontWeight="bold">
            P(3, −2)
          </SvgText>
          <SvgText x={px({ x: X.min, y: 0 }).x + 2} y={px({ x: 0, y: 0 }).y - 6} fill={C_A} fontSize={11} fontWeight="bold">
            espejo: eje x
          </SvgText>
        </Svg>
      )}
    </Marco>
  );
}

// ─── Cierre ─────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'Traslación: (x + a, y + b)', detalle: 'El vector dice cuánto moverse, no adónde', color: C_A },
  { regla: 'Rotación ↺ 90°: (−y, x)', detalle: '↻ 90° es (y, −x) · 180° es (−x, −y)', color: C_B },
  { regla: 'Reflexión: eje x (x, −y) · eje y (−x, y)', detalle: 'Con y = x las coordenadas se intercambian: (y, x)', color: C_C },
  { regla: 'Forma y tamaño se conservan', detalle: 'Solo la reflexión deja la figura al revés', color: C_K },
];

/** Gráfico de cierre de L45. */
export function GraficoIsometriasReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={RotateInDownRight.duration(480)
            .delay(i * 160)
            .reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(780).reduceMotion(RM)} style={styles.trampa}>
        Reflexión cambia un signo; rotación de 180° cambia los dos.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  lienzo: { width: '100%', borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  calco: { position: 'absolute' },
  fila: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5 },
  chipTxt: { fontSize: 12, fontWeight: '900' },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 15, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  explica: { gap: 4, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: '#2A3550', backgroundColor: '#0B1020' },
  explicaTxt: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '700', lineHeight: 19 },
  explicaNota: { color: '#cbd5e1', fontSize: 12.5, fontWeight: '600', lineHeight: 17 },
  lista: { gap: 8 },
  opcion: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5 },
  opcionTxt: { color: colors.textSecondary, fontSize: 15, fontWeight: '800', textAlign: 'center' },
});
