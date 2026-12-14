import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Polygon } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const colores = Colors.dark;
const parcelas = [0, 1, 2, 3, 4, 5];

export function EscenaRaicesIntro({ onMeta }: { onMeta: () => void }) {
  const [lado, setLado] = useState(3);
  const avisada = useRef(false);
  const area = lado * lado;
  const lograda = lado === 6;

  const ajustar = (nuevo: number) => {
    setLado(nuevo);
    if (nuevo === 6 && !avisada.current) {
      avisada.current = true;
      onMeta();
    }
  };

  return (
    <View style={styles.introContenedor}>
      {/* Cabecera: conecta visualmente la meta con √36 */}
      <View style={styles.introCabecera}>
        <View style={[styles.introChip, lograda && styles.introChipOk]}>
          <Ionicons
            name={lograda ? 'checkmark-circle' : 'help-circle-outline'}
            size={16}
            color={lograda ? '#4ade80' : '#c4b5fd'}
          />
          <Text style={[styles.introChipTxt, lograda && { color: '#86efac' }]}>
            {lograda ? '¡Exacto! √36 = 6' : 'Buscamos: √36 = ?'}
          </Text>
        </View>
        <Text style={styles.introMetaTxt}>Meta: 36 cuadritos</Text>
      </View>

      {/* Cuadrado con medidas de lado + tarjeta en vivo de potencia/área */}
      <View style={[styles.introCaja, lograda && styles.contrasteOk]}>
        <View style={styles.introCuadroCol}>
          <Text style={styles.medidaLado}>lado = {lado}</Text>
          <View style={styles.figura} accessible accessibilityLabel={`Cuadrado de ${lado} filas y ${lado} columnas`}>
            {parcelas.map((fila) => (
              <View key={fila} style={styles.filaCuadricula}>
                {parcelas.map((columna) => (
                  <View
                    key={columna}
                    style={[
                      styles.baldosa,
                      fila < lado && columna < lado && (lograda ? styles.ocupadaOk : styles.ocupada),
                    ]}
                  />
                ))}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.introInfoCol}>
          <Text style={styles.introInfoLabel}>Si el lado mide {lado}:</Text>
          <Text style={[styles.introFormula, lograda && { color: '#4ade80' }]}>
            {lado}² = {area}
          </Text>
          <View style={styles.barraAreaFondo}>
            <View
              style={[
                styles.barraAreaRelleno,
                { width: `${Math.min(100, Math.round((area / 36) * 100))}%` },
                lograda && { backgroundColor: '#4ade80' },
              ]}
            />
          </View>
          <Text style={styles.introEstado}>
            {lograda ? '¡Cubriste los 36! Por eso √36 = 6.' : `Faltan ${36 - area} cuadritos para llegar a 36.`}
          </Text>
        </View>
      </View>

      {/* Controles claros */}
      <View style={styles.controles}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reducir el lado en 1"
          disabled={lado <= 1}
          onPress={() => ajustar(lado - 1)}
          style={[styles.control, lado <= 1 && styles.inactivo]}>
          <Text style={styles.botonTexto}>−1</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Agrandar el lado en 1"
          disabled={lograda}
          onPress={() => ajustar(lado + 1)}
          style={[styles.control, styles.primario, { flex: 1 }, lograda && styles.inactivo]}>
          <Ionicons name={lograda ? 'checkmark-circle' : 'add-circle-outline'} size={18} color="#ffffff" />
          <Text style={styles.botonTexto}>{lograda ? '¡Meta lograda (lado 6)!' : 'Agrandar lado (+1)'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reiniciar cuadrado"
          onPress={() => ajustar(3)}
          style={styles.reinicio}>
          <Ionicons name="refresh" size={19} color={colores.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

const fmtNum = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `${n}`);

export function RectaIntervalos({ inicio, etiquetas, elegida, acertado, onElegir }: {
  inicio: number;
  etiquetas: string[];
  elegida: number | null;
  acertado: boolean;
  onElegir: (indice: number) => void;
}) {
  const marcas = Array.from({ length: etiquetas.length + 1 }, (_, i) => inicio + i);
  const colorActivo = acertado ? '#4ade80' : '#a78bfa';

  return (
    <View style={[styles.rectaCard, acertado && styles.contrasteOk]}>
      {/* Recta numérica real: números enteros + eje horizontal con nodos y tramo resaltado */}
      <View style={styles.rectaEjeBloque}>
        <View style={styles.rectaNumerosFila}>
          {marcas.map((n) => (
            <View key={n} style={styles.rectaMarcaCol}>
              <Text style={[styles.rectaNumero, n === 0 && styles.rectaNumeroCero]}>{fmtNum(n)}</Text>
              {acertado && inicio >= 0 && <Text style={styles.rectaCuadrado}>√{n * n}</Text>}
            </View>
          ))}
        </View>

        {/* Eje horizontal continuo con 4 segmentos entre los 5 enteros */}
        <View style={styles.rectaLineaFila}>
          <Ionicons name="caret-back" size={12} color="#64748b" />
          <View style={styles.rectaSegmentosWrap}>
            {etiquetas.map((etiqueta, i) => {
              const sel = elegida === i;
              return (
                <View key={etiqueta} style={styles.rectaSegmentoSlot}>
                  <View style={styles.rectaNodo} />
                  <View style={[styles.rectaBarra, sel && { backgroundColor: colorActivo, height: 5 }]} />
                  {sel && (
                    <View style={[styles.rectaPinSobreEje, { backgroundColor: colorActivo }]} />
                  )}
                  {i === etiquetas.length - 1 && <View style={styles.rectaNodo} />}
                </View>
              );
            })}
          </View>
          <Ionicons name="caret-forward" size={12} color="#64748b" />
        </View>
      </View>

      {/* Tramos tocables debajo de cada segmento de la recta */}
      <View style={styles.rectaTramosFila}>
        {etiquetas.map((etiqueta, i) => {
          const a = inicio + i;
          const b = a + 1;
          const seleccionado = elegida === i;
          return (
            <Pressable
              key={etiqueta}
              accessibilityRole="radio"
              accessibilityLabel={etiqueta}
              accessibilityState={{ selected: seleccionado, disabled: acertado }}
              disabled={acertado}
              onPress={() => onElegir(i)}
              style={({ pressed }) => [
                styles.rectaTramo,
                seleccionado && !acertado && styles.rectaTramoActivo,
                seleccionado && acertado && styles.rectaTramoOk,
                pressed && { opacity: 0.85 },
              ]}>
              <Ionicons
                name={seleccionado ? 'location' : 'radio-button-off'}
                size={seleccionado ? 17 : 13}
                color={seleccionado ? (acertado ? '#4ade80' : '#c4b5fd') : '#64748b'}
              />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.rectaTramoTxt,
                  seleccionado && { color: acertado ? '#86efac' : '#ffffff' },
                ]}>
                {fmtNum(a)} a {fmtNum(b)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text accessibilityLiveRegion="polite" style={[styles.rectaPie, elegida !== null && { color: acertado ? '#86efac' : '#ddd6fe' }]}>
        {elegida !== null ? `Elegiste: ${etiquetas[elegida]}` : 'Toca el tramo de la recta donde cae el número'}
      </Text>
    </View>
  );
}

/** Paso 2 (V/F): contraste visual de √(9 + 16) vs √9 + √16 sin revelar los valores antes de responder. */
export function VisualRaizSuma({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.contrasteFila}>
      <View style={[styles.contrasteCard, resuelto && styles.contrasteOk]}>
        <Text style={styles.contrasteLabel}>Raíz de la suma</Text>
        <Text style={styles.contrasteExpr}>√(9 + 16)</Text>
        <Text style={[styles.contrasteRes, resuelto && { color: '#4ade80' }]}>
          {resuelto ? '√25 = 5' : '= ?'}
        </Text>
      </View>
      <Text style={styles.contrasteVs}>{resuelto ? '≠' : '¿='}</Text>
      <View style={[styles.contrasteCard, resuelto && styles.contrasteOro]}>
        <Text style={styles.contrasteLabel}>Suma de raíces</Text>
        <Text style={styles.contrasteExpr}>√9 + √16</Text>
        <Text style={[styles.contrasteRes, resuelto && { color: '#fbbf24' }]}>
          {resuelto ? '3 + 4 = 7' : '= ?'}
        </Text>
      </View>
    </View>
  );
}

/** Árbol de factores visual e interactivo para simplificar √72 sin spoilear 6√2 antes de responder. */
export function VisualArbolFactores({ resuelto }: { resuelto: boolean }) {
  const [expandido, setExpandido] = useState(false);
  const mostrarRamas = resuelto || expandido;

  return (
    <View style={styles.arbolWrap}>
      <Text style={styles.etiqueta}>Árbol de factores de 72</Text>

      {/* Nodo raíz 72 */}
      <View style={styles.nodoArbolRaiz}>
        <Text style={styles.nodoArbolTxt}>72</Text>
      </View>

      {/* Ramas 72 -> 36 y 2 */}
      <Svg width={140} height={22} viewBox="0 0 140 22">
        <Line x1={70} y1={0} x2={34} y2={22} stroke="#8b5cf6" strokeWidth={2} />
        <Line x1={70} y1={0} x2={106} y2={22} stroke="#8b5cf6" strokeWidth={2} />
      </Svg>

      <View style={styles.arbolFila}>
        <View style={[styles.nodoArbol, styles.nodoCuadrado]}>
          <Text style={[styles.nodoArbolTxt, { color: '#fde68a' }]}>36</Text>
        </View>
        <View style={styles.nodoArbol}>
          <Text style={styles.nodoArbolTxt}>2</Text>
        </View>
      </View>

      {mostrarRamas ? (
        <View style={styles.arbolNotaBox}>
          <Text style={styles.arbolNotaTxt}>
            {resuelto ? '36 = 6² → √36 = 6, queda 6√2' : '36 es un cuadrado perfecto (¿qué número al cuadrado da 36?)'}
          </Text>
        </View>
      ) : (
        <Pressable
          onPress={() => setExpandido(true)}
          style={({ pressed }) => [styles.arbolBtn, pressed && { opacity: 0.85 }]}>
          <Ionicons name="git-branch-outline" size={15} color="#c4b5fd" />
          <Text style={styles.arbolBtnTxt}>Identificar cuadrado perfecto</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Paso 5 (Desafío 1): cubo 3D en bloques violetas de 64 cubitos con la capa superior resaltada. */
export function VisualCuboCapa({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.cuboWrap}>
      <Svg width={118} height={112} viewBox="0 0 118 112">
        {/* Cuerpo inferior del cubo en bloques */}
        <Polygon points="59,34 101,52 101,90 59,106 17,90 17,52" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth={1.6} />
        <Polygon points="59,34 101,52 101,90 59,106" fill="rgba(139,92,246,0.34)" stroke="#8b5cf6" strokeWidth={1.2} />
        <Polygon points="59,34 17,52 17,90 59,106" fill="rgba(167,139,250,0.22)" stroke="#8b5cf6" strokeWidth={1.2} />
        {/* Líneas de sub-cubos en las caras */}
        <Line x1={38} y1={43} x2={38} y2={98} stroke="rgba(221,214,254,0.32)" strokeWidth={1} />
        <Line x1={80} y1={43} x2={80} y2={98} stroke="rgba(221,214,254,0.32)" strokeWidth={1} />
        <Line x1={17} y1={65} x2={59} y2={81} stroke="rgba(221,214,254,0.32)" strokeWidth={1} />
        <Line x1={101} y1={65} x2={59} y2={81} stroke="rgba(221,214,254,0.32)" strokeWidth={1} />
        <Line x1={17} y1={78} x2={59} y2={94} stroke="rgba(221,214,254,0.32)" strokeWidth={1} />
        <Line x1={101} y1={78} x2={59} y2={94} stroke="rgba(221,214,254,0.32)" strokeWidth={1} />

        {/* Capa superior que se retira (elevada en dorado) */}
        <G transform={resuelto ? 'translate(0, -10)' : 'translate(0, -4)'}>
          <Polygon points="59,10 101,28 59,46 17,28" fill="rgba(251,191,36,0.38)" stroke="#fbbf24" strokeWidth={1.6} />
          <Polygon points="17,28 59,46 59,56 17,38" fill="rgba(251,191,36,0.24)" stroke="#fbbf24" strokeWidth={1.4} />
          <Polygon points="101,28 59,46 59,56 101,38" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" strokeWidth={1.4} />
        </G>
      </Svg>

      <View style={{ flex: 1, gap: 6 }}>
        <Text style={styles.cuboTitulo}>Caja cúbica · 64 cubitos</Text>
        <Text style={styles.cuboSub}>
          {resuelto
            ? 'Arista: ∛64 = 4 · Capa superior: 4 × 4 = 16'
            : 'Se retira toda la capa superior (dorada).'}
        </Text>
        <Text style={[styles.cuboDato, resuelto && { color: '#4ade80' }]}>
          {resuelto ? 'Quedan: 64 − 16 = 48 cubitos' : '¿Cuántos cubitos quedan?'}
        </Text>
      </View>
    </View>
  );
}

const ramas = [
  ['9', '√9 = 3'],
  ['5', 'Queda √5'],
];

export function GraficoRaicesAnimado() {
  const [avance] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animacion = Animated.timing(avance, { toValue: 1, duration: 900, useNativeDriver: true });
    animacion.start();
    return () => animacion.stop();
  }, [avance]);

  return (
    <View style={styles.panel} accessible accessibilityLabel="Raíz de 45. Factoriza 45 como 9 por 5. La raíz de 9 es 3, así que queda 3 por raíz de 5.">
      <Text style={styles.etiqueta}>Extrae un cuadrado perfecto</Text>
      <Text style={styles.valor}>√45 = √(9 × 5)</Text>
      <Animated.View style={[styles.ramas, { opacity: avance }]}>
        {ramas.map(([factor, raiz]) => (
          <View key={factor} style={styles.rama}>
            <Text style={styles.etiqueta}>Factor {factor}</Text>
            <Text style={styles.botonTexto}>{raiz}</Text>
          </View>
        ))}
      </Animated.View>
      <Animated.Text style={[styles.resultado, { opacity: avance.interpolate({ inputRange: [0, 0.65, 1], outputRange: [0, 0, 1] }) }]}>
        √45 = 3√5
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { width: '100%', gap: 12, alignItems: 'center', padding: 12 },
  etiqueta: { color: colores.resultado, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  figura: { alignSelf: 'center', padding: 5, backgroundColor: colores.background, borderRadius: 10, gap: 2 },
  filaCuadricula: { flexDirection: 'row', gap: 2 },
  baldosa: { height: 15, width: 15, borderRadius: 3, backgroundColor: colores.surface },
  ocupada: { backgroundColor: '#8b5cf6', borderColor: '#c4b5fd', borderWidth: 1 },
  ocupadaOk: { backgroundColor: '#4ade80', borderColor: '#86efac', borderWidth: 1 },
  introContenedor: { width: '100%', gap: 10 },
  introCabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  introChip: {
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
  introChipOk: { backgroundColor: 'rgba(74,222,128,0.14)', borderColor: 'rgba(74,222,128,0.45)' },
  introChipTxt: { color: '#e9d5ff', fontSize: 13, fontWeight: '800' },
  introMetaTxt: { color: colores.textSecondary, fontSize: 12, fontWeight: '700' },
  introCaja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#0f172a',
    borderWidth: 1.2,
    borderColor: '#334155',
  },
  introCuadroCol: { alignItems: 'center', gap: 5 },
  medidaLado: { color: '#c4b5fd', fontSize: 12, fontWeight: '800' },
  introInfoCol: { flex: 1, gap: 7 },
  introInfoLabel: { color: colores.textSecondary, fontSize: 12.5, fontWeight: '700' },
  introFormula: { color: '#ffffff', fontSize: 24, fontWeight: '900', fontVariant: ['tabular-nums'] },
  barraAreaFondo: { height: 10, borderRadius: 999, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraAreaRelleno: { height: '100%', borderRadius: 999, backgroundColor: '#8b5cf6' },
  introEstado: { color: colores.textSecondary, fontSize: 12, lineHeight: 17 },
  lectura: { alignItems: 'center', gap: 5 },
  valor: { color: colores.text, fontSize: 21, fontWeight: '800', textAlign: 'center' },
  detalle: { color: colores.textSecondary, fontSize: 14, textAlign: 'center' },
  controles: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  control: {
    minHeight: 46,
    minWidth: 54,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colores.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primario: { backgroundColor: colores.primaryHover },
  reinicio: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  inactivo: { opacity: 0.45 },
  botonTexto: { color: colores.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  ramas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  rama: { gap: 4, borderRadius: 12, backgroundColor: colores.navy, paddingVertical: 9, paddingHorizontal: 15, alignItems: 'center', borderTopWidth: 2, borderColor: colores.resultado },
  resultado: { color: colores.resultado, fontSize: 23, fontWeight: '800', textAlign: 'center' },
  contrasteFila: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  contrasteCard: {
    flex: 1,
    padding: 11,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    borderWidth: 1.2,
    borderColor: '#334155',
    alignItems: 'center',
    gap: 3,
  },
  contrasteOk: { borderColor: 'rgba(74,222,128,0.55)' },
  contrasteOro: { borderColor: 'rgba(251,191,36,0.55)' },
  contrasteLabel: { color: colores.textMuted, fontSize: 10.5, fontWeight: '700' },
  contrasteExpr: { color: '#ffffff', fontSize: 17, fontWeight: '900', fontVariant: ['tabular-nums'] },
  contrasteRes: { color: colores.textSecondary, fontSize: 13, fontWeight: '800' },
  contrasteVs: { color: '#94a3b8', fontSize: 16, fontWeight: '900' },
  cuboWrap: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  cuboTitulo: { color: '#ffffff', fontSize: 14.5, fontWeight: '800' },
  cuboSub: { color: colores.textSecondary, fontSize: 12.5, lineHeight: 17 },
  cuboDato: { color: '#fbbf24', fontSize: 13, fontWeight: '800' },
  arbolWrap: { width: '100%', alignItems: 'center', gap: 4 },
  nodoArbolRaiz: {
    minWidth: 50,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(124,58,237,0.35)',
    borderWidth: 1.5,
    borderColor: '#a78bfa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arbolFila: { flexDirection: 'row', gap: 36, alignItems: 'center' },
  nodoArbol: {
    minWidth: 46,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#1e293b',
    borderWidth: 1.3,
    borderColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodoCuadrado: { backgroundColor: 'rgba(251,191,36,0.16)', borderColor: '#fbbf24' },
  nodoArbolTxt: { color: '#ffffff', fontSize: 15, fontWeight: '900', fontVariant: ['tabular-nums'] },
  arbolBtn: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(139,92,246,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  arbolBtnTxt: { color: '#ddd6fe', fontSize: 12.5, fontWeight: '800' },
  arbolNotaBox: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(251,191,36,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.35)',
  },
  arbolNotaTxt: { color: '#fde68a', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  rectaCard: {
    width: '100%',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#0f172a',
    borderWidth: 1.3,
    borderColor: '#334155',
    gap: 10,
  },
  rectaEjeBloque: { width: '100%', gap: 6 },
  rectaNumerosFila: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
  },
  rectaMarcaCol: { alignItems: 'center', gap: 2, minWidth: 26 },
  rectaNumero: { color: '#ffffff', fontSize: 15.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  rectaNumeroCero: { color: '#38bdf8' },
  rectaCuadrado: { color: '#86efac', fontSize: 10, fontWeight: '800' },
  rectaLineaFila: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  rectaSegmentosWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 18,
  },
  rectaSegmentoSlot: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  rectaNodo: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#94a3b8',
    borderWidth: 1.5,
    borderColor: '#0f172a',
    zIndex: 2,
  },
  rectaBarra: {
    flex: 1,
    height: 3,
    backgroundColor: '#475569',
  },
  rectaPinSobreEje: {
    position: 'absolute',
    left: '50%',
    marginLeft: -5,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#ffffff',
    zIndex: 3,
  },
  rectaTramosFila: { width: '100%', flexDirection: 'row', gap: 6 },
  rectaTramo: {
    flex: 1,
    minHeight: 56,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    borderWidth: 1.5,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  rectaTramoActivo: {
    borderColor: '#8b5cf6',
    backgroundColor: 'rgba(139,92,246,0.22)',
  },
  rectaTramoOk: {
    borderColor: '#22c55e',
    backgroundColor: 'rgba(34,197,94,0.18)',
  },
  rectaTramoTxt: { color: colores.textSecondary, fontSize: 11.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  rectaPie: { color: colores.textMuted, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
});
