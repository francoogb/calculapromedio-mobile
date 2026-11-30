import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import type { LecturaBreve } from '@/lib/actividades';

const colors = Colors.dark;

/**
 * Tarjeta introductoria nativa (tema oscuro) que presenta la notación clave, los conceptos
 * esenciales con fichas numéricas visuales y un dato clave antes de pasar a la actividad.
 */
export function VistaLecturaBreve({ lectura }: { lectura: LecturaBreve }) {
  return (
    <View style={styles.contenedor}>
      {/* Hero con degradado y notación matemática */}
      <LinearGradient
        colors={['rgba(79,70,229,0.28)', 'rgba(15,23,42,0.95)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}>
        <View style={styles.heroFila}>
          <View style={styles.etiqueta}>
            <Text style={styles.etiquetaTexto}>Comprende</Text>
          </View>
          <View style={styles.tiempo}>
            <Ionicons name="time-outline" size={13} color={colors.textMuted} />
            <Text style={styles.tiempoTexto}>20 seg</Text>
          </View>
        </View>

        <Text style={styles.titulo}>{lectura.titulo}</Text>

        <View style={styles.notacionCaja}>
          <Text style={styles.notacionTexto}>{lectura.notacion}</Text>
        </View>

        <Text style={styles.resumen}>{lectura.resumen}</Text>
      </LinearGradient>

      {/* Tarjetas de conceptos con fichas numéricas */}
      <View style={styles.lista}>
        {lectura.puntos.map((pt) => (
          <View key={pt.titulo} style={[styles.card, { borderLeftColor: pt.color }]}>
            <View style={styles.cardCabecera}>
              <View style={[styles.iconoCaja, { backgroundColor: `${pt.color}22`, borderColor: `${pt.color}55` }]}>
                <Ionicons name={pt.icono} size={18} color={pt.color} />
              </View>
              <Text style={styles.puntoTitulo}>{pt.titulo}</Text>
            </View>
            <Text style={styles.puntoTexto}>{pt.texto}</Text>
            {pt.fichas && pt.fichas.length > 0 && (
              <View style={styles.fichasFila}>
                {pt.fichas.map((f, i) => (
                  <View
                    key={`${pt.titulo}-${i}`}
                    style={[
                      styles.ficha,
                      { backgroundColor: `${pt.color}18`, borderColor: `${pt.color}48` },
                    ]}>
                    <Text style={[styles.fichaTexto, { color: pt.color }]}>{f}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </View>

      {/* Dato clave PAES */}
      {lectura.ojoPaes && (
        <View style={styles.ojoPaes}>
          <View style={styles.ojoIcono}>
            <Ionicons name="bulb" size={18} color="#fbbf24" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.ojoTitulo}>Ojo para la PAES</Text>
            <Text style={styles.ojoTexto}>{lectura.ojoPaes}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 14 },
  hero: {
    padding: 18,
    borderRadius: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.32)',
  },
  heroFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  etiqueta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#7c3aed',
  },
  etiquetaTexto: { color: '#ffffff', fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
  tiempo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tiempoTexto: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  titulo: { color: '#ffffff', fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  notacionCaja: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(15,23,42,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.35)',
  },
  notacionTexto: {
    color: '#e0e7ff',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.4,
    fontVariant: ['tabular-nums'],
  },
  resumen: { color: colors.textSecondary, fontSize: 14.5, lineHeight: 21 },
  lista: { gap: 10 },
  card: {
    padding: 14,
    borderRadius: 16,
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
  },
  cardCabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconoCaja: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  puntoTitulo: { color: colors.text, fontSize: 15.5, fontWeight: '800' },
  puntoTexto: { color: colors.textSecondary, fontSize: 13.5, lineHeight: 19 },
  fichasFila: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  ficha: {
    minWidth: 34,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  fichaTexto: { fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  ojoPaes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(251,191,36,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.38)',
  },
  ojoIcono: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(251,191,36,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ojoTitulo: { color: '#fde68a', fontSize: 12.5, fontWeight: '800', letterSpacing: 0.3 },
  ojoTexto: { color: colors.text, fontSize: 13.5, lineHeight: 19 },
});
