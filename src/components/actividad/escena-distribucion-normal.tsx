import { useEffect, useRef, useState } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { BotonMarca, EtiquetaSimulacion, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L46 · Distribución normal con «los puntajes del ensayo».
 * Una pregunta por momento; la tarea va primero y el resumen al acertar.
 * - Intro: tablero de clavos (Galton). Se predice el casillero con más bolitas, caen 100 y aparece la campana.
 * - Paso 1: tres campanas en el mismo eje; cada curso (μ, σ) se empareja con la suya.
 * - Paso 2: fichas 34% / 13,5% / 2,35% en la mitad derecha, espejo a la izquierda → 68% y 95%.
 * - Paso 3: con N(60, 10) se pintan las franjas de «entre 50 y 80» (81,5%) y se resta para «más de 70» (16%).
 * - Paso 4: la regla de puntajes se corre (− μ) y se encoge (÷ σ) hasta volverse la regla Z.
 * - Paso 5: Ana en química (80; 70; 5) e historia (90; 75; 15): gana el Z mayor, no la nota mayor.
 */

const colors = Colors.dark;
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_CYAN = '#22d3ee';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;
const fmt = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');

// ─── Campana estándar (eje en unidades de σ) ─────────────────────────────────────────────

const VB_W = 300;
const VB_H = 108;
const BASE = 100;
const AMP = 78;
/** Porcentaje de cada franja de 1σ, de izquierda (μ − 3σ) a derecha (μ + 3σ). */
const FRANJAS = [2.35, 13.5, 34, 34, 13.5, 2.35];
const ROTULOS = ['2,35%', '13,5%', '34%', '34%', '13,5%', '2,35%'];

const xz = (z: number) => 150 + z * 40;
const yz = (z: number) => BASE - AMP * Math.exp(-(z * z) / 2);

function puntosCurva(a: number, b: number, pasos = 36): string {
  const pts: string[] = [];
  for (let i = 0; i <= pasos; i++) {
    const z = a + ((b - a) * i) / pasos;
    pts.push(`${xz(z).toFixed(1)} ${yz(z).toFixed(1)}`);
  }
  return pts.join(' L ');
}
const CURVA = `M ${puntosCurva(-3.6, 3.6, 90)}`;
const franjaPath = (i: number) => `M ${xz(i - 3)} ${BASE} L ${puntosCurva(i - 3, i - 2)} L ${xz(i - 2)} ${BASE} Z`;

/** Campana N(μ, σ) dibujada en franjas de 1σ. Las franjas se pueden tocar si hay `onFranja`. */
function Campana({
  pintadas = [],
  colorPintada = C_VIOLET,
  suaves = [],
  apagadas = [],
  rotulos,
  marcas,
  onFranja,
  bandera,
  etiquetaFranja = (i) => `Franja ${i + 1}`,
}: {
  pintadas?: number[];
  colorPintada?: string;
  suaves?: number[];
  apagadas?: number[];
  rotulos?: (string | null)[];
  marcas?: string[];
  onFranja?: (i: number) => void;
  bandera?: { z: number; texto: string; color?: string };
  etiquetaFranja?: (i: number) => string;
}) {
  return (
    <View style={styles.campanaCaja}>
      <View style={{ width: '100%', aspectRatio: VB_W / VB_H }}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`}>
          {FRANJAS.map((_, i) => {
            const on = pintadas.includes(i);
            const suave = suaves.includes(i);
            const off = apagadas.includes(i);
            return (
              <Path
                key={i}
                d={franjaPath(i)}
                fill={on ? colorPintada : suave ? '#64748b' : '#1e293b'}
                fillOpacity={on ? 0.75 : suave ? 0.6 : off ? 0.25 : 0.7}
                stroke="#334155"
                strokeWidth={1}
              />
            );
          })}
          <Path d={CURVA} fill="none" stroke="#f8fafc" strokeWidth={2.2} />
          <Line x1={6} y1={BASE} x2={294} y2={BASE} stroke="#64748b" strokeWidth={1.4} />
          {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
            <Line key={z} x1={xz(z)} y1={BASE} x2={xz(z)} y2={BASE + 5} stroke="#94a3b8" strokeWidth={z === 0 ? 2 : 1.2} />
          ))}
          <Line x1={xz(0)} y1={yz(0)} x2={xz(0)} y2={BASE} stroke={C_ORO} strokeOpacity={0.6} strokeWidth={1.2} strokeDasharray="3 3" />
          {bandera && (
            <>
              <Line x1={xz(bandera.z)} y1={8} x2={xz(bandera.z)} y2={BASE} stroke={bandera.color ?? C_CYAN} strokeWidth={2.4} />
              <Circle cx={xz(bandera.z)} cy={8} r={4} fill={bandera.color ?? C_CYAN} />
            </>
          )}
        </Svg>
        {onFranja && (
          <View style={styles.zonas} pointerEvents="box-none">
            {FRANJAS.map((_, i) => (
              <Pressable
                key={i}
                onPress={() => onFranja(i)}
                accessibilityRole="button"
                accessibilityLabel={etiquetaFranja(i)}
                style={({ pressed }) => [styles.zona, pressed && { backgroundColor: 'rgba(167,139,250,0.12)' }]}
              />
            ))}
          </View>
        )}
      </View>
      {marcas && (
        <View style={styles.marcas}>
          {marcas.map((m, k) => (
            <Text key={k} style={[styles.marca, { left: `${(xz(k - 3) / VB_W) * 100}%` }, k === 3 && { color: C_ORO }]}>
              {m}
            </Text>
          ))}
        </View>
      )}
      {rotulos && (
        <View style={styles.rotulos}>
          {rotulos.map((r, i) => (
            <View key={i} style={styles.rotuloCelda}>
              {r ? (
                <Animated.Text entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.rotuloTxt}>
                  {r}
                </Animated.Text>
              ) : null}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const MARCAS_SIGMA = ['μ−3σ', 'μ−2σ', 'μ−σ', 'μ', 'μ+σ', 'μ+2σ', 'μ+3σ'];
const MARCAS_60 = ['30', '40', '50', '60', '70', '80', '90'];

// ─── Intro: tablero de clavos ────────────────────────────────────────────────────────────

const G_W = 280;
const G_H = 210;
const G_PASO = 34;
const G_FILAS = 6;
/** Resultado fijo de 100 bolitas (cercano a la binomial de 6 rebotes con p = 1/2). */
const CAIDAS = [2, 9, 23, 32, 22, 10, 2];
const gx = (k: number) => 140 + G_PASO * (k - 3);
const filaY = (r: number) => 26 + r * 18;
const BIN_TOP = 140;
const BIN_BASE = 204;

function caidasDesordenadas(): number[] {
  const lista = CAIDAS.flatMap((cant, k) => Array.from({ length: cant }, () => k));
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j]!, lista[i]!];
  }
  return lista;
}

const PREG_GALTON = {
  texto: '¿Por qué la mayoría cae al centro?',
  opciones: ['Hay muchos más caminos que llevan al centro', 'Los clavos del centro empujan hacia allá', 'Es pura suerte: otra vez caería distinto'],
  correcta: 0,
  pistas: {
    1: 'Todos los clavos son iguales: cada rebote es 50% izquierda y 50% derecha.',
    2: 'Si repites con 100 bolitas, la forma vuelve a salir. Piensa en cuántas combinaciones de rebotes terminan en cada casillero.',
  } as Record<number, string>,
};

export function EscenaGaltonIntro({ onMeta }: { onMeta: () => void }) {
  const reducir = useReducedMotion();
  const [prediccion, setPrediccion] = useState<number | null>(null);
  const [cuenta, setCuenta] = useState<number[] | null>(null);
  const [cayendo, setCayendo] = useState(false);
  const [pista, setPista] = useState<string | null>(null);
  const [listo, setListo] = useState(false);
  const [ancho, setAncho] = useState(0);
  const reloj = useRef<ReturnType<typeof setInterval> | null>(null);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bx = useSharedValue(140);
  const by = useSharedValue(-20);

  useEffect(
    () => () => {
      if (reloj.current) clearInterval(reloj.current);
      if (espera.current) clearTimeout(espera.current);
    },
    [],
  );

  const escala = ancho / G_W;
  const bolita = useAnimatedStyle(() => ({
    transform: [{ translateX: bx.value * escala - 6 }, { translateY: by.value * escala - 6 }],
  }));

  const llenar = () => {
    const orden = caidasDesordenadas();
    let i = 0;
    setCuenta([0, 0, 0, 0, 0, 0, 0]);
    reloj.current = setInterval(() => {
      const lote = orden.slice(i, i + 5);
      i += 5;
      setCuenta((c) => {
        const n = [...(c ?? [0, 0, 0, 0, 0, 0, 0])];
        lote.forEach((k) => (n[k] = (n[k] ?? 0) + 1));
        return n;
      });
      if (i >= orden.length) {
        if (reloj.current) clearInterval(reloj.current);
        setCayendo(false);
      }
    }, 60);
  };

  const soltar = () => {
    setCayendo(true);
    if (reducir) return llenar();
    // Una primera bolita rebota clavo por clavo; después caen las demás.
    const pasos = Array.from({ length: G_FILAS }, () => (Math.random() < 0.5 ? -1 : 1));
    let x = 140;
    const xs: number[] = [];
    const ys: number[] = [];
    pasos.forEach((d, r) => {
      xs.push(x);
      ys.push(filaY(r) - 7);
      x += (d * G_PASO) / 2;
    });
    xs.push(x);
    ys.push(BIN_BASE - 8);
    const t = (v: number, ms: number) => withTiming(v, { duration: ms, easing: Easing.in(Easing.quad), reduceMotion: RM });
    bx.value = 140;
    by.value = -10;
    bx.value = withSequence(...xs.map((v) => t(v, 160)));
    by.value = withSequence(...ys.map((v) => t(v, 160)));
    espera.current = setTimeout(llenar, 160 * xs.length + 150);
  };

  const responder = (i: number) => {
    if (i !== PREG_GALTON.correcta) return setPista(PREG_GALTON.pistas[i] ?? null);
    setPista(null);
    setListo(true);
    onMeta();
  };

  const terminado = !!cuenta && !cayendo;
  const mayor = 3;

  return (
    <Tarjeta logrado={listo}>
      <Text style={styles.pie}>Cada bolita choca con 6 clavos: en cada uno va a la izquierda o a la derecha, mitad y mitad.</Text>
      <View style={{ width: '100%', aspectRatio: G_W / G_H }} onLayout={(e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${G_W} ${G_H}`}>
          <Rect x={0} y={0} width={G_W} height={G_H} rx={14} fill={LIENZO} />
          {Array.from({ length: G_FILAS }, (_, r) =>
            Array.from({ length: r + 1 }, (_, j) => (
              <Circle key={`${r}-${j}`} cx={140 + G_PASO * (j - r / 2)} cy={filaY(r)} r={3.4} fill="#94a3b8" />
            )),
          )}
          {Array.from({ length: 8 }, (_, k) => (
            <Line key={k} x1={gx(k) - G_PASO / 2} y1={BIN_TOP} x2={gx(k) - G_PASO / 2} y2={BIN_BASE} stroke="#334155" strokeWidth={1.4} />
          ))}
          <Line x1={gx(0) - G_PASO / 2} y1={BIN_BASE} x2={gx(6) + G_PASO / 2} y2={BIN_BASE} stroke="#64748b" strokeWidth={1.6} />
          {prediccion !== null && (
            <Rect
              x={gx(prediccion) - G_PASO / 2 + 2}
              y={BIN_TOP}
              width={G_PASO - 4}
              height={BIN_BASE - BIN_TOP}
              fill={C_ORO}
              fillOpacity={0.14}
              stroke={C_ORO}
              strokeWidth={1.4}
            />
          )}
          {cuenta?.map((c, k) => (
            <Rect key={k} x={gx(k) - 11} y={BIN_BASE - c * 1.9} width={22} height={c * 1.9} rx={3} fill={k === mayor && terminado ? C_VIOLET : '#6366f1'} />
          ))}
          {terminado && (
            <Path
              d={`M ${Array.from({ length: 61 }, (_, i) => {
                const z = -3.6 + (7.2 * i) / 60;
                return `${(140 + z * G_PASO * 1.22).toFixed(1)} ${(BIN_BASE - 62 * Math.exp(-(z * z) / 2)).toFixed(1)}`;
              }).join(' L ')}`}
              fill="none"
              stroke={C_ORO}
              strokeWidth={2.4}
            />
          )}
          {terminado &&
            cuenta?.map((c, k) => (
              <SvgText key={`t${k}`} x={gx(k)} y={BIN_BASE - c * 1.9 - 4} fontSize={10} fontWeight="bold" fill="#e2e8f0" textAnchor="middle">
                {c}
              </SvgText>
            ))}
        </Svg>
        {cayendo && !cuenta && <Animated.View style={[styles.bolita, bolita]} />}
        {prediccion === null && (
          <View style={styles.casilleros}>
            {CAIDAS.map((_, k) => (
              <Pressable
                key={k}
                onPress={() => setPrediccion(k)}
                accessibilityRole="button"
                accessibilityLabel={`Casillero ${k + 1}`}
                style={({ pressed }) => [styles.casillero, pressed && { backgroundColor: 'rgba(251,191,36,0.18)' }]}>
                <Text style={styles.casilleroTxt}>?</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {prediccion === null && <Text style={styles.consigna}>Antes de soltar: toca el casillero donde crees que caerán más bolitas.</Text>}

      {prediccion !== null && !cuenta && !cayendo && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Tu apuesta: casillero {prediccion + 1}.</Text>
          <BotonMarca texto="Soltar 100 bolitas" icono="play" onPress={soltar} />
        </Animated.View>
      )}

      {terminado && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <EtiquetaSimulacion texto="Simulación de 100 bolitas" />
          <Text style={styles.aviso}>
            {prediccion === mayor
              ? '¡Bien! El casillero del centro juntó más: 32 de 100.'
              : `Se juntaron en el centro: 32 en el casillero 4 y ${CAIDAS[prediccion ?? 0]} en el ${(prediccion ?? 0) + 1}.`}{' '}
            Y la forma es una campana.
          </Text>
        </Animated.View>
      )}

      {terminado && !listo && (
        <Animated.View entering={FadeIn.delay(300).duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{PREG_GALTON.texto}</Text>
          <Segmentado opciones={PREG_GALTON.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
          {pista && <Text style={styles.pistaTxt}>{pista}</Text>}
        </Animated.View>
      )}

      {listo && (
        <Resultado texto="Para llegar al centro hay muchas combinaciones de rebotes; a los bordes, muy pocas. Cuando muchos efectos pequeños se suman, sale esta campana: la distribución normal." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: tres cursos, tres campanas ──────────────────────────────────────────────────

const CURSOS_EJE = { min: 35, max: 100 };
const vx = (v: number) => 10 + ((v - CURSOS_EJE.min) / (CURSOS_EJE.max - CURSOS_EJE.min)) * 280;
/** Campanas numeradas en pantalla (el orden no coincide con los cursos a propósito). */
const CAMPANAS = [
  { mu: 75, s: 5, color: C_CYAN },
  { mu: 60, s: 5, color: C_VIOLET },
  { mu: 60, s: 12, color: C_ORO },
];
const CURSOS = [
  { nombre: 'Curso A', mu: 60, s: 5, campana: 1 },
  { nombre: 'Curso B', mu: 60, s: 12, campana: 2 },
  { nombre: 'Curso C', mu: 75, s: 5, campana: 0 },
];

function curvaCurso(mu: number, s: number): string {
  const sp = (s / (CURSOS_EJE.max - CURSOS_EJE.min)) * 280;
  const amp = 1700 / sp;
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const z = -3.6 + (7.2 * i) / 80;
    const x = vx(mu) + z * sp;
    if (x < 4 || x > 296) continue;
    pts.push(`${x.toFixed(1)} ${(120 - amp * Math.exp(-(z * z) / 2)).toFixed(1)}`);
  }
  return `M ${pts.join(' L ')}`;
}

const PREG_CORRER = {
  texto: 'Si a todo el Curso C le suman 5 puntos, ¿qué pasa con su campana?',
  opciones: ['Se corre a la derecha y no cambia su forma', 'Se vuelve más ancha', 'Se vuelve más angosta y alta'],
  correcta: 0,
  pistas: {
    1: 'Sumar lo mismo a todos no cambia la dispersión: σ sigue igual. Solo cambia la media.',
    2: 'La forma depende de σ, y sumar 5 a todos no cambia σ. Solo mueve el centro.',
  } as Record<number, string>,
};

export function EscenaCursosCampana({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? CURSOS.length : 0);
  const [listo, setListo] = useState(acertado);
  const curso = CURSOS[indice];
  const asignadas = CURSOS.slice(0, indice);

  const elegir = (c: number) => {
    if (!curso) return;
    const camp = CAMPANAS[c]!;
    if (c !== curso.campana) {
      if (camp.mu !== curso.mu) return onError(`El pico de la campana ${c + 1} está en ${camp.mu}: ahí está su media. Busca la que tiene el pico en ${curso.mu}.`);
      return onError(
        curso.s < camp.s
          ? `La campana ${c + 1} tiene el centro en ${curso.mu}, pero es muy ancha. σ = ${curso.s} es poca dispersión: campana angosta y alta.`
          : `La campana ${c + 1} tiene el centro en ${curso.mu}, pero es angosta. σ = ${curso.s} es más dispersión: campana ancha y baja.`,
      );
    }
    setIndice(indice + 1);
  };

  const responder = (i: number) => {
    if (i !== PREG_CORRER.correcta) return onError(PREG_CORRER.pistas[i] ?? 'Piensa qué cambia y qué no al sumar lo mismo a todos.');
    setListo(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={listo}>
      <View style={styles.campanaCaja}>
        <View style={{ width: '100%', aspectRatio: 300 / 128 }}>
          <Svg width="100%" height="100%" viewBox="0 0 300 128">
            <Line x1={6} y1={120} x2={294} y2={120} stroke="#64748b" strokeWidth={1.4} />
            {[40, 50, 60, 70, 80, 90].map((v) => (
              <Line key={v} x1={vx(v)} y1={120} x2={vx(v)} y2={125} stroke="#94a3b8" strokeWidth={1.2} />
            ))}
            {CAMPANAS.map((c, i) => (
              <Path key={i} d={curvaCurso(c.mu, c.s)} fill={c.color} fillOpacity={0.12} stroke={c.color} strokeWidth={2.2} />
            ))}
            {CAMPANAS.map((c, i) => {
              const sp = (c.s / 65) * 280;
              const y = 120 - 1700 / sp - 8;
              const nombre = asignadas.find((a) => a.campana === i)?.nombre.slice(-1);
              return (
                <SvgText
                  key={`n${i}`}
                  x={i === 2 ? vx(45) : vx(c.mu)}
                  y={i === 2 ? 98 : y}
                  fontSize={12}
                  fontWeight="bold"
                  fill={c.color}
                  textAnchor="middle">
                  {nombre ? `${i + 1} = ${nombre}` : String(i + 1)}
                </SvgText>
              );
            })}
          </Svg>
        </View>
        <View style={styles.marcas}>
          {[40, 50, 60, 70, 80, 90].map((v) => (
            <Text key={v} style={[styles.marca, { left: `${(vx(v) / 300) * 100}%` }]}>
              {v}
            </Text>
          ))}
        </View>
      </View>

      {curso ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <View style={styles.dato}>
            <Text style={styles.datoTit}>{curso.nombre}</Text>
            <Text style={styles.datoTxt}>
              μ = {curso.mu} · σ = {curso.s}
            </Text>
          </View>
          <Text style={styles.consigna}>¿Cuál es su campana?</Text>
          <View style={styles.filaBotones}>
            {CAMPANAS.map((c, i) => (
              <Pressable
                key={i}
                onPress={() => elegir(i)}
                accessibilityRole="button"
                accessibilityLabel={`Campana ${i + 1}`}
                style={({ pressed }) => [styles.botonCampana, { borderColor: c.color, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                <Text style={[styles.botonCampanaTxt, { color: c.color }]}>Campana {i + 1}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      ) : !listo ? (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>μ ubica el pico; σ decide el ancho.</Text>
          <Text style={styles.consigna}>{PREG_CORRER.texto}</Text>
          <Segmentado opciones={PREG_CORRER.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      ) : (
        <Resultado texto="μ mueve la campana a la izquierda o a la derecha. σ la ensancha: con más σ queda más ancha y más baja, porque el área total siempre es 100%." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: armar la regla 68-95-99,7 ───────────────────────────────────────────────────

const FICHAS_REGLA = ['34%', '13,5%', '2,35%', '68%'];
const CORRECTA_DERECHA: Record<number, string> = { 3: '34%', 4: '13,5%', 5: '2,35%' };
const PREG_REGLA = [
  {
    texto: '¿Qué porcentaje hay entre μ − σ y μ + σ?',
    opciones: ['34%', '68%', '50%'],
    correcta: 1,
    franjas: [2, 3],
    pistas: { 0: 'Ese es un solo lado. Suma la franja de la izquierda y la de la derecha.', 2: '50% es toda una mitad. Entre μ − σ y μ + σ solo entran las dos franjas centrales.' } as Record<number, string>,
  },
  {
    texto: '¿Y entre μ − 2σ y μ + 2σ?',
    opciones: ['81,5%', '47,5%', '95%'],
    correcta: 2,
    franjas: [1, 2, 3, 4],
    pistas: { 0: 'Contaste 3 franjas; son 4: 13,5 + 34 + 34 + 13,5.', 1: '47,5% es solo un lado (34 + 13,5). Súmale el otro.' } as Record<number, string>,
  },
];

export function EscenaFranjasRegla({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [puestas, setPuestas] = useState<(string | null)[]>(acertado ? [...ROTULOS] : [null, null, null, null, null, null]);
  const [ficha, setFicha] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [espejo, setEspejo] = useState(acertado);
  const [pregunta, setPregunta] = useState(acertado ? PREG_REGLA.length : 0);
  const derechaLista = [3, 4, 5].every((i) => puestas[i]);
  const preg = espejo ? PREG_REGLA[pregunta] : undefined;
  const listo = espejo && !preg;

  const poner = (i: number) => {
    if (espejo || puestas[i]) return;
    if (i < 3) return setAviso('Primero completa la mitad derecha; la izquierda saldrá con el espejo.');
    if (!ficha) return setAviso('Elige una ficha y luego toca su franja.');
    setAviso(null);
    if (ficha === '68%') return onError('68% no cabe en una sola franja: es lo que hay entre μ − σ y μ + σ, una franja a cada lado.');
    if (ficha !== CORRECTA_DERECHA[i]) {
      return onError('Mira la altura de la campana: la franja pegada al centro es la más alta y lleva el porcentaje mayor; la del borde, el menor.');
    }
    setPuestas(puestas.map((p, j) => (j === i ? ficha : p)));
    setFicha(null);
  };

  const reflejar = () => {
    setPuestas([...ROTULOS]);
    setEspejo(true);
  };

  const responder = (i: number) => {
    if (!preg) return;
    if (i !== preg.correcta) return onError(preg.pistas[i] ?? 'Suma las franjas que quedan dentro.');
    const sig = pregunta + 1;
    setPregunta(sig);
    if (sig >= PREG_REGLA.length) onCompletado();
  };

  return (
    <Tarjeta logrado={listo}>
      <Campana
        rotulos={puestas}
        marcas={MARCAS_SIGMA}
        apagadas={espejo ? [] : [0, 1, 2]}
        pintadas={preg ? preg.franjas : listo ? [1, 2, 3, 4] : []}
        onFranja={!espejo ? poner : undefined}
        etiquetaFranja={(i) => `Franja de ${MARCAS_SIGMA[i]} a ${MARCAS_SIGMA[i + 1]}`}
      />

      {!derechaLista && (
        <View style={styles.bloque}>
          <View style={styles.fichas}>
            {FICHAS_REGLA.filter((f) => !puestas.includes(f)).map((f) => (
              <Pressable
                key={f}
                onPress={() => {
                  setFicha(f);
                  setAviso(null);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: ficha === f }}
                accessibilityLabel={`Ficha ${f}`}
                style={({ pressed }) => [styles.ficha, ficha === f && styles.fichaOn, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
                <Text style={styles.fichaTxt}>{f}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.consigna}>Pon cada ficha en su franja de la mitad derecha.</Text>
          {aviso && <Text style={styles.nota}>{aviso}</Text>}
        </View>
      )}

      {derechaLista && !espejo && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>34 + 13,5 + 2,35 ≈ 50%: la mitad derecha.</Text>
          <BotonMarca texto="Espejo: copiar a la izquierda" icono="swap-horizontal" onPress={reflejar} />
        </Animated.View>
      )}

      {preg && (
        <Animated.View key={pregunta} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          {pregunta > 0 && <Text style={styles.aviso}>Entre μ − σ y μ + σ: 34% + 34% = 68%.</Text>}
          <Text style={styles.consigna}>{preg.texto}</Text>
          <Segmentado opciones={preg.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      )}

      {listo && <Resultado texto="La campana es simétrica: lo que hay a la derecha de μ se repite a la izquierda. μ ± σ: 68%. μ ± 2σ: 95%. μ ± 3σ: 99,7%." />}
    </Tarjeta>
  );
}

// ─── Paso 3: pintar un rango con N(60, 10) ───────────────────────────────────────────────

const PREG_MAS70 = {
  opciones: ['34%', '50% − 34% = 16%', '68%'],
  correcta: 1,
  pistas: {
    0: '34% es lo que hay entre 60 y 70: justo la franja que NO entra.',
    2: '68% es entre 50 y 70 (μ ± σ). Te piden solo lo que está sobre 70.',
  } as Record<number, string>,
};

export function EscenaPintarRango({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<'pintar' | 'restar' | 'elegir' | 'listo'>(acertado ? 'listo' : 'pintar');
  const [pintadas, setPintadas] = useState<number[]>([]);
  const suma = pintadas.reduce((s, i) => s + FRANJAS[i]!, 0);

  const alternar = (i: number) => {
    if (fase === 'pintar') {
      setPintadas(pintadas.includes(i) ? pintadas.filter((j) => j !== i) : [...pintadas, i].sort());
      return;
    }
    if (fase === 'restar') {
      if (i === 3) return setFase('elegir');
      if (i > 3) return onError('Esa franja sí entra: está sobre 70.');
      return onError('Esa está en la mitad izquierda: ya quedó fuera. Busca, dentro de la mitad derecha, la franja que está bajo 70.');
    }
  };

  const comprobar = () => {
    const meta = [2, 3, 4];
    if (pintadas.some((i) => !meta.includes(i))) return onError('Pintaste fuera del rango. 50 está en μ − σ y 80 en μ + 2σ: solo entran las franjas entre esas marcas.');
    if (pintadas.length < meta.length) return onError('Falta pintar. Entre 50 y 80 hay tres franjas: una a la izquierda de 60 y dos a la derecha.');
    setFase('restar');
  };

  const responder = (i: number) => {
    if (i !== PREG_MAS70.correcta) return onError(PREG_MAS70.pistas[i] ?? 'Resta de la mitad la franja que no entra.');
    setFase('listo');
    onCompletado();
  };

  const pintadasVista = fase === 'pintar' ? pintadas : fase === 'listo' ? [4, 5] : [];
  const suavesVista = fase === 'restar' || fase === 'elegir' ? [3, 4, 5] : [];

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <View style={styles.dato}>
        <Text style={styles.datoTit}>Puntajes del ensayo</Text>
        <Text style={styles.datoTxt}>μ = 60 · σ = 10</Text>
      </View>
      <Campana
        marcas={MARCAS_60}
        pintadas={fase === 'elegir' ? [4, 5] : pintadasVista}
        colorPintada={fase === 'pintar' ? C_CYAN : C_VIOLET}
        suaves={fase === 'elegir' ? [3] : suavesVista}
        onFranja={fase === 'pintar' || fase === 'restar' ? alternar : undefined}
        etiquetaFranja={(i) => `Franja de ${MARCAS_60[i]} a ${MARCAS_60[i + 1]}`}
      />

      {fase === 'pintar' && (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>Toca las franjas para pintar los puntajes entre 50 y 80.</Text>
          <Text style={styles.contador}>
            Pintado: <Text style={{ color: C_CYAN }}>{fmt(suma)}%</Text>
          </Text>
          <BotonMarca texto="Comprobar" icono="checkmark" deshabilitado={pintadas.length === 0} onPress={comprobar} />
        </View>
      )}

      {fase !== 'pintar' && <Text style={styles.aviso}>Entre 50 y 80: 34% + 34% + 13,5% = 81,5%.</Text>}

      {fase === 'restar' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Ahora: «más de 70». La mitad derecha (gris) tiene 50%. Toca la franja de esa mitad que NO entra.</Text>
        </Animated.View>
      )}

      {fase === 'elegir' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>¿Qué porcentaje sacó más de 70?</Text>
          <Segmentado opciones={PREG_MAS70.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      )}

      {fase === 'listo' && (
        <Resultado texto="«Más de μ + σ» = 50% − 34% = 16%. Por simetría, «menos de μ − σ» también es 16%. Partir desde el 50% de cada mitad ahorra sumas." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: correr y encoger la regla (puntaje Z) ───────────────────────────────────────

const PUNTAJES = [30, 40, 50, 60, 70, 80, 90];
const OPS = [
  {
    texto: '1. Corre la regla para que la media quede en 0.',
    opciones: ['− 60', '− 10', '÷ 10'],
    correcta: 0,
    pistas: {
      1: 'Restaste σ: el 60 quedaría en 50. Para que la media quede en 0, resta la media.',
      2: 'Si divides primero, el 60 queda en 6, no en 0. Primero corre la regla restando la media.',
    } as Record<number, string>,
  },
  {
    texto: '2. Encoge la regla para que 10 puntos (un σ) valgan 1.',
    opciones: ['÷ 60', '÷ 10', '− 10'],
    correcta: 1,
    pistas: {
      0: 'Dividiste por la media. Lo que debe valer 1 es un salto de σ = 10 puntos.',
      2: 'Restar otra vez corre la regla, pero no la encoge: el 70 quedaría en 0.',
    } as Record<number, string>,
  },
];
const PREG_Z = [
  {
    texto: 'Con la regla Z: ¿qué Z tiene un puntaje de 85?',
    opciones: ['25', '2,5', '8,5'],
    correcta: 1,
    pistas: { 0: 'Restaste la media (85 − 60 = 25), pero falta dividir por σ = 10.', 2: 'Dividiste 85 por 10 sin restar la media primero.' } as Record<number, string>,
  },
  {
    texto: 'Alguien sacó 95. ¿Es un puntaje inusual?',
    opciones: ['No: está dentro de la escala', 'Sí: Z = 3,5, más de 2σ sobre la media', 'No se puede saber sin una tabla'],
    correcta: 1,
    pistas: {
      0: 'Calcula su Z: (95 − 60) ÷ 10. Si |Z| pasa de 2, es inusual: queda en el 5% de los extremos.',
      2: 'Basta el Z: (95 − 60) ÷ 10 = 3,5. Con |Z| > 2 ya es inusual.',
    } as Record<number, string>,
  },
];

export function EscenaReglaZ({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ops, setOps] = useState(acertado ? 2 : 0);
  const [pregunta, setPregunta] = useState(acertado ? PREG_Z.length : 0);
  const op = ops < OPS.length ? OPS[ops] : undefined;
  const preg = !op ? PREG_Z[pregunta] : undefined;
  const listo = !op && !preg;
  const valor = (v: number) => (ops === 0 ? v : ops === 1 ? v - 60 : (v - 60) / 10);

  const operar = (i: number) => {
    if (!op) return;
    if (i !== op.correcta) return onError(op.pistas[i] ?? 'Revisa la operación.');
    setOps(ops + 1);
  };

  const responder = (i: number) => {
    if (!preg) return;
    if (i !== preg.correcta) return onError(preg.pistas[i] ?? 'Usa Z = (x − μ) ÷ σ.');
    const sig = pregunta + 1;
    setPregunta(sig);
    if (sig >= PREG_Z.length) onCompletado();
  };

  return (
    <Tarjeta logrado={listo}>
      <Campana marcas={MARCAS_60} />
      <View style={styles.regla}>
        <View style={styles.reglaFila}>
          <Text style={styles.reglaRot}>Puntaje</Text>
          {PUNTAJES.map((v) => (
            <Text key={v} style={styles.reglaNum}>
              {v}
            </Text>
          ))}
        </View>
        <View style={[styles.reglaFila, ops === 2 && styles.reglaFilaZ]}>
          <Text style={[styles.reglaRot, ops === 2 && { color: C_ORO }]}>{ops === 2 ? 'Z' : 'Regla'}</Text>
          {PUNTAJES.map((v) => (
            <Animated.Text
              key={`${v}-${ops}`}
              entering={FadeIn.duration(300).reduceMotion(RM)}
              style={[styles.reglaNum, styles.reglaNumAbajo, v === 60 && ops >= 1 && { color: C_ORO }]}>
              {fmt(valor(v)).replace('-', '−')}
            </Animated.Text>
          ))}
        </View>
      </View>

      {op && (
        <Animated.View key={ops} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{op.texto}</Text>
          <Segmentado opciones={op.opciones} elegida={null} onElegir={operar} color={C_VIOLET} />
        </Animated.View>
      )}

      {!op && (
        <View style={styles.cuenta}>
          <Text style={styles.cuentaSub}>restar la media y dividir por σ</Text>
          <Text style={styles.cuentaTxt}>Z = (x − μ) ÷ σ</Text>
        </View>
      )}

      {preg && (
        <Animated.View key={`p${pregunta}`} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          {pregunta > 0 && <Text style={styles.aviso}>85 → (85 − 60) ÷ 10 = 2,5</Text>}
          <Text style={styles.consigna}>{preg.texto}</Text>
          <Segmentado opciones={preg.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      )}

      {listo && (
        <Resultado texto="Z cuenta cuántos σ te separan de la media: positivo, sobre la media; negativo, bajo ella. Con |Z| > 2 el valor es inusual (queda en el 5% de los extremos)." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 5: comparar dos asignaturas con Z ──────────────────────────────────────────────

const ASIGNATURAS = [
  { nombre: 'Química', nota: 80, mu: 70, s: 5, z: 2, color: C_CYAN },
  { nombre: 'Historia', nota: 90, mu: 75, s: 15, z: 1, color: C_ORO },
];
const PREG_COMPARAR = [
  {
    texto: 'Química: nota 80, curso con μ = 70 y σ = 5. ¿Cuál es su Z?',
    opciones: ['10', '2', '16'],
    correcta: 1,
    pistas: { 0: '80 − 70 = 10 son puntos. Falta dividir por σ = 5.', 2: 'Dividiste 80 por 5 sin restar la media.' } as Record<number, string>,
  },
  {
    texto: 'Historia: nota 90, curso con μ = 75 y σ = 15. ¿Cuál es su Z?',
    opciones: ['15', '6', '1'],
    correcta: 2,
    pistas: { 0: '90 − 75 = 15 son puntos. Falta dividir por σ = 15.', 1: 'Dividiste 90 por 15 sin restar la media.' } as Record<number, string>,
  },
  {
    texto: '¿En qué asignatura le fue mejor comparada con su curso?',
    opciones: ['Historia', 'Química', 'Igual en las dos'],
    correcta: 1,
    pistas: {
      0: 'En puntos, 90 > 80. Pero en historia el curso promedia 75 y está muy disperso: Z = 1. Compara los Z.',
      2: 'Los Z son distintos: 2 en química y 1 en historia.',
    } as Record<number, string>,
  },
];

export function EscenaCompararZ({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? PREG_COMPARAR.length : 0);
  const preg = PREG_COMPARAR[indice];

  const responder = (i: number) => {
    if (!preg) return;
    if (i !== preg.correcta) return onError(preg.pistas[i] ?? 'Calcula Z = (nota − μ) ÷ σ.');
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= PREG_COMPARAR.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!preg}>
      <Text style={styles.pie}>Ana rindió dos pruebas. ¿Dónde se destacó más?</Text>
      <View style={styles.asignaturas}>
        {ASIGNATURAS.map((a, k) => {
          const conocido = indice > k;
          return (
            <View key={a.nombre} style={[styles.asignatura, { borderColor: conocido ? a.color : '#334155' }]}>
              <Text style={[styles.asigTit, { color: a.color }]}>{a.nombre}</Text>
              <Text style={styles.asigNota}>{a.nota}</Text>
              <Text style={styles.asigSub}>
                μ = {a.mu} · σ = {a.s}
              </Text>
              <Campana bandera={conocido ? { z: a.z, texto: '', color: a.color } : undefined} />
              <Text style={[styles.asigZ, { color: conocido ? a.color : '#475569' }]}>{conocido ? `Z = ${a.z}` : 'Z = ?'}</Text>
            </View>
          );
        })}
      </View>

      {preg ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{preg.texto}</Text>
          <Segmentado opciones={preg.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      ) : (
        <Resultado texto="Gana el Z mayor, no la nota mayor. En química quedó 2σ sobre su curso (supera a cerca del 97,5%); en historia, 1σ (cerca del 84%)." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre ───────────────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { etq: 'μ y σ', texto: 'μ ubica el pico; σ decide el ancho.' },
  { etq: '68-95-99,7', texto: 'Dentro de μ ± σ, μ ± 2σ y μ ± 3σ.' },
  { etq: 'Más de μ+σ', texto: '50% − 34% = 16%. Parte desde la mitad.' },
  { etq: 'Z', texto: '(x − μ) ÷ σ: cuántos σ te separan de la media.' },
  { etq: '|Z| > 2', texto: 'Valor inusual. Para comparar, gana el Z mayor.' },
];

export function GraficoDistribucionNormal() {
  return (
    <View style={styles.cierreWrap}>
      <Campana rotulos={ROTULOS} marcas={MARCAS_SIGMA} pintadas={[2, 3]} />
      {REGLAS_CIERRE.map((r, i) => (
        <Animated.View key={r.etq} entering={FadeIn.delay(150 * i).duration(260).reduceMotion(RM)} style={styles.reglaCierre}>
          <View style={styles.reglaEtq}>
            <Text style={styles.reglaEtqTxt}>{r.etq}</Text>
          </View>
          <Text style={styles.reglaTxt}>{r.texto}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: 10 },
  consigna: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  nota: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  pistaTxt: { color: '#fca5a5', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  contador: { color: '#e2e8f0', fontSize: 15, fontWeight: '900', textAlign: 'center' },

  campanaCaja: { width: '100%', padding: 8, borderRadius: 12, backgroundColor: LIENZO, gap: 2 },
  zonas: { position: 'absolute', left: `${(xz(-3) / VB_W) * 100}%`, right: `${100 - (xz(3) / VB_W) * 100}%`, top: 0, bottom: 0, flexDirection: 'row' },
  zona: { flex: 1, minHeight: 44 },
  marcas: { height: 18, position: 'relative' },
  marca: { position: 'absolute', width: 44, marginLeft: -22, textAlign: 'center', color: '#cbd5e1', fontSize: 10.5, fontWeight: '800' },
  rotulos: { flexDirection: 'row', paddingHorizontal: `${(xz(-3) / VB_W) * 100}%` },
  rotuloCelda: { flex: 1, alignItems: 'center', minHeight: 18 },
  rotuloTxt: { color: C_ORO, fontSize: 11, fontWeight: '900' },

  bolita: { position: 'absolute', left: 0, top: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: C_ORO },
  casilleros: {
    position: 'absolute',
    left: `${((gx(0) - G_PASO / 2) / G_W) * 100}%`,
    right: `${100 - ((gx(6) + G_PASO / 2) / G_W) * 100}%`,
    top: `${(BIN_TOP / G_H) * 100}%`,
    bottom: `${100 - (BIN_BASE / G_H) * 100}%`,
    flexDirection: 'row',
  },
  casillero: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  casilleroTxt: { color: C_ORO, fontSize: 16, fontWeight: '900' },

  dato: { alignSelf: 'center', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12, backgroundColor: '#1e293b' },
  datoTit: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  datoTxt: { color: '#f8fafc', fontSize: 18, fontWeight: '900' },
  filaBotones: { flexDirection: 'row', gap: 8 },
  botonCampana: { flex: 1, minHeight: 48, borderRadius: 12, borderWidth: 2, backgroundColor: LIENZO, alignItems: 'center', justifyContent: 'center' },
  botonCampanaTxt: { fontSize: 13.5, fontWeight: '900' },

  fichas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  ficha: {
    minWidth: 70,
    minHeight: 46,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#475569',
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fichaOn: { borderColor: C_ORO, backgroundColor: `${C_ORO}22` },
  fichaTxt: { color: '#f8fafc', fontSize: 16, fontWeight: '900' },

  regla: { gap: 4, padding: 8, borderRadius: 12, backgroundColor: LIENZO },
  reglaFila: { flexDirection: 'row', alignItems: 'center' },
  reglaFilaZ: { borderRadius: 8, backgroundColor: `${C_ORO}14` },
  reglaRot: { width: 52, color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  reglaNum: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '900', textAlign: 'center' },
  reglaNumAbajo: { color: C_VIOLET, paddingVertical: 4 },

  cuenta: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, alignItems: 'center', gap: 4 },
  cuentaSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cuentaTxt: { color: '#f8fafc', fontSize: 18, fontWeight: '900', textAlign: 'center' },

  asignaturas: { flexDirection: 'row', gap: 8 },
  asignatura: { flex: 1, alignItems: 'center', gap: 2, padding: 6, borderRadius: 14, borderWidth: 1.5, backgroundColor: LIENZO },
  asigTit: { fontSize: 13.5, fontWeight: '900' },
  asigNota: { color: '#f8fafc', fontSize: 26, fontWeight: '900' },
  asigSub: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  asigZ: { fontSize: 15, fontWeight: '900' },

  cierreWrap: { width: '100%', gap: 10 },
  reglaCierre: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reglaEtq: { minWidth: 86, paddingVertical: 4, paddingHorizontal: 6, borderRadius: 8, backgroundColor: `${C_VIOLET}22`, alignItems: 'center' },
  reglaEtqTxt: { color: C_VIOLET, fontSize: 12, fontWeight: '900' },
  reglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
});
