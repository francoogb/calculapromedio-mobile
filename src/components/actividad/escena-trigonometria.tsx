import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { BounceInLeft, Easing, FadeIn, ReduceMotion, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';

import { Resultado, Segmentado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L27 (Razones trigonométricas). Mecánicas propias: una rampa que se alarga con el
 * mismo ángulo (altura ÷ rampa no cambia: el seno depende solo del ángulo), pegar etiquetas
 * opuesto / adyacente / hipotenusa en los lados (y volver a pegarlas cuando cambia el ángulo de
 * referencia) y mover el sol hasta que la sombra de un edificio llegue a una marca.
 */

const colors = Colors.dark;
const C_OP = '#f472b6';
const C_AD = '#22d3ee';
const C_HIP = '#a78bfa';
const C_SOL = '#fbbf24';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
const RAD = Math.PI / 180;

const fmt2 = (n: number) => n.toFixed(2).replace('.', ',');
const fmt1 = (n: number) => (Number.isInteger(n) ? `${n}` : n.toFixed(1).replace('.', ','));

// ─── Intro: la rampa que se alarga ───────────────────────────────────────────────────────

const ANGULOS = [30, 45, 60];
const ALTO_RAMPA = 240;
// Largos de la rampa: el más corto es la mitad del más largo, para que siempre se vea bien.
const LARGO_MIN = 3;
const LARGO_MAX = 6;

/** Fase Descubrir: con el mismo ángulo, altura ÷ rampa es siempre igual (eso es el seno). */
export function EscenaRampaSeno({ onMeta }: { onMeta: () => void }) {
  const [ancho, setAncho] = useState(0);
  const [ang, setAng] = useState(30);
  const [largo, setLargo] = useState(LARGO_MIN);
  const [vistos, setVistos] = useState<string[]>([`30-${LARGO_MIN}`]);
  const metaAvisada = useRef(false);
  const largosMismoAngulo = Math.max(...ANGULOS.map((a) => vistos.filter((v) => v.startsWith(`${a}-`)).length));
  const angulosVistos = new Set(vistos.map((v) => v.split('-')[0])).size;
  const completo = largosMismoAngulo >= 3 && angulosVistos >= 2;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const cambiar = (a: number, l: number) => {
    setAng(a);
    setLargo(l);
    const clave = `${a}-${l}`;
    setVistos((v) => (v.includes(clave) ? v : [...v, clave]));
  };

  // Escala según el ángulo: la rampa más larga llena el recuadro (de ancho a 30°, de alto a 60°).
  const u = Math.max(8, Math.min((ancho - 70) / (LARGO_MAX * Math.cos(ang * RAD)), (ALTO_RAMPA - 44) / (LARGO_MAX * Math.sin(ang * RAD))));
  const A = { x: 24, y: ALTO_RAMPA - 22 };
  const base = largo * Math.cos(ang * RAD);
  const altura = largo * Math.sin(ang * RAD);
  const C = { x: A.x + base * u, y: A.y };
  const B = { x: C.x, y: A.y - altura * u };
  const razon = Math.sin(ang * RAD);
  // Rampa más larga con el mismo ángulo, de fondo: la actual es la misma figura, más chica.
  const Bmax = { x: A.x + LARGO_MAX * Math.cos(ang * RAD) * u, y: A.y - LARGO_MAX * Math.sin(ang * RAD) * u };

  return (
    <Tarjeta logrado={completo}>
      <Text style={styles.grande}>
        <Text style={{ color: C_OP }}>altura</Text> ÷ <Text style={{ color: C_HIP }}>rampa</Text> = {fmt2(razon)}
      </Text>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={ALTO_RAMPA}>
            <Line x1={10} y1={A.y} x2={ancho - 10} y2={A.y} stroke="#475569" strokeWidth={2} />
            {largo < LARGO_MAX && (
              <Polygon
                points={`${A.x},${A.y} ${Bmax.x},${A.y} ${Bmax.x},${Bmax.y}`}
                fill="none"
                stroke="#475569"
                strokeWidth={1.5}
                strokeDasharray="5 5"
              />
            )}
            <Polygon points={`${A.x},${A.y} ${C.x},${C.y} ${B.x},${B.y}`} fill="rgba(148,163,184,0.12)" />
            <Line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={C_HIP} strokeWidth={6} strokeLinecap="round" />
            <Line x1={C.x} y1={C.y} x2={B.x} y2={B.y} stroke={C_OP} strokeWidth={4} strokeLinecap="round" />
            <Path d={`M ${C.x - 12} ${C.y} L ${C.x - 12} ${C.y - 12} L ${C.x} ${C.y - 12}`} stroke="#ffffff" strokeWidth={1.5} fill="none" />
            <Path
              d={`M ${A.x + 26} ${A.y} A 26 26 0 0 0 ${A.x + 26 * Math.cos(ang * RAD)} ${A.y - 26 * Math.sin(ang * RAD)}`}
              stroke={C_SOL}
              strokeWidth={2.5}
              fill="none"
            />
            <SvgText x={A.x + 30} y={A.y + 16} fill={C_SOL} fontSize={12} fontWeight="bold">
              {ang}°
            </SvgText>
            <SvgText x={(A.x + B.x) / 2 - 10} y={(A.y + B.y) / 2 - 6} fill={C_HIP} fontSize={13} fontWeight="bold" textAnchor="end">
              {largo}
            </SvgText>
            <SvgText x={C.x + 8} y={(C.y + B.y) / 2 + 4} fill={C_OP} fontSize={13} fontWeight="bold">
              {fmt1(Math.round(altura * 10) / 10)}
            </SvgText>
          </Svg>
        )}
      </View>
      <Segmentado
        opciones={ANGULOS.map((a) => `${a}°`)}
        elegida={ANGULOS.indexOf(ang)}
        onElegir={(i) => cambiar(ANGULOS[i] ?? 30, largo)}
        color={C_SOL}
      />
      <Stepper
        etiqueta="Largo de la rampa"
        valor={`${largo} m`}
        color={C_HIP}
        onMenos={() => cambiar(ang, largo - 1)}
        onMas={() => cambiar(ang, largo + 1)}
        menosDeshabilitado={largo <= LARGO_MIN}
        masDeshabilitado={largo >= LARGO_MAX}
        accesibleMenos="Rampa más corta"
        accesibleMas="Rampa más larga"
      />
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'Con el mismo ángulo, la altura dividida por la rampa no cambia, aunque la rampa crezca. Ese número fijo es el seno del ángulo.'
          : 'Alarga la rampa sin cambiar el ángulo (prueba 3 largos) y después cambia el ángulo. ¿Qué pasa con la división?'}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso: pegar etiquetas en los lados ──────────────────────────────────────────────────

type Etiqueta = 'Opuesto' | 'Adyacente' | 'Hipotenusa';
type LadoId = 'AC' | 'CB' | 'AB';
const ETIQUETAS: Etiqueta[] = ['Opuesto', 'Adyacente', 'Hipotenusa'];
const COLOR_ETQ: Record<Etiqueta, string> = { Opuesto: C_OP, Adyacente: C_AD, Hipotenusa: C_HIP };
// Ronda 0: ángulo marcado en A; ronda 1: en B. El ángulo recto está en C.
const RONDAS_ETQ: { vertice: 'A' | 'B'; nombre: string; correcto: Record<LadoId, Etiqueta> }[] = [
  { vertice: 'A', nombre: 'α', correcto: { AC: 'Adyacente', CB: 'Opuesto', AB: 'Hipotenusa' } },
  { vertice: 'B', nombre: 'β', correcto: { AC: 'Opuesto', CB: 'Adyacente', AB: 'Hipotenusa' } },
];

/** Opuesto, adyacente e hipotenusa dependen del ángulo marcado: al cambiarlo, los catetos se intercambian. */
export function EscenaPegatinasLados({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [ronda, setRonda] = useState(acertado ? RONDAS_ETQ.length : 0);
  const [pegadas, setPegadas] = useState<Partial<Record<LadoId, Etiqueta>>>({});
  const [elegida, setElegida] = useState<Etiqueta | null>(null);
  const [aviso, setAviso] = useState('');
  const logrado = ronda >= RONDAS_ETQ.length;
  const r = RONDAS_ETQ[Math.min(ronda, RONDAS_ETQ.length - 1)];
  const alto = 210;
  const A = { x: 30, y: alto - 34 };
  const C = { x: ancho - 60, y: alto - 34 };
  const B = { x: ancho - 60, y: 30 };
  const lados: Record<LadoId, { p: { x: number; y: number }; q: { x: number; y: number } }> = {
    AC: { p: A, q: C },
    CB: { p: C, q: B },
    AB: { p: A, q: B },
  };

  const pegar = (lado: LadoId) => {
    if (logrado) return;
    const ronActual = RONDAS_ETQ[ronda];
    if (!ronActual) return;
    if (pegadas[lado]) return;
    if (elegida === null) {
      setAviso('Primero elige una etiqueta de abajo.');
      return;
    }
    const correcta = ronActual.correcto[lado];
    if (elegida !== correcta) {
      if (correcta === 'Hipotenusa') {
        onError('Ese es el lado más largo, frente al ángulo de 90° (el cuadradito): la hipotenusa. Los catetos son los otros dos lados.');
      } else if (elegida === 'Hipotenusa') {
        onError('La hipotenusa está frente al ángulo de 90° y es el lado más largo. Ese lado es un cateto.');
      } else if (elegida === 'Opuesto') {
        onError(`Ese lado toca el ángulo ${ronActual.nombre}: es el adyacente. El opuesto queda enfrente de ${ronActual.nombre}, sin tocarlo.`);
      } else {
        onError(`Ese lado no toca el ángulo ${ronActual.nombre}: queda enfrente, así que es el opuesto.`);
      }
      return;
    }
    const n = { ...pegadas, [lado]: elegida };
    setPegadas(n);
    setElegida(null);
    setAviso('');
    if (Object.keys(n).length === 3) {
      setTimeout(() => {
        const sig = ronda + 1;
        setRonda(sig);
        setPegadas({});
        if (sig === RONDAS_ETQ.length) onCompletado();
      }, 900);
    }
  };

  const vertice = r.vertice === 'A' ? A : B;
  const arco =
    r.vertice === 'A'
      ? (() => {
          const ang = Math.atan2(A.y - B.y, B.x - A.x);
          return `M ${A.x + 30} ${A.y} A 30 30 0 0 0 ${A.x + 30 * Math.cos(ang)} ${A.y - 30 * Math.sin(ang)}`;
        })()
      : (() => {
          // Ángulo en pantalla de la dirección B → A (hacia abajo y a la izquierda).
          const ang = Math.atan2(A.y - B.y, A.x - B.x);
          return `M ${B.x} ${B.y + 30} A 30 30 0 0 1 ${B.x + 30 * Math.cos(ang)} ${B.y + 30 * Math.sin(ang)}`;
        })();

  return (
    <Tarjeta logrado={logrado}>
      {logrado ? (
        <Resultado texto="El opuesto no toca el ángulo, el adyacente sí. Si cambias de ángulo, los catetos se intercambian; la hipotenusa no cambia" />
      ) : (
        <>
          <Text style={styles.consigna}>
            {ronda === 0 ? 'Pega cada etiqueta en su lado, mirando el ángulo α.' : 'Ahora el ángulo marcado es β. ¿Siguen igual las etiquetas?'}
          </Text>
          <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                <Polygon points={`${A.x},${A.y} ${C.x},${C.y} ${B.x},${B.y}`} fill="rgba(148,163,184,0.10)" />
                {(Object.keys(lados) as LadoId[]).map((id) => {
                  const { p, q } = lados[id];
                  const etq = pegadas[id];
                  return (
                    <Line
                      key={id}
                      x1={p.x}
                      y1={p.y}
                      x2={q.x}
                      y2={q.y}
                      stroke={etq ? COLOR_ETQ[etq] : '#e2e8f0'}
                      strokeWidth={etq ? 6 : 4}
                      strokeLinecap="round"
                    />
                  );
                })}
                <Path d={`M ${C.x - 14} ${C.y} L ${C.x - 14} ${C.y - 14} L ${C.x} ${C.y - 14}`} stroke="#ffffff" strokeWidth={1.5} fill="none" />
                <Path d={arco} stroke={C_SOL} strokeWidth={3} fill="none" />
                <SvgText
                  x={vertice.x + (r.vertice === 'A' ? 38 : -14)}
                  y={vertice.y + (r.vertice === 'A' ? -8 : 46)}
                  fill={C_SOL}
                  fontSize={16}
                  fontWeight="bold"
                  textAnchor="middle">
                  {r.nombre}
                </SvgText>
                {(Object.keys(lados) as LadoId[]).map((id) => {
                  const etq = pegadas[id];
                  if (!etq) return null;
                  const { p, q } = lados[id];
                  const mx = (p.x + q.x) / 2 + (id === 'CB' ? 10 : id === 'AB' ? -10 : 0);
                  const my = (p.y + q.y) / 2 + (id === 'AC' ? 22 : id === 'AB' ? -10 : 0);
                  return (
                    <SvgText
                      key={`t${id}`}
                      x={mx}
                      y={my}
                      fill={COLOR_ETQ[etq]}
                      fontSize={13}
                      fontWeight="bold"
                      textAnchor={id === 'CB' ? 'start' : id === 'AB' ? 'end' : 'middle'}>
                      {etq}
                    </SvgText>
                  );
                })}
                {(Object.keys(lados) as LadoId[]).map((id) => {
                  const { p, q } = lados[id];
                  return (
                    <Line
                      key={`z${id}`}
                      x1={p.x}
                      y1={p.y}
                      x2={q.x}
                      y2={q.y}
                      stroke="#ffffff"
                      strokeOpacity={0.01}
                      strokeWidth={30}
                      onPress={() => pegar(id)}
                    />
                  );
                })}
              </Svg>
            )}
          </View>
          <View style={styles.etiquetas}>
            {ETIQUETAS.map((e) => {
              const usada = Object.values(pegadas).includes(e);
              const sel = elegida === e;
              return (
                <Pressable
                  key={e}
                  accessibilityRole="button"
                  accessibilityLabel={`Etiqueta ${e}`}
                  disabled={usada}
                  onPress={() => {
                    setElegida(sel ? null : e);
                    setAviso('');
                  }}
                  style={({ pressed }) => [
                    styles.etiqueta,
                    { borderColor: COLOR_ETQ[e], backgroundColor: sel ? `${COLOR_ETQ[e]}44` : '#1b2440', opacity: usada ? 0.3 : 1 },
                    { transform: [{ scale: pressed ? 0.95 : sel ? 1.06 : 1 }] },
                  ]}>
                  <Text style={[styles.etiquetaTxt, { color: COLOR_ETQ[e] }]}>{e}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.estado}>
            {aviso || (elegida ? `Ahora toca el lado para pegar «${elegida}».` : 'Elige una etiqueta y toca el lado.')}
          </Text>
          <Text style={styles.progreso}>
            Ángulo {ronda + 1} de {RONDAS_ETQ.length}
          </Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: el sol y la sombra ────────────────────────────────────────────────────────────

const H_EDIF = 30;
const SOMBRA_META = 30;
const RAZONES = ['sen', 'cos', 'tan'];
const SOLES = [30, 45, 60];
const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Edificio de 30 m y sombra de 30 m: tan α = 30/30 = 1, así que el sol está a 45°. */
export function EscenaSolSombra({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [razonOk, setRazonOk] = useState(acertado);
  const [sol, setSol] = useState<number | null>(acertado ? 1 : null);
  const [logrado, setLogrado] = useState(acertado);
  const angulo = useSharedValue(acertado ? 45 : 70);
  const alto = 230;
  const suelo = alto - 30;
  const s = Math.max(2, Math.min((ancho - 90) / 54, 4.3));
  const bx = 70;
  const top = suelo - H_EDIF * s;

  const elegirRazon = (i: number) => {
    if (razonOk) return;
    if (i === 2) {
      setRazonOk(true);
      return;
    }
    onError(
      i === 0
        ? 'El seno usa la hipotenusa: aquí sería el rayo de sol, que no conoces. La altura es el opuesto y la sombra el adyacente: ¿qué razón los une?'
        : 'El coseno usa la hipotenusa (el rayo de sol), que no conoces. Busca la razón entre el opuesto (altura) y el adyacente (sombra).',
    );
  };

  const elegirSol = (i: number) => {
    if (logrado) return;
    const a = SOLES[i];
    if (a === undefined) return;
    setSol(i);
    angulo.set(withTiming(a, { duration: 900, easing: EASE_IN_OUT, reduceMotion: RM }));
    if (a === 45) {
      setTimeout(() => {
        setLogrado(true);
        onCompletado();
      }, 950);
      return;
    }
    onError(
      a === 30
        ? 'Con el sol a 30° la sombra se pasa de la marca: tan 30° ≈ 0,58, así que la sombra mide unos 52 m. La altura y la sombra son iguales cuando tan α = 1.'
        : 'Con el sol a 60° la sombra no alcanza la marca: tan 60° ≈ 1,73, así que la sombra mide unos 17 m. Busca el ángulo donde tan α = 30/30.',
    );
  };

  const propsSombra = useAnimatedProps(() => {
    const largo = (H_EDIF / Math.tan(angulo.get() * RAD)) * s;
    return { points: `${bx},${suelo} ${bx + largo},${suelo} ${bx},${top}` };
  });
  // La sombra en el suelo: una franja gruesa desde la base hasta donde llega el rayo.
  const propsSuelo = useAnimatedProps(() => {
    const largo = (H_EDIF / Math.tan(angulo.get() * RAD)) * s;
    return { x1: bx, y1: suelo - 4, x2: bx + largo, y2: suelo - 4 };
  });
  const propsRayo = useAnimatedProps(() => {
    const a = angulo.get() * RAD;
    const largo = (H_EDIF / Math.tan(a)) * s;
    return { x1: bx + largo, y1: suelo, x2: bx - 46 * Math.cos(a), y2: top - 46 * Math.sin(a) };
  });
  const propsSol = useAnimatedProps(() => {
    const a = angulo.get() * RAD;
    return { cx: bx - 52 * Math.cos(a), cy: top - 52 * Math.sin(a) };
  });

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            <Line x1={10} y1={suelo} x2={ancho - 10} y2={suelo} stroke="#475569" strokeWidth={2} />
            {razonOk && <AnimatedPolygon animatedProps={propsSombra} fill="rgba(251,191,36,0.10)" />}
            {razonOk && <AnimatedLine animatedProps={propsSuelo} stroke="#64748b" strokeWidth={8} strokeLinecap="round" />}
            {razonOk && <AnimatedLine animatedProps={propsRayo} stroke={C_SOL} strokeWidth={1.5} strokeDasharray="5 4" />}
            {razonOk && <AnimatedCircle animatedProps={propsSol} r={11} fill={C_SOL} stroke="#fde68a" strokeWidth={3} />}
            <Polygon points={`${bx - 14},${suelo} ${bx},${suelo} ${bx},${top} ${bx - 14},${top}`} fill="#475569" stroke={C_OP} strokeWidth={2} />
            <SvgText x={bx - 20} y={(suelo + top) / 2} fill={C_OP} fontSize={12} fontWeight="bold" textAnchor="end">
              30 m
            </SvgText>
            <Line
              x1={bx + SOMBRA_META * s}
              y1={suelo - 10}
              x2={bx + SOMBRA_META * s}
              y2={suelo + 10}
              stroke={logrado ? C_OK : C_AD}
              strokeWidth={3}
            />
            <SvgText x={bx + (SOMBRA_META * s) / 2} y={suelo + 20} fill={C_AD} fontSize={12} fontWeight="bold" textAnchor="middle">
              sombra 30 m
            </SvgText>
            {sol !== null && !logrado && (
              <SvgText x={ancho - 12} y={20} fill={C_ROJO} fontSize={12} fontWeight="bold" textAnchor="end">
                sol a {SOLES[sol]}°
              </SvgText>
            )}
          </Svg>
        )}
      </View>
      {!razonOk ? (
        <>
          <Text style={styles.consigna}>
            La altura (30 m) es el opuesto al ángulo del sol y la sombra (30 m) es el adyacente. ¿Qué razón los une?
          </Text>
          <Segmentado opciones={RAZONES} elegida={null} onElegir={elegirRazon} color={C_HIP} />
        </>
      ) : logrado ? (
        <Resultado texto="tan α = opuesto / adyacente = 30 / 30 = 1, y tan 45° = 1: el sol está a 45°" />
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>tan α = 30 / 30. ¿A qué altura está el sol para que la sombra llegue justo a la marca?</Text>
          <Segmentado opciones={SOLES.map((a) => `${a}°`)} elegida={sol} onElegir={elegirSol} color={C_SOL} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'SOH · CAH · TOA', detalle: 'sen = op/hip · cos = ady/hip · tan = op/ady', color: C_HIP },
  { regla: 'Opuesto: no toca el ángulo', detalle: 'Si cambias de ángulo, opuesto y adyacente se intercambian', color: C_OP },
  { regla: '30° · 45° · 60°', detalle: 'sen: 1/2 · √2/2 · √3/2 — cos al revés — tan 45° = 1', color: C_SOL },
  { regla: 'Sin hipotenusa → tangente', detalle: 'Elevación: la altura es el opuesto y la distancia, el adyacente', color: C_AD },
];

/** Gráfico de cierre de L27. */
export function GraficoTrigonometriaReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={BounceInLeft.duration(520)
            .delay(i * 160)
            .reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(780).reduceMotion(RM)} style={styles.trampa}>
        sen 30° = 1/2, pero tan 30° = √3/3: no son lo mismo.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  grande: { color: '#e2e8f0', fontSize: 20, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  lienzo: { borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  etiquetas: { flexDirection: 'row', gap: 6 },
  etiqueta: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  etiquetaTxt: { fontSize: 13, fontWeight: '900' },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 16, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
