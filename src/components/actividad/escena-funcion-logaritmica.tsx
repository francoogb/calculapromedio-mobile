import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L54 · Función Logarítmica. Mecánicas propias (distintas de la prensa, el traductor y la regla de
 * cálculo de la L6, y del frasco y el duplicador de la L16):
 * Intro: espejo diagonal; cada punto de 2ˣ vuela al otro lado de y = x intercambiando sus
 * coordenadas y aparece log₂(x). Pasos: matrioskas que se abren (÷ base) o se cierran (× base) hasta
 * llegar a 1, contando capas; una pared (la asíntota) que se arrastra y una curva que se sube, para
 * log(x − h) + k; e inspector de gráficos que acusa a las impostoras con el sello de la prueba que
 * no cumplen.
 * Colores fijos: exponencial = ámbar, logaritmo = cyan, asíntota = rosa, base = violeta.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const C_EXP = '#fbbf24';
const C_LOG = '#22d3ee';
const C_ASIN = '#fb7185';
const C_BASE = '#a78bfa';
const C_OK = '#4ade80';
const C_ERR = '#f87171';
const LIENZO = '#0B1020';

const FRACCIONES: Record<string, string> = { '0.5': '½', '0.25': '¼' };
const fmt = (n: number) => {
  const abs = Math.abs(n);
  const txt = FRACCIONES[String(abs)] ?? String(abs).replace('.', ',');
  return n < 0 ? `−${txt}` : txt;
};
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const sub = (n: number) => String(n).split('').map((d) => SUB[d] ?? d).join('');
const log2 = (x: number) => Math.log(x) / Math.LN2;

function useAncho(): [number, (e: LayoutChangeEvent) => void] {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e) => setAncho(Math.round(e.nativeEvent.layout.width))];
}

type Tono = { claro: string; base: string; canto: string };
const T_BASE: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };
const T_ASIN: Tono = { claro: '#fda4af', base: '#be123c', canto: '#4c0519' };

/** Ficha con volumen: degradado, canto inferior oscuro y borde de luz. */
function Pieza({ children, tono, ancho, marcada = false }: { children: ReactNode; tono: Tono; ancho?: number; marcada?: boolean }) {
  return (
    <LinearGradient
      colors={[tono.claro, tono.base]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.pieza, { borderBottomColor: tono.canto }, ancho ? { width: ancho } : null, marcada && styles.piezaMarcada]}>
      {children}
    </LinearGradient>
  );
}

// ─── Plano ──────────────────────────────────────────────────────────────────────────────

type Plano = { ux: number; uy: number; ox: number; oy: number; alto: number; xmin: number; xmax: number; ymin: number; ymax: number };
const IZQ = 26;
const DER = 10;
const ARR = 10;
const ABA = 20;

function crearPlano(ancho: number, xmin: number, xmax: number, ymin: number, ymax: number, alto: number): Plano {
  const ux = (ancho - IZQ - DER) / (xmax - xmin);
  const uy = (alto - ARR - ABA) / (ymax - ymin);
  return { ux, uy, ox: IZQ - xmin * ux, oy: ARR + ymax * uy, alto, xmin, xmax, ymin, ymax };
}
const sx = (pl: Plano, x: number) => pl.ox + x * pl.ux;
const sy = (pl: Plano, y: number) => pl.oy - y * pl.uy;

/** Trazo de f; se corta donde la curva sale del plano o no existe. */
function trazo(pl: Plano, f: (x: number) => number, desde = pl.xmin, hasta = pl.xmax) {
  let d = '';
  let dentro = false;
  for (let i = 0; i <= 200; i++) {
    const x = desde + ((hasta - desde) * i) / 200;
    const y = f(x);
    if (Number.isFinite(y) && y >= pl.ymin && y <= pl.ymax) {
      d += `${dentro ? 'L' : 'M'}${sx(pl, x).toFixed(1)} ${sy(pl, y).toFixed(1)} `;
      dentro = true;
    } else dentro = false;
  }
  return d;
}

function Ejes({ pl, ancho, cadaX = 1, cadaY = 1 }: { pl: Plano; ancho: number; cadaX?: number; cadaY?: number }) {
  const xs: number[] = [];
  for (let x = Math.ceil(pl.xmin); x <= pl.xmax; x++) xs.push(x);
  const ys: number[] = [];
  for (let y = Math.ceil(pl.ymin); y <= pl.ymax; y++) ys.push(y);
  return (
    <>
      <Rect x={0} y={0} width={ancho} height={pl.alto} fill={LIENZO} rx={14} />
      {xs.map((x) => (
        <Line key={`gx${x}`} x1={sx(pl, x)} y1={sy(pl, pl.ymax)} x2={sx(pl, x)} y2={sy(pl, pl.ymin)} stroke="#1e293b" strokeWidth={1} />
      ))}
      {ys.map((y) => (
        <Line key={`gy${y}`} x1={sx(pl, pl.xmin)} y1={sy(pl, y)} x2={sx(pl, pl.xmax)} y2={sy(pl, y)} stroke="#1e293b" strokeWidth={1} />
      ))}
      <Line x1={sx(pl, pl.xmin)} y1={sy(pl, 0)} x2={sx(pl, pl.xmax)} y2={sy(pl, 0)} stroke="#64748b" strokeWidth={1.8} />
      <Line x1={sx(pl, 0)} y1={sy(pl, pl.ymax)} x2={sx(pl, 0)} y2={sy(pl, pl.ymin)} stroke="#64748b" strokeWidth={1.8} />
      {xs
        .filter((x) => x !== 0 && x % cadaX === 0)
        .map((x) => (
          <SvgText key={`ex${x}`} x={sx(pl, x)} y={sy(pl, pl.ymin) + 14} fill={colors.textMuted} fontSize={10.5} textAnchor="middle">{fmt(x)}</SvgText>
        ))}
      {ys
        .filter((y) => y !== 0 && y % cadaY === 0)
        .map((y) => (
          <SvgText key={`ey${y}`} x={sx(pl, pl.xmin) - 5} y={sy(pl, y) + 4} fill={colors.textMuted} fontSize={10.5} textAnchor="end">{fmt(y)}</SvgText>
        ))}
    </>
  );
}

// ─── Intro: el espejo diagonal ──────────────────────────────────────────────────────────

const PUNTOS_EXP = [-2, -1, 0, 1, 2].map((x) => ({ x, y: 2 ** x }));
const par = (a: number, b: number) => `(${fmt(a)}, ${fmt(b)})`;

type Lugar = 'der' | 'izq' | 'arriba' | 'abajo';
const LUGAR = { der: null, izq: { left: -58, textAlign: 'right' as const }, arriba: { left: -12, top: -12 }, abajo: { left: -12, top: 34 } };

function PuntoEspejo({ desde, hasta, volado, onPress, antes, despues, lugarAntes, lugarDespues }: {
  desde: { x: number; y: number }; hasta: { x: number; y: number }; volado: boolean; onPress: () => void;
  antes: string; despues: string; lugarAntes: Lugar; lugarDespues: Lugar;
}) {
  const t = useSharedValue(volado ? 1 : 0);
  useEffect(() => {
    if (volado) t.set(withTiming(1, { duration: 750, easing: EASE, reduceMotion: RM }));
  }, [volado, t]);
  const estilo = useAnimatedStyle(() => ({
    left: desde.x + (hasta.x - desde.x) * t.get() - 20,
    top: desde.y + (hasta.y - desde.y) * t.get() - 20,
  }));
  return (
    <Animated.View style={[styles.puntoCaja, estilo]}>
      <Pressable onPress={onPress} disabled={volado} accessibilityRole="button" accessibilityLabel={`Reflejar el punto ${antes}`} style={styles.puntoToque}>
        {!volado && <View style={styles.puntoHalo} />}
        <View style={[styles.puntoDot, { backgroundColor: volado ? C_LOG : C_EXP }]} />
      </Pressable>
      <Text style={[styles.puntoTxt, LUGAR[volado ? lugarDespues : lugarAntes], { color: volado ? C_LOG : C_EXP }]}>{volado ? despues : antes}</Text>
    </Animated.View>
  );
}

export function EscenaLogEspejo({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [volados, setVolados] = useState<number[]>([]);
  const [aviso, setAviso] = useState('');
  const logrado = volados.length === PUNTOS_EXP.length;

  useEffect(() => {
    if (logrado) onMeta();
  }, [logrado, onMeta]);

  // Plano cuadrado (misma escala en x e y) para que el espejo y = x quede a 45°.
  const alto = Math.max(0, ancho - IZQ - DER + ARR + ABA);
  const pl = crearPlano(ancho, -2.5, 4.5, -2.5, 4.5, alto);

  const reflejar = (x: number) => {
    if (volados.includes(x)) return;
    setVolados((v) => [...v, x]);
    const y = 2 ** x;
    setAviso(`${par(x, y)} → ${par(y, x)}: como 2${x < 0 ? '⁻' : ''}${'⁰¹²'[Math.abs(x)]} = ${fmt(y)}, log₂(${fmt(y)}) = ${fmt(x)}.`);
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.grande}>
        <Text style={{ color: C_EXP }}>y = 2ˣ</Text>
        <Text style={{ color: colors.textMuted }}>  ↔  </Text>
        <Text style={{ color: logrado ? C_LOG : '#475569' }}>y = log₂(x)</Text>
      </Text>
      <View onLayout={onLayout} style={{ height: alto || 300 }}>
        {ancho > 0 && (
          <>
            <Svg width={ancho} height={alto} style={StyleSheet.absoluteFill}>
              <Ejes pl={pl} ancho={ancho} />
              <Line x1={sx(pl, -2.5)} y1={sy(pl, -2.5)} x2={sx(pl, 4.5)} y2={sy(pl, 4.5)} stroke="#cbd5e1" strokeWidth={1.5} strokeDasharray="6 5" />
              <SvgText x={sx(pl, 3.4)} y={sy(pl, 3.4) + 16} fill="#cbd5e1" fontSize={11} fontWeight="900">y = x</SvgText>
              <Path d={trazo(pl, (x) => 2 ** x)} stroke={C_EXP} strokeWidth={2.5} fill="none" opacity={0.7} />
              {volados
                .map((x) => PUNTOS_EXP.find((p) => p.x === x))
                .map((p) => p && (
                  <Line key={`r${p.x}`} x1={sx(pl, p.x)} y1={sy(pl, p.y)} x2={sx(pl, p.y)} y2={sy(pl, p.x)} stroke="#64748b" strokeWidth={1} strokeDasharray="2 4" />
                ))}
              {logrado && (
                <>
                  <Path d={trazo(pl, log2, 0.05, 4.5)} stroke={C_LOG} strokeWidth={3} fill="none" strokeLinecap="round" />
                  <Line x1={sx(pl, 0)} y1={sy(pl, 4.5)} x2={sx(pl, 0)} y2={sy(pl, -2.5)} stroke={C_ASIN} strokeWidth={2.5} strokeDasharray="5 4" />
                  <SvgText x={sx(pl, 0) - 6} y={sy(pl, -1.6)} fill={C_ASIN} fontSize={11} fontWeight="900" textAnchor="end">asíntota</SvgText>
                  <SvgText x={sx(pl, 0) - 6} y={sy(pl, -1.6) + 13} fill={C_ASIN} fontSize={11} fontWeight="900" textAnchor="end">x = 0</SvgText>
                </>
              )}
            </Svg>
            {PUNTOS_EXP.map((p) => (
              <PuntoEspejo
                key={p.x}
                desde={{ x: sx(pl, p.x), y: sy(pl, p.y) }}
                hasta={{ x: sx(pl, p.y), y: sy(pl, p.x) }}
                volado={volados.includes(p.x)}
                onPress={() => reflejar(p.x)}
                antes={par(p.x, p.y)}
                despues={par(p.y, p.x)}
                lugarAntes={p.x === -2 ? 'abajo' : p.x === -1 ? 'arriba' : 'der'}
                lugarDespues={p.y > 3 ? 'izq' : 'der'}
              />
            ))}
          </>
        )}
      </View>
      <Text style={[styles.estado, logrado && { color: '#86efac' }]}>
        {logrado
          ? 'Cada punto cambió (x, y) por (y, x): log₂ es la exponencial dada vuelta. (0, 1) pasó a (1, 0), y la curva ahora nunca toca el eje y.'
          : aviso || 'Toca cada punto de 2ˣ para reflejarlo en el espejo y = x.'}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso 1: las matrioskas ─────────────────────────────────────────────────────────────

const RONDAS_MAT: { base: number; k: number; opciones: { txt: string; pista: string }[]; resultado: string }[] = [
  {
    base: 3, k: 4,
    opciones: [
      { txt: '27', pista: '81 ÷ 3 = 27 es solo la primera capa. Cuenta todas las veces que abriste.' },
      { txt: '3', pista: '3 es la base. log₃(81) es cuántas veces se multiplica el 3.' },
      { txt: '4', pista: '' },
    ],
    resultado: 'log₃(81) = 4, porque 3⁴ = 3 · 3 · 3 · 3 = 81.',
  },
  {
    base: 10, k: -2,
    opciones: [
      { txt: '2', pista: 'Tuviste que cerrar, no abrir: 10² = 100. Para un número menor que 1 el exponente es negativo.' },
      { txt: '−2', pista: '' },
      { txt: '−1', pista: 'Cerraste dos veces: 0,01 → 0,1 → 1.' },
    ],
    resultado: 'log(0,01) = −2, porque 10⁻² = 1/100 = 0,01. Los números entre 0 y 1 tienen logaritmo negativo.',
  },
  {
    base: 5, k: 0,
    opciones: [
      { txt: '1', pista: '5¹ = 5, no 1. ¿Cuántas capas abriste?' },
      { txt: '5', pista: '5 es la base. Ya estás en 1 sin abrir ni cerrar.' },
      { txt: '0', pista: '' },
    ],
    resultado: 'log₅(1) = 0, porque 5⁰ = 1. Por eso toda logarítmica pasa por (1, 0).',
  },
];

/** Valor base^k: con base 10 y k negativo como decimal (0,01); en otro caso como fracción (1/9). */
const potenciaTxt = (base: number, k: number) => {
  if (k >= 0) return (base ** k).toLocaleString('es-CL');
  if (base === 10) return `0,${'0'.repeat(-k - 1)}1`;
  return `1/${base ** -k}`;
};
const logTxt = (base: number) => (base === 10 ? 'log' : `log${sub(base)}`);

function Matrioska({ capa, txt }: { capa: number; txt: string }) {
  const ancho = Math.max(56, Math.min(150, 104 * 0.84 ** capa));
  const tonos = [['#f472b6', '#be185d'], ['#fb923c', '#c2410c'], ['#facc15', '#a16207'], ['#4ade80', '#15803d'], ['#38bdf8', '#0369a1'], ['#a78bfa', '#6d28d9']];
  const [c1, c2] = tonos[((capa % 6) + 6) % 6];
  return (
    <Animated.View key={capa} entering={ZoomIn.duration(260).reduceMotion(RM)} style={{ alignItems: 'center' }}>
      <LinearGradient colors={[c1, c2]} style={[styles.matCabeza, { width: ancho * 0.62, height: ancho * 0.62, borderRadius: ancho * 0.31 }]}>
        <View style={[styles.matCara, { width: ancho * 0.4, height: ancho * 0.36, borderRadius: ancho * 0.2 }]} />
      </LinearGradient>
      <LinearGradient colors={[c1, c2]} style={[styles.matCuerpo, { width: ancho, height: ancho * 0.85, borderRadius: ancho * 0.45, marginTop: -ancho * 0.1 }]}>
        <Text style={[styles.matNum, { fontSize: Math.max(16, Math.min(26, ancho * 0.22)) }]} numberOfLines={1} adjustsFontSizeToFit>{txt}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

export function EscenaLogMatrioskas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_MAT.length - 1;
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const r = RONDAS_MAT[ronda] ?? RONDAS_MAT[0];
  const [k, setK] = useState(acertado ? 0 : r.k);
  const [elegida, setElegida] = useState<number | null>(null);
  const [bien, setBien] = useState(acertado);
  const [aviso, setAviso] = useState('');
  const terminado = useRef(acertado);

  const movidas = r.k - k;
  const enUno = k === 0;

  const mover = (d: number) => {
    const rr = RONDAS_MAT[ronda];
    if (!rr || enUno || bien) return;
    const nuevo = Math.max(-5, Math.min(6, k + d));
    setK(nuevo);
    if (nuevo === 0) setAviso('');
    else if (Math.abs(nuevo) > Math.abs(k)) {
      setAviso(d < 0
        ? `Te alejas de 1: ${potenciaTxt(rr.base, nuevo)} es todavía más chico. Para llegar a 1 hay que cerrar (× ${rr.base}).`
        : `Te alejas de 1: ${potenciaTxt(rr.base, nuevo)} es todavía más grande. Para llegar a 1 hay que abrir (÷ ${rr.base}).`);
    } else setAviso('');
  };

  const elegir = (i: number) => {
    const rr = RONDAS_MAT[ronda];
    const op = rr?.opciones[i];
    if (!rr || !op || bien) return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    setBien(true);
    if (ronda === ultima && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    const rr = RONDAS_MAT[ronda + 1];
    if (!rr) return;
    setRonda(ronda + 1);
    setK(rr.k);
    setElegida(null);
    setBien(false);
    setAviso('');
  };

  const conteo = movidas === 0
    ? 'Sin abrir ni cerrar'
    : movidas > 0
      ? `Abriste ${movidas} ${movidas === 1 ? 'vez' : 'veces'} (÷ ${r.base})`
      : `Cerraste ${-movidas} ${movidas === -1 ? 'vez' : 'veces'} (× ${r.base})`;

  return (
    <Tarjeta logrado={bien && ronda === ultima}>
      <Text style={styles.progreso}>Matrioska {ronda + 1} de {RONDAS_MAT.length}</Text>
      <Text style={styles.grande}>
        <Text style={{ color: C_LOG }}>{logTxt(r.base)}</Text>({potenciaTxt(r.base, r.k)}) = ?
      </Text>
      <View style={styles.matEscenario}>
        <Matrioska capa={r.k - k} txt={potenciaTxt(r.base, k)} />
      </View>
      <View style={styles.rastro}>
        {Array.from({ length: Math.abs(movidas) + 1 }, (_, i) => r.k - Math.sign(movidas) * i).map((e, i) => (
          <Text key={`${ronda}-${i}`} style={[styles.rastroTxt, e === 0 && { color: C_OK }]}>
            {i > 0 ? '  →  ' : ''}{potenciaTxt(r.base, e)}
          </Text>
        ))}
      </View>
      <Text style={[styles.cuenta, { color: movidas < 0 ? C_ASIN : C_BASE }]}>{conteo}</Text>
      {!enUno ? (
        <>
          <Text style={styles.nota}>Lleva la muñeca hasta 1. Cada capa es una vez la base {r.base}.</Text>
          {aviso !== '' && <Text style={styles.aviso}>{aviso}</Text>}
          <View style={styles.filaBotones}>
            <Pressable onPress={() => mover(1)} accessibilityRole="button" accessibilityLabel={`Cerrar, multiplicar por ${r.base}`} style={({ pressed }) => [styles.flex1, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
              <Pieza tono={T_ASIN}>
                <Text style={styles.piezaTxt}>Cerrar</Text>
                <Text style={styles.piezaSub}>× {r.base}</Text>
              </Pieza>
            </Pressable>
            <Pressable onPress={() => mover(-1)} accessibilityRole="button" accessibilityLabel={`Abrir, dividir por ${r.base}`} style={({ pressed }) => [styles.flex1, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
              <Pieza tono={T_BASE}>
                <Text style={styles.piezaTxt}>Abrir</Text>
                <Text style={styles.piezaSub}>÷ {r.base}</Text>
              </Pieza>
            </Pressable>
          </View>
          {k !== r.k && (
            <BotonMarca texto="Empezar de nuevo" icono="refresh" onPress={() => { setK(r.k); setAviso(''); }} />
          )}
        </>
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.pregunta}>
          {r.k === 0 && <Text style={styles.nota}>Ya es 1: no hay nada que abrir ni cerrar.</Text>}
          <Text style={styles.estado}>¿Cuánto vale {logTxt(r.base)}({potenciaTxt(r.base, r.k)})?</Text>
          {bien ? (
            <>
              <Resultado texto={r.resultado} />
              {ronda < ultima && <BotonMarca texto="Siguiente matrioska" icono="arrow-forward" onPress={siguiente} />}
            </>
          ) : (
            <View style={styles.filaBotones}>
              {r.opciones.map((o, i) => (
                <Pressable key={o.txt} onPress={() => elegir(i)} accessibilityRole="button" accessibilityLabel={`Respuesta ${o.txt}`}
                  style={({ pressed }) => [styles.flex1, styles.opcion, elegida === i && styles.opcionMal, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                  <Text style={styles.opcionTxt}>{o.txt}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: la pared que se mueve ──────────────────────────────────────────────────────

const H_MIN = -4;
const H_MAX = 6;
const RONDAS_PARED: { h: number; k: number }[] = [
  { h: 3, k: 0 },
  { h: -2, k: 1 },
];
const argTxt = (h: number) => (h === 0 ? 'x' : h > 0 ? `x − ${h}` : `x + ${-h}`);
const formulaLog = (h: number, k: number) => `log₂(${argTxt(h)})${k === 0 ? '' : k > 0 ? ` + ${k}` : ` − ${-k}`}`;
const OPCIONES_DOMINIO = [
  { txt: 'x > 2', pista: 'Lo de adentro es x + 2 y tiene que ser mayor que 0: x + 2 > 0. Despeja x.' },
  { txt: 'x > −1', pista: 'El + 1 está fuera del log: sube la curva, pero no mueve la pared.' },
  { txt: 'x > −2', pista: '' },
];

export function EscenaLogPared({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_PARED.length - 1;
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [h, setH] = useState(acertado ? RONDAS_PARED[ultima].h : 0);
  const [k, setK] = useState(acertado ? RONDAS_PARED[ultima].k : 0);
  const [fase, setFase] = useState<'pared' | 'altura' | 'bien' | 'dominio' | 'listo'>(acertado ? 'listo' : 'pared');
  const [elegida, setElegida] = useState<number | null>(acertado ? 2 : null);
  const terminado = useRef(acertado);
  const valorSV = useSharedValue(0);
  const inicio = useSharedValue(0);
  const inicioValor = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const r = RONDAS_PARED[ronda] ?? RONDAS_PARED[0];
  const pl = crearPlano(ancho, -4, 8, -4, 4, 230);
  const enPared = fase === 'pared';
  const enAltura = fase === 'altura';
  const unidad = enPared ? pl.ux : pl.uy;

  const mover = (v: number) => (enPared ? setH(v) : setK(v));
  const pan = Gesture.Pan()
    .enabled(enPared || enAltura)
    .activeOffsetX(enPared ? [-3, 3] : [-999, 999])
    .activeOffsetY(enAltura ? [-3, 3] : [-999, 999])
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set(enPared ? e.x : e.y);
      inicioValor.set(valorSV.get());
    })
    .onUpdate((e) => {
      const d = enPared ? (e.x - inicio.get()) / unidad : (inicio.get() - e.y) / unidad;
      const v = enPared
        ? Math.max(H_MIN, Math.min(H_MAX, inicioValor.get() + Math.round(d)))
        : Math.max(-3, Math.min(3, inicioValor.get() + Math.round(d)));
      if (v !== valorSV.get()) {
        valorSV.set(v);
        scheduleOnRN(mover, v);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const ajustar = (d: number) => {
    if (enPared) {
      const v = Math.max(H_MIN, Math.min(H_MAX, h + d));
      valorSV.set(v);
      setH(v);
    } else if (enAltura) {
      const v = Math.max(-3, Math.min(3, k + d));
      valorSV.set(v);
      setK(v);
    }
  };

  const comprobar = () => {
    const rr = RONDAS_PARED[ronda];
    if (!rr) return;
    if (enPared) {
      if (h === rr.h) {
        if (rr.k !== 0) {
          valorSV.set(k);
          setFase('altura');
        } else setFase('bien');
        return;
      }
      if (h === -rr.h) {
        onError(`Ojo con el signo: la pared va donde lo de adentro vale 0. ¿Qué x hace que ${argTxt(rr.h)} = 0?`);
      } else {
        onError(`La pared va donde lo de adentro del log vale 0: busca la x que hace ${argTxt(rr.h)} = 0.`);
      }
      return;
    }
    if (enAltura) {
      if (k === rr.k) {
        setFase('bien');
        return;
      }
      onError(`Lo que está fuera del log dice cuánto sube o baja la curva. Mira el número que va después del paréntesis en ${formulaLog(rr.h, rr.k)}.`);
    }
  };
  const siguiente = () => {
    if (ronda === ultima) {
      setFase('dominio');
      return;
    }
    setRonda(ronda + 1);
    setH(0);
    setK(0);
    valorSV.set(0);
    setFase('pared');
  };
  const elegirDominio = (i: number) => {
    const op = OPCIONES_DOMINIO[i];
    if (!op || terminado.current) return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    terminado.current = true;
    setFase('listo');
    onCompletado();
  };

  const listo = fase === 'bien' || fase === 'dominio' || fase === 'listo';
  const fijo = { x: h + 1, y: k };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.progreso}>Curva {ronda + 1} de {RONDAS_PARED.length}</Text>
      <Text style={styles.nota}>Arma esta función:</Text>
      <Text style={[styles.grande, { color: C_LOG }]}>f(x) = {formulaLog(r.h, r.k)}</Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View onLayout={onLayout} style={{ height: 230 }} accessible
            accessibilityLabel={enPared ? 'Plano: arrastra hacia los lados para mover la pared' : 'Plano: arrastra hacia arriba o abajo para mover la curva'}>
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Ejes pl={pl} ancho={ancho} cadaX={2} />
                <Path d={trazo(pl, log2, 0.01, pl.xmax)} stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="4 4" fill="none" />
                {enPared && <Rect x={sx(pl, h) - 14} y={2} width={28} height={pl.alto - 4} fill={C_ASIN} opacity={0.12} rx={8} />}
                <Line x1={sx(pl, h)} y1={sy(pl, pl.ymax)} x2={sx(pl, h)} y2={sy(pl, pl.ymin)} stroke={C_ASIN} strokeWidth={3} strokeDasharray="7 5" />
                <SvgText x={sx(pl, h) + (h > 4 ? -6 : 6)} y={sy(pl, pl.ymax) + 12} fill={C_ASIN} fontSize={11.5} fontWeight="900" textAnchor={h > 4 ? 'end' : 'start'}>{`x = ${fmt(h)}`}</SvgText>
                <Path d={trazo(pl, (x) => log2(x - h) + k, h + 0.01, pl.xmax)} stroke={listo ? C_OK : C_LOG} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                <Circle cx={sx(pl, fijo.x)} cy={sy(pl, fijo.y)} r={6} fill={C_EXP} stroke="#fff" strokeWidth={1.5} />
                <SvgText x={sx(pl, fijo.x) + 8} y={sy(pl, fijo.y) + 16} fill={C_EXP} fontSize={11} fontWeight="900">{par(fijo.x, fijo.y)}</SvgText>
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={styles.reglaProbada}>
        Tu curva: <Text style={{ color: listo ? C_OK : C_LOG }}>{formulaLog(h, enPared && r.k !== 0 ? 0 : k)}</Text>
      </Text>
      {(enPared || enAltura) && (
        <>
          <Text style={styles.nota}>
            {enPared
              ? 'Arrastra la pared rosa (la asíntota) hacia los lados.'
              : '¡Pared lista! Ahora arrastra hacia arriba o abajo para mover la curva.'}
          </Text>
          <View style={styles.filaBotones}>
            <BotonMarca texto="" icono={enPared ? 'arrow-back' : 'arrow-down'} compacto onPress={() => ajustar(-1)} accesible={enPared ? 'Pared a la izquierda' : 'Bajar la curva'} />
            <View style={styles.flex1}>
              <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} />
            </View>
            <BotonMarca texto="" icono={enPared ? 'arrow-forward' : 'arrow-up'} compacto onPress={() => ajustar(1)} accesible={enPared ? 'Pared a la derecha' : 'Subir la curva'} />
          </View>
        </>
      )}
      {fase === 'bien' && (
        <>
          <Resultado
            texto={ronda === 0
              ? 'x − 3 vale 0 en x = 3: la pared se corrió 3 a la derecha y (1, 0) pasó a (4, 0).'
              : 'x + 2 vale 0 en x = −2: la pared se corrió 2 a la izquierda. El + 1 de afuera solo subió la curva.'}
          />
          <BotonMarca texto={ronda === ultima ? 'Una pregunta más' : 'Siguiente curva'} icono="arrow-forward" onPress={siguiente} />
        </>
      )}
      {(fase === 'dominio' || fase === 'listo') && (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.pregunta}>
          <Text style={styles.estado}>¿Cuál es el dominio de f(x) = log₂(x + 2) + 1?</Text>
          <View style={styles.filaBotones}>
            {OPCIONES_DOMINIO.map((o, i) => (
              <Pressable key={o.txt} onPress={() => elegirDominio(i)} accessibilityRole="button" accessibilityLabel={o.txt}
                style={({ pressed }) => [styles.flex1, styles.opcion, elegida === i && (o.pista ? styles.opcionMal : styles.opcionBien), { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Text style={styles.opcionTxt}>{o.txt}</Text>
              </Pressable>
            ))}
          </View>
          {fase === 'listo' && <Resultado texto="Dominio: x > −2, justo desde la pared. Lo de adentro mueve la pared y el dominio; lo de afuera no." />}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: el inspector de gráficos ───────────────────────────────────────────────────

type Falla = 'dominio' | 'punto' | 'baja';
const SELLOS: { id: Falla; txt: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'dominio', txt: 'Existe con x ≤ 0', icono: 'arrow-back-circle-outline' },
  { id: 'punto', txt: 'No pasa por (1, 0)', icono: 'locate-outline' },
  { id: 'baja', txt: 'Baja en vez de subir', icono: 'trending-down-outline' },
];
const SOSPECHOSOS: { letra: string; f: (x: number) => number; desde: number; falla: Falla | null }[] = [
  { letra: 'A', f: (x) => log2(x) + 1, desde: 0.02, falla: 'punto' },
  { letra: 'B', f: log2, desde: 0.02, falla: null },
  { letra: 'C', f: (x) => -log2(x), desde: 0.02, falla: 'baja' },
  { letra: 'D', f: (x) => 2 ** x - 2, desde: -2.2, falla: 'dominio' },
];
const PISTA_SELLO: Record<Falla, string> = {
  dominio: 'Esta curva no tiene nada a la izquierda del eje y: no existe con x ≤ 0. Busca otra falla.',
  punto: 'Esta sí pasa por (1, 0): mira el anillo. Busca otra falla.',
  baja: 'Esta sube hacia la derecha. Busca otra falla.',
};

function caminoMini(f: (x: number) => number, desde: number) {
  let d = '';
  let dentro = false;
  for (let i = 0; i <= 120; i++) {
    const x = desde + ((4.3 - desde) * i) / 120;
    const y = f(x);
    const px = 46 + x * 20;
    const py = 50 - y * 13;
    if (Number.isFinite(py) && py >= 3 && py <= 87) {
      d += `${dentro ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)} `;
      dentro = true;
    } else dentro = false;
  }
  return d;
}

export function EscenaLogInspector({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [sello, setSello] = useState<Falla | null>(null);
  const [acusados, setAcusados] = useState<string[]>(acertado ? ['A', 'C', 'D'] : []);
  const terminado = useRef(acertado);
  const logrado = acusados.length === 3;

  const acusar = (letra: string) => {
    const s = SOSPECHOSOS.find((x) => x.letra === letra);
    if (!s || terminado.current || acusados.includes(letra)) return;
    if (!sello) {
      onError('Primero elige un sello: la prueba que esta gráfica no cumple.');
      return;
    }
    if (s.falla === null) {
      onError('Esta cumple las tres pruebas: solo existe con x > 0, pasa por (1, 0) y sube. ¿Será la verdadera?');
      return;
    }
    if (s.falla !== sello) {
      onError(PISTA_SELLO[sello]);
      return;
    }
    const nuevos = [...acusados, letra];
    setAcusados(nuevos);
    setSello(null);
    if (nuevos.length === 3) {
      terminado.current = true;
      onCompletado();
    }
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.nota}>Las cuatro dicen ser</Text>
      <Text style={[styles.grande, { color: C_LOG }]}>y = log₂(x)</Text>
      <View style={styles.sospechosos}>
        {SOSPECHOSOS.map((s) => {
          const acusado = acusados.includes(s.letra);
          const verdadera = logrado && s.falla === null;
          const motivo = SELLOS.find((x) => x.id === s.falla);
          return (
            <Pressable key={s.letra} onPress={() => acusar(s.letra)} accessibilityRole="button" accessibilityLabel={`Gráfico ${s.letra}`}
              style={({ pressed }) => [styles.sospechoso, verdadera && styles.sospechosoOk, acusado && styles.sospechosoFuera, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
              <Text style={[styles.sospechosoLetra, verdadera && { color: C_OK }]}>{s.letra}</Text>
              <Svg width="100%" height={90} viewBox="0 0 140 90">
                <Rect x={0} y={0} width={140} height={90} rx={8} fill={LIENZO} />
                <Line x1={46} y1={3} x2={46} y2={87} stroke="#64748b" strokeWidth={1.3} />
                <Line x1={3} y1={50} x2={137} y2={50} stroke="#64748b" strokeWidth={1.3} />
                {[1, 2, 3, 4].map((x) => (
                  <Line key={x} x1={46 + x * 20} y1={47} x2={46 + x * 20} y2={53} stroke="#64748b" strokeWidth={1} />
                ))}
                <Circle cx={66} cy={50} r={5} fill="none" stroke="#e2e8f0" strokeWidth={1.3} />
                <SvgText x={66} y={64} fill="#94a3b8" fontSize={9} textAnchor="middle">1</SvgText>
                <Path d={caminoMini(s.f, s.desde)} stroke={verdadera ? C_OK : C_LOG} strokeWidth={3} fill="none" strokeLinecap="round" />
              </Svg>
              {acusado && motivo && (
                <Animated.View entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.selloCaja}>
                  <View style={styles.selloPuesto}>
                    <Text style={styles.selloPuestoTxt}>{motivo.txt}</Text>
                  </View>
                </Animated.View>
              )}
            </Pressable>
          );
        })}
      </View>
      {logrado ? (
        <Resultado texto="B es la verdadera: solo existe con x > 0, pasa por (1, 0) y sube (base 2 > 1)." />
      ) : (
        <>
          <Text style={styles.nota}>{sello ? 'Ahora toca la gráfica que no cumple esa prueba.' : 'Elige un sello y acusa a una impostora.'}</Text>
          <View style={styles.sellos}>
            {SELLOS.map((s) => (
              <Pressable key={s.id} onPress={() => setSello(s.id)} accessibilityRole="button" accessibilityLabel={`Sello ${s.txt}`}
                style={({ pressed }) => [styles.sello, sello === s.id && styles.selloActivo, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Ionicons name={s.icono} size={18} color={sello === s.id ? '#fff' : C_ASIN} />
                <Text style={styles.selloTxt}>{s.txt}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Gráfico final ──────────────────────────────────────────────────────────────────────

function MiniEspejo({ titulo, b, nota }: { titulo: string; b: number; nota: string }) {
  const o = { x: 50, y: 62 };
  const u = 15;
  const camino = (f: (x: number) => number, desde: number, hasta: number) => {
    let d = '';
    let dentro = false;
    for (let i = 0; i <= 120; i++) {
      const x = desde + ((hasta - desde) * i) / 120;
      const y = f(x);
      const px = o.x + x * u;
      const py = o.y - y * u;
      if (Number.isFinite(py) && py >= 3 && py <= 97 && px >= 3 && px <= 137) {
        d += `${dentro ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)} `;
        dentro = true;
      } else dentro = false;
    }
    return d;
  };
  return (
    <View style={styles.mini}>
      <Text style={styles.miniTitulo}>{titulo}</Text>
      <Svg width="100%" height={100} viewBox="0 0 140 100">
        <Rect x={0} y={0} width={140} height={100} rx={8} fill={LIENZO} />
        <Line x1={o.x} y1={3} x2={o.x} y2={97} stroke={C_ASIN} strokeWidth={1.5} strokeDasharray="4 3" />
        <Line x1={3} y1={o.y} x2={137} y2={o.y} stroke="#64748b" strokeWidth={1.3} />
        <Line x1={o.x - 3 * u} y1={o.y + 3 * u} x2={o.x + 4 * u} y2={o.y - 4 * u} stroke="#94a3b8" strokeWidth={1} strokeDasharray="3 3" />
        <Path d={camino((x) => b ** x, -4, 6)} stroke={C_EXP} strokeWidth={2.2} fill="none" opacity={0.8} />
        <Path d={camino((x) => Math.log(x) / Math.log(b), 0.01, 6)} stroke={C_LOG} strokeWidth={3} fill="none" />
        <Circle cx={o.x + u} cy={o.y} r={4} fill={C_LOG} />
      </Svg>
      <Text style={styles.miniNota}>{nota}</Text>
    </View>
  );
}

export function GraficoLogaritmica() {
  return (
    <Tarjeta logrado>
      <Text style={styles.grande}>
        <Text style={{ color: C_LOG }}>log</Text><Text style={{ color: C_BASE }}>ₐ</Text>(x) = y  ↔  <Text style={{ color: C_BASE }}>a</Text><Text style={{ color: C_EXP }}>ʸ</Text> = x
      </Text>
      <View style={styles.miniGrilla} accessible
        accessibilityLabel="Con base mayor que 1 el logaritmo crece; con base entre 0 y 1 decrece. Es el reflejo de la exponencial en la recta y igual x, pasa por (1, 0) y tiene asíntota x igual 0.">
        <MiniEspejo titulo="a > 1" b={2} nota="crece" />
        <MiniEspejo titulo="0 < a < 1" b={0.5} nota="decrece" />
      </View>
      <View style={styles.leyenda}>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_EXP, fontWeight: '900' }}>aˣ</Text> y <Text style={{ color: C_LOG, fontWeight: '900' }}>logₐ(x)</Text>: reflejo en y = x</Text>
        <Text style={styles.leyendaTxt}>Pasa por <Text style={{ color: C_LOG, fontWeight: '900' }}>(1, 0)</Text>; <Text style={{ color: C_ASIN, fontWeight: '900' }}>asíntota x = 0</Text>; dominio x &gt; 0</Text>
        <Text style={styles.leyendaTxt}>log(x − h) + k: <Text style={{ color: C_ASIN, fontWeight: '900' }}>h</Text> mueve la pared, <Text style={{ color: C_EXP, fontWeight: '900' }}>k</Text> sube la curva</Text>
      </View>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  flex1: { flex: 1 },
  nota: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13.5, fontWeight: '700', textAlign: 'center' },
  estado: { color: colors.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  grande: { color: colors.text, fontSize: 23, fontWeight: '900', textAlign: 'center' },
  pregunta: { gap: 10 },
  reglaProbada: { color: colors.textSecondary, fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pieza: {
    minWidth: 44, minHeight: 50, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2 },
  piezaTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
  piezaSub: { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '800' },
  filaBotones: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  opcion: {
    minHeight: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: LIENZO,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8,
  },
  opcionMal: { borderColor: C_ERR },
  opcionBien: { borderColor: C_OK },
  opcionTxt: { color: colors.text, fontSize: 17, fontWeight: '800' },
  // Espejo
  puntoCaja: { position: 'absolute', width: 40, height: 40 },
  puntoToque: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  puntoHalo: { position: 'absolute', width: 30, height: 30, borderRadius: 15, backgroundColor: C_EXP, opacity: 0.22 },
  puntoDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#fff' },
  puntoTxt: { position: 'absolute', left: 32, top: 3, fontSize: 10.5, fontWeight: '900', width: 64 },
  // Matrioskas
  matEscenario: { height: 200, alignItems: 'center', justifyContent: 'flex-end' },
  matCabeza: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)', zIndex: 2 },
  matCara: { backgroundColor: '#fde7d4' },
  matCuerpo: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)', paddingHorizontal: 6 },
  matNum: { color: '#fff', fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.45)', textShadowRadius: 3 },
  rastro: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  rastroTxt: { color: colors.textSecondary, fontSize: 14, fontWeight: '800' },
  cuenta: { fontSize: 15, fontWeight: '900', textAlign: 'center' },
  // Inspector
  sospechosos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  sospechoso: {
    width: '48.5%', borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: '#111827', padding: 6, gap: 4,
  },
  sospechosoOk: { borderColor: C_OK },
  sospechosoFuera: { opacity: 0.55 },
  sospechosoLetra: { color: colors.text, fontSize: 14, fontWeight: '900', textAlign: 'center' },
  selloCaja: { position: 'absolute', left: 8, right: 8, top: 44 },
  selloPuesto: {
    paddingVertical: 4, borderRadius: 8, borderWidth: 2, borderColor: C_ERR,
    backgroundColor: 'rgba(69,10,10,0.92)', transform: [{ rotate: '-8deg' }],
  },
  selloPuestoTxt: { color: '#fecaca', fontSize: 12, fontWeight: '900', textAlign: 'center' },
  sellos: { gap: 6 },
  sello: {
    flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#9f1239', backgroundColor: LIENZO,
  },
  selloActivo: { backgroundColor: '#be123c', borderColor: '#fda4af' },
  selloTxt: { color: colors.text, fontSize: 14.5, fontWeight: '800' },
  // Gráfico
  miniGrilla: { flexDirection: 'row', gap: 8 },
  mini: { flex: 1, gap: 3, alignItems: 'center' },
  miniTitulo: { color: C_BASE, fontSize: 14, fontWeight: '900' },
  miniNota: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
  leyenda: { gap: 3, alignItems: 'center' },
  leyendaTxt: { color: colors.textSecondary, fontSize: 13.5, textAlign: 'center' },
});
