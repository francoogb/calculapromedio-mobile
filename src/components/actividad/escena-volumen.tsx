import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FlipInYRight,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L41 (Volumen y cuerpos geométricos). Mecánicas propias: construir cajas isométricas
 * de cubitos con tres controles (volumen = base × altura), abrir una caja en su red y emparejar
 * las caras iguales (el «2» del área total), y elegir la moneda que sirve de base a una lata
 * —la del diámetro se desborda— para apilarla hasta llenar el cilindro.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_C = '#f472b6';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

// ─── Intro: cajas de cubitos ─────────────────────────────────────────────────────────────

const META_V = 24;
const ALTO_ISO = 230;
const COS30 = Math.cos(Math.PI / 6);

/** Fase Descubrir: volumen = largo × ancho × alto. Hay que armar dos cajas distintas de 24 cubitos. */
export function EscenaCajasCubitos({ onMeta }: { onMeta: () => void }) {
  const [ancho, setAncho] = useState(0);
  const [l, setL] = useState(2);
  const [a, setA] = useState(2);
  const [h, setH] = useState(2);
  const [encontradas, setEncontradas] = useState<string[]>([]);
  const metaAvisada = useRef(false);
  const v = l * a * h;
  const completo = encontradas.length >= 2;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  // Al cambiar una medida, si la caja tiene 24 cubitos se anota (sin importar el orden de las medidas).
  const cambiar = (nl: number, na: number, nh: number) => {
    setL(nl);
    setA(na);
    setH(nh);
    if (nl * na * nh !== META_V) return;
    const clave = [nl, na, nh].sort((x, y) => x - y).join(' × ');
    setEncontradas((e) => (e.includes(clave) ? e : [...e, clave]));
  };

  const c = Math.max(8, Math.min((ancho - 40) / (COS30 * 9), (ALTO_ISO - 30) / 10.5));
  const k = c * COS30;
  const ox = ancho / 2 - ((l - a) * k) / 2;
  const oy = ALTO_ISO - 14 - ((l + a) / 2) * c;
  const P = (x: number, y: number, z: number) => `${ox + (x - y) * k},${oy + ((x + y) / 2) * c - z * c}`;
  const pt = (x: number, y: number, z: number) => ({ x: ox + (x - y) * k, y: oy + ((x + y) / 2) * c - z * c });

  const lineas: { a: { x: number; y: number }; b: { x: number; y: number } }[] = [];
  // Tapa (z = h): líneas en x e y
  for (let i = 1; i < l; i++) lineas.push({ a: pt(i, 0, h), b: pt(i, a, h) });
  for (let j = 1; j < a; j++) lineas.push({ a: pt(0, j, h), b: pt(l, j, h) });
  // Cara x = l
  for (let j = 1; j < a; j++) lineas.push({ a: pt(l, j, 0), b: pt(l, j, h) });
  for (let z = 1; z < h; z++) lineas.push({ a: pt(l, 0, z), b: pt(l, a, z) });
  // Cara y = a
  for (let i = 1; i < l; i++) lineas.push({ a: pt(i, a, 0), b: pt(i, a, h) });
  for (let z = 1; z < h; z++) lineas.push({ a: pt(0, a, z), b: pt(l, a, z) });

  return (
    <Tarjeta logrado={completo}>
      <Text style={styles.grande}>
        <Text style={{ color: C_A }}>{l}</Text> × <Text style={{ color: C_B }}>{a}</Text> × <Text style={{ color: C_C }}>{h}</Text> ={' '}
        <Text style={{ color: v === META_V ? C_OK : '#ffffff' }}>{v}</Text> cubitos
      </Text>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={ALTO_ISO}>
            <Polygon points={`${P(0, 0, h)} ${P(l, 0, h)} ${P(l, a, h)} ${P(0, a, h)}`} fill="#7dd3fc" />
            <Polygon points={`${P(l, 0, 0)} ${P(l, a, 0)} ${P(l, a, h)} ${P(l, 0, h)}`} fill="#0e7490" />
            <Polygon points={`${P(0, a, 0)} ${P(l, a, 0)} ${P(l, a, h)} ${P(0, a, h)}`} fill="#0891b2" />
            {lineas.map((s, i) => (
              <Line key={i} x1={s.a.x} y1={s.a.y} x2={s.b.x} y2={s.b.y} stroke="rgba(11,16,32,0.55)" strokeWidth={1.2} />
            ))}
            <Polygon
              points={`${P(0, 0, h)} ${P(l, 0, h)} ${P(l, 0, 0)} ${P(l, a, 0)} ${P(0, a, 0)} ${P(0, a, h)}`}
              fill="none"
              stroke="#e0f2fe"
              strokeWidth={2}
            />
            <Line x1={pt(l, a, h).x} y1={pt(l, a, h).y} x2={pt(l, a, 0).x} y2={pt(l, a, 0).y} stroke="#e0f2fe" strokeWidth={1.5} />
            <Line x1={pt(l, a, h).x} y1={pt(l, a, h).y} x2={pt(l, 0, h).x} y2={pt(l, 0, h).y} stroke="#e0f2fe" strokeWidth={1.5} />
            <Line x1={pt(l, a, h).x} y1={pt(l, a, h).y} x2={pt(0, a, h).x} y2={pt(0, a, h).y} stroke="#e0f2fe" strokeWidth={1.5} />
          </Svg>
        )}
      </View>
      <View style={styles.controlesFila}>
        <MiniStepper etiqueta="Largo" valor={l} color={C_A} min={1} max={5} onCambiar={(n) => cambiar(n, a, h)} />
        <MiniStepper etiqueta="Ancho" valor={a} color={C_B} min={1} max={4} onCambiar={(n) => cambiar(l, n, h)} />
        <MiniStepper etiqueta="Alto" valor={h} color={C_C} min={1} max={6} onCambiar={(n) => cambiar(l, a, n)} />
      </View>
      <View style={styles.leyenda}>
        {encontradas.map((e) => (
          <Animated.View key={e} entering={FadeIn.duration(260).reduceMotion(RM)} style={[styles.chip, { borderColor: C_OK }]}>
            <Text style={[styles.chipTxt, { color: C_OK }]}>{e}</Text>
          </Animated.View>
        ))}
      </View>
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'Distintas formas, el mismo volumen: la base (largo × ancho) dice cuántos cubitos tiene cada capa y el alto, cuántas capas hay.'
          : `Arma dos cajas distintas de ${META_V} cubitos (${encontradas.length} de 2).`}
      </Text>
    </Tarjeta>
  );
}

function MiniStepper({
  etiqueta,
  valor,
  color,
  min,
  max,
  onCambiar,
}: {
  etiqueta: string;
  valor: number;
  color: string;
  min: number;
  max: number;
  onCambiar: (v: number) => void;
}) {
  return (
    <View style={styles.mini}>
      <Text style={[styles.miniEtiqueta, { color }]}>{etiqueta}</Text>
      <View style={styles.miniFila}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${etiqueta} menos`}
          disabled={valor <= min}
          onPress={() => onCambiar(valor - 1)}
          style={({ pressed }) => [styles.miniBoton, { opacity: valor <= min ? 0.35 : 1, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
          <Text style={styles.miniBotonTxt}>−</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${etiqueta} más`}
          disabled={valor >= max}
          onPress={() => onCambiar(valor + 1)}
          style={({ pressed }) => [styles.miniBoton, { opacity: valor >= max ? 0.35 : 1, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
          <Text style={styles.miniBotonTxt}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ─── Paso: abrir la caja y emparejar sus caras ───────────────────────────────────────────

type Cara = { id: number; w: number; h: number; x: number; y: number; nombre: string };
// Red de una caja de 4 × 3 × 2, en unidades: base 4 × 3 al centro.
const CARAS: Cara[] = [
  { id: 0, w: 4, h: 3, x: 2, y: 2, nombre: 'base' },
  { id: 1, w: 4, h: 2, x: 2, y: 0, nombre: 'frente' },
  { id: 2, w: 2, h: 3, x: 0, y: 2, nombre: 'izquierda' },
  { id: 3, w: 2, h: 3, x: 6, y: 2, nombre: 'derecha' },
  { id: 4, w: 4, h: 2, x: 2, y: 5, nombre: 'atrás' },
  { id: 5, w: 4, h: 3, x: 2, y: 7, nombre: 'tapa' },
];
const mismaForma = (p: Cara, q: Cara) => (p.w === q.w && p.h === q.h) || (p.w === q.h && p.h === q.w);
const COLORES_PAR = [C_A, C_B, C_C];

function CaraRed({
  cara,
  u,
  ox,
  abierta,
  color,
  marcada,
  onPress,
}: {
  cara: Cara;
  u: number;
  ox: number;
  abierta: boolean;
  color: string | null;
  marcada: boolean;
  onPress: () => void;
}) {
  const p = useSharedValue(abierta ? 1 : 0);
  useEffect(() => {
    if (abierta) p.set(withDelay(cara.id * 90, withTiming(1, { duration: 620, easing: EASE_IN_OUT, reduceMotion: RM })));
  }, [abierta, cara.id, p]);
  // Todas parten apiladas sobre la base y se deslizan a su lugar en la red.
  const desdeX = (2 + (4 - cara.w) / 2) * u;
  const desdeY = (2 + (3 - cara.h) / 2) * u;
  const estilo = useAnimatedStyle(() => ({
    transform: [{ translateX: desdeX + (cara.x * u - desdeX) * p.get() }, { translateY: desdeY + (cara.y * u - desdeY) * p.get() }],
  }));
  return (
    <Animated.View style={[styles.cara, { left: ox, width: cara.w * u, height: cara.h * u }, estilo]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Cara ${cara.nombre}, ${cara.w} por ${cara.h}`}
        onPress={onPress}
        style={[
          styles.caraFondo,
          {
            backgroundColor: color ? `${color}55` : '#1b2440',
            borderColor: marcada ? '#ffffff' : (color ?? '#3b4a6b'),
            borderWidth: marcada ? 3 : 2,
          },
        ]}>
        <Text style={[styles.caraTxt, color ? { color } : null]}>
          {cara.w} × {cara.h}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

/** Caja de 4 × 3 × 2: sus 6 caras forman 3 parejas. Área total = 2 · (12 + 8 + 6) = 52. */
export function EscenaRedCaja({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [abierta, setAbierta] = useState(acertado);
  const [pares, setPares] = useState<number[][]>(acertado ? [[0, 5], [1, 4], [2, 3]] : []);
  const [elegida, setElegida] = useState<number | null>(null);
  const [logrado, setLogrado] = useState(acertado);
  const u = Math.max(10, Math.min((ancho - 20) / 8, 26));
  const ox = (ancho - 8 * u) / 2;
  const emparejadas = pares.length === 3;

  const tocar = (id: number) => {
    if (!abierta || emparejadas) return;
    if (pares.some((p) => p.includes(id))) return;
    if (elegida === null || elegida === id) {
      setElegida(elegida === id ? null : id);
      return;
    }
    const p = CARAS[elegida];
    const q = CARAS[id];
    if (!p || !q) return;
    if (!mismaForma(p, q)) {
      onError(`La cara de ${p.w} × ${p.h} y la de ${q.w} × ${q.h} no son iguales. Cada cara de la caja tiene una gemela al frente: busca la de las mismas medidas.`);
      setElegida(null);
      return;
    }
    setPares([...pares, [elegida, id]]);
    setElegida(null);
  };

  const elegirArea = (i: number) => {
    if (logrado) return;
    if (i === 0) {
      onError('26 suma cada tipo de cara una sola vez (12 + 8 + 6). Pero ya viste que cada cara tiene su gemela: hay que contar las dos.');
      return;
    }
    if (i === 2) {
      onError('24 es el volumen (4 × 3 × 2 cubitos que caben adentro). El área es lo que cubre la caja por fuera: la suma de las 6 caras.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const colorDe = (id: number) => {
    const n = pares.findIndex((p) => p.includes(id));
    return n >= 0 ? COLORES_PAR[n] : null;
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <View style={{ height: 10 * u + 16, marginTop: 8 }}>
            {CARAS.map((cara) => (
              <CaraRed
                key={cara.id}
                cara={cara}
                u={u}
                ox={ox}
                abierta={abierta}
                color={colorDe(cara.id)}
                marcada={elegida === cara.id}
                onPress={() => tocar(cara.id)}
              />
            ))}
          </View>
        )}
      </View>
      {!abierta ? (
        <>
          <Text style={styles.estado}>Una caja de 4 × 3 × 2. Ábrela para ver sus caras extendidas.</Text>
          <BotonMarca texto="Abrir la caja" icono="cube-outline" onPress={() => setAbierta(true)} />
        </>
      ) : !emparejadas ? (
        <Text style={styles.estado}>Toca dos caras iguales para emparejarlas ({pares.length} de 3 parejas).</Text>
      ) : logrado ? (
        <Resultado texto="Área total = 2 · (12 + 8 + 6) = 52. Cada cara tiene su gemela: por eso el 2" />
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>Áreas de las parejas: 4 × 3 = 12, 4 × 2 = 8 y 2 × 3 = 6. ¿Cuál es el área total de la caja?</Text>
          <Segmentado opciones={['26', '52', '24']} elegida={null} onElegir={elegirArea} color={C_K} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso: la moneda que cabe en la lata ─────────────────────────────────────────────────

const D_LATA = 6;
const H_LATA = 5;
const MONEDAS = [
  { r: 6, txt: 'r = 6' },
  { r: 3, txt: 'r = 3' },
  { r: 1.5, txt: 'r = 1,5' },
];
const R_OK = 3;

function Moneda({ cx, y, rx, u, indice, puesta }: { cx: number; y: number; rx: number; u: number; indice: number; puesta: boolean }) {
  const p = useSharedValue(puesta ? 1 : 0);
  useEffect(() => {
    p.set(withDelay(indice * 230, withTiming(1, { duration: 420, easing: Easing.out(Easing.quad), reduceMotion: RM })));
  }, [indice, p]);
  const estilo = useAnimatedStyle(() => ({ opacity: p.get(), transform: [{ translateY: (1 - p.get()) * -90 }] }));
  const ry = rx * 0.28;
  const grosor = u * 0.82;
  return (
    <Animated.View style={[styles.moneda, { left: cx - rx - 2, top: y - ry - 2, width: 2 * rx + 4, height: 2 * ry + grosor + 4 }, estilo]} pointerEvents="none">
      <Svg width={2 * rx + 4} height={2 * ry + grosor + 4}>
        <Rect x={2} y={ry + 2} width={2 * rx} height={grosor} fill="#b45309" />
        <Ellipse cx={rx + 2} cy={ry + 2 + grosor} rx={rx} ry={ry} fill="#b45309" />
        <Ellipse cx={rx + 2} cy={ry + 2} rx={rx} ry={ry} fill={C_B} stroke="#fde68a" strokeWidth={1.5} />
      </Svg>
    </Animated.View>
  );
}

/** Lata de diámetro 6 y alto 5: la base es un círculo de radio 3. V = π · 3² · 5 = 45π. */
export function EscenaMonedasLata({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [elegida, setElegida] = useState<number | null>(acertado ? 1 : null);
  const [apilada, setApilada] = useState(acertado);
  const u = Math.max(10, Math.min((ancho - 30) / 12, 24));
  const cx = ancho / 2;
  const rLata = (D_LATA / 2) * u;
  const ry = rLata * 0.28;
  const base = 20 + 12 * 0.28 * u + H_LATA * u + 20;
  const tope = base - H_LATA * u;
  const alto = base + ry + 30;
  const moneda = elegida === null ? null : MONEDAS[elegida];

  const elegir = (i: number) => {
    if (apilada) return;
    const m = MONEDAS[i];
    if (!m) return;
    setElegida(i);
    if (m.r === 6) {
      onError('Usaste el diámetro (6) como radio: la moneda se sale de la lata. El radio es la mitad del diámetro, y con el doble de radio el área de la base es 4 veces mayor.');
      return;
    }
    if (m.r === 1.5) {
      onError('Esa moneda es muy chica: dividiste por 2 dos veces. El radio es la mitad del diámetro: 6 / 2 = 3.');
      return;
    }
    setTimeout(() => {
      setApilada(true);
      onCompletado();
    }, 400);
  };

  return (
    <Tarjeta logrado={apilada}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <View style={{ height: alto }}>
            <Svg width={ancho} height={alto} style={StyleSheet.absoluteFill}>
              <Rect x={cx - rLata} y={tope} width={2 * rLata} height={H_LATA * u} fill="rgba(148,163,184,0.12)" />
              <Ellipse cx={cx} cy={base} rx={rLata} ry={ry} fill="rgba(148,163,184,0.12)" stroke="#94a3b8" strokeWidth={2} />
              <Line x1={cx - rLata} y1={tope} x2={cx - rLata} y2={base} stroke="#94a3b8" strokeWidth={2} />
              <Line x1={cx + rLata} y1={tope} x2={cx + rLata} y2={base} stroke="#94a3b8" strokeWidth={2} />
              <Ellipse cx={cx} cy={tope} rx={rLata} ry={ry} fill="none" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 4" />
              <Line x1={cx - rLata} y1={base + ry + 14} x2={cx + rLata} y2={base + ry + 14} stroke={C_A} strokeWidth={2} />
              <SvgText x={cx} y={base + ry + 28} fill={C_A} fontSize={12} fontWeight="bold" textAnchor="middle">
                diámetro 6
              </SvgText>
              <SvgText x={cx + rLata + 8} y={(tope + base) / 2} fill={C_C} fontSize={12} fontWeight="bold">
                alto 5
              </SvgText>
              {moneda && !apilada && (
                <Ellipse
                  cx={cx}
                  cy={tope - 10}
                  rx={moneda.r * u}
                  ry={moneda.r * u * 0.28}
                  fill={moneda.r === R_OK ? `${C_B}cc` : `${C_ROJO}66`}
                  stroke={moneda.r === R_OK ? '#fde68a' : C_ROJO}
                  strokeWidth={2}
                />
              )}
            </Svg>
            {apilada &&
              Array.from({ length: H_LATA }, (_, i) => (
                <Moneda key={i} cx={cx} y={base - (i + 1) * u + 2} rx={rLata - 2} u={u} indice={i} puesta={acertado} />
              ))}
          </View>
        )}
      </View>
      {apilada ? (
        <Resultado texto="Base: π · 3² = 9π. Cinco capas de alto: V = 9π · 5 = 45π ≈ 141" />
      ) : (
        <>
          <Text style={styles.consigna}>¿Qué moneda sirve como base para llenar la lata apilando capas?</Text>
          <Segmentado opciones={MONEDAS.map((m) => m.txt)} elegida={elegida} onElegir={elegir} color={C_B} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'Volumen = base × altura', detalle: 'Cubo a³ · caja l × a × h · cilindro π r² h', color: C_A },
  { regla: 'Área total: suma de las caras', detalle: 'Caja 2(la + lh + ah) · cubo 6a²', color: C_K },
  { regla: 'Cilindro: el radio es la mitad', detalle: 'Diámetro 6 → r = 3. Con r = 6 el volumen sale 4 veces mayor', color: C_B },
  { regla: '1 litro = 1.000 cm³', detalle: 'Volumen en cm³ ÷ 1.000 = litros', color: C_C },
];

/** Gráfico de cierre de L41. */
export function GraficoVolumenReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={FlipInYRight.duration(440).delay(i * 160).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(780).reduceMotion(RM)} style={styles.trampa}>
        Volumen en unidades cúbicas (cm³), área en cuadradas (cm²): no las mezcles.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  grande: { color: '#e2e8f0', fontSize: 20, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  lienzo: { borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  controlesFila: { flexDirection: 'row', gap: 8 },
  mini: { flex: 1, alignItems: 'center', gap: 4 },
  miniEtiqueta: { fontSize: 12, fontWeight: '900' },
  miniFila: { flexDirection: 'row', gap: 6 },
  miniBoton: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#4f46e5' },
  miniBotonTxt: { color: '#ffffff', fontSize: 22, fontWeight: '900' },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5 },
  chipTxt: { fontSize: 13, fontWeight: '900' },
  cara: { position: 'absolute', top: 0, padding: 1.5 },
  caraFondo: { flex: 1, borderRadius: 6, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4 },
  caraTxt: { color: '#e2e8f0', fontSize: 13, fontWeight: '900' },
  moneda: { position: 'absolute' },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 16, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
