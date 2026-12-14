import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomInEasyUp,
  ZoomOut,
} from 'react-native-reanimated';
import Svg, { Circle, Line } from 'react-native-svg';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L38 (Potencias). Mecánicas propias: un árbol de mensajes que se ramifica por
 * generaciones, potencias que se despliegan en factores que se cancelan, y una pelota que baja
 * la escalera de exponentes hasta los negativos.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_V = '#a78bfa';
const C_AMB = '#fbbf24';
const C_ROSA = '#f472b6';
const RM = ReduceMotion.System;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '-': '⁻' };
const sup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

// ─── Intro: árbol de un mensaje en cadena ────────────────────────────────────────────────

const GENERACIONES = 4;
const ANCHO_ARBOL = 320;
const yNivel = (g: number) => 18 + g * 36;
const xNodo = (g: number, i: number) => ((i + 0.5) / 2 ** g) * ANCHO_ARBOL;

/** Fase Descubrir: cada persona reenvía a 2. En 4 generaciones hay 2⁴ = 16, no 2 × 4 = 8. */
export function EscenaPotenciasArbol({ onMeta }: { onMeta: () => void }) {
  const [gen, setGen] = useState(0);
  const metaAvisada = useRef(false);
  const completo = gen === GENERACIONES;
  const personas = 2 ** gen;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  return (
    <Tarjeta logrado={completo}>
      <View style={styles.arbolMarco}>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox={`0 0 ${ANCHO_ARBOL} 170`}>
          <Circle cx={xNodo(0, 0)} cy={yNivel(0)} r={8} fill={C_AMB} />
        </Svg>
        {Array.from({ length: gen }, (_, k) => {
          const g = k + 1;
          return (
            <Animated.View key={g} entering={FadeIn.duration(320).reduceMotion(RM)} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox={`0 0 ${ANCHO_ARBOL} 170`}>
                {Array.from({ length: 2 ** g }, (_, i) => (
                  <Line
                    key={`l${i}`}
                    x1={xNodo(g - 1, Math.floor(i / 2))}
                    y1={yNivel(g - 1)}
                    x2={xNodo(g, i)}
                    y2={yNivel(g)}
                    stroke="#475569"
                    strokeWidth={2}
                  />
                ))}
                {Array.from({ length: 2 ** g }, (_, i) => (
                  <Circle key={`c${i}`} cx={xNodo(g, i)} cy={yNivel(g)} r={g === GENERACIONES ? 6 : 7} fill={g === gen ? C_A : C_V} />
                ))}
              </Svg>
            </Animated.View>
          );
        })}
      </View>

      <View style={styles.comparar}>
        <Text style={styles.compararPotencia}>
          {gen === 0 ? '1 persona' : `${Array.from({ length: gen }, () => '2').join(' · ')} = 2${sup(gen)} = ${personas}`}
        </Text>
        {gen > 0 && <Text style={styles.compararTrampa}>no es 2 × {gen} = {2 * gen}</Text>}
      </View>

      {completo ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>
          En 4 reenvíos hay 16 personas: el 2 se multiplicó 4 veces por sí mismo.
        </Text>
      ) : (
        <BotonMarca texto={`Reenviar (generación ${gen + 1})`} icono="git-network-outline" onPress={() => setGen(gen + 1)} />
      )}
    </Tarjeta>
  );
}

// ─── Paso: desplegar factores y cancelar ((3⁴ · 3²) ÷ 3³) ────────────────────────────────

type Grupo = { id: string; exp: number; abajo: boolean };
const GRUPOS: Grupo[] = [
  { id: 'a', exp: 4, abajo: false },
  { id: 'b', exp: 2, abajo: false },
  { id: 'c', exp: 3, abajo: true },
];
const BASE_P = 3;

/** Desplegar cada potencia en factores; cada 3 de abajo se cancela con uno de arriba. Quedan 3³. */
export function EscenaDesplegarCancelar({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [abiertos, setAbiertos] = useState<string[]>(acertado ? GRUPOS.map((g) => g.id) : []);
  const [cancelados, setCancelados] = useState(acertado ? 3 : 0);
  const todosAbiertos = abiertos.length === GRUPOS.length;
  const arriba = 6 - cancelados;
  const abajo = 3 - cancelados;
  const logrado = todosAbiertos && abajo === 0;

  const abrir = (id: string) => {
    if (abiertos.includes(id)) return;
    setAbiertos([...abiertos, id]);
  };

  const cancelar = () => {
    if (logrado) return;
    if (!todosAbiertos) {
      onError('Primero despliega las tres potencias para ver todos los factores.');
      return;
    }
    const n = cancelados + 1;
    setCancelados(n);
    if (n === 3) onCompletado();
  };

  const factores = (cant: number, color: string, clave: string, tocable: boolean) =>
    Array.from({ length: cant }, (_, i) => (
      <Animated.View
        key={`${clave}${i}`}
        entering={FadeInUp.duration(220).delay(i * 60).reduceMotion(RM)}
        exiting={ZoomOut.duration(200).reduceMotion(RM)}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tocable ? 'Cancelar este 3 de abajo con uno de arriba' : 'Factor 3'}
          disabled={!tocable}
          onPress={cancelar}
          style={[styles.factor, { borderColor: color }]}>
          <Text style={[styles.factorTxt, { color }]}>3</Text>
        </Pressable>
      </Animated.View>
    ));

  const potencia = (g: Grupo) => (
    <Pressable
      key={g.id}
      accessibilityRole="button"
      accessibilityLabel={`Desplegar 3 a la ${g.exp}`}
      onPress={() => abrir(g.id)}
      style={({ pressed }) => [styles.potencia, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
      <Text style={styles.potenciaTxt}>
        {BASE_P}
        {sup(g.exp)}
      </Text>
    </Pressable>
  );

  const abiertoA = abiertos.includes('a');
  const abiertoB = abiertos.includes('b');
  const abiertoC = abiertos.includes('c');

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.fraccion}>
        <View style={styles.fraccionFila}>
          {abiertoA && abiertoB ? (
            factores(arriba, C_A, 'n', false)
          ) : (
            <>
              {abiertoA ? factores(4, C_A, 'na', false) : potencia(GRUPOS[0])}
              <Text style={styles.por}>·</Text>
              {abiertoB ? factores(2, C_A, 'nb', false) : potencia(GRUPOS[1])}
            </>
          )}
        </View>
        <View style={styles.raya} />
        <View style={styles.fraccionFila}>
          {abiertoC ? (abajo > 0 ? factores(abajo, C_ROSA, 'd', true) : <Text style={styles.uno}>1</Text>) : potencia(GRUPOS[2])}
        </View>
      </View>

      <Text style={styles.cuenta}>
        {todosAbiertos ? `Arriba ${arriba} factores · abajo ${abajo}` : 'Toca cada potencia para desplegarla'}
      </Text>
      {logrado ? (
        <Resultado texto="Quedaron 3 factores: 3⁴⁺²⁻³ = 3³ = 27" />
      ) : (
        <Text style={styles.estado}>
          {todosAbiertos ? 'Toca cada 3 de abajo: se cancela con un 3 de arriba (3 ÷ 3 = 1).' : 'Despliega las tres potencias.'}
        </Text>
      )}
    </Tarjeta>
  );
}

// ─── Paso: escalera de exponentes (2³ hasta 2⁻³) ─────────────────────────────────────────

const ESCALONES = [
  { exp: 3, valor: '8' },
  { exp: 2, valor: '4' },
  { exp: 1, valor: '2' },
  { exp: 0, valor: '1', opciones: ['0', '1', '2'] },
  { exp: -1, valor: '1/2', opciones: ['−2', '1/2', '−1/2'] },
  { exp: -2, valor: '1/4', opciones: ['1/4', '−4', '−1/4'] },
  { exp: -3, valor: '1/8', opciones: ['−8', '−6', '1/8'] },
];
const CONOCIDOS = 3;
const ALTO_ESC = 22;
const PELOTA = 22;

/** Cada escalón hacia abajo divide por 2: 2⁰ = 1 y 2⁻³ = 1/8 (no −8). */
export function EscenaEscaleraExponentes({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [nivel, setNivel] = useState(acertado ? ESCALONES.length - 1 : CONOCIDOS - 1);
  const [ancho, setAncho] = useState(0);
  const logrado = nivel === ESCALONES.length - 1;
  const siguiente = ESCALONES[nivel + 1];
  const anchoEsc = ancho / ESCALONES.length;
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  useEffect(() => {
    if (anchoEsc <= 0) return;
    const destinoX = nivel * anchoEsc + anchoEsc / 2 - PELOTA / 2;
    const destinoY = nivel * ALTO_ESC;
    x.set(withTiming(destinoX, { duration: 360, easing: EASE_IN_OUT, reduceMotion: RM }));
    y.set(
      withSequence(
        withTiming(destinoY - 26, { duration: 180, easing: EASE_OUT, reduceMotion: RM }),
        withTiming(destinoY, { duration: 180, easing: EASE_IN_OUT, reduceMotion: RM })
      )
    );
  }, [nivel, anchoEsc, x, y]);

  const elegir = (op: string) => {
    if (!siguiente || logrado) return;
    const anterior = ESCALONES[nivel];
    if (op !== siguiente.valor) {
      onError(
        op.startsWith('−') || op === '0'
          ? `Bajar un escalón divide por 2: ${anterior.valor} ÷ 2. Un exponente negativo no hace negativo el resultado.`
          : `Bajar un escalón divide por 2: ${anterior.valor} ÷ 2.`
      );
      return;
    }
    const n = nivel + 1;
    setNivel(n);
    if (n === ESCALONES.length - 1) onCompletado();
  };

  const estiloPelota = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }] }));

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.escalera} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ESCALONES.map((e, i) => {
          const visto = i <= nivel;
          return (
            <View key={e.exp} style={[styles.escalon, { width: `${100 / ESCALONES.length}%`, marginTop: i * ALTO_ESC + PELOTA + 6 }]}>
              <View style={[styles.escalonTabla, { backgroundColor: e.exp < 0 ? 'rgba(244,114,182,0.25)' : e.exp === 0 ? 'rgba(251,191,36,0.25)' : 'rgba(34,211,238,0.2)' }]} />
              <Text style={styles.escalonExp}>2{sup(e.exp)}</Text>
              {visto ? (
                <Animated.Text entering={FadeIn.duration(200).reduceMotion(RM)} style={[styles.escalonValor, { color: e.exp < 0 ? C_ROSA : e.exp === 0 ? C_AMB : C_A }]}>
                  {e.valor}
                </Animated.Text>
              ) : (
                <Text style={styles.escalonOculto}>?</Text>
              )}
            </View>
          );
        })}
        {ancho > 0 && <Animated.View style={[styles.pelota, estiloPelota]} />}
      </View>

      {logrado ? (
        <Resultado texto="2⁰ = 1 y 2⁻³ = 1/2³ = 1/8: el negativo da el inverso, no un número negativo" />
      ) : siguiente ? (
        <Animated.View key={siguiente.exp} entering={FadeIn.duration(180).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>
            Cada escalón divide por 2. ¿Cuánto vale 2{sup(siguiente.exp)}?
          </Text>
          <View style={styles.opciones}>
            {(siguiente.opciones ?? []).map((op) => (
              <Pressable
                key={op}
                accessibilityRole="button"
                onPress={() => elegir(op)}
                style={({ pressed }) => [styles.opcion, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                <Text style={styles.opcionTxt}>{op}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      ) : null}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const PROPIEDADES = [
  { regla: 'aⁿ · aᵐ = aⁿ⁺ᵐ', detalle: 'Se juntan factores: se suman exponentes', color: C_A },
  { regla: 'aⁿ ÷ aᵐ = aⁿ⁻ᵐ', detalle: 'Se cancelan factores: se restan', color: C_ROSA },
  { regla: '(aⁿ)ᵐ = aⁿ·ᵐ', detalle: 'Potencia de potencia: se multiplican', color: C_V },
  { regla: 'a⁰ = 1 · a⁻ⁿ = 1/aⁿ', detalle: 'Bajar la escalera divide por la base', color: C_AMB },
];

/** Gráfico de cierre de L38: las propiedades suben como bloques. */
export function GraficoPotenciasPropiedades() {
  return (
    <View style={styles.contenedor}>
      {PROPIEDADES.map((p, i) => (
        <Animated.View
          key={p.regla}
          entering={ZoomInEasyUp.duration(360).delay(i * 160).reduceMotion(RM)}
          style={[styles.propiedad, { borderColor: `${p.color}66` }]}>
          <Text style={[styles.propiedadRegla, { color: p.color }]}>{p.regla}</Text>
          <Text style={styles.propiedadDetalle}>{p.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(700).reduceMotion(RM)} style={styles.trampaCierre}>
        Ojo: 2³ + 2³ no es 2⁶. Las propiedades son para multiplicar y dividir, no para sumar.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  controles: { gap: 10 },
  // Árbol
  arbolMarco: { height: 170, borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  comparar: { alignItems: 'center', gap: 2 },
  compararPotencia: { color: '#ffffff', fontSize: 19, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  compararTrampa: { color: '#fca5a5', fontSize: 13, fontWeight: '800', textDecorationLine: 'line-through' },
  // Desplegar
  fraccion: { alignItems: 'center', gap: 8, padding: 12, borderRadius: 16, backgroundColor: '#0B1020' },
  fraccionFila: { minHeight: 52, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6 },
  raya: { alignSelf: 'stretch', height: 3, borderRadius: 2, backgroundColor: '#e2e8f0' },
  potencia: {
    minWidth: 64,
    minHeight: 50,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C_V,
    borderBottomWidth: 4,
    backgroundColor: 'rgba(167,139,250,0.14)',
  },
  potenciaTxt: { color: '#ffffff', fontSize: 26, fontWeight: '900' },
  por: { color: colors.textMuted, fontSize: 24, fontWeight: '900' },
  factor: { width: 40, height: 46, borderRadius: 10, borderWidth: 2, borderBottomWidth: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#111830' },
  factorTxt: { fontSize: 20, fontWeight: '900' },
  uno: { color: colors.textMuted, fontSize: 24, fontWeight: '900' },
  cuenta: { color: '#ffffff', fontSize: 15, fontWeight: '900', textAlign: 'center' },
  // Escalera
  escalera: { flexDirection: 'row', height: ESCALONES.length * ALTO_ESC + PELOTA + 52, borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  escalon: { alignItems: 'center' },
  escalonTabla: { alignSelf: 'stretch', height: 8, marginHorizontal: 1, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  escalonExp: { color: '#ffffff', fontSize: 13, fontWeight: '900', marginTop: 2 },
  escalonValor: { fontSize: 13, fontWeight: '900' },
  escalonOculto: { color: '#475569', fontSize: 13, fontWeight: '900' },
  pelota: { position: 'absolute', left: 0, top: 4, width: PELOTA, height: PELOTA, borderRadius: PELOTA / 2, backgroundColor: '#ffffff', borderWidth: 3, borderColor: C_AMB },
  opciones: { flexDirection: 'row', gap: 8 },
  opcion: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#3b4a6b',
    borderBottomWidth: 4,
    backgroundColor: '#1b2440',
  },
  opcionTxt: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  // Cierre
  propiedad: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  propiedadRegla: { fontSize: 18, fontWeight: '900' },
  propiedadDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampaCierre: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
