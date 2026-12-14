import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  ReduceMotion,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Segmentado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L28 · Conclusión de Geometría: «Arquitecto de la plaza». Toda la actividad es un proyecto: el
 * alumno diseña una plaza de barrio y cada paso usa una herramienta del eje (perímetro y área del
 * terreno, Pitágoras para el camino, tangente para la rampa, m / m² / m³ en el pedido de materiales,
 * k² en la maqueta). La plaza se va construyendo de un paso al otro y al final cobra vida.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const LIENZO = '#0B1020';
const TIERRA = '#3a2c1c';
const PASTO = '#166534';
const CAMINO = '#cbd5e1';
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.77, 0, 0.175, 1);

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Punto = { x: number; y: number };

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

/** Etiqueta con fondo del lienzo, centrada en (x, y) y sin salirse. */
function Etiqueta({
  x,
  y,
  texto,
  color,
  ancho,
  alto,
  grande = false,
}: {
  x: number;
  y: number;
  texto: string;
  color: string;
  ancho: number;
  alto: number;
  grande?: boolean;
}) {
  const w = texto.length * (grande ? 7.6 : 6.6) + 8;
  const h = grande ? 19 : 16;
  const cx = Math.max(w / 2 + 2, Math.min(ancho - w / 2 - 2, x));
  const cy = Math.max(h / 2 + 2, Math.min(alto - h / 2 - 2, y));
  return (
    <G>
      <Rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={5} fill={LIENZO} opacity={0.9} />
      <SvgText x={cx} y={cy + (grande ? 4.5 : 4)} fill={color} fontSize={grande ? 13 : 11.5} fontWeight="bold" textAnchor="middle">
        {texto}
      </SvgText>
    </G>
  );
}

/** Lista vertical de opciones (las fórmulas no caben lado a lado en un teléfono). */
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

function useReloj() {
  const relojRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (relojRef.current) clearTimeout(relojRef.current);
    },
    [],
  );
  return relojRef;
}

// ─── La plaza (vista desde arriba) ──────────────────────────────────────────────────────

/** Terreno de 40 m × 30 m. Fuera de él, a la izquierda, entra la rampa. */
const PLAZA = { largo: 40, ancho: 30 };
const FUENTE = { x: 30, y: 9, r: 2 };
const RAMPA = { x0: -7, y0: 13, y1: 17 };
const ARBOLES: Punto[] = [
  { x: 5, y: 24 },
  { x: 11, y: 26 },
  { x: 6, y: 17 },
  { x: 34, y: 25 },
  { x: 36, y: 18 },
  { x: 16, y: 4 },
  { x: 23, y: 3 },
];

type Pieza = 'camino' | 'rampa' | 'cerca' | 'pasto' | 'fuente';

type Escala = { s: number; ox: number; oy: number; ancho: number; alto: number };

/** Escala de la vista aérea: x de −9 a 43 m e y de −3 a 33 m. */
function escalaPlaza(ancho: number, altoMax = 250): Escala {
  const s = Math.max(3, Math.min((ancho - 16) / 52, altoMax / 36));
  const usado = 52 * s;
  return { s, ox: (ancho - usado) / 2 + 9 * s, oy: 33 * s + 6, ancho, alto: 36 * s + 12 };
}
const enPlaza = (e: Escala, p: Punto): Punto => ({ x: e.ox + p.x * e.s, y: e.oy - p.y * e.s });

/** Dibuja la plaza con las piezas ya construidas. Va dentro de un <Svg>. */
function PlazaAerea({ e, piezas }: { e: Escala; piezas: Pieza[] }) {
  const tiene = (p: Pieza) => piezas.includes(p);
  const a = enPlaza(e, { x: 0, y: PLAZA.ancho });
  const w = PLAZA.largo * e.s;
  const h = PLAZA.ancho * e.s;
  const o = enPlaza(e, { x: 0, y: 0 });
  const c = enPlaza(e, { x: PLAZA.largo, y: PLAZA.ancho });
  const f = enPlaza(e, FUENTE);
  const r0 = enPlaza(e, { x: RAMPA.x0, y: RAMPA.y1 });
  return (
    <G>
      <Rect x={a.x} y={a.y} width={w} height={h} fill={tiene('pasto') ? PASTO : TIERRA} stroke="#a16207" strokeWidth={1.5} />
      {tiene('pasto') &&
        Array.from({ length: 9 }, (_, i) => {
          const y = a.y + ((i + 0.5) * h) / 9;
          return <Line key={i} x1={a.x + 4} y1={y} x2={a.x + w - 4} y2={y} stroke="#15803d" strokeWidth={1} strokeDasharray="2 7" />;
        })}
      {tiene('rampa') && (
        <G>
          <Rect x={r0.x} y={r0.y} width={-RAMPA.x0 * e.s} height={(RAMPA.y1 - RAMPA.y0) * e.s} fill="#64748b" />
          {Array.from({ length: 5 }, (_, i) => {
            const x = r0.x + ((i + 0.5) * -RAMPA.x0 * e.s) / 5;
            return <Line key={i} x1={x} y1={r0.y + 1} x2={x} y2={r0.y + (RAMPA.y1 - RAMPA.y0) * e.s - 1} stroke="#94a3b8" strokeWidth={1.2} />;
          })}
        </G>
      )}
      {tiene('camino') && (
        <G>
          <Line x1={o.x} y1={o.y} x2={c.x} y2={c.y} stroke="#475569" strokeWidth={Math.max(6, 2.2 * e.s)} strokeLinecap="round" />
          <Line x1={o.x} y1={o.y} x2={c.x} y2={c.y} stroke={CAMINO} strokeWidth={Math.max(4, 1.6 * e.s)} strokeDasharray="5 2" />
        </G>
      )}
      {tiene('fuente') && (
        <G>
          <Circle cx={f.x} cy={f.y} r={FUENTE.r * e.s + 2.5} fill="#94a3b8" />
          <Circle cx={f.x} cy={f.y} r={FUENTE.r * e.s} fill="#0e7490" />
          <Circle cx={f.x} cy={f.y} r={FUENTE.r * e.s * 0.45} fill={C_A} opacity={0.7} />
        </G>
      )}
      {tiene('cerca') && <Rect x={a.x - 3} y={a.y - 3} width={w + 6} height={h + 6} fill="none" stroke={C_B} strokeWidth={2} strokeDasharray="7 4" />}
    </G>
  );
}

// ─── Intro: el terreno ──────────────────────────────────────────────────────────────────

const PASO_M = 5;
const MAX_X = 60;
const MAX_Y = 45;
const PERIMETRO_META = 140;
const AREA_META = 1200;

/** Fase Descubrir: se arrastra la esquina del terreno; perímetro y área cambian en vivo. */
export function EscenaTerrenoPlaza({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [C, setC] = useState<Punto>({ x: 20, y: 20 });
  const [vioMismoPerimetro, setVioMismoPerimetro] = useState(false);
  const ultimo = useSharedValue(2020);
  const avisado = useRef(false);
  const bloquearScroll = useBloqueoScroll();

  const u = Math.max(3, Math.min((ancho - 40) / MAX_X, 270 / MAX_Y));
  const ox = (ancho - MAX_X * u) / 2 + 6;
  const oy = MAX_Y * u + 14;
  const alto = MAX_Y * u + 40;
  const p = (q: Punto) => ({ x: ox + q.x * u, y: oy - q.y * u });

  const perimetro = 2 * (C.x + C.y);
  const area = C.x * C.y;
  const okP = perimetro === PERIMETRO_META;
  const okA = area === AREA_META;
  const listo = okP && okA;
  if (okP && !okA && !vioMismoPerimetro) setVioMismoPerimetro(true);
  useEffect(() => {
    if (listo && !avisado.current) {
      avisado.current = true;
      onMeta();
    }
  }, [listo, onMeta]);

  const mover = (x: number, y: number) => setC({ x, y });
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((ev) => {
      scheduleOnRN(bloquearScroll, true);
      const x = Math.max(PASO_M, Math.min(MAX_X, Math.round((ev.x - ox) / u / PASO_M) * PASO_M));
      const y = Math.max(PASO_M, Math.min(MAX_Y, Math.round((oy - ev.y) / u / PASO_M) * PASO_M));
      if (x * 100 + y !== ultimo.get()) {
        ultimo.set(x * 100 + y);
        scheduleOnRN(mover, x, y);
      }
    })
    .onUpdate((ev) => {
      const x = Math.max(PASO_M, Math.min(MAX_X, Math.round((ev.x - ox) / u / PASO_M) * PASO_M));
      const y = Math.max(PASO_M, Math.min(MAX_Y, Math.round((oy - ev.y) / u / PASO_M) * PASO_M));
      if (x * 100 + y !== ultimo.get()) {
        ultimo.set(x * 100 + y);
        scheduleOnRN(mover, x, y);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const o = p({ x: 0, y: 0 });
  const sc = p(C);
  const lineas: ReactNode[] = [];
  for (let x = 0; x <= MAX_X; x += PASO_M) {
    const a = p({ x, y: 0 });
    const b = p({ x, y: MAX_Y });
    lineas.push(<Line key={`v${x}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1e293b" strokeWidth={1} />);
  }
  for (let y = 0; y <= MAX_Y; y += PASO_M) {
    const a = p({ x: 0, y });
    const b = p({ x: MAX_X, y });
    lineas.push(<Line key={`h${y}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1e293b" strokeWidth={1} />);
  }

  const estado = listo
    ? '¡Terreno aprobado! 40 m × 30 m: perímetro 140 m y área 1200 m².'
    : okP
      ? `El perímetro ya da 140 m, pero el área es ${area} m². Con el mismo perímetro se puede encerrar distinta área.`
      : vioMismoPerimetro
        ? 'Busca otro rectángulo con perímetro 140 m: ¿cuál encierra justo 1200 m²?'
        : 'Arrastra la esquina amarilla. El municipio pide 140 m de perímetro y 1200 m² de área.';

  return (
    <Tarjeta logrado={listo}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                {lineas}
                <Rect x={o.x} y={sc.y} width={sc.x - o.x} height={o.y - sc.y} fill={listo ? PASTO : TIERRA} stroke={listo ? C_OK : '#a16207'} strokeWidth={2} />
                <Etiqueta x={(o.x + sc.x) / 2} y={o.y + 14} texto={`${C.x} m`} color={C_A} ancho={ancho} alto={alto} />
                <Etiqueta x={sc.x + 22} y={(o.y + sc.y) / 2} texto={`${C.y} m`} color={C_A} ancho={ancho} alto={alto} />
                <Circle cx={sc.x} cy={sc.y} r={17} fill={C_B} opacity={0.2} />
                <Circle cx={sc.x} cy={sc.y} r={8.5} fill={C_B} stroke="#ffffff" strokeWidth={2} />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.fila}>
        <View style={[styles.medida, { borderColor: okP ? C_OK : '#334155' }]}>
          <Text style={styles.medidaEtq}>Perímetro (cerca)</Text>
          <Text style={[styles.medidaNum, { color: okP ? C_OK : C_B }]}>{perimetro} m</Text>
          <Text style={styles.medidaMeta}>meta 140 m</Text>
        </View>
        <View style={[styles.medida, { borderColor: okA ? C_OK : '#334155' }]}>
          <Text style={styles.medidaEtq}>Área (suelo)</Text>
          <Text style={[styles.medidaNum, { color: okA ? C_OK : C_B }]}>{area} m²</Text>
          <Text style={styles.medidaMeta}>meta 1200 m²</Text>
        </View>
      </View>
      <Text style={[styles.estado, listo && { color: '#86efac' }]}>{estado}</Text>
    </Tarjeta>
  );
}

// ─── Paso 1: el camino (Pitágoras) ──────────────────────────────────────────────────────

const LARGO_CAMINO = 50;
const PEDIDOS_CAMINO = [30, 40, 50, 60, 70, 80];

/** Se piden metros de adoquines y el camino diagonal se pavimenta: si faltan, queda corto; si sobran, se amontonan. */
export function EscenaCaminoPlaza({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [i, setI] = useState(acertado ? PEDIDOS_CAMINO.indexOf(LARGO_CAMINO) : 0);
  const [puesto, setPuesto] = useState<number | null>(acertado ? LARGO_CAMINO : null);
  const [ocupado, setOcupado] = useState(false);
  const [logrado, setLogrado] = useState(acertado);
  const avance = useSharedValue(acertado ? 1 : 0);
  const relojRef = useReloj();

  const e = escalaPlaza(ancho);
  const n = PEDIDOS_CAMINO[i] ?? 30;
  const o = enPlaza(e, { x: 0, y: 0 });
  const c = enPlaza(e, { x: PLAZA.largo, y: PLAZA.ancho });

  const pavimentar = () => {
    if (ocupado || logrado) return;
    setOcupado(true);
    setPuesto(n);
    avance.set(0);
    avance.set(withTiming(Math.min(n, LARGO_CAMINO) / LARGO_CAMINO, { duration: 1100, easing: EASE, reduceMotion: RM }));
    relojRef.current = setTimeout(() => {
      setOcupado(false);
      if (n === LARGO_CAMINO) {
        setLogrado(true);
        onCompletado();
      } else if (n < LARGO_CAMINO) {
        onError(
          n === 40 || n === 30
            ? `Con ${n} m el camino queda corto: ${n} m es solo un lado del terreno. La diagonal es la hipotenusa de un triángulo de catetos 40 y 30.`
            : `Con ${n} m el camino no alcanza a cruzar. Calcula la diagonal: √(40² + 30²).`,
        );
      } else {
        onError(
          n === 70
            ? 'Sobran 20 m: 70 m es ir por los dos bordes (40 + 30). La diagonal es un atajo más corto: es la hipotenusa.'
            : `Sobran ${n - LARGO_CAMINO} m de adoquines. Calcula la diagonal exacta: √(40² + 30²).`,
        );
      }
    }, 1250);
  };

  const fin = useAnimatedProps(() => ({
    x2: o.x + (c.x - o.x) * avance.get(),
    y2: o.y + (c.y - o.y) * avance.get(),
  }));
  const sobra = puesto !== null && puesto > LARGO_CAMINO && !ocupado;
  const falta = puesto !== null && puesto < LARGO_CAMINO && !ocupado;
  const medio = { x: (o.x + c.x) / 2, y: (o.y + c.y) / 2 };

  return (
    <Tarjeta logrado={logrado}>
      <View style={[styles.lienzo, { height: e.alto }]} onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={e.alto}>
            <PlazaAerea e={e} piezas={[]} />
            <Line x1={o.x} y1={o.y} x2={c.x} y2={c.y} stroke="#64748b" strokeWidth={2} strokeDasharray="4 5" />
            <AnimatedLine x1={o.x} y1={o.y} animatedProps={fin} stroke="#475569" strokeWidth={Math.max(6, 2.2 * e.s)} strokeLinecap="round" />
            <AnimatedLine x1={o.x} y1={o.y} animatedProps={fin} stroke={CAMINO} strokeWidth={Math.max(4, 1.6 * e.s)} strokeDasharray="5 2" />
            {sobra &&
              Array.from({ length: Math.min(8, (puesto - LARGO_CAMINO) / 5) }, (_, k) => (
                <Rect key={k} x={c.x + 4 + (k % 4) * 7} y={c.y - 14 - Math.floor(k / 4) * 6} width={6} height={5} fill={CAMINO} stroke="#475569" />
              ))}
            {falta && <Circle cx={o.x + (c.x - o.x) * (puesto / LARGO_CAMINO)} cy={o.y + (c.y - o.y) * (puesto / LARGO_CAMINO)} r={6} fill="none" stroke={C_ROJO} strokeWidth={2} />}
            <Etiqueta x={(o.x + c.x) / 2} y={o.y + 12} texto="40 m" color={C_A} ancho={ancho} alto={e.alto} />
            <Etiqueta x={c.x + 20} y={(o.y + c.y) / 2} texto="30 m" color={C_A} ancho={ancho} alto={e.alto} />
            <Etiqueta x={medio.x - 30} y={medio.y - 12} texto={logrado ? '50 m' : '¿largo?'} color={logrado ? C_OK : C_B} ancho={ancho} alto={e.alto} grande />
            <Circle cx={o.x} cy={o.y} r={4} fill="#ffffff" />
            <Circle cx={c.x} cy={c.y} r={4} fill="#ffffff" />
          </Svg>
        )}
      </View>
      {logrado ? (
        <Resultado texto="Camino = √(40² + 30²) = √2500 = 50 m. La diagonal es la hipotenusa: más corta que ir por los bordes (70 m)" />
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Adoquines a pedir"
            valor={`${n} m`}
            color={C_B}
            onMenos={() => setI((x) => Math.max(0, x - 1))}
            onMas={() => setI((x) => Math.min(PEDIDOS_CAMINO.length - 1, x + 1))}
            menosDeshabilitado={i === 0 || ocupado}
            masDeshabilitado={i === PEDIDOS_CAMINO.length - 1 || ocupado}
            accesibleMenos="Pedir menos adoquines"
            accesibleMas="Pedir más adoquines"
          />
          <BotonMarca texto={ocupado ? 'Pavimentando…' : 'Pavimentar el camino'} icono="construct-outline" deshabilitado={ocupado} onPress={pavimentar} />
          <Text style={styles.estado}>El camino cruza en diagonal de una esquina a la otra. Pide justo los metros que mide.</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: la rampa (tangente) ────────────────────────────────────────────────────────

const ALTURA_RAMPA = 2;
const LARGOS_RAMPA = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];
const LARGO_JUSTO = 20;
const ANGULO_MAX = 6;
const anguloRampa = (L: number) => (Math.atan(ALTURA_RAMPA / L) * 180) / Math.PI;
const grados = (g: number) => `${(Math.round(g * 10) / 10).toString().replace('.', ',')}°`;

const OPC_RAMPA = [
  { txt: 'sen α = altura ÷ rampa', pista: 'El seno usa la rampa inclinada (la hipotenusa). Aquí comparamos la altura con el largo en el suelo.' },
  { txt: 'cos α = largo ÷ rampa', pista: 'El coseno tampoco: usa la rampa inclinada. La altura y el largo del suelo son los dos catetos.' },
  { txt: 'tan α = altura ÷ largo', pista: '' },
];

/** Vista de lado: el pie de la rampa se aleja o acerca; el ángulo se mide en vivo y debe quedar bajo 6°. */
export function EscenaRampaPlaza({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [i, setI] = useState(acertado ? LARGOS_RAMPA.indexOf(LARGO_JUSTO) : 1);
  const [pregunta, setPregunta] = useState(acertado);
  const [elegida, setElegida] = useState<number | null>(acertado ? 2 : null);
  const [logrado, setLogrado] = useState(acertado);
  const actual = useSharedValue(acertado ? LARGOS_RAMPA.indexOf(LARGO_JUSTO) : 1);
  const bloquearScroll = useBloqueoScroll();

  const L = LARGOS_RAMPA[i] ?? 6;
  const ang = anguloRampa(L);
  const s = Math.max(6, Math.min((ancho - 40) / 28, 14));
  const x0 = ancho - 22 - 4 * s; // borde de la plaza (arriba de la rampa)
  const suelo = 26 + 7 * s;
  const alto = suelo + 34;
  const pie = { x: x0 - L * s, y: suelo };
  const cima = { x: x0, y: suelo - ALTURA_RAMPA * s * 3 };
  // La altura se dibuja ×3 para que se vea; el ángulo que se lee es el real.

  const mover = (n: number) => setI(n);
  const pan = Gesture.Pan()
    .activeOffsetX([-3, 3])
    .enabled(!pregunta && !logrado)
    .onBegin(() => {
      scheduleOnRN(bloquearScroll, true);
    })
    .onUpdate((ev) => {
      const largo = (x0 - ev.x) / s;
      const n = Math.max(0, Math.min(LARGOS_RAMPA.length - 1, Math.round((largo - 4) / 2)));
      if (n !== actual.get()) {
        actual.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const comprobar = () => {
    if (pregunta || logrado) return;
    if (L < LARGO_JUSTO) {
      onError(`Muy empinada: ${grados(ang)} pasa el máximo de 6°. Aleja el pie de la rampa para que suba más suave.`);
      return;
    }
    if (L > LARGO_JUSTO) {
      onError(`Cumple (${grados(ang)}), pero ocupa más plaza de la necesaria. Busca la rampa más corta que no pase de 6°.`);
      return;
    }
    setPregunta(true);
  };

  const correcta = OPC_RAMPA.findIndex((o) => !o.pista);
  const elegir = (k: number) => {
    if (logrado) return;
    const op = OPC_RAMPA[k];
    if (!op) return;
    setElegida(k);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const ok = ang <= ANGULO_MAX;
  return (
    <Tarjeta logrado={logrado}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                <Rect x={0} y={suelo} width={ancho} height={alto - suelo} fill="#1e293b" />
                <Rect x={x0} y={cima.y} width={ancho - x0} height={suelo - cima.y} fill={PASTO} stroke="#15803d" />
                <SvgText x={x0 + (ancho - x0) / 2} y={cima.y - 6} fill="#86efac" fontSize={11} fontWeight="bold" textAnchor="middle">
                  plaza
                </SvgText>
                <Path d={`M ${pie.x} ${pie.y} L ${cima.x} ${cima.y} L ${cima.x} ${suelo} Z`} fill="#64748b" opacity={0.85} />
                <Line x1={pie.x} y1={pie.y} x2={cima.x} y2={cima.y} stroke={ok ? C_OK : C_ROJO} strokeWidth={3.5} strokeLinecap="round" />
                <Path d={`M ${pie.x + 26} ${pie.y} A 26 26 0 0 0 ${pie.x + 26 * Math.cos(Math.atan2(suelo - cima.y, L * s))} ${pie.y - 26 * Math.sin(Math.atan2(suelo - cima.y, L * s))}`} fill="none" stroke={C_B} strokeWidth={2} />
                <Etiqueta x={x0 + 26} y={(cima.y + suelo) / 2} texto="2 m" color={C_A} ancho={ancho} alto={alto} />
                <Etiqueta x={(pie.x + x0) / 2} y={suelo + 14} texto={`largo ${L} m`} color={C_A} ancho={ancho} alto={alto} />
                <Etiqueta x={pie.x + 50} y={pie.y - 12} texto="α" color={C_B} ancho={ancho} alto={alto} />
                {!pregunta && !logrado && (
                  <>
                    <Circle cx={pie.x} cy={pie.y} r={16} fill={C_B} opacity={0.2} />
                    <Circle cx={pie.x} cy={pie.y} r={8} fill={C_B} stroke="#ffffff" strokeWidth={2} />
                  </>
                )}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={[styles.lectura, { color: ok ? C_OK : C_ROJO }]}>α ≈ {grados(ang)}</Text>
      <Text style={styles.estado}>Norma: la rampa no puede pasar de 6°. (El dibujo exagera la altura para que se vea.)</Text>
      {logrado ? (
        <Resultado texto="tan α = altura ÷ largo = 2 ÷ 20 = 0,1 → α ≈ 5,7°. La tangente compara los dos catetos" />
      ) : pregunta ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¡Rampa aprobada! ¿Qué razón compara la altura con el largo del suelo?</Text>
          <ListaOpciones opciones={OPC_RAMPA.map((o) => o.txt)} elegida={elegida} correcta={correcta} onElegir={elegir} />
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Largo en el suelo"
            valor={`${L} m`}
            color={C_B}
            onMenos={() => setI((x) => Math.max(0, x - 1))}
            onMas={() => setI((x) => Math.min(LARGOS_RAMPA.length - 1, x + 1))}
            menosDeshabilitado={i === 0}
            masDeshabilitado={i === LARGOS_RAMPA.length - 1}
            accesibleMenos="Acortar la rampa"
            accesibleMas="Alargar la rampa"
          />
          <BotonMarca texto="Construir la rampa" icono="hammer-outline" onPress={comprobar} />
          <Text style={styles.estado}>Arrastra el pie de la rampa: la más corta que cumpla la norma.</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: el pedido de materiales (m, m², m³) ────────────────────────────────────────

const PEDIDO = [
  {
    clave: 'cerca',
    titulo: 'Cerca alrededor de la plaza',
    detalle: 'Rodea el terreno de 40 m × 30 m',
    opciones: [
      { txt: '70 m', pista: 'La cerca rodea los cuatro lados, no solo dos: 2 · (40 + 30).' },
      { txt: '140 m', pista: '' },
      { txt: '1200 m²', pista: 'Eso es una superficie. La cerca es un largo: se pide en metros (perímetro).' },
    ],
  },
  {
    clave: 'pasto',
    titulo: 'Pasto para el suelo',
    detalle: 'Cubre el terreno de 40 m × 30 m',
    opciones: [
      { txt: '140 m', pista: 'Con 140 m de pasto solo cubres una línea alrededor. El pasto cubre la superficie: área en m².' },
      { txt: '1200 m³', pista: 'm³ es para lo que se llena (volumen). El pasto es una capa sobre el suelo: área en m².' },
      { txt: '1200 m²', pista: '' },
    ],
  },
  {
    clave: 'agua',
    titulo: 'Agua para la fuente',
    detalle: 'Cilindro de radio 2 m y 1 m de alto (usa π ≈ 3)',
    opciones: [
      { txt: '12 m³', pista: '' },
      { txt: '48 m³', pista: 'Usaste el diámetro (4 m) en vez del radio: 3 · 4² · 1 = 48. Con el radio: 3 · 2² · 1.' },
      { txt: '12 m²', pista: 'El agua llena la fuente: es un volumen y se pide en m³.' },
    ],
  },
] as const;

/** Tres boletas de pedido: elegir cantidad y unidad. Al enviarlo, la cerca, el pasto y la fuente se instalan en la plaza. */
export function EscenaPedidoPlaza({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [elegidas, setElegidas] = useState<(number | null)[]>(
    acertado ? PEDIDO.map((b) => b.opciones.findIndex((o) => !o.pista)) : [null, null, null],
  );
  const [logrado, setLogrado] = useState(acertado);
  const e = escalaPlaza(ancho, 210);

  const enviar = () => {
    if (logrado) return;
    const falta = elegidas.findIndex((x) => x === null);
    if (falta >= 0) {
      onError(`Falta elegir: ${PEDIDO[falta]?.titulo.toLowerCase()}.`);
      return;
    }
    for (let k = 0; k < PEDIDO.length; k++) {
      const op = PEDIDO[k]?.opciones[elegidas[k] ?? 0];
      if (op?.pista) {
        onError(`${PEDIDO[k]?.titulo}: ${op.pista}`);
        return;
      }
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={[styles.lienzo, { height: e.alto }]} onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={e.alto}>
            <PlazaAerea e={e} piezas={logrado ? ['pasto', 'rampa', 'camino', 'fuente', 'cerca'] : ['rampa', 'camino']} />
            {!logrado && (
              <Circle cx={enPlaza(e, FUENTE).x} cy={enPlaza(e, FUENTE).y} r={FUENTE.r * e.s} fill="none" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="3 3" />
            )}
          </Svg>
        )}
      </View>
      {logrado ? (
        <Animated.View entering={FadeIn.duration(300).reduceMotion(RM)}>
          <Resultado texto="Cerca = perímetro (m) · Pasto = área (m²) · Agua = volumen (m³), siempre con el radio" />
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          {PEDIDO.map((b, k) => (
            <View key={b.clave} style={styles.boleta}>
              <Text style={styles.boletaTitulo}>{b.titulo}</Text>
              <Text style={styles.boletaDetalle}>{b.detalle}</Text>
              <Segmentado
                opciones={b.opciones.map((o) => o.txt)}
                elegida={elegidas[k] ?? null}
                onElegir={(n) => setElegidas((lista) => lista.map((v, j) => (j === k ? n : v)))}
                color={C_B}
              />
            </View>
          ))}
          <BotonMarca texto="Enviar el pedido" icono="cube-outline" onPress={enviar} />
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Pizarras de los pasos numéricos ────────────────────────────────────────────────────

function Marco({ onLayout, pie, resuelto, children }: { onLayout: (e: LayoutChangeEvent) => void; pie: string; resuelto: boolean; children: ReactNode }) {
  return (
    <View style={styles.contenedor} onLayout={onLayout}>
      {children}
      <Text style={[styles.pie, resuelto && { color: '#86efac' }]}>{pie}</Text>
    </View>
  );
}

function useAcierto(resuelto: boolean) {
  const r = useSharedValue(resuelto ? 1 : 0);
  useEffect(() => {
    r.set(withTiming(resuelto ? 1 : 0, { duration: 900, easing: EASE, reduceMotion: RM }));
  }, [r, resuelto]);
  return r;
}

/** Tu turno · maqueta: piso real de 8 m × 6 m (48 m²) y su copia con razón 1/4; el área aparece al acertar (3 m²). */
export function VisualMaquetaQuiosco({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const s = Math.max(10, Math.min((ancho - 60) / 11, 26));
  const alto = 6 * s + 46;
  const real = { x: 16, y: 22, w: 8 * s, h: 6 * s };
  const maq = { x: real.x + real.w + 30, y: real.y + real.h - 1.5 * s, w: 2 * s, h: 1.5 * s };
  const si = useAnimatedProps(() => ({ opacity: r.get() }));
  const no = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'Lados ÷ 4 → área ÷ 4² = ÷ 16: 48 ÷ 16 = 3 m²' : 'Cada lado de la maqueta es 1/4 del real. ¿Y el área?'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Rect x={real.x} y={real.y} width={real.w} height={real.h} fill={`${C_A}22`} stroke={C_A} strokeWidth={2} />
          <SvgText x={real.x + real.w / 2} y={real.y + real.h / 2 + 5} fill={C_A} fontSize={15} fontWeight="bold" textAnchor="middle">
            48 m²
          </SvgText>
          <Etiqueta x={real.x + real.w / 2} y={real.y - 10} texto="piso real · 8 m × 6 m" color="#cbd5e1" ancho={ancho} alto={alto} />
          <Rect x={maq.x} y={maq.y} width={maq.w} height={maq.h} fill={`${C_B}33`} stroke={C_B} strokeWidth={2} />
          <Etiqueta x={maq.x + maq.w / 2} y={maq.y - 22} texto="maqueta" color={C_B} ancho={ancho} alto={alto} />
          <Etiqueta x={maq.x + maq.w / 2} y={maq.y - 6} texto="razón 1/4" color="#cbd5e1" ancho={ancho} alto={alto} />
          <AnimatedG animatedProps={no}>
            <Etiqueta x={maq.x + maq.w / 2} y={maq.y + maq.h + 14} texto="? m²" color={C_B} ancho={ancho} alto={alto} grande />
          </AnimatedG>
          <AnimatedG animatedProps={si}>
            <Etiqueta x={maq.x + maq.w / 2} y={maq.y + maq.h + 14} texto="3 m²" color={C_OK} ancho={ancho} alto={alto} grande />
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

/** Desafío (sobrio): jardín rectangular de 24 m de largo con un sendero diagonal de 26 m. */
export function VisualJardinDiagonal({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const s = Math.max(6, Math.min((ancho - 80) / 24, 11));
  const w = 24 * s;
  const h = 10 * s;
  const x = (ancho - w) / 2;
  const y = 18;
  const alto = h + 66;
  const si = useAnimatedProps(() => ({ opacity: r.get() }));
  const no = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'Ancho = √(26² − 24²) = √100 = 10 m · Área = 24 · 10 = 240 m²' : 'Un jardín rectangular de 24 m de largo; su sendero diagonal mide 26 m'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Rect x={x} y={y} width={w} height={h} fill={PASTO} stroke="#15803d" strokeWidth={2} />
          <Line x1={x} y1={y + h} x2={x + w} y2={y} stroke={CAMINO} strokeWidth={4} strokeDasharray="5 2" />
          <Etiqueta x={x + w / 2} y={y + h + 14} texto="24 m" color={C_A} ancho={ancho} alto={alto} />
          <Etiqueta x={x + w / 2 - 8} y={y + h / 2 - 12} texto="26 m" color={C_B} ancho={ancho} alto={alto} />
          <AnimatedG animatedProps={no}>
            <Etiqueta x={x + w + 18} y={y + h / 2} texto="?" color={C_K} ancho={ancho} alto={alto} grande />
            <Etiqueta x={x + w / 2} y={y + h + 42} texto="área = ?" color={C_K} ancho={ancho} alto={alto} grande />
          </AnimatedG>
          <AnimatedG animatedProps={si}>
            <Etiqueta x={x + w + 24} y={y + h / 2} texto="10 m" color={C_OK} ancho={ancho} alto={alto} grande />
            <Etiqueta x={x + w / 2} y={y + h + 42} texto="área = 240 m²" color={C_OK} ancho={ancho} alto={alto} grande />
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

// ─── Cierre: la plaza cobra vida ────────────────────────────────────────────────────────

const HERRAMIENTAS = [
  { txt: 'Perímetro y área', color: C_B },
  { txt: 'Pitágoras', color: C_A },
  { txt: 'Tangente', color: C_K },
  { txt: 'm · m² · m³', color: '#f472b6' },
  { txt: 'Escala k²', color: C_OK },
];

function Arbol({ p, e, retraso }: { p: Punto; e: Escala; retraso: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(withDelay(retraso, withTiming(1, { duration: 420, easing: Easing.out(Easing.back(2)), reduceMotion: RM })));
  }, [v, retraso]);
  const q = enPlaza(e, p);
  const props = useAnimatedProps(() => ({ r: Math.max(0.01, 2.2 * e.s * v.get()) }));
  return (
    <G>
      <AnimatedCircle cx={q.x} cy={q.y} animatedProps={props} fill="#22c55e" stroke="#14532d" strokeWidth={1.5} />
    </G>
  );
}

/** Gráfico de cierre de L28: la plaza terminada se anima (árboles, agua y una persona en el camino) y se aprueba. */
export function GraficoPlazaViva() {
  const [ancho, onLayout] = useAncho();
  const e = escalaPlaza(ancho, 230);
  const paseo = useSharedValue(0);
  const agua = useSharedValue(0);
  useEffect(() => {
    paseo.set(withDelay(900, withRepeat(withTiming(1, { duration: 5200, easing: Easing.inOut(Easing.quad), reduceMotion: RM }), -1, true)));
    agua.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad), reduceMotion: RM }), -1, true));
  }, [paseo, agua]);
  const o = enPlaza(e, { x: 0, y: 0 });
  const c = enPlaza(e, { x: PLAZA.largo, y: PLAZA.ancho });
  const f = enPlaza(e, FUENTE);
  const persona = useAnimatedProps(() => ({ cx: o.x + (c.x - o.x) * paseo.get(), cy: o.y + (c.y - o.y) * paseo.get() }));
  const chorro = useAnimatedProps(() => ({ r: FUENTE.r * e.s * (0.3 + 0.35 * agua.get()), opacity: 0.9 - 0.5 * agua.get() }));
  return (
    <View style={styles.contenedor}>
      <View style={[styles.lienzo, { height: e.alto }]} onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={e.alto}>
            <PlazaAerea e={e} piezas={['pasto', 'rampa', 'camino', 'fuente', 'cerca']} />
            <AnimatedCircle cx={f.x} cy={f.y} animatedProps={chorro} fill="#e0f2fe" />
            {ARBOLES.map((p, k) => (
              <Arbol key={k} p={p} e={e} retraso={200 + k * 120} />
            ))}
            <AnimatedCircle cx={o.x} cy={o.y} animatedProps={persona} r={Math.max(3.5, 1.2 * e.s)} fill={C_B} stroke="#ffffff" strokeWidth={1.5} />
          </Svg>
        )}
        <Animated.View entering={FadeIn.duration(400).delay(1300).reduceMotion(RM)} style={styles.sello} pointerEvents="none">
          <Text style={styles.selloTxt}>PROYECTO APROBADO</Text>
        </Animated.View>
      </View>
      <View style={styles.chips}>
        {HERRAMIENTAS.map((h, k) => (
          <Animated.View
            key={h.txt}
            entering={FadeInUp.duration(380)
              .delay(300 + k * 130)
              .reduceMotion(RM)}
            style={[styles.chip, { borderColor: `${h.color}88` }]}>
            <Text style={[styles.chipTxt, { color: h.color }]}>{h.txt}</Text>
          </Animated.View>
        ))}
      </View>
      <Animated.Text entering={FadeIn.duration(300).delay(1100).reduceMotion(RM)} style={styles.trampa}>
        Antes de calcular, pregúntate qué se mide: un largo (m), una superficie (m²) o lo que se llena (m³).
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 10 },
  controles: { gap: 10 },
  lienzo: { width: '100%', borderRadius: 16, backgroundColor: LIENZO, overflow: 'hidden' },
  fila: { flexDirection: 'row', gap: 8 },
  medida: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 14, borderWidth: 1.5, backgroundColor: LIENZO },
  medidaEtq: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  medidaNum: { fontSize: 22, fontWeight: '900' },
  medidaMeta: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
  lectura: { fontSize: 24, fontWeight: '900', textAlign: 'center' },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  boleta: { gap: 6, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#334155', backgroundColor: LIENZO },
  boletaTitulo: { color: '#e2e8f0', fontSize: 14, fontWeight: '900' },
  boletaDetalle: { color: colors.textMuted, fontSize: 12.5, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5, backgroundColor: LIENZO },
  chipTxt: { fontSize: 12.5, fontWeight: '900' },
  sello: {
    position: 'absolute',
    right: 12,
    top: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: C_OK,
    backgroundColor: 'rgba(11,16,32,0.85)',
    transform: [{ rotate: '-8deg' }],
  },
  selloTxt: { color: C_OK, fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  lista: { gap: 8 },
  opcion: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5 },
  opcionTxt: { color: colors.textSecondary, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
