import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomOut,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L17 · Función Potencia. Mecánicas propias (distintas de la máquina que eleva al cuadrado de la
 * L12, el cuadrado y cubo que crecen de la L50 y la pelota de exponentes de la L38):
 * Intro: jardín de potencias; cada valor de x que se toca hace brotar una planta de altura f(x)
 * (si el valor es negativo crece una raíz hacia abajo) y al completar el surco aparece la forma
 * (U, S o dos ramas; en x⁻¹ el 0 es una piedra). Pasos: arrastrar los «−» de una potencia de a dos
 * para que se anulen (el de −3² está fuera del paréntesis y no se mueve); completar la mitad
 * escondida de una curva con «Espejo» o «Media vuelta»; y arrastrar la manija en x = 1 para calzar
 * una silueta (a = f(1)).
 * Colores fijos: n par = violeta, n impar = cyan, a = ámbar, x = cyan.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const C_A = '#fbbf24';
const C_PAR = '#a78bfa';
const C_IMPAR = '#22d3ee';
const C_X = '#22d3ee';
const C_OK = '#4ade80';
const C_ERR = '#f87171';
const C_MENOS = '#ef4444';
const LIENZO = '#0B1020';

const FRACCIONES: Record<string, string> = { '0.5': '½', '0.25': '¼', '0.125': '⅛' };
/** Número con signo tipográfico y fracciones simples (½, ¼, ⅛); decimales con coma. */
const fmt = (n: number) => {
  const abs = Math.abs(n);
  const txt = FRACCIONES[String(abs)] ?? String(abs).replace('.', ',');
  return n < 0 ? `−${txt}` : txt;
};

function useAncho(): [number, (e: LayoutChangeEvent) => void] {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e) => setAncho(Math.round(e.nativeEvent.layout.width))];
}

type Tono = { claro: string; base: string; canto: string };
const T_PAR: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };
const T_IMPAR: Tono = { claro: '#67e8f9', base: '#0e7490', canto: '#164e63' };
const T_S: Tono = { claro: '#475569', base: '#1e293b', canto: '#020617' };
const T_OK: Tono = { claro: '#86efac', base: '#15803d', canto: '#14532d' };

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

function crearPlano(ancho: number, xmin: number, xmax: number, ymin: number, ymax: number, alto: number, izq = 26): Plano {
  const der = 10;
  const arr = 10;
  const aba = 20;
  const ux = (ancho - izq - der) / (xmax - xmin);
  const uy = (alto - arr - aba) / (ymax - ymin);
  return { ux, uy, ox: izq - xmin * ux, oy: arr + ymax * uy, alto, xmin, xmax, ymin, ymax };
}
const sx = (pl: Plano, x: number) => pl.ox + x * pl.ux;
const sy = (pl: Plano, y: number) => pl.oy - y * pl.uy;

/** Trazo de f entre `desde` y `hasta`; se corta donde la curva sale del plano (y en x = 0 si no existe). */
function trazo(pl: Plano, f: (x: number) => number, desde = pl.xmin, hasta = pl.xmax) {
  let d = '';
  let dentro = false;
  for (let i = 0; i <= 160; i++) {
    const x = desde + ((hasta - desde) * i) / 160;
    const y = f(x);
    if (Number.isFinite(y) && y >= pl.ymin && y <= pl.ymax) {
      d += `${dentro ? 'L' : 'M'}${sx(pl, x).toFixed(1)} ${sy(pl, y).toFixed(1)} `;
      dentro = true;
    } else dentro = false;
  }
  return d;
}

function Ejes({ pl, ancho, pasoY, cadaY }: { pl: Plano; ancho: number; pasoY: number; cadaY: number }) {
  const xs: number[] = [];
  for (let x = Math.ceil(pl.xmin); x <= pl.xmax; x++) xs.push(x);
  const ys: number[] = [];
  for (let y = Math.ceil(pl.ymin / pasoY) * pasoY; y <= pl.ymax; y += pasoY) ys.push(y);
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
        .filter((x) => x !== 0)
        .map((x) => (
          <SvgText key={`ex${x}`} x={sx(pl, x)} y={sy(pl, pl.ymin) + 14} fill={colors.textMuted} fontSize={10.5} textAnchor="middle">{fmt(x)}</SvgText>
        ))}
      {ys
        .filter((y) => y !== 0 && Math.round(y / pasoY) % Math.round(cadaY / pasoY) === 0)
        .map((y) => (
          <SvgText key={`ey${y}`} x={sx(pl, pl.xmin) - 5} y={sy(pl, y) + 4} fill={colors.textMuted} fontSize={10.5} textAnchor="end">{fmt(y)}</SvgText>
        ))}
    </>
  );
}

// ─── Intro: jardín de potencias ─────────────────────────────────────────────────────────

const XS_JARDIN = [-2, -1, -0.5, 0, 0.5, 1, 2];
const JARDINES: {
  titulo: string;
  f: (x: number) => number;
  ymin: number;
  ymax: number;
  pasoY: number;
  cadaY: number;
  color: string;
  forma: string;
}[] = [
  {
    titulo: 'f(x) = x²', f: (x) => x ** 2, ymin: -1, ymax: 4.5, pasoY: 1, cadaY: 1, color: C_PAR,
    forma: 'Forma de U: −2 y 2 dan lo mismo, porque al elevar al cuadrado el signo desaparece.',
  },
  {
    titulo: 'f(x) = x³', f: (x) => x ** 3, ymin: -8.5, ymax: 8.5, pasoY: 2, cadaY: 4, color: C_IMPAR,
    forma: 'Forma de S: con exponente 3 el signo se conserva y los negativos quedan bajo tierra.',
  },
  {
    titulo: 'f(x) = x⁻¹ = 1/x', f: (x) => 1 / x, ymin: -2.5, ymax: 2.5, pasoY: 1, cadaY: 1, color: C_IMPAR,
    forma: 'Dos ramas separadas: x = 0 no tiene planta, porque 1/0 no existe.',
  },
];

/** Tallo (o raíz, si f(x) < 0) que crece desde el suelo hasta la altura f(x). */
function Planta({ x, suelo, punta }: { x: number; suelo: number; punta: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(1, { duration: 650, easing: EASE, reduceMotion: RM }));
  }, [t]);
  const raiz = punta > suelo;
  const largo = Math.abs(punta - suelo);
  const tallo = useAnimatedStyle(() => ({
    top: raiz ? suelo : suelo - largo * t.get(),
    height: largo * t.get(),
  }));
  const cabeza = useAnimatedStyle(() => ({ top: suelo + (punta - suelo) * t.get() - 8 }));
  return (
    <>
      <Animated.View style={[styles.tallo, { left: x - 2.5, backgroundColor: raiz ? '#b45309' : '#22c55e' }, tallo]} />
      <Animated.View style={[styles.cabeza, { left: x - 8, backgroundColor: raiz ? '#fbbf24' : '#f472b6' }, cabeza]} />
    </>
  );
}

export function EscenaPotenciaJardin({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [jardin, setJardin] = useState(0);
  const [tocados, setTocados] = useState<number[]>([]);
  const [aviso, setAviso] = useState('');

  const j = JARDINES[jardin] ?? JARDINES[0];
  const completo = tocados.length === XS_JARDIN.length;
  const logrado = completo && jardin === JARDINES.length - 1;

  useEffect(() => {
    if (logrado) onMeta();
  }, [logrado, onMeta]);

  const pl = crearPlano(ancho, -2.5, 2.5, j.ymin, j.ymax, 220, 30);
  const sinDominio = (x: number) => !Number.isFinite(j.f(x));

  const tocar = (x: number) => {
    if (tocados.includes(x)) return;
    setTocados((t) => [...t, x]);
    const y = j.f(x);
    if (!Number.isFinite(y)) setAviso('En x = 0 no brota nada: 1/0 no existe. x = 0 queda fuera del dominio.');
    else if (y < 0) setAviso(`f(${fmt(x)}) = ${fmt(y)}: el valor es negativo, así que la raíz crece hacia abajo.`);
    else if (y === 0) setAviso(`f(0) = 0: la semilla queda justo en el suelo.`);
    else setAviso(`f(${fmt(x)}) = ${fmt(y)}`);
  };
  const siguiente = () => {
    setJardin(jardin + 1);
    setTocados([]);
    setAviso('');
  };

  const estado = completo
    ? j.forma
    : aviso || 'Toca cada valor de x del surco: la planta crece hasta f(x).';

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.progreso}>Jardín {jardin + 1} de {JARDINES.length}</Text>
      <Text style={[styles.grande, { color: j.color }]}>{j.titulo}</Text>
      <View onLayout={onLayout} style={{ height: 220 }}>
        {ancho > 0 && (
          <>
            <Svg width={ancho} height={pl.alto} style={StyleSheet.absoluteFill}>
              <Ejes pl={pl} ancho={ancho} pasoY={j.pasoY} cadaY={j.cadaY} />
              <Rect x={sx(pl, pl.xmin)} y={sy(pl, 0)} width={sx(pl, pl.xmax) - sx(pl, pl.xmin)} height={Math.max(0, sy(pl, pl.ymin) - sy(pl, 0))} fill="#78350f" opacity={0.18} />
              {completo && <Path d={trazo(pl, j.f)} stroke={j.color} strokeWidth={3} fill="none" strokeLinecap="round" />}
              {tocados.filter(sinDominio).map((x) => (
                <SvgText key={`p${x}`} x={sx(pl, x)} y={sy(pl, 0) + 5} fill="#cbd5e1" fontSize={18} fontWeight="900" textAnchor="middle">✕</SvgText>
              ))}
            </Svg>
            {tocados
              .filter((x) => !sinDominio(x))
              .map((x) => (
                <Planta key={`${jardin}-${x}`} x={sx(pl, x)} suelo={sy(pl, 0)} punta={sy(pl, j.f(x))} />
              ))}
          </>
        )}
      </View>
      <View style={styles.surco}>
        {XS_JARDIN.map((x) => {
          const hecho = tocados.includes(x);
          const piedra = sinDominio(x);
          const y = j.f(x);
          return (
            <Pressable key={x} onPress={() => tocar(x)} accessibilityRole="button" accessibilityLabel={`Plantar en x igual ${fmt(x)}`}
              style={({ pressed }) => [styles.semilla, hecho && styles.semillaHecha, piedra && hecho && styles.semillaPiedra, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
              <Text style={styles.semillaX}>{fmt(x)}</Text>
              <Text style={[styles.semillaY, { color: !hecho ? 'transparent' : piedra ? '#cbd5e1' : y < 0 ? '#fbbf24' : '#f9a8d4' }]}>
                {piedra ? '✕' : fmt(y)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>{estado}</Text>
      {completo && jardin < JARDINES.length - 1 && <BotonMarca texto="Siguiente jardín" icono="arrow-forward" onPress={siguiente} />}
    </Tarjeta>
  );
}

// ─── Paso 1: los menos se anulan de a dos ───────────────────────────────────────────────

const ANCHO_FACTOR = 60;
const ANCHO_PUNTO = 14;
const PASO_FACTOR = ANCHO_FACTOR + ANCHO_PUNTO;

const RONDAS_MENOS: { titulo: string; base: number; n: number; valor: number }[] = [
  { titulo: '(−2)⁴', base: 2, n: 4, valor: 16 },
  { titulo: '(−2)³', base: 2, n: 3, valor: -8 },
  { titulo: '(−3)²', base: 3, n: 2, valor: 9 },
];

/** «−» arrastrable. Al soltarlo, la escena decide si chocó con otro «−» (se anulan) o vuelve a su lugar. */
function Menos({ i, bloqueado = false, onSoltar }: { i: number; bloqueado?: boolean; onSoltar: (i: number, dx: number, dy: number) => void }) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();
  const pan = Gesture.Pan()
    .onBegin(() => {
      scheduleOnRN(bloquearScroll, true);
    })
    .onUpdate((e) => {
      if (bloqueado) {
        tx.set(Math.max(-6, Math.min(6, e.translationX * 0.08)));
        return;
      }
      tx.set(e.translationX);
      ty.set(e.translationY);
    })
    .onEnd((e) => {
      scheduleOnRN(onSoltar, i, e.translationX, e.translationY);
    })
    .onFinalize(() => {
      tx.set(bloqueado ? withSequence(withTiming(-5, { duration: 60 }), withTiming(5, { duration: 60 }), withTiming(0, { duration: 60 })) : withTiming(0, { duration: 220, easing: EASE, reduceMotion: RM }));
      ty.set(withTiming(0, { duration: 220, easing: EASE, reduceMotion: RM }));
      scheduleOnRN(bloquearScroll, false);
    });
  // El zIndex va en el envoltorio (que lleva la animación de salida) y el movimiento en la ficha.
  const estilo = useAnimatedStyle(() => ({ zIndex: tx.get() !== 0 || ty.get() !== 0 ? 10 : 1 }));
  const arrastre = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: tx.get() !== 0 || ty.get() !== 0 ? 1.15 : 1 }],
  }));
  return (
    <Animated.View exiting={ZoomOut.duration(260).reduceMotion(RM)} style={estilo}>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.menos, bloqueado && styles.menosFijo, arrastre]}
          accessible accessibilityLabel={bloqueado ? 'Signo menos fuera del paréntesis' : `Signo menos del factor ${i + 1}: arrástralo sobre otro`}>
          <Text style={styles.menosTxt}>−</Text>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

export function EscenaPotenciaMenos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_MENOS.length - 1;
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const r = RONDAS_MENOS[ronda] ?? RONDAS_MENOS[0];
  const [vivos, setVivos] = useState<boolean[]>(() => Array.from({ length: r.n }, () => !acertado));
  const [fase, setFase] = useState<'anular' | 'signo' | 'bien' | 'trampa' | 'listo'>(acertado ? 'listo' : 'anular');
  const [signo, setSigno] = useState<number | null>(null);
  const [elegida, setElegida] = useState<number | null>(acertado ? 1 : null);
  const [aviso, setAviso] = useState('');
  const terminado = useRef(acertado);

  const quedan = vivos.filter(Boolean).length;

  const soltar = (i: number, dx: number, dy: number) => {
    const rr = RONDAS_MENOS[ronda];
    if (!rr) return;
    if (i < 0) {
      setAviso('Este − está fuera del paréntesis: no es parte de la base, así que no se multiplica ni tiene pareja.');
      return;
    }
    const k = i + Math.round(dx / PASO_FACTOR);
    if (Math.abs(dy) > 70 || k === i || k < 0 || k >= rr.n || !vivos[k] || !vivos[i]) {
      if (Math.abs(dx) > 20 || Math.abs(dy) > 20) setAviso('Suéltalo justo encima de otro −.');
      return;
    }
    const nuevos = vivos.map((v, j) => (j === i || j === k ? false : v));
    setVivos(nuevos);
    const resto = nuevos.filter(Boolean).length;
    setAviso(resto >= 2 ? '(−) · (−) = (+): se anularon. Sigue con los que quedan.' : resto === 1 ? 'Queda un − sin pareja.' : 'No queda ningún −.');
    if (resto < 2) setFase('signo');
  };

  const elegirSigno = (s: number) => {
    const rr = RONDAS_MENOS[ronda];
    if (!rr || fase !== 'signo') return;
    setSigno(s);
    const positivo = rr.valor > 0;
    if ((s === 0) !== positivo) {
      onError(positivo
        ? 'No quedó ningún − suelto: todos se anularon de a dos. Un producto sin − es positivo.'
        : 'Quedó un − sin pareja: no tiene con quién anularse, así que el resultado es negativo.');
      return;
    }
    setFase('bien');
  };

  const siguiente = () => {
    if (ronda === ultima) {
      setFase('trampa');
      setAviso('');
      return;
    }
    const rr = RONDAS_MENOS[ronda + 1];
    setRonda(ronda + 1);
    setVivos(Array.from({ length: rr.n }, () => true));
    setFase('anular');
    setSigno(null);
    setAviso('');
  };

  const OPCIONES_TRAMPA = [
    { txt: '−3² = 9', pista: 'Sin paréntesis, el exponente afecta solo al 3: −3² = −(3 · 3). El − se pone al final.' },
    { txt: '−3² = −9', pista: '' },
    { txt: '−3² = −6', pista: '3² = 3 · 3 = 9, no 3 · 2.' },
  ];
  const elegirTrampa = (i: number) => {
    const op = OPCIONES_TRAMPA[i];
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

  const factores = (
    <View style={styles.factores}>
      {vivos.map((vivo, i) => (
        <View key={`${ronda}-${i}`} style={styles.factorGrupo}>
          {i > 0 && <Text style={styles.punto}>·</Text>}
          <Pieza tono={vivo ? T_S : T_OK} ancho={ANCHO_FACTOR}>
            <View style={styles.factorFila}>
              <Text style={styles.piezaTxt}>(</Text>
              {vivo && fase === 'anular' ? (
                <Menos i={i} onSoltar={soltar} />
              ) : vivo ? (
                <View style={[styles.menos, styles.menosQuieto]}><Text style={styles.menosTxt}>−</Text></View>
              ) : null}
              <Text style={styles.piezaTxt}>{r.base})</Text>
            </View>
          </Pieza>
        </View>
      ))}
    </View>
  );

  const mostrarTrampa = fase === 'trampa' || fase === 'listo';

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.progreso}>{mostrarTrampa ? 'La trampa' : `Potencia ${ronda + 1} de ${RONDAS_MENOS.length}`}</Text>
      {!mostrarTrampa ? (
        <>
          <Text style={styles.grande}>{r.titulo}</Text>
          <GestureHandlerRootView style={styles.raiz}>{factores}</GestureHandlerRootView>
          {fase === 'anular' && (
            <Text style={styles.nota}>Arrastra un − encima de otro: (−) · (−) = (+), así que se anulan de a dos.</Text>
          )}
          {aviso !== '' && fase === 'anular' && <Text style={styles.aviso}>{aviso}</Text>}
          {fase === 'signo' && (
            <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.pregunta}>
              <Text style={styles.estado}>{quedan === 1 ? 'Quedó un − sin pareja.' : 'No quedó ningún −.'} ¿Cómo es el resultado?</Text>
              <Segmentado opciones={['Positivo', 'Negativo']} elegida={signo} onElegir={elegirSigno} color={C_PAR} />
            </Animated.View>
          )}
          {fase === 'bien' && (
            <>
              <Resultado
                texto={r.valor > 0
                  ? `${r.titulo} = ${Array.from({ length: r.n }, () => r.base).join(' · ')} = ${r.valor}. Exponente par: los − se anulan todos.`
                  : `${r.titulo} = −(${Array.from({ length: r.n }, () => r.base).join(' · ')}) = ${fmt(r.valor)}. Exponente impar: queda un − suelto.`}
              />
              <BotonMarca texto={ronda === ultima ? 'Ver la trampa' : 'Siguiente potencia'} icono="arrow-forward" onPress={siguiente} />
            </>
          )}
        </>
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.pregunta}>
          <View style={styles.comparar}>
            <View style={styles.compararCol}>
              <Text style={styles.compararTitulo}>(−3)²</Text>
              <Pieza tono={T_OK}><Text style={styles.piezaTxt}>(3) · (3) = 9</Text></Pieza>
            </View>
            <View style={styles.compararCol}>
              <Text style={styles.compararTitulo}>−3²</Text>
              <GestureHandlerRootView style={styles.raiz}>
                <View style={styles.factorFila}>
                  {fase === 'trampa' ? (
                    <Menos i={-1} bloqueado onSoltar={soltar} />
                  ) : (
                    <View style={[styles.menos, styles.menosFijo]}><Text style={styles.menosTxt}>−</Text></View>
                  )}
                  <Pieza tono={T_S}><Text style={styles.piezaTxt}>3 · 3</Text></Pieza>
                </View>
              </GestureHandlerRootView>
            </View>
          </View>
          <Text style={styles.nota}>En −3² no hay paréntesis. Intenta mover ese −.</Text>
          {aviso !== '' && <Text style={styles.aviso}>{aviso}</Text>}
          <Text style={styles.estado}>¿Cuánto vale −3²?</Text>
          <View style={styles.opciones}>
            {OPCIONES_TRAMPA.map((o, i) => (
              <Pressable key={o.txt} onPress={() => elegirTrampa(i)} accessibilityRole="button" accessibilityLabel={o.txt}
                style={({ pressed }) => [styles.opcion, elegida === i && (o.pista ? styles.opcionMal : styles.opcionBien), { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
                <Text style={styles.opcionTxt}>{o.txt}</Text>
              </Pressable>
            ))}
          </View>
          {fase === 'listo' && <Resultado texto="(−3)² = 9, pero −3² = −9: sin paréntesis, el − no se eleva. Es la trampa más típica de la PAES." />}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: la mitad escondida ─────────────────────────────────────────────────────────

type Simetria = 'espejo' | 'vuelta';
const RONDAS_MITAD: { titulo: string; f: (x: number) => number; correcta: Simetria; puntos: number[]; pista: string; resultado: string; color: string }[] = [
  {
    titulo: 'f(x) = x⁴', f: (x) => x ** 4, correcta: 'espejo', puntos: [-1, -1.4], color: C_PAR,
    pista: '(−1)⁴ = 1: con exponente par los − se anulan y el punto queda arriba, igual que (1, 1). La mitad izquierda es un reflejo.',
    resultado: 'n = 4 es par: f(−x) = f(x). La curva es simétrica respecto al eje y.',
  },
  {
    titulo: 'f(x) = x³', f: (x) => x ** 3, correcta: 'vuelta', puntos: [-1, -1.6], color: C_IMPAR,
    pista: '(−1)³ = −1: con exponente impar queda un − suelto y el punto baja. Un reflejo lo dejaría arriba.',
    resultado: 'n = 3 es impar: f(−x) = −f(x). La curva es simétrica respecto al origen (media vuelta).',
  },
  {
    titulo: 'f(x) = x⁻¹', f: (x) => 1 / x, correcta: 'vuelta', puntos: [-0.5, -1, -2], color: C_IMPAR,
    pista: '1/(−1) = −1: el signo se conserva, como en x³. La rama izquierda va abajo.',
    resultado: 'n = −1 es impar: media vuelta. Dos ramas en cuadrantes opuestos.',
  },
  {
    titulo: 'f(x) = x⁻²', f: (x) => 1 / x ** 2, correcta: 'espejo', puntos: [-0.5, -1, -2], color: C_PAR,
    pista: '1/(−1)² = 1/1 = 1: el cuadrado se come el signo y la rama izquierda queda arriba.',
    resultado: 'n = −2 es par: reflejo. Dos ramas, las dos sobre el eje x.',
  },
];

export function EscenaPotenciaMitad({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_MITAD.length - 1;
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [eleccion, setEleccion] = useState<Simetria | null>(acertado ? RONDAS_MITAD[ultima].correcta : null);
  const terminado = useRef(acertado);

  const r = RONDAS_MITAD[ronda] ?? RONDAS_MITAD[0];
  const pl = crearPlano(ancho, -3, 3, -5, 5, 220, 26);
  const bien = eleccion === r.correcta;
  const logrado = bien && ronda === ultima;

  const elegir = (s: Simetria) => {
    const rr = RONDAS_MITAD[ronda];
    if (!rr || eleccion !== null) return;
    setEleccion(s);
    if (s !== rr.correcta) {
      onError(rr.pista);
      return;
    }
    if (ronda === ultima && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setRonda(ronda + 1);
    setEleccion(null);
  };

  const prediccion = eleccion === 'espejo' ? (x: number) => r.f(-x) : (x: number) => -r.f(-x);

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.progreso}>Curva {ronda + 1} de {RONDAS_MITAD.length}</Text>
      <Text style={[styles.grande, { color: r.color }]}>{r.titulo}</Text>
      <View onLayout={onLayout} style={{ height: 220 }}>
        {ancho > 0 && (
          <>
            <Svg width={ancho} height={pl.alto} style={StyleSheet.absoluteFill}>
              <Ejes pl={pl} ancho={ancho} pasoY={1} cadaY={2} />
              <Path d={trazo(pl, r.f, 0.01, pl.xmax)} stroke={r.color} strokeWidth={3.5} fill="none" strokeLinecap="round" />
              {eleccion && (
                <Path d={trazo(pl, prediccion, pl.xmin, -0.01)} stroke={bien ? C_OK : C_ERR} strokeWidth={3.5} strokeDasharray={bien ? undefined : '7 5'} fill="none" strokeLinecap="round" />
              )}
              {eleccion && r.puntos.map((x) => (
                <Circle key={x} cx={sx(pl, x)} cy={sy(pl, r.f(x))} r={6} fill="#ffffff" stroke={LIENZO} strokeWidth={2} />
              ))}
              {eleccion && !bien && (
                <SvgText x={sx(pl, r.puntos[0])} y={sy(pl, r.f(r.puntos[0])) + (r.f(r.puntos[0]) > 0 ? -12 : 20)} fill="#ffffff" fontSize={11} fontWeight="900" textAnchor="middle">
                  puntos reales
                </SvgText>
              )}
            </Svg>
            {!eleccion && (
              <Animated.View exiting={FadeOut.duration(260).reduceMotion(RM)} style={[styles.cortina, { width: Math.max(0, sx(pl, 0) - 2), height: pl.alto }]}>
                <Ionicons name="eye-off-outline" size={26} color="#94a3b8" />
                <Text style={styles.cortinaTxt}>x &lt; 0</Text>
              </Animated.View>
            )}
          </>
        )}
      </View>
      {eleccion === null ? (
        <>
          <Text style={styles.nota}>La mitad izquierda está tapada. ¿Cómo se completa?</Text>
          <View style={styles.filaBotones}>
            <Pressable onPress={() => elegir('espejo')} accessibilityRole="button" accessibilityLabel="Espejo" style={({ pressed }) => [styles.flex1, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
              <Pieza tono={T_PAR}>
                <View style={styles.botonPieza}>
                  <Ionicons name="swap-horizontal" size={20} color="#fff" />
                  <Text style={styles.piezaTxt}>Espejo</Text>
                </View>
                <Text style={styles.piezaSub}>se refleja en el eje y</Text>
              </Pieza>
            </Pressable>
            <Pressable onPress={() => elegir('vuelta')} accessibilityRole="button" accessibilityLabel="Media vuelta" style={({ pressed }) => [styles.flex1, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
              <Pieza tono={T_IMPAR}>
                <View style={styles.botonPieza}>
                  <Ionicons name="sync" size={20} color="#fff" />
                  <Text style={styles.piezaTxt}>Media vuelta</Text>
                </View>
                <Text style={styles.piezaSub}>gira en el origen</Text>
              </Pieza>
            </Pressable>
          </View>
        </>
      ) : bien ? (
        <>
          <Resultado texto={r.resultado} />
          {ronda < ultima && <BotonMarca texto="Siguiente curva" icono="arrow-forward" onPress={siguiente} />}
        </>
      ) : (
        <>
          <Text style={styles.aviso}>Los puntos reales no quedaron sobre tu mitad.</Text>
          <BotonMarca texto="Probar de nuevo" icono="refresh" onPress={() => setEleccion(null)} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: la manija en x = 1 ─────────────────────────────────────────────────────────

const A_MIN = -4;
const A_MAX = 4;
const RONDAS_MANIJA: { n: number; a: number; resultado: string }[] = [
  { n: 2, a: 3, resultado: 'f(x) = 3x²: f(1) = 3 · 1² = 3. Con a > 1 la U se estrecha.' },
  { n: 3, a: -0.5, resultado: 'f(x) = −½x³: a negativo da vuelta la S y como |a| < 1 se aplana.' },
  { n: -1, a: 2, resultado: 'f(x) = 2 · x⁻¹ = 2/x: en x = 1 vale 2. a también estira la hipérbola.' },
];
const EXP_TXT: Record<number, string> = { 2: '²', 3: '³', [-1]: '⁻¹' };
const potencia = (a: number, n: number) => (x: number) => a * x ** n;
const formulaManija = (a: number, n: number) => {
  const base = `x${EXP_TXT[n]}`;
  if (a === 0) return 'f(x) = 0';
  if (a === 1) return `f(x) = ${base}`;
  if (a === -1) return `f(x) = −${base}`;
  return `f(x) = ${fmt(a)}${n < 0 ? ' · ' : ''}${base}`;
};

export function EscenaPotenciaManija({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_MANIJA.length - 1;
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [a, setA] = useState(acertado ? RONDAS_MANIJA[ultima].a : 1);
  const [bien, setBien] = useState(acertado);
  const terminado = useRef(acertado);
  const aSV = useSharedValue(a);
  const inicioY = useSharedValue(0);
  const inicioA = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const r = RONDAS_MANIJA[ronda] ?? RONDAS_MANIJA[0];
  const pl = crearPlano(ancho, -3, 3, -5, 5, 230, 26);
  const uy = pl.uy;

  const mover = (v: number) => setA(v);
  const pan = Gesture.Pan()
    .enabled(!bien)
    .activeOffsetY([-3, 3])
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicioY.set(e.y);
      inicioA.set(aSV.get());
    })
    .onUpdate((e) => {
      const v = Math.max(A_MIN, Math.min(A_MAX, inicioA.get() + Math.round(((inicioY.get() - e.y) / uy) * 2) / 2));
      if (v !== aSV.get()) {
        aSV.set(v);
        scheduleOnRN(mover, v);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const ajustar = (d: number) => {
    if (bien) return;
    const v = Math.max(A_MIN, Math.min(A_MAX, a + d));
    aSV.set(v);
    setA(v);
  };

  const comprobar = () => {
    const rr = RONDAS_MANIJA[ronda];
    if (!rr || bien) return;
    if (a === rr.a) {
      setBien(true);
      if (ronda === ultima && !terminado.current) {
        terminado.current = true;
        onCompletado();
      }
      return;
    }
    if (a === 0) onError('Con a = 0 la curva se aplasta sobre el eje x. Sube o baja la manija.');
    else if (a * rr.a < 0) {
      onError(rr.a > 0
        ? 'A la derecha la silueta va sobre el eje x, y la tuya va abajo: a tiene que ser positivo.'
        : 'A la derecha la silueta baja: a tiene que ser negativo para dar vuelta la curva.');
    } else if (Math.abs(a) > Math.abs(rr.a)) {
      onError('Tu curva quedó más empinada que la silueta. Mira dónde cruza la silueta la línea x = 1 y deja la manija justo ahí.');
    } else {
      onError('Tu curva quedó más abierta que la silueta. Mira dónde cruza la silueta la línea x = 1 y deja la manija justo ahí.');
    }
  };
  const siguiente = () => {
    setRonda(ronda + 1);
    setA(1);
    aSV.set(1);
    setBien(false);
  };

  const yManija = Math.max(pl.ymin, Math.min(pl.ymax, a));

  return (
    <Tarjeta logrado={bien && ronda === ultima}>
      <Text style={styles.progreso}>Silueta {ronda + 1} de {RONDAS_MANIJA.length}</Text>
      <Text style={styles.grande}>
        <Text style={{ color: bien ? C_OK : C_A }}>{formulaManija(a, r.n)}</Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View onLayout={onLayout} style={{ height: 230 }} accessible accessibilityLabel="Plano: arrastra hacia arriba o abajo para mover la manija en x igual 1">
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Ejes pl={pl} ancho={ancho} pasoY={1} cadaY={1} />
                <Line x1={sx(pl, 1)} y1={sy(pl, pl.ymax)} x2={sx(pl, 1)} y2={sy(pl, pl.ymin)} stroke={C_X} strokeWidth={1.5} strokeDasharray="4 4" opacity={0.7} />
                <Path d={trazo(pl, potencia(r.a, r.n))} stroke="#64748b" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.55} />
                <Path d={trazo(pl, potencia(1, r.n))} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3 4" fill="none" />
                <Path d={trazo(pl, potencia(a, r.n))} stroke={bien ? C_OK : C_A} strokeWidth={3} fill="none" strokeLinecap="round" />
                {!bien && <Circle cx={sx(pl, 1)} cy={sy(pl, yManija)} r={17} fill={C_A} opacity={0.22} />}
                <Circle cx={sx(pl, 1)} cy={sy(pl, yManija)} r={8} fill={C_A} stroke="#fff" strokeWidth={2} />
                <SvgText x={sx(pl, 1) + 22} y={sy(pl, yManija) + (a > 3.5 ? 20 : -12)} fill={C_A} fontSize={12} fontWeight="900">{`a = ${fmt(a)}`}</SvgText>
                <SvgText x={sx(pl, 1) + 4} y={sy(pl, pl.ymax) + 12} fill={C_X} fontSize={10.5} fontWeight="800">x = 1</SvgText>
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {bien ? (
        <>
          <Resultado texto={r.resultado} />
          {ronda < ultima && <BotonMarca texto="Siguiente silueta" icono="arrow-forward" onPress={siguiente} />}
        </>
      ) : (
        <>
          <Text style={styles.nota}>Arrastra la manija para que tu curva calce con la silueta gris. La línea punteada fina es x{EXP_TXT[r.n]} (a = 1).</Text>
          <View style={styles.filaBotones}>
            <BotonMarca texto="" icono="arrow-down" compacto onPress={() => ajustar(-0.5)} accesible="Bajar la manija" />
            <View style={styles.flex1}>
              <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} />
            </View>
            <BotonMarca texto="" icono="arrow-up" compacto onPress={() => ajustar(0.5)} accesible="Subir la manija" />
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Gráfico final ──────────────────────────────────────────────────────────────────────

function caminoMini(f: (x: number) => number) {
  let d = '';
  let dentro = false;
  for (let i = 0; i <= 120; i++) {
    const x = -3.2 + (6.4 * i) / 120;
    const y = Math.abs(x) < 0.02 ? NaN : f(x);
    const px = 70 + x * 20;
    const py = 40 - y * 9;
    if (Number.isFinite(py) && py >= 3 && py <= 77) {
      d += `${dentro ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)} `;
      dentro = true;
    } else dentro = false;
  }
  return d;
}

function MiniPotencia({ titulo, nota, f, color }: { titulo: string; nota: string; f: (x: number) => number; color: string }) {
  return (
    <View style={styles.mini}>
      <Text style={[styles.miniTitulo, { color }]}>{titulo}</Text>
      <Svg width="100%" height={80} viewBox="0 0 140 80">
        <Rect x={0} y={0} width={140} height={80} rx={8} fill={LIENZO} />
        <Line x1={70} y1={4} x2={70} y2={76} stroke="#475569" strokeWidth={1.3} />
        <Line x1={4} y1={40} x2={136} y2={40} stroke="#475569" strokeWidth={1.3} />
        <Path d={caminoMini(f)} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />
      </Svg>
      <Text style={styles.miniNota}>{nota}</Text>
    </View>
  );
}

export function GraficoPotencia() {
  return (
    <Tarjeta logrado>
      <Text style={styles.grande}>f(x) = <Text style={{ color: C_A }}>a</Text> · x<Text style={{ color: C_PAR }}>ⁿ</Text></Text>
      <View accessible
        accessibilityLabel="n par positivo: forma de U simétrica respecto al eje y. n impar positivo: forma de S simétrica respecto al origen. n igual menos 1: dos ramas en cuadrantes opuestos. n igual menos 2: dos ramas sobre el eje x.">
        <View style={styles.miniGrilla}>
          <MiniPotencia titulo="x²" nota="n par: U, eje y" f={(x) => x ** 2} color={C_PAR} />
          <MiniPotencia titulo="x³" nota="n impar: S, origen" f={(x) => x ** 3} color={C_IMPAR} />
        </View>
        <View style={[styles.miniGrilla, { marginTop: 8 }]}>
          <MiniPotencia titulo="x⁻¹ = 1/x" nota="ramas opuestas" f={(x) => 1 / x} color={C_IMPAR} />
          <MiniPotencia titulo="x⁻² = 1/x²" nota="ramas arriba" f={(x) => 1 / x ** 2} color={C_PAR} />
        </View>
      </View>
      <View style={styles.leyenda}>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_A, fontWeight: '900' }}>a = f(1)</Text>: si a &lt; 0 la curva se da vuelta</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_IMPAR, fontWeight: '900' }}>n negativo</Text>: x ≠ 0 y la curva nunca toca los ejes</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_MENOS, fontWeight: '900' }}>(−3)² = 9</Text>, pero <Text style={{ color: C_MENOS, fontWeight: '900' }}>−3² = −9</Text></Text>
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
  grande: { color: colors.text, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  pregunta: { gap: 10 },
  pieza: {
    minWidth: 44, minHeight: 46, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2 },
  piezaTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
  piezaSub: { color: 'rgba(255,255,255,0.85)', fontSize: 11.5, fontWeight: '700' },
  botonPieza: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  // Jardín
  tallo: { position: 'absolute', width: 5, borderRadius: 3 },
  cabeza: { position: 'absolute', width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)' },
  surco: { flexDirection: 'row', gap: 4 },
  semilla: {
    flex: 1, minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 1,
    backgroundColor: '#3f2a12', borderWidth: 1.5, borderColor: '#78350f', borderBottomWidth: 3,
  },
  semillaHecha: { backgroundColor: LIENZO, borderColor: '#334155' },
  semillaPiedra: { backgroundColor: '#334155', borderColor: '#64748b' },
  semillaX: { color: C_X, fontSize: 15, fontWeight: '900' },
  semillaY: { fontSize: 13, fontWeight: '900' },
  // Menos
  factores: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  factorGrupo: { flexDirection: 'row', alignItems: 'center' },
  punto: { width: ANCHO_PUNTO, textAlign: 'center', color: colors.textMuted, fontSize: 20, fontWeight: '900' },
  factorFila: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  menos: {
    width: 26, height: 26, borderRadius: 13, backgroundColor: C_MENOS, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#fecaca',
  },
  menosQuieto: { opacity: 0.9 },
  menosFijo: { backgroundColor: '#64748b', borderColor: '#cbd5e1' },
  menosTxt: { color: '#fff', fontSize: 18, fontWeight: '900', lineHeight: 21 },
  comparar: { flexDirection: 'row', gap: 10 },
  compararCol: { flex: 1, alignItems: 'center', gap: 6 },
  compararTitulo: { color: colors.text, fontSize: 22, fontWeight: '900' },
  opciones: { gap: 8 },
  opcion: {
    minHeight: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: LIENZO,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  opcionMal: { borderColor: C_ERR },
  opcionBien: { borderColor: C_OK },
  opcionTxt: { color: colors.text, fontSize: 17, fontWeight: '800' },
  // Mitad escondida
  cortina: {
    position: 'absolute', left: 1, top: 0, borderTopLeftRadius: 14, borderBottomLeftRadius: 14,
    backgroundColor: '#1e293b', borderRightWidth: 2, borderRightColor: '#475569', borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  cortinaTxt: { color: '#94a3b8', fontSize: 13, fontWeight: '800' },
  filaBotones: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  // Gráfico
  miniGrilla: { flexDirection: 'row', gap: 8 },
  mini: { flex: 1, gap: 3, alignItems: 'center' },
  miniTitulo: { fontSize: 14, fontWeight: '900' },
  miniNota: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
  leyenda: { gap: 3, alignItems: 'center' },
  leyendaTxt: { color: colors.textSecondary, fontSize: 13.5, textAlign: 'center' },
});
