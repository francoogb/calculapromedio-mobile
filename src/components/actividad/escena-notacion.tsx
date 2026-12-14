import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import type { PasoVisorComa } from '@/lib/actividades';

const colors = Colors.dark;
const C_CYAN = '#22d3ee';
const C_AMBER = '#fbbf24';
const C_VIOLET = '#a78bfa';
const C_OK = '#4ade80';

const DIGITOS_INTRO = ['3', '8', '0', '0', '0', '0'];
const META_INTRO = 5;

function armarCoeficiente(digitos: string[], posComa: number): { texto: string; valor: number } {
  const crudoIzq = digitos.slice(0, posComa).join('');
  const izq = crudoIzq.replace(/^0+(?=\d)/, '') || '0';
  const crudoDer = digitos.slice(posComa).join('').replace(/0+$/, '');
  const texto = crudoDer ? `${izq},${crudoDer}` : izq;
  const valor = Number(crudoDer ? `${izq}.${crudoDer}` : izq);
  return { texto, valor };
}

/**
 * Fase 1 — Descubrir (Intro de L39):
 * El estudiante mueve la coma sobre 380.000 km (distancia Tierra–Luna) y observa que cada vez que
 * achica el número de adelante (÷ 10), el exponente del 10 sube +1 (× 10) conservando los 380.000 km.
 */
export function EscenaNotacionIntro({ onMeta }: { onMeta: () => void }) {
  const [saltos, setSaltos] = useState(0);
  const avisada = useRef(false);
  const enMeta = saltos === META_INTRO;

  const mover = (delta: number) => {
    const next = Math.max(0, Math.min(META_INTRO, saltos + delta));
    setSaltos(next);
    if (next === META_INTRO && !avisada.current) {
      avisada.current = true;
      onMeta();
    }
  };

  const posComa = DIGITOS_INTRO.length - saltos;
  const { texto: coefTexto } = armarCoeficiente(DIGITOS_INTRO, posComa);

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.chip, enMeta && styles.chipOk]}>
          <Ionicons name={enMeta ? 'checkmark-circle' : 'planet-outline'} size={15} color={enMeta ? C_OK : C_VIOLET} />
          <Text style={[styles.chipTxt, { color: enMeta ? '#86efac' : '#e0e7ff' }]}>
            {enMeta ? '¡Descubriste 3,8 · 10⁵!' : 'Tierra–Luna: 380.000 km'}
          </Text>
        </View>
        <Text style={styles.metaTxt}>{saltos}/5 saltos</Text>
      </View>

      <View style={[styles.card, enMeta && styles.cardOk]}>
        <View style={styles.digitosFila}>
          {DIGITOS_INTRO.map((d, i) => {
            const saltado = i >= posComa;
            return (
              <View key={i} style={styles.digitoSlot}>
                {posComa === i && (
                  <View style={[styles.comaBadge, enMeta && styles.comaBadgeOk]}>
                    <Text style={styles.comaTxt}>,</Text>
                  </View>
                )}
                <View style={[styles.digitoCaja, saltado && styles.digitoSaltado]}>
                  <Text style={[styles.digitoNum, saltado && { color: C_CYAN }]}>{d}</Text>
                </View>
              </View>
            );
          })}
          {posComa === DIGITOS_INTRO.length && (
            <View style={styles.comaBadge}>
              <Text style={styles.comaTxt}>,</Text>
            </View>
          )}
        </View>

        <View style={[styles.equivBox, enMeta && styles.totalChipOk]}>
          <Text style={styles.equivLabel}>Siempre vale 380.000 km</Text>
          <View style={styles.exprRow}>
            <Text style={[styles.exprCoef, { color: enMeta ? C_OK : '#ffffff' }]}>
              {saltos === 0 ? '380.000' : coefTexto}
            </Text>
            <Text style={styles.exprPor}> · 10</Text>
            <Text style={[styles.exprExp, { color: enMeta ? C_OK : C_AMBER }]}>{saltos}</Text>
            <Text style={styles.exprUnidad}> km</Text>
          </View>
          <Text style={styles.estadoNota}>
            {enMeta
              ? 'Cada salto a la izquierda dividió por 10 adelante y sumó +1 al exponente para compensar.'
              : 'Toca para correr la coma: fíjate cómo el exponente sube para no cambiar la distancia.'}
          </Text>
        </View>

        <View style={styles.controlesFila}>
          <Pressable
            onPress={() => mover(1)}
            disabled={enMeta}
            style={({ pressed }) => [styles.btnPrimario, enMeta && { opacity: 0.45 }, pressed && { opacity: 0.85 }]}>
            <Ionicons name="arrow-back" size={16} color="#ffffff" />
            <Text style={styles.btnPrimarioTxt}>{enMeta ? 'Descubrimiento completo' : 'Correr coma (÷10 adelante, ×10 atrás)'}</Text>
          </Pressable>
          {saltos > 0 && (
            <Pressable
              onPress={() => setSaltos(0)}
              accessibilityLabel="Reiniciar coma"
              style={({ pressed }) => [styles.btnReset, pressed && { opacity: 0.8 }]}>
              <Ionicons name="refresh" size={18} color="#cbd5e1" />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

/**
 * Fases 2 y 3 — Manipular y Comprender:
 * Visor interactivo donde el estudiante mueve físicamente la coma (y en modo 'equilibrio' también
 * ajusta el exponente del 10) sin recibir spoilers visuales antes de validar.
 */
export function PasoVisorComaVista({
  paso,
  acertado,
  onError,
  onCompletado,
}: {
  paso: PasoVisorComa;
  acertado: boolean;
  onError: (mensaje: string) => void;
  onCompletado: () => void;
}) {
  const [posComa, setPosComa] = useState(acertado ? paso.posMeta : paso.posInicial);
  const [expManual, setExpManual] = useState(acertado ? paso.expMeta : paso.expInicial);

  const posMostrada = acertado ? paso.posMeta : posComa;
  // En modo automático el exponente compensa solo cada movimiento de coma; en equilibrio lo controla el alumno
  const expMostrado = acertado
    ? paso.expMeta
    : paso.modo === 'automatico'
      ? paso.expInicial + (paso.posInicial - posComa)
      : expManual;

  const { texto: coefTxt, valor: coefVal } = armarCoeficiente(paso.digitos, posMostrada);
  const expTxt = expMostrado < 0 ? `−${Math.abs(expMostrado)}` : `${expMostrado}`;

  const moverComa = (delta: number) => {
    if (acertado) return;
    setPosComa((p) => Math.max(0, Math.min(paso.digitos.length, p + delta)));
  };

  const cambiarExp = (delta: number) => {
    if (acertado) return;
    setExpManual((e) => Math.max(-9, Math.min(12, e + delta)));
  };

  const validar = () => {
    if (acertado) return;

    if (posMostrada === paso.posMeta && expMostrado === paso.expMeta) {
      onCompletado();
      return;
    }

    if (paso.modo === 'equilibrio') {
      const valorActual = coefVal * 10 ** expMostrado;
      const valorMeta = armarCoeficiente(paso.digitos, paso.posMeta).valor * 10 ** paso.expMeta;
      if (posMostrada !== paso.posMeta && Math.abs(valorActual - valorMeta) < 1e-6) {
        onError(
          `El valor sigue siendo ${paso.etiquetaValor}, pero adelante quedó «${coefTxt}». Mueve la coma para dejar una sola cifra del 1 al 9 y compensa el exponente.`
        );
        return;
      }
      if (posMostrada === paso.posMeta && expMostrado < paso.expMeta) {
        const diff = expMostrado === paso.expInicial
          ? 'dejaste el exponente igual'
          : 'además bajaste el exponente';
        onError(
          `Dejaste bien el ${coefTxt} adelante (dividiste por 10), pero ${diff}: ahora la expresión vale 10 veces menos que ${paso.etiquetaValor}. Sube el exponente (+1) para compensar.`
        );
        return;
      }
      if (posMostrada === paso.posMeta && expMostrado > paso.expMeta) {
        onError(
          `Subiste demasiado el exponente (10^${expTxt}): solo moviste la coma un lugar, así que el exponente solo cambia en 1.`
        );
        return;
      }
    }

    if (coefVal >= 10) {
      onError(
        `Adelante quedó «${coefTxt}», que tiene más de una cifra entera (es ≥ 10). Mueve la coma a la izquierda para dejar una sola cifra del 1 al 9.`
      );
      return;
    }
    if (coefVal < 1) {
      onError(
        `Adelante quedó «${coefTxt}» (empieza con 0, menor que 1). Mueve la coma a la derecha para que empiece con una cifra del 1 al 9.`
      );
      return;
    }

    onError('Revisa la posición de la coma y el exponente para conservar el valor original.');
  };

  return (
    <View style={[styles.card, acertado && styles.cardOk]}>
      <View style={styles.cabeceraCard}>
        <Text style={[styles.ofertaTitulo, { color: paso.modo === 'equilibrio' ? C_AMBER : C_CYAN }]}>
          {paso.contexto}
        </Text>
        <Text style={styles.simTag}>Valor: {paso.etiquetaValor}</Text>
      </View>

      {/* Tira de dígitos con la coma que manipula el estudiante (sin colores spoiler) */}
      <View style={styles.digitosFila}>
        {paso.digitos.map((d, i) => (
          <View key={i} style={styles.digitoSlot}>
            {posMostrada === i && (
              <View style={[styles.comaBadge, acertado && styles.comaBadgeOk]}>
                <Text style={styles.comaTxt}>,</Text>
              </View>
            )}
            <View style={[styles.digitoCaja, acertado && styles.digitoOk]}>
              <Text style={styles.digitoNum}>{d}</Text>
            </View>
          </View>
        ))}
        {posMostrada === paso.digitos.length && (
          <View style={[styles.comaBadge, acertado && styles.comaBadgeOk]}>
            <Text style={styles.comaTxt}>,</Text>
          </View>
        )}
      </View>

      {/* Lectura matemática en vivo de lo que armó el estudiante */}
      <View style={[styles.equivBox, acertado && styles.totalChipOk]}>
        <Text style={styles.equivLabel}>Tu expresión actual</Text>
        <View style={styles.exprRow}>
          <Text style={[styles.exprCoef, { color: acertado ? C_OK : '#ffffff' }]}>{coefTxt}</Text>
          <Text style={styles.exprPor}> · 10</Text>
          <Text style={[styles.exprExp, { color: acertado ? C_OK : C_AMBER }]}>{expTxt}</Text>
        </View>
      </View>

      {!acertado && (
        <View style={styles.mandosBloque}>
          {/* Mandos para mover la coma */}
          <View style={styles.controlesFila}>
            <Pressable
              onPress={() => moverComa(-1)}
              disabled={posMostrada <= 0}
              style={({ pressed }) => [
                styles.btnMando,
                posMostrada <= 0 && styles.deshab,
                pressed && { opacity: 0.85 },
              ]}>
              <Ionicons name="caret-back" size={16} color={C_CYAN} />
              <Text style={styles.btnMandoTxt}>Coma izq.</Text>
            </Pressable>
            <Pressable
              onPress={() => moverComa(1)}
              disabled={posMostrada >= paso.digitos.length}
              style={({ pressed }) => [
                styles.btnMando,
                posMostrada >= paso.digitos.length && styles.deshab,
                pressed && { opacity: 0.85 },
              ]}>
              <Text style={styles.btnMandoTxt}>Coma der.</Text>
              <Ionicons name="caret-forward" size={16} color={C_CYAN} />
            </Pressable>
          </View>

          {/* En modo equilibrio, también controla el exponente del 10 */}
          {paso.modo === 'equilibrio' && (
            <View style={styles.controlesFila}>
              <Pressable
                onPress={() => cambiarExp(-1)}
                style={({ pressed }) => [styles.btnMando, styles.btnMandoExp, pressed && { opacity: 0.85 }]}>
                <Ionicons name="remove" size={16} color={C_AMBER} />
                <Text style={[styles.btnMandoTxt, { color: '#fde68a' }]}>Exponente −1</Text>
              </Pressable>
              <Pressable
                onPress={() => cambiarExp(1)}
                style={({ pressed }) => [styles.btnMando, styles.btnMandoExp, pressed && { opacity: 0.85 }]}>
                <Ionicons name="add" size={16} color={C_AMBER} />
                <Text style={[styles.btnMandoTxt, { color: '#fde68a' }]}>Exponente +1</Text>
              </Pressable>
            </View>
          )}

          <Pressable
            onPress={validar}
            style={({ pressed }) => [styles.btnPrimario, pressed && { opacity: 0.88 }]}>
            <Ionicons name="checkmark-done" size={17} color="#ffffff" />
            <Text style={styles.btnPrimarioTxt}>
              {paso.modo === 'equilibrio' ? 'Comprobar equilibrio' : 'Validar posición de la coma'}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const REGLAS_CIERRE = [
  { tag: 'Equilibrio', formula: 'Si achicas adelante (÷10), el exponente sube (+1)', color: C_VIOLET },
  { tag: 'Signo', formula: 'Número grande → +n  ·  Decimal 0,… → −n', color: C_CYAN },
  { tag: 'Operar', formula: 'Multiplica adelante y suma los exponentes de 10', color: C_AMBER },
];

/** Gráfico animado de cierre de L39. */
export function GraficoNotacionAnimado() {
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
        <Text style={styles.cierreTitulo}>Idea central descubierta</Text>
        <Text style={styles.cierreFormula}>Adelante una sola cifra del 1 al 9; el 10ⁿ compensa la escala</Text>
      </View>
      <View style={styles.cierreLista}>
        {REGLAS_CIERRE.map((p, i) => (
          <View key={p.tag} style={[styles.cierreFila, { opacity: visibles > i ? 1 : 0.25 }]}>
            <View style={[styles.cierreBadge, { borderColor: `${p.color}66`, backgroundColor: `${p.color}18` }]}>
              <Text style={[styles.cierreBadgeTxt, { color: p.color }]}>{p.tag}</Text>
            </View>
            <Text style={styles.cierreReglaTxt}>{p.formula}</Text>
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
    flexShrink: 1,
  },
  chipOk: { backgroundColor: 'rgba(74,222,128,0.14)', borderColor: 'rgba(74,222,128,0.45)' },
  chipTxt: { fontSize: 12, fontWeight: '800', flexShrink: 1 },
  metaTxt: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  card: {
    width: '100%',
    borderRadius: 16,
    padding: 13,
    gap: 10,
    backgroundColor: '#171F33',
    borderWidth: 1.3,
    borderColor: '#2A3550',
  },
  cardOk: { borderColor: 'rgba(74,222,128,0.55)' },
  cabeceraCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  ofertaTitulo: { fontSize: 13, fontWeight: '900', flexShrink: 1 },
  simTag: { color: colors.textMuted, fontSize: 11.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  digitosFila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  digitoSlot: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  digitoCaja: {
    width: 34,
    height: 40,
    borderRadius: 9,
    backgroundColor: '#0B1020',
    borderWidth: 1.3,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitoSaltado: { borderColor: 'rgba(34,211,238,0.5)', backgroundColor: 'rgba(34,211,238,0.1)' },
  digitoOk: { borderColor: 'rgba(74,222,128,0.55)', backgroundColor: 'rgba(74,222,128,0.1)' },
  digitoNum: { color: '#ffffff', fontSize: 18, fontWeight: '900', fontVariant: ['tabular-nums'] },
  comaBadge: {
    width: 15,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  comaBadgeOk: { backgroundColor: '#16a34a' },
  comaTxt: { color: '#ffffff', fontSize: 18, fontWeight: '900', marginTop: -4 },
  equivBox: {
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#0B1020',
    borderWidth: 1,
    borderColor: '#2A3550',
    alignItems: 'center',
    gap: 3,
  },
  totalChipOk: { backgroundColor: 'rgba(74,222,128,0.14)', borderColor: 'rgba(74,222,128,0.45)' },
  equivLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  exprRow: { flexDirection: 'row', alignItems: 'baseline' },
  exprCoef: { fontSize: 23, fontWeight: '900', fontVariant: ['tabular-nums'] },
  exprPor: { color: '#cbd5e1', fontSize: 20, fontWeight: '800' },
  exprExp: { fontSize: 14.5, fontWeight: '900', transform: [{ translateY: -8 }], fontVariant: ['tabular-nums'] },
  exprUnidad: { color: '#94a3b8', fontSize: 15, fontWeight: '700' },
  estadoNota: { color: colors.textSecondary, fontSize: 11.5, textAlign: 'center', lineHeight: 16 },
  mandosBloque: { gap: 8 },
  controlesFila: { flexDirection: 'row', gap: 8 },
  btnMando: {
    flex: 1,
    minHeight: 42,
    borderRadius: 11,
    backgroundColor: '#0B1020',
    borderWidth: 1.3,
    borderColor: 'rgba(34,211,238,0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnMandoExp: { borderColor: 'rgba(251,191,36,0.45)' },
  btnMandoTxt: { color: '#bae6fd', fontSize: 13, fontWeight: '800' },
  deshab: { opacity: 0.35 },
  btnPrimario: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    backgroundColor: '#7c3aed',
    paddingHorizontal: 10,
  },
  btnPrimarioTxt: { color: '#ffffff', fontSize: 13.5, fontWeight: '800' },
  btnReset: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0B1020',
    borderWidth: 1.2,
    borderColor: '#2A3550',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cierreHero: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(139,92,246,0.14)',
    borderWidth: 1.2,
    borderColor: 'rgba(167,139,250,0.4)',
    alignItems: 'center',
    gap: 4,
  },
  cierreTitulo: { color: '#c4b5fd', fontSize: 11.5, fontWeight: '800', textTransform: 'uppercase' },
  cierreFormula: { color: '#ffffff', fontSize: 13.5, fontWeight: '900', textAlign: 'center' },
  cierreLista: { gap: 7 },
  cierreFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 12,
    backgroundColor: '#171F33',
    borderWidth: 1,
    borderColor: '#2A3550',
  },
  cierreBadge: {
    minWidth: 82,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  cierreBadgeTxt: { fontSize: 11.5, fontWeight: '900' },
  cierreReglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 12.5, fontWeight: '700' },
});
