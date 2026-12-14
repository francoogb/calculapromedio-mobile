import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ficha3D } from '@/components/actividad/escena-algebra-mesa';
import { Colors } from '@/constants/theme';

const colors = Colors.dark;
const C_X = '#a78bfa'; // violeta: términos con x
const C_X2 = '#22d3ee'; // celeste: términos con x²
const C_NUM = '#fbbf24'; // ámbar: constantes
const C_OK = '#4ade80';

type Caja = 'x' | 'x2' | 'num';

const CAJAS: { id: Caja; titulo: string; color: string }[] = [
  { id: 'x', titulo: 'Con x', color: C_X },
  { id: 'x2', titulo: 'Con x²', color: C_X2 },
  { id: 'num', titulo: 'Números', color: C_NUM },
];

const FICHAS: { texto: string; caja: Caja; n: number }[] = [
  { texto: '3x', caja: 'x', n: 3 },
  { texto: '4', caja: 'num', n: 4 },
  { texto: 'x²', caja: 'x2', n: 1 },
  { texto: '2x', caja: 'x', n: 2 },
  { texto: '3', caja: 'num', n: 3 },
];


/** Fichas algebraicas: barra = x, cuadrado grande = x², cuadradito = 1 (el lado de x² mide lo mismo que la barra). */
function Piezas({ caja, n, neutro = false }: { caja: Caja; n: number; neutro?: boolean }) {
  return (
    <View style={styles.piezas}>
      {Array.from({ length: n }, (_, i) => (
        <Ficha3D key={i} tipo={caja === 'num' ? 'uno' : caja} neutra={neutro} escala={0.6} />
      ))}
    </View>
  );
}

/** Por qué una ficha no va en esa caja (cada error enseña algo distinto). */
function pistaCaja(ficha: Caja, caja: Caja): string {
  if (ficha === 'x2' && caja === 'x') return 'x² no es lo mismo que x: es x · x. Es otro tipo de término y va en su propia caja.';
  if (ficha === 'x' && caja === 'x2') return 'Esta ficha tiene x sin exponente (x¹). No es x².';
  if (ficha === 'num') return 'Esta ficha no tiene letra: es una constante, un número solo.';
  return 'Esta ficha tiene letra: mira si es x o x² para elegir su caja.';
}

const RESULTADO_CAJA: Record<Caja, string> = { x: '3x + 2x = 5x', x2: 'x²', num: '4 + 3 = 7' };

/**
 * Intro de L9: el estudiante separa términos mezclados en cajas por tipo y descubre que solo se
 * juntan los semejantes (misma letra y mismo exponente).
 */
export function EscenaAlgebraIntro({ onMeta }: { onMeta: () => void }) {
  const [elegida, setElegida] = useState<number | null>(null);
  const [colocadas, setColocadas] = useState<Record<number, Caja>>({});
  const [aviso, setAviso] = useState<string | null>(null);
  const avisada = useRef(false);

  const listas = Object.keys(colocadas).length === FICHAS.length;

  const soltarEn = (caja: Caja) => {
    if (elegida === null) {
      setAviso('Primero toca una ficha de arriba y después su caja.');
      return;
    }
    const ficha = FICHAS[elegida];
    if (ficha.caja !== caja) {
      setAviso(pistaCaja(ficha.caja, caja));
      return;
    }
    const nuevas = { ...colocadas, [elegida]: caja };
    setColocadas(nuevas);
    setElegida(null);
    setAviso(null);
    if (Object.keys(nuevas).length === FICHAS.length && !avisada.current) {
      avisada.current = true;
      onMeta();
    }
  };

  const reiniciar = () => {
    setColocadas({});
    setElegida(null);
    setAviso(null);
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.chip, listas && styles.chipOk]}>
          <Ionicons name={listas ? 'checkmark-circle' : 'apps-outline'} size={15} color={listas ? C_OK : C_X} />
          <Text style={[styles.chipTxt, { color: listas ? '#86efac' : '#e9d5ff' }]}>
            {listas ? '¡Todo ordenado!' : 'Toca una ficha y luego su caja'}
          </Text>
        </View>
        {Object.keys(colocadas).length > 0 && (
          <Pressable onPress={reiniciar} accessibilityLabel="Reiniciar" hitSlop={8} style={styles.btnReset}>
            <Ionicons name="refresh" size={18} color="#cbd5e1" />
          </Pressable>
        )}
      </View>

      <View style={[styles.card, listas && styles.cardOk]}>
        <Text style={styles.expresion}>3x + 4 + x² + 2x + 3</Text>
        <View style={styles.leyenda} accessibilityLabel="Barra es x, cuadrado grande es x al cuadrado, cuadradito es 1">
          {(['x', 'x2', 'num'] as Caja[]).map((c) => (
            <View key={c} style={styles.leyendaItem}>
              <Piezas caja={c} n={1} neutro />
              <Text style={[styles.leyendaTxt, { color: '#cbd5e1' }]}>= {c === 'x' ? 'x' : c === 'x2' ? 'x²' : '1'}</Text>
            </View>
          ))}
        </View>

        {/* Fichas sin ordenar */}
        <View style={styles.filaFichas}>
          {FICHAS.map((f, i) =>
            colocadas[i] ? null : (
              <Pressable
                key={i}
                onPress={() => {
                  setElegida(i);
                  setAviso(null);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: elegida === i }}
                accessibilityLabel={`Ficha ${f.texto}`}
                style={[styles.ficha, elegida === i && styles.fichaElegida]}>
                <Text style={styles.fichaTxt}>{f.texto}</Text>
                <Piezas caja={f.caja} n={f.n} neutro />
              </Pressable>
            )
          )}
          {listas && <Text style={styles.notaVacia}>Ya ordenaste todas las fichas.</Text>}
        </View>

        {aviso && (
          <View style={styles.aviso}>
            <Ionicons name="bulb-outline" size={15} color={C_NUM} />
            <Text style={styles.avisoTxt}>{aviso}</Text>
          </View>
        )}

        {/* Cajas por tipo de término */}
        <View style={styles.filaCajas}>
          {CAJAS.map((c) => {
            const dentro = FICHAS.filter((_, i) => colocadas[i] === c.id);
            const completa = dentro.length === FICHAS.filter((f) => f.caja === c.id).length;
            return (
              <Pressable
                key={c.id}
                onPress={() => soltarEn(c.id)}
                accessibilityRole="button"
                accessibilityLabel={`Caja ${c.titulo}`}
                style={[styles.caja, { borderColor: `${c.color}80`, backgroundColor: `${c.color}14` }]}>
                <Text style={[styles.cajaTitulo, { color: c.color }]}>{c.titulo}</Text>
                <View style={styles.cajaFichas}>
                  {dentro.map((f) => (
                    <View key={f.texto} style={styles.cajaItem}>
                      <Text style={[styles.cajaFicha, { color: c.color }]}>{f.texto}</Text>
                      <Piezas caja={f.caja} n={f.n} />
                    </View>
                  ))}
                </View>
                {listas && completa && <Text style={styles.cajaResultado}>{RESULTADO_CAJA[c.id]}</Text>}
              </Pressable>
            );
          })}
        </View>

        {listas && (
          <View style={styles.resultado}>
            <Text style={styles.resultadoTxt}>3x + 4 + x² + 2x + 3 = x² + 5x + 7</Text>
          </View>
        )}
      </View>
    </View>
  );
}

/** Paso «binomio por binomio»: modelo de área de (x + 2)(x + 3). Muestra resultados solo al acertar. */
export function VisualAreaBinomio({ resuelto }: { resuelto: boolean }) {
  const celdas = [
    { op: 'x · x', res: 'x²', color: C_X2, flex: [3, 3] },
    { op: 'x · 3', res: '3x', color: C_X, flex: [2, 3] },
    { op: '2 · x', res: '2x', color: C_X, flex: [3, 2] },
    { op: '2 · 3', res: '6', color: C_NUM, flex: [2, 2] },
  ];
  return (
    <View style={styles.contenedor}>
      <View style={styles.area}>
        {/* Lado superior: x + 3 */}
        <View style={styles.areaFila}>
          <View style={styles.areaEsquina} />
          <Text style={[styles.areaLado, { flex: 3 }]}>x</Text>
          <Text style={[styles.areaLado, { flex: 2 }]}>+ 3</Text>
        </View>
        {[0, 1].map((fila) => (
          <View key={fila} style={[styles.areaFila, { flex: fila === 0 ? 3 : 2 }]}>
            <Text style={styles.areaLadoIzq}>{fila === 0 ? 'x' : '+ 2'}</Text>
            {celdas.slice(fila * 2, fila * 2 + 2).map((c) => (
              <View
                key={c.op}
                style={[
                  styles.areaCelda,
                  { flex: c.flex[0], borderColor: `${c.color}99`, backgroundColor: `${c.color}${resuelto ? '30' : '12'}` },
                ]}>
                <Text style={[styles.areaTxt, { color: resuelto ? c.color : colors.textSecondary }]}>
                  {resuelto ? c.res : c.op}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      <Text style={[styles.pieArea, resuelto && { color: '#86efac' }]}>
        {resuelto ? 'Área total: x² + 3x + 2x + 6 = x² + 5x + 6' : 'Cada rectángulo es un producto: suma las 4 áreas'}
      </Text>
    </View>
  );
}

/** Paso «distributiva»: modelo de área de 3(x + 4). Solo muestra los productos al acertar. */
export function VisualAreaDistributiva({ resuelto }: { resuelto: boolean }) {
  const celdas = [
    { op: '3 · x', res: '3x', color: C_X, flex: 3 },
    { op: '3 · 4', res: '12', color: C_NUM, flex: 2 },
  ];
  return (
    <View style={styles.contenedor}>
      <View style={styles.areaSimple}>
        <View style={styles.areaFila}>
          <View style={styles.areaEsquina} />
          <Text style={[styles.areaLado, { flex: 3 }]}>x</Text>
          <Text style={[styles.areaLado, { flex: 2 }]}>+ 4</Text>
        </View>
        <View style={[styles.areaFila, { flex: 1 }]}>
          <Text style={styles.areaLadoIzq}>3</Text>
          {celdas.map((c) => (
            <View
              key={c.op}
              style={[
                styles.areaCelda,
                { flex: c.flex, borderColor: `${c.color}99`, backgroundColor: `${c.color}${resuelto ? '30' : '12'}` },
              ]}>
              <Text style={[styles.areaTxt, { color: resuelto ? c.color : colors.textSecondary }]}>
                {resuelto ? c.res : c.op}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <Text style={[styles.pieArea, resuelto && { color: '#86efac' }]}>
        {resuelto ? 'Área total: 3x + 12' : 'El 3 multiplica a las dos partes del lado de arriba'}
      </Text>
    </View>
  );
}

const REGLAS_CIERRE = [
  { titulo: 'Semejantes', regla: 'Solo se juntan los de la misma letra y exponente', ejemplo: '3x + 2x = 5x', color: C_X },
  { titulo: 'Paréntesis', regla: 'Multiplica a todos; el menos cambia todos los signos', ejemplo: '−(x − 2) = −x + 2', color: C_X2 },
  { titulo: 'Factorizar', regla: 'Dos números que sumen el del medio y multiplicados den el final', ejemplo: 'x² + 7x + 12 = (x + 3)(x + 4)', color: C_NUM },
];

/** Gráfico animado de cierre de L9: las tres reglas que se lleva el estudiante. */
export function GraficoAlgebraAnimado() {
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
      {REGLAS_CIERRE.map((r, i) => (
        <View key={r.titulo} style={[styles.cierreFila, { opacity: visibles > i ? 1 : 0.25 }]}>
          <View style={[styles.cierreBadge, { borderColor: `${r.color}66`, backgroundColor: `${r.color}18` }]}>
            <Text style={[styles.cierreBadgeTxt, { color: r.color }]}>{r.titulo}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.cierreRegla}>{r.regla}</Text>
            <Text style={[styles.cierreEjemplo, { color: r.color }]}>{r.ejemplo}</Text>
          </View>
        </View>
      ))}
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
  btnReset: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e293b',
  },
  card: {
    width: '100%',
    borderRadius: 16,
    padding: 13,
    gap: 12,
    backgroundColor: '#0f172a',
    borderWidth: 1.3,
    borderColor: '#334155',
  },
  cardOk: { borderColor: 'rgba(74,222,128,0.55)' },
  expresion: { color: '#ffffff', fontSize: 20, fontWeight: '900', textAlign: 'center' },
  filaFichas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, minHeight: 48 },
  ficha: {
    minWidth: 52,
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#1e293b',
    borderWidth: 1.5,
    borderColor: '#475569',
  },
  fichaElegida: { borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.25)', transform: [{ scale: 1.06 }] },
  fichaTxt: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  piezas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: 3 },
  leyenda: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  leyendaItem: { flexDirection: 'row', alignItems: 'flex-end', gap: 5 },
  leyendaTxt: { fontSize: 13, fontWeight: '800' },
  cajaItem: { alignItems: 'center', gap: 3 },
  notaVacia: { color: colors.textMuted, fontSize: 12.5, alignSelf: 'center' },
  aviso: {
    flexDirection: 'row',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(251,191,36,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.35)',
  },
  avisoTxt: { flex: 1, color: '#fde68a', fontSize: 13, lineHeight: 18 },
  filaCajas: { flexDirection: 'row', gap: 8 },
  caja: { flex: 1, minHeight: 96, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', padding: 8, gap: 6 },
  cajaTitulo: { fontSize: 12.5, fontWeight: '900', textAlign: 'center' },
  cajaFichas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  cajaFicha: { fontSize: 16, fontWeight: '900' },
  cajaResultado: { color: '#ffffff', fontSize: 12, fontWeight: '800', textAlign: 'center' },
  resultado: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(74,222,128,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.45)',
  },
  resultadoTxt: { color: '#bbf7d0', fontSize: 14.5, fontWeight: '900', textAlign: 'center' },
  area: { height: 190, gap: 4 },
  areaSimple: { height: 120, gap: 4 },
  areaFila: { flexDirection: 'row', gap: 4 },
  areaEsquina: { width: 34 },
  areaLado: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  areaLadoIzq: { width: 34, color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center', alignSelf: 'center' },
  areaCelda: { borderRadius: 8, borderWidth: 1.3, alignItems: 'center', justifyContent: 'center' },
  areaTxt: { fontSize: 16, fontWeight: '900' },
  pieArea: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  cierreFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cierreBadge: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1, minWidth: 92, alignItems: 'center' },
  cierreBadgeTxt: { fontSize: 12, fontWeight: '900' },
  cierreRegla: { color: '#e2e8f0', fontSize: 13, lineHeight: 18 },
  cierreEjemplo: { fontSize: 13, fontWeight: '900' },
});
