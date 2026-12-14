import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeInRight, ReduceMotion, useSharedValue, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L39 (Notación científica). Mecánicas propias: multiplicar y dividir por 10 con
 * fichas que entran y salen, y una coma que se arrastra entre las cifras mientras el exponente
 * se compensa en vivo (el valor nunca cambia).
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_V = '#a78bfa';
const C_AMB = '#fbbf24';
const RM = ReduceMotion.System;

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('');

function Cifra({ d, color = '#ffffff', tenue = false }: { d: string; color?: string; tenue?: boolean }) {
  return (
    <View style={[styles.cifraCanto, tenue && { opacity: 0.45 }]}>
      <LinearGradient colors={['#273556', '#141c33']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.cifra}>
        <Text style={[styles.cifraTxt, { color }]}>{d}</Text>
      </LinearGradient>
    </View>
  );
}

// ─── Intro: × 10 y ÷ 10 con fichas ───────────────────────────────────────────────────────

const META_ARRIBA = 5;
const META_ABAJO = -3;

/** Fase Descubrir: el exponente cuenta cuántos lugares se movió el 1 (positivo hacia los miles, negativo hacia los decimales). */
export function EscenaNotacionZoom({ onMeta }: { onMeta: () => void }) {
  const [k, setK] = useState(0);
  const [visitados, setVisitados] = useState<number[]>([0]);
  const metaAvisada = useRef(false);
  const completo = visitados.includes(META_ARRIBA) && visitados.includes(META_ABAJO);

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const mover = (d: number) => {
    const n = Math.max(-4, Math.min(6, k + d));
    setK(n);
    if (!visitados.includes(n)) setVisitados([...visitados, n]);
  };

  // Cifras del número 10^k: «1» seguido de ceros, o «0,» + ceros + «1».
  const cifras = k >= 0 ? ['1', ...Array.from({ length: k }, () => '0')] : ['0', ...Array.from({ length: -k - 1 }, () => '0'), '1'];
  const posComa = k >= 0 ? -1 : 1;

  return (
    <Tarjeta logrado={completo}>
      <Text style={styles.potencia}>
        10<Text style={{ color: k < 0 ? C_V : C_A }}>{sup(k)}</Text>
      </Text>
      <View style={styles.filaCifras}>
        {cifras.map((d, i) => (
          <View key={`${k >= 0 ? 'p' : 'n'}${i}`} style={styles.cifraConComa}>
            {i === posComa && <Text style={styles.comaFija}>,</Text>}
            <Animated.View entering={ZoomIn.duration(180).reduceMotion(RM)} exiting={ZoomOut.duration(140).reduceMotion(RM)}>
              <Cifra d={d} color={d === '1' ? C_AMB : '#ffffff'} />
            </Animated.View>
          </View>
        ))}
      </View>
      <Text style={styles.estado}>
        {k === 0
          ? '10⁰ = 1'
          : k > 0
            ? `El 1 se movió ${k} ${k === 1 ? 'lugar' : 'lugares'} hacia la izquierda: ${k} ${k === 1 ? 'cero' : 'ceros'}.`
            : `El 1 quedó ${-k} ${k === -1 ? 'lugar' : 'lugares'} después de la coma.`}
      </Text>
      <View style={styles.fila}>
        <BotonBorde texto="÷ 10" color={C_V} onPress={() => mover(-1)} />
        <BotonBorde texto="× 10" color={C_A} onPress={() => mover(1)} />
      </View>
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'El exponente cuenta cuántos lugares se mueve el 1: positivo para números grandes, negativo para los muy pequeños.'
          : `Llega hasta 10${sup(META_ARRIBA)} y también hasta 10${sup(META_ABAJO)}.`}
      </Text>
    </Tarjeta>
  );
}

function BotonBorde({ texto, color, onPress }: { texto: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.botonBorde, { borderColor: `${color}88`, backgroundColor: `${color}16`, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <Text style={[styles.botonBordeTxt, { color }]}>{texto}</Text>
    </Pressable>
  );
}

// ─── Pasos: arrastrar la coma (el exponente compensa) ────────────────────────────────────

const SLOT = 38;

type ConfigComa = {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  cifras: string[];
  /** Posición inicial de la coma: cantidad de cifras a su izquierda. */
  inicio: number;
  /** Exponente que acompaña al número en la posición inicial. */
  exp0: number;
  textoFinal: string;
};

/** Coeficiente que queda con la coma en `pos` (sin ceros sobrantes). */
function coeficiente(cifras: string[], pos: number): { texto: string; valor: number } {
  const izq = cifras.slice(0, pos).join('').replace(/^0+(?=\d)/, '') || '0';
  const der = cifras.slice(pos).join('').replace(/0+$/, '');
  return { texto: der ? `${izq},${der}` : izq, valor: Number(der ? `${izq}.${der}` : izq) };
}

function EscenaComa({ acertado, onError, onCompletado, cfg }: PropsEscenaPaso & { cfg: ConfigComa }) {
  const meta = cfg.cifras.findIndex((c) => c !== '0') + 1;
  const [pos, setPos] = useState(acertado ? meta : cfg.inicio);
  const [logrado, setLogrado] = useState(acertado);
  const ultimo = useSharedValue(pos);
  const n = cfg.cifras.length;
  const exp = cfg.exp0 + (cfg.inicio - pos);
  const coef = coeficiente(cfg.cifras, pos);

  useEffect(() => {
    ultimo.set(pos);
  }, [pos, ultimo]);

  const fijar = (p: number) => {
    if (logrado) return;
    setPos(Math.max(1, Math.min(n, p)));
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .failOffsetY([-14, 14])
    .onUpdate((e) => {
      const p = Math.max(1, Math.min(n, Math.round(e.x / SLOT)));
      if (p !== ultimo.get()) {
        ultimo.set(p);
        scheduleOnRN(fijar, p);
      }
    });

  const comprobar = () => {
    if (logrado) return;
    if (coef.valor >= 10) {
      onError(`Adelante quedó ${coef.texto}, que tiene más de una cifra entera. Mueve la coma a la izquierda hasta dejar un número del 1 al 9.`);
      return;
    }
    if (coef.valor < 1) {
      onError(`Adelante quedó ${coef.texto}, que es menor que 1. Mueve la coma a la derecha hasta dejar un número del 1 al 9 antes de ella.`);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const movido = cfg.inicio - pos;

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.etiqueta}>
        <Ionicons name={cfg.icono} size={15} color={C_AMB} />
        <Text style={styles.etiquetaTxt}>{cfg.etiqueta}</Text>
      </View>

      <GestureHandlerRootView style={styles.raizComa}>
        <GestureDetector gesture={pan}>
          <View
            style={[styles.carril, { width: n * SLOT + 8 }]}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel="Posición de la coma"
            accessibilityValue={{ text: `${coef.texto} por 10 elevado a ${exp}` }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) => fijar(e.nativeEvent.actionName === 'increment' ? pos + 1 : pos - 1)}>
            <View style={styles.cifrasComa}>
              {cfg.cifras.map((d, i) => (
                <View key={i} style={styles.slot}>
                  <Cifra d={d} tenue={i >= pos && /^0+$/.test(cfg.cifras.slice(i).join(''))} />
                </View>
              ))}
            </View>
            <Animated.View
              style={[
                styles.coma,
                {
                  left: pos * SLOT + 4 - 9,
                  transitionProperty: 'left',
                  transitionDuration: 140,
                  transitionTimingFunction: 'ease-out',
                },
              ]}>
              <Text style={styles.comaTxt}>,</Text>
            </Animated.View>
          </View>
        </GestureDetector>
      </GestureHandlerRootView>

      <View style={styles.flechas}>
        <BotonFlecha icono="chevron-back" onPress={() => fijar(pos - 1)} accesible="Coma a la izquierda" />
        <Text style={styles.movido}>
          {movido === 0 ? 'La coma está donde empezó' : `Coma ${Math.abs(movido)} ${movido > 0 ? '←' : '→'} · exponente ${movido > 0 ? '+' : '−'}${Math.abs(movido)}`}
        </Text>
        <BotonFlecha icono="chevron-forward" onPress={() => fijar(pos + 1)} accesible="Coma a la derecha" />
      </View>

      <Animated.Text key={`${pos}`} entering={FadeIn.duration(160).reduceMotion(RM)} style={styles.lectura}>
        <Text style={{ color: coef.valor >= 1 && coef.valor < 10 ? '#86efac' : '#ffffff' }}>{coef.texto}</Text>
        <Text style={{ color: colors.textMuted }}> · </Text>
        10<Text style={{ color: exp < 0 ? C_V : C_A }}>{sup(exp)}</Text>
      </Animated.Text>

      {logrado ? (
        <Resultado texto={cfg.textoFinal} />
      ) : (
        <>
          <Text style={styles.estado}>Arrastra la coma (o usa las flechas). El exponente compensa para que el valor no cambie.</Text>
          <BotonMarca texto="Así queda en notación científica" icono="checkmark-done" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

function BotonFlecha({ icono, onPress, accesible }: { icono: keyof typeof Ionicons.glyphMap; onPress: () => void; accesible: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accesible}
      onPress={onPress}
      style={({ pressed }) => [styles.flecha, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
      <Ionicons name={icono} size={22} color="#ffffff" />
    </Pressable>
  );
}

const CFG_GRANDE: ConfigComa = {
  etiqueta: 'Seguidores de una cuenta: 720.000',
  icono: 'people-outline',
  cifras: ['7', '2', '0', '0', '0', '0'],
  inicio: 6,
  exp0: 0,
  textoFinal: '720.000 = 7,2 · 10⁵: la coma se movió 5 lugares a la izquierda',
};

const CFG_PEQUENO: ConfigComa = {
  etiqueta: 'Grano de polen: 0,00045 m',
  icono: 'flower-outline',
  cifras: ['0', '0', '0', '0', '4', '5'],
  inicio: 1,
  exp0: 0,
  textoFinal: '0,00045 = 4,5 · 10⁻⁴: la coma se movió 4 lugares a la derecha',
};

const CFG_AJUSTE: ConfigComa = {
  etiqueta: 'Resultado de una multiplicación: 15 · 10⁴',
  icono: 'construct-outline',
  cifras: ['1', '5'],
  inicio: 2,
  exp0: 4,
  textoFinal: '15 · 10⁴ = 1,5 · 10⁵: achicar adelante (÷ 10) sube el exponente (+1)',
};

export function EscenaComaGrande(props: PropsEscenaPaso) {
  return <EscenaComa {...props} cfg={CFG_GRANDE} />;
}
export function EscenaComaPequeno(props: PropsEscenaPaso) {
  return <EscenaComa {...props} cfg={CFG_PEQUENO} />;
}
export function EscenaComaAjuste(props: PropsEscenaPaso) {
  return <EscenaComa {...props} cfg={CFG_AJUSTE} />;
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'a · 10ⁿ con 1 ≤ a < 10', detalle: 'Adelante, una sola cifra del 1 al 9', color: C_AMB },
  { regla: 'Coma ← · exponente +', detalle: '720.000 = 7,2 · 10⁵', color: C_A },
  { regla: 'Coma → · exponente −', detalle: '0,00045 = 4,5 · 10⁻⁴', color: C_V },
  { regla: '10ᵃ · 10ᵇ = 10ᵃ⁺ᵇ', detalle: 'Al multiplicar se suman los exponentes; después se ajusta', color: '#4ade80' },
];

/** Gráfico de cierre de L39. */
export function GraficoNotacionReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={FadeInRight.springify(420).dampingRatio(0.8).delay(i * 150).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  fila: { flexDirection: 'row', gap: 10 },
  potencia: { color: '#ffffff', fontSize: 38, fontWeight: '900', textAlign: 'center' },
  // Cifras
  cifraCanto: { width: 32, height: 46, borderRadius: 9, backgroundColor: '#0a0f1f' },
  cifra: { width: 32, height: 42, borderRadius: 9, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#3b4a6b' },
  cifraTxt: { fontSize: 22, fontWeight: '900', fontVariant: ['tabular-nums'] },
  filaCifras: { minHeight: 62, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'center', gap: 4, padding: 8, borderRadius: 16, backgroundColor: '#0B1020' },
  cifraConComa: { flexDirection: 'row', alignItems: 'flex-end' },
  comaFija: { color: C_AMB, fontSize: 30, fontWeight: '900', marginRight: 2 },
  botonBorde: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1.5 },
  botonBordeTxt: { fontSize: 18, fontWeight: '900' },
  // Coma
  etiqueta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  etiquetaTxt: { color: '#fde68a', fontSize: 13.5, fontWeight: '800' },
  raizComa: { alignSelf: 'center' },
  carril: { height: 76, justifyContent: 'center', paddingHorizontal: 4, borderRadius: 16, backgroundColor: '#0B1020' },
  cifrasComa: { flexDirection: 'row' },
  slot: { width: SLOT, alignItems: 'center' },
  coma: {
    position: 'absolute',
    bottom: 4,
    width: 18,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(251,191,36,0.18)',
    borderWidth: 1.5,
    borderColor: C_AMB,
  },
  comaTxt: { color: C_AMB, fontSize: 26, fontWeight: '900', lineHeight: 30 },
  flechas: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flecha: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#4f46e5' },
  movido: { flex: 1, color: colors.textSecondary, fontSize: 13, fontWeight: '800', textAlign: 'center' },
  lectura: { color: '#ffffff', fontSize: 30, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  // Cierre
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 17, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
});
