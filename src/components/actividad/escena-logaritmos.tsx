import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;
const C_BASE = '#22d3ee'; // celeste: base
const C_EXP = '#fbbf24'; // ámbar: exponente / logaritmo
const C_ARG = '#a78bfa'; // violeta: argumento / resultado
const C_OK = '#4ade80';

/**
 * Actividad 1 (Intro): Escalera de divisiones (Martín Barcala et al., 2026).
 * El estudiante baja de 16 a 1 tocando «÷ 2» y descubre que log₂(16) = 4 divisiones.
 */
export function EscenaLogaritmosIntro({ onMeta }: { onMeta: () => void }) {
  const [pasos, setPasos] = useState<number[]>([16]);
  const avisada = useRef(false);

  const actual = pasos[pasos.length - 1];
  const divisiones = pasos.length - 1;
  const enMeta = actual === 1;

  const dividir = () => {
    if (actual <= 1) return;
    const siguiente = actual / 2;
    const next = [...pasos, siguiente];
    setPasos(next);
    if (siguiente === 1 && !avisada.current) {
      avisada.current = true;
      onMeta();
    }
  };

  const reiniciar = () => {
    setPasos([16]);
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.chip, enMeta && styles.chipOk]}>
          <Ionicons
            name={enMeta ? 'checkmark-circle' : 'trending-down-outline'}
            size={15}
            color={enMeta ? C_OK : C_ARG}
          />
          <Text style={[styles.chipTxt, { color: enMeta ? '#86efac' : '#e9d5ff' }]}>
            {enMeta ? '¡Llegaste a 1!' : 'Baja hasta 1 dividiendo por 2'}
          </Text>
        </View>
        <View style={styles.badgeContador}>
          <Text style={styles.badgeContadorTxt}>
            {divisiones} {divisiones === 1 ? 'división' : 'divisiones'}
          </Text>
        </View>
      </View>

      <View style={[styles.card, enMeta && styles.cardOk]}>
        {/* Peldaños de la escalera de divisiones */}
        <View style={styles.escaleraCol}>
          {pasos.map((valor, idx) => {
            const esUltimo = idx === pasos.length - 1;
            return (
              <View key={`${valor}-${idx}`} style={styles.escaleraItemWrap}>
                {idx > 0 && (
                  <View style={styles.conectorFila}>
                    <View style={styles.conectorLinea} />
                    <View style={styles.badgeDiv}>
                      <Text style={styles.badgeDivTxt}>÷ 2</Text>
                    </View>
                    <Ionicons name="arrow-down" size={13} color={C_BASE} />
                  </View>
                )}
                <View
                  style={[
                    styles.peldano,
                    esUltimo && styles.peldanoActivo,
                    valor === 1 && styles.peldanoMeta,
                  ]}>
                  <Text
                    style={[
                      styles.peldanoNum,
                      valor === 1 && { color: C_OK },
                    ]}>
                    {valor}
                  </Text>
                  <Text style={styles.peldanoNota}>
                    {idx === 0 ? 'Inicio' : valor === 1 ? 'Meta alcanzada' : `Tras ${idx} ${idx === 1 ? 'división' : 'divisiones'}`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {enMeta && (
          <View style={styles.traduccionBox}>
            <Text style={styles.traduccionTxt}>
              4 divisiones por 2  ⇒  log₂(16) = 4
            </Text>
          </View>
        )}

        {/* Controles táctiles grandes */}
        <View style={styles.filaControles}>
          <Pressable
            onPress={dividir}
            disabled={enMeta}
            style={({ pressed }) => [
              styles.btnDividir,
              enMeta && styles.btnDeshabilitado,
              pressed && !enMeta && { opacity: 0.85 },
            ]}>
            <Ionicons name="git-commit-outline" size={17} color="#ffffff" />
            <Text style={styles.btnDividirTxt}>
              {enMeta ? 'Escalera completa' : `Dividir ${actual} ÷ 2`}
            </Text>
          </Pressable>
          {divisiones > 0 && (
            <Pressable
              onPress={reiniciar}
              accessibilityLabel="Reiniciar escalera"
              style={({ pressed }) => [styles.btnReset, pressed && { opacity: 0.8 }]}>
              <Ionicons name="refresh" size={18} color="#cbd5e1" />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

/** Actividad 1 (Paso 2): andamiaje parcial para log₃(27) sin spoilear los 3 pasos antes de responder. */
export function VisualEscaleraBase3({ resuelto }: { resuelto: boolean }) {
  const peldanos = resuelto ? [27, 9, 3, 1] : [27];
  return (
    <View style={[styles.card, resuelto && styles.cardOk]}>
      <View style={styles.cabeceraCard}>
        <Text style={styles.labelMini}>Escalera · ÷ 3 hasta llegar a 1</Text>
        <Text style={[styles.metaMini, resuelto && { color: C_OK }]}>
          {resuelto ? '3 divisiones' : 'log₃(27) = ?'}
        </Text>
      </View>
      <View style={styles.filaHorizontalEscalera}>
        {peldanos.map((v, i) => (
          <View key={v} style={styles.nodoHorizWrap}>
            {i > 0 && <Text style={styles.flechaDiv}>÷3 →</Text>}
            <View style={[styles.chipNum, v === 1 && styles.chipNumOk]}>
              <Text style={[styles.chipNumTxt, v === 1 && { color: C_OK }]}>{v}</Text>
            </View>
          </View>
        ))}
        {!resuelto && (
          <>
            <Text style={styles.flechaDiv}>÷3 →</Text>
            <View style={styles.chipInterrog}>
              <Text style={styles.chipInterrogTxt}>… → 1</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

/** Actividad 1 (Paso 3): caso límite log₅(1) = 0 (ya estás en 1). */
export function VisualEscaleraUno({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={[styles.card, resuelto && styles.cardOk]}>
      <View style={styles.cabeceraCard}>
        <Text style={styles.labelMini}>Caso límite · Base 5</Text>
        <Text style={[styles.metaMini, resuelto && { color: C_OK }]}>
          {resuelto ? '0 divisiones → log₅(1) = 0' : 'log₅(1) = ?'}
        </Text>
      </View>
      <View style={styles.unoCentro}>
        <View style={[styles.chipNum, styles.chipNumOk]}>
          <Text style={[styles.chipNumTxt, { color: C_OK }]}>1</Text>
        </View>
        <Text style={styles.unoTexto}>
          {resuelto
            ? 'Ya empezaste en 1: no hiciste ninguna división (0).'
            : 'Ya estás en 1. ¿Cuántas veces necesitas dividir por 5 para llegar a 1?'}
        </Text>
      </View>
    </View>
  );
}

/** Actividad 2: Máquina del tiempo (crecimiento exponencial ×2 por hora hasta meta 32). */
export function VisualMaquinaTiempo({ resuelto }: { resuelto: boolean }) {
  const [hora, setHora] = useState(0);
  const horaMostrada = resuelto ? 5 : hora;
  const bacterias = 2 ** horaMostrada;
  const enMeta = horaMostrada === 5;

  return (
    <View style={[styles.card, (enMeta || resuelto) && styles.cardOk]}>
      <View style={styles.cabeceraCard}>
        <View style={styles.pillMeta}>
          <Ionicons name="time-outline" size={13} color={C_EXP} />
          <Text style={styles.pillMetaTxt}>Meta: 32 bacterias</Text>
        </View>
        <Text style={[styles.metaMini, (enMeta || resuelto) && { color: C_OK }]}>
          t = {horaMostrada} h → {bacterias}
        </Text>
      </View>

      {/* Línea de tiempo horizontal t = 0..5 */}
      <View style={styles.timelineFila}>
        {[0, 1, 2, 3, 4, 5].map((t) => {
          const alcanzado = t <= horaMostrada;
          const actual = t === horaMostrada;
          return (
            <View key={t} style={styles.timelineCol}>
              <Text style={[styles.timelineVal, actual && { color: enMeta ? C_OK : C_EXP }]}>
                {alcanzado ? 2 ** t : '?'}
              </Text>
              <View
                style={[
                  styles.timelineNodo,
                  alcanzado && styles.timelineNodoActivo,
                  actual && { borderColor: enMeta ? C_OK : C_EXP, backgroundColor: enMeta ? C_OK : '#8b5cf6' },
                ]}
              />
              <Text style={[styles.timelineHora, actual && { color: '#ffffff' }]}>t={t}</Text>
            </View>
          );
        })}
      </View>

      {/* Chip de equivalencia en vivo */}
      <View style={styles.equivBox}>
        <Text style={styles.equivTxt}>
          Hora t = {horaMostrada}  →  2^{horaMostrada} = {bacterias}
        </Text>
      </View>

      {/* Controles −1 h / +1 h */}
      {!resuelto && (
        <View style={styles.filaControles}>
          <Pressable
            onPress={() => setHora((h) => Math.max(0, h - 1))}
            disabled={hora === 0}
            style={({ pressed }) => [
              styles.btnHora,
              hora === 0 && styles.btnDeshabilitado,
              pressed && hora > 0 && { opacity: 0.85 },
            ]}>
            <Ionicons name="remove" size={16} color="#e2e8f0" />
            <Text style={styles.btnHoraTxt}>−1 h</Text>
          </Pressable>
          <Pressable
            onPress={() => setHora((h) => Math.min(5, h + 1))}
            disabled={hora === 5}
            style={({ pressed }) => [
              styles.btnHora,
              styles.btnHoraMas,
              hora === 5 && styles.btnDeshabilitado,
              pressed && hora < 5 && { opacity: 0.85 },
            ]}>
            <Ionicons name="add" size={16} color="#ffffff" />
            <Text style={[styles.btnHoraTxt, { color: '#ffffff' }]}>+1 h</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

/** Actividad 2 (Paso 5): señal ×10 cada segundo hasta 1.000 (base 10 implícita). */
export function VisualMaquinaBase10({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={[styles.card, resuelto && styles.cardOk]}>
      <View style={styles.cabeceraCard}>
        <Text style={styles.labelMini}>Crecimiento × 10 por segundo</Text>
        <Text style={[styles.metaMini, resuelto && { color: C_OK }]}>
          {resuelto ? 't = 3 s → log(1.000) = 3' : 'log(1.000) = ?'}
        </Text>
      </View>
      <View style={styles.filaHorizontalEscalera}>
        <View style={styles.chipNum}>
          <Text style={styles.chipNumTxt}>1</Text>
        </View>
        <Text style={styles.flechaDiv}>×10 →</Text>
        <View style={styles.chipNum}>
          <Text style={styles.chipNumTxt}>10</Text>
        </View>
        <Text style={styles.flechaDiv}>×10 →</Text>
        {resuelto ? (
          <>
            <View style={styles.chipNum}>
              <Text style={styles.chipNumTxt}>100</Text>
            </View>
            <Text style={styles.flechaDiv}>×10 →</Text>
            <View style={[styles.chipNum, styles.chipNumOk]}>
              <Text style={[styles.chipNumTxt, { color: C_OK }]}>1.000</Text>
            </View>
          </>
        ) : (
          <View style={styles.chipInterrog}>
            <Text style={styles.chipInterrogTxt}>… → 1.000</Text>
          </View>
        )}
      </View>
    </View>
  );
}

type VarianteTriangulo = 'log' | 'arg' | 'base';

const DATOS_TRIANGULO: Record<
  VarianteTriangulo,
  { base: string; exp: string; arg: string; falta: 'base' | 'exp' | 'arg'; pot: string; raiz: string; log: string }
> = {
  log: {
    base: '4',
    exp: '3',
    arg: '64',
    falta: 'exp',
    pot: '4^? = 64',
    raiz: '?√64 = 4',
    log: 'log₄(64) = ?',
  },
  arg: {
    base: '2',
    exp: '5',
    arg: '32',
    falta: 'arg',
    pot: '2⁵ = ?',
    raiz: '⁵√? = 2',
    log: 'log₂(?) = 5',
  },
  base: {
    base: '3',
    exp: '3',
    arg: '27',
    falta: 'base',
    pot: '?³ = 27',
    raiz: '∛27 = ?',
    log: 'log_?(27) = 3',
  },
};

/**
 * Actividad 3: Triángulo de operaciones (Campo-Meneses et al., 2021).
 * Conecta Base (celeste), Exponente (ámbar) y Resultado/Argumento (violeta)
 * en las 3 vistas: Potencia, Raíz y Logaritmo, sin revelar la incógnita antes de responder.
 */
export function VisualTrianguloOperaciones({
  variante,
  resuelto,
}: {
  variante: VarianteTriangulo;
  resuelto: boolean;
}) {
  const [foco, setFoco] = useState<'base' | 'exp' | 'arg' | null>(null);
  const d = DATOS_TRIANGULO[variante];

  const vBase = d.falta === 'base' && !resuelto ? '?' : d.base;
  const vExp = d.falta === 'exp' && !resuelto ? '?' : d.exp;
  const vArg = d.falta === 'arg' && !resuelto ? '?' : d.arg;

  const textoPot = resuelto ? `${d.base}^${d.exp} = ${d.arg}` : d.pot;
  const textoRaiz = resuelto ? `${d.exp}√${d.arg} = ${d.base}` : d.raiz;
  const textoLog = resuelto ? `log_${d.base}(${d.arg}) = ${d.exp}` : d.log;

  return (
    <View style={[styles.card, resuelto && styles.cardOk]}>
      <Svg width="100%" height={154} viewBox="0 0 280 154">
        {/* Triángulo luminoso detrás de los nodos */}
        <Polygon
          points="140,42 58,116 222,116"
          fill="rgba(139,92,246,0.08)"
          stroke="#475569"
          strokeWidth={1.8}
        />
        <Line x1={140} y1={42} x2={58} y2={116} stroke={foco === 'base' || foco === 'exp' ? C_EXP : '#64748b'} strokeWidth={1.6} />
        <Line x1={140} y1={42} x2={222} y2={116} stroke={foco === 'arg' || foco === 'exp' ? C_ARG : '#64748b'} strokeWidth={1.6} />
        <Line x1={58} y1={116} x2={222} y2={116} stroke={foco === 'base' || foco === 'arg' ? C_BASE : '#64748b'} strokeWidth={1.6} />

        {/* Vértice superior: Exponente (ámbar) con etiqueta arriba (sin cruzar líneas) */}
        <SvgText x={140} y={14} fill="#fde68a" fontSize={10} fontWeight="bold" textAnchor="middle">
          Exponente
        </SvgText>
        <Circle
          cx={140}
          cy={42}
          r={20}
          fill={d.falta === 'exp' && !resuelto ? '#292116' : '#0f172a'}
          stroke={C_EXP}
          strokeWidth={d.falta === 'exp' || foco === 'exp' ? 2.6 : 1.8}
        />
        <SvgText x={140} y={48} fill={C_EXP} fontSize={16} fontWeight="bold" textAnchor="middle">
          {vExp}
        </SvgText>

        {/* Vértice inferior izquierdo: Base (celeste) */}
        <Circle
          cx={58}
          cy={116}
          r={20}
          fill={d.falta === 'base' && !resuelto ? '#0f2733' : '#0f172a'}
          stroke={C_BASE}
          strokeWidth={d.falta === 'base' || foco === 'base' ? 2.6 : 1.8}
        />
        <SvgText x={58} y={122} fill={C_BASE} fontSize={16} fontWeight="bold" textAnchor="middle">
          {vBase}
        </SvgText>
        <SvgText x={58} y={148} fill="#bae6fd" fontSize={10} fontWeight="bold" textAnchor="middle">
          Base
        </SvgText>

        {/* Vértice inferior derecho: Resultado (violeta) */}
        <Circle
          cx={222}
          cy={116}
          r={20}
          fill={d.falta === 'arg' && !resuelto ? '#22183a' : '#0f172a'}
          stroke={C_ARG}
          strokeWidth={d.falta === 'arg' || foco === 'arg' ? 2.6 : 1.8}
        />
        <SvgText x={222} y={122} fill={C_ARG} fontSize={15} fontWeight="bold" textAnchor="middle">
          {vArg}
        </SvgText>
        <SvgText x={222} y={148} fill="#ddd6fe" fontSize={10} fontWeight="bold" textAnchor="middle">
          Resultado
        </SvgText>
      </Svg>

      {/* 3 tarjetas enlazadas: Potencia, Raíz y Logaritmo */}
      <View style={styles.triFila}>
        <Pressable onPress={() => setFoco('arg')} style={[styles.triChip, foco === 'arg' && styles.triChipFoco]}>
          <Text style={styles.triChipLabel}>Potencia</Text>
          <Text style={styles.triChipExpr}>{textoPot}</Text>
        </Pressable>
        <Pressable onPress={() => setFoco('base')} style={[styles.triChip, foco === 'base' && styles.triChipFoco]}>
          <Text style={styles.triChipLabel}>Raíz</Text>
          <Text style={styles.triChipExpr}>{textoRaiz}</Text>
        </Pressable>
        <Pressable
          onPress={() => setFoco('exp')}
          style={[styles.triChip, styles.triChipLog, resuelto && styles.cardOk]}>
          <Text style={[styles.triChipLabel, { color: '#c4b5fd' }]}>Logaritmo</Text>
          <Text style={[styles.triChipExpr, { color: resuelto ? C_OK : '#ffffff' }]}>{textoLog}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const REGLAS_CIERRE = [
  { simbolo: 'Potencia', formula: 'bᶜ = a  (busca el resultado)', color: C_ARG },
  { simbolo: 'Raíz', formula: 'ᶜ√a = b  (busca la base)', color: C_BASE },
  { simbolo: 'Logaritmo', formula: 'log_b(a) = c  (busca el exponente)', color: C_EXP },
];

/** Gráfico animado de cierre de L6: las 3 vistas de la misma terna + condiciones de existencia. */
export function GraficoLogaritmosAnimado() {
  const [visibles, setVisibles] = useState(1);

  useEffect(() => {
    const t1 = setTimeout(() => setVisibles(2), 260);
    const t2 = setTimeout(() => setVisibles(3), 520);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <View style={styles.contenedor}>
      <View style={styles.cierreHero}>
        <Text style={styles.cierreTitulo}>Con b &gt; 0, b ≠ 1 y a &gt; 0</Text>
        <Text style={styles.cierreFormula}>log_b(a) = c  ⇔  bᶜ = a</Text>
      </View>
      <View style={styles.cierreLista}>
        {REGLAS_CIERRE.map((r, i) => (
          <View key={r.simbolo} style={[styles.cierreFila, { opacity: visibles > i ? 1 : 0.25 }]}>
            <View style={[styles.cierreBadge, { borderColor: `${r.color}66`, backgroundColor: `${r.color}18` }]}>
              <Text style={[styles.cierreBadgeTxt, { color: r.color }]}>{r.simbolo}</Text>
            </View>
            <Text style={styles.cierreReglaTxt}>{r.formula}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(139,92,246,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.4)',
  },
  chipOk: { backgroundColor: 'rgba(74,222,128,0.14)', borderColor: 'rgba(74,222,128,0.45)' },
  chipTxt: { fontSize: 12.5, fontWeight: '800' },
  badgeContador: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  badgeContadorTxt: { color: C_EXP, fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  card: {
    width: '100%',
    borderRadius: 16,
    padding: 13,
    gap: 10,
    backgroundColor: '#0f172a',
    borderWidth: 1.3,
    borderColor: '#334155',
  },
  cardOk: { borderColor: 'rgba(74,222,128,0.55)' },
  escaleraCol: { gap: 4 },
  escaleraItemWrap: { alignItems: 'center', gap: 4 },
  conectorFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  conectorLinea: { width: 16, height: 1.5, backgroundColor: '#334155' },
  badgeDiv: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(34,211,238,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.45)',
  },
  badgeDivTxt: { color: C_BASE, fontSize: 11.5, fontWeight: '900' },
  peldano: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    borderWidth: 1.2,
    borderColor: '#334155',
  },
  peldanoActivo: { borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.14)' },
  peldanoMeta: { borderColor: C_OK, backgroundColor: 'rgba(74,222,128,0.14)' },
  peldanoNum: { color: '#ffffff', fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
  peldanoNota: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  traduccionBox: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(74,222,128,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.4)',
    alignItems: 'center',
  },
  traduccionTxt: { color: '#86efac', fontSize: 13.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  filaControles: { flexDirection: 'row', gap: 8 },
  btnDividir: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#7c3aed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnDividirTxt: { color: '#ffffff', fontSize: 14.5, fontWeight: '900' },
  btnReset: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    borderWidth: 1.2,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDeshabilitado: { opacity: 0.45 },
  cabeceraCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  labelMini: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  metaMini: { color: C_EXP, fontSize: 12.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  filaHorizontalEscalera: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  nodoHorizWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  flechaDiv: { color: C_BASE, fontSize: 12, fontWeight: '800' },
  chipNum: {
    minWidth: 38,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#1e293b',
    borderWidth: 1.3,
    borderColor: '#475569',
    alignItems: 'center',
  },
  chipNumOk: { borderColor: C_OK, backgroundColor: 'rgba(74,222,128,0.14)' },
  chipNumTxt: { color: '#ffffff', fontSize: 15, fontWeight: '900', fontVariant: ['tabular-nums'] },
  chipInterrog: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(139,92,246,0.14)',
    borderWidth: 1.2,
    borderColor: 'rgba(167,139,250,0.45)',
  },
  chipInterrogTxt: { color: '#ddd6fe', fontSize: 13.5, fontWeight: '800' },
  unoCentro: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  unoTexto: { flex: 1, color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  pillMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(251,191,36,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.4)',
  },
  pillMetaTxt: { color: C_EXP, fontSize: 11.5, fontWeight: '800' },
  timelineFila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  timelineCol: { alignItems: 'center', gap: 5, flex: 1 },
  timelineVal: { color: '#cbd5e1', fontSize: 12.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  timelineNodo: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#1e293b',
    borderWidth: 2,
    borderColor: '#475569',
  },
  timelineNodoActivo: { backgroundColor: '#6366f1', borderColor: '#a78bfa' },
  timelineHora: { color: colors.textMuted, fontSize: 10.5, fontWeight: '700' },
  equivBox: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#1e293b',
    alignItems: 'center',
  },
  equivTxt: { color: '#e0e7ff', fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  btnHora: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    borderWidth: 1.3,
    borderColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  btnHoraMas: { backgroundColor: '#7c3aed', borderColor: '#8b5cf6' },
  btnHoraTxt: { color: '#e2e8f0', fontSize: 14, fontWeight: '800' },
  triFila: { flexDirection: 'row', gap: 6 },
  triChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: '#1e293b',
    borderWidth: 1.2,
    borderColor: '#334155',
    alignItems: 'center',
    gap: 2,
  },
  triChipFoco: { borderColor: C_BASE },
  triChipLog: { borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.16)' },
  triChipLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  triChipExpr: { color: '#e2e8f0', fontSize: 12, fontWeight: '900', fontVariant: ['tabular-nums'] },
  cierreHero: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(139,92,246,0.14)',
    borderWidth: 1.2,
    borderColor: 'rgba(167,139,250,0.4)',
    alignItems: 'center',
    gap: 4,
  },
  cierreTitulo: { color: '#c4b5fd', fontSize: 11.5, fontWeight: '800' },
  cierreFormula: { color: '#ffffff', fontSize: 18, fontWeight: '900', fontVariant: ['tabular-nums'] },
  cierreLista: { gap: 7 },
  cierreFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  cierreBadge: {
    minWidth: 76,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  cierreBadgeTxt: { fontSize: 11.5, fontWeight: '900' },
  cierreReglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
