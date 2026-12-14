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
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L48 (Rectas en el plano). Mecánicas propias: una escalera de «1 a la derecha, sube m»
 * entre dos puntos (B se arrastra por la cuadrícula), una escuadra elástica que se estira primero en
 * horizontal (Δx) y luego en vertical (Δy), una segunda recta que se sintoniza con perillas de m y b
 * hasta quedar paralela, coincidente o perpendicular, y una barra vertical que barre el plano hasta
 * que los puntos de las dos rectas se juntan (intersección).
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_K = '#a78bfa';
const C_C = '#f472b6';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.77, 0, 0.175, 1);

const AnimatedG = Animated.createAnimatedComponent(G);

type Punto = { x: number; y: number };

function mcd(a: number, b: number) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}
/** Entero o decimal con signo menos tipográfico y coma decimal. */
const num = (n: number) => {
  const v = Math.round(n * 100) / 100;
  return `${v < 0 ? '−' : ''}${Math.abs(v)}`.replace('.', ',');
};
/** Fracción n/d simplificada («−1/2», «3»). */
function fraccion(n: number, d: number) {
  if (d < 0) [n, d] = [-n, -d];
  const g = mcd(n, d);
  return d / g === 1 ? num(n / g) : `${num(n / g)}/${d / g}`;
}
/** Texto de y = mx + b con m como texto ya armado. */
function textoRecta(m: string, b: number) {
  const tx = m === '0' ? '' : m === '1' ? 'x' : m === '−1' ? '−x' : m.includes('/') ? `${m.startsWith('−') ? '−' : ''}(${m.replace('−', '')})x` : `${m}x`;
  if (!tx) return `y = ${num(b)}`;
  if (b === 0) return `y = ${tx}`;
  return `y = ${tx} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
}

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

// ─── Plano cartesiano ───────────────────────────────────────────────────────────────────

type Plano = { u: number; ux: number; uy: number; ox: number; oy: number; alto: number; xmin: number; xmax: number; ymin: number; ymax: number };

/**
 * Plano que cabe en `ancho` × `altoMax`. Con `estirar`, cada eje usa su propia escala para llenar el
 * ancho (solo en pizarras sin cuadrícula, donde nada se mide; las escenas usan cuadros iguales).
 */
function crearPlano(ancho: number, xmin: number, xmax: number, ymin: number, ymax: number, altoMax: number, margen = 16, estirar = false): Plano {
  const u = Math.max(8, Math.min((ancho - 2 * margen) / (xmax - xmin), altoMax / (ymax - ymin)));
  const ux = estirar ? Math.max(8, (ancho - 2 * margen) / (xmax - xmin)) : u;
  const uy = estirar ? altoMax / (ymax - ymin) : u;
  return {
    u,
    ux,
    uy,
    ox: (ancho - ux * (xmax - xmin)) / 2 - xmin * ux,
    oy: margen + ymax * uy,
    alto: uy * (ymax - ymin) + 2 * margen,
    xmin,
    xmax,
    ymin,
    ymax,
  };
}
const scr = (pl: Plano, p: Punto): Punto => ({ x: pl.ox + p.x * pl.ux, y: pl.oy - p.y * pl.uy });

/** Tramo visible de y = mx + b dentro del plano (o null si no lo cruza). */
function tramoRecta(pl: Plano, m: number, b: number): [Punto, Punto] | null {
  let x1 = pl.xmin;
  let x2 = pl.xmax;
  if (m !== 0) {
    const xa = (pl.ymin - b) / m;
    const xb = (pl.ymax - b) / m;
    x1 = Math.max(x1, Math.min(xa, xb));
    x2 = Math.min(x2, Math.max(xa, xb));
  } else if (b < pl.ymin || b > pl.ymax) return null;
  if (x1 >= x2) return null;
  return [
    { x: x1, y: m * x1 + b },
    { x: x2, y: m * x2 + b },
  ];
}

function RectaPlano({ pl, m, b, color, ancho = 3, guiones }: { pl: Plano; m: number; b: number; color: string; ancho?: number; guiones?: string }) {
  const t = tramoRecta(pl, m, b);
  if (!t) return null;
  const p = scr(pl, t[0]);
  const q = scr(pl, t[1]);
  return <Line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeDasharray={guiones} />;
}

/** Cuadrícula con ejes y números (para las escenas, donde hay que leer coordenadas). */
function Cuadricula({ pl }: { pl: Plano }) {
  const cada = pl.u < 24 ? 2 : 1;
  const ejeX = pl.ymin <= 0 && pl.ymax >= 0 ? 0 : pl.ymin;
  const ejeY = pl.xmin <= 0 && pl.xmax >= 0 ? 0 : pl.xmin;
  const nodos: ReactNode[] = [];
  for (let x = pl.xmin; x <= pl.xmax; x++) {
    const a = scr(pl, { x, y: pl.ymin });
    const b = scr(pl, { x, y: pl.ymax });
    nodos.push(<Line key={`v${x}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={x === 0 ? '#64748b' : '#1e293b'} strokeWidth={x === 0 ? 1.8 : 1} />);
    if (x !== ejeY && x % cada === 0) {
      const q = scr(pl, { x, y: ejeX });
      nodos.push(
        <SvgText key={`nx${x}`} x={q.x} y={q.y + 12} fill="#64748b" fontSize={9.5} fontWeight="bold" textAnchor="middle">
          {num(x)}
        </SvgText>,
      );
    }
  }
  for (let y = pl.ymin; y <= pl.ymax; y++) {
    const a = scr(pl, { x: pl.xmin, y });
    const b = scr(pl, { x: pl.xmax, y });
    nodos.push(<Line key={`h${y}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={y === 0 ? '#64748b' : '#1e293b'} strokeWidth={y === 0 ? 1.8 : 1} />);
    if (y !== ejeX && y % cada === 0) {
      const q = scr(pl, { x: ejeY, y });
      nodos.push(
        <SvgText key={`ny${y}`} x={q.x - 5} y={q.y + 3.5} fill="#64748b" fontSize={9.5} fontWeight="bold" textAnchor="end">
          {num(y)}
        </SvgText>,
      );
    }
  }
  return <G>{nodos}</G>;
}

/** Solo los ejes, sin cuadrícula ni números (para las pizarras: no se puede contar la respuesta). */
function Ejes({ pl }: { pl: Plano }) {
  const o = scr(pl, { x: 0, y: 0 });
  const xi = scr(pl, { x: pl.xmin, y: 0 });
  const xf = scr(pl, { x: pl.xmax, y: 0 });
  const yi = scr(pl, { x: 0, y: pl.ymin });
  const yf = scr(pl, { x: 0, y: pl.ymax });
  return (
    <G>
      <Line x1={xi.x} y1={xi.y} x2={xf.x} y2={xf.y} stroke="#64748b" strokeWidth={1.6} />
      <Line x1={yi.x} y1={yi.y} x2={yf.x} y2={yf.y} stroke="#64748b" strokeWidth={1.6} />
      <Path d={`M ${xf.x} ${xf.y} l -7 -4 m 7 4 l -7 4`} stroke="#64748b" strokeWidth={1.6} />
      <Path d={`M ${yf.x} ${yf.y} l -4 7 m 4 -7 l 4 7`} stroke="#64748b" strokeWidth={1.6} />
      <SvgText x={xf.x - 4} y={xf.y + 14} fill="#94a3b8" fontSize={11} fontWeight="bold" textAnchor="end">
        x
      </SvgText>
      <SvgText x={yf.x + 9} y={yf.y + 10} fill="#94a3b8" fontSize={11} fontWeight="bold">
        y
      </SvgText>
      <SvgText x={o.x - 6} y={o.y + 13} fill="#64748b" fontSize={10} fontWeight="bold" textAnchor="end">
        0
      </SvgText>
    </G>
  );
}

/** Marca de ángulo recto en p (pantalla) entre las direcciones d1 y d2 (en el plano). */
function AnguloRecto({ p, d1, d2, color, lado = 11 }: { p: Punto; d1: Punto; d2: Punto; color: string; lado?: number }) {
  const n1 = Math.hypot(d1.x, d1.y) || 1;
  const n2 = Math.hypot(d2.x, d2.y) || 1;
  const a = { x: (d1.x / n1) * lado, y: (-d1.y / n1) * lado };
  const b = { x: (d2.x / n2) * lado, y: (-d2.y / n2) * lado };
  return (
    <Path
      d={`M ${p.x + a.x} ${p.y + a.y} L ${p.x + a.x + b.x} ${p.y + a.y + b.y} L ${p.x + b.x} ${p.y + b.y}`}
      fill="none"
      stroke={color}
      strokeWidth={2}
    />
  );
}

/** Etiqueta con fondo del lienzo (para que ninguna línea cruce el texto), centrada en (x, y) y sin salirse. */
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
      <Rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={5} fill={LIENZO} opacity={0.92} />
      <SvgText x={cx} y={cy + (grande ? 4.5 : 4)} fill={color} fontSize={grande ? 13 : 11.5} fontWeight="bold" textAnchor="middle">
        {texto}
      </SvgText>
    </G>
  );
}

/** Lista vertical de opciones (las cuentas no caben lado a lado en un teléfono). */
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

// ─── Intro: la escalera de la recta ─────────────────────────────────────────────────────

const INTRO_A: Punto = { x: -1, y: -1 };
const TIPOS_INTRO = ['Sube', 'Baja', 'Plana', 'Vertical'];
const tipoIntro = (dx: number, dy: number) => (dx === 0 ? 3 : dy === 0 ? 2 : dx * dy > 0 ? 0 : 1);

/** Fase Descubrir: B se arrastra por la cuadrícula y entre A y B se dibuja la escalera «1 a la derecha, sube m». */
export function EscenaEscaleraRecta({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [B, setB] = useState<Punto>({ x: 2, y: 1 });
  const [vistos, setVistos] = useState<number[]>([0]);
  const ultimo = useSharedValue(201);
  const avisado = useRef(false);
  const bloquearScroll = useBloqueoScroll();

  const listo = vistos.length === TIPOS_INTRO.length;
  useEffect(() => {
    if (listo && !avisado.current) {
      avisado.current = true;
      onMeta();
    }
  }, [listo, onMeta]);

  const pl = crearPlano(ancho, -4, 4, -4, 4, 290);
  const { u, ox, oy } = pl;

  const mover = (x: number, y: number) => {
    if (x === INTRO_A.x && y === INTRO_A.y) return;
    setB({ x, y });
    const t = tipoIntro(x - INTRO_A.x, y - INTRO_A.y);
    setVistos((v) => (v.includes(t) ? v : [...v, t]));
  };
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      const x = Math.max(-4, Math.min(4, Math.round((e.x - ox) / u)));
      const y = Math.max(-4, Math.min(4, Math.round((oy - e.y) / u)));
      const k = x * 100 + y;
      if (k !== ultimo.get()) {
        ultimo.set(k);
        scheduleOnRN(mover, x, y);
      }
    })
    .onUpdate((e) => {
      const x = Math.max(-4, Math.min(4, Math.round((e.x - ox) / u)));
      const y = Math.max(-4, Math.min(4, Math.round((oy - e.y) / u)));
      const k = x * 100 + y;
      if (k !== ultimo.get()) {
        ultimo.set(k);
        scheduleOnRN(mover, x, y);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const dx = B.x - INTRO_A.x;
  const dy = B.y - INTRO_A.y;
  const m = dx === 0 ? 0 : dy / dx;
  const sA = scr(pl, INTRO_A);
  const sB = scr(pl, B);

  // Escalera desde el punto de más a la izquierda: 1 a la derecha y m hacia arriba (o abajo).
  const inicio = dx > 0 ? INTRO_A : B;
  const escalones: ReactNode[] = [];
  for (let i = 0; i < Math.abs(dx); i++) {
    const p0 = scr(pl, { x: inicio.x + i, y: inicio.y + i * m });
    const p1 = scr(pl, { x: inicio.x + i + 1, y: inicio.y + i * m });
    const p2 = scr(pl, { x: inicio.x + i + 1, y: inicio.y + (i + 1) * m });
    escalones.push(
      <G key={i}>
        <Line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={C_A} strokeWidth={3} strokeLinecap="round" />
        {dy !== 0 && <Line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={C_B} strokeWidth={3} strokeLinecap="round" />}
      </G>,
    );
  }
  const e0 = scr(pl, { x: inicio.x + 0.5, y: inicio.y });
  const e1 = scr(pl, { x: inicio.x + 1, y: inicio.y + m / 2 });
  const recta =
    dx === 0 ? (
      <Line x1={sA.x} y1={scr(pl, { x: 0, y: pl.ymax }).y} x2={sA.x} y2={scr(pl, { x: 0, y: pl.ymin }).y} stroke={C_K} strokeWidth={2.5} />
    ) : (
      <RectaPlano pl={pl} m={m} b={INTRO_A.y - m * INTRO_A.x} color={C_K} ancho={2.5} />
    );

  const lectura = dx === 0 ? 'Δx = 0 → m no existe' : `m = ${num(dy)} ÷ ${num(dx)} = ${fraccion(dy, dx)}`;
  const detalle =
    dx === 0
      ? 'Recta vertical: no avanza nada a la derecha, y no se puede dividir por 0.'
      : dy === 0
        ? 'Recta horizontal: avanza sin subir. m = 0.'
        : m > 0
          ? `Por cada 1 a la derecha, sube ${fraccion(Math.abs(dy), Math.abs(dx))}.`
          : `Por cada 1 a la derecha, baja ${fraccion(Math.abs(dy), Math.abs(dx))}: m es negativa.`;

  return (
    <Tarjeta logrado={listo}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: pl.alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Cuadricula pl={pl} />
                {recta}
                {escalones}
                {dx !== 0 && <Etiqueta x={e0.x} y={e0.y + (m > 0 ? 11 : -11)} texto="1" color={C_A} ancho={ancho} alto={pl.alto} />}
                {dx !== 0 && dy !== 0 && (
                  <Etiqueta x={e1.x + 22} y={e1.y} texto={fraccion(dy, dx)} color={C_B} ancho={ancho} alto={pl.alto} />
                )}
                <Circle cx={sA.x} cy={sA.y} r={6} fill="#ffffff" />
                <Etiqueta x={sA.x - 14} y={sA.y + 13} texto="A" color="#e2e8f0" ancho={ancho} alto={pl.alto} />
                <Circle cx={sB.x} cy={sB.y} r={18} fill={C_B} opacity={0.18} />
                <Circle cx={sB.x} cy={sB.y} r={9} fill={C_B} stroke="#ffffff" strokeWidth={2} />
                <Etiqueta x={sB.x + 16} y={sB.y - 15} texto="B" color={C_B} ancho={ancho} alto={pl.alto} />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={[styles.lectura, { color: dx === 0 ? C_ROJO : C_K }]}>{lectura}</Text>
      <Text style={styles.estado}>{detalle}</Text>
      <View style={styles.chips}>
        {TIPOS_INTRO.map((t, i) => {
          const ok = vistos.includes(i);
          return (
            <View key={t} style={[styles.chip, { borderColor: ok ? C_OK : '#334155' }]}>
              <Text style={[styles.chipTxt, { color: ok ? C_OK : colors.textMuted }]}>{ok ? `${t} ✓` : t}</Text>
            </View>
          );
        })}
      </View>
      {listo ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>
          ¡Las cuatro! Si m es positiva sube, si es negativa baja, m = 0 es plana y la vertical no tiene pendiente.
        </Text>
      ) : (
        <Text style={styles.estado}>Arrastra B por la cuadrícula. Logra una recta que suba, una que baje, una plana y una vertical.</Text>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: la escuadra elástica (pendiente y distancia) ───────────────────────────────

const RONDAS_ESCUADRA = [
  { A: { x: 1, y: 1 }, B: { x: 4, y: 7 }, txt: 'arma la escuadra de A hasta B' },
  { A: { x: 1, y: 2 }, B: { x: 5, y: 5 }, txt: 'otra escuadra: ahora mide la diagonal' },
];

function opcionesEscuadra(ronda: number) {
  return ronda === 0
    ? [
        { txt: '3 ÷ 6 = 1/2', pista: 'Dividiste lo que avanza por lo que sube: quedó al revés. La pendiente es Δy ÷ Δx, lo que sube dividido por lo que avanza.' },
        { txt: '6 ÷ 3 = 2', pista: '' },
        { txt: '6 − 3 = 3', pista: 'La pendiente compara cuánto sube por cada paso a la derecha: se divide, no se resta.' },
      ]
    : [
        { txt: '3 ÷ 4', pista: 'Esa es la pendiente de AB (Δy ÷ Δx). Aquí se pide el largo de la diagonal.' },
        { txt: '4 + 3 = 7', pista: 'Ese es el camino por los dos lados de la escuadra. La diagonal es un atajo más corto: es la hipotenusa del triángulo.' },
        { txt: '√(4² + 3²) = √25 = 5', pista: '' },
      ];
}

/** Una escuadra elástica se estira desde A: primero hacia la derecha (Δx) y después hacia arriba (Δy) hasta B. */
export function EscenaEscuadraElastica({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const inicial = RONDAS_ESCUADRA[acertado ? 1 : 0];
  const [ronda, setRonda] = useState(acertado ? 1 : 0);
  const [fase, setFase] = useState<'h' | 'v' | 'pregunta'>(acertado ? 'pregunta' : 'h');
  const [hx, setHx] = useState(acertado ? inicial.B.x : inicial.A.x);
  const [vy, setVy] = useState(acertado ? inicial.B.y : inicial.A.y);
  const [nota, setNota] = useState('');
  const [elegida, setElegida] = useState<number | null>(acertado ? 2 : null);
  const [aviso, setAviso] = useState('');
  const [logrado, setLogrado] = useState(acertado);
  const ultimo = useSharedValue(-1);
  const actual = useSharedValue(acertado ? inicial.B.y : inicial.A.x);
  const relojRef = useReloj();
  const bloquearScroll = useBloqueoScroll();

  const r = RONDAS_ESCUADRA[ronda] ?? RONDAS_ESCUADRA[0];
  const pl = crearPlano(ancho, 0, 6, 0, 8, 300);
  const { u, ox, oy } = pl;
  const horizontal = fase === 'h';
  const min = horizontal ? r.A.x : r.A.y;
  const max = horizontal ? pl.xmax : pl.ymax;

  const mover = (n: number) => (horizontal ? setHx(n) : setVy(n));
  const fijar = (n: number, conNota: boolean) => {
    if (fase === 'h') {
      if (n === r.B.x) {
        setFase('v');
        actual.set(r.A.y);
        setNota('');
      } else if (conNota) setNota(n < r.B.x ? 'Te faltó: la esquina debe quedar justo debajo de B.' : 'Te pasaste: la esquina debe quedar justo debajo de B.');
    } else if (fase === 'v') {
      if (n === r.B.y) {
        setFase('pregunta');
        setNota('');
      } else if (conNota) setNota(n < r.B.y ? 'Te faltó: la punta debe llegar justo a B.' : 'Te pasaste: la punta debe llegar justo a B.');
    }
  };
  // Una sola cadena desde Gesture.Pan(): así el plugin de Reanimated convierte los callbacks en worklets.
  const pan = Gesture.Pan()
    .enabled(fase !== 'pregunta' && !logrado)
    .activeOffsetX(horizontal ? [-3, 3] : [-999, 999])
    .activeOffsetY(horizontal ? [-999, 999] : [-3, 3])
    .onBegin(() => {
      scheduleOnRN(bloquearScroll, true);
    })
    .onUpdate((e) => {
      const n = Math.max(min, Math.min(max, Math.round(horizontal ? (e.x - ox) / u : (oy - e.y) / u)));
      if (n !== ultimo.get()) {
        ultimo.set(n);
        actual.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onEnd(() => {
      scheduleOnRN(fijar, actual.get(), true);
    })
    .onFinalize(() => {
      ultimo.set(-1);
      scheduleOnRN(bloquearScroll, false);
    });

  const paso = (d: number) => {
    const valor = horizontal ? hx : vy;
    const n = Math.max(min, Math.min(max, valor + d));
    actual.set(n);
    mover(n);
    fijar(n, false);
  };

  const opciones = opcionesEscuadra(ronda);
  const correcta = opciones.findIndex((o) => !o.pista);
  const elegir = (i: number) => {
    if (logrado || aviso) return;
    const op = opciones[i];
    if (!op) return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    if (ronda === 0) {
      setAviso('¡Eso! Sube 6 mientras avanza 3: m = 6 ÷ 3 = 2. Por cada 1 a la derecha, sube 2.');
      relojRef.current = setTimeout(() => {
        const sig = RONDAS_ESCUADRA[1];
        setRonda(1);
        setFase('h');
        setHx(sig.A.x);
        setVy(sig.A.y);
        actual.set(sig.A.x);
        setElegida(null);
        setAviso('');
      }, 2000);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const sA = scr(pl, r.A);
  const sB = scr(pl, r.B);
  const esquina = scr(pl, { x: horizontal ? hx : r.B.x, y: r.A.y });
  const punta = scr(pl, { x: r.B.x, y: horizontal ? r.A.y : vy });
  const dxTxt = `Δx = ${(horizontal ? hx : r.B.x) - r.A.x}`;
  const dyTxt = `Δy = ${(horizontal ? r.A.y : vy) - r.A.y}`;
  const diagonal = fase === 'pregunta';
  const medioAB = { x: (sA.x + sB.x) / 2, y: (sA.y + sB.y) / 2 };
  const etiDiag = ronda === 0 ? (logrado || elegida === 1 ? 'm = 2' : 'm = ?') : logrado ? 'd = 5' : 'd = ?';

  const estado =
    fase === 'h'
      ? 'Arrastra la esquina hacia la derecha, desde A hasta quedar justo debajo de B.'
      : fase === 'v'
        ? 'Ahora estira el elástico hacia arriba, hasta B.'
        : ronda === 0
          ? '¿Cuál es la pendiente de la recta AB?'
          : '¿Cuánto mide la diagonal AB?';

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>
        Ronda {ronda + 1} de 2: <Text style={{ color: C_B }}>{r.txt}</Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: pl.alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Cuadricula pl={pl} />
                {diagonal && <Line x1={sA.x} y1={sA.y} x2={sB.x} y2={sB.y} stroke={C_K} strokeWidth={3} strokeDasharray={ronda === 1 ? '7 5' : undefined} />}
                <Line x1={sA.x} y1={sA.y} x2={esquina.x} y2={esquina.y} stroke={C_A} strokeWidth={4} strokeLinecap="round" />
                {!horizontal && <Line x1={esquina.x} y1={esquina.y} x2={punta.x} y2={punta.y} stroke={C_B} strokeWidth={4} strokeLinecap="round" />}
                {!horizontal && vy > r.A.y && <AnguloRecto p={esquina} d1={{ x: -1, y: 0 }} d2={{ x: 0, y: 1 }} color="#94a3b8" />}
                <Circle cx={sB.x} cy={sB.y} r={6} fill="#ffffff" />
                <Circle cx={sA.x} cy={sA.y} r={6} fill="#ffffff" />
                <Etiqueta x={sA.x - 14} y={sA.y - 12} texto="A" color="#e2e8f0" ancho={ancho} alto={pl.alto} />
                <Etiqueta x={sB.x - 14} y={sB.y - 12} texto="B" color="#e2e8f0" ancho={ancho} alto={pl.alto} />
                {(horizontal ? hx > r.A.x : true) && (
                  <Etiqueta x={(sA.x + esquina.x) / 2} y={sA.y + 15} texto={dxTxt} color={C_A} ancho={ancho} alto={pl.alto} />
                )}
                {!horizontal && vy > r.A.y && <Etiqueta x={esquina.x + 32} y={(esquina.y + punta.y) / 2} texto={dyTxt} color={C_B} ancho={ancho} alto={pl.alto} />}
                {diagonal && <Etiqueta x={medioAB.x - 30} y={medioAB.y - 6} texto={etiDiag} color={logrado ? C_OK : C_K} ancho={ancho} alto={pl.alto} grande />}
                {fase !== 'pregunta' && !logrado && (
                  <>
                    <Circle cx={horizontal ? esquina.x : punta.x} cy={horizontal ? esquina.y : punta.y} r={17} fill={horizontal ? C_A : C_B} opacity={0.2} />
                    <Circle cx={horizontal ? esquina.x : punta.x} cy={horizontal ? esquina.y : punta.y} r={8.5} fill={horizontal ? C_A : C_B} stroke="#ffffff" strokeWidth={2} />
                  </>
                )}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {logrado ? (
        <Resultado texto="m = Δy ÷ Δx (lo que sube ÷ lo que avanza) · d = √(Δx² + Δy²): la diagonal es la hipotenusa" />
      ) : aviso ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>{aviso}</Text>
      ) : fase === 'pregunta' ? (
        <View style={styles.controles}>
          <Text style={styles.consigna}>{estado}</Text>
          <ListaOpciones opciones={opciones.map((o) => o.txt)} elegida={elegida} correcta={correcta} onElegir={elegir} />
        </View>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta={horizontal ? 'Esquina' : 'Punta'}
            valor={horizontal ? `x = ${hx}` : `y = ${vy}`}
            color={horizontal ? C_A : C_B}
            onMenos={() => paso(-1)}
            onMas={() => paso(1)}
            menosDeshabilitado={(horizontal ? hx : vy) === min}
            masDeshabilitado={(horizontal ? hx : vy) === max}
            accesibleMenos={horizontal ? 'Mover la esquina a la izquierda' : 'Bajar la punta'}
            accesibleMas={horizontal ? 'Mover la esquina a la derecha' : 'Subir la punta'}
          />
          <Text style={[styles.estado, nota ? { color: '#fca5a5' } : null]}>{nota || estado}</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: sintonizar la segunda recta ────────────────────────────────────────────────

const PENDIENTES = [
  { t: '−2', v: -2 },
  { t: '−1', v: -1 },
  { t: '−1/2', v: -0.5 },
  { t: '0', v: 0 },
  { t: '1/2', v: 0.5 },
  { t: '1', v: 1 },
  { t: '2', v: 2 },
  { t: '3', v: 3 },
];
const M_FIJA = 2;
const B_FIJA = 1;
const B_MIN = -4;
const B_MAX = 4;
const RONDAS_SINTONIA = [
  { meta: 'paralela', txt: 'deja la recta ámbar paralela a la azul' },
  { meta: 'coincidente', txt: 'ahora haz que sea la misma recta (coincidente)' },
  { meta: 'perpendicular', txt: 'ahora déjala perpendicular a la azul' },
] as const;
const I_PERP = PENDIENTES.findIndex((p) => p.v === -0.5);

function revisarSintonia(meta: (typeof RONDAS_SINTONIA)[number]['meta'], mi: number, b: number): string {
  const p = PENDIENTES[mi] ?? PENDIENTES[0];
  if (meta === 'paralela') {
    if (p.v !== M_FIJA) return `Con pendientes distintas (2 y ${p.t}) las rectas se cortan en algún punto. Las paralelas tienen la misma pendiente.`;
    if (b === B_FIJA) return 'Quedó encima de la azul: es la misma recta (coincidente), no una paralela. Cambia la b para separarlas.';
    return '';
  }
  if (meta === 'coincidente') {
    if (p.v !== M_FIJA) return 'Para ser la misma recta, primero necesita la misma pendiente que la azul.';
    if (b !== B_FIJA) return 'Misma pendiente pero distinta b: son paralelas y nunca se tocan. Para que sea la misma recta, la b también debe ser igual.';
    return '';
  }
  if (p.v === -2) return 'Solo cambiaste el signo: 2 × (−2) = −4, no −1. Además hay que invertir el 2.';
  if (p.v === 0.5) return 'Invertiste el 2, pero falta cambiarle el signo: 2 × 1/2 = 1, no −1.';
  if (p.v === M_FIJA) return 'Esa es la misma inclinación de la azul: quedarían paralelas.';
  if (p.v === -0.5) return '';
  return `2 × ${p.v < 0 ? `(${p.t})` : p.t} = ${num(2 * p.v)}, no −1. La pendiente perpendicular se obtiene invirtiendo la de la azul y cambiándole el signo.`;
}

/** La recta ámbar se sintoniza con perillas de m y b (y arrastrando hacia arriba o abajo) hasta la meta de cada ronda. */
export function EscenaSintonizarRectas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const ultima = RONDAS_SINTONIA.length - 1;
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [mi, setMi] = useState(acertado ? I_PERP : PENDIENTES.findIndex((p) => p.v === 1));
  const [b, setB] = useState(acertado ? -1 : -2);
  const [aviso, setAviso] = useState('');
  const [logrado, setLogrado] = useState(acertado);
  const inicio = useSharedValue(0);
  const toque = useSharedValue(0);
  const ultimo = useSharedValue(99);
  const relojRef = useReloj();
  const bloquearScroll = useBloqueoScroll();

  const pl = crearPlano(ancho, -5, 5, -5, 5, 300);
  const { u } = pl;
  const bloqueado = logrado || !!aviso;
  const r = RONDAS_SINTONIA[ronda] ?? RONDAS_SINTONIA[0];
  const p = PENDIENTES[mi] ?? PENDIENTES[0];

  const moverB = (n: number) => setB(n);
  const pan = Gesture.Pan()
    .activeOffsetY([-3, 3])
    .enabled(!bloqueado)
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set(b);
      toque.set(e.y);
    })
    .onUpdate((e) => {
      const n = Math.max(B_MIN, Math.min(B_MAX, Math.round(inicio.get() + (toque.get() - e.y) / u)));
      if (n !== ultimo.get()) {
        ultimo.set(n);
        scheduleOnRN(moverB, n);
      }
    })
    .onFinalize(() => {
      ultimo.set(99);
      scheduleOnRN(bloquearScroll, false);
    });

  const comprobar = () => {
    if (bloqueado) return;
    const pista = revisarSintonia(r.meta, mi, b);
    if (pista) {
      onError(pista);
      return;
    }
    if (ronda < ultima) {
      setAviso(
        ronda === 0
          ? `¡Eso! Misma pendiente (2) y distinta b: paralelas, nunca se cruzan.`
          : '¡Eso! Misma pendiente y misma b: es la misma recta. Tiene infinitos puntos en común, no cero.',
      );
      relojRef.current = setTimeout(() => {
        setRonda((x) => x + 1);
        setAviso('');
      }, 2100);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const coinciden = p.v === M_FIJA && b === B_FIJA;
  const xCruce = p.v === M_FIJA ? 0 : (b - B_FIJA) / (M_FIJA - p.v);
  const cruce = scr(pl, { x: xCruce, y: M_FIJA * xCruce + B_FIJA });
  const etiAzul = scr(pl, { x: 1.6, y: M_FIJA * 1.6 + B_FIJA });

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>
        Ronda {ronda + 1} de {RONDAS_SINTONIA.length}: <Text style={{ color: C_B }}>{r.txt}</Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: pl.alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Cuadricula pl={pl} />
                <RectaPlano pl={pl} m={M_FIJA} b={B_FIJA} color={C_A} ancho={coinciden ? 7 : 3} />
                <RectaPlano pl={pl} m={p.v} b={b} color={C_B} ancho={3} guiones={coinciden ? '9 7' : undefined} />
                {logrado && r.meta === 'perpendicular' && (
                  <>
                    <AnguloRecto p={cruce} d1={{ x: 1, y: M_FIJA }} d2={{ x: -1, y: -p.v }} color={C_OK} lado={12} />
                    <Circle cx={cruce.x} cy={cruce.y} r={4} fill={C_OK} />
                  </>
                )}
                <Etiqueta x={etiAzul.x + 42} y={etiAzul.y} texto="y = 2x + 1" color={C_A} ancho={ancho} alto={pl.alto} />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={[styles.lectura, { color: C_B, fontSize: 22 }]}>{textoRecta(p.t, b)}</Text>
      {logrado ? (
        <Resultado texto="Paralelas: misma m, distinta b · Coincidentes: misma m y misma b · Perpendiculares: m₁ × m₂ = −1 (2 → −1/2)" />
      ) : aviso ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>{aviso}</Text>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Pendiente m"
            valor={p.t}
            color={C_B}
            onMenos={() => setMi((x) => Math.max(0, x - 1))}
            onMas={() => setMi((x) => Math.min(PENDIENTES.length - 1, x + 1))}
            menosDeshabilitado={mi === 0}
            masDeshabilitado={mi === PENDIENTES.length - 1}
            accesibleMenos="Bajar la pendiente"
            accesibleMas="Subir la pendiente"
          />
          <Stepper
            etiqueta="Corte con el eje y (b)"
            valor={num(b)}
            color={C_B}
            onMenos={() => setB((x) => Math.max(B_MIN, x - 1))}
            onMas={() => setB((x) => Math.min(B_MAX, x + 1))}
            menosDeshabilitado={b === B_MIN}
            masDeshabilitado={b === B_MAX}
            accesibleMenos="Bajar la recta"
            accesibleMas="Subir la recta"
          />
          <BotonMarca texto="Comprobar" icono="checkmark-outline" onPress={comprobar} />
          <Text style={styles.estado}>La m la inclina; la b la sube o la baja (también puedes arrastrarla).</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: la barra que barre (intersección) ──────────────────────────────────────────

const BARRIDO = { m1: 2, b1: -1, m2: -1, b2: 5, x: 2, y: 3 };
const X_MIN = -1;
const X_MAX = 5;
const PASO_X = 0.5;
const N_BARRA = (X_MAX - X_MIN) / PASO_X;
const xBarra = (i: number) => X_MIN + i * PASO_X;
const I_CRUCE = (BARRIDO.x - X_MIN) / PASO_X;

const OPC_BARRIDO = [
  { txt: '2x − 1 = −x + 5', pista: '' },
  { txt: '2x − 1 + (−x + 5) = 0', pista: 'Sumaste las dos rectas. En el cruce las dos tienen la misma y: hay que igualarlas.' },
  { txt: '2x − 1 = 0', pista: 'Eso busca dónde la recta azul corta el eje x, no dónde se encuentra con la ámbar.' },
];

/** Una barra vertical barre el plano: muestra la y de cada recta en ese x, y se juntan solo en el cruce. */
export function EscenaBarraBarre({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [idx, setIdx] = useState(acertado ? I_CRUCE : 3);
  const [pregunta, setPregunta] = useState(acertado);
  const [elegida, setElegida] = useState<number | null>(acertado ? 0 : null);
  const [logrado, setLogrado] = useState(acertado);
  const actual = useSharedValue(acertado ? I_CRUCE : 3);
  const bloquearScroll = useBloqueoScroll();

  const pl = crearPlano(ancho, -1, 5, -1, 7, 300);
  const { u, ox } = pl;
  const x = xBarra(idx);
  const y1 = BARRIDO.m1 * x + BARRIDO.b1;
  const y2 = BARRIDO.m2 * x + BARRIDO.b2;
  const juntos = idx === I_CRUCE;

  const mover = (n: number) => setIdx(n);
  const soltar = (n: number) => {
    if (n === I_CRUCE) setPregunta(true);
  };
  const pan = Gesture.Pan()
    .activeOffsetX([-3, 3])
    .enabled(!pregunta && !logrado)
    .onBegin(() => {
      scheduleOnRN(bloquearScroll, true);
    })
    .onUpdate((e) => {
      const n = Math.max(0, Math.min(N_BARRA, Math.round(((e.x - ox) / u - X_MIN) / PASO_X)));
      if (n !== actual.get()) {
        actual.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
      scheduleOnRN(soltar, actual.get());
    });
  const moverBoton = (d: number) => {
    if (pregunta || logrado) return;
    const n = Math.max(0, Math.min(N_BARRA, idx + d));
    actual.set(n);
    setIdx(n);
    soltar(n);
  };

  const correcta = OPC_BARRIDO.findIndex((o) => !o.pista);
  const elegir = (i: number) => {
    if (logrado) return;
    const op = OPC_BARRIDO[i];
    if (!op) return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const arriba = scr(pl, { x, y: pl.ymax });
  const abajo = scr(pl, { x, y: pl.ymin });
  const dentro = (y: number) => y >= pl.ymin && y <= pl.ymax;
  const p1 = scr(pl, { x, y: y1 });
  const p2 = scr(pl, { x, y: y2 });
  const etiAzul = scr(pl, { x: 4.1, y: 3.6 });
  const etiAmbar = scr(pl, { x: 4.4, y: 0.6 });

  return (
    <Tarjeta logrado={logrado}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: pl.alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Cuadricula pl={pl} />
                <RectaPlano pl={pl} m={BARRIDO.m1} b={BARRIDO.b1} color={C_A} />
                <RectaPlano pl={pl} m={BARRIDO.m2} b={BARRIDO.b2} color={C_B} />
                <Line x1={arriba.x} y1={arriba.y} x2={abajo.x} y2={abajo.y} stroke={C_K} strokeWidth={10} opacity={0.22} strokeLinecap="round" />
                <Line x1={arriba.x} y1={arriba.y} x2={abajo.x} y2={abajo.y} stroke={C_K} strokeWidth={2} />
                {!juntos && dentro(y1) && dentro(y2) && (
                  <Line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={C_C} strokeWidth={3} strokeDasharray="4 4" />
                )}
                {juntos ? (
                  <>
                    <Circle cx={p1.x} cy={p1.y} r={13} fill={C_OK} opacity={0.25} />
                    <Circle cx={p1.x} cy={p1.y} r={7} fill={C_OK} stroke="#ffffff" strokeWidth={2} />
                    <Etiqueta x={p1.x - 40} y={p1.y - 4} texto="(2, 3)" color={C_OK} ancho={ancho} alto={pl.alto} grande />
                  </>
                ) : (
                  <>
                    {dentro(y1) && <Circle cx={p1.x} cy={p1.y} r={7} fill={C_A} stroke="#ffffff" strokeWidth={2} />}
                    {dentro(y2) && <Circle cx={p2.x} cy={p2.y} r={7} fill={C_B} stroke="#ffffff" strokeWidth={2} />}
                  </>
                )}
                <Etiqueta x={etiAzul.x} y={etiAzul.y} texto="y = 2x − 1" color={C_A} ancho={ancho} alto={pl.alto} />
                <Etiqueta x={etiAmbar.x} y={etiAmbar.y} texto="y = −x + 5" color={C_B} ancho={ancho} alto={pl.alto} />
                <Etiqueta x={arriba.x} y={arriba.y + 10} texto={`x = ${num(x)}`} color={C_K} ancho={ancho} alto={pl.alto} />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.fila}>
        <Text style={[styles.cuenta, { color: C_A }]}>
          Azul: 2·{x < 0 ? `(${num(x)})` : num(x)} − 1 = {num(y1)}
        </Text>
        <Text style={[styles.cuenta, { color: C_B }]}>
          Ámbar: 5 − {x < 0 ? `(${num(x)})` : num(x)} = {num(y2)}
        </Text>
      </View>
      {logrado ? (
        <Resultado texto="Se igualan las y: 2x − 1 = −x + 5 → 3x = 6 → x = 2. Con x = 2, las dos dan y = 3: se cruzan en (2, 3)" />
      ) : pregunta ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>En x = 2 las dos dan 3. ¿Qué ecuación encuentra ese x sin tener que barrer?</Text>
          <ListaOpciones opciones={OPC_BARRIDO.map((o) => o.txt)} elegida={elegida} correcta={correcta} onElegir={elegir} />
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Barra"
            valor={`x = ${num(x)}`}
            color={C_K}
            onMenos={() => moverBoton(-1)}
            onMas={() => moverBoton(1)}
            menosDeshabilitado={idx === 0}
            masDeshabilitado={idx === N_BARRA}
            accesibleMenos="Mover la barra a la izquierda"
            accesibleMas="Mover la barra a la derecha"
          />
          <Text style={styles.estado}>Arrastra la barra hacia los lados. ¿En qué x los dos puntos quedan a la misma altura?</Text>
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

/** Tu turno · recta por (2, 1) y (4, 7): el corte con el eje y aparece al acertar (b = −5). */
export function VisualRectaDosPuntos({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const pl = crearPlano(ancho, -2, 6, -7, 8, 280, 18, true);
  const P1 = scr(pl, { x: 2, y: 1 });
  const P2 = scr(pl, { x: 4, y: 7 });
  const K = scr(pl, { x: 4, y: 1 });
  const corte = scr(pl, { x: 0, y: -5 });
  const completo = useAnimatedProps(() => ({ opacity: r.get() }));
  const incognita = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'm = (7 − 1) ÷ (4 − 2) = 3 · 1 = 3 · 2 + b → b = 1 − 6 = −5' : 'b es donde la recta corta el eje y: primero la pendiente, después reemplaza un punto'}>
      {ancho > 0 && (
        <Svg width={ancho} height={pl.alto}>
          <Ejes pl={pl} />
          <RectaPlano pl={pl} m={3} b={-5} color={C_K} ancho={2} guiones="6 6" />
          <Line x1={P1.x} y1={P1.y} x2={K.x} y2={K.y} stroke={C_A} strokeWidth={2.5} strokeDasharray="5 4" />
          <Line x1={K.x} y1={K.y} x2={P2.x} y2={P2.y} stroke={C_B} strokeWidth={2.5} strokeDasharray="5 4" />
          <Line x1={P1.x} y1={P1.y} x2={P2.x} y2={P2.y} stroke={C_K} strokeWidth={4} strokeLinecap="round" />
          <Etiqueta x={(P1.x + K.x) / 2} y={K.y + 15} texto="Δx" color={C_A} ancho={ancho} alto={pl.alto} grande />
          <Etiqueta x={K.x + 22} y={(K.y + P2.y) / 2} texto="Δy" color={C_B} ancho={ancho} alto={pl.alto} grande />
          <Circle cx={P1.x} cy={P1.y} r={6} fill="#ffffff" />
          <Circle cx={P2.x} cy={P2.y} r={6} fill="#ffffff" />
          <Etiqueta x={P1.x + 36} y={P1.y - 14} texto="(2, 1)" color="#e2e8f0" ancho={ancho} alto={pl.alto} grande />
          <Etiqueta x={P2.x - 40} y={P2.y} texto="(4, 7)" color="#e2e8f0" ancho={ancho} alto={pl.alto} grande />
          <AnimatedG animatedProps={incognita}>
            <Circle cx={corte.x} cy={corte.y} r={7} fill={LIENZO} stroke={C_K} strokeWidth={2.5} />
            <Etiqueta x={corte.x - 40} y={corte.y} texto="b = ?" color={C_K} ancho={ancho} alto={pl.alto} grande />
          </AnimatedG>
          <AnimatedG animatedProps={completo}>
            <Circle cx={corte.x} cy={corte.y} r={7} fill={C_OK} />
            <Etiqueta x={corte.x - 44} y={corte.y} texto="b = −5" color={C_OK} ancho={ancho} alto={pl.alto} grande />
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

/** Tu turno · intersección de y = 3x − 1 e y = x + 5: el punto de cruce se completa al acertar (3, 8). */
export function VisualInterseccionRectas({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const pl = crearPlano(ancho, -2, 6, -3, 11, 280, 18, true);
  const cruce = scr(pl, { x: 3, y: 8 });
  const e1 = scr(pl, { x: 1.1, y: 3 * 1.1 - 1 });
  const e2 = scr(pl, { x: 0.6, y: 5.6 });
  const completo = useAnimatedProps(() => ({ opacity: r.get() }));
  const incognita = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '3x − 1 = x + 5 → 2x = 6 → x = 3 → y = 3 + 5 = 8' : 'En el cruce las dos rectas tienen la misma y: iguala las ecuaciones'}>
      {ancho > 0 && (
        <Svg width={ancho} height={pl.alto}>
          <Ejes pl={pl} />
          <RectaPlano pl={pl} m={3} b={-1} color={C_A} />
          <RectaPlano pl={pl} m={1} b={5} color={C_B} />
          <Etiqueta x={e1.x + 46} y={e1.y + 6} texto="y = 3x − 1" color={C_A} ancho={ancho} alto={pl.alto} />
          <Etiqueta x={e2.x - 40} y={e2.y - 14} texto="y = x + 5" color={C_B} ancho={ancho} alto={pl.alto} />
          <Circle cx={cruce.x} cy={cruce.y} r={11} fill={C_K} opacity={0.25} />
          <Circle cx={cruce.x} cy={cruce.y} r={5.5} fill={C_K} />
          <AnimatedG animatedProps={incognita}>
            <Etiqueta x={cruce.x - 34} y={cruce.y - 8} texto="(?, ?)" color={C_K} ancho={ancho} alto={pl.alto} grande />
          </AnimatedG>
          <AnimatedG animatedProps={completo}>
            <Etiqueta x={cruce.x - 34} y={cruce.y - 8} texto="(3, 8)" color={C_OK} ancho={ancho} alto={pl.alto} grande />
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

/** Desafío (sobrio): la recta y = 2x + 3 y el punto P(4, 1); la perpendicular aparece al acertar (b = 3). */
export function VisualDesafioPerpendicular({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const pl = crearPlano(ancho, -4, 7, -3, 8, 240);
  const P = scr(pl, { x: 4, y: 1 });
  const corte = scr(pl, { x: 0, y: 3 });
  const e1 = scr(pl, { x: 1.6, y: 2 * 1.6 + 3 });
  const completo = useAnimatedProps(() => ({ opacity: r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'm = −1/2 · 1 = −1/2 · 4 + b → 1 = −2 + b → b = 3' : 'La recta pedida es perpendicular a la azul y pasa por P. ¿Cuánto vale su b?'}>
      {ancho > 0 && (
        <Svg width={ancho} height={pl.alto}>
          <Ejes pl={pl} />
          <RectaPlano pl={pl} m={2} b={3} color={C_A} />
          <Etiqueta x={e1.x + 46} y={e1.y} texto="y = 2x + 3" color={C_A} ancho={ancho} alto={pl.alto} />
          <AnimatedG animatedProps={completo}>
            <RectaPlano pl={pl} m={-0.5} b={3} color={C_OK} />
            <AnguloRecto p={corte} d1={{ x: 1, y: 2 }} d2={{ x: 2, y: -1 }} color={C_OK} lado={12} />
            <Etiqueta x={corte.x - 36} y={corte.y + 14} texto="b = 3" color={C_OK} ancho={ancho} alto={pl.alto} grande />
          </AnimatedG>
          <Circle cx={P.x} cy={P.y} r={6} fill={C_B} />
          <Etiqueta x={P.x + 4} y={P.y + 17} texto="P(4, 1)" color={C_B} ancho={ancho} alto={pl.alto} />
        </Svg>
      )}
    </Marco>
  );
}

// ─── Cierre ─────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'm = (y₂ − y₁) ÷ (x₂ − x₁)', detalle: 'Lo que sube dividido por lo que avanza. m = 0: horizontal; vertical: sin pendiente', color: C_B },
  { regla: 'y = mx + b · y − y₁ = m(x − x₁)', detalle: 'b es donde la recta corta el eje y', color: C_A },
  { regla: 'Paralelas: m₁ = m₂ · Perpendiculares: m₁ × m₂ = −1', detalle: 'Misma m y misma b: es la misma recta (coincidentes)', color: C_K },
  { regla: 'Cruce: se igualan las y', detalle: 'Distancia: d = √(Δx² + Δy²)', color: C_C },
];

/** Gráfico de cierre de L48. */
export function GraficoRectasReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={FadeInUp.duration(420)
            .delay(i * 150)
            .reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(720).reduceMotion(RM)} style={styles.trampa}>
        Perpendicular: se invierte y se cambia el signo (2 → −1/2), no solo el signo.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  lienzo: { width: '100%', borderRadius: 16, backgroundColor: LIENZO, overflow: 'hidden' },
  fila: { flexDirection: 'row', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5 },
  chipTxt: { fontSize: 12, fontWeight: '900' },
  lectura: { fontSize: 24, fontWeight: '900', textAlign: 'center' },
  cuenta: { flex: 1, fontSize: 13, fontWeight: '900', textAlign: 'center' },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: LIENZO },
  reglaTxt: { fontSize: 15, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  lista: { gap: 8 },
  opcion: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5 },
  opcionTxt: { color: colors.textSecondary, fontSize: 15, fontWeight: '800', textAlign: 'center' },
});
