import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  LightSpeedInLeft,
  ReduceMotion,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L20 (Ángulos). Mecánicas propias: girar un rayo sobre un transportador, encajar
 * cuñas en una esquina y en una línea recta, y pintar con dos colores los 8 ángulos de dos
 * paralelas cortadas por una transversal.
 */

const colors = Colors.dark;
const C_AGUDO = '#22d3ee';
const C_OBTUSO = '#fbbf24';
const C_RECTO = '#a78bfa';
const C_LLANO = '#f472b6';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
const RAD = Math.PI / 180;

/** Sector circular de a1° a a2° (sentido antihorario, como en el cuaderno). */
function sector(cx: number, cy: number, r: number, a1: number, a2: number): string {
  'worklet';
  const x1 = cx + r * Math.cos(a1 * (Math.PI / 180));
  const y1 = cy - r * Math.sin(a1 * (Math.PI / 180));
  const x2 = cx + r * Math.cos(a2 * (Math.PI / 180));
  const y2 = cy - r * Math.sin(a2 * (Math.PI / 180));
  const grande = a2 - a1 > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${grande} 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

const clase = (g: number) =>
  g === 90 ? { nombre: 'Recto', color: C_RECTO } : g === 180 ? { nombre: 'Llano', color: C_LLANO } : g < 90 ? { nombre: 'Agudo', color: C_AGUDO } : { nombre: 'Obtuso', color: C_OBTUSO };

// ─── Intro: girar un rayo sobre el transportador ─────────────────────────────────────────

const ALTO_T = 190;
const CLASES = ['Agudo', 'Recto', 'Obtuso', 'Llano'];

/** Fase Descubrir: girar el rayo y encontrar los cuatro tipos de ángulo. */
export function EscenaTransportador({ onMeta }: { onMeta: () => void }) {
  const [ancho, setAncho] = useState(0);
  const [grados, setGrados] = useState(40);
  const [vistos, setVistos] = useState<string[]>(['Agudo']);
  const metaAvisada = useRef(false);
  const ultimo = useSharedValue(40);
  const completo = CLASES.every((c) => vistos.includes(c));
  const c = clase(grados);
  const cx = ancho / 2;
  const cy = ALTO_T - 24;
  const r = Math.min(ancho / 2 - 24, 140);

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const fijar = (g: number) => {
    const v = Math.max(5, Math.min(180, g));
    setGrados(v);
    const n = clase(v).nombre;
    setVistos((p) => (p.includes(n) ? p : [...p, n]));
  };

  const pan = Gesture.Pan()
    .minDistance(1)
    .onUpdate((e) => {
      const ang = (Math.atan2(cy - e.y, e.x - cx) * 180) / Math.PI;
      const g = Math.max(5, Math.min(180, Math.round((ang < -90 ? 180 : ang < 0 ? 0 : ang) / 5) * 5));
      if (g !== ultimo.get()) {
        ultimo.set(g);
        scheduleOnRN(fijar, g);
      }
    });

  return (
    <Tarjeta logrado={completo}>
      <Text style={[styles.grados, { color: c.color }]}>
        {grados}° · {c.nombre}
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Svg width={ancho} height={ALTO_T}>
                <Path d={sector(cx, cy, r, 0, 180)} fill="rgba(148,163,184,0.06)" stroke="#334155" strokeWidth={1.5} />
                {Array.from({ length: 19 }, (_, i) => {
                  const a = i * 10 * RAD;
                  const largo = i % 9 === 0 ? 14 : 7;
                  return (
                    <Line
                      key={i}
                      x1={cx + (r - largo) * Math.cos(a)}
                      y1={cy - (r - largo) * Math.sin(a)}
                      x2={cx + r * Math.cos(a)}
                      y2={cy - r * Math.sin(a)}
                      stroke="#64748b"
                      strokeWidth={1.5}
                    />
                  );
                })}
                <Path d={sector(cx, cy, r * 0.42, 0, grados)} fill={`${c.color}55`} stroke={c.color} strokeWidth={2} />
                <Line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#e2e8f0" strokeWidth={4} strokeLinecap="round" />
                <Line
                  x1={cx}
                  y1={cy}
                  x2={cx + r * Math.cos(grados * RAD)}
                  y2={cy - r * Math.sin(grados * RAD)}
                  stroke={c.color}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <Circle cx={cx + r * Math.cos(grados * RAD)} cy={cy - r * Math.sin(grados * RAD)} r={13} fill={c.color} stroke="#ffffff" strokeWidth={2.5} />
                <Circle cx={cx} cy={cy} r={5} fill="#ffffff" />
                {grados === 90 && <Path d={`M ${cx + 16} ${cy} L ${cx + 16} ${cy - 16} L ${cx} ${cy - 16}`} stroke={C_RECTO} strokeWidth={2} fill="none" />}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.chipsClase}>
        {CLASES.map((n) => {
          const visto = vistos.includes(n);
          const col = clase(n === 'Agudo' ? 40 : n === 'Recto' ? 90 : n === 'Obtuso' ? 130 : 180).color;
          return (
            <View key={n} style={[styles.chipClase, { borderColor: visto ? col : '#334155', backgroundColor: visto ? `${col}22` : 'transparent' }]}>
              <Ionicons name={visto ? 'checkmark-circle' : 'ellipse-outline'} size={14} color={visto ? col : '#475569'} />
              <Text style={[styles.chipClaseTxt, { color: visto ? col : colors.textMuted }]}>{n}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.fila}>
        <BotonRedondo icono="remove" onPress={() => fijar(grados - 5)} />
        <Text style={[styles.estado, styles.flex, completo && { color: '#86efac' }]}>
          {completo
            ? 'Agudo < 90° · recto = 90° · obtuso entre 90° y 180° · llano = 180°.'
            : 'Arrastra la punta del rayo y encuentra los 4 tipos de ángulo.'}
        </Text>
        <BotonRedondo icono="add" onPress={() => fijar(grados + 5)} />
      </View>
    </Tarjeta>
  );
}

function BotonRedondo({ icono, onPress }: { icono: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={icono === 'add' ? 'Abrir 5 grados' : 'Cerrar 5 grados'}
      onPress={onPress}
      style={({ pressed }) => [styles.botonRedondo, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
      <Ionicons name={icono} size={20} color="#ffffff" />
    </Pressable>
  );
}

// ─── Paso: encajar cuñas (complemento y suplemento) ──────────────────────────────────────

const DADO = 35;
const ETAPAS_CUNA = [
  { total: 90, nombre: 'la esquina (90°)', opciones: [45, 55, 65, 145], correcta: 55 },
  { total: 180, nombre: 'la línea recta (180°)', opciones: [55, 135, 145, 155], correcta: 145 },
];
const AnimatedPath = Animated.createAnimatedComponent(Path);

/** 35° en una esquina: el complemento es 55°. En una línea recta: el suplemento es 145°. */
export function EscenaCunas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [etapa, setEtapa] = useState(acertado ? ETAPAS_CUNA.length : 0);
  const [elegida, setElegida] = useState<number | null>(null);
  const logrado = etapa >= ETAPAS_CUNA.length;
  const e = ETAPAS_CUNA[Math.min(etapa, ETAPAS_CUNA.length - 1)];
  const barrido = useSharedValue(0);
  const cx = ancho / 2;
  const cy = 170;
  const r = Math.min(ancho / 2 - 30, 120);
  const w = elegida ?? 0;
  const color = elegida === null ? C_OBTUSO : elegida === e.correcta ? C_OK : C_ROJO;

  const elegir = (v: number) => {
    if (logrado) return;
    setElegida(v);
    barrido.set(0);
    barrido.set(withTiming(1, { duration: 480, easing: EASE_IN_OUT, reduceMotion: RM }));
    if (v !== e.correcta) {
      const suma = DADO + v;
      onError(
        suma > e.total
          ? `${DADO}° + ${v}° = ${suma}°: se pasa de ${e.total}°. Busca lo que falta para completar ${e.nombre}.`
          : `${DADO}° + ${v}° = ${suma}°: queda un hueco. Busca lo que falta para completar ${e.nombre}.`
      );
      return;
    }
    setTimeout(() => {
      const n = etapa + 1;
      setEtapa(n);
      setElegida(null);
      if (n === ETAPAS_CUNA.length) onCompletado();
    }, 1300);
  };

  const props = useAnimatedProps(() => ({ d: sector(cx, cy, r * 0.8, DADO, DADO + w * barrido.get()) }));

  return (
    <Tarjeta logrado={logrado}>
      {logrado ? (
        <Resultado texto="Complemento de 35° = 55° (suman 90°) · suplemento de 35° = 145° (suman 180°)" />
      ) : (
        <>
          <Text style={styles.consigna}>
            Completa {e.nombre}: ¿qué cuña encaja junto a la de 35°?
          </Text>
          <View style={styles.lienzo} onLayout={(ev) => setAncho(ev.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Svg width={ancho} height={196}>
                <Path d={sector(cx, cy, r, 0, e.total)} fill="rgba(148,163,184,0.06)" stroke="#475569" strokeWidth={1.5} strokeDasharray="5 5" />
                <Path d={sector(cx, cy, r * 0.8, 0, DADO)} fill={`${C_AGUDO}66`} stroke={C_AGUDO} strokeWidth={2} />
                {elegida !== null && <AnimatedPath animatedProps={props} fill={`${color}55`} stroke={color} strokeWidth={2} />}
                <Line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#e2e8f0" strokeWidth={4} strokeLinecap="round" />
                <Line x1={cx} y1={cy} x2={cx + r * Math.cos(e.total * RAD)} y2={cy - r * Math.sin(e.total * RAD)} stroke="#e2e8f0" strokeWidth={4} strokeLinecap="round" />
                <SvgText x={cx + r * 0.55 * Math.cos(17 * RAD)} y={cy - r * 0.55 * Math.sin(17 * RAD) + 5} fill="#ffffff" fontSize={13} fontWeight="bold" textAnchor="middle">
                  35°
                </SvgText>
                {e.total === 90 && <Path d={`M ${cx + 18} ${cy} L ${cx + 18} ${cy - 18} L ${cx} ${cy - 18}`} stroke={C_RECTO} strokeWidth={2} fill="none" />}
              </Svg>
            )}
          </View>
          <View style={styles.cunas}>
            {e.opciones.map((v) => (
              <Pressable
                key={v}
                accessibilityRole="button"
                accessibilityLabel={`Cuña de ${v} grados`}
                onPress={() => elegir(v)}
                style={({ pressed }) => [styles.cuna, elegida === v && { borderColor: color }, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                <Text style={styles.cunaTxt}>{v}°</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.progreso}>
            Etapa {etapa + 1} de {ETAPAS_CUNA.length}
          </Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: paralelas y transversal pintadas con dos colores ──────────────────────────────

const TRANSVERSAL = 65;
type Color2 = 'agudo' | 'obtuso' | null;
// Sectores por intersección: 0 = arriba-derecha, 1 = arriba-izquierda, 2 = abajo-izquierda, 3 = abajo-derecha.
const RANGOS = [
  [0, TRANSVERSAL],
  [TRANSVERSAL, 180],
  [180, 180 + TRANSVERSAL],
  [180 + TRANSVERSAL, 360],
];
const esAgudo = (k: number) => k % 2 === 0;

/** Con un solo ángulo conocido (65°), los 8 ángulos son 65° o 115°: se pintan con dos colores. */
export function EscenaDosColores({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [pintura, setPintura] = useState<Color2[]>(() =>
    Array.from({ length: 8 }, (_, i) => (acertado || i === 0 ? (esAgudo(i % 4) ? 'agudo' : 'obtuso') : null))
  );
  const [logrado, setLogrado] = useState(acertado);
  const y1 = 62;
  const y2 = 158;
  const p1 = { x: ancho / 2 + 26, y: y1 };
  const p2 = { x: p1.x - (y2 - y1) / Math.tan(TRANSVERSAL * RAD), y: y2 };
  const r = 30;

  const alternar = (i: number) => {
    if (logrado || i === 0) return;
    setPintura(pintura.map((c, j) => (j === i ? (c === null ? 'agudo' : c === 'agudo' ? 'obtuso' : null) : c)));
  };

  const comprobar = () => {
    const faltan = pintura.filter((c) => c === null).length;
    if (faltan > 0) {
      onError(`Faltan ${faltan} ángulos por pintar. Toca cada ángulo hasta que tenga color.`);
      return;
    }
    const malo = pintura.findIndex((c, i) => c !== (esAgudo(i % 4) ? 'agudo' : 'obtuso'));
    if (malo >= 0) {
      onError('Hay un ángulo con el color equivocado. Los opuestos por el vértice son iguales, y dos ángulos que forman una línea recta suman 180°: uno agudo y otro obtuso.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const extremo = (p: { x: number; y: number }, a: number, d: number) => ({ x: p.x + d * Math.cos(a * RAD), y: p.y - d * Math.sin(a * RAD) });
  const t1 = extremo(p1, TRANSVERSAL, 60);
  const t2 = extremo(p2, TRANSVERSAL + 180, 60);

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.leyenda}>
        <View style={[styles.leyendaItem, { borderColor: C_AGUDO }]}>
          <Text style={[styles.leyendaTxt, { color: C_AGUDO }]}>65° agudo</Text>
        </View>
        <View style={[styles.leyendaItem, { borderColor: C_OBTUSO }]}>
          <Text style={[styles.leyendaTxt, { color: C_OBTUSO }]}>115° obtuso</Text>
        </View>
      </View>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={220}>
            <Line x1={10} y1={y1} x2={ancho - 10} y2={y1} stroke="#e2e8f0" strokeWidth={3} />
            <Line x1={10} y1={y2} x2={ancho - 10} y2={y2} stroke="#e2e8f0" strokeWidth={3} />
            <Line x1={t2.x} y1={t2.y} x2={t1.x} y2={t1.y} stroke="#94a3b8" strokeWidth={3} />
            {[p1, p2].flatMap((p, pi) =>
              RANGOS.map(([a, b], k) => {
                const i = pi * 4 + k;
                const c = pintura[i];
                const fill = c === 'agudo' ? `${C_AGUDO}88` : c === 'obtuso' ? `${C_OBTUSO}88` : 'rgba(148,163,184,0.12)';
                const medio = ((a + b) / 2) * RAD;
                return [
                  <Path key={`s${i}`} d={sector(p.x, p.y, r, a + 2, b - 2)} fill={fill} stroke={i === 0 ? '#ffffff' : 'transparent'} strokeWidth={1.5} onPress={() => alternar(i)} />,
                  c ? (
                    <SvgText key={`t${i}`} x={p.x + (r + 14) * Math.cos(medio)} y={p.y - (r + 14) * Math.sin(medio) + 4} fill={c === 'agudo' ? C_AGUDO : C_OBTUSO} fontSize={11} fontWeight="bold" textAnchor="middle">
                      {c === 'agudo' ? '65°' : '115°'}
                    </SvgText>
                  ) : null,
                ];
              })
            )}
            <SvgText x={ancho - 14} y={y1 - 6} fill={colors.textMuted} fontSize={11} fontWeight="bold" textAnchor="end">
              L₁
            </SvgText>
            <SvgText x={ancho - 14} y={y2 - 6} fill={colors.textMuted} fontSize={11} fontWeight="bold" textAnchor="end">
              L₂ // L₁
            </SvgText>
          </Svg>
        )}
      </View>
      {logrado ? (
        <Resultado texto="Solo hay dos medidas: 65° y 115°. Iguales o suman 180°" />
      ) : (
        <>
          <Text style={styles.estado}>El ángulo con borde blanco mide 65°. Toca los otros 7 para pintarlos: un toque agudo, dos toques obtuso.</Text>
          <BotonMarca texto="Comprobar" icono="checkmark-done" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'Complementarios: suman 90°', detalle: 'La esquina de una escuadra', color: C_RECTO },
  { regla: 'Suplementarios: suman 180°', detalle: 'Una línea recta', color: C_LLANO },
  { regla: 'Opuestos por el vértice: iguales', detalle: 'Dos rectas que se cruzan', color: C_AGUDO },
  { regla: 'Paralelas: iguales o suman 180°', detalle: 'Z = alternos iguales · C = conjugados suman 180°', color: C_OBTUSO },
];

/** Gráfico de cierre de L20. */
export function GraficoAngulosReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={LightSpeedInLeft.duration(380).delay(i * 160).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(760).reduceMotion(RM)} style={styles.trampa}>
        Ojo: nunca asumas que dos rectas son paralelas porque se ven así; el enunciado tiene que decirlo (L₁ // L₂).
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  flex: { flex: 1 },
  contenedor: { width: '100%', gap: 8 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  grados: { fontSize: 28, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  lienzo: { borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  chipsClase: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chipClase: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1.5 },
  chipClaseTxt: { fontSize: 12.5, fontWeight: '900' },
  botonRedondo: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#4f46e5' },
  cunas: { flexDirection: 'row', gap: 8 },
  cuna: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#3b4a6b',
    borderBottomWidth: 4,
    backgroundColor: '#1b2440',
  },
  cunaTxt: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  leyenda: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  leyendaItem: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5 },
  leyendaTxt: { fontSize: 13, fontWeight: '900' },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 16, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
