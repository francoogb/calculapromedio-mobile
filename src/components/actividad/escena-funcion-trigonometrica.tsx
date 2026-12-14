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
import { BotonMarca, Resultado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L53 · Funciones Trigonométricas. Mecánicas propias (distintas de la rampa, las etiquetas y el sol
 * de la L27, y de las perillas de la L48):
 * Intro: cabina que se arrastra alrededor de una rueda de la fortuna mientras su altura dibuja la
 * ola en el tiempo. Pasos: tarjetas de olas que se mandan al cajón «seno» o «coseno» según dónde
 * parten; ola que se moldea con el dedo tomando la cresta (a), el fin del ciclo (b) y la línea media
 * (d) hasta calzar una silueta; líneas de marea alta y baja y una regla entre crestas para leer un
 * gráfico; y fichas que arman la ecuación de una ola, con la curva propia encima de la verdadera.
 * Colores fijos: ola = cyan, amplitud a = violeta, período b = ámbar, línea media d = rosa.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const PI = Math.PI;
const C_OLA = '#22d3ee';
const C_A = '#a78bfa';
const C_B = '#fbbf24';
const C_D = '#fb7185';
const C_OK = '#4ade80';
const C_ERR = '#f87171';
const LIENZO = '#0B1020';

const fmt = (n: number) => (n < 0 ? `−${String(Math.abs(n)).replace('.', ',')}` : String(n).replace('.', ','));
const fmt1 = (n: number) => fmt(Math.round(n * 10) / 10);
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function useAncho(): [number, (e: LayoutChangeEvent) => void] {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e) => setAncho(Math.round(e.nativeEvent.layout.width))];
}

type Tono = { claro: string; base: string; canto: string };
const T_OLA: Tono = { claro: '#67e8f9', base: '#0e7490', canto: '#083344' };
const T_B: Tono = { claro: '#fcd34d', base: '#b45309', canto: '#451a03' };
const T_A: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };

/** Ficha con volumen: degradado, canto inferior oscuro y borde de luz. */
function Pieza({ children, tono, marcada = false, apagada = false }: { children: ReactNode; tono: Tono; marcada?: boolean; apagada?: boolean }) {
  return (
    <LinearGradient
      colors={apagada ? ['#334155', '#1e293b'] : [tono.claro, tono.base]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.pieza, { borderBottomColor: apagada ? '#0f172a' : tono.canto }, marcada && styles.piezaMarcada]}>
      {children}
    </LinearGradient>
  );
}

// ─── Plano ──────────────────────────────────────────────────────────────────────────────

type Plano = { ux: number; uy: number; ox: number; oy: number; alto: number; xmin: number; xmax: number; ymin: number; ymax: number };
const IZQ = 28;
const DER = 12;
const ARR = 10;
const ABA = 20;

function crearPlano(ancho: number, xmin: number, xmax: number, ymin: number, ymax: number, alto: number): Plano {
  const ux = (ancho - IZQ - DER) / (xmax - xmin);
  const uy = (alto - ARR - ABA) / (ymax - ymin);
  return { ux, uy, ox: IZQ - xmin * ux, oy: ARR + ymax * uy, alto, xmin, xmax, ymin, ymax };
}
const sx = (pl: Plano, x: number) => pl.ox + x * pl.ux;
const sy = (pl: Plano, y: number) => pl.oy - y * pl.uy;

function trazo(pl: Plano, f: (x: number) => number, desde = pl.xmin, hasta = pl.xmax, n = 240) {
  let d = '';
  let dentro = false;
  for (let i = 0; i <= n; i++) {
    const x = desde + ((hasta - desde) * i) / n;
    const y = f(x);
    if (Number.isFinite(y) && y >= pl.ymin - 0.01 && y <= pl.ymax + 0.01) {
      d += `${dentro ? 'L' : 'M'}${sx(pl, x).toFixed(1)} ${sy(pl, y).toFixed(1)} `;
      dentro = true;
    } else dentro = false;
  }
  return d;
}

type Marca = { v: number; t: string };
const MARCAS_PI: Marca[] = [
  { v: PI / 2, t: 'π/2' },
  { v: PI, t: 'π' },
  { v: (3 * PI) / 2, t: '3π/2' },
  { v: 2 * PI, t: '2π' },
];
const enteros = (desde: number, hasta: number, cada = 1): Marca[] => {
  const r: Marca[] = [];
  for (let v = desde; v <= hasta; v++) r.push({ v, t: v % cada === 0 ? fmt(v) : '' });
  return r;
};

function Ejes({ pl, ancho, xs, ys }: { pl: Plano; ancho: number; xs: Marca[]; ys: Marca[] }) {
  return (
    <>
      <Rect x={0} y={0} width={ancho} height={pl.alto} fill={LIENZO} rx={14} />
      {xs.map((m) => (
        <Line key={`gx${m.v}`} x1={sx(pl, m.v)} y1={sy(pl, pl.ymax)} x2={sx(pl, m.v)} y2={sy(pl, pl.ymin)} stroke="#1e293b" strokeWidth={1} />
      ))}
      {ys.map((m) => (
        <Line key={`gy${m.v}`} x1={sx(pl, pl.xmin)} y1={sy(pl, m.v)} x2={sx(pl, pl.xmax)} y2={sy(pl, m.v)} stroke="#1e293b" strokeWidth={1} />
      ))}
      {pl.ymin <= 0 && pl.ymax >= 0 && (
        <Line x1={sx(pl, pl.xmin)} y1={sy(pl, 0)} x2={sx(pl, pl.xmax)} y2={sy(pl, 0)} stroke="#64748b" strokeWidth={1.8} />
      )}
      {pl.xmin <= 0 && <Line x1={sx(pl, 0)} y1={sy(pl, pl.ymax)} x2={sx(pl, 0)} y2={sy(pl, pl.ymin)} stroke="#64748b" strokeWidth={1.8} />}
      {xs
        .filter((m) => m.t !== '')
        .map((m) => (
          <SvgText key={`ex${m.v}`} x={sx(pl, m.v)} y={sy(pl, pl.ymin) + 14} fill={colors.textMuted} fontSize={10.5} textAnchor="middle">{m.t}</SvgText>
        ))}
      {ys
        .filter((m) => m.t !== '' && m.v !== 0)
        .map((m) => (
          <SvgText key={`ey${m.v}`} x={sx(pl, pl.xmin) - 5} y={sy(pl, m.v) + 4} fill={colors.textMuted} fontSize={10.5} textAnchor="end">{m.t}</SvgText>
        ))}
    </>
  );
}

// ─── Intro: la rueda de la fortuna ──────────────────────────────────────────────────────

const RUEDA_ALTO = 196;
const R_PX = 70;
const CY = 92;
const SUELO = CY + (R_PX * 10) / 8;
const PASO_ANG = PI / 12;
const MARCAS_VUELTA = 24;
const META_Q = 2 * MARCAS_VUELTA;
const alturaRueda = (th: number) => 10 + 8 * Math.sin(th);

export function EscenaTrigRueda({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [q, setQ] = useState(0);
  const [maxQ, setMaxQ] = useState(0);
  const theta = useSharedValue(0);
  const previo = useSharedValue(0);
  const qSV = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();
  const logrado = maxQ >= META_Q;

  useEffect(() => {
    if (logrado) onMeta();
  }, [logrado, onMeta]);

  const cx = ancho / 2;
  const marcar = (v: number) => {
    setQ(v);
    setMaxQ((m) => Math.max(m, v));
  };

  const pan = Gesture.Pan()
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      previo.set(Math.atan2(CY - e.y, e.x - cx));
    })
    .onUpdate((e) => {
      const ang = Math.atan2(CY - e.y, e.x - cx);
      let delta = ang - previo.get();
      if (delta > PI) delta -= 2 * PI;
      if (delta < -PI) delta += 2 * PI;
      previo.set(ang);
      const t = Math.max(0, Math.min(2 * PI * 2, theta.get() + delta));
      theta.set(t);
      const nq = Math.round(t / PASO_ANG);
      if (nq !== qSV.get()) {
        qSV.set(nq);
        scheduleOnRN(marcar, nq);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const avanzar = () => {
    const t = Math.min(4 * PI, Math.round(theta.get() / PASO_ANG) * PASO_ANG + PI / 4);
    theta.set(withTiming(t, { duration: 380, easing: EASE, reduceMotion: RM }));
    const nq = Math.round(t / PASO_ANG);
    qSV.set(nq);
    marcar(nq);
  };

  const cabina = useAnimatedStyle(() => ({
    left: cx + R_PX * Math.cos(theta.get()) - 20,
    top: CY - R_PX * Math.sin(theta.get()) - 15,
  }));

  const angActual = q * PASO_ANG;
  const hActual = alturaRueda(angActual);
  const minuto = q / 6;
  const vuelta = Math.min(2, Math.floor(maxQ / MARCAS_VUELTA) + 1);

  const plG = crearPlano(ancho, 0, 8.3, 0, 20, 176);
  let traza = '';
  for (let i = 0; i <= maxQ * 2; i++) {
    const th = (i * PASO_ANG) / 2;
    traza += `${i === 0 ? 'M' : 'L'}${sx(plG, (th / (2 * PI)) * 4).toFixed(1)} ${sy(plG, alturaRueda(th)).toFixed(1)} `;
  }

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.progreso}>{logrado ? '2 vueltas completas' : `Vuelta ${vuelta} de 2`}</Text>
      <Text style={styles.grande}>
        Altura: <Text style={{ color: C_OLA }}>{fmt1(hActual)} m</Text>
        <Text style={styles.grandeSuave}>  ·  minuto {fmt1(minuto)}</Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View onLayout={onLayout} style={{ height: RUEDA_ALTO }} accessible
            accessibilityLabel="Rueda de la fortuna: arrastra la cabina alrededor de la rueda, contra el reloj">
            {ancho > 0 && (
              <>
                <Svg width={ancho} height={RUEDA_ALTO} style={StyleSheet.absoluteFill}>
                  <Rect x={0} y={0} width={ancho} height={RUEDA_ALTO} fill={LIENZO} rx={14} />
                  <Line x1={8} y1={SUELO} x2={ancho - 8} y2={SUELO} stroke="#475569" strokeWidth={2} />
                  <SvgText x={14} y={SUELO - 5} fill={colors.textMuted} fontSize={10.5}>suelo</SvgText>
                  <Line x1={cx} y1={CY} x2={cx - 44} y2={SUELO} stroke="#64748b" strokeWidth={4} />
                  <Line x1={cx} y1={CY} x2={cx + 44} y2={SUELO} stroke="#64748b" strokeWidth={4} />
                  <Circle cx={cx} cy={CY} r={R_PX} stroke="#475569" strokeWidth={3} fill="none" />
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <Line key={i} x1={cx} y1={CY} x2={cx + R_PX * Math.cos((i * PI) / 4)} y2={CY - R_PX * Math.sin((i * PI) / 4)} stroke="#334155" strokeWidth={1.5} />
                  ))}
                  <Line x1={cx} y1={CY} x2={cx + R_PX * Math.cos(angActual)} y2={CY - R_PX * Math.sin(angActual)} stroke={C_OLA} strokeWidth={2.5} />
                  <Line x1={10} y1={CY} x2={cx - R_PX - 6} y2={CY} stroke={C_D} strokeWidth={1.5} strokeDasharray="5 4" />
                  <SvgText x={12} y={CY - 5} fill={C_D} fontSize={10.5} fontWeight="900">centro: 10 m</SvgText>
                  <Circle cx={cx} cy={CY} r={6} fill="#94a3b8" />
                </Svg>
                <Animated.View pointerEvents="none" style={[styles.cabina, cabina]}>
                  <LinearGradient colors={[T_OLA.claro, T_OLA.base]} style={[styles.cabinaCaja, { borderBottomColor: T_OLA.canto }]} />
                </Animated.View>
              </>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {ancho > 0 && (
        <Svg width={ancho} height={plG.alto}>
          <Ejes pl={plG} ancho={ancho} xs={enteros(0, 8, 2)} ys={[0, 5, 10, 15, 20].map((v) => ({ v, t: fmt(v) }))} />
          {logrado && (
            <>
              {[18, 10, 2].map((y) => (
                <Line key={y} x1={sx(plG, 0)} y1={sy(plG, y)} x2={sx(plG, 8.3)} y2={sy(plG, y)} stroke={y === 10 ? C_D : C_A} strokeWidth={1.4} strokeDasharray="5 4" />
              ))}
              <SvgText x={sx(plG, 8.2)} y={sy(plG, 18) - 4} fill={C_A} fontSize={10.5} fontWeight="900" textAnchor="end">máx 18</SvgText>
              <SvgText x={sx(plG, 3)} y={sy(plG, 10) - 5} fill={C_D} fontSize={10.5} fontWeight="900" textAnchor="middle">línea media 10</SvgText>
              <SvgText x={sx(plG, 8.2)} y={sy(plG, 2) + 13} fill={C_A} fontSize={10.5} fontWeight="900" textAnchor="end">mín 2</SvgText>
              <Line x1={sx(plG, 0)} y1={sy(plG, 19.3)} x2={sx(plG, 4)} y2={sy(plG, 19.3)} stroke={C_B} strokeWidth={2.5} />
              <SvgText x={sx(plG, 2)} y={sy(plG, 19.3) - 4} fill={C_B} fontSize={10.5} fontWeight="900" textAnchor="middle">1 vuelta = 4 min</SvgText>
            </>
          )}
          <Path d={traza} stroke={C_OLA} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={sx(plG, minuto)} cy={sy(plG, hActual)} r={5.5} fill={C_OLA} stroke="#fff" strokeWidth={1.5} />
        </Svg>
      )}
      <Text style={styles.ejeNota}>Abajo: altura de la cabina (m) según el minuto</Text>
      {!logrado && <BotonMarca texto="Girar ⅛ de vuelta" icono="refresh" onPress={avanzar} />}
      <Text style={[styles.estado, logrado && { color: '#86efac' }]}>
        {logrado
          ? 'La segunda vuelta dibujó la misma ola que la primera: se repite cada 4 minutos. Sube 8 m sobre el centro (18 m) y baja 8 m bajo él (2 m).'
          : 'Arrastra la cabina alrededor de la rueda, hacia arriba. Da 2 vueltas y mira lo que dibuja su altura.'}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso 1: los cajones seno y coseno ──────────────────────────────────────────────────

type TipoOla = 'seno' | 'coseno';
const OLAS: { f: (x: number) => number; d: number; amp: number; formula: string; tipo: TipoOla; pista: string; nota: string }[] = [
  {
    f: Math.sin, d: 0, amp: 1, formula: 'sin(x)', tipo: 'seno',
    pista: 'En x = 0 la ola está en su línea media (la punteada), no en la cresta. El coseno parte arriba de todo.',
    nota: 'sin(x): parte en la línea media y sube.',
  },
  {
    f: Math.cos, d: 0, amp: 1, formula: 'cos(x)', tipo: 'coseno',
    pista: 'En x = 0 la ola está en su punto más alto, no en la línea media. Partir en la cresta es lo del coseno.',
    nota: 'cos(x): parte en la cresta y baja.',
  },
  {
    f: (x) => Math.sin(x) + 2, d: 2, amp: 1, formula: 'sin(x) + 2', tipo: 'seno',
    pista: 'En x = 0 vale 2, pero 2 es su línea media (la punteada), no su cresta. Desde ahí sube.',
    nota: 'sin(x) + 2: parte en SU línea media, y = 2.',
  },
  {
    f: (x) => 2 * Math.cos(x) + 1, d: 1, amp: 2, formula: '2 · cos(x) + 1', tipo: 'coseno',
    pista: 'No vale 0 en x = 0, pero está en su punto más alto. El punto de partida se compara con la línea media, no con el eje x.',
    nota: '2 · cos(x) + 1: en x = 0 está en su cresta, aunque valga 3.',
  },
  {
    f: (x) => -Math.cos(x), d: 0, amp: 1, formula: '−cos(x)', tipo: 'coseno',
    pista: 'En x = 0 está en el valle, no en la línea media. Un coseno con a negativa parte abajo de todo.',
    nota: '−cos(x): coseno dado vuelta, parte en el valle.',
  },
  {
    f: (x) => -Math.sin(x), d: 0, amp: 1, formula: '−sin(x)', tipo: 'seno',
    pista: 'En x = 0 está justo en su línea media (aunque baje). Partir en la cresta o en el valle es lo del coseno.',
    nota: '−sin(x): seno dado vuelta, parte en el centro y baja.',
  },
];

const MX0 = -0.75;
const MX1 = 2 * PI + 0.2;
/** Cada tarjeta usa su propia escala vertical: la ola llena el recuadro y el eje x aparece solo si cabe. */
function MiniOla({ f, d, amp, alto = 136 }: { f: (x: number) => number; d: number; amp: number; alto?: number }) {
  const px = (x: number) => ((x - MX0) / (MX1 - MX0)) * 300;
  const py = (y: number) => alto / 2 - ((y - d) * (alto / 2 - 12)) / (amp + 0.45);
  const ejeX = py(0);
  let camino = '';
  for (let i = 0; i <= 160; i++) {
    const x = MX0 + ((MX1 - MX0) * i) / 160;
    camino += `${i === 0 ? 'M' : 'L'}${px(x).toFixed(1)} ${py(f(x)).toFixed(1)} `;
  }
  return (
    <Svg width="100%" height={alto} viewBox={`0 0 300 ${alto}`}>
      <Rect x={0} y={0} width={300} height={alto} rx={12} fill={LIENZO} />
      {ejeX > 2 && ejeX < alto - 2 && <Line x1={0} y1={ejeX} x2={300} y2={ejeX} stroke="#475569" strokeWidth={1.2} />}
      <Line x1={px(0)} y1={4} x2={px(0)} y2={alto - 4} stroke="#94a3b8" strokeWidth={1.8} />
      <SvgText x={px(0) + 5} y={alto - 8} fill="#94a3b8" fontSize={11} fontWeight="900">x = 0</SvgText>
      <Line x1={0} y1={py(d)} x2={300} y2={py(d)} stroke={C_D} strokeWidth={1.6} strokeDasharray="6 5" />
      <Path d={camino} stroke={C_OLA} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <Circle cx={px(0)} cy={py(f(0))} r={9} fill="none" stroke="#fff" strokeWidth={2} />
    </Svg>
  );
}

export function EscenaTrigCajones({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [idx, setIdx] = useState(acertado ? OLAS.length : 0);
  const [nota, setNota] = useState('');
  const terminado = useRef(acertado);
  const logrado = idx >= OLAS.length;
  const actual = OLAS[idx];

  const enviar = (tipo: TipoOla) => {
    const ola = OLAS[idx];
    if (!ola || terminado.current) return;
    if (ola.tipo !== tipo) {
      onError(ola.pista);
      return;
    }
    setNota(ola.nota);
    const sig = idx + 1;
    setIdx(sig);
    if (sig === OLAS.length) {
      terminado.current = true;
      onCompletado();
    }
  };

  const ordenadas = OLAS.slice(0, idx);
  const cajon = (tipo: TipoOla, titulo: string, color: string) => (
    <View style={[styles.cajon, { borderColor: `${color}66` }]}>
      <Text style={[styles.cajonTitulo, { color }]}>{titulo}</Text>
      {ordenadas
        .filter((o) => o.tipo === tipo)
        .map((o) => (
          <Animated.Text key={o.formula} entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.cajonItem}>{o.formula}</Animated.Text>
        ))}
    </View>
  );

  return (
    <Tarjeta logrado={logrado}>
      {actual ? (
        <>
          <Text style={styles.progreso}>Ola {idx + 1} de {OLAS.length}</Text>
          <Animated.View key={idx} entering={ZoomIn.duration(240).reduceMotion(RM)} style={styles.olaCarta}
            accessible accessibilityLabel={`Ola ${idx + 1}. Mira dónde está en x igual 0 respecto de su línea media.`}>
            <MiniOla f={actual.f} d={actual.d} amp={actual.amp} />
          </Animated.View>
          <Text style={styles.nota}>La punteada rosa es su <Text style={{ color: C_D, fontWeight: '900' }}>línea media</Text>. ¿Dónde parte la ola en x = 0?</Text>
          {nota !== '' && <Text style={styles.notaOk}>Ola anterior: {nota}</Text>}
          <View style={styles.filaBotones}>
            <Pressable onPress={() => enviar('seno')} accessibilityRole="button" accessibilityLabel="Al cajón seno"
              style={({ pressed }) => [styles.flex1, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
              <Pieza tono={T_OLA}><Text style={styles.piezaTxt}>Seno</Text></Pieza>
            </Pressable>
            <Pressable onPress={() => enviar('coseno')} accessibilityRole="button" accessibilityLabel="Al cajón coseno"
              style={({ pressed }) => [styles.flex1, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
              <Pieza tono={T_B}><Text style={styles.piezaTxt}>Coseno</Text></Pieza>
            </Pressable>
          </View>
        </>
      ) : (
        <Resultado texto="Misma ola, distinto punto de partida: el seno parte en su línea media; el coseno, en la cresta (o en el valle si a es negativa)." />
      )}
      <View style={styles.filaCajones}>
        {cajon('seno', 'Seno', C_OLA)}
        {cajon('coseno', 'Coseno', C_B)}
      </View>
    </Tarjeta>
  );
}

// ─── Paso 2: moldear la ola con el dedo ─────────────────────────────────────────────────

type Manija = 'a' | 'b' | 'd';
const RONDAS_MOLDE: { a: number; b: number; d: number; manijas: Manija[]; instruccion: string; resultado: string }[] = [
  {
    a: 3, b: 1, d: 0, manijas: ['a'],
    instruccion: 'Arrastra la manija violeta (la cresta) hacia arriba o abajo hasta calzar la silueta.',
    resultado: 'a = 3: la ola sube 3 y baja 3 desde su línea media. Máximo 3, mínimo −3.',
  },
  {
    a: 1, b: 2, d: 0, manijas: ['b'],
    instruccion: 'Arrastra la manija ámbar (el fin del ciclo) hacia los lados hasta que tu ola calce.',
    resultado: 'b = 2: el ciclo dura 2π ÷ 2 = π. Con más b, la ola se repite más rápido.',
  },
  {
    a: 2, b: 3, d: -1, manijas: ['a', 'b', 'd'],
    instruccion: 'Ahora las tres: la rosa (al borde izquierdo) mueve la línea media.',
    resultado: '2 · sin(3x) − 1: amplitud 2, ciclo 2π/3 y línea media y = −1. Oscila entre −3 y 1.',
  },
];
const T_TXT: Record<number, string> = { 1: '2π', 2: 'π', 3: '2π/3', 4: 'π/2' };

function FormulaOla({ a, b, d, fn = 'sin' }: { a: number; b: number; d: number; fn?: string }) {
  return (
    <Text style={styles.grande}>
      f(x) = {a !== 1 && <Text style={{ color: C_A }}>{fmt(a)} · </Text>}{fn}(
      {b !== 1 && <Text style={{ color: C_B }}>{b}</Text>}x)
      {d !== 0 && <Text style={{ color: C_D }}>{d > 0 ? ` + ${d}` : ` − ${-d}`}</Text>}
    </Text>
  );
}

export function EscenaTrigMoldear({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_MOLDE.length - 1;
  const fin = RONDAS_MOLDE[ultima];
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [a, setA] = useState(acertado ? fin.a : 1);
  const [b, setB] = useState(acertado ? fin.b : 1);
  const [d, setD] = useState(acertado ? fin.d : 0);
  const [bien, setBien] = useState(acertado);
  const terminado = useRef(acertado);
  const aSV = useSharedValue(acertado ? fin.a : 1);
  const bSV = useSharedValue(acertado ? fin.b : 1);
  const dSV = useSharedValue(acertado ? fin.d : 0);
  const modo = useSharedValue(0);
  const inicioY = useSharedValue(0);
  const inicioV = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const r = RONDAS_MOLDE[ronda] ?? RONDAS_MOLDE[0];
  const pl = crearPlano(ancho, 0, 2 * PI + 0.25, -4, 4, 236);
  const usaA = !bien && r.manijas.includes('a');
  const usaB = !bien && r.manijas.includes('b');
  const usaD = !bien && r.manijas.includes('d');
  const { ux, uy, ox, oy } = pl;

  const poner = (m: number, v: number) => {
    if (m === 1) setA(v);
    else if (m === 2) setB(v);
    else setD(v);
  };

  const pan = Gesture.Pan()
    .enabled(usaA || usaB || usaD)
    .onBegin((e) => {
      const av = aSV.get();
      const bv = bSV.get();
      const dv = dSV.get();
      let mejor = 0;
      let dist = 52;
      const dA = Math.hypot(ox + (PI / (2 * bv)) * ux - e.x, oy - (dv + av) * uy - e.y);
      const dB = Math.hypot(ox + ((2 * PI) / bv) * ux - e.x, oy - dv * uy - e.y);
      const dD = Math.hypot(ox - e.x, oy - dv * uy - e.y);
      if (usaA && dA < dist) {
        mejor = 1;
        dist = dA;
      }
      if (usaB && dB < dist) {
        mejor = 2;
        dist = dB;
      }
      if (usaD && dD < dist) mejor = 3;
      modo.set(mejor);
      inicioY.set(e.y);
      inicioV.set(mejor === 1 ? av : dv);
      if (mejor) scheduleOnRN(bloquearScroll, true);
    })
    .onUpdate((e) => {
      const m = modo.get();
      if (m === 0) return;
      if (m === 2) {
        const xr = Math.max(0.3, (e.x - ox) / ux);
        const nb = Math.max(1, Math.min(4, Math.round((2 * PI) / xr)));
        if (nb !== bSV.get()) {
          bSV.set(nb);
          scheduleOnRN(poner, 2, nb);
        }
        return;
      }
      const delta = Math.round((inicioY.get() - e.y) / uy);
      if (m === 1) {
        const na = Math.max(1, Math.min(3, inicioV.get() + delta));
        if (na !== aSV.get()) {
          aSV.set(na);
          scheduleOnRN(poner, 1, na);
        }
      } else {
        const nd = Math.max(-2, Math.min(2, inicioV.get() + delta));
        if (nd !== dSV.get()) {
          dSV.set(nd);
          scheduleOnRN(poner, 3, nd);
        }
      }
    })
    .onFinalize(() => {
      modo.set(0);
      scheduleOnRN(bloquearScroll, false);
    });

  const ajustarA = (v: number) => {
    const n = clamp(v, 1, 3);
    aSV.set(n);
    setA(n);
  };
  const ajustarB = (v: number) => {
    const n = clamp(v, 1, 4);
    bSV.set(n);
    setB(n);
  };
  const ajustarD = (v: number) => {
    const n = clamp(v, -2, 2);
    dSV.set(n);
    setD(n);
  };

  const comprobar = () => {
    const rr = RONDAS_MOLDE[ronda];
    if (!rr || bien) return;
    if (a !== rr.a) {
      onError(a > rr.a
        ? `Tu ola sube ${a} sobre su línea media y la silueta solo ${rr.a}: baja la cresta (manija violeta).`
        : `La silueta sube ${rr.a} sobre su línea media y tu ola solo ${a}: sube la cresta (manija violeta).`);
      return;
    }
    if (b !== rr.b) {
      onError(b < rr.b
        ? `Tu ola es más lenta: su ciclo dura ${T_TXT[b]} y el de la silueta es más corto. Un ciclo más corto pide una b más grande (T = 2π ÷ b).`
        : `Tu ola es demasiado rápida: su ciclo dura ${T_TXT[b]} y el de la silueta es más largo. Achica b.`);
      return;
    }
    if (d !== rr.d) {
      onError(`La silueta oscila alrededor de otra altura. Busca el centro entre su cresta y su valle, y lleva ahí la línea media (manija rosa).`);
      return;
    }
    setBien(true);
    if (ronda === ultima && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };

  const siguiente = () => {
    if (!RONDAS_MOLDE[ronda + 1]) return;
    setRonda(ronda + 1);
    ajustarA(1);
    ajustarB(1);
    ajustarD(0);
    setBien(false);
  };

  const fOla = (x: number) => a * Math.sin(b * x) + d;
  const fMeta = (x: number) => r.a * Math.sin(r.b * x) + r.d;
  const crestaX = PI / (2 * b);
  const finX = (2 * PI) / b;

  return (
    <Tarjeta logrado={bien && ronda === ultima}>
      <Text style={styles.progreso}>Ola {ronda + 1} de {RONDAS_MOLDE.length}</Text>
      <FormulaOla a={a} b={b} d={d} />
      <Text style={styles.reglaProbada}>
        Ciclo: T = 2π ÷ <Text style={{ color: C_B }}>{b}</Text> = <Text style={{ color: C_B }}>{T_TXT[b]}</Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View onLayout={onLayout} style={{ height: 236 }} accessible
            accessibilityLabel="Plano: arrastra las manijas de la ola para que calce con la silueta gris">
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Ejes pl={pl} ancho={ancho} xs={MARCAS_PI} ys={enteros(-4, 4, 2)} />
                <Path d={trazo(pl, fMeta, 0, pl.xmax)} stroke="#e2e8f0" strokeOpacity={0.28} strokeWidth={10} fill="none" strokeLinecap="round" />
                <Line x1={sx(pl, 0)} y1={sy(pl, d)} x2={sx(pl, pl.xmax)} y2={sy(pl, d)} stroke={C_D} strokeWidth={1.6} strokeDasharray="6 5" />
                <Path d={trazo(pl, fOla, 0, pl.xmax)} stroke={bien ? C_OK : C_OLA} strokeWidth={3.4} fill="none" strokeLinecap="round" />
                {usaA && (
                  <>
                    <Line x1={sx(pl, crestaX)} y1={sy(pl, d)} x2={sx(pl, crestaX)} y2={sy(pl, d + a)} stroke={C_A} strokeWidth={2} />
                    <Circle cx={sx(pl, crestaX)} cy={sy(pl, d + a)} r={12} fill={C_A} stroke="#fff" strokeWidth={2} />
                    <SvgText x={sx(pl, crestaX)} y={sy(pl, d + a) + 4.5} fill="#fff" fontSize={13} fontWeight="900" textAnchor="middle">a</SvgText>
                  </>
                )}
                {usaB && (
                  <>
                    <Circle cx={sx(pl, finX)} cy={sy(pl, d)} r={12} fill={C_B} stroke="#fff" strokeWidth={2} />
                    <SvgText x={sx(pl, finX)} y={sy(pl, d) + 4.5} fill="#1c1917" fontSize={13} fontWeight="900" textAnchor="middle">b</SvgText>
                    <Rect x={sx(pl, finX) - 26} y={sy(pl, d) + 16} width={52} height={17} rx={6} fill={LIENZO} stroke={C_B} strokeWidth={1} />
                    <SvgText x={sx(pl, finX)} y={sy(pl, d) + 28.5} fill={C_B} fontSize={11.5} fontWeight="900" textAnchor="middle">{`T = ${T_TXT[b]}`}</SvgText>
                  </>
                )}
                {usaD && (
                  <>
                    <Circle cx={sx(pl, 0)} cy={sy(pl, d)} r={12} fill={C_D} stroke="#fff" strokeWidth={2} />
                    <SvgText x={sx(pl, 0)} y={sy(pl, d) + 4.5} fill="#fff" fontSize={13} fontWeight="900" textAnchor="middle">d</SvgText>
                  </>
                )}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {bien ? (
        <>
          <Resultado texto={r.resultado} />
          {ronda < ultima && <BotonMarca texto="Siguiente ola" icono="arrow-forward" onPress={siguiente} />}
        </>
      ) : (
        <>
          <Text style={styles.nota}>{r.instruccion}</Text>
          {r.manijas.includes('a') && (
            <Stepper etiqueta="Amplitud a" valor={fmt(a)} color={C_A} onMenos={() => ajustarA(a - 1)} onMas={() => ajustarA(a + 1)}
              menosDeshabilitado={a <= 1} masDeshabilitado={a >= 3} accesibleMenos="Bajar la cresta" accesibleMas="Subir la cresta" />
          )}
          {r.manijas.includes('b') && (
            <Stepper etiqueta="b (rapidez)" valor={String(b)} color={C_B} onMenos={() => ajustarB(b - 1)} onMas={() => ajustarB(b + 1)}
              menosDeshabilitado={b <= 1} masDeshabilitado={b >= 4} accesibleMenos="Bajar b, ciclo más largo" accesibleMas="Subir b, ciclo más corto" />
          )}
          {r.manijas.includes('d') && (
            <Stepper etiqueta="Línea media d" valor={fmt(d)} color={C_D} onMenos={() => ajustarD(d - 1)} onMas={() => ajustarD(d + 1)}
              menosDeshabilitado={d <= -2} masDeshabilitado={d >= 2} accesibleMenos="Bajar la línea media" accesibleMas="Subir la línea media" />
          )}
          <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: la regla de mareas ─────────────────────────────────────────────────────────

const marea = (t: number) => 2 * Math.sin((PI * t) / 6) + 3;
const OPCIONES_AMPLITUD = [
  { txt: '4', pista: '4 es la distancia de cresta a valle (5 − 1). La amplitud se mide desde el centro: es la mitad.' },
  { txt: '3', pista: '3 es la línea media, (5 + 1) ÷ 2. La amplitud es (5 − 1) ÷ 2.' },
  { txt: '2', pista: '' },
];

export function EscenaTrigMareas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [fase, setFase] = useState<'lineas' | 'amplitud' | 'regla' | 'listo'>(acertado ? 'listo' : 'lineas');
  const [alta, setAlta] = useState(acertado ? 5 : 7);
  const [baja, setBaja] = useState(acertado ? 1 : 3);
  const [fin, setFin] = useState(acertado ? 15 : 5);
  const [elegida, setElegida] = useState<number | null>(null);
  const terminado = useRef(acertado);
  const altaSV = useSharedValue(acertado ? 5 : 7);
  const bajaSV = useSharedValue(acertado ? 1 : 3);
  const finSV = useSharedValue(acertado ? 15 : 5);
  const modo = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const pl = crearPlano(ancho, 0, 24, 0, 8, 220);
  const { ux, uy, ox, oy } = pl;
  const enLineas = fase === 'lineas';
  const enRegla = fase === 'regla';

  const poner = (m: number, v: number) => {
    if (m === 1) setAlta(v);
    else if (m === 2) setBaja(v);
    else setFin(v);
  };

  const pan = Gesture.Pan()
    .enabled(enLineas || enRegla)
    .onBegin((e) => {
      if (enRegla) {
        modo.set(3);
      } else {
        const dA = Math.abs(oy - altaSV.get() * uy - e.y);
        const dB = Math.abs(oy - bajaSV.get() * uy - e.y);
        modo.set(Math.min(dA, dB) > 36 ? 0 : dA <= dB ? 1 : 2);
      }
      scheduleOnRN(bloquearScroll, true);
    })
    .onUpdate((e) => {
      const m = modo.get();
      if (m === 3) {
        const v = Math.max(4, Math.min(24, Math.round((e.x - ox) / ux)));
        if (v !== finSV.get()) {
          finSV.set(v);
          scheduleOnRN(poner, 3, v);
        }
        return;
      }
      if (m === 0) return;
      const v = Math.max(0, Math.min(8, Math.round((oy - e.y) / uy)));
      const sv = m === 1 ? altaSV : bajaSV;
      if (v !== sv.get()) {
        sv.set(v);
        scheduleOnRN(poner, m, v);
      }
    })
    .onFinalize(() => {
      modo.set(0);
      scheduleOnRN(bloquearScroll, false);
    });

  const ajustar = (m: number, v: number) => {
    if (m === 3) {
      const n = clamp(v, 4, 24);
      finSV.set(n);
      setFin(n);
      return;
    }
    const n = clamp(v, 0, 8);
    (m === 1 ? altaSV : bajaSV).set(n);
    poner(m, n);
  };

  const comprobar = () => {
    if (enLineas) {
      if (alta !== 5) {
        onError(alta > 5
          ? 'Tu línea de marea alta quedó por encima del agua: bájala hasta que toque las crestas.'
          : 'La ola sobrepasa tu línea de marea alta: súbela hasta que toque las crestas.');
        return;
      }
      if (baja !== 1) {
        onError(baja > 1
          ? 'La ola baja más que tu línea de marea baja: bájala hasta que toque los valles.'
          : 'Tu línea de marea baja quedó por debajo del agua: súbela hasta que toque los valles.');
        return;
      }
      setFase('amplitud');
      return;
    }
    if (enRegla) {
      if (fin === 15) {
        if (!terminado.current) {
          terminado.current = true;
          onCompletado();
        }
        setFase('listo');
        return;
      }
      if (fin === 9 || fin === 21) {
        onError('Ahí la ola está en un valle, no igual que al partir. De cresta a valle es medio ciclo: sigue hasta la cresta siguiente.');
      } else {
        onError('Un ciclo termina cuando la ola vuelve a estar exactamente igual que al partir: en la cresta siguiente.');
      }
    }
  };

  const elegirAmplitud = (i: number) => {
    const op = OPCIONES_AMPLITUD[i];
    if (!op || fase !== 'amplitud') return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    setFase('regla');
  };

  const verMedia = fase === 'regla' || fase === 'listo';
  const listo = fase === 'listo';

  return (
    <Tarjeta logrado={listo}>
      <Text style={styles.nota}>Nivel del mar en un puerto (metros) durante un día</Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View onLayout={onLayout} style={{ height: 220 }} accessible
            accessibilityLabel={enRegla ? 'Gráfico de la marea: arrastra hacia los lados el fin de la regla' : 'Gráfico de la marea: arrastra las líneas de marea alta y baja'}>
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Ejes pl={pl} ancho={ancho} xs={[3, 6, 9, 12, 15, 18, 21, 24].map((v) => ({ v, t: v % 6 === 0 ? `${v} h` : '' }))} ys={enteros(0, 8, 1)} />
                <Path d={trazo(pl, marea, 0, 24)} stroke={listo ? C_OK : C_OLA} strokeWidth={3.4} fill="none" strokeLinecap="round" />
                {(enLineas || fase === 'amplitud' || verMedia) && (
                  <>
                    <Line x1={sx(pl, 0)} y1={sy(pl, alta)} x2={sx(pl, 24)} y2={sy(pl, alta)} stroke={C_A} strokeWidth={enLineas ? 3 : 1.6} strokeDasharray={enLineas ? undefined : '6 5'} />
                    <SvgText x={sx(pl, 23.8)} y={sy(pl, alta) - 5} fill={C_A} fontSize={11} fontWeight="900" textAnchor="end">{`alta: ${alta}`}</SvgText>
                    <Line x1={sx(pl, 0)} y1={sy(pl, baja)} x2={sx(pl, 24)} y2={sy(pl, baja)} stroke={C_A} strokeWidth={enLineas ? 3 : 1.6} strokeDasharray={enLineas ? undefined : '6 5'} />
                    <SvgText x={sx(pl, 23.8)} y={sy(pl, baja) + 14} fill={C_A} fontSize={11} fontWeight="900" textAnchor="end">{`baja: ${baja}`}</SvgText>
                  </>
                )}
                {verMedia && (
                  <>
                    <Line x1={sx(pl, 0)} y1={sy(pl, 3)} x2={sx(pl, 24)} y2={sy(pl, 3)} stroke={C_D} strokeWidth={1.6} strokeDasharray="6 5" />
                    <SvgText x={sx(pl, 0.4)} y={sy(pl, 3) - 5} fill={C_D} fontSize={11} fontWeight="900">media 3</SvgText>
                    <Circle cx={sx(pl, 3)} cy={sy(pl, 5)} r={8} fill="none" stroke="#fff" strokeWidth={2} />
                    <Line x1={sx(pl, 3)} y1={sy(pl, 7.3)} x2={sx(pl, fin)} y2={sy(pl, 7.3)} stroke={C_B} strokeWidth={3} />
                    <Line x1={sx(pl, 3)} y1={sy(pl, 7.3)} x2={sx(pl, 3)} y2={sy(pl, 5)} stroke={C_B} strokeWidth={1.3} strokeDasharray="3 3" />
                    <Line x1={sx(pl, fin)} y1={sy(pl, 7.3)} x2={sx(pl, fin)} y2={sy(pl, marea(fin))} stroke={C_B} strokeWidth={1.3} strokeDasharray="3 3" />
                    <Circle cx={sx(pl, fin)} cy={sy(pl, 7.3)} r={enRegla ? 11 : 6} fill={C_B} stroke="#fff" strokeWidth={2} />
                    <SvgText x={sx(pl, (3 + fin) / 2)} y={sy(pl, 7.3) - 7} fill={C_B} fontSize={11.5} fontWeight="900" textAnchor="middle">{`${fin - 3} h`}</SvgText>
                  </>
                )}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {enLineas && (
        <>
          <Text style={styles.nota}>Arrastra las líneas violetas: una a la marea más alta y otra a la más baja.</Text>
          <Stepper etiqueta="Marea alta" valor={`${alta} m`} color={C_A} onMenos={() => ajustar(1, alta - 1)} onMas={() => ajustar(1, alta + 1)}
            accesibleMenos="Bajar la línea de marea alta" accesibleMas="Subir la línea de marea alta" />
          <Stepper etiqueta="Marea baja" valor={`${baja} m`} color={C_A} onMenos={() => ajustar(2, baja - 1)} onMas={() => ajustar(2, baja + 1)}
            accesibleMenos="Bajar la línea de marea baja" accesibleMas="Subir la línea de marea baja" />
          <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} />
        </>
      )}
      {fase === 'amplitud' && (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.pregunta}>
          <Text style={styles.estado}>Cresta 5 y valle 1. ¿Cuál es la amplitud?</Text>
          <View style={styles.filaBotones}>
            {OPCIONES_AMPLITUD.map((o, i) => (
              <Pressable key={o.txt} onPress={() => elegirAmplitud(i)} accessibilityRole="button" accessibilityLabel={`Amplitud ${o.txt}`}
                style={({ pressed }) => [styles.flex1, styles.opcion, elegida === i && styles.opcionMal, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Text style={styles.opcionTxt}>{o.txt}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      )}
      {verMedia && (
        <View>
          <Text style={styles.reglaProbada}>Amplitud = (5 − 1) ÷ 2 = <Text style={{ color: C_A }}>2</Text></Text>
          <Text style={styles.reglaProbada}>Línea media = (5 + 1) ÷ 2 = <Text style={{ color: C_D }}>3</Text></Text>
        </View>
      )}
      {enRegla && (
        <>
          <Text style={styles.nota}>Ahora mide el ciclo: la regla parte en la cresta marcada. Arrastra su punta ámbar hasta donde la ola vuelve a estar igual.</Text>
          <Stepper etiqueta="Fin de la regla" valor={`${fin} h`} color={C_B} onMenos={() => ajustar(3, fin - 1)} onMas={() => ajustar(3, fin + 1)}
            menosDeshabilitado={fin <= 4} masDeshabilitado={fin >= 24} accesibleMenos="Acortar la regla" accesibleMas="Alargar la regla" />
          <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} />
        </>
      )}
      {listo && <Resultado texto="De cresta a cresta hay 12 h: la marea se repite cada 12 horas (T = 12). Entonces b = 2π ÷ 12 = π/6." />}
    </Tarjeta>
  );
}

// ─── Paso 4: armar la ecuación ──────────────────────────────────────────────────────────

type Hueco = 'a' | 'fn' | 'b' | 'd';
const HUECOS: Hueco[] = ['a', 'fn', 'b', 'd'];
const FICHAS: { id: string; txt: string; fn: boolean }[] = [
  { id: 'n6', txt: '6', fn: false },
  { id: 'n2a', txt: '2', fn: false },
  { id: 'cos', txt: 'cos', fn: true },
  { id: 'n1', txt: '1', fn: false },
  { id: 'n3', txt: '3', fn: false },
  { id: 'sin', txt: 'sin', fn: true },
  { id: 'n4', txt: '4', fn: false },
  { id: 'n2b', txt: '2', fn: false },
];
const META_ARMAR: Record<Hueco, string> = { a: '3', fn: 'sin', b: '2', d: '2' };
const olaMeta = (x: number) => 3 * Math.sin(2 * x) + 2;
const txtFicha = (id: string | null) => FICHAS.find((f) => f.id === id)?.txt ?? '';

function pistaArmar(h: Hueco, v: string): string {
  if (h === 'a') {
    return v === '6'
      ? '6 es la distancia de cresta a valle (5 − (−1)). La amplitud es la mitad: se mide desde la línea media.'
      : 'La amplitud es (cresta − valle) ÷ 2.';
  }
  if (h === 'fn') return 'En x = 0 la ola está en su línea media y va subiendo: eso es seno. El coseno partiría en la cresta.';
  if (h === 'b') {
    return v === '1'
      ? 'Con b = 1 el ciclo duraría 2π, pero esta ola se repite antes. Mide el ciclo y usa b = 2π ÷ T.'
      : 'Mide el ciclo: la ola vuelve a cruzar su línea media subiendo en x = π. Entonces b = 2π ÷ π.';
  }
  return v === '4'
    ? '4 es cresta + valle: 5 + (−1). Falta dividir por 2: la línea media es el promedio, (cresta + valle) ÷ 2.'
    : 'La línea media es el promedio entre la cresta y el valle: (cresta + valle) ÷ 2.';
}

export function EscenaTrigArmar({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [puestos, setPuestos] = useState<Record<Hueco, string | null>>(
    acertado ? { a: 'n3', fn: 'sin', b: 'n2a', d: 'n2b' } : { a: null, fn: null, b: null, d: null },
  );
  const [sel, setSel] = useState<Hueco>('a');
  const [aviso, setAviso] = useState('');
  const [bien, setBien] = useState(acertado);
  const terminado = useRef(acertado);

  const pl = crearPlano(ancho, 0, 2 * PI + 0.25, -2, 6, 214);
  const usados = Object.values(puestos);
  const completos = HUECOS.every((h) => puestos[h] !== null);

  const tocarFicha = (id: string) => {
    const ficha = FICHAS.find((f) => f.id === id);
    if (!ficha || bien) return;
    const esFn = sel === 'fn';
    if (ficha.fn !== esFn) {
      setAviso(esFn ? 'Ese espacio es para sin o cos.' : 'Ese espacio es para un número.');
      return;
    }
    setAviso('');
    const nuevos = { ...puestos, [sel]: id };
    setPuestos(nuevos);
    const siguienteVacio = HUECOS.find((h) => nuevos[h] === null);
    if (siguienteVacio) setSel(siguienteVacio);
  };
  const tocarHueco = (h: Hueco) => {
    if (bien) return;
    setAviso('');
    if (puestos[h] !== null) setPuestos({ ...puestos, [h]: null });
    setSel(h);
  };

  const comprobar = () => {
    if (bien) return;
    for (const h of HUECOS) {
      const v = txtFicha(puestos[h]);
      if (v !== META_ARMAR[h]) {
        onError(pistaArmar(h, v));
        return;
      }
    }
    setBien(true);
    if (!terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };

  const aU = Number(txtFicha(puestos.a));
  const bU = Number(txtFicha(puestos.b));
  const dU = Number(txtFicha(puestos.d));
  const fnU = txtFicha(puestos.fn) === 'cos' ? Math.cos : Math.sin;
  const olaPropia = (x: number) => aU * fnU(bU * x) + dU;

  const hueco = (h: Hueco, color: string) => {
    const v = puestos[h];
    const activo = sel === h && !bien;
    return (
      <Pressable onPress={() => tocarHueco(h)} accessibilityRole="button" accessibilityLabel={v ? `Quitar ${txtFicha(v)}` : `Espacio ${h}`}
        style={[styles.hueco, { borderColor: activo ? '#fff' : `${color}88` }, v !== null && { backgroundColor: `${color}26` }]}>
        <Text style={[styles.huecoTxt, { color: v ? '#fff' : `${color}aa` }]}>{v ? txtFicha(v) : '?'}</Text>
      </Pressable>
    );
  };

  return (
    <Tarjeta logrado={bien}>
      <View onLayout={onLayout} style={{ height: 214 }} accessible
        accessibilityLabel="Gráfico de una ola con cresta en 5 y valle en menos 1">
        {ancho > 0 && (
          <Svg width={ancho} height={pl.alto}>
            <Ejes pl={pl} ancho={ancho} xs={MARCAS_PI} ys={enteros(-2, 6, 1)} />
            <Line x1={sx(pl, 0)} y1={sy(pl, 5)} x2={sx(pl, pl.xmax)} y2={sy(pl, 5)} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="4 4" />
            <Line x1={sx(pl, 0)} y1={sy(pl, -1)} x2={sx(pl, pl.xmax)} y2={sy(pl, -1)} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="4 4" />
            <Path d={trazo(pl, olaMeta, 0, pl.xmax)} stroke={bien ? C_OK : C_OLA} strokeWidth={3.4} fill="none" strokeLinecap="round" />
            {completos && !bien && (
              <Path d={trazo(pl, olaPropia, 0, pl.xmax)} stroke={C_A} strokeWidth={2.4} strokeDasharray="7 5" fill="none" />
            )}
            <SvgText x={sx(pl, pl.xmax) - 2} y={sy(pl, 5) - 5} fill="#cbd5e1" fontSize={11} fontWeight="900" textAnchor="end">cresta 5</SvgText>
            <SvgText x={sx(pl, pl.xmax) - 2} y={sy(pl, -1) + 14} fill="#cbd5e1" fontSize={11} fontWeight="900" textAnchor="end">valle −1</SvgText>
          </Svg>
        )}
      </View>
      {completos && !bien && <Text style={styles.ejeNota}>La punteada violeta es la ola de tu ecuación.</Text>}
      <View style={styles.ecuacion}>
        <Text style={styles.ecuacionTxt}>f(x) =</Text>
        {hueco('a', C_A)}
        <Text style={styles.ecuacionTxt}>·</Text>
        {hueco('fn', C_OLA)}
        <Text style={styles.ecuacionTxt}>(</Text>
        {hueco('b', C_B)}
        <Text style={styles.ecuacionTxt}>x) +</Text>
        {hueco('d', C_D)}
      </View>
      {bien ? (
        <Resultado texto="f(x) = 3 · sin(2x) + 2: amplitud (5 − (−1)) ÷ 2 = 3, ciclo π → b = 2, línea media (5 + (−1)) ÷ 2 = 2, y parte en el centro subiendo: seno." />
      ) : (
        <>
          <Text style={styles.nota}>Toca un espacio y luego la ficha que va ahí. Toca una ficha puesta para sacarla.</Text>
          {aviso !== '' && <Text style={styles.aviso}>{aviso}</Text>}
          <View style={styles.banco}>
            {FICHAS.map((f) => {
              const usada = usados.includes(f.id);
              return (
                <Pressable key={f.id} onPress={() => tocarFicha(f.id)} disabled={usada} accessibilityRole="button" accessibilityLabel={`Ficha ${f.txt}`}
                  style={({ pressed }) => [styles.fichaBanco, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                  <Pieza tono={f.fn ? T_OLA : T_A} apagada={usada}>
                    <Text style={[styles.piezaTxt, usada && { opacity: 0.35 }]}>{f.txt}</Text>
                  </Pieza>
                </Pressable>
              );
            })}
          </View>
          <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} deshabilitado={!completos} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Gráfico final ──────────────────────────────────────────────────────────────────────

export function GraficoTrigonometrica() {
  const [ancho, onLayout] = useAncho();
  const pl = crearPlano(ancho, 0, 2 * PI + 0.9, -2, 4.4, 200);
  const f = (x: number) => 2 * Math.sin(x) + 1;
  return (
    <Tarjeta logrado>
      <Text style={styles.grande}>
        f(x) = <Text style={{ color: C_A }}>a</Text> · sin(<Text style={{ color: C_B }}>b</Text>x) + <Text style={{ color: C_D }}>d</Text>
      </Text>
      <View onLayout={onLayout} style={{ height: 200 }} accessible
        accessibilityLabel="Ola 2 seno de x más 1: línea media en 1, amplitud 2, un ciclo dura 2 pi">
        {ancho > 0 && (
          <Svg width={ancho} height={pl.alto}>
            <Ejes pl={pl} ancho={ancho} xs={MARCAS_PI} ys={enteros(-2, 4, 1)} />
            <Line x1={sx(pl, 0)} y1={sy(pl, 1)} x2={sx(pl, pl.xmax)} y2={sy(pl, 1)} stroke={C_D} strokeWidth={1.8} strokeDasharray="6 5" />
            <SvgText x={sx(pl, pl.xmax) - 2} y={sy(pl, 1) + 14} fill={C_D} fontSize={11} fontWeight="900" textAnchor="end">d</SvgText>
            <Path d={trazo(pl, f, 0, pl.xmax)} stroke={C_OLA} strokeWidth={3.4} fill="none" strokeLinecap="round" />
            <Line x1={sx(pl, PI / 2)} y1={sy(pl, 1)} x2={sx(pl, PI / 2)} y2={sy(pl, 3)} stroke={C_A} strokeWidth={2.5} />
            <SvgText x={sx(pl, PI / 2) + 6} y={sy(pl, 2) + 4} fill={C_A} fontSize={12} fontWeight="900">|a|</SvgText>
            <Line x1={sx(pl, 0)} y1={sy(pl, 4)} x2={sx(pl, 2 * PI)} y2={sy(pl, 4)} stroke={C_B} strokeWidth={2.5} />
            <Line x1={sx(pl, 2 * PI)} y1={sy(pl, 4.2)} x2={sx(pl, 2 * PI)} y2={sy(pl, 1)} stroke={C_B} strokeWidth={1.2} strokeDasharray="3 3" />
            <SvgText x={sx(pl, PI)} y={sy(pl, 4) - 5} fill={C_B} fontSize={11.5} fontWeight="900" textAnchor="middle">T = 2π ÷ |b|</SvgText>
          </Svg>
        )}
      </View>
      <View style={styles.leyenda}>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_A, fontWeight: '900' }}>Amplitud = |a|</Text> · Máx = d + |a| · Mín = d − |a|</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_B, fontWeight: '900' }}>Período T = 2π ÷ |b|</Text> · b = 2π ÷ T</Text>
        <Text style={styles.leyendaTxt}>Desde el gráfico: amplitud = (máx − mín) ÷ 2</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_D, fontWeight: '900' }}>Línea media = (máx + mín) ÷ 2</Text></Text>
        <Text style={styles.leyendaTxt}>En x = 0: seno parte en la línea media; coseno, en la cresta</Text>
      </View>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  flex1: { flex: 1 },
  nota: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  notaOk: { color: '#86efac', fontSize: 13.5, fontWeight: '800', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13.5, fontWeight: '700', textAlign: 'center' },
  estado: { color: colors.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  grande: { color: colors.text, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  grandeSuave: { color: colors.textMuted, fontSize: 15, fontWeight: '800' },
  ejeNota: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  pregunta: { gap: 10 },
  reglaProbada: { color: colors.textSecondary, fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pieza: {
    minWidth: 44, minHeight: 50, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2 },
  piezaTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
  filaBotones: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  opcion: {
    minHeight: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: LIENZO,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8,
  },
  opcionMal: { borderColor: C_ERR },
  opcionTxt: { color: colors.text, fontSize: 17, fontWeight: '800' },
  // Rueda
  cabina: { position: 'absolute', width: 40, height: 30 },
  cabinaCaja: { flex: 1, borderRadius: 9, borderBottomWidth: 3, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)' },
  // Cajones
  olaCarta: { borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', padding: 4, backgroundColor: '#111827' },
  filaCajones: { flexDirection: 'row', gap: 8 },
  cajon: { flex: 1, minHeight: 74, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', padding: 8, gap: 3, backgroundColor: LIENZO },
  cajonTitulo: { fontSize: 13, fontWeight: '900', textAlign: 'center', letterSpacing: 0.5 },
  cajonItem: { color: colors.text, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  // Armar
  ecuacion: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 4 },
  ecuacionTxt: { color: colors.text, fontSize: 19, fontWeight: '900' },
  hueco: { minWidth: 46, height: 46, paddingHorizontal: 6, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  huecoTxt: { fontSize: 18, fontWeight: '900' },
  banco: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  fichaBanco: { minWidth: 60 },
  // Gráfico
  leyenda: { gap: 3, alignItems: 'center' },
  leyendaTxt: { color: colors.textSecondary, fontSize: 13.5, textAlign: 'center' },
});
