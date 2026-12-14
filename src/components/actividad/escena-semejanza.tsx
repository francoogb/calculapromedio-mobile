import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { BounceIn, Easing, FadeIn, ReduceMotion, StretchInY, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { BotonMarca, Resultado, Segmentado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L24 (Semejanza y Teorema de Thales). Mecánicas propias: pellizcar un triángulo para
 * agrandarlo o achicarlo (los ángulos no cambian), tender hilos entre lados homólogos, arrastrar
 * bloques en dos transversales hasta que la tercera paralela se nivele (Thales), y estampar copias de un
 * triángulo chico para cubrir uno 3 veces más grande (el área crece k²).
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_C = '#f472b6';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

type Punto = { x: number; y: number };

const fmt = (n: number) => (Number.isInteger(n) ? `${n}` : n.toFixed(2).replace(/0+$/, '').replace('.', ','));

/** Vértices de un triángulo con base `ab` y lados `ca` (desde el primer vértice) y `bc`. */
function triangulo(ab: number, bc: number, ca: number): [Punto, Punto, Punto] {
  const cx = (ab * ab + ca * ca - bc * bc) / (2 * ab);
  const cy = Math.sqrt(Math.max(0, ca * ca - cx * cx));
  return [
    { x: 0, y: 0 },
    { x: ab, y: 0 },
    { x: cx, y: cy },
  ];
}

/** Arco de ángulo en el vértice `v`, entre las direcciones hacia `p` y `q`. */
function arco(v: Punto, p: Punto, q: Punto, r: number): string {
  const a1 = Math.atan2(p.y - v.y, p.x - v.x);
  let a2 = Math.atan2(q.y - v.y, q.x - v.x);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  a2 = a1 + d;
  const x1 = v.x + r * Math.cos(a1);
  const y1 = v.y + r * Math.sin(a1);
  const x2 = v.x + r * Math.cos(a2);
  const y2 = v.y + r * Math.sin(a2);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

// ─── Intro: pellizcar el triángulo ───────────────────────────────────────────────────────

const K_MIN = 0.5;
const K_MAX = 2.5;
const ALTO_ZOOM = 210;
const BASE_Z = triangulo(6, 4, 5);
const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Fase Descubrir: al agrandar o achicar, los lados se multiplican por k y los ángulos no cambian. */
export function EscenaPellizco({ onMeta }: { onMeta: () => void }) {
  const [ancho, setAncho] = useState(0);
  const [k, setK] = useState(1);
  const [vistos, setVistos] = useState<number[]>([]);
  const metaAvisada = useRef(false);
  const kVivo = useSharedValue(1);
  const kInicio = useSharedValue(1);
  const kAnim = useSharedValue(1);
  const completo = vistos.includes(2) && vistos.includes(0.5);

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const u = Math.max(8, Math.min((ancho - 40) / 15, 22));
  const O = { x: 20, y: ALTO_ZOOM - 22 };

  const fijar = (v: number) => {
    const n = Math.max(K_MIN, Math.min(K_MAX, v));
    kVivo.set(n);
    setK(n);
    kAnim.set(withTiming(n, { duration: 220, easing: EASE_IN_OUT, reduceMotion: RM }));
    if (n === 2 || n === 0.5) setVistos((p) => (p.includes(n) ? p : [...p, n]));
  };

  const pellizco = Gesture.Pinch()
    .onStart(() => {
      kInicio.set(kVivo.get());
    })
    .onUpdate((e) => {
      const n = Math.max(K_MIN, Math.min(K_MAX, Math.round(kInicio.get() * e.scale * 4) / 4));
      if (n !== kVivo.get()) {
        kVivo.set(n);
        scheduleOnRN(fijar, n);
      }
    });

  const props = useAnimatedProps(() => {
    const s = kAnim.get() * u;
    const p = BASE_Z.map((q) => `${O.x + q.x * s} ${O.y - q.y * s}`);
    return { d: `M ${p[0]} L ${p[1]} L ${p[2]} Z` };
  });

  const P = BASE_Z.map((q) => ({ x: O.x + q.x * k * u, y: O.y - q.y * k * u }));
  const fantasma = BASE_Z.map((q) => `${O.x + q.x * u},${O.y - q.y * u}`).join(' ');
  const medio = (i: number, j: number, dx: number, dy: number) => ({
    x: (P[i].x + P[j].x) / 2 + dx,
    y: (P[i].y + P[j].y) / 2 + dy,
  });
  const mAB = medio(0, 1, 0, 18);
  const mBC = medio(1, 2, 12, 0);
  const mCA = medio(2, 0, -12, -2);

  return (
    <Tarjeta logrado={completo}>
      <Text style={[styles.grande, { color: C_K }]}>k = {fmt(k)}</Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pellizco}>
          <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Svg width={ancho} height={ALTO_ZOOM}>
                <Polygon points={fantasma} fill="none" stroke="#475569" strokeWidth={1.5} strokeDasharray="5 4" />
                <AnimatedPath animatedProps={props} fill="rgba(167,139,250,0.16)" stroke="#e2e8f0" strokeWidth={2.5} strokeLinejoin="round" />
                <Path d={arco(P[0], P[1], P[2], 16)} stroke={C_A} strokeWidth={2.5} fill="none" />
                <Path d={arco(P[1], P[2], P[0], 16)} stroke={C_B} strokeWidth={2.5} fill="none" />
                <Path d={arco(P[2], P[0], P[1], 16)} stroke={C_C} strokeWidth={2.5} fill="none" />
                <SvgText x={mAB.x} y={mAB.y} fill="#e2e8f0" fontSize={13} fontWeight="bold" textAnchor="middle">
                  {fmt(6 * k)}
                </SvgText>
                <SvgText x={mBC.x} y={mBC.y} fill="#e2e8f0" fontSize={13} fontWeight="bold">
                  {fmt(4 * k)}
                </SvgText>
                <SvgText x={mCA.x} y={mCA.y} fill="#e2e8f0" fontSize={13} fontWeight="bold" textAnchor="end">
                  {fmt(5 * k)}
                </SvgText>
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.chips}>
        {[
          { t: '41°', c: C_A },
          { t: '56°', c: C_B },
          { t: '83°', c: C_C },
        ].map((a) => (
          <View key={a.t} style={[styles.chip, { borderColor: a.c }]}>
            <Text style={[styles.chipTxt, { color: a.c }]}>{a.t}</Text>
          </View>
        ))}
        {[2, 0.5].map((m) => (
          <View key={m} style={[styles.chip, { borderColor: vistos.includes(m) ? C_OK : '#334155' }]}>
            <Text style={[styles.chipTxt, { color: vistos.includes(m) ? C_OK : colors.textMuted }]}>{m === 2 ? 'Doble' : 'Mitad'}</Text>
          </View>
        ))}
      </View>
      <Stepper
        etiqueta="Pellizca o usa los botones"
        valor={`× ${fmt(k)}`}
        color={C_K}
        onMenos={() => fijar(k - 0.25)}
        onMas={() => fijar(k + 0.25)}
        menosDeshabilitado={k <= K_MIN}
        masDeshabilitado={k >= K_MAX}
        accesibleMenos="Achicar el triángulo"
        accesibleMas="Agrandar el triángulo"
      />
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'Los tres lados se multiplican por el mismo k y los ángulos no cambian: eso son triángulos semejantes.'
          : 'Agranda el triángulo al doble y achícalo a la mitad. Mira qué cambia y qué no.'}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso: hilos entre lados homólogos ───────────────────────────────────────────────────

// Triángulo chico de lados 4, 6 y 7; el grande es el doble, girado. Lado i opuesto al vértice i.
const CHICO = triangulo(4, 6, 7);
const LARGOS = [6, 7, 4]; // lado opuesto a cada vértice: 0 → BC = 6, 1 → CA = 7, 2 → AB = 4
const ARCOS = [2, 3, 1]; // arcos que marcan el ángulo de cada vértice
const COLORES_PAR = [C_A, C_B, C_C];
const AnimatedLine = Animated.createAnimatedComponent(Line);

function Hilo({ de, a, color, tendido }: { de: Punto; a: Punto; color: string; tendido: boolean }) {
  const largo = Math.hypot(a.x - de.x, a.y - de.y);
  const p = useSharedValue(tendido ? 1 : 0);
  useEffect(() => {
    p.set(withTiming(1, { duration: 600, easing: EASE_IN_OUT, reduceMotion: RM }));
  }, [p]);
  const props = useAnimatedProps(() => ({
    strokeDashoffset: largo * (1 - p.get()),
  }));
  return (
    <AnimatedLine x1={de.x} y1={de.y} x2={a.x} y2={a.y} stroke={color} strokeWidth={2.5} strokeDasharray={[largo, largo]} animatedProps={props} />
  );
}

/** Une cada lado del triángulo chico con su homólogo en el grande (frente al mismo ángulo). */
export function EscenaHomologos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [pares, setPares] = useState<number[]>(acertado ? [0, 1, 2] : []);
  const [elegido, setElegido] = useState<number | null>(null);
  const [aviso, setAviso] = useState('');
  const logrado = pares.length === 3;
  const u = Math.max(8, Math.min(ancho / 20, 18));
  const alto = 300;

  const G0 = {
    x: (CHICO[0].x + CHICO[1].x + CHICO[2].x) / 3,
    y: (CHICO[0].y + CHICO[1].y + CHICO[2].y) / 3,
  };
  const ubicar = (escala: number, giro: number, centro: Punto) =>
    CHICO.map((q) => {
      const x = (q.x - G0.x) * escala;
      const y = -(q.y - G0.y) * escala;
      const c = Math.cos(giro);
      const s = Math.sin(giro);
      return { x: centro.x + x * c - y * s, y: centro.y + x * s + y * c };
    });
  const chico = ubicar(u, 0, { x: 22 + 2.6 * u, y: 24 + 4 * u });
  const grande = ubicar(1.5 * u, (160 * Math.PI) / 180, {
    x: ancho - 6.4 * u,
    y: alto - 6.4 * u,
  });
  const lado = (T: Punto[], i: number) => [T[(i + 1) % 3], T[(i + 2) % 3]] as const;
  const medio = (T: Punto[], i: number) => {
    const [p, q] = lado(T, i);
    return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
  };
  const centroDe = (T: Punto[]) => ({
    x: (T[0].x + T[1].x + T[2].x) / 3,
    y: (T[0].y + T[1].y + T[2].y) / 3,
  });
  const etiqueta = (T: Punto[], i: number) => {
    const m = medio(T, i);
    const c = centroDe(T);
    const d = Math.hypot(m.x - c.x, m.y - c.y) || 1;
    return {
      x: m.x + ((m.x - c.x) / d) * 14,
      y: m.y + ((m.y - c.y) / d) * 14 + 4,
    };
  };

  const tocarChico = (i: number) => {
    if (logrado || pares.includes(i)) return;
    setElegido(i);
    setAviso('');
  };
  const tocarGrande = (i: number) => {
    if (logrado || pares.includes(i)) return;
    if (elegido === null) {
      setAviso('Primero toca un lado del triángulo chico.');
      return;
    }
    if (i !== elegido) {
      onError(
        `Ese lado está frente a otro ángulo. El lado de ${LARGOS[elegido]} está frente al ángulo de ${ARCOS[elegido]} ${ARCOS[elegido] === 1 ? 'arco' : 'arcos'}: busca en el grande el lado frente al ángulo con los mismos arcos.`,
      );
      return;
    }
    const n = [...pares, i];
    setPares(n);
    setElegido(null);
    if (n.length === 3) onCompletado();
  };

  const dibujar = (T: Punto[], esGrande: boolean) =>
    [0, 1, 2].flatMap((i) => {
      const [p, q] = lado(T, i);
      const par = pares.indexOf(i);
      const sel = !esGrande && elegido === i;
      const col = par >= 0 ? COLORES_PAR[par] : sel ? '#ffffff' : '#94a3b8';
      const arcos = Array.from({ length: ARCOS[i] }, (_, j) => (
        <Path
          key={`a${esGrande}${i}${j}`}
          d={arco(T[i], T[(i + 1) % 3], T[(i + 2) % 3], 12 + j * 5)}
          stroke="#cbd5e1"
          strokeWidth={1.5}
          fill="none"
        />
      ));
      const e = etiqueta(T, i);
      const visible = !esGrande || par >= 0;
      return [
        ...arcos,
        <Line key={`l${esGrande}${i}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={col} strokeWidth={sel ? 6 : 4.5} strokeLinecap="round" />,
        visible ? (
          <SvgText
            key={`t${esGrande}${i}`}
            x={e.x}
            y={e.y}
            fill={par >= 0 ? COLORES_PAR[par] : '#e2e8f0'}
            fontSize={13}
            fontWeight="bold"
            textAnchor="middle">
            {esGrande ? LARGOS[i] * 2 : LARGOS[i]}
          </SvgText>
        ) : null,
        <Line
          key={`z${esGrande}${i}`}
          x1={p.x}
          y1={p.y}
          x2={q.x}
          y2={q.y}
          stroke="#ffffff"
          strokeOpacity={0.01}
          strokeWidth={28}
          onPress={() => (esGrande ? tocarGrande(i) : tocarChico(i))}
        />,
      ];
    });

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            <Polygon points={chico.map((p) => `${p.x},${p.y}`).join(' ')} fill="rgba(148,163,184,0.10)" />
            <Polygon points={grande.map((p) => `${p.x},${p.y}`).join(' ')} fill="rgba(148,163,184,0.10)" />
            {pares.map((i, n) => (
              <Hilo key={`h${i}`} de={medio(chico, i)} a={medio(grande, i)} color={COLORES_PAR[n]} tendido={acertado} />
            ))}
            {dibujar(chico, false)}
            {dibujar(grande, true)}
            {pares.map((i, n) => {
              const m = medio(chico, i);
              return <Circle key={`c${i}`} cx={m.x} cy={m.y} r={4} fill={COLORES_PAR[n]} />;
            })}
          </Svg>
        )}
      </View>
      {logrado ? (
        <Resultado texto="8/4 = 12/6 = 14/7 = 2. Lados homólogos: frente al mismo ángulo, con la misma razón k" />
      ) : (
        <Text style={styles.estado}>
          {aviso ||
            (elegido === null
              ? 'Toca un lado del triángulo chico.'
              : 'Ahora toca su lado homólogo en el grande: el que está frente al mismo ángulo.')}
        </Text>
      )}
      <Text style={styles.progreso}>Pares unidos: {pares.length} de 3</Text>
    </Tarjeta>
  );
}

// ─── Paso: tres paralelas y dos transversales (Thales) ───────────────────────────────────

type RondaThales = {
  izq: [number, number];
  der1: number;
  ok: number;
  max: number;
};
const RONDAS_THALES: RondaThales[] = [
  { izq: [2, 3], der1: 4, ok: 6, max: 10 },
  { izq: [4, 6], der1: 6, ok: 9, max: 14 },
];
const ALTO_IZQ = 150; // alto que ocupa la transversal izquierda (de L₁ a L₃)
const Y_L1 = 44;

/** Tramo de bloques a lo largo de una transversal: un bloque por unidad, con volumen. */
function Bloques({ desde, paso, n, color, id }: { desde: Punto; paso: Punto; n: number; color: string; id: string }) {
  return (
    <>
      {Array.from({ length: n }, (_, j) => {
        const a = {
          x: desde.x + paso.x * (j + 0.14),
          y: desde.y + paso.y * (j + 0.14),
        };
        const b = {
          x: desde.x + paso.x * (j + 0.86),
          y: desde.y + paso.y * (j + 0.86),
        };
        return [
          <Line key={`${id}s${j}`} x1={a.x} y1={a.y + 2} x2={b.x} y2={b.y + 2} stroke="rgba(0,0,0,0.45)" strokeWidth={10} strokeLinecap="round" />,
          <Line key={`${id}b${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={9} strokeLinecap="round" />,
          <Line
            key={`${id}l${j}`}
            x1={a.x}
            y1={a.y - 2}
            x2={b.x}
            y2={b.y - 2}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={2}
            strokeLinecap="round"
          />,
        ];
      })}
    </>
  );
}

/** Con L₁ // L₂ // L₃, el tramo que falta se construye con bloques; la tercera recta solo queda paralela con la razón correcta. */
export function EscenaRielesThales({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [ronda, setRonda] = useState(acertado ? RONDAS_THALES.length : 0);
  const [n, setN] = useState(1);
  const [intento, setIntento] = useState(0);
  const [probado, setProbado] = useState<number | null>(null);
  const logrado = ronda >= RONDAS_THALES.length;
  const r = RONDAS_THALES[Math.min(ronda, RONDAS_THALES.length - 1)];
  const nVisible = logrado ? r.ok : n;

  // Geometría: la izquierda baja hacia la izquierda y la derecha hacia la derecha.
  const dyL = ALTO_IZQ / (r.izq[0] + r.izq[1]);
  const dyR = (dyL * r.izq[0]) / r.der1;
  const pasoIzq = { x: -dyL * 0.38, y: dyL };
  const pasoDer = { x: dyR * 0.55, y: dyR };
  const P1 = { x: ancho * 0.36, y: Y_L1 };
  const P2 = { x: P1.x + pasoIzq.x * r.izq[0], y: P1.y + pasoIzq.y * r.izq[0] };
  const P3 = { x: P2.x + pasoIzq.x * r.izq[1], y: P2.y + pasoIzq.y * r.izq[1] };
  const Q1 = { x: ancho * 0.56, y: Y_L1 };
  const Q2 = { x: Q1.x + pasoDer.x * r.der1, y: Q1.y + pasoDer.y * r.der1 };
  const Q3 = { x: Q2.x + pasoDer.x * nVisible, y: Q2.y + pasoDer.y * nVisible };
  const QMax = { x: Q2.x + pasoDer.x * r.max, y: Q2.y + pasoDer.y * r.max };
  const alto = QMax.y + 14;
  const paralela = (logrado ? r.ok : probado) === r.ok;
  // Tercera recta extendida a ambos lados de P₃ y Q₃.
  const ext = (f: number) => ({
    x: P3.x + (Q3.x - P3.x) * f,
    y: P3.y + (Q3.y - P3.y) * f,
  });

  const comprobar = () => {
    if (logrado) return;
    setProbado(n);
    setIntento((v) => v + 1);
    if (n === r.ok) {
      setTimeout(() => {
        const sig = ronda + 1;
        setRonda(sig);
        setN(1);
        setProbado(null);
        if (sig === RONDAS_THALES.length) onCompletado();
      }, 1300);
      return;
    }
    const [a, b] = r.izq;
    if (n === r.der1 + (b - a)) {
      onError(
        `La recta queda inclinada. Sumaste ${b - a} porque de ${a} a ${b} hay ${b - a}, pero en Thales no se suma: los tramos crecen en la misma proporción, ${a}/${b} = ${r.der1}/x.`,
      );
      return;
    }
    if (n === b) {
      onError(`Copiaste el ${b} de la izquierda, pero la derecha está a otra escala: su primer tramo mide ${r.der1}, no ${a}.`);
      return;
    }
    onError(`La recta queda inclinada${n < r.ok ? ' hacia arriba' : ' hacia abajo'}: con ${n} bloques, ${r.der1}/${n} no es igual a ${a}/${b}.`);
  };

  const cambiar = (v: number) => {
    setN(Math.max(1, Math.min(r.max, v)));
    setProbado(null);
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            {/* Todo va girado: así la altura de los extremos no delata dónde queda L₃. */}
            <G transform={`rotate(-9 ${ancho / 2} ${alto / 2})`}>
              {[P1.y, P2.y].map((y, i) => (
                <Line key={`p${i}`} x1={10} y1={y} x2={ancho - 10} y2={y} stroke="#e2e8f0" strokeWidth={2.5} />
              ))}
              <Line x1={P1.x - pasoIzq.x * 0.6} y1={P1.y - 14} x2={P3.x + pasoIzq.x * 0.6} y2={P3.y + 14} stroke="#475569" strokeWidth={1.5} />
              <Line x1={Q1.x - pasoDer.x * 0.6} y1={Q1.y - 14} x2={QMax.x} y2={QMax.y} stroke="#475569" strokeWidth={1.5} strokeDasharray="4 4" />
              <Bloques id="i1" desde={P1} paso={pasoIzq} n={r.izq[0]} color={C_A} />
              <Bloques id="i2" desde={P2} paso={pasoIzq} n={r.izq[1]} color={C_B} />
              <Bloques id="d1" desde={Q1} paso={pasoDer} n={r.der1} color={C_A} />
              <Bloques id="d2" desde={Q2} paso={pasoDer} n={nVisible} color={C_B} />
              {/* L₃ pasa por el extremo izquierdo de abajo: se marca con un punto y su nombre antes de tenderla. */}
              <Line x1={P3.x - 46} y1={P3.y} x2={P3.x} y2={P3.y} stroke="#e2e8f0" strokeWidth={2.5} strokeDasharray="5 4" />
              <Circle cx={P3.x} cy={P3.y} r={5} fill="#e2e8f0" />
              <SvgText x={P3.x - 48} y={P3.y - 8} fill="#e2e8f0" fontSize={12} fontWeight="bold">
                L₃
              </SvgText>
              {(probado !== null || logrado) && (
                <Hilo key={`l3-${ronda}-${intento}`} de={ext(-0.45)} a={ext(1.45)} color={paralela ? C_OK : '#f87171'} tendido={logrado} />
              )}
              <SvgText
                x={P1.x + pasoIzq.x * (r.izq[0] / 2) - 12}
                y={P1.y + pasoIzq.y * (r.izq[0] / 2) + 4}
                fill={C_A}
                fontSize={14}
                fontWeight="bold"
                textAnchor="end">
                {r.izq[0]}
              </SvgText>
              <SvgText
                x={P2.x + pasoIzq.x * (r.izq[1] / 2) - 12}
                y={P2.y + pasoIzq.y * (r.izq[1] / 2) + 4}
                fill={C_B}
                fontSize={14}
                fontWeight="bold"
                textAnchor="end">
                {r.izq[1]}
              </SvgText>
              <SvgText x={Q1.x + pasoDer.x * (r.der1 / 2) + 12} y={Q1.y + pasoDer.y * (r.der1 / 2) + 4} fill={C_A} fontSize={14} fontWeight="bold">
                {r.der1}
              </SvgText>
              <SvgText
                x={Q2.x + pasoDer.x * (nVisible / 2) + 12}
                y={Q2.y + pasoDer.y * (nVisible / 2) + 4}
                fill={C_B}
                fontSize={14}
                fontWeight="bold">
                {nVisible}
              </SvgText>
              <SvgText x={ancho - 12} y={P1.y - 6} fill={colors.textMuted} fontSize={11} fontWeight="bold" textAnchor="end">
                L₁
              </SvgText>
              <SvgText x={ancho - 12} y={P2.y - 6} fill={colors.textMuted} fontSize={11} fontWeight="bold" textAnchor="end">
                L₂
              </SvgText>
            </G>
          </Svg>
        )}
      </View>
      {logrado ? (
        <Resultado texto="2/3 = 4/6 y 4/6 = 6/9. Las paralelas cortan las dos transversales en la misma proporción" />
      ) : (
        <>
          <Text style={styles.consigna}>¿Cuántos bloques necesita el tramo de abajo a la derecha para que L₃ quede paralela?</Text>
          <Stepper
            etiqueta="Bloques del tramo"
            valor={`${n}`}
            color={C_B}
            onMenos={() => cambiar(n - 1)}
            onMas={() => cambiar(n + 1)}
            menosDeshabilitado={n <= 1 || (probado !== null && probado === r.ok)}
            masDeshabilitado={n >= r.max || (probado !== null && probado === r.ok)}
            accesibleMenos="Quitar un bloque"
            accesibleMas="Agregar un bloque"
          />
          <BotonMarca texto="Tender L₃" icono="git-commit-outline" deshabilitado={probado !== null} onPress={comprobar} />
          <Text style={styles.progreso}>
            Ronda {ronda + 1} de {RONDAS_THALES.length}
          </Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: estampar copias (el área crece k²) ───────────────────────────────────────────

const OPCIONES_COPIAS = [3, 6, 9];

type Celda = { arriba: boolean; x: number; y: number };

/** ¿Cuántos triángulos de lado 2 cubren uno de lado 6? Se predice y se estampan las copias. */
export function EscenaEstampar({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [eleccion, setEleccion] = useState<number | null>(acertado ? 2 : null);
  const [intento, setIntento] = useState(0);
  const [logrado, setLogrado] = useState(acertado);
  const s = Math.max(30, Math.min((ancho - 40) / 3, 68));
  const h = (s * Math.sqrt(3)) / 2;
  const cx = ancho / 2;
  const top = 26;
  const n = eleccion === null ? 0 : OPCIONES_COPIAS[eleccion];

  // Celdas del triángulo grande, fila por fila: hacia arriba y hacia abajo alternadas.
  const celdas: Celda[] = [];
  for (let r = 0; r < 3; r++) {
    for (let j = 0; j <= r; j++) {
      celdas.push({
        arriba: true,
        x: cx + (j - r / 2) * s - s / 2,
        y: top + r * h,
      });
      if (j < r) celdas.push({ arriba: false, x: cx + (j - r / 2) * s, y: top + r * h });
    }
  }
  const forma = (arriba: boolean) => (arriba ? `${s / 2},1 ${s - 1},${h - 1} 1,${h - 1}` : `1,1 ${s - 1},1 ${s / 2},${h - 1}`);

  const elegir = (i: number) => {
    if (logrado) return;
    setEleccion(i);
    setIntento((v) => v + 1);
    const copias = OPCIONES_COPIAS[i];
    if (copias === 3) {
      onError('Con 3 copias quedan 6 huecos. El lado crece ×3, pero el área crece hacia el ancho y hacia el alto a la vez: ×3 y otra vez ×3.');
      return;
    }
    if (copias === 6) {
      onError('Con 6 copias todavía quedan huecos. No es ×2 ni 3 + 3: el lado crece ×3 en las dos direcciones, 3 × 3.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const altoLienzo = top + 3 * h + 24;

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <View style={{ height: altoLienzo }}>
            <Svg width={ancho} height={altoLienzo} style={StyleSheet.absoluteFill}>
              <Polygon
                points={`${cx},${top} ${cx + 1.5 * s},${top + 3 * h} ${cx - 1.5 * s},${top + 3 * h}`}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={2.5}
              />
              {celdas.map((c, i) => (
                <Polygon
                  key={`hueco${i}`}
                  points={forma(c.arriba)}
                  transform={`translate(${c.x} ${c.y})`}
                  fill="none"
                  stroke={eleccion !== null && i >= n ? '#f87171' : '#334155'}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              ))}
              <SvgText x={cx + 0.75 * s + 14} y={top + 1.5 * h} fill="#e2e8f0" fontSize={13} fontWeight="bold">
                lado 6
              </SvgText>
              <Polygon points={forma(true)} transform={`translate(10 ${top})`} fill={C_A} opacity={0.9} />
              <SvgText x={10 + s / 2} y={top + h + 16} fill={C_A} fontSize={12} fontWeight="bold" textAnchor="middle">
                lado 2
              </SvgText>
            </Svg>
            {celdas.slice(0, n).map((c, i) => (
              <Animated.View
                key={`copia${intento}-${i}`}
                entering={
                  acertado
                    ? undefined
                    : BounceIn.duration(380)
                        .delay(i * 110)
                        .reduceMotion(RM)
                }
                style={[styles.copia, { left: c.x, top: c.y, width: s, height: h }]}
                pointerEvents="none">
                <Svg width={s} height={h}>
                  <Polygon points={forma(c.arriba)} fill={c.arriba ? `${C_A}cc` : `${C_K}cc`} stroke="#0B1020" strokeWidth={2} />
                </Svg>
              </Animated.View>
            ))}
          </View>
        )}
      </View>
      {logrado ? (
        <Resultado texto="Lados × 3 → área × 3² = 9. Las áreas de figuras semejantes crecen con k²" />
      ) : (
        <>
          <Text style={styles.consigna}>¿Cuántas copias del triángulo de lado 2 se necesitan para cubrir el de lado 6?</Text>
          <Segmentado opciones={OPCIONES_COPIAS.map((c) => `${c} copias`)} elegida={null} onElegir={elegir} color={C_A} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  {
    regla: 'Semejantes: ángulos iguales, lados × k',
    detalle: 'Basta con dos ángulos iguales (AA)',
    color: C_K,
  },
  {
    regla: 'Homólogos: frente al mismo ángulo',
    detalle: 'Siempre el mismo triángulo arriba: 4/8 = 6/12 = 7/14',
    color: C_A,
  },
  {
    regla: 'Thales: AD/DB = AE/EC',
    detalle: 'Para comparar con la base usa los lados completos: AD/AB = DE/BC',
    color: C_B,
  },
  {
    regla: 'Áreas × k²',
    detalle: 'Lados × 3 → área × 9. Volúmenes × k³',
    color: C_C,
  },
];

/** Gráfico de cierre de L24. */
export function GraficoSemejanzaReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={StretchInY.duration(420)
            .delay(i * 160)
            .reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(780).reduceMotion(RM)} style={styles.trampa}>
        En Thales no se suma: si de 4 pasas a 6, no es «+2», es «× 1,5».
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  estado: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  consigna: {
    color: '#e2e8f0',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  progreso: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  grande: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  lienzo: { borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  chipTxt: { fontSize: 12.5, fontWeight: '900' },
  copia: { position: 'absolute' },
  leyenda: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  leyendaItem: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  leyendaTxt: {
    fontSize: 15,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  regla: {
    gap: 2,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    backgroundColor: '#0B1020',
  },
  reglaTxt: { fontSize: 16, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: {
    color: '#fde68a',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
});
