import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L15 · Función Cuadrática. Mecánicas propias (distintas de la máquina x² y las barras de Δ de la L12):
 * Intro: fotos estroboscópicas de una pelota (se toca un segundo y aparece la pelota a su altura;
 * se descubre la cumbre y que las alturas se repiten en espejo). Pasos: predecir si la parábola es un
 * tazón que retiene agua o una montaña que la derrama (signo de a) y comprobarlo vertiendo agua;
 * armar xᵥ = −b/2a tocando las piezas de la función y aplicar el «−» de adelante, que da vuelta la
 * ficha de b (el doble negativo); y un alfiler que se arrastra hasta el corte escondido en la niebla
 * (simetría) y hasta el corte con el eje y (c, no el vértice).
 * Colores fijos: a = violeta, b = cyan, c = ámbar, vértice y eje = rosado.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const C_A = '#a78bfa';
const C_B = '#22d3ee';
const C_C = '#fbbf24';
const C_V = '#f472b6';
const C_OK = '#4ade80';
const C_ERR = '#f87171';
const C_AGUA = '#38bdf8';
const LIENZO = '#0B1020';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedLine = Animated.createAnimatedComponent(Line);

const fmt = (n: number) => (n < 0 ? `−${-n}` : String(n));

function useAncho(): [number, (e: LayoutChangeEvent) => void] {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e) => setAncho(Math.round(e.nativeEvent.layout.width))];
}

type Tono = { claro: string; base: string; canto: string };
const T_A: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };
const T_B: Tono = { claro: '#67e8f9', base: '#0e7490', canto: '#164e63' };
const T_C: Tono = { claro: '#fcd34d', base: '#b45309', canto: '#78350f' };
const T_MENOS: Tono = { claro: '#fca5a5', base: '#b91c1c', canto: '#450a0a' };
const T_S: Tono = { claro: '#475569', base: '#1e293b', canto: '#020617' };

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

function Hueco({ activo }: { activo: boolean }) {
  return (
    <View style={[styles.hueco, activo && styles.huecoActivo]}>
      <Text style={styles.huecoTxt}>?</Text>
    </View>
  );
}

// ─── Plano ──────────────────────────────────────────────────────────────────────────────

type Plano = { ux: number; uy: number; ox: number; oy: number; alto: number; xmin: number; xmax: number; ymin: number; ymax: number };

function crearPlano(ancho: number, xmin: number, xmax: number, ymin: number, ymax: number, alto: number, izq = 28): Plano {
  const der = 12;
  const arr = 12;
  const aba = 22;
  const ux = (ancho - izq - der) / (xmax - xmin);
  const uy = (alto - arr - aba) / (ymax - ymin);
  return { ux, uy, ox: izq - xmin * ux, oy: arr + ymax * uy, alto, xmin, xmax, ymin, ymax };
}
const sx = (pl: Plano, x: number) => pl.ox + x * pl.ux;
const sy = (pl: Plano, y: number) => pl.oy - y * pl.uy;

/** Trazo de y = f(x) entre `desde` y `hasta`, cortado donde sale del plano. */
function trazo(pl: Plano, f: (x: number) => number, desde = pl.xmin, hasta = pl.xmax) {
  let d = '';
  let dentro = false;
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const x = desde + ((hasta - desde) * i) / n;
    const y = f(x);
    if (y >= pl.ymin && y <= pl.ymax) {
      d += `${dentro ? 'L' : 'M'}${sx(pl, x).toFixed(1)} ${sy(pl, y).toFixed(1)} `;
      dentro = true;
    } else dentro = false;
  }
  return d;
}

function Ejes({ pl, ancho, pasoY = 1, cadaY = 2, rotuloX, rotuloY }: {
  pl: Plano; ancho: number; pasoY?: number; cadaY?: number; rotuloX?: string; rotuloY?: string;
}) {
  const xs: number[] = [];
  for (let x = Math.ceil(pl.xmin); x <= pl.xmax; x++) xs.push(x);
  const ys: number[] = [];
  for (let y = Math.ceil(pl.ymin / pasoY) * pasoY; y <= pl.ymax; y += pasoY) ys.push(y);
  const y0 = sy(pl, Math.max(pl.ymin, Math.min(pl.ymax, 0)));
  const x0 = sx(pl, Math.max(pl.xmin, Math.min(pl.xmax, 0)));
  return (
    <>
      <Rect x={0} y={0} width={ancho} height={pl.alto} fill={LIENZO} rx={14} />
      {xs.map((x) => (
        <Line key={`gx${x}`} x1={sx(pl, x)} y1={sy(pl, pl.ymax)} x2={sx(pl, x)} y2={sy(pl, pl.ymin)} stroke="#1e293b" strokeWidth={1} />
      ))}
      {ys.map((y) => (
        <Line key={`gy${y}`} x1={sx(pl, pl.xmin)} y1={sy(pl, y)} x2={sx(pl, pl.xmax)} y2={sy(pl, y)} stroke="#1e293b" strokeWidth={1} />
      ))}
      <Line x1={sx(pl, pl.xmin)} y1={y0} x2={sx(pl, pl.xmax)} y2={y0} stroke="#64748b" strokeWidth={1.8} />
      <Line x1={x0} y1={sy(pl, pl.ymax)} x2={x0} y2={sy(pl, pl.ymin)} stroke="#64748b" strokeWidth={1.8} />
      {xs.map((x) => (
        <SvgText key={`ex${x}`} x={sx(pl, x)} y={sy(pl, pl.ymin) + 15} fill={colors.textMuted} fontSize={10.5} textAnchor="middle">{fmt(x)}</SvgText>
      ))}
      {ys
        .filter((y) => Math.round(y / pasoY) % Math.round(cadaY / pasoY) === 0)
        .map((y) => (
          <SvgText key={`ey${y}`} x={sx(pl, pl.xmin) - 5} y={sy(pl, y) + 4} fill={colors.textMuted} fontSize={10.5} textAnchor="end">{fmt(y)}</SvgText>
        ))}
      {rotuloX ? <SvgText x={sx(pl, pl.xmax) - 4} y={y0 - 6} fill={colors.textSecondary} fontSize={11} fontWeight="800" textAnchor="end">{rotuloX}</SvgText> : null}
      {rotuloY ? <SvgText x={x0 + 6} y={sy(pl, pl.ymax) + 11} fill={colors.textSecondary} fontSize={11} fontWeight="800">{rotuloY}</SvgText> : null}
    </>
  );
}

// ─── Intro: fotos de la pelota ──────────────────────────────────────────────────────────

const TIEMPOS = [0, 1, 2, 3, 4, 5, 6];
const altura = (t: number) => -t * t + 6 * t;

export function EscenaCuadraticaPelota({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [fotos, setFotos] = useState<number[]>([]);

  const tiene3 = fotos.includes(3);
  const par = [0, 1, 2].find((k) => fotos.includes(k) && fotos.includes(6 - k));
  const logrado = tiene3 && par !== undefined;

  useEffect(() => {
    if (logrado) onMeta();
  }, [logrado, onMeta]);

  const fotografiar = (t: number) => setFotos((f) => (f.includes(t) ? f : [...f, t]));
  const ultima = fotos[fotos.length - 1];
  const pl = crearPlano(ancho, 0, 6, 0, 10, 210, 28);

  const estado = logrado
    ? 'La cumbre está en t = 3 s (9 m). Antes y después, las alturas se repiten en espejo.'
    : fotos.length === 0
      ? 'Toca un segundo para sacarle una foto a la pelota. ¿Cuándo está más alta?'
      : par !== undefined
        ? `En t = ${par} y t = ${6 - par} está a la misma altura (${altura(par)} m). ¿Dónde está la cumbre?`
        : tiene3
          ? '¿Es la foto más alta? Saca fotos a los dos lados de t = 3 y compara.'
          : 'Sigue sacando fotos: ¿cuándo está más alta?';

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.enunciado}>Lanzas una pelota hacia arriba. Su altura es h(t) = −t² + 6t metros.</Text>
      <View onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={pl.alto}>
            <Ejes pl={pl} ancho={ancho} pasoY={1} cadaY={2} rotuloX="segundos" rotuloY="metros" />
            {logrado && (
              <>
                <Path d={trazo(pl, altura)} stroke={C_A} strokeWidth={2.5} strokeDasharray="7 5" fill="none" />
                <Line x1={sx(pl, 3)} y1={sy(pl, 10)} x2={sx(pl, 3)} y2={sy(pl, 0)} stroke={C_V} strokeWidth={1.8} strokeDasharray="4 4" />
              </>
            )}
            {fotos.map((t) => {
              const h = altura(t);
              const gemela = t !== 3 && fotos.includes(6 - t);
              const color = t === 3 && logrado ? C_V : gemela ? C_B : C_C;
              return (
                <Line key={`l${t}`} x1={sx(pl, t)} y1={sy(pl, 0)} x2={sx(pl, t)} y2={sy(pl, h)} stroke={color} strokeWidth={1.5} strokeDasharray="3 3" opacity={0.7} />
              );
            })}
            {fotos.map((t) => {
              const h = altura(t);
              const gemela = t !== 3 && fotos.includes(6 - t);
              const color = t === 3 && logrado ? C_V : gemela ? C_B : C_C;
              return (
                <Circle key={`p${t}`} cx={sx(pl, t)} cy={sy(pl, h)} r={t === ultima ? 10 : 8} fill={color}
                  stroke={t === ultima ? '#fff' : LIENZO} strokeWidth={2} opacity={t === ultima ? 1 : 0.85} />
              );
            })}
            {fotos.map((t) => (
              <SvgText key={`t${t}`} x={sx(pl, t)} y={sy(pl, altura(t)) - 14} fill={colors.text} fontSize={11} fontWeight="900" textAnchor="middle">
                {`${altura(t)} m`}
              </SvgText>
            ))}
          </Svg>
        )}
      </View>
      <View style={styles.lineaTiempo}>
        {TIEMPOS.map((t) => {
          const hecha = fotos.includes(t);
          return (
            <Pressable key={t} onPress={() => fotografiar(t)} accessibilityRole="button" accessibilityLabel={`Foto en el segundo ${t}`}
              style={({ pressed }) => [styles.segundo, hecha && styles.segundoHecho, { transform: [{ scale: pressed ? 0.92 : 1 }] }]}>
              <Ionicons name={hecha ? 'camera' : 'camera-outline'} size={14} color={hecha ? '#0f172a' : colors.textSecondary} />
              <Text style={[styles.segundoTxt, hecha && { color: '#0f172a' }]}>{t}s</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.estado, logrado && { color: '#86efac' }]}>{estado}</Text>
      {logrado && <Resultado texto="Cumbre (vértice): t = 3 s, h = 9 m" />}
    </Tarjeta>
  );
}

// ─── Paso 1: ¿tazón o montaña? ──────────────────────────────────────────────────────────

type Forma = 'tazon' | 'montana';
const RONDAS_TAZON: { a: number; b: number; c: number; texto: string; xmin: number; xmax: number; ymin: number; ymax: number; pista: string }[] = [
  {
    a: 2, b: 0, c: -3, texto: '2x² − 3', xmin: -2.5, xmax: 2.5, ymin: -4, ymax: 7,
    pista: 'El −3 es c: solo sube o baja la parábola. Lo que decide hacia dónde abre es el número que acompaña a x², y aquí es 2, positivo.',
  },
  {
    a: -1, b: 0, c: 4, texto: '4 − x²', xmin: -3, xmax: 3, ymin: -5, ymax: 6,
    pista: 'Busca el término con x², aunque esté al final: es −x², así que a = −1, negativo.',
  },
  {
    a: 1, b: -6, c: 5, texto: 'x² − 6x + 5', xmin: -0.5, xmax: 6.5, ymin: -5, ymax: 7,
    pista: 'El −6 es b, el número de la x. a es el número de x²: aquí es 1, positivo.',
  },
  {
    a: -3, b: 2, c: 1, texto: '−3x² + 2x + 1', xmin: -1.3, xmax: 2, ymin: -6, ymax: 3,
    pista: 'a = −3 es negativa: los términos positivos de después no cambian hacia dónde abre.',
  },
];

export function EscenaCuadraticaTazon({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_TAZON.length - 1;
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [bien, setBien] = useState(acertado);
  const terminado = useRef(acertado);
  const agua = useSharedValue(acertado ? 1 : 0);

  const r = RONDAS_TAZON[ronda] ?? RONDAS_TAZON[0];
  const tazon = r.a > 0;
  const pl = crearPlano(ancho, r.xmin, r.xmax, r.ymin, r.ymax, 190, 26);

  const elegir = (forma: Forma) => {
    const rr = RONDAS_TAZON[ronda];
    if (!rr || bien) return;
    if ((forma === 'tazon') !== rr.a > 0) {
      onError(rr.pista);
      return;
    }
    setBien(true);
    agua.set(0);
    agua.set(rr.a > 0
      ? withTiming(1, { duration: 1300, easing: EASE, reduceMotion: RM })
      : withRepeat(withTiming(1, { duration: 1100, easing: Easing.in(Easing.quad), reduceMotion: RM }), 3, false));
    if (ronda === ultima && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setRonda(ronda + 1);
    setBien(false);
    agua.set(0);
  };

  // Datos del dibujo como números sueltos: el worklet los copia.
  const { a, b, c } = r;
  const xv = -b / (2 * a);
  const yv = a * xv * xv + b * xv + c;
  const { ux, uy, ox, oy, xmin, xmax, ymax, ymin } = pl;
  const nivelMax = tazon ? Math.min(ymax - 0.8, yv + (ymax - yv) * 0.75) : 0;

  const propsAgua = useAnimatedProps(() => {
    const L = yv + (nivelMax - yv) * agua.get();
    let d = '';
    let xIni = 0;
    let xFin = 0;
    let hay = false;
    for (let i = 0; i <= 80; i++) {
      const x = xmin + ((xmax - xmin) * i) / 80;
      const y = a * x * x + b * x + c;
      if (y <= L) {
        d += `${hay ? 'L' : 'M'}${ox + x * ux} ${oy - y * uy} `;
        if (!hay) xIni = x;
        xFin = x;
        hay = true;
      }
    }
    if (!hay || agua.get() === 0) return { d: '' };
    return { d: `${d}L${ox + xFin * ux} ${oy - L * uy} L${ox + xIni * ux} ${oy - L * uy} Z` };
  });
  // Montaña: dos gotas que caen en el vértice y resbalan por cada lado.
  const gota = (lado: 1 | -1) => {
    'worklet';
    const p = agua.get();
    const borde = lado === 1 ? xmax : xmin;
    const x = xv + (borde - xv) * p;
    const y = Math.max(ymin, a * x * x + b * x + c);
    return { cx: ox + x * ux, cy: oy - y * uy - 7, opacity: p > 0 && p < 0.98 ? 1 : 0 };
  };
  const propsGotaDer = useAnimatedProps(() => gota(1));
  const propsGotaIzq = useAnimatedProps(() => gota(-1));

  return (
    <Tarjeta logrado={bien && ronda === ultima}>
      <Text style={styles.progreso}>Fórmula {ronda + 1} de {RONDAS_TAZON.length}</Text>
      <Text style={styles.grande}>f(x) = {r.texto}</Text>
      <View onLayout={onLayout} style={{ height: 190 }}>
        {bien && ancho > 0 ? (
          <Svg width={ancho} height={pl.alto}>
            <Ejes pl={pl} ancho={ancho} pasoY={1} cadaY={2} />
            {tazon && <AnimatedPath animatedProps={propsAgua} fill={C_AGUA} opacity={0.55} />}
            <Path d={trazo(pl, (x) => a * x * x + b * x + c)} stroke={C_A} strokeWidth={3} fill="none" />
            {!tazon && (
              <>
                <AnimatedCircle animatedProps={propsGotaDer} r={5} fill={C_AGUA} />
                <AnimatedCircle animatedProps={propsGotaIzq} r={5} fill={C_AGUA} />
              </>
            )}
            <Circle cx={sx(pl, xv)} cy={sy(pl, yv)} r={6} fill={C_V} stroke="#fff" strokeWidth={2} />
          </Svg>
        ) : (
          <View style={styles.misterio}>
            <Ionicons name="help-circle-outline" size={30} color={colors.textMuted} />
            <Text style={styles.nota}>Si viertes agua sobre esta parábola, ¿se queda o se derrama?</Text>
          </View>
        )}
      </View>
      {bien ? (
        <>
          <Resultado texto={tazon
            ? `a = ${fmt(r.a)} > 0: abre hacia arriba (∪) y el vértice es un mínimo.`
            : `a = ${fmt(r.a)} < 0: abre hacia abajo (∩) y el vértice es un máximo.`} />
          {ronda < ultima && <BotonMarca texto="Siguiente fórmula" icono="arrow-forward" onPress={siguiente} />}
        </>
      ) : (
        <View style={styles.dosBotones}>
          <Pressable onPress={() => elegir('tazon')} accessibilityRole="button" accessibilityLabel="Tazón: retiene el agua"
            style={({ pressed }) => [styles.flex1, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
            <Pieza tono={T_B}>
              <Text style={styles.formaIcono}>∪</Text>
              <Text style={styles.formaTxt}>Tazón: la retiene</Text>
            </Pieza>
          </Pressable>
          <Pressable onPress={() => elegir('montana')} accessibilityRole="button" accessibilityLabel="Montaña: derrama el agua"
            style={({ pressed }) => [styles.flex1, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
            <Pieza tono={T_A}>
              <Text style={styles.formaIcono}>∩</Text>
              <Text style={styles.formaTxt}>Montaña: la derrama</Text>
            </Pieza>
          </Pressable>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: el cazador de signos (xᵥ = −b/2a) ──────────────────────────────────────────

type Fase = 'b' | 'a' | 'menos' | 'dividir' | 'altura' | 'listo';
type IdPieza = 'a' | 'b' | 'c';
const RONDAS_CAZADOR = [
  {
    a: 1, b: -6, c: 5, xv: 3, yv: -4, xmin: -1, xmax: 7, ymin: -5, ymax: 7,
    expr: 'f(3) = 3² − 6 · 3 + 5',
    opciones: [
      { texto: '9 + 18 + 5 = 32', pista: '−6 · 3 = −18: ese término se resta.' },
      { texto: '9 − 18 + 5 = −4', pista: '' },
      { texto: '6 − 18 + 5 = −7', pista: '3² es 3 · 3 = 9, no 3 · 2.' },
    ],
    resultado: 'V = (3, −4). Como a = 1 > 0, es el punto más bajo: el mínimo.',
  },
  {
    a: -2, b: 8, c: -3, xv: 2, yv: 5, xmin: -1, xmax: 5, ymin: -4, ymax: 7,
    expr: 'f(2) = −2 · 2² + 8 · 2 − 3',
    opciones: [
      { texto: '−8 + 16 − 3 = 5', pista: '' },
      { texto: '16 + 16 − 3 = 29', pista: 'Primero el cuadrado: 2² = 4, y después −2 · 4 = −8. El −2 no se eleva al cuadrado.' },
      { texto: '−8 + 16 + 3 = 11', pista: 'El último término es −3: se resta.' },
    ],
    resultado: 'V = (2, 5). Como a = −2 < 0, es el punto más alto: el máximo.',
  },
];

function textoPieza(id: IdPieza, a: number, b: number, c: number) {
  if (id === 'a') return a === 1 ? 'x²' : a === -1 ? '−x²' : `${fmt(a)}x²`;
  if (id === 'b') return `${b < 0 ? '−' : '+'} ${Math.abs(b)}x`;
  return `${c < 0 ? '−' : '+'} ${Math.abs(c)}`;
}

export function EscenaCuadraticaCazador({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_CAZADOR.length - 1;
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [fase, setFase] = useState<Fase>(acertado ? 'listo' : 'b');
  const [elegida, setElegida] = useState<number | null>(null);
  const giro = useSharedValue(0);
  const caida = useSharedValue(acertado ? 1 : 0);

  const r = RONDAS_CAZADOR[ronda] ?? RONDAS_CAZADOR[0];
  const orden: Fase[] = ['b', 'a', 'menos', 'dividir', 'altura', 'listo'];
  const despues = (f: Fase) => orden.indexOf(fase) > orden.indexOf(f);
  const volteado = despues('menos');
  const num = -r.b;
  const den = 2 * r.a;
  const pl = crearPlano(ancho, r.xmin, r.xmax, r.ymin, r.ymax, 190, 26);

  const tocarPieza = (id: IdPieza) => {
    const rr = RONDAS_CAZADOR[ronda];
    if (!rr) return;
    const errorC = `${fmt(rr.c)} es c, el número suelto: marca el corte con el eje y. No entra en el vértice.`;
    if (fase === 'b') {
      if (id === 'b') setFase('a');
      else onError(id === 'c' ? errorC : 'Ese es el término con x²: su número es a y va abajo, en 2 · a. Arriba va b, el número que acompaña a la x.');
    } else if (fase === 'a') {
      if (id === 'a') setFase('menos');
      else onError(id === 'c' ? errorC : 'b ya está arriba. Abajo va a, el número que acompaña a x².');
    }
  };
  const voltear = () => {
    if (fase !== 'menos') return;
    giro.set(withSequence(withTiming(90, { duration: 170, reduceMotion: RM }), withTiming(0, { duration: 170, reduceMotion: RM })));
    setFase('dividir');
  };
  const dividir = () => {
    const rr = RONDAS_CAZADOR[ronda];
    if (!rr) return;
    if (fase === 'menos') {
      onError(rr.b < 0
        ? `Falta el − de adelante. −(${fmt(rr.b)}) es +${-rr.b}, no ${fmt(rr.b)}: menos por menos da más. Toca el − para aplicarlo.`
        : `Falta el − de adelante: −(${rr.b}) es ${fmt(-rr.b)}. Toca el − para aplicarlo.`);
      return;
    }
    if (fase !== 'dividir') return;
    setFase('altura');
    caida.set(0);
    caida.set(withTiming(1, { duration: 600, easing: EASE, reduceMotion: RM }));
  };
  const elegirAltura = (i: number) => {
    const rr = RONDAS_CAZADOR[ronda];
    const op = rr?.opciones[i];
    if (!rr || !op || fase !== 'altura') return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    setFase('listo');
    if (ronda === ultima) onCompletado();
  };
  const siguiente = () => {
    setRonda(ronda + 1);
    setFase('b');
    setElegida(null);
    caida.set(0);
  };

  const estiloGiro = useAnimatedStyle(() => ({ transform: [{ perspective: 300 }, { rotateY: `${giro.get()}deg` }] }));
  const xEje = sx(pl, r.xv);
  const yTope = sy(pl, r.ymax);
  const yBase = sy(pl, r.ymin);
  const propsEje = useAnimatedProps(() => ({ y2: yTope + (yBase - yTope) * caida.get() }));

  const instruccion =
    fase === 'b' ? 'Toca en la función la pieza que va arriba: b.'
      : fase === 'a' ? 'Ahora la que va abajo: a.'
        : fase === 'menos' ? 'Antes de dividir, ¿qué hace el − de adelante con b? Tócalo.'
          : fase === 'dividir' ? 'Listo el signo. Ahora divide.'
            : fase === 'altura' ? `El eje cayó en x = ${r.xv}. Ahora la altura del vértice: ¿cuánto da ${r.expr}?`
              : '';

  return (
    <Tarjeta logrado={fase === 'listo' && ronda === ultima}>
      <Text style={styles.progreso}>Función {ronda + 1} de {RONDAS_CAZADOR.length}</Text>
      <View style={styles.funcion}>
        <Text style={styles.funcionTxt}>f(x) =</Text>
        {(['a', 'b', 'c'] as IdPieza[]).map((id) => (
          <Pressable key={id} onPress={() => tocarPieza(id)} disabled={fase !== 'a' && fase !== 'b'} accessibilityRole="button"
            accessibilityLabel={`Pieza ${textoPieza(id, r.a, r.b, r.c)}`}
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}>
            <Pieza tono={fase === 'a' || fase === 'b' ? T_S : id === 'a' ? T_A : id === 'b' ? T_B : T_C}>
              <Text style={styles.piezaTxt}>{textoPieza(id, r.a, r.b, r.c)}</Text>
            </Pieza>
          </Pressable>
        ))}
      </View>
      <View style={styles.molde}>
        <Text style={styles.moldeTxt}>xᵥ =</Text>
        <Pressable onPress={voltear} disabled={fase !== 'menos'} accessibilityRole="button" accessibilityLabel="Aplicar el menos de adelante"
          style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.92 : 1 }] })}>
          {volteado ? (
            <View style={styles.menosUsado}><Text style={styles.menosUsadoTxt}>−</Text></View>
          ) : (
            <Pieza tono={T_MENOS} ancho={44} marcada={fase === 'menos'}><Text style={styles.signoTxt}>−</Text></Pieza>
          )}
        </Pressable>
        <View style={styles.fraccion}>
          <View style={styles.filaFraccion}>
            {despues('b') ? (
              <Animated.View style={estiloGiro}>
                <Pieza tono={T_B}><Text style={styles.piezaTxt}>{volteado ? fmt(num) : `(${fmt(r.b)})`}</Text></Pieza>
              </Animated.View>
            ) : <Hueco activo={fase === 'b'} />}
          </View>
          <View style={styles.rayaFraccion} />
          <View style={styles.filaFraccion}>
            <Text style={styles.moldeTxt}>2 ·</Text>
            {despues('a') ? (
              <Pieza tono={T_A}><Text style={styles.piezaTxt}>{r.a < 0 ? `(${fmt(r.a)})` : fmt(r.a)}</Text></Pieza>
            ) : <Hueco activo={fase === 'a'} />}
          </View>
        </View>
        {despues('dividir') && (
          <Animated.Text entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.moldeTxt}>
            = <Text style={{ color: C_V }}>{r.xv}</Text>
          </Animated.Text>
        )}
      </View>
      {despues('dividir') && (
        <Text style={styles.nota}>
          {fmt(num)} ÷ {den < 0 ? `(${fmt(den)})` : den} = {r.xv}{den < 0 ? ' (negativo ÷ negativo da positivo)' : ''}
        </Text>
      )}
      <View onLayout={onLayout} style={{ height: despues('dividir') ? 190 : 0, overflow: 'hidden' }}>
        {despues('dividir') && ancho > 0 && (
            <Svg width={ancho} height={pl.alto}>
              <Ejes pl={pl} ancho={ancho} pasoY={1} cadaY={2} />
              <AnimatedLine animatedProps={propsEje} x1={xEje} y1={yTope} x2={xEje} stroke={C_V} strokeWidth={2} strokeDasharray="5 4" />
              <SvgText x={xEje + 6} y={yBase - 6} fill={C_V} fontSize={11.5} fontWeight="900">{`x = ${r.xv}`}</SvgText>
              {fase === 'listo' && (
                <>
                  <Path d={trazo(pl, (x) => r.a * x * x + r.b * x + r.c)} stroke={C_A} strokeWidth={3} fill="none" />
                  <Circle cx={xEje} cy={sy(pl, r.yv)} r={7} fill={C_V} stroke="#fff" strokeWidth={2} />
                  <SvgText x={xEje + 10} y={sy(pl, r.yv) + (r.a > 0 ? 16 : -10)} fill={C_V} fontSize={12} fontWeight="900">
                    {`V(${r.xv}, ${fmt(r.yv)})`}
                  </SvgText>
                </>
              )}
            </Svg>
        )}
      </View>
      {instruccion ? <Text style={styles.nota}>{instruccion}</Text> : null}
      {(fase === 'menos' || fase === 'dividir') && <BotonMarca texto="Dividir" icono="git-commit-outline" onPress={dividir} />}
      {fase === 'altura' && (
        <View style={styles.opciones}>
          {r.opciones.map((o, i) => (
            <Pressable key={o.texto} onPress={() => elegirAltura(i)} accessibilityRole="button" accessibilityLabel={o.texto}
              style={({ pressed }) => [styles.opcion, elegida === i && o.pista ? styles.opcionMal : null, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
              <Text style={styles.opcionTxt}>{o.texto}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {fase === 'listo' && <Resultado texto={r.resultado} />}
      {fase === 'listo' && ronda < ultima && <BotonMarca texto="Siguiente función" icono="arrow-forward" onPress={siguiente} />}
    </Tarjeta>
  );
}

// ─── Paso 3: la niebla (simetría de los cortes y corte con el eje y) ────────────────────

const fNiebla = (x: number) => x * x - 6 * x + 5;
const N_XMIN = -1;
const N_XMAX = 7;
const N_YMIN = -5;
const N_YMAX = 7;
const EJE_N = 3;

export function EscenaCuadraticaNiebla({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? 1 : 0);
  const [bien, setBien] = useState(acertado);
  const [pinX, setPinX] = useState(EJE_N);
  const [pinY, setPinY] = useState(acertado ? 5 : 0);
  const terminado = useRef(acertado);
  const niebla = useSharedValue(acertado ? 0 : 1);
  const valorSV = useSharedValue(acertado ? 5 : EJE_N);
  const inicio = useSharedValue(0);
  const inicioV = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const pl = crearPlano(ancho, N_XMIN, N_XMAX, N_YMIN, N_YMAX, 240, 26);
  const { ux, uy } = pl;
  const horizontal = ronda === 0;
  const min = horizontal ? N_XMIN : N_YMIN;
  const max = horizontal ? N_XMAX : N_YMAX;

  const mover = (v: number) => (ronda === 0 ? setPinX(v) : setPinY(v));
  const pan = Gesture.Pan()
    .enabled(!bien)
    .activeOffsetX(horizontal ? [-3, 3] : [-999, 999])
    .activeOffsetY(horizontal ? [-999, 999] : [-3, 3])
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set(horizontal ? e.x : e.y);
      inicioV.set(valorSV.get());
    })
    .onUpdate((e) => {
      const delta = horizontal ? Math.round((e.x - inicio.get()) / ux) : Math.round((inicio.get() - e.y) / uy);
      const v = Math.max(min, Math.min(max, inicioV.get() + delta));
      if (v !== valorSV.get()) {
        valorSV.set(v);
        scheduleOnRN(mover, v);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const ajustar = (d: number) => {
    if (bien) return;
    const actual = ronda === 0 ? pinX : pinY;
    const v = Math.max(min, Math.min(max, actual + d));
    valorSV.set(v);
    mover(v);
  };

  const comprobar = () => {
    if (bien || terminado.current) return;
    if (ronda === 0) {
      if (pinX === 5) {
        setBien(true);
        niebla.set(withTiming(0, { duration: 700, easing: EASE, reduceMotion: RM }));
        return;
      }
      if (pinX === 1) onError('Ese es el corte que ya conoces. El otro está al otro lado del eje, escondido en la niebla.');
      else if (pinX === EJE_N) onError('Estás sobre el eje. El corte espejo está a la misma distancia del eje que el corte conocido, pero al otro lado.');
      else if (pinX < EJE_N) onError('El corte espejo queda al otro lado del eje x = 3, a la derecha.');
      else onError(`Quedaste a ${pinX - EJE_N} del eje. El corte conocido (x = 1) está a ${EJE_N - 1}: el espejo tiene que quedar a la misma distancia.`);
      return;
    }
    if (pinY === 5) {
      terminado.current = true;
      setBien(true);
      onCompletado();
      return;
    }
    if (pinY === -4) onError('−4 es la altura del vértice. El eje y es la recta vertical donde x = 0: reemplaza x = 0 en la función.');
    else if (pinY === 3) onError('3 es la x del vértice (el eje). El corte con el eje y se encuentra con x = 0.');
    else if (pinY === 0) onError('En y = 0 está el eje x. Mira dónde la parábola cruza la recta vertical del eje y.');
    else onError('Reemplaza x = 0 en f(x) = x² − 6x + 5: los términos con x se anulan. ¿Qué número queda?');
  };
  const siguiente = () => {
    setRonda(1);
    setBien(false);
    setPinY(0);
    valorSV.set(0);
  };

  const propsNiebla = useAnimatedProps(() => ({ opacity: 0.96 * niebla.get() }));
  const distancia = pinX - EJE_N;

  return (
    <Tarjeta logrado={bien && ronda === 1}>
      <Text style={styles.progreso}>Parte {ronda + 1} de 2</Text>
      <Text style={styles.grande}>f(x) = x² − 6x + 5</Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View onLayout={onLayout} style={{ height: pl.alto || 240 }} accessible
            accessibilityLabel={horizontal ? 'Plano: arrastra el alfiler por el eje x' : 'Plano: arrastra el alfiler por el eje y'}>
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Ejes pl={pl} ancho={ancho} pasoY={1} cadaY={2} />
                <Path d={trazo(pl, fNiebla)} stroke={C_A} strokeWidth={3} fill="none" />
                {horizontal && (
                  <>
                    <AnimatedRect animatedProps={propsNiebla} x={sx(pl, EJE_N) + 2} y={2} width={ancho - sx(pl, EJE_N) - 4} height={pl.alto - 4} rx={12} fill="#334155" />
                    {!bien && (
                      <>
                        <SvgText x={(sx(pl, EJE_N) + ancho) / 2} y={sy(pl, 4.5)} fill="#cbd5e1" fontSize={13} fontWeight="900" textAnchor="middle">niebla</SvgText>
                      </>
                    )}
                  </>
                )}
                <Line x1={sx(pl, EJE_N)} y1={sy(pl, N_YMAX)} x2={sx(pl, EJE_N)} y2={sy(pl, N_YMIN)} stroke={C_V} strokeWidth={2} strokeDasharray="5 4" />
                <SvgText x={sx(pl, EJE_N) - 4} y={sy(pl, N_YMAX) + 12} fill={C_V} fontSize={11.5} fontWeight="900" textAnchor="end">eje x = 3</SvgText>
                <Circle cx={sx(pl, 1)} cy={sy(pl, 0)} r={7} fill={C_OK} stroke="#fff" strokeWidth={2} />
                {horizontal && (
                  <SvgText x={sx(pl, 2)} y={sy(pl, 0) + 16} fill={C_OK} fontSize={11} fontWeight="900" textAnchor="middle">a 2 del eje</SvgText>
                )}
                {!horizontal && (
                  <>
                    <Circle cx={sx(pl, 5)} cy={sy(pl, 0)} r={7} fill={C_OK} stroke="#fff" strokeWidth={2} />
                    <Circle cx={sx(pl, 3)} cy={sy(pl, -4)} r={7} fill={C_V} stroke="#fff" strokeWidth={2} />
                    <SvgText x={sx(pl, 3) + 10} y={sy(pl, -4) + 4} fill={C_V} fontSize={11.5} fontWeight="900">vértice (3, −4)</SvgText>
                  </>
                )}
                {horizontal ? (
                  <>
                    {!bien && <Circle cx={sx(pl, pinX)} cy={sy(pl, 0)} r={17} fill={C_C} opacity={0.22} />}
                    <Line x1={sx(pl, pinX)} y1={sy(pl, 0)} x2={sx(pl, pinX)} y2={sy(pl, 0) - 22} stroke={bien ? C_OK : C_C} strokeWidth={2.5} />
                    <Circle cx={sx(pl, pinX)} cy={sy(pl, 0) - 24} r={7} fill={bien ? C_OK : C_C} stroke="#fff" strokeWidth={2} />
                    <SvgText x={sx(pl, pinX)} y={sy(pl, 0) - 36} fill={bien ? C_OK : C_C} fontSize={11.5} fontWeight="900" textAnchor="middle">
                      {distancia === 0 ? 'en el eje' : `a ${Math.abs(distancia)} del eje`}
                    </SvgText>
                  </>
                ) : (
                  <>
                    {!bien && <Circle cx={sx(pl, 0)} cy={sy(pl, pinY)} r={17} fill={C_C} opacity={0.22} />}
                    <Line x1={sx(pl, 0)} y1={sy(pl, pinY)} x2={sx(pl, 0) - 18} y2={sy(pl, pinY)} stroke={bien ? C_OK : C_C} strokeWidth={2.5} />
                    <Circle cx={sx(pl, 0)} cy={sy(pl, pinY)} r={7} fill={bien ? C_OK : C_C} stroke="#fff" strokeWidth={2} />
                    <SvgText x={sx(pl, 0) + 12} y={sy(pl, pinY) - 8} fill={bien ? C_OK : C_C} fontSize={11.5} fontWeight="900">
                      {`(0, ${fmt(pinY)})`}
                    </SvgText>
                  </>
                )}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {!bien && (
        <>
          <Text style={styles.nota}>
            {horizontal
              ? 'Un corte con el eje x está en x = 1. Arrastra el alfiler hasta el otro corte, escondido en la niebla.'
              : '¿Dónde cruza la parábola el eje y? Arrastra el alfiler por el eje vertical.'}
          </Text>
          <View style={styles.filaBotones}>
            <View style={styles.flechas}>
              <BotonMarca texto="" icono={horizontal ? 'arrow-back' : 'arrow-down'} compacto
                accesible={horizontal ? 'Mover el alfiler a la izquierda' : 'Bajar el alfiler'} onPress={() => ajustar(-1)} />
              <BotonMarca texto="" icono={horizontal ? 'arrow-forward' : 'arrow-up'} compacto
                accesible={horizontal ? 'Mover el alfiler a la derecha' : 'Subir el alfiler'} onPress={() => ajustar(1)} />
            </View>
            <View style={styles.flex1}>
              <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} />
            </View>
          </View>
        </>
      )}
      {bien && horizontal && (
        <>
          <Resultado texto="x = 1 y x = 5 están a 2 del eje x = 3: los cortes son espejo uno del otro." />
          <BotonMarca texto="Siguiente" icono="arrow-forward" onPress={siguiente} />
        </>
      )}
      {bien && !horizontal && (
        <Resultado texto="f(0) = 5 = c: el corte con el eje y es (0, c). El vértice es otro punto, (3, −4)." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico final ──────────────────────────────────────────────────────────────────────

export function GraficoCuadraticaPartes() {
  const [ancho, onLayout] = useAncho();
  const pl = crearPlano(ancho, -1, 7, -5, 7, 220, 26);
  return (
    <Tarjeta logrado>
      <Text style={styles.grande}>f(x) = x² − 6x + 5</Text>
      <View onLayout={onLayout} accessible
        accessibilityLabel="Parábola con vértice (3, −4), eje x = 3, corte con el eje y en (0, 5) y cortes con el eje x en 1 y 5">
        {ancho > 0 && (
          <Svg width={ancho} height={pl.alto}>
            <Ejes pl={pl} ancho={ancho} pasoY={1} cadaY={2} />
            <Line x1={sx(pl, 3)} y1={sy(pl, 7)} x2={sx(pl, 3)} y2={sy(pl, -5)} stroke={C_V} strokeWidth={1.8} strokeDasharray="5 4" />
            <Path d={trazo(pl, fNiebla)} stroke={C_A} strokeWidth={3} fill="none" />
            <Circle cx={sx(pl, 3)} cy={sy(pl, -4)} r={6.5} fill={C_V} />
            <SvgText x={sx(pl, 3) + 10} y={sy(pl, -4) + 4} fill={C_V} fontSize={11.5} fontWeight="900">vértice: mínimo</SvgText>
            <Circle cx={sx(pl, 0)} cy={sy(pl, 5)} r={6.5} fill={C_C} />
            <SvgText x={sx(pl, 0) + 10} y={sy(pl, 5) + 4} fill={C_C} fontSize={11.5} fontWeight="900">(0, c)</SvgText>
            <Circle cx={sx(pl, 1)} cy={sy(pl, 0)} r={6} fill={C_OK} />
            <Circle cx={sx(pl, 5)} cy={sy(pl, 0)} r={6} fill={C_OK} />
            <SvgText x={sx(pl, 5) + 8} y={sy(pl, 0) - 8} fill={C_OK} fontSize={11.5} fontWeight="900">cortes</SvgText>
            <SvgText x={sx(pl, 3) + 6} y={sy(pl, 7) + 12} fill={C_V} fontSize={11.5} fontWeight="900">eje</SvgText>
          </Svg>
        )}
      </View>
      <View style={styles.leyenda}>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_A, fontWeight: '900' }}>a</Text> &gt; 0 abre ∪ (mínimo) · a &lt; 0 abre ∩ (máximo)</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_V, fontWeight: '900' }}>Vértice</Text>: xᵥ = −b/2a y yᵥ = f(xᵥ)</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_C, fontWeight: '900' }}>c</Text>: corte con el eje y · <Text style={{ color: C_OK, fontWeight: '900' }}>cortes x</Text>: f(x) = 0</Text>
      </View>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  flex1: { flex: 1 },
  enunciado: { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  nota: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  estado: { color: colors.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  grande: { color: colors.text, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  pieza: {
    minWidth: 48, minHeight: 46, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2 },
  piezaTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
  signoTxt: { color: '#fff', fontSize: 26, fontWeight: '900' },
  hueco: {
    width: 56, height: 46, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: '#475569',
    alignItems: 'center', justifyContent: 'center',
  },
  huecoActivo: { borderColor: '#e2e8f0' },
  huecoTxt: { color: colors.textMuted, fontSize: 22, fontWeight: '900' },
  // Intro
  lineaTiempo: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  segundo: {
    flex: 1, minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 1,
    backgroundColor: LIENZO, borderWidth: 1.5, borderColor: '#334155',
  },
  segundoHecho: { backgroundColor: C_C, borderColor: '#fde68a' },
  segundoTxt: { color: colors.textSecondary, fontSize: 13, fontWeight: '900' },
  // Tazón
  misterio: {
    flex: 1, borderRadius: 14, backgroundColor: LIENZO, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14,
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#334155',
  },
  dosBotones: { flexDirection: 'row', gap: 8 },
  formaIcono: { color: '#fff', fontSize: 26, fontWeight: '900', lineHeight: 28 },
  formaTxt: { color: '#fff', fontSize: 13.5, fontWeight: '900', textAlign: 'center', paddingBottom: 4 },
  // Cazador
  funcion: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' },
  funcionTxt: { color: colors.text, fontSize: 20, fontWeight: '900' },
  molde: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap',
    backgroundColor: LIENZO, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 8,
  },
  moldeTxt: { color: colors.text, fontSize: 20, fontWeight: '900' },
  menosUsado: { width: 30, alignItems: 'center' },
  menosUsadoTxt: { color: colors.textMuted, fontSize: 24, fontWeight: '900', textDecorationLine: 'line-through' },
  fraccion: { alignItems: 'center', gap: 6 },
  filaFraccion: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rayaFraccion: { alignSelf: 'stretch', height: 3, borderRadius: 2, backgroundColor: '#e2e8f0', minWidth: 110 },
  opciones: { gap: 8 },
  opcion: {
    minHeight: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: LIENZO,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  opcionMal: { borderColor: C_ERR },
  opcionTxt: { color: colors.text, fontSize: 16, fontWeight: '800' },
  // Niebla
  filaBotones: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flechas: { flexDirection: 'row', gap: 8 },
  // Gráfico
  leyenda: { gap: 3, alignItems: 'center' },
  leyendaTxt: { color: colors.textSecondary, fontSize: 13.5, textAlign: 'center' },
});
