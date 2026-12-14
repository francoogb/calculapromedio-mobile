import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import {
  BotonMarca,
  EtiquetaSimulacion,
  Resultado,
  Segmentado,
  Tarjeta,
  type PropsEscenaPaso,
} from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L14 · Función Lineal. Mecánicas propias (distintas de la L48, que ya usó la escalera de pendiente,
 * la escuadra elástica y las perillas de m y b):
 * Intro: un taxímetro que avanza de a 1 km (parte en $700 sin moverse, suma $300 por km) y deja
 * caer un punto por km en el gráfico. Pasos: sellar los renglones de una boleta como «una vez» (n),
 * «por cada» (m) o «ni m ni n»; encontrar el punto rebelde de una tabla y arrastrarlo hasta que los
 * saltos sean iguales; clavar dos clavos (n y n + m) para que un elástico trace la recta de una
 * historia; y bajar una recta entera hasta el origen (lineal vs afín).
 * Colores fijos de la lección: m = violeta, n = ámbar, x = cyan.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const C_M = '#a78bfa';
const C_N = '#fbbf24';
const C_X = '#22d3ee';
const C_OK = '#4ade80';
const C_ERR = '#f87171';
const LIENZO = '#0B1020';

const AnimatedLine = Animated.createAnimatedComponent(Line);

const fmt = (n: number) => (n < 0 ? `−${-n}` : String(n));
/** Salto con signo explícito: «+3», «−2», «0». */
const fmtSalto = (n: number) => (n > 0 ? `+${n}` : fmt(n));
/** Miles con punto: 2500 → «2.500». */
const miles = (n: number) => `${n < 0 ? '−' : ''}${String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

/** f(x) = mx + n con signos y coeficientes 1 / −1 bien escritos. */
function formula(m: number, n: number, conMiles = false) {
  const f = conMiles ? miles : fmt;
  const tx = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : `${f(m)}x`;
  if (!tx) return `f(x) = ${f(n)}`;
  if (n === 0) return `f(x) = ${tx}`;
  return `f(x) = ${tx} ${n < 0 ? '−' : '+'} ${f(Math.abs(n))}`;
}

function useAncho(): [number, (e: LayoutChangeEvent) => void] {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e) => setAncho(Math.round(e.nativeEvent.layout.width))];
}

type Tono = { claro: string; base: string; canto: string };
const T_M: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };
const T_N: Tono = { claro: '#fcd34d', base: '#b45309', canto: '#78350f' };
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

/** f(x) = [m]x + [n] con fichas de colores; `null` deja el hueco con «?». */
function FormulaFichas({ m, n }: { m: number | string | null; n: number | string | null }) {
  return (
    <View style={styles.formula} accessible accessibilityLabel={`f de x igual ${m ?? 'm'} x más ${n ?? 'n'}`}>
      <Text style={styles.formulaTxt}>f(x) =</Text>
      {m === null ? <Hueco /> : <Pieza tono={T_M}><Text style={styles.piezaTxt}>{typeof m === 'number' ? miles(m) : m}</Text></Pieza>}
      <Text style={[styles.formulaTxt, { color: C_X }]}>x</Text>
      <Text style={styles.formulaTxt}>+</Text>
      {n === null ? <Hueco /> : <Pieza tono={T_N}><Text style={styles.piezaTxt}>{typeof n === 'number' ? miles(n) : n}</Text></Pieza>}
    </View>
  );
}

function Hueco() {
  return (
    <View style={styles.hueco}>
      <Text style={styles.huecoTxt}>?</Text>
    </View>
  );
}

// ─── Plano ──────────────────────────────────────────────────────────────────────────────

type Plano = { ux: number; uy: number; ox: number; oy: number; alto: number; xmin: number; xmax: number; ymin: number; ymax: number };

/** Cada eje con su propia escala, para llenar el ancho disponible. */
function crearPlano(ancho: number, xmin: number, xmax: number, ymin: number, ymax: number, alto: number, izq = 32): Plano {
  const der = 14;
  const arr = 14;
  const aba = 24;
  const ux = (ancho - izq - der) / (xmax - xmin);
  const uy = (alto - arr - aba) / (ymax - ymin);
  return { ux, uy, ox: izq - xmin * ux, oy: arr + ymax * uy, alto, xmin, xmax, ymin, ymax };
}
const sx = (pl: Plano, x: number) => pl.ox + x * pl.ux;
const sy = (pl: Plano, y: number) => pl.oy - y * pl.uy;

function Ejes({
  pl,
  ancho,
  pasoY,
  cadaY,
  etiquetaY = fmt,
  rotuloX,
  rotuloY,
}: {
  pl: Plano;
  ancho: number;
  pasoY: number;
  cadaY: number;
  etiquetaY?: (v: number) => string;
  rotuloX: string;
  rotuloY: string;
}) {
  const xs: number[] = [];
  for (let x = Math.ceil(pl.xmin); x <= pl.xmax; x++) xs.push(x);
  const ys: number[] = [];
  for (let y = Math.ceil(pl.ymin / pasoY) * pasoY; y <= pl.ymax; y += pasoY) ys.push(y);
  const yBase = sy(pl, Math.max(pl.ymin, 0));
  return (
    <>
      <Rect x={0} y={0} width={ancho} height={pl.alto} fill={LIENZO} rx={14} />
      {xs.map((x) => (
        <Line key={`gx${x}`} x1={sx(pl, x)} y1={sy(pl, pl.ymax)} x2={sx(pl, x)} y2={sy(pl, pl.ymin)} stroke="#1e293b" strokeWidth={1} />
      ))}
      {ys.map((y) => (
        <Line key={`gy${y}`} x1={sx(pl, pl.xmin)} y1={sy(pl, y)} x2={sx(pl, pl.xmax)} y2={sy(pl, y)} stroke="#1e293b" strokeWidth={1} />
      ))}
      <Line x1={sx(pl, pl.xmin)} y1={yBase} x2={sx(pl, pl.xmax)} y2={yBase} stroke="#64748b" strokeWidth={1.8} />
      <Line x1={sx(pl, 0)} y1={sy(pl, pl.ymax)} x2={sx(pl, 0)} y2={sy(pl, pl.ymin)} stroke="#64748b" strokeWidth={1.8} />
      {xs.map((x) => (
        <SvgText key={`ex${x}`} x={sx(pl, x)} y={sy(pl, pl.ymin) + 15} fill={colors.textMuted} fontSize={11} textAnchor="middle">
          {fmt(x)}
        </SvgText>
      ))}
      {ys
        .filter((y) => Math.round(y / pasoY) % Math.round(cadaY / pasoY) === 0)
        .map((y) => (
          <SvgText key={`ey${y}`} x={sx(pl, pl.xmin) - 5} y={sy(pl, y) + 4} fill={colors.textMuted} fontSize={10.5} textAnchor="end">
            {etiquetaY(y)}
          </SvgText>
        ))}
      <SvgText x={sx(pl, pl.xmax) - 10} y={yBase - 6} fill={C_X} fontSize={11} fontWeight="800" textAnchor="end">{rotuloX}</SvgText>
      <SvgText x={sx(pl, 0) + 6} y={sy(pl, pl.ymax) + 10} fill={colors.textSecondary} fontSize={11} fontWeight="800">{rotuloY}</SvgText>
    </>
  );
}

// ─── Intro: el taxímetro ────────────────────────────────────────────────────────────────

const BAJADA = 700;
const POR_KM = 300;
const META_TAXI = 2500;
const MAX_KM = 8;

export function EscenaFuncionLinealIntro({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [anchoCalle, onLayoutCalle] = useAncho();
  const [km, setKm] = useState(0);
  const [llegado, setLlegado] = useState(false);
  const pos = useSharedValue(0);

  useEffect(() => {
    if (llegado) onMeta();
  }, [llegado, onMeta]);

  const tramo = anchoCalle > 0 ? (anchoCalle - 48) / MAX_KM : 0;
  useEffect(() => {
    pos.set(withTiming(km * tramo, { duration: 380, easing: EASE, reduceMotion: RM }));
  }, [km, tramo, pos]);
  const estiloTaxi = useAnimatedStyle(() => ({ transform: [{ translateX: pos.get() }] }));

  const cobro = BAJADA + POR_KM * km;
  const avanzar = () => {
    if (km >= MAX_KM) return;
    const n = km + 1;
    setKm(n);
    if (BAJADA + POR_KM * n >= META_TAXI) setLlegado(true);
  };

  const pl = crearPlano(ancho, 0, MAX_KM, 0, 3200, 190, 40);
  const estado = llegado
    ? `A los ${(META_TAXI - BAJADA) / POR_KM} km marca $2.500. Cada km sumó lo mismo y los puntos quedaron en una línea recta.`
    : km === 0
      ? 'Sin moverte, el taxímetro ya marca $700. Avanza hasta que marque $2.500.'
      : km < 3
        ? 'Cada kilómetro suma lo mismo. Sigue avanzando.'
        : 'Mira cómo van quedando los puntos en el gráfico.';

  return (
    <Tarjeta logrado={llegado}>
      <EtiquetaSimulacion texto="Simulación educativa · tarifa ficticia" />
      <Text style={styles.enunciado}>Un taxi cobra $700 al subirte y $300 por cada kilómetro.</Text>
      <View style={styles.taximetro} accessible accessibilityLabel={`Taxímetro: ${miles(cobro)} pesos, ${km} kilómetros`}>
        <Text style={styles.taxiKm}>{km} km</Text>
        <Text style={styles.taxiMonto}>${miles(cobro)}</Text>
        {km > 0 && (
          <Animated.View key={km} entering={FadeInDown.duration(260).reduceMotion(RM)} style={styles.chipSuma}>
            <Text style={styles.chipSumaTxt}>+ $300</Text>
          </Animated.View>
        )}
      </View>
      <View style={styles.calle} onLayout={onLayoutCalle}>
        <View style={styles.lineaCalle} />
        {Array.from({ length: MAX_KM + 1 }, (_, i) => (
          <View key={i} style={[styles.marcaKm, { left: 22 + i * tramo }]} />
        ))}
        <Animated.View style={[styles.taxi, estiloTaxi]}>
          <Pieza tono={T_N} ancho={44}>
            <Ionicons name="car-sport" size={22} color="#fff" />
          </Pieza>
        </Animated.View>
      </View>
      <View onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={pl.alto}>
            <Ejes pl={pl} ancho={ancho} pasoY={500} cadaY={1000} etiquetaY={miles} rotuloX="km" rotuloY="$" />
            <Line x1={sx(pl, 0)} y1={sy(pl, META_TAXI)} x2={sx(pl, MAX_KM)} y2={sy(pl, META_TAXI)} stroke={C_N} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.7} />
            <SvgText x={sx(pl, 0) + 8} y={sy(pl, META_TAXI) - 6} fill={C_N} fontSize={11} fontWeight="800">meta $2.500</SvgText>
            {llegado && (
              <Line x1={sx(pl, 0)} y1={sy(pl, BAJADA)} x2={sx(pl, MAX_KM)} y2={sy(pl, BAJADA + POR_KM * MAX_KM)} stroke={C_M} strokeWidth={2.5} strokeDasharray="7 5" />
            )}
            {Array.from({ length: km + 1 }, (_, k) => (
              <Circle key={k} cx={sx(pl, k)} cy={sy(pl, BAJADA + POR_KM * k)} r={k === 0 ? 7 : 5.5}
                fill={k === 0 ? C_N : C_X} stroke={LIENZO} strokeWidth={2} />
            ))}
          </Svg>
        )}
      </View>
      <Text style={[styles.estado, llegado && { color: '#86efac' }]}>{estado}</Text>
      {llegado && <Resultado texto="Cobro = 300 · km + 700" />}
      <BotonMarca texto={km >= MAX_KM ? 'Fin del recorrido' : 'Avanzar 1 km'} icono="car-sport-outline" onPress={avanzar} deshabilitado={km >= MAX_KM} />
    </Tarjeta>
  );
}

// ─── Paso 1: sellar la boleta ───────────────────────────────────────────────────────────

type Clase = 'n' | 'm' | 'otro';
type Renglon = { concepto: string; monto: string; clase: Clase; pistas: Partial<Record<Clase, string>> };
type Boleta = {
  titulo: string;
  icono: keyof typeof Ionicons.glyphMap;
  unidad: string;
  m: number;
  n: number;
  cantidad: number;
  renglones: Renglon[];
};

const BOLETAS: Boleta[] = [
  {
    titulo: 'Feria · Peras',
    icono: 'basket-outline',
    unidad: 'kilo',
    m: 800,
    n: 200,
    cantidad: 3,
    renglones: [
      {
        concepto: 'Peras, el kilo', monto: '$800', clase: 'm',
        pistas: {
          n: 'Las peras se pagan otra vez por cada kilo: con 3 kilos pagas 3 veces $800. Lo que se repite es m.',
          otro: 'El precio por kilo sí es parte de la regla: es lo que se suma por cada kilo.',
        },
      },
      {
        concepto: 'Kilos que llevas', monto: '3', clase: 'otro',
        pistas: {
          n: 'El 3 es cuántos kilos llevas: es la x, el dato que cambia de cliente en cliente. No es un cobro.',
          m: 'El 3 es cuántos kilos llevas: es la x. m es el precio de cada kilo, no la cantidad de kilos.',
        },
      },
      {
        concepto: 'Bolsa reutilizable', monto: '$200', clase: 'n',
        pistas: {
          m: 'La bolsa se paga una sola vez, lleves 1 o 10 kilos. No se repite por kilo.',
          otro: 'La bolsa sí se cobra siempre, aunque lleves 0 kilos: es un monto fijo de la regla.',
        },
      },
      {
        concepto: 'Total a pagar', monto: '$2.600', clase: 'otro',
        pistas: {
          n: '$2.600 es lo que pagaste en total con 3 kilos: es el resultado f(3), no una pieza de la regla.',
          m: '$2.600 es lo que pagaste en total con 3 kilos: es el resultado f(3), no una pieza de la regla.',
        },
      },
    ],
  },
  {
    titulo: 'Plan de celular · Mes',
    icono: 'phone-portrait-outline',
    unidad: 'GB extra',
    m: 1000,
    n: 5000,
    cantidad: 4,
    renglones: [
      {
        concepto: 'Cargo fijo mensual', monto: '$5.000', clase: 'n',
        pistas: {
          m: 'El cargo fijo se paga una vez al mes, uses 0 o 10 GB extra. No se repite.',
          otro: 'El cargo fijo sí se cobra siempre: es el punto de partida de la cuenta.',
        },
      },
      {
        concepto: 'Total del mes', monto: '$9.000', clase: 'otro',
        pistas: {
          n: '$9.000 es la cuenta con 4 GB extra: es el resultado f(4), no una pieza de la regla.',
          m: '$9.000 es la cuenta con 4 GB extra: es el resultado f(4), no una pieza de la regla.',
        },
      },
      {
        concepto: 'Cada GB extra', monto: '$1.000', clase: 'm',
        pistas: {
          n: 'Si usas 2 GB extra pagas 2 veces $1.000: se repite por cada GB. Eso es m.',
          otro: 'El precio por GB sí es parte de la regla: es lo que se suma por cada GB extra.',
        },
      },
      {
        concepto: 'GB extra usados', monto: '4', clase: 'otro',
        pistas: {
          n: 'El 4 es cuántos GB extra usaste: es la x, lo que cambia cada mes. No es un cobro.',
          m: 'El 4 es cuántos GB extra usaste: es la x. m es lo que cuesta cada GB, no cuántos usaste.',
        },
      },
    ],
  },
];

const SELLOS: { id: Clase; texto: (u: string) => string; corto: string; tono: Tono; color: string }[] = [
  { id: 'n', texto: () => 'Se paga una vez', corto: 'n · una vez', tono: T_N, color: C_N },
  { id: 'm', texto: (u) => `Se cobra por cada ${u}`, corto: 'm · por cada', tono: T_M, color: C_M },
  { id: 'otro', texto: () => 'Ni m ni n', corto: 'ni m ni n', tono: T_S, color: '#94a3b8' },
];

export function EscenaFuncionLinealBoleta({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultimaB = BOLETAS.length - 1;
  const [b, setB] = useState(acertado ? ultimaB : 0);
  const [i, setI] = useState(acertado ? BOLETAS[ultimaB].renglones.length : 0);
  const terminado = useRef(acertado);

  const boleta = BOLETAS[b] ?? BOLETAS[0];
  const lista = i >= boleta.renglones.length;
  const actual = boleta.renglones[Math.min(i, boleta.renglones.length - 1)];
  const hechos = boleta.renglones.slice(0, i);
  const mPuesto = hechos.some((r) => r.clase === 'm') ? boleta.m : null;
  const nPuesto = hechos.some((r) => r.clase === 'n') ? boleta.n : null;

  const sellar = (c: Clase) => {
    const bo = BOLETAS[b];
    const r = bo?.renglones[i];
    if (!bo || !r || terminado.current) return;
    if (c !== r.clase) {
      onError(r.pistas[c] ?? '');
      return;
    }
    const n = i + 1;
    setI(n);
    if (n === bo.renglones.length && b === BOLETAS.length - 1) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setB((x) => x + 1);
    setI(0);
  };

  return (
    <Tarjeta logrado={lista && b === ultimaB}>
      <Text style={styles.progreso}>Boleta {b + 1} de {BOLETAS.length}</Text>
      <View style={styles.boleta}>
        <View style={styles.boletaCabeza}>
          <Ionicons name={boleta.icono} size={18} color="#0f172a" />
          <Text style={styles.boletaTitulo}>{boleta.titulo}</Text>
        </View>
        {boleta.renglones.map((r, k) => {
          const sello = SELLOS.find((s) => s.id === r.clase);
          const activo = k === i;
          return (
            <View key={r.concepto} style={[styles.renglon, activo && styles.renglonActivo]}>
              <View style={styles.renglonTexto}>
                <Text style={[styles.renglonConcepto, activo && { color: '#4c1d95' }]}>{activo ? '▸ ' : ''}{r.concepto}</Text>
                <Text style={styles.renglonMonto}>{r.monto}</Text>
              </View>
              {k < i && sello && (
                <Animated.View entering={ZoomIn.duration(220).reduceMotion(RM)} style={[styles.sello, { borderColor: sello.color }]}>
                  <Text style={[styles.selloTxt, { color: sello.tono.base }]}>{sello.corto}</Text>
                </Animated.View>
              )}
            </View>
          );
        })}
        <View style={styles.boletaPie} />
      </View>
      <FormulaFichas m={mPuesto} n={nPuesto} />
      {lista ? (
        <>
          <Resultado texto={`${formula(boleta.m, boleta.n, true)} · con ${boleta.cantidad}: ${miles(boleta.m)} · ${boleta.cantidad} + ${miles(boleta.n)} = ${miles(boleta.m * boleta.cantidad + boleta.n)} ✓`} />
          {b < ultimaB && <BotonMarca texto="Siguiente boleta" icono="arrow-forward" onPress={siguiente} />}
        </>
      ) : (
        <>
          <Text style={styles.nota}>¿Cómo entra «{actual.concepto}» en la regla?</Text>
          <View style={styles.sellos}>
            {SELLOS.map((s) => (
              <Pressable key={s.id} onPress={() => sellar(s.id)} accessibilityRole="button" accessibilityLabel={s.texto(boleta.unidad)}
                style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}>
                <Pieza tono={s.tono}>
                  <Text style={styles.selloBoton}>{s.texto(boleta.unidad)}</Text>
                </Pieza>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: el punto rebelde ───────────────────────────────────────────────────────────

const XS = [0, 1, 2, 3, 4];
const Y_MAX_REB = 16;
const RONDAS_REBELDE = [
  { m: 3, n: 2, rebelde: 3, falso: 12 },
  { m: -2, n: 10, rebelde: 1, falso: 9 },
];

export function EscenaFuncionLinealRebelde({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_REBELDE.length - 1;
  const inicial = RONDAS_REBELDE[acertado ? ultima : 0];
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [fase, setFase] = useState<'buscar' | 'arrastrar' | 'bien'>(acertado ? 'bien' : 'buscar');
  const [valor, setValor] = useState(acertado ? inicial.m * inicial.rebelde + inicial.n : inicial.falso);
  const terminado = useRef(acertado);
  const valorSV = useSharedValue(valor);
  const inicioY = useSharedValue(0);
  const inicioV = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const r = RONDAS_REBELDE[ronda] ?? RONDAS_REBELDE[0];
  const valores = XS.map((x) => (x === r.rebelde ? valor : r.m * x + r.n));
  const saltos = valores.slice(1).map((v, k) => v - valores[k]);
  const pl = crearPlano(ancho, 0, 4, 0, Y_MAX_REB, 200, 30);
  const uy = pl.uy;

  const elegirFila = (k: number) => {
    const rr = RONDAS_REBELDE[ronda];
    if (!rr || fase !== 'buscar') return;
    if (k === rr.rebelde) {
      setFase('arrastrar');
      return;
    }
    if (Math.abs(k - rr.rebelde) === 1) {
      onError('Ese valor está al lado del problema, pero si lo cambias uno de los saltos sigue roto. Busca el valor que descuadra los dos saltos que lo rodean.');
      return;
    }
    onError(k === 0
      ? 'f(0) es el punto de partida. Compara los saltos de la tabla: ¿dónde dejan de ser iguales?'
      : `Los saltos que rodean a x = ${k} son iguales a los demás. Busca dónde los saltos cambian.`);
  };

  const mover = (v: number) => setValor(v);
  const pan = Gesture.Pan()
    .enabled(fase === 'arrastrar')
    .activeOffsetY([-3, 3])
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicioY.set(e.y);
      inicioV.set(valorSV.get());
    })
    .onUpdate((e) => {
      const v = Math.max(0, Math.min(Y_MAX_REB, inicioV.get() + Math.round((inicioY.get() - e.y) / uy)));
      if (v !== valorSV.get()) {
        valorSV.set(v);
        scheduleOnRN(mover, v);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const ajustar = (d: number) => {
    const v = Math.max(0, Math.min(Y_MAX_REB, valor + d));
    valorSV.set(v);
    setValor(v);
  };

  const comprobar = () => {
    const rr = RONDAS_REBELDE[ronda];
    if (!rr || terminado.current) return;
    const correcto = rr.m * rr.rebelde + rr.n;
    if (valor !== correcto) {
      const antes = valor - (rr.m * (rr.rebelde - 1) + rr.n);
      const despues = rr.m * (rr.rebelde + 1) + rr.n - valor;
      onError(`Con ${valor}, los saltos de los lados quedan ${fmtSalto(antes)} y ${fmtSalto(despues)}. En una función lineal todos los saltos son iguales.`);
      return;
    }
    setFase('bien');
    if (ronda === ultima) {
      terminado.current = true;
      onCompletado();
    }
  };

  const siguiente = () => {
    const sig = RONDAS_REBELDE[ronda + 1];
    if (!sig) return;
    setRonda(ronda + 1);
    setFase('buscar');
    setValor(sig.falso);
    valorSV.set(sig.falso);
  };

  const bien = fase === 'bien';
  const nota = fase === 'buscar'
    ? 'Un valor de la tabla no sigue el patrón. Mira los saltos y toca el valor rebelde.'
    : fase === 'arrastrar'
      ? 'Arrastra el punto ámbar hacia arriba o abajo hasta que todos los saltos sean iguales.'
      : '';

  return (
    <Tarjeta logrado={bien && ronda === ultima}>
      <Text style={styles.progreso}>Tabla {ronda + 1} de {RONDAS_REBELDE.length}</Text>
      <View style={styles.tabla}>
        <View style={styles.tablaFila}>
          <Text style={[styles.tablaRotulo, { color: C_X }]}>x</Text>
          {XS.map((x) => (
            <Text key={x} style={[styles.tablaCelda, { color: C_X }]}>{x}</Text>
          ))}
        </View>
        <View style={styles.tablaFila}>
          <Text style={styles.tablaRotulo}>f(x)</Text>
          {XS.map((x, k) => {
            const esRebelde = x === r.rebelde && fase !== 'buscar';
            return (
              <Pressable key={x} onPress={() => elegirFila(k)} disabled={fase !== 'buscar'} accessibilityRole="button"
                accessibilityLabel={`f de ${x} igual ${valores[k]}`}
                style={({ pressed }) => [styles.tablaValor, esRebelde && styles.tablaRebelde, bien && styles.tablaBien,
                  { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
                <Text style={styles.tablaValorTxt}>{valores[k]}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.saltosFila}>
          <Text style={styles.tablaRotulo}>salto</Text>
          <View style={styles.saltos}>
            {saltos.map((s, k) => {
              const roto = fase !== 'buscar' && s !== r.m;
              return (
                <View key={k} style={[styles.salto, roto && styles.saltoRoto, bien && styles.saltoBien]}>
                  <Text style={[styles.saltoTxt, roto && { color: C_ERR }, bien && { color: C_OK }]}>{fmtSalto(s)}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View onLayout={onLayout} style={{ height: pl.alto || 200 }} accessible accessibilityLabel="Gráfico: arrastra el punto rebelde">
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Ejes pl={pl} ancho={ancho} pasoY={2} cadaY={4} rotuloX="x" rotuloY="f(x)" />
                {bien && (
                  <Line x1={sx(pl, 0)} y1={sy(pl, r.n)} x2={sx(pl, 4)} y2={sy(pl, r.m * 4 + r.n)} stroke={C_OK} strokeWidth={2.5} />
                )}
                {XS.map((x, k) => {
                  const esRebelde = x === r.rebelde && fase === 'arrastrar';
                  return (
                    <Circle key={x} cx={sx(pl, x)} cy={sy(pl, valores[k])} r={esRebelde ? 17 : 0} fill={C_N} opacity={0.22} />
                  );
                })}
                {XS.map((x, k) => {
                  const esRebelde = x === r.rebelde && fase === 'arrastrar';
                  return (
                    <Circle key={`p${x}`} cx={sx(pl, x)} cy={sy(pl, valores[k])} r={esRebelde ? 8.5 : 6}
                      fill={bien ? C_OK : esRebelde ? C_N : C_X} stroke={esRebelde ? '#fff' : LIENZO} strokeWidth={2} />
                  );
                })}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {nota ? <Text style={styles.nota}>{nota}</Text> : null}
      {fase === 'arrastrar' && (
        <View style={styles.filaBotones}>
          <View style={styles.flechas}>
            <BotonMarca texto="" icono="arrow-down" compacto accesible="Bajar el punto rebelde" onPress={() => ajustar(-1)} />
            <BotonMarca texto="" icono="arrow-up" compacto accesible="Subir el punto rebelde" onPress={() => ajustar(1)} />
          </View>
          <View style={{ flex: 1 }}>
            <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} />
          </View>
        </View>
      )}
      {bien && (
        <Resultado texto={`Salto constante ${fmtSalto(r.m)} → m = ${fmt(r.m)} · en x = 0 vale ${r.n} → n = ${r.n} · ${formula(r.m, r.n)}`} />
      )}
      {bien && ronda < ultima && <BotonMarca texto="Siguiente tabla" icono="arrow-forward" onPress={siguiente} />}
    </Tarjeta>
  );
}

// ─── Paso 3: dos clavos y un elástico ───────────────────────────────────────────────────

type Punto = { x: number; y: number };
const C_XMAX = 5;
const C_YMAX = 8;
const RONDAS_CLAVOS: {
  historia: string;
  icono: keyof typeof Ionicons.glyphMap;
  m: number;
  n: number;
  porCada: string;
  rotuloX: string;
  rotuloY: string;
  resultado: string;
}[] = [
  {
    historia: 'Una alcancía ya tiene $2 mil y cada semana le agregas $1 mil.',
    icono: 'wallet-outline', m: 1, n: 2, porCada: 'semana', rotuloX: 'semanas', rotuloY: 'miles de $',
    resultado: 'm = 1 es positiva: la recta sube 1 por cada semana.',
  },
  {
    historia: 'Un bidón tiene 6 litros de agua y pierde 2 litros por hora.',
    icono: 'water-outline', m: -2, n: 6, porCada: 'hora', rotuloX: 'horas', rotuloY: 'litros',
    resultado: 'm = −2 es negativa: la recta baja 2 por cada hora.',
  },
  {
    historia: 'Arriendas una bicicleta por $3 mil el día, sin importar cuántas horas la uses.',
    icono: 'bicycle-outline', m: 0, n: 3, porCada: 'hora', rotuloX: 'horas', rotuloY: 'miles de $',
    resultado: 'm = 0: el precio no cambia con las horas y la recta queda horizontal.',
  },
];

/** Tramo visible de y = mx + n dentro de 0 ≤ x ≤ 5 y 0 ≤ y ≤ 8. */
function extremoDerecho(m: number, n: number): Punto {
  if (m === 0) return { x: C_XMAX, y: n };
  const xTope = m > 0 ? (C_YMAX - n) / m : (0 - n) / m;
  const x = Math.min(C_XMAX, xTope);
  return { x, y: m * x + n };
}

export function EscenaFuncionLinealClavos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_CLAVOS.length - 1;
  const inicial = RONDAS_CLAVOS[acertado ? ultima : 0];
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [clavo1, setClavo1] = useState<Punto | null>(acertado ? { x: 0, y: inicial.n } : null);
  const [clavo2, setClavo2] = useState<Punto | null>(acertado ? { x: 1, y: inicial.n + inicial.m } : null);
  const tension = useSharedValue(acertado ? 1 : 0);

  const r = RONDAS_CLAVOS[ronda] ?? RONDAS_CLAVOS[0];
  const pl = crearPlano(ancho, 0, C_XMAX, 0, C_YMAX, 220, 28);
  const listo = clavo2 !== null;

  const tocar = (lx: number, ly: number) => {
    const rr = RONDAS_CLAVOS[ronda];
    if (!rr || clavo2 || pl.ux <= 0) return;
    const p = {
      x: Math.max(0, Math.min(C_XMAX, Math.round((lx - pl.ox) / pl.ux))),
      y: Math.max(0, Math.min(C_YMAX, Math.round((pl.oy - ly) / pl.uy))),
    };
    if (!clavo1) {
      if (p.x !== 0) {
        onError('El primer clavo va en x = 0, sobre el eje vertical: es lo que hay al comienzo, antes de que pase el tiempo.');
        return;
      }
      if (p.y !== rr.n) {
        onError(p.y === rr.m && rr.m !== rr.n
          ? `${fmt(rr.m)} es m: lo que cambia por cada ${rr.porCada}. Al comienzo (x = 0) la función vale n, el número suelto.`
          : 'Reemplaza x = 0 en la fórmula: el término con x se anula. ¿Qué número queda?');
        return;
      }
      setClavo1(p);
      return;
    }
    if (p.x !== 1) {
      onError(`Avanza solo 1 a la derecha desde el primer clavo: m dice cuánto cambia por cada 1 ${rr.porCada}.`);
      return;
    }
    if (p.y !== rr.n + rr.m) {
      if (rr.m === 0) onError('m = 0: pasar una hora no cambia nada. El segundo clavo queda a la misma altura que el primero.');
      else if (p.y === rr.n - rr.m) onError(rr.m < 0 ? 'm es negativa: desde el primer clavo la recta baja, no sube.' : 'm es positiva: desde el primer clavo la recta sube, no baja.');
      else if (p.y === rr.m) onError('Contaste desde 0. Parte desde la altura del primer clavo y súmale m.');
      else onError(`Desde el primer clavo, avanza 1 a la derecha y cambia lo que dice m (${fmt(rr.m)}).`);
      return;
    }
    setClavo2(p);
    tension.set(withTiming(1, { duration: 650, easing: EASE, reduceMotion: RM }));
    // clavo2 ya puesto corta la función arriba: esto solo corre una vez por ronda.
    if (ronda === ultima) onCompletado();
  };

  const tap = Gesture.Tap()
    .enabled(!listo)
    .onEnd((e) => {
      scheduleOnRN(tocar, e.x, e.y);
    });

  const siguiente = () => {
    setRonda(ronda + 1);
    setClavo1(null);
    setClavo2(null);
    tension.set(0);
  };

  const ext = extremoDerecho(r.m, r.n);
  const desde = { x: sx(pl, 1), y: sy(pl, r.n + r.m) };
  const hasta = { x: sx(pl, ext.x), y: sy(pl, ext.y) };
  const propsElastico = useAnimatedProps(() => ({
    x2: desde.x + (hasta.x - desde.x) * tension.get(),
    y2: desde.y + (hasta.y - desde.y) * tension.get(),
  }));

  const estado = listo
    ? ''
    : !clavo1
      ? 'Toca la cuadrícula: el primer clavo va donde está todo al comienzo (x = 0).'
      : `Ahora el segundo clavo: ¿cuánto hay después de 1 ${r.porCada}?`;

  return (
    <Tarjeta logrado={listo && ronda === ultima}>
      <Text style={styles.progreso}>Historia {ronda + 1} de {RONDAS_CLAVOS.length}</Text>
      <View style={styles.historia}>
        <Ionicons name={r.icono} size={22} color={C_X} />
        <Text style={styles.historiaTxt}>{r.historia}</Text>
      </View>
      <FormulaFichas m={r.m} n={r.n} />
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={tap}>
          <View onLayout={onLayout} style={{ height: pl.alto || 220 }} accessible accessibilityLabel="Cuadrícula para clavar los clavos">
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Ejes pl={pl} ancho={ancho} pasoY={1} cadaY={1} rotuloX={r.rotuloX} rotuloY={r.rotuloY} />
                {Array.from({ length: C_XMAX + 1 }, (_, x) =>
                  Array.from({ length: C_YMAX + 1 }, (__, y) => (
                    <Circle key={`${x}-${y}`} cx={sx(pl, x)} cy={sy(pl, y)} r={2} fill="#334155" />
                  )),
                )}
                {listo && clavo1 && (
                  <>
                    <Line x1={sx(pl, 0)} y1={sy(pl, r.n)} x2={desde.x} y2={desde.y} stroke={C_M} strokeWidth={4} strokeLinecap="round" />
                    <AnimatedLine animatedProps={propsElastico} x1={desde.x} y1={desde.y} stroke={C_M} strokeWidth={3} strokeLinecap="round" />
                    <SvgText x={desde.x + 10} y={desde.y + (r.m > 0 ? 18 : -10)} fill={C_M} fontSize={12} fontWeight="900">
                      {`m = ${fmt(r.m)}`}
                    </SvgText>
                  </>
                )}
                {clavo1 && (
                  <>
                    <Circle cx={sx(pl, 0)} cy={sy(pl, clavo1.y)} r={8} fill={C_N} stroke="#fff" strokeWidth={2} />
                    <SvgText x={sx(pl, 0) + 12} y={sy(pl, clavo1.y) - 9} fill={C_N} fontSize={12} fontWeight="900">{`n = ${r.n}`}</SvgText>
                  </>
                )}
                {clavo2 && <Circle cx={desde.x} cy={desde.y} r={8} fill={C_M} stroke="#fff" strokeWidth={2} />}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      {estado ? <Text style={styles.nota}>{estado}</Text> : null}
      {listo && <Resultado texto={r.resultado} />}
      {listo && ronda < ultima && <BotonMarca texto="Siguiente historia" icono="arrow-forward" onPress={siguiente} />}
    </Tarjeta>
  );
}

// ─── Paso 4: bajar la recta al origen ───────────────────────────────────────────────────

const M_ORIGEN = 2;
const N_ORIGEN = 3;
const N_MIN = -4;
const N_MAX = 6;
const XS_ORIGEN = [0, 1, 2, 3];

export function EscenaFuncionLinealOrigen({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [n, setN] = useState(acertado ? 0 : N_ORIGEN);
  const [fase, setFase] = useState<'mover' | 'pregunta' | 'bien'>(acertado ? 'bien' : 'mover');
  const [elegida, setElegida] = useState<number | null>(acertado ? 1 : null);
  const [aviso, setAviso] = useState('');
  const terminado = useRef(acertado);
  const nSV = useSharedValue(n);
  const inicioY = useSharedValue(0);
  const inicioN = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const pl = crearPlano(ancho, 0, 4, -4, 12, 220, 30);
  const uy = pl.uy;

  const soltar = (v: number) => {
    if (v === 0) {
      setFase('pregunta');
      setAviso('');
    } else setAviso(v > 0 ? `Todavía corta el eje vertical en ${v}. Baja más.` : `Te pasaste: ahora corta el eje vertical en ${fmt(v)}, bajo el origen.`);
  };
  const mover = (v: number) => setN(v);
  const pan = Gesture.Pan()
    .enabled(fase === 'mover')
    .activeOffsetY([-3, 3])
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicioY.set(e.y);
      inicioN.set(nSV.get());
    })
    .onUpdate((e) => {
      const v = Math.max(N_MIN, Math.min(N_MAX, inicioN.get() + Math.round((inicioY.get() - e.y) / uy)));
      if (v !== nSV.get()) {
        nSV.set(v);
        scheduleOnRN(mover, v);
      }
    })
    .onEnd(() => {
      scheduleOnRN(soltar, nSV.get());
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const ajustar = (d: number) => {
    if (fase !== 'mover') return;
    const v = Math.max(N_MIN, Math.min(N_MAX, n + d));
    nSV.set(v);
    setN(v);
    soltar(v);
  };

  const responder = (i: number) => {
    if (terminado.current) return;
    setElegida(i);
    if (i !== 1) {
      onError('Con matrícula, la recta corta el eje vertical en 3: aunque tomes 0 clases pagas $3 mil. Eso es afín (n ≠ 0).');
      return;
    }
    terminado.current = true;
    setFase('bien');
    onCompletado();
  };

  const cambio = n - N_ORIGEN;
  const extremo = (b: number) => {
    const x = Math.min(4, (12 - b) / M_ORIGEN);
    return { x, y: M_ORIGEN * x + b };
  };
  const eOrig = extremo(N_ORIGEN);
  const eAhora = extremo(n);

  return (
    <Tarjeta logrado={fase === 'bien'}>
      <EtiquetaSimulacion texto="Simulación educativa · precios ficticios" />
      <Text style={styles.enunciado}>
        Clases de natación: <Text style={{ color: C_N }}>$3 mil de matrícula</Text> y <Text style={{ color: C_M }}>$2 mil por clase</Text>. Este mes no cobran matrícula.
      </Text>
      <Text style={styles.grande}>{formula(M_ORIGEN, n)}</Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View onLayout={onLayout} style={{ height: pl.alto || 220 }} accessible accessibilityLabel="Plano: arrastra la recta hacia arriba o abajo">
            {ancho > 0 && (
              <Svg width={ancho} height={pl.alto}>
                <Ejes pl={pl} ancho={ancho} pasoY={2} cadaY={4} rotuloX="clases" rotuloY="miles de $" />
                <Line x1={sx(pl, 0)} y1={sy(pl, N_ORIGEN)} x2={sx(pl, eOrig.x)} y2={sy(pl, eOrig.y)} stroke="#64748b" strokeWidth={2} strokeDasharray="6 5" />
                <SvgText x={sx(pl, 2.6)} y={sy(pl, M_ORIGEN * 2.6 + N_ORIGEN) - 12} fill="#94a3b8" fontSize={11} fontWeight="800" textAnchor="middle">con matrícula</SvgText>
                <Line x1={sx(pl, 0)} y1={sy(pl, n)} x2={sx(pl, eAhora.x)} y2={sy(pl, eAhora.y)} stroke={fase === 'bien' ? C_OK : C_M} strokeWidth={4} strokeLinecap="round" />
                <Circle cx={sx(pl, 0)} cy={sy(pl, 0)} r={7} fill="none" stroke="#e2e8f0" strokeWidth={1.5} strokeDasharray="3 3" />
                {fase === 'mover' && <Circle cx={sx(pl, 0)} cy={sy(pl, n)} r={17} fill={C_N} opacity={0.22} />}
                <Circle cx={sx(pl, 0)} cy={sy(pl, n)} r={7.5} fill={C_N} stroke="#fff" strokeWidth={2} />
                <SvgText x={sx(pl, 0) + 12} y={sy(pl, n) + (n >= -2 ? 18 : -10)} fill={C_N} fontSize={12} fontWeight="900">{`n = ${fmt(n)}`}</SvgText>
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.tabla}>
        <View style={styles.tablaFila}>
          <Text style={[styles.tablaRotulo, { color: C_X }]}>clases</Text>
          {XS_ORIGEN.map((x) => (
            <Text key={x} style={[styles.tablaCelda, { color: C_X }]}>{x}</Text>
          ))}
        </View>
        <View style={styles.tablaFila}>
          <Text style={styles.tablaRotulo}>antes</Text>
          {XS_ORIGEN.map((x) => (
            <Text key={x} style={[styles.tablaCelda, { color: colors.textMuted }]}>{M_ORIGEN * x + N_ORIGEN}</Text>
          ))}
        </View>
        <View style={styles.tablaFila}>
          <Text style={styles.tablaRotulo}>ahora</Text>
          {XS_ORIGEN.map((x) => (
            <View key={x} style={styles.tablaCeldaVista}>
              <Text style={styles.tablaValorTxt}>{fmt(M_ORIGEN * x + n)}</Text>
              {cambio !== 0 && <Text style={[styles.cambioTxt, { color: cambio < 0 ? C_X : C_N }]}>{fmtSalto(cambio)}</Text>}
            </View>
          ))}
        </View>
      </View>
      {fase === 'mover' && (
        <>
          <Text style={[styles.nota, aviso ? { color: C_N } : null]}>
            {aviso || 'Arrastra la recta hacia abajo hasta quitarle la matrícula.'}
          </Text>
          <View style={styles.flechasCentro}>
            <BotonMarca texto="" icono="arrow-down" compacto accesible="Bajar la recta" onPress={() => ajustar(-1)} />
            <BotonMarca texto="" icono="arrow-up" compacto accesible="Subir la recta" onPress={() => ajustar(1)} />
          </View>
        </>
      )}
      {fase !== 'mover' && (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.pregunta}>
          <Text style={styles.nota}>
            Todos los valores bajaron 3 y la inclinación no cambió. Una función lineal pasa por el origen (0, 0); una afín, no. ¿Cuál es lineal?
          </Text>
          <Segmentado opciones={['Con matrícula', 'Sin matrícula']} elegida={elegida} onElegir={responder} color={C_M} />
        </Animated.View>
      )}
      {fase === 'bien' && (
        <Resultado texto="Sin matrícula: f(x) = 2x, lineal. Con matrícula: f(x) = 2x + 3, afín. n solo sube o baja la recta." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico final ──────────────────────────────────────────────────────────────────────

function MiniRecta({ titulo, nota, y1, y2, color }: { titulo: string; nota: string; y1: number; y2: number; color: string }) {
  return (
    <View style={styles.mini}>
      <Text style={[styles.miniTitulo, { color }]}>{titulo}</Text>
      <Svg width="100%" height={64} viewBox="0 0 100 64">
        <Rect x={0} y={0} width={100} height={64} rx={8} fill={LIENZO} />
        <Line x1={14} y1={6} x2={14} y2={58} stroke="#475569" strokeWidth={1.5} />
        <Line x1={8} y1={52} x2={94} y2={52} stroke="#475569" strokeWidth={1.5} />
        <Line x1={14} y1={y1} x2={92} y2={y2} stroke={color} strokeWidth={3} strokeLinecap="round" />
        <Circle cx={14} cy={y1} r={4.5} fill={C_N} />
      </Svg>
      <Text style={styles.miniNota}>{nota}</Text>
    </View>
  );
}

export function GraficoFuncionLineal() {
  return (
    <Tarjeta logrado>
      <FormulaFichas m="m" n="n" />
      <View style={styles.leyenda}>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_M, fontWeight: '900' }}>m</Text> = cuánto cambia por cada 1 de x</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_N, fontWeight: '900' }}>n</Text> = el valor en x = 0 (punto ámbar)</Text>
      </View>
      <View style={styles.miniGrilla} accessible
        accessibilityLabel="Si m es positiva la recta sube, si es negativa baja y si es cero queda horizontal. n es donde corta el eje vertical.">
        <MiniRecta titulo="m > 0" nota="sube" y1={40} y2={12} color={C_M} />
        <MiniRecta titulo="m < 0" nota="baja" y1={14} y2={46} color={C_X} />
        <MiniRecta titulo="m = 0" nota="horizontal" y1={30} y2={30} color="#94a3b8" />
      </View>
      <Text style={styles.nota}>Si n = 0 pasa por el origen y es lineal; si n ≠ 0 es afín.</Text>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  enunciado: { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  nota: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  estado: { color: colors.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  grande: { color: colors.text, fontSize: 26, fontWeight: '900', textAlign: 'center' },
  pieza: {
    minWidth: 48, minHeight: 46, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2 },
  piezaTxt: { color: '#fff', fontSize: 19, fontWeight: '900' },
  formula: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' },
  formulaTxt: { color: colors.text, fontSize: 22, fontWeight: '900' },
  hueco: {
    width: 56, height: 46, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: '#64748b',
    alignItems: 'center', justifyContent: 'center',
  },
  huecoTxt: { color: colors.textMuted, fontSize: 22, fontWeight: '900' },
  // Taxímetro
  taximetro: {
    alignSelf: 'center', minWidth: '70%', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 14,
    backgroundColor: '#020617', borderWidth: 2, borderColor: '#334155',
  },
  taxiKm: { color: colors.textMuted, fontSize: 13, fontWeight: '800' },
  taxiMonto: { color: C_OK, fontSize: 34, fontWeight: '900', fontVariant: ['tabular-nums'] },
  chipSuma: {
    position: 'absolute', right: 10, top: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
    backgroundColor: 'rgba(167,139,250,0.2)', borderWidth: 1, borderColor: C_M,
  },
  chipSumaTxt: { color: '#ddd6fe', fontSize: 12, fontWeight: '900' },
  calle: { height: 56, justifyContent: 'center' },
  lineaCalle: { position: 'absolute', left: 0, right: 0, top: 46, height: 4, borderRadius: 2, backgroundColor: '#334155' },
  marcaKm: { position: 'absolute', top: 44, width: 2, height: 8, backgroundColor: '#64748b' },
  taxi: { position: 'absolute', left: 0, top: 0 },
  // Boleta
  boleta: { backgroundColor: '#f8fafc', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, gap: 2 },
  boletaCabeza: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingBottom: 6, marginBottom: 2,
    borderBottomWidth: 1.5, borderStyle: 'dashed', borderBottomColor: '#94a3b8',
  },
  boletaTitulo: { color: '#0f172a', fontSize: 15, fontWeight: '900' },
  renglon: { minHeight: 44, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, justifyContent: 'center' },
  renglonActivo: { backgroundColor: '#ede9fe' },
  renglonTexto: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  renglonConcepto: { flex: 1, color: '#334155', fontSize: 14.5, fontWeight: '700' },
  renglonMonto: { color: '#0f172a', fontSize: 15.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  sello: {
    alignSelf: 'flex-end', marginTop: 2, paddingHorizontal: 8, paddingVertical: 1, borderRadius: 6, borderWidth: 2,
    transform: [{ rotate: '-4deg' }],
  },
  selloTxt: { fontSize: 12, fontWeight: '900', letterSpacing: 0.3 },
  boletaPie: { marginTop: 4, borderBottomWidth: 1.5, borderStyle: 'dashed', borderBottomColor: '#94a3b8' },
  sellos: { gap: 8 },
  selloBoton: { color: '#fff', fontSize: 15.5, fontWeight: '900', textAlign: 'center' },
  // Tabla
  tabla: { backgroundColor: LIENZO, borderRadius: 14, padding: 10, gap: 6 },
  tablaFila: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tablaRotulo: { width: 46, color: colors.textSecondary, fontSize: 13, fontWeight: '900' },
  tablaCelda: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '900' },
  tablaCeldaVista: { flex: 1, alignItems: 'center' },
  tablaValor: {
    flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#172036', borderWidth: 1.5, borderColor: '#334155',
  },
  tablaRebelde: { borderColor: C_N, backgroundColor: 'rgba(251,191,36,0.16)' },
  tablaBien: { borderColor: 'rgba(74,222,128,0.6)' },
  tablaValorTxt: { color: colors.text, fontSize: 16, fontWeight: '900', fontVariant: ['tabular-nums'] },
  cambioTxt: { fontSize: 11.5, fontWeight: '900' },
  saltosFila: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  saltos: { flex: 1, flexDirection: 'row', gap: 4, paddingHorizontal: '8%' },
  salto: {
    flex: 1, alignItems: 'center', paddingVertical: 3, borderRadius: 999, backgroundColor: '#172036', borderWidth: 1, borderColor: '#334155',
  },
  saltoRoto: { borderColor: C_ERR, backgroundColor: 'rgba(248,113,113,0.12)' },
  saltoBien: { borderColor: 'rgba(74,222,128,0.6)', backgroundColor: 'rgba(74,222,128,0.1)' },
  saltoTxt: { color: colors.textSecondary, fontSize: 13, fontWeight: '900' },
  filaBotones: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flechas: { flexDirection: 'row', gap: 8 },
  flechasCentro: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  // Clavos
  historia: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12,
    backgroundColor: 'rgba(34,211,238,0.08)', borderWidth: 1, borderColor: 'rgba(34,211,238,0.3)',
  },
  historiaTxt: { flex: 1, color: colors.text, fontSize: 14.5, fontWeight: '700', lineHeight: 20 },
  pregunta: { gap: 10 },
  // Gráfico
  leyenda: { gap: 2, alignItems: 'center' },
  leyendaTxt: { color: colors.textSecondary, fontSize: 13.5 },
  miniGrilla: { flexDirection: 'row', gap: 8 },
  mini: { flex: 1, gap: 3, alignItems: 'center' },
  miniTitulo: { fontSize: 14, fontWeight: '900' },
  miniNota: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
});
