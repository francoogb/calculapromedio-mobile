import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;
const COLOR_A = '#818cf8';
const COLOR_B = '#22d3ee';
const COLOR_ORO = '#fbbf24';
const COLOR_OK = '#4ade80';

function fmtPesos(n: number): string {
  return `$${Math.round(n).toLocaleString('es-CL')}`;
}

/**
 * Intro interactiva de L51 (Porcentajes Sucesivos): chaqueta de $10.000 donde el estudiante aplica
 * −20% y luego −10% sobre el nuevo precio, descubriendo que queda en $7.200 y NO en $7.000.
 * 100% layout nativo Flexbox (sin textos SVG cortados en Android).
 */
export function EscenaSucesivosIntro({ onMeta }: { onMeta: () => void }) {
  // 0: $10.000 | 1: tras −20% ($8.000) | 2: tras −10% sobre $8.000 ($7.200)
  const [etapa, setEtapa] = useState(0);
  const metaAvisada = useRef(false);

  const enMeta = etapa >= 2;
  const precioActual = etapa === 0 ? 10000 : etapa === 1 ? 8000 : 7200;
  const pctRestante = etapa === 0 ? 100 : etapa === 1 ? 80 : 72;

  const avanzar = () => {
    if (etapa >= 2) return;
    const sig = etapa + 1;
    setEtapa(sig);
    if (sig >= 2 && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  };

  const reiniciar = () => {
    setEtapa(0);
  };

  const textoBtn =
    etapa === 0
      ? '1. Aplicar −20% sobre $10.000'
      : etapa === 1
        ? '2. Aplicar −10% sobre $8.000'
        : '¡Descubierto: queda en $7.200!';

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.chip, enMeta && styles.chipOro]}>
          <Ionicons
            name={enMeta ? 'checkmark-circle' : 'trending-down-outline'}
            size={15}
            color={enMeta ? COLOR_ORO : COLOR_B}
          />
          <Text style={[styles.chipTexto, { color: enMeta ? COLOR_ORO : '#e0e7ff' }]}>
            {etapa === 0 ? 'Base inicial: $10.000' : etapa === 1 ? 'Nueva base: $8.000' : 'Descuento real: 28%'}
          </Text>
        </View>
        <Text style={styles.pasoTxt}>{etapa}/2 descuentos</Text>
      </View>

      <View style={[styles.card, enMeta && styles.cardOk]}>
        {/* Producto y precio actual */}
        <View style={styles.filaProducto}>
          <View style={styles.iconoBox}>
            <Ionicons name="shirt-outline" size={24} color="#c4b5fd" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.subLabel}>Chaqueta</Text>
            <View style={styles.filaPrecios}>
              {etapa > 0 && <Text style={styles.tachado}>$10.000</Text>}
              <Text style={[styles.precioGrande, enMeta && { color: COLOR_OK }]}>{fmtPesos(precioActual)}</Text>
            </View>
          </View>
          <View style={styles.pctBadge}>
            <Text style={styles.pctBadgeTxt}>{pctRestante}%</Text>
          </View>
        </View>

        {/* Barra de precio que se encoge en dos etapas */}
        <View style={styles.barraFondo}>
          <View style={[styles.barraRelleno, { width: `${pctRestante}%`, backgroundColor: enMeta ? COLOR_OK : COLOR_A }]} />
        </View>

        {/* Cadena de pasos realizados */}
        <View style={styles.cadenaFila}>
          <View style={[styles.nodo, styles.nodoActivo]}>
            <Text style={styles.nodoLabel}>Inicio</Text>
            <Text style={styles.nodoVal}>$10.000</Text>
          </View>
          <Ionicons name="arrow-forward" size={14} color="#64748b" />
          <View style={[styles.nodo, etapa >= 1 && styles.nodoActivo]}>
            <Text style={[styles.nodoLabel, etapa >= 1 && { color: COLOR_B }]}>−20%</Text>
            <Text style={styles.nodoVal}>{etapa >= 1 ? '$8.000' : '—'}</Text>
          </View>
          <Ionicons name="arrow-forward" size={14} color="#64748b" />
          <View style={[styles.nodo, enMeta && styles.nodoOk]}>
            <Text style={[styles.nodoLabel, enMeta && { color: COLOR_ORO }]}>−10%</Text>
            <Text style={[styles.nodoVal, enMeta && { color: COLOR_OK }]}>{enMeta ? '$7.200' : '—'}</Text>
          </View>
        </View>

        {/* Comparación final: real vs trampa de sumar 20% + 10% */}
        {enMeta && (
          <View style={styles.compFila}>
            <View style={[styles.compBox, styles.compReal]}>
              <Text style={styles.compLabel}>Real (−20% y −10%)</Text>
              <Text style={[styles.compVal, { color: COLOR_OK }]}>$7.200 (−28%)</Text>
            </View>
            <View style={[styles.compBox, styles.compTrampa]}>
              <Text style={styles.compLabel}>Si fuera −30% directo</Text>
              <Text style={[styles.compVal, { color: '#94a3b8', textDecorationLine: 'line-through' }]}>$7.000</Text>
            </View>
          </View>
        )}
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
          <Ionicons name={enMeta ? 'checkmark-circle' : 'pricetag-outline'} size={18} color={enMeta ? COLOR_OK : COLOR_ORO} />
          <Text style={[styles.btnAccionTxt, enMeta && { color: COLOR_OK }]}>{textoBtn}</Text>
        </Pressable>
        {etapa > 0 && (
          <Pressable
            onPress={reiniciar}
            accessibilityLabel="Reiniciar descuentos"
            style={({ pressed }) => [styles.btnReset, { opacity: pressed ? 0.75 : 1 }]}>
            <Ionicons name="refresh" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** Paso 1: $20.000 → −10% → −10% sin spoilear los montos intermedios ni el final. */
export function VisualDosDescuentos({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.cadenaWrap}>
      <Text style={styles.cadenaTitulo}>Dos descuentos de 10% seguidos</Text>
      <View style={styles.cadenaFila}>
        <View style={[styles.nodo, styles.nodoActivo]}>
          <Text style={styles.nodoLabel}>Inicio</Text>
          <Text style={styles.nodoVal}>$20.000</Text>
        </View>
        <View style={styles.flechaCol}>
          <Text style={[styles.flechaTag, { color: COLOR_B }]}>−10%</Text>
          <Ionicons name="arrow-forward" size={15} color={COLOR_B} />
        </View>
        <View style={[styles.nodo, resuelto && styles.nodoActivo]}>
          <Text style={styles.nodoLabel}>1.º precio</Text>
          <Text style={styles.nodoVal}>{resuelto ? '$18.000' : '$?'}</Text>
        </View>
        <View style={styles.flechaCol}>
          <Text style={[styles.flechaTag, { color: COLOR_ORO }]}>−10%</Text>
          <Ionicons name="arrow-forward" size={15} color={COLOR_ORO} />
        </View>
        <View style={[styles.nodo, resuelto && styles.nodoOk]}>
          <Text style={styles.nodoLabel}>Final</Text>
          <Text style={[styles.nodoVal, resuelto && { color: COLOR_OK }]}>{resuelto ? '$16.200' : '$?'}</Text>
        </View>
      </View>
    </View>
  );
}

/** Paso 2: pasaje de $1.000 que sube 10% en verano y baja 10% en marzo. */
export function VisualSubeBaja({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.cadenaWrap}>
      <Text style={styles.cadenaTitulo}>Sube 10% en verano · baja 10% en marzo</Text>
      <View style={styles.cadenaFila}>
        <View style={[styles.nodo, styles.nodoActivo]}>
          <Text style={styles.nodoLabel}>Inicio</Text>
          <Text style={styles.nodoVal}>$1.000</Text>
        </View>
        <View style={styles.flechaCol}>
          <Text style={[styles.flechaTag, { color: COLOR_OK }]}>+10%</Text>
          <Ionicons name="arrow-up" size={15} color={COLOR_OK} />
        </View>
        <View style={[styles.nodo, resuelto && styles.nodoActivo]}>
          <Text style={styles.nodoLabel}>Verano</Text>
          <Text style={styles.nodoVal}>{resuelto ? '$1.100' : '$?'}</Text>
        </View>
        <View style={styles.flechaCol}>
          <Text style={[styles.flechaTag, { color: COLOR_ORO }]}>−10%</Text>
          <Ionicons name="arrow-down" size={15} color={COLOR_ORO} />
        </View>
        <View style={[styles.nodo, resuelto && styles.nodoOk]}>
          <Text style={styles.nodoLabel}>Marzo</Text>
          <Text style={[styles.nodoVal, resuelto && { color: COLOR_OK }]}>{resuelto ? '$990' : '$?'}</Text>
        </View>
      </View>
    </View>
  );
}

/**
 * Paso 3 (interactivo tipo Duolingo sin spoiler): batería de 10 bloques (100%).
 * El estudiante toca «Mañana (−20%)» para apagar 2 bloques y luego «Ver mitad restante»
 * para sombrear (sin dar el número final) la mitad de los 8 bloques que quedan.
 */
export function VisualDescuentoEquivalente({ resuelto }: { resuelto: boolean }) {
  // 0: 100% (10 bloques) | 1: tras mañana (−20%, 8 bloques) | 2: marca mitad restante (sin revelar total)
  const [fase, setFase] = useState(0);

  const faseEfectiva = resuelto ? 3 : fase;

  return (
    <View style={styles.cadenaWrap}>
      <View style={styles.cabecera}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons
            name={faseEfectiva >= 3 ? 'battery-half-outline' : 'battery-charging-outline'}
            size={17}
            color={faseEfectiva >= 3 ? COLOR_OK : COLOR_B}
          />
          <Text style={styles.cadenaTitulo}>
            {faseEfectiva === 0
              ? 'Batería llena: 10 bloques (10% c/u)'
              : faseEfectiva === 1
                ? 'Tras la mañana (−20%): quedan 8 bloques'
                : faseEfectiva === 2
                  ? 'Tarde: se gasta la mitad punteada'
                  : 'Queda 40% · Gastaste 60% en total'}
          </Text>
        </View>
      </View>

      {/* Batería visual de 10 bloques */}
      <View style={styles.bateriaFila}>
        <View style={[styles.bateriaCuerpo, resuelto && styles.cardOk]}>
          {Array.from({ length: 10 }).map((_, i) => {
            // Bloques 8 y 9: gastados en la mañana (20%)
            const gastadoManana = faseEfectiva >= 1 && i >= 8;
            // Bloques 4, 5, 6, 7: la mitad de los 8 restantes (tarde)
            const mitadTarde = faseEfectiva === 2 && i >= 4 && i < 8;
            const gastadoTarde = faseEfectiva >= 3 && i >= 4 && i < 8;
            return (
              <View
                key={i}
                style={[
                  styles.bateriaBloque,
                  gastadoManana || gastadoTarde
                    ? styles.bateriaVacio
                    : mitadTarde
                      ? styles.bateriaPunteado
                      : styles.bateriaLleno,
                ]}
              />
            );
          })}
        </View>
        <View style={styles.bateriaTapa} />
      </View>

      {/* Controles interactivos tipo Duolingo (antes de resolver) */}
      {!resuelto ? (
        <View style={styles.controles}>
          <Pressable
            onPress={() => setFase((f) => (f === 0 ? 1 : f === 1 ? 2 : 0))}
            style={({ pressed }) => [styles.btnSimular, { opacity: pressed ? 0.85 : 1 }]}>
            <Ionicons
              name={fase === 2 ? 'refresh' : 'flash-outline'}
              size={16}
              color={fase === 1 ? COLOR_ORO : COLOR_B}
            />
            <Text style={[styles.btnSimularTxt, fase === 1 && { color: COLOR_ORO }]}>
              {fase === 0
                ? '1. Simular mañana (−20%)'
                : fase === 1
                  ? '2. Marcar mitad restante (−50%)'
                  : 'Reiniciar simulación'}
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.cabecera}>
          <Text style={[styles.subLabel, { color: COLOR_OK }]}>Quedan 4 bloques (40%)</Text>
          <Text style={[styles.subLabel, { color: COLOR_ORO }]}>Gastados: 6 bloques (60%)</Text>
        </View>
      )}
    </View>
  );
}

/** Paso 4: atajo multiplicador (+20% → × 1,2 y −20% → × 0,8). */
export function VisualFactorSucesivo({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.cadenaWrap}>
      <Text style={styles.cadenaTitulo}>Atajo multiplicador</Text>
      <View style={styles.cadenaFila}>
        <View style={[styles.nodo, styles.nodoActivo]}>
          <Text style={styles.nodoLabel}>Aumenta 20%</Text>
          <Text style={[styles.nodoVal, { color: COLOR_OK }]}>× 1,2</Text>
        </View>
        <Text style={styles.operadorTxt}>×</Text>
        <View style={[styles.nodo, styles.nodoActivo]}>
          <Text style={styles.nodoLabel}>Baja 20%</Text>
          <Text style={[styles.nodoVal, { color: COLOR_B }]}>× 0,8</Text>
        </View>
        <Text style={styles.operadorTxt}>=</Text>
        <View style={[styles.nodo, resuelto && styles.nodoOk]}>
          <Text style={styles.nodoLabel}>Factor</Text>
          <Text style={[styles.nodoVal, resuelto && { color: COLOR_ORO }]}>{resuelto ? '0,96 · P' : '?'}</Text>
        </View>
      </View>
    </View>
  );
}

/** Paso 5 (Desafío 1): boleta de bicicleta $50.000 con −20% y −10% con tarjeta. */
export function VisualBoletaSucesiva({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={[styles.boletaCard, resuelto && styles.cardOk]}>
      <View style={styles.boletaFila}>
        <Text style={styles.boletaLabel}>Bicicleta</Text>
        <Text style={styles.boletaVal}>$50.000</Text>
      </View>
      <View style={styles.boletaFila}>
        <Text style={[styles.boletaLabel, { color: COLOR_B }]}>1.º descuento (−20%)</Text>
        <Text style={[styles.boletaVal, { color: COLOR_B }]}>{resuelto ? '$40.000' : '−20%'}</Text>
      </View>
      <View style={styles.boletaFila}>
        <Text style={[styles.boletaLabel, { color: COLOR_ORO }]}>2.º desc. tarjeta (−10%)</Text>
        <Text style={[styles.boletaVal, { color: COLOR_ORO }]}>{resuelto ? '−$4.000' : '−10%'}</Text>
      </View>
      <View style={styles.boletaSep} />
      <View style={styles.boletaFila}>
        <Text style={[styles.boletaTotalLabel, resuelto && { color: COLOR_OK }]}>Total a pagar</Text>
        <Text style={[styles.boletaTotalVal, resuelto && { color: COLOR_OK }]}>{resuelto ? '$36.000' : '$?'}</Text>
      </View>
    </View>
  );
}

/** Gráfico animado de cierre de L51: cadena paso a paso 100% → 80% → 72%. */
export function GraficoSucesivosAnimado() {
  const [visibles, setVisibles] = useState(1);

  useEffect(() => {
    const t1 = setTimeout(() => setVisibles(2), 320);
    const t2 = setTimeout(() => setVisibles(3), 680);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const pasos = [
    { titulo: 'Precio inicial', valor: '100%', nota: 'Base original', color: COLOR_A },
    { titulo: 'Tras −20% (× 0,8)', valor: '80%', nota: 'Nueva base', color: COLOR_B },
    { titulo: 'Tras −10% (× 0,9)', valor: '72%', nota: 'Bajó 28% total (no 30%)', color: COLOR_OK },
  ];

  return (
    <View style={styles.cadenaWrap}>
      <Text style={styles.cadenaTitulo}>Cada porcentaje actúa sobre el NUEVO valor</Text>
      <View style={{ gap: 8 }}>
        {pasos.map((p, i) => {
          const activo = i < visibles;
          return (
            <View
              key={p.titulo}
              style={[
                styles.cierreFila,
                { borderColor: activo ? `${p.color}66` : colors.border, opacity: activo ? 1 : 0.25 },
              ]}>
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={styles.cierreTitulo}>{p.titulo}</Text>
                <Text style={styles.cierreNota}>{p.nota}</Text>
              </View>
              <Text style={[styles.cierreValor, { color: p.color }]}>{p.valor}</Text>
            </View>
          );
        })}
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
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(129,140,248,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
  },
  chipOro: { backgroundColor: 'rgba(251,191,36,0.14)', borderColor: 'rgba(251,191,36,0.45)' },
  chipTexto: { fontSize: 12.5, fontWeight: '800' },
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
  filaProducto: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconoBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: 'rgba(129,140,248,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  filaPrecios: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  tachado: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'line-through',
    fontVariant: ['tabular-nums'],
  },
  precioGrande: { color: '#ffffff', fontSize: 23, fontWeight: '900', fontVariant: ['tabular-nums'] },
  pctBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(251,191,36,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.45)',
  },
  pctBadgeTxt: { color: COLOR_ORO, fontSize: 12, fontWeight: '800' },
  barraFondo: {
    height: 14,
    borderRadius: 999,
    backgroundColor: '#1e293b',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
  },
  barraRelleno: { height: '100%', borderRadius: 999 },
  cadenaWrap: { width: '100%', gap: 10 },
  cadenaTitulo: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },
  cadenaFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nodo: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    gap: 2,
  },
  nodoActivo: { borderColor: 'rgba(129,140,248,0.45)' },
  nodoOk: { borderColor: 'rgba(74,222,128,0.55)', backgroundColor: 'rgba(74,222,128,0.1)' },
  nodoLabel: { color: colors.textMuted, fontSize: 10.5, fontWeight: '700' },
  nodoVal: { color: '#ffffff', fontSize: 13.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  flechaCol: { alignItems: 'center', gap: 1 },
  flechaTag: { fontSize: 10, fontWeight: '800' },
  operadorTxt: { color: '#94a3b8', fontSize: 16, fontWeight: '900' },
  compFila: { flexDirection: 'row', gap: 8 },
  compBox: { flex: 1, padding: 9, borderRadius: 10, borderWidth: 1, gap: 2 },
  compReal: { backgroundColor: 'rgba(74,222,128,0.09)', borderColor: 'rgba(74,222,128,0.35)' },
  compTrampa: { backgroundColor: 'rgba(148,163,184,0.07)', borderColor: '#334155' },
  compLabel: { color: colors.textSecondary, fontSize: 10.5, fontWeight: '700' },
  compVal: { fontSize: 13.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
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
  boletaCard: {
    width: '100%',
    borderRadius: 14,
    padding: 13,
    gap: 8,
    backgroundColor: '#1e293b',
    borderWidth: 1.4,
    borderColor: '#475569',
  },
  boletaFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  boletaLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  boletaVal: { color: '#e0e7ff', fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  boletaSep: { height: 1, backgroundColor: '#334155', marginVertical: 2 },
  boletaTotalLabel: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
  boletaTotalVal: { color: COLOR_B, fontSize: 17, fontWeight: '900', fontVariant: ['tabular-nums'] },
  cierreFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: '#1e293b',
    borderWidth: 1,
  },
  cierreTitulo: { color: '#ffffff', fontSize: 13, fontWeight: '800' },
  cierreNota: { color: colors.textSecondary, fontSize: 11.5 },
  cierreValor: { fontSize: 17, fontWeight: '900', fontVariant: ['tabular-nums'] },
  bateriaFila: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  bateriaCuerpo: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    padding: 6,
    height: 44,
    borderRadius: 11,
    backgroundColor: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#475569',
  },
  bateriaTapa: {
    width: 6,
    height: 18,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: '#475569',
  },
  bateriaBloque: { flex: 1, borderRadius: 4, borderWidth: 1 },
  bateriaLleno: { backgroundColor: 'rgba(74,222,128,0.68)', borderColor: COLOR_OK },
  bateriaPunteado: {
    backgroundColor: 'rgba(251,191,36,0.22)',
    borderColor: COLOR_ORO,
    borderStyle: 'dashed',
  },
  bateriaVacio: { backgroundColor: '#1e293b', borderColor: '#334155' },
  btnSimular: {
    flex: 1,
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
});
