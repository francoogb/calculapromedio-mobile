import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  BounceInRight,
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { BotonMarca, Resultado, Segmentado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L22 (Teorema de Pitágoras). Mecánicas propias: verter los cuadraditos de los
 * cuadrados de los catetos en el de la hipotenusa, tocar la hipotenusa de un triángulo que gira,
 * recortar el cuadrado de un cateto y reacomodar lo que queda en un cuadrado, y tensar una
 * cuerda de 12 nudos hasta formar una esquina de 90° (la cuerda egipcia).
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_HIP = '#a78bfa';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const C_C = '#f472b6';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

/** Cuadradito con volumen que viaja a su destino cuando este cambia (nunca al montar). */
function Teja({
  x,
  y,
  lado,
  color,
  retraso = 0,
  visible = true,
}: {
  x: number;
  y: number;
  lado: number;
  color: string;
  retraso?: number;
  visible?: boolean;
}) {
  const tx = useSharedValue(x);
  const ty = useSharedValue(y);
  const vis = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    const cfg = { duration: 520, easing: EASE_IN_OUT, reduceMotion: RM };
    tx.set(withDelay(retraso, withTiming(x, cfg)));
    ty.set(withDelay(retraso, withTiming(y, cfg)));
  }, [x, y, retraso, tx, ty]);
  useEffect(() => {
    vis.set(withDelay(retraso, withTiming(visible ? 1 : 0, { duration: 380, reduceMotion: RM })));
  }, [visible, retraso, vis]);
  const estilo = useAnimatedStyle(() => ({
    opacity: vis.get(),
    transform: [
      { translateX: tx.get() },
      { translateY: ty.get() + (1 - vis.get()) * 40 },
      { scale: 0.4 + 0.6 * vis.get() },
    ],
  }));
  return <Animated.View pointerEvents="none" style={[styles.teja, { width: lado, height: lado, backgroundColor: color }, estilo]} />;
}

// ─── Intro: verter los cuadrados de los catetos en el de la hipotenusa ───────────────────

type IdCateto = 'a' | 'b';

/** Fase Descubrir: 3² + 4² cuadraditos llenan exactamente el cuadrado de 5 × 5. */
export function EscenaVerterCuadrados({ onMeta }: { onMeta: () => void }) {
  const [ancho, setAncho] = useState(0);
  const [vertidos, setVertidos] = useState<IdCateto[]>([]);
  const metaAvisada = useRef(false);
  const completo = vertidos.length === 2;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const u = Math.max(10, Math.min((ancho - 46) / 12, 26));
  const x0 = 14 + 3 * u;
  const y0 = 14 + 3 * u;
  const gx = x0 + 4 * u + 18;
  const gy = 14 + u;
  const alto = 48 + 7 * u;
  const lado = u - 3;
  const llenos = vertidos.reduce((s, id) => s + (id === 'a' ? 9 : 16), 0);

  // Dónde empieza a llenar cada cateto dentro del cuadrado de 5 × 5.
  const inicio = (id: IdCateto) => {
    const i = vertidos.indexOf(id);
    if (i < 0) return -1;
    if (i === 0) return 0;
    return vertidos[0] === 'a' ? 9 : 16;
  };
  const destino = (k: number) => ({ x: gx + (k % 5) * u + 1.5, y: gy + Math.floor(k / 5) * u + 1.5 });

  const tejas: { key: string; x: number; y: number; color: string; retraso: number }[] = [];
  for (const id of ['a', 'b'] as const) {
    const n = id === 'a' ? 3 : 4;
    const ini = inicio(id);
    for (let i = 0; i < n * n; i++) {
      const c = i % n;
      const r = Math.floor(i / n);
      const origen = id === 'a' ? { x: x0 - 3 * u + c * u + 1.5, y: y0 - 3 * u + r * u + 1.5 } : { x: x0 + c * u + 1.5, y: y0 + r * u + 1.5 };
      const pos = ini >= 0 ? destino(ini + i) : origen;
      tejas.push({ key: `${id}${i}`, ...pos, color: id === 'a' ? C_A : C_B, retraso: ini >= 0 ? i * 40 : 0 });
    }
  }

  const verter = (id: IdCateto) => setVertidos((v) => (v.includes(id) ? v : [...v, id]));
  const mx = x0 + 2 * u + 0.6 * 16;
  const my = y0 - 1.5 * u - 0.8 * 16;

  return (
    <Tarjeta logrado={completo}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <View style={{ height: alto }}>
            <Svg width={ancho} height={alto} style={StyleSheet.absoluteFill}>
              <Rect x={x0 - 3 * u} y={y0 - 3 * u} width={3 * u} height={3 * u} fill="none" stroke={C_A} strokeWidth={1.5} strokeDasharray="4 4" />
              <Rect x={x0} y={y0} width={4 * u} height={4 * u} fill="none" stroke={C_B} strokeWidth={1.5} strokeDasharray="4 4" />
              <Polygon points={`${x0},${y0} ${x0 + 4 * u},${y0} ${x0},${y0 - 3 * u}`} fill="rgba(148,163,184,0.14)" />
              <Line x1={x0} y1={y0} x2={x0} y2={y0 - 3 * u} stroke={C_A} strokeWidth={4} strokeLinecap="round" />
              <Line x1={x0} y1={y0} x2={x0 + 4 * u} y2={y0} stroke={C_B} strokeWidth={4} strokeLinecap="round" />
              <Line x1={x0} y1={y0 - 3 * u} x2={x0 + 4 * u} y2={y0} stroke={C_HIP} strokeWidth={4} strokeLinecap="round" />
              <Path d={`M ${x0 + 12} ${y0} L ${x0 + 12} ${y0 - 12} L ${x0} ${y0 - 12}`} stroke="#ffffff" strokeWidth={1.5} fill="none" />
              <SvgText x={mx} y={my} fill={C_HIP} fontSize={14} fontWeight="bold" textAnchor="middle">
                5
              </SvgText>
              {Array.from({ length: 25 }, (_, k) => (
                <Rect key={k} x={gx + (k % 5) * u} y={gy + Math.floor(k / 5) * u} width={u} height={u} fill="none" stroke="#334155" strokeWidth={1} />
              ))}
              <Rect x={gx} y={gy} width={5 * u} height={5 * u} fill="none" stroke={C_HIP} strokeWidth={2.5} />
              <SvgText x={gx + 2.5 * u} y={gy - 8} fill={C_HIP} fontSize={13} fontWeight="bold" textAnchor="middle">
                5 × 5
              </SvgText>
              <SvgText x={x0 - 1.5 * u} y={y0 + 18} fill={C_A} fontSize={13} fontWeight="bold" textAnchor="middle">
                3 × 3
              </SvgText>
              <SvgText x={x0 + 2 * u} y={y0 + 4 * u + 16} fill={C_B} fontSize={13} fontWeight="bold" textAnchor="middle">
                4 × 4
              </SvgText>
            </Svg>
            {tejas.map((t) => (
              <Teja key={t.key} x={t.x} y={t.y} lado={lado} color={t.color} retraso={t.retraso} />
            ))}
            {!vertidos.includes('a') && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Verter el cuadrado del cateto 3"
                onPress={() => verter('a')}
                style={[styles.zonaToque, { left: x0 - 3 * u, top: y0 - 3 * u, width: 3 * u, height: 3 * u }]}
              />
            )}
            {!vertidos.includes('b') && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Verter el cuadrado del cateto 4"
                onPress={() => verter('b')}
                style={[styles.zonaToque, { left: x0, top: y0, width: 4 * u, height: 4 * u }]}
              />
            )}
          </View>
        )}
      </View>
      <Text style={styles.contador}>
        Cuadrado de la hipotenusa: <Text style={{ color: C_HIP }}>{llenos}</Text> de 25
      </Text>
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? '9 + 16 = 25: los cuadrados de los catetos llenan justo el de la hipotenusa. 3² + 4² = 5².'
          : 'Toca el cuadrado de cada cateto para vaciarlo en el cuadrado de la hipotenusa.'}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso: tocar la hipotenusa de un triángulo que gira ──────────────────────────────────

type Lado = 'catA' | 'catB' | 'hip';
const RONDAS = [
  { catA: 4, catB: 3, giro: 0 },
  { catA: 4.2, catB: 2.4, giro: 150 },
  { catA: 3.2, catB: 3.6, giro: 250 },
];

/** La hipotenusa es el lado frente al ángulo recto, esté donde esté el triángulo. */
export function EscenaHipotenusa({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [ronda, setRonda] = useState(acertado ? RONDAS.length : 0);
  const [marcado, setMarcado] = useState<{ lado: Lado; ok: boolean } | null>(null);
  const logrado = ronda >= RONDAS.length;
  const r = RONDAS[Math.min(ronda, RONDAS.length - 1)];
  const giro = useSharedValue(r.giro);
  const S = Math.min(ancho - 20, 230);
  const k = S / 6.4;
  const G = { x: r.catA / 3, y: r.catB / 3 };
  const pto = (x: number, y: number) => ({ x: S / 2 + (x - G.x) * k, y: S / 2 - (y - G.y) * k });
  const O = pto(0, 0);
  const P = pto(r.catA, 0);
  const Q = pto(0, r.catB);
  const lados: { id: Lado; a: { x: number; y: number }; b: { x: number; y: number } }[] = [
    { id: 'catA', a: O, b: P },
    { id: 'catB', a: O, b: Q },
    { id: 'hip', a: P, b: Q },
  ];
  // Marca de ángulo recto: un cuadradito de 12 px en la esquina O.
  const ux = (P.x - O.x) / Math.hypot(P.x - O.x, P.y - O.y);
  const uy = (P.y - O.y) / Math.hypot(P.x - O.x, P.y - O.y);
  const vx = (Q.x - O.x) / Math.hypot(Q.x - O.x, Q.y - O.y);
  const vy = (Q.y - O.y) / Math.hypot(Q.x - O.x, Q.y - O.y);
  const m = 13;
  const marcaRecto = `M ${O.x + ux * m} ${O.y + uy * m} L ${O.x + (ux + vx) * m} ${O.y + (uy + vy) * m} L ${O.x + vx * m} ${O.y + vy * m}`;

  const tocar = (lado: Lado) => {
    if (logrado || marcado?.ok) return;
    if (lado !== 'hip') {
      setMarcado({ lado, ok: false });
      onError('Ese lado es un cateto: forma la esquina de 90° (la del cuadradito). La hipotenusa es el lado que queda enfrente de esa esquina.');
      return;
    }
    setMarcado({ lado, ok: true });
    setTimeout(() => {
      const n = ronda + 1;
      setMarcado(null);
      setRonda(n);
      const sig = RONDAS[n];
      if (sig) giro.set(withTiming(sig.giro, { duration: 900, easing: EASE_IN_OUT, reduceMotion: RM }));
      if (n === RONDAS.length) onCompletado();
    }, 750);
  };

  const estiloGiro = useAnimatedStyle(() => ({ transform: [{ rotate: `${giro.get()}deg` }] }));

  return (
    <Tarjeta logrado={logrado}>
      {logrado ? (
        <Resultado texto="La hipotenusa siempre está frente al ángulo de 90°, aunque el triángulo esté girado" />
      ) : (
        <>
          <Text style={styles.consigna}>Toca la hipotenusa</Text>
          <View style={[styles.lienzo, styles.centro]} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Animated.View style={[{ width: S, height: S }, estiloGiro]}>
                <Svg width={S} height={S}>
                  <Polygon points={`${O.x},${O.y} ${P.x},${P.y} ${Q.x},${Q.y}`} fill="rgba(148,163,184,0.12)" />
                  {lados.map((l) => {
                    const col = marcado?.lado === l.id ? (marcado.ok ? C_OK : C_ROJO) : '#e2e8f0';
                    return <Line key={l.id} x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} stroke={col} strokeWidth={5} strokeLinecap="round" />;
                  })}
                  <Path d={marcaRecto} stroke={C_B} strokeWidth={2} fill="none" />
                  {lados.map((l) => (
                    <Line
                      key={`t${l.id}`}
                      x1={l.a.x}
                      y1={l.a.y}
                      x2={l.b.x}
                      y2={l.b.y}
                      stroke="#ffffff"
                      strokeOpacity={0.01}
                      strokeWidth={30}
                      onPress={() => tocar(l.id)}
                    />
                  ))}
                </Svg>
              </Animated.View>
            )}
          </View>
          <Text style={styles.progreso}>
            Triángulo {ronda + 1} de {RONDAS.length}
          </Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: recortar el cuadrado de un cateto (escalera) ──────────────────────────────────

const CELDAS = Array.from({ length: 100 }, (_, i) => ({ c: i % 10, r: Math.floor(i / 10) }));
const CORTE = CELDAS.filter((p) => p.c < 6 && p.r < 6);
const RESTO = CELDAS.filter((p) => !(p.c < 6 && p.r < 6));

/** Escalera de 10 m con el pie a 6 m: 100 − 36 = 64 cuadraditos que forman un cuadrado de lado 8. */
export function EscenaRecortarCuadrado({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [recortado, setRecortado] = useState(acertado);
  const [lado, setLado] = useState(acertado ? 8 : 5);
  const [armado, setArmado] = useState<number | null>(acertado ? 8 : null);
  const [logrado, setLogrado] = useState(acertado);
  const g = Math.max(10, Math.min((ancho - 34) / 15, 22));
  const gx = 10;
  const gy = 12;
  const t = g - 2.5;

  const elegir = (i: number) => {
    if (recortado) return;
    if (i === 0) {
      onError('Si sumas, el lado que buscas saldría más largo que la escalera. La escalera es la hipotenusa, el lado mayor: al cateto que falta se le quita, no se le suma.');
      return;
    }
    setRecortado(true);
  };

  const armar = () => {
    if (logrado) return;
    setArmado(lado);
    const area = lado * lado;
    if (area < 64) {
      onError(`${lado} × ${lado} = ${area}: sobran ${64 - area} cuadraditos (los rojos). El lado tiene que ser mayor.`);
      return;
    }
    if (area > 64) {
      onError(`${lado} × ${lado} = ${area}: faltan ${area - 64} cuadraditos (los huecos rojos). El lado tiene que ser menor.`);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const posResto = (i: number) => {
    const k = armado;
    if (k === null) return RESTO[i];
    if (i < k * k) return { c: i % k, r: Math.floor(i / k) };
    const j = i - k * k;
    const libres = Math.max(1, 10 - k);
    return { c: k + (j % libres), r: Math.floor(j / libres) };
  };
  const huecos = armado !== null && armado * armado > 64 ? Array.from({ length: armado * armado - 64 }, (_, j) => 64 + j) : [];

  // Dibujo de la escalera a escala (pie 6, escalera 10, altura desconocida).
  const dx = gx + 10 * g + 14;
  const s = Math.min((ancho - dx - 26) / 6, 13);
  const piso = gy + 10 * g;
  const muro = dx + 6 * s;
  const tope = piso - 8 * s;

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <View style={{ height: piso + 16 }}>
            <Svg width={ancho} height={piso + 16} style={StyleSheet.absoluteFill}>
              <Rect x={gx} y={gy} width={10 * g} height={10 * g} fill="none" stroke={C_HIP} strokeWidth={2} />
              {!recortado && <Rect x={gx} y={gy} width={6 * g} height={6 * g} fill="none" stroke={C_A} strokeWidth={2.5} strokeDasharray="6 4" />}
              {huecos.map((j) => (
                <Rect
                  key={`h${j}`}
                  x={gx + (j % (armado ?? 1)) * g + 1}
                  y={gy + Math.floor(j / (armado ?? 1)) * g + 1}
                  width={t}
                  height={t}
                  fill="none"
                  stroke={C_ROJO}
                  strokeWidth={1.5}
                  strokeDasharray="3 2"
                />
              ))}
              <Line x1={muro} y1={piso} x2={muro} y2={tope - 6} stroke="#64748b" strokeWidth={4} />
              <Line x1={dx - 4} y1={piso} x2={muro + 6} y2={piso} stroke="#64748b" strokeWidth={3} />
              <Line x1={dx} y1={piso} x2={muro} y2={tope} stroke={C_HIP} strokeWidth={4} strokeLinecap="round" />
              <SvgText x={(dx + muro) / 2 - 6} y={(piso + tope) / 2 - 4} fill={C_HIP} fontSize={12} fontWeight="bold" textAnchor="end">
                10
              </SvgText>
              <SvgText x={(dx + muro) / 2} y={piso + 13} fill={C_A} fontSize={12} fontWeight="bold" textAnchor="middle">
                6
              </SvgText>
              <SvgText x={muro + 6} y={(piso + tope) / 2} fill={C_B} fontSize={13} fontWeight="bold">
                {logrado ? '8' : '?'}
              </SvgText>
            </Svg>
            {CORTE.map((p, i) => (
              <Teja
                key={`c${i}`}
                x={gx + p.c * g + 1.25}
                y={gy + p.r * g + 1.25}
                lado={t}
                color={recortado ? C_A : C_HIP}
                visible={!recortado}
                retraso={recortado ? (p.c + p.r) * 35 : 0}
              />
            ))}
            {RESTO.map((_, i) => {
              const p = posResto(i);
              const sobra = armado !== null && i >= armado * armado;
              return (
                <Teja
                  key={`r${i}`}
                  x={gx + p.c * g + 1.25}
                  y={gy + p.r * g + 1.25}
                  lado={t}
                  color={!recortado ? C_HIP : sobra ? C_ROJO : C_B}
                  retraso={armado !== null ? (i % 16) * 18 : 0}
                />
              );
            })}
          </View>
        )}
      </View>

      {!recortado ? (
        <>
          <Text style={styles.consigna}>
            La escalera mide 10: su cuadrado tiene <Text style={{ color: C_HIP }}>100</Text>. El pie está a 6: <Text style={{ color: C_A }}>6² = 36</Text>. ¿Qué haces
            con esos 36?
          </Text>
          <Segmentado opciones={['Sumar 36', 'Quitar 36']} elegida={null} onElegir={elegir} color={C_A} />
        </>
      ) : logrado ? (
        <Resultado texto="Altura = √64 = 8 m. Comprobación: 6² + 8² = 36 + 64 = 100 = 10²" />
      ) : (
        <Animated.View entering={FadeIn.duration(220).delay(500).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>
            Quedan <Text style={{ color: C_B }}>64</Text> cuadraditos: son el cuadrado de la altura. ¿Cuánto mide su lado?
          </Text>
          <Stepper
            etiqueta="Lado del cuadrado"
            valor={`${lado}`}
            color={C_B}
            onMenos={() => setLado((v) => Math.max(1, v - 1))}
            onMas={() => setLado((v) => Math.min(10, v + 1))}
            menosDeshabilitado={lado <= 1}
            masDeshabilitado={lado >= 10}
            accesibleMenos="Lado menor"
            accesibleMas="Lado mayor"
          />
          <BotonMarca texto="Armar el cuadrado" icono="grid-outline" onPress={armar} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso: la cuerda de 12 nudos ─────────────────────────────────────────────────────────

const NUDOS = 12;
const ALTO_CUERDA = 190;
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Punto = { x: number; y: number };

function TramoCuerda({ de, a, deT, aT, p, color }: { de: Punto; a: Punto; deT: Punto; aT: Punto; p: { get: () => number }; color: string }) {
  const props = useAnimatedProps(() => {
    const t = p.get();
    const x1 = de.x + (deT.x - de.x) * t;
    const y1 = de.y + (deT.y - de.y) * t;
    const x2 = a.x + (aT.x - a.x) * t;
    const y2 = a.y + (aT.y - a.y) * t;
    return { d: `M ${x1} ${y1} L ${x2} ${y2}` };
  });
  return <AnimatedPath animatedProps={props} stroke={color} strokeWidth={6} strokeLinecap="round" fill="none" />;
}

function Nudo({ recto, tenso, p }: { recto: Punto; tenso: Punto; p: { get: () => number } }) {
  const props = useAnimatedProps(() => {
    const t = p.get();
    return { cx: recto.x + (tenso.x - recto.x) * t, cy: recto.y + (tenso.y - recto.y) * t };
  });
  return <AnimatedCircle animatedProps={props} r={4.5} fill="#0B1020" stroke="#ffffff" strokeWidth={2} />;
}

/** Con una cuerda de 12 nudos, solo los lados 3, 4 y 5 forman una esquina de 90°. */
export function EscenaCuerdaNudos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [a, setA] = useState(acertado ? 3 : 2);
  const [b, setB] = useState(acertado ? 4 : 5);
  const [tenso, setTenso] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);
  const p = useSharedValue(acertado ? 1 : 0);
  const c = NUDOS - a - b;
  const u = Math.max(10, Math.min((ancho - 40) / NUDOS, 26));
  const base = ALTO_CUERDA - 22;

  // Cuerda recta.
  const X0 = (ancho - NUDOS * u) / 2;
  const As = { x: X0, y: base };
  const Bs = { x: X0 + a * u, y: base };
  const Cs = { x: X0 + (a + b) * u, y: base };
  const Fs = { x: X0 + NUDOS * u, y: base };

  // Triángulo: lado a en la base (A → B), C a distancia b de B y c de A.
  const ordenados = [a, b, c].sort((x, y) => x - y);
  const cierra = c >= 1 && ordenados[0] + ordenados[1] > ordenados[2];
  const cxL = cierra ? (a * a + c * c - b * b) / (2 * a) : 0;
  const cyL = cierra ? Math.sqrt(Math.max(0, c * c - cxL * cxL)) : 0;
  const xmin = Math.min(0, cxL);
  const xmax = Math.max(a, cxL);
  const off = ancho / 2 - ((xmin + xmax) / 2) * u;
  const At = { x: off, y: base };
  const Bt = { x: off + a * u, y: base };
  const Ct = { x: off + cxL * u, y: base - cyL * u };

  // Nudos: posición j a lo largo de la cuerda, recta y tensada.
  const enTramo = (j: number): Punto => {
    if (j <= a) return { x: At.x + ((Bt.x - At.x) * j) / a, y: At.y + ((Bt.y - At.y) * j) / a };
    if (j <= a + b) {
      const f = (j - a) / b;
      return { x: Bt.x + (Ct.x - Bt.x) * f, y: Bt.y + (Ct.y - Bt.y) * f };
    }
    const f = (j - a - b) / c;
    return { x: Ct.x + (At.x - Ct.x) * f, y: Ct.y + (At.y - Ct.y) * f };
  };

  // Ángulo mayor: frente al lado mayor.
  const mayor = ordenados[2];
  const x = ordenados[0];
  const y = ordenados[1];
  const angMayor = cierra ? Math.round((Math.acos((x * x + y * y - mayor * mayor) / (2 * x * y)) * 180) / Math.PI) : 0;
  const vertMayor = mayor === a ? Ct : mayor === b ? At : Bt;
  const centro = { x: (At.x + Bt.x + Ct.x) / 3, y: (At.y + Bt.y + Ct.y) / 3 };
  const etq = { x: vertMayor.x + (centro.x - vertMayor.x) * 0.6, y: vertMayor.y + (centro.y - vertMayor.y) * 0.6 + 4 };

  const cambiar = (fn: () => void) => {
    if (logrado) return;
    fn();
    setTenso(false);
    p.set(withTiming(0, { duration: 260, reduceMotion: RM }));
  };

  const tensar = () => {
    if (logrado) return;
    const o = [a, b, NUDOS - a - b].sort((m1, m2) => m1 - m2);
    if (o[0] + o[1] <= o[2]) {
      onError(
        o[0] + o[1] === o[2]
          ? `${o[0]} + ${o[1]} = ${o[2]}: los dos lados cortos quedan acostados sobre el largo y no se forma esquina.`
          : `${o[0]} + ${o[1]} = ${o[0] + o[1]} es menor que ${o[2]}: los dos lados cortos no alcanzan a juntarse.`
      );
      return;
    }
    setTenso(true);
    p.set(withTiming(1, { duration: 900, easing: EASE_IN_OUT, reduceMotion: RM }));
    const [m1, m2, l] = o;
    if (m1 * m1 + m2 * m2 !== l * l) {
      const ang = Math.round((Math.acos((m1 * m1 + m2 * m2 - l * l) / (2 * m1 * m2)) * 180) / Math.PI);
      onError(
        `${m1}² + ${m2}² = ${m1 * m1 + m2 * m2} y ${l}² = ${l * l}: no son iguales, así que la esquina mayor mide unos ${ang}°, no 90°. Busca lados con a² + b² = c².`
      );
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={ALTO_CUERDA}>
            {c >= 1 && (
              <>
                <TramoCuerda de={As} a={Bs} deT={At} aT={Bt} p={p} color={C_A} />
                <TramoCuerda de={Bs} a={Cs} deT={Bt} aT={Ct} p={p} color={C_B} />
                <TramoCuerda de={Cs} a={Fs} deT={Ct} aT={At} p={p} color={C_C} />
                {Array.from({ length: NUDOS + 1 }, (_, j) => (
                  <Nudo key={`${a}-${b}-${j}`} recto={{ x: X0 + j * u, y: base }} tenso={cierra ? enTramo(j % NUDOS) : { x: X0 + j * u, y: base }} p={p} />
                ))}
              </>
            )}
            {tenso && cierra && (
              <SvgText x={etq.x} y={etq.y} fill={angMayor === 90 ? C_OK : C_ROJO} fontSize={13} fontWeight="bold" textAnchor="middle">
                {angMayor}°
              </SvgText>
            )}
          </Svg>
        )}
      </View>
      <Text style={styles.contador}>
        <Text style={{ color: C_A }}>{a}</Text> + <Text style={{ color: C_B }}>{b}</Text> +{' '}
        <Text style={{ color: C_C }}>{c}</Text> = 12 nudos
      </Text>
      {logrado ? (
        <Resultado texto="3² + 4² = 9 + 16 = 25 = 5²: la cuerda forma una esquina de 90°" />
      ) : (
        <>
          <Stepper
            etiqueta="Tramo 1"
            valor={`${a}`}
            color={C_A}
            onMenos={() => cambiar(() => setA((v) => Math.max(1, v - 1)))}
            onMas={() => cambiar(() => setA((v) => Math.min(NUDOS - 1 - b, v + 1)))}
            menosDeshabilitado={a <= 1}
            masDeshabilitado={a + b >= NUDOS - 1}
            accesibleMenos="Tramo 1 más corto"
            accesibleMas="Tramo 1 más largo"
          />
          <Stepper
            etiqueta="Tramo 2"
            valor={`${b}`}
            color={C_B}
            onMenos={() => cambiar(() => setB((v) => Math.max(1, v - 1)))}
            onMas={() => cambiar(() => setB((v) => Math.min(NUDOS - 1 - a, v + 1)))}
            menosDeshabilitado={b <= 1}
            masDeshabilitado={a + b >= NUDOS - 1}
            accesibleMenos="Tramo 2 más corto"
            accesibleMas="Tramo 2 más largo"
          />
          <BotonMarca texto={tenso ? 'Cambia un tramo' : 'Tensar la cuerda'} icono="git-merge-outline" deshabilitado={tenso} onPress={tensar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'Hipotenusa: c² = a² + b²', detalle: 'Para el lado mayor se suma. Catetos 6 y 8 → √100 = 10', color: C_HIP },
  { regla: 'Cateto: a² = c² − b²', detalle: 'Para un cateto se resta. Escalera 10, pie 6 → √64 = 8', color: C_A },
  { regla: 'No olvides la raíz', detalle: 'c² = 100 da c = 10, no 100. Y nunca c = a + b', color: C_B },
  { regla: 'Ternas: 3-4-5 · 5-12-13 · 8-15-17', detalle: 'Y sus múltiplos: 6-8-10, 9-12-15…', color: C_OK },
];

/** Gráfico de cierre de L22. */
export function GraficoPitagorasReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={BounceInRight.duration(520).delay(i * 170).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(820).reduceMotion(RM)} style={styles.trampa}>
        Solo vale en triángulos rectángulos: la hipotenusa está frente al ángulo de 90°.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  contador: { color: '#e2e8f0', fontSize: 16, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  lienzo: { borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  zonaToque: { position: 'absolute' },
  teja: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.45)',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.35)',
  },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 16, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
