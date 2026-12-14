import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

import { TextoMate } from '@/components/tarjetas/texto-mate';
import { Colors } from '@/constants/theme';

const colores = Colors.dark;

/** Cuántos decimales se muestran al empezar, cuánto sube cada toque y hasta dónde llega. */
const INICIO = 2;
const PASO = 2;
const META = 12;

/** Primeros decimales de √2 (1,41421356237309504880…). */
const RAIZ_DOS = '41421356237309504880';

type Fila = {
  /** Texto de la fracción o raíz que se está mirando (las fracciones a/b se dibujan apiladas). */
  nombre: string;
  entero: string;
  decimales: (n: number) => string;
  /** Desde cuántos decimales ya se nota el comportamiento. */
  termina: boolean;
  etiqueta: string;
  color: string;
};

const FILAS: Fila[] = [
  { nombre: '1/4', entero: '0', decimales: (n) => '25'.slice(0, n), termina: true, etiqueta: 'Se acaba', color: '#4ade80' },
  { nombre: '1/3', entero: '0', decimales: (n) => '3'.repeat(n), termina: false, etiqueta: 'Se repite el 3', color: '#fbbf24' },
  { nombre: '√2', entero: '1', decimales: (n) => RAIZ_DOS.slice(0, n), termina: false, etiqueta: 'Sin patrón', color: '#c4b5fd' },
];

/** Intro: mirar los decimales de 1/4, 1/3 y √2 y descubrir cuál nunca se acaba ni se repite. */
export function EscenaIrracionalesIntro({ onMeta }: { onMeta: () => void }) {
  const [cantidad, setCantidad] = useState(INICIO);
  const avisada = useRef(false);
  const lograda = cantidad >= META;

  const avanzar = () => {
    const nueva = Math.min(META, cantidad + PASO);
    setCantidad(nueva);
    if (nueva >= META && !avisada.current) {
      avisada.current = true;
      onMeta();
    }
  };

  return (
    <View style={styles.panel}>
      <Text style={styles.etiqueta}>Mira los decimales de cada número</Text>
      <View style={styles.filas}>
        {FILAS.map((f) => {
          const dec = f.decimales(cantidad);
          const continua = !f.termina || cantidad < dec.length;
          const mostrarEtiqueta = cantidad >= 6;
          return (
            <View
              key={f.nombre}
              style={styles.fila}
              accessible
              accessibilityLabel={`${f.nombre}: ${f.entero},${dec}${continua ? ' y sigue' : ''}`}>
              <View style={styles.nombre}>
                <TextoMate style={styles.nombreTexto}>{f.nombre}</TextoMate>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.decimal} numberOfLines={1} adjustsFontSizeToFit>
                  {f.entero},{dec}
                  {continua ? '…' : ''}
                </Text>
                {mostrarEtiqueta && (
                  <View style={[styles.insignia, { borderColor: f.color + '88', backgroundColor: f.color + '1f' }]}>
                    <Text style={[styles.insigniaTexto, { color: f.color }]}>{f.etiqueta}</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.controles}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ver más decimales"
          disabled={lograda}
          onPress={avanzar}
          style={[styles.boton, lograda && styles.inactivo]}>
          <Text style={styles.botonTexto}>{lograda ? 'Listo: ya lo viste' : 'Ver más decimales'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver a empezar" onPress={() => setCantidad(INICIO)} style={styles.reinicio}>
          <Ionicons name="refresh" size={19} color={colores.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

/** Paso 3 (V/F): visual de irracional × irracional sin revelar si el resultado es racional. */
export function VisualProductoIrracional({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.prodCard}>
      <View style={styles.prodFila}>
        <View style={styles.prodChip}>
          <Text style={styles.prodChipTxt}>√2</Text>
          <Text style={styles.prodSub}>irracional</Text>
        </View>
        <Text style={styles.prodOp}>×</Text>
        <View style={styles.prodChip}>
          <Text style={styles.prodChipTxt}>√2</Text>
          <Text style={styles.prodSub}>irracional</Text>
        </View>
        <Text style={styles.prodOp}>=</Text>
        <View style={[styles.prodChip, resuelto && styles.prodChipOk]}>
          <Text style={[styles.prodChipTxt, { color: resuelto ? '#4ade80' : '#fbbf24' }]}>
            {resuelto ? '2' : '?'}
          </Text>
          <Text style={[styles.prodSub, resuelto && { color: '#86efac' }]}>
            {resuelto ? 'racional' : '¿tipo?'}
          </Text>
        </View>
      </View>
    </View>
  );
}

/** Paso 6 (Desafío PAES): cuadrado de lado 4 cm mostrando su diagonal 4√2 cm. */
export function VisualCuadradoDiagonal({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.diagWrap}>
      <Svg width={108} height={108} viewBox="0 0 108 108">
        <Rect
          x={18}
          y={14}
          width={72}
          height={72}
          rx={6}
          fill="rgba(139,92,246,0.16)"
          stroke="#8b5cf6"
          strokeWidth={1.8}
        />
        <Line x1={18} y1={86} x2={90} y2={14} stroke="#fbbf24" strokeWidth={2.2} strokeDasharray="4 3" />
        <SvgText x={54} y={102} fill="#cbd5e1" fontSize={12} fontWeight="bold" textAnchor="middle">
          4 cm
        </SvgText>
        <SvgText x={54} y={46} fill="#fde68a" fontSize={12} fontWeight="bold" textAnchor="middle">
          4√2
        </SvgText>
      </Svg>

      <View style={{ flex: 1, gap: 6 }}>
        <Text style={styles.diagTitulo}>Nuevo cuadrado</Text>
        <Text style={styles.diagSub}>Su lado mide igual que la diagonal: 4√2 cm.</Text>
        <Text style={[styles.diagArea, resuelto && { color: '#4ade80' }]}>
          {resuelto ? 'Área = (4√2)² = 32 cm²' : 'Área = (lado)² = ?'}
        </Text>
      </View>
    </View>
  );
}

/** Dibujo final: los reales son los racionales y los irracionales juntos. */
export function GraficoIrracionalesAnimado() {
  const [avance] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animacion = Animated.timing(avance, { toValue: 1, duration: 900, useNativeDriver: true });
    animacion.start();
    return () => animacion.stop();
  }, [avance]);

  return (
    <View
      style={styles.panel}
      accessible
      accessibilityLabel="Los números reales son los racionales y los irracionales juntos. Racionales: un cuarto, cero coma tres periódico, raíz de 49. Irracionales: raíz de 2, pi, raíz de 50.">
      <Text style={styles.etiqueta}>Todos los números de la recta</Text>
      <Text style={styles.valor}>ℝ = ℚ ∪ I</Text>
      <Animated.View style={[styles.cajas, { opacity: avance }]}>
        <View style={[styles.caja, { borderColor: '#4ade80' }]}>
          <Text style={styles.cajaTitulo}>Racionales (ℚ)</Text>
          <TextoMate style={styles.cajaTexto}>1/4 · 0,333… · √49</TextoMate>
          <Text style={styles.cajaNota}>Se escriben como fracción</Text>
        </View>
        <View style={[styles.caja, { borderColor: '#c4b5fd' }]}>
          <Text style={styles.cajaTitulo}>Irracionales (I)</Text>
          <Text style={styles.cajaTexto}>√2 · π · √50</Text>
          <Text style={styles.cajaNota}>Decimales sin fin ni patrón</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { width: '100%', gap: 12, alignItems: 'center', padding: 12 },
  etiqueta: { color: colores.resultado, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  filas: { width: '100%', gap: 8 },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    backgroundColor: colores.surface,
    borderWidth: 1,
    borderColor: colores.border,
  },
  nombre: { width: 44, alignItems: 'center' },
  nombreTexto: { color: colores.text, fontSize: 18, fontWeight: '800' },
  decimal: { color: colores.text, fontSize: 19, fontWeight: '800', fontVariant: ['tabular-nums'] },
  insignia: { alignSelf: 'flex-start', paddingVertical: 2, paddingHorizontal: 9, borderRadius: 10, borderWidth: 1 },
  insigniaTexto: { fontSize: 12, fontWeight: '800' },
  controles: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  boton: { minHeight: 44, paddingHorizontal: 18, borderRadius: 12, backgroundColor: colores.primaryHover, alignItems: 'center', justifyContent: 'center' },
  inactivo: { opacity: 0.55 },
  botonTexto: { color: colores.text, fontSize: 16, fontWeight: '700' },
  reinicio: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  valor: { color: colores.text, fontSize: 28, fontWeight: '800', textAlign: 'center' },
  cajas: { width: '100%', flexDirection: 'row', gap: 10 },
  caja: { flex: 1, gap: 6, padding: 12, borderRadius: 14, backgroundColor: colores.navy, borderTopWidth: 3, alignItems: 'center' },
  cajaTitulo: { color: colores.text, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  cajaTexto: { color: colores.text, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  cajaNota: { color: colores.textSecondary, fontSize: 12, textAlign: 'center' },
  prodCard: { width: '100%' },
  prodFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  prodChip: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    borderWidth: 1.2,
    borderColor: '#475569',
    alignItems: 'center',
    gap: 2,
  },
  prodChipOk: { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.12)' },
  prodChipTxt: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  prodSub: { color: colores.textMuted, fontSize: 10.5, fontWeight: '700' },
  prodOp: { color: '#94a3b8', fontSize: 17, fontWeight: '900' },
  diagWrap: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  diagTitulo: { color: '#ffffff', fontSize: 14.5, fontWeight: '800' },
  diagSub: { color: colores.textSecondary, fontSize: 12.5, lineHeight: 17 },
  diagArea: { color: '#fbbf24', fontSize: 13.5, fontWeight: '800' },
});
