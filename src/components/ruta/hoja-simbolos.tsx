import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import type { SimboloLeccion } from '@/lib/teoria';

const colors = Colors.dark;

/** Botón compacto «Σ Símbolos» que abre la hoja. No se muestra si la lección no tiene símbolos. */
export function BotonSimbolos({ simbolos, color, titulo }: { simbolos: SimboloLeccion[]; color: string; titulo: string }) {
  const [abierta, setAbierta] = useState(false);
  if (simbolos.length === 0) return null;
  return (
    <>
      <Pressable
        onPress={() => setAbierta(true)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Ver los ${simbolos.length} símbolos de la lección`}
        style={({ pressed }) => [
          styles.boton,
          { backgroundColor: `${color}1f`, borderColor: `${color}66`, opacity: pressed ? 0.7 : 1 },
        ]}>
        <Text style={[styles.botonSigno, { color }]}>Σ</Text>
        <Text style={[styles.botonTexto, { color }]}>Símbolos</Text>
      </Pressable>
      <HojaSimbolos visible={abierta} onCerrar={() => setAbierta(false)} simbolos={simbolos} color={color} titulo={titulo} />
    </>
  );
}

type Props = {
  visible: boolean;
  onCerrar: () => void;
  simbolos: SimboloLeccion[];
  color: string;
  titulo: string;
};

/** Hoja inferior con los símbolos de la lección: cómo se lee, qué significa, un ejemplo y un tip. */
export function HojaSimbolos({ visible, onCerrar, simbolos, color, titulo }: Props) {
  const insets = useSafeAreaInsets();
  // El primero parte abierto para que se entienda que cada fila se despliega
  const [abierto, setAbierto] = useState<number | null>(0);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onCerrar}>
      <View style={styles.fondo}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} accessibilityLabel="Cerrar símbolos" />
        <Animated.View
          entering={SlideInDown.duration(260).reduceMotion(ReduceMotion.System)}
          style={[styles.hoja, { paddingBottom: insets.bottom + Spacing.three }]}>
          <View style={styles.asa} />
          <View style={styles.cabecera}>
            <View style={[styles.cabeceraIcono, { backgroundColor: `${color}2e`, borderColor: `${color}59` }]}>
              <Text style={[styles.cabeceraSigno, { color }]}>Σ</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text accessibilityRole="header" style={styles.cabeceraTitulo}>
                Símbolos de la lección
              </Text>
              <Text style={styles.cabeceraSub} numberOfLines={1}>
                {titulo}
              </Text>
            </View>
            <Pressable onPress={onCerrar} hitSlop={10} accessibilityLabel="Cerrar" style={styles.cerrar}>
              <Ionicons name="close" size={22} color="#ffffff" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.lista} showsVerticalScrollIndicator={false}>
            {simbolos.map((s, i) => {
              const esAbierto = abierto === i;
              return (
                <View
                  key={s.simbolo}
                  style={[styles.tarjeta, esAbierto && { borderColor: `${color}80`, backgroundColor: `${color}12` }]}>
                  <Pressable
                    onPress={() => setAbierto(esAbierto ? null : i)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: esAbierto }}
                    accessibilityLabel={`${s.simbolo}, ${s.nombre}`}
                    style={styles.fila}>
                    <View style={[styles.signo, { backgroundColor: `${color}26`, borderColor: `${color}59` }]}>
                      <Text
                        style={[styles.signoTexto, { color, fontSize: tamanoSigno(s.simbolo) }]}
                        numberOfLines={1}
                        adjustsFontSizeToFit>
                        {s.simbolo}
                      </Text>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.nombre}>{s.nombre}</Text>
                      {s.se_lee && s.se_lee.toLowerCase() !== s.nombre.toLowerCase() ? (
                        <Text style={styles.seLee}>
                          Se lee <Text style={styles.seLeeValor}>«{s.se_lee}»</Text>
                        </Text>
                      ) : null}
                    </View>
                    <Ionicons name={esAbierto ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
                  </Pressable>

                  {esAbierto && (
                    <View style={styles.detalle}>
                      <Text style={styles.descripcion}>{s.descripcion}</Text>
                      {s.ejemplo ? (
                        <View style={styles.ejemplo}>
                          <Text style={styles.ejemploEtiqueta}>EJEMPLO</Text>
                          <Text style={styles.ejemploExpr}>{s.ejemplo}</Text>
                          {s.ejemplo_detalle ? <Text style={styles.ejemploDetalle}>{s.ejemplo_detalle}</Text> : null}
                        </View>
                      ) : null}
                      {s.tip ? (
                        <View style={styles.tip}>
                          <Ionicons name="bulb-outline" size={16} color={colors.warning} style={{ marginTop: 1 }} />
                          <Text style={styles.tipTexto}>{s.tip}</Text>
                        </View>
                      ) : null}
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

/** Los símbolos largos («N(μ, σ)», «P(X = k)») bajan de tamaño para caber en el cuadro. */
function tamanoSigno(s: string) {
  const largo = [...s].length;
  if (largo <= 2) return 22;
  if (largo <= 4) return 17;
  return 13;
}

const styles = StyleSheet.create({
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  botonSigno: { fontSize: 14, fontWeight: '800' },
  botonTexto: { fontSize: 12, fontWeight: '800' },
  fondo: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(2,6,23,0.7)' },
  hoja: {
    maxHeight: '85%',
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    paddingTop: 8,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  asa: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 6 },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  cabeceraIcono: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cabeceraSigno: { fontSize: 20, fontWeight: '800' },
  cabeceraTitulo: { color: colors.text, fontSize: 18, fontWeight: '800' },
  cabeceraSub: { color: colors.textMuted, fontSize: 13 },
  cerrar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lista: { paddingHorizontal: Spacing.three, paddingTop: 4, gap: 10 },
  tarjeta: { borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  signo: {
    width: 60,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  signoTexto: { fontWeight: '800', textAlign: 'center' },
  nombre: { color: colors.text, fontSize: 15, fontWeight: '800' },
  seLee: { color: colors.textMuted, fontSize: 12.5 },
  seLeeValor: { color: colors.textSecondary, fontWeight: '700' },
  detalle: { paddingHorizontal: 12, paddingBottom: 12, gap: 10 },
  descripcion: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  ejemplo: { borderRadius: 12, padding: 12, gap: 4, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  ejemploEtiqueta: { color: colors.textMuted, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.8 },
  ejemploExpr: { color: colors.resultado, fontSize: 16, fontWeight: '800' },
  ejemploDetalle: { color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  tip: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  tipTexto: { flex: 1, color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
});
