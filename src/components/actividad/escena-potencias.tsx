import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;
const COLOR_A = '#818cf8';
const COLOR_B = '#22d3ee';
const COLOR_ORO = '#fbbf24';
const COLOR_OK = '#4ade80';

/** Coordenadas y ángulos naturales para 16 bacterias dentro de una placa de Petri circular (viewBox 260×140). */
const POSICIONES_BACTERIAS: { x: number; y: number; rot: number }[] = [
  { x: 130, y: 70, rot: -15 },
  { x: 102, y: 66, rot: 22 },
  { x: 158, y: 74, rot: -32 },
  { x: 130, y: 44, rot: 12 },
  { x: 130, y: 96, rot: -18 },
  { x: 96, y: 46, rot: 38 },
  { x: 164, y: 48, rot: -26 },
  { x: 98, y: 92, rot: -20 },
  { x: 162, y: 94, rot: 28 },
  { x: 74, y: 70, rot: 10 },
  { x: 186, y: 70, rot: -14 },
  { x: 115, y: 28, rot: -8 },
  { x: 147, y: 28, rot: 18 },
  { x: 114, y: 112, rot: 16 },
  { x: 148, y: 112, rot: -22 },
  { x: 79, y: 48, rot: -38 },
];

/** Bacteria ilustrada (cápsula con membrana brillante, núcleo y flagelo ondulado). */
function BacteriaSvg({ x, y, rot, color }: { x: number; y: number; rot: number; color: string }) {
  return (
    <G transform={`translate(${x}, ${y}) rotate(${rot})`}>
      {/* Flagelo ondulado */}
      <Path d="M -11 0 Q -15 -3 -18 0 Q -21 3 -24 0" stroke={color} strokeWidth={1.3} fill="none" opacity={0.7} strokeLinecap="round" />
      {/* Halo suave */}
      <Rect x={-12} y={-6.5} width={24} height={13} rx={6.5} fill={color} opacity={0.18} />
      {/* Cuerpo cápsula */}
      <Rect x={-10} y={-5} width={20} height={10} rx={5} fill="#0f172a" stroke={color} strokeWidth={1.6} />
      {/* Núcleo y organelos internos */}
      <Circle cx={-3} cy={0} r={2.2} fill={color} opacity={0.85} />
      <Circle cx={4} cy={-1} r={1.4} fill={color} opacity={0.65} />
      <Circle cx={5} cy={2} r={1} fill="#ffffff" opacity={0.45} />
    </G>
  );
}

/**
 * Intro interactiva de L38 (Potencias): placa de Petri con bacterias reales que se duplican
 * cada hora (× 2) de hora 0 a hora 4 (1 → 2 → 4 → 8 → 16) frente a multiplicar 2 × n.
 */
export function EscenaPotenciasIntro({ onMeta }: { onMeta: () => void }) {
  const [horas, setHoras] = useState(0); // 0 → 4
  const metaAvisada = useRef(false);

  const meta = 4;
  const enMeta = horas >= meta;
  const cantidad = Math.pow(2, horas);
  const colorBact = enMeta ? COLOR_OK : COLOR_B;

  const avanzar = () => {
    if (horas >= meta) return;
    const sig = horas + 1;
    setHoras(sig);
    if (sig >= meta && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  };

  const reiniciar = () => {
    setHoras(0);
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.chip, enMeta && styles.chipOro]}>
          <Ionicons
            name={enMeta ? 'checkmark-circle' : 'flash-outline'}
            size={15}
            color={enMeta ? COLOR_ORO : COLOR_B}
          />
          <Text style={[styles.chipTexto, { color: enMeta ? COLOR_ORO : '#e0e7ff' }]}>
            Hora {horas}: 2^{horas} = {cantidad}
          </Text>
        </View>
        <Text style={styles.pasoTxt}>{horas}/{meta} horas</Text>
      </View>

      <View style={[styles.card, enMeta && styles.cardOk]}>
        {/* Placa de Petri vista al microscopio */}
        <View style={styles.petriWrap}>
          <Svg width="100%" height={146} viewBox="0 0 260 146">
            {/* Borde exterior de vidrio de la placa de Petri */}
            <Circle cx={130} cy={73} r={66} fill="#131c31" stroke="#334155" strokeWidth={3} />
            <Circle cx={130} cy={73} r={60} fill="#0b1222" stroke="rgba(34,211,238,0.22)" strokeWidth={1.2} />
            {/* Reflejo curvo del vidrio */}
            <Path d="M 88 32 A 54 54 0 0 1 168 30" stroke="rgba(255,255,255,0.12)" strokeWidth={2.5} fill="none" strokeLinecap="round" />
            {/* Bacterias multiplicándose */}
            {POSICIONES_BACTERIAS.slice(0, cantidad).map((b, i) => (
              <BacteriaSvg key={i} x={b.x} y={b.y + 3} rot={b.rot} color={colorBact} />
            ))}
          </Svg>
        </View>

        {/* Comparador en vivo: potencia vs multiplicación */}
        <View style={styles.compFila}>
          <View style={[styles.compBox, styles.compReal]}>
            <Text style={styles.compLabel}>Potencia (2^{horas})</Text>
            <Text style={[styles.compVal, { color: enMeta ? COLOR_OK : COLOR_B }]}>{cantidad}</Text>
          </View>
          <View style={[styles.compBox, styles.compTrampa]}>
            <Text style={styles.compLabel}>Si fuera 2 × {horas}</Text>
            <Text style={[styles.compVal, { color: '#94a3b8' }]}>{2 * horas}</Text>
          </View>
        </View>
      </View>

      <View style={styles.controles}>
        <Pressable
          onPress={avanzar}
          disabled={enMeta}
          style={({ pressed }) => [
            styles.btnAccion,
            enMeta && styles.btnAccionOk,
            { opacity: enMeta ? 0.55 : pressed ? 0.86 : 1 },
          ]}>
          <Ionicons name={enMeta ? 'checkmark-circle' : 'add-circle-outline'} size={18} color={enMeta ? COLOR_OK : COLOR_ORO} />
          <Text style={[styles.btnAccionTxt, enMeta && { color: COLOR_OK }]}>
            {enMeta ? '¡2⁴ = 16 (el doble de 2 × 4)!' : 'Avanzar 1 hora (× 2)'}
          </Text>
        </Pressable>
        {horas > 0 && (
          <Pressable
            onPress={reiniciar}
            accessibilityLabel="Reiniciar bacterias"
            style={({ pressed }) => [styles.btnReset, { opacity: pressed ? 0.75 : 1 }]}>
            <Ionicons name="refresh" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** Paso 1: tarjeta visual compacta para 2³ + 2² vs 2⁵ (sin revelar valores antes de responder). */
export function VisualTrampaPotencia({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.filaDos}>
        <View style={[styles.miniCard, resuelto && styles.miniCardB]}>
          <Text style={styles.miniLabel}>Suma</Text>
          <Text style={styles.miniVal}>2³ + 2²</Text>
          <Text style={[styles.miniRes, resuelto && { color: COLOR_B }]}>{resuelto ? '8 + 4 = 12' : '= ?'}</Text>
        </View>
        <Text style={styles.vsTxt}>{resuelto ? '≠' : 'vs'}</Text>
        <View style={[styles.miniCard, resuelto && styles.miniCardOro]}>
          <Text style={styles.miniLabel}>Potencia</Text>
          <Text style={styles.miniVal}>2⁵</Text>
          <Text style={[styles.miniRes, resuelto && { color: COLOR_ORO }]}>{resuelto ? '= 32' : '= ?'}</Text>
        </View>
      </View>
    </View>
  );
}

/**
 * Paso 3 (interactivo tipo Duolingo sin spoiler): escalera de potencias de 2 que baja
 * dividiendo por 2 hasta 2⁻² = 1/4, dejando 2⁻³ = ? para que el estudiante deduzca 1/8.
 */
export function VisualExponenteNegativo({ resuelto }: { resuelto: boolean }) {
  // 0: hasta 2⁰=1 | 1: muestra 2⁻¹=1/2 | 2: muestra 2⁻²=1/4 (nunca revela 2⁻³ antes de acertar)
  const [nivel, setNivel] = useState(0);

  const filas = [
    { exp: '2¹', val: '2', visible: true },
    { exp: '2⁰', val: '1', visible: true },
    { exp: '2⁻¹', val: '1/2', visible: resuelto || nivel >= 1 },
    { exp: '2⁻²', val: '1/4', visible: resuelto || nivel >= 2 },
    { exp: '2⁻³', val: resuelto ? '1/8' : '?', visible: true, meta: true },
  ];

  return (
    <View style={styles.wrap}>
      <View style={styles.cabecera}>
        <Text style={styles.tituloSec}>Al bajar 1 el exponente, se divide por 2 (÷ 2)</Text>
      </View>

      <View style={styles.escalera}>
        {filas.map((f) => (
          <View
            key={f.exp}
            style={[
              styles.peldaño,
              f.meta && (resuelto ? styles.peldañoOk : styles.peldañoMeta),
              !f.visible && { opacity: 0.28 },
            ]}>
            <Text style={styles.peldañoExp}>{f.exp}</Text>
            <Text style={[styles.peldañoVal, f.meta && { color: resuelto ? COLOR_OK : COLOR_ORO }]}>
              {f.visible ? f.val : '…'}
            </Text>
          </View>
        ))}
      </View>

      {!resuelto && (
        <Pressable
          onPress={() => setNivel((n) => (n < 2 ? n + 1 : 0))}
          style={({ pressed }) => [styles.btnSimular, { opacity: pressed ? 0.85 : 1 }]}>
          <Ionicons name={nivel >= 2 ? 'refresh' : 'arrow-down-circle-outline'} size={16} color={COLOR_B} />
          <Text style={styles.btnSimularTxt}>
            {nivel === 0 ? 'Bajar 1 exponente (÷ 2)' : nivel === 1 ? 'Bajar otro exponente (÷ 2)' : 'Reiniciar escalera'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

/** Paso 5 (Desafío 1): cultivo que parte con 3 bacterias ilustradas y se duplica 4 veces. */
export function VisualCultivoBacterias({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.filaDos}>
        <View style={styles.miniCard}>
          <Text style={styles.miniLabel}>Inicio</Text>
          <Svg width={78} height={38} viewBox="0 0 78 38">
            <BacteriaSvg x={24} y={13} rot={-14} color={COLOR_B} />
            <BacteriaSvg x={54} y={15} rot={18} color={COLOR_B} />
            <BacteriaSvg x={39} y={29} rot={-6} color={COLOR_B} />
          </Svg>
          <Text style={styles.miniRes}>3 bacterias</Text>
        </View>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text style={{ color: COLOR_B, fontSize: 11, fontWeight: '800' }}>× 2 cuatro veces</Text>
          <Ionicons name="arrow-forward" size={18} color={COLOR_B} />
        </View>
        <View style={[styles.miniCard, resuelto && styles.peldañoOk]}>
          <Text style={styles.miniLabel}>Hora 4</Text>
          <Text style={[styles.miniVal, { color: resuelto ? COLOR_OK : COLOR_ORO }]}>{resuelto ? '48' : '?'}</Text>
          <Text style={styles.miniRes}>bacterias</Text>
        </View>
      </View>
    </View>
  );
}

/** Gráfico animado de cierre de L38: las 3 propiedades esenciales de potencias. */
export function GraficoPotenciasAnimado() {
  const [visibles, setVisibles] = useState(1);

  useEffect(() => {
    const t1 = setTimeout(() => setVisibles(2), 300);
    const t2 = setTimeout(() => setVisibles(3), 620);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const reglas = [
    { titulo: 'Multiplicar igual base', formula: 'aᵐ · aⁿ = aᵐ⁺ⁿ', color: COLOR_A },
    { titulo: 'Dividir igual base', formula: 'aᵐ ÷ aⁿ = aᵐ⁻ⁿ', color: COLOR_B },
    { titulo: 'Exponente negativo', formula: 'a⁻ⁿ = 1 / aⁿ', color: COLOR_ORO },
  ];

  return (
    <View style={styles.wrap}>
      <Text style={styles.tituloSec}>Propiedades clave de potencias</Text>
      <View style={{ gap: 8 }}>
        {reglas.map((r, i) => {
          const activo = i < visibles;
          return (
            <View
              key={r.titulo}
              style={[
                styles.reglaFila,
                { borderColor: activo ? `${r.color}66` : colors.border, opacity: activo ? 1 : 0.25 },
              ]}>
              <Text style={styles.reglaTitulo}>{r.titulo}</Text>
              <Text style={[styles.reglaFormula, { color: r.color }]}>{r.formula}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  wrap: { width: '100%', gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(129,140,248,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
  },
  chipOro: { backgroundColor: 'rgba(251,191,36,0.14)', borderColor: 'rgba(251,191,36,0.45)' },
  chipTexto: { fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
  pasoTxt: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  card: {
    borderRadius: 16,
    padding: 14,
    gap: 12,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardOk: { borderColor: 'rgba(74,222,128,0.5)' },
  petriWrap: { alignItems: 'center', justifyContent: 'center' },
  compFila: { flexDirection: 'row', gap: 8 },
  compBox: { flex: 1, padding: 9, borderRadius: 10, borderWidth: 1, gap: 2, alignItems: 'center' },
  compReal: { backgroundColor: 'rgba(34,211,238,0.09)', borderColor: 'rgba(34,211,238,0.35)' },
  compTrampa: { backgroundColor: 'rgba(148,163,184,0.07)', borderColor: '#334155' },
  compLabel: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  compVal: { fontSize: 19, fontWeight: '900', fontVariant: ['tabular-nums'] },
  controles: { flexDirection: 'row', gap: 8 },
  btnAccion: {
    flex: 1,
    height: 48,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLOR_ORO,
    backgroundColor: 'rgba(251,191,36,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnAccionOk: { borderColor: COLOR_OK, backgroundColor: 'rgba(74,222,128,0.12)' },
  btnAccionTxt: { color: COLOR_ORO, fontSize: 14, fontWeight: '800' },
  btnReset: {
    width: 48,
    height: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tituloSec: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },
  filaDos: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  miniCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    borderWidth: 1.2,
    borderColor: '#334155',
    alignItems: 'center',
    gap: 3,
  },
  miniCardB: { borderColor: 'rgba(34,211,238,0.5)' },
  miniCardOro: { borderColor: 'rgba(251,191,36,0.5)' },
  miniLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  miniVal: { color: '#ffffff', fontSize: 19, fontWeight: '900', fontVariant: ['tabular-nums'] },
  miniRes: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  vsTxt: { color: '#94a3b8', fontSize: 16, fontWeight: '900' },
  escalera: { flexDirection: 'row', gap: 6 },
  peldaño: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    gap: 4,
  },
  peldañoMeta: { borderColor: COLOR_ORO, backgroundColor: 'rgba(251,191,36,0.12)' },
  peldañoOk: { borderColor: COLOR_OK, backgroundColor: 'rgba(74,222,128,0.12)' },
  peldañoExp: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  peldañoVal: { color: '#ffffff', fontSize: 14, fontWeight: '900', fontVariant: ['tabular-nums'] },
  btnSimular: {
    height: 40,
    borderRadius: 11,
    borderWidth: 1.2,
    borderColor: 'rgba(34,211,238,0.45)',
    backgroundColor: 'rgba(34,211,238,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnSimularTxt: { color: COLOR_B, fontSize: 13, fontWeight: '800' },
  reglaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: '#1e293b',
    borderWidth: 1,
  },
  reglaTitulo: { color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
  reglaFormula: { fontSize: 14.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
});
