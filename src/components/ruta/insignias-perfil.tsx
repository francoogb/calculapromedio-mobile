import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { InsigniaEjeVista } from '@/components/ruta/insignia-eje';
import { Colors } from '@/constants/theme';
import { cargarInsignias, COLORES_METAL, NOMBRE_METAL, TITULO_INSIGNIA, type InsigniaEje } from '@/lib/insignias';

const colors = Colors.dark;

function useInsignias() {
  const [insignias, setInsignias] = useState<InsigniaEje[] | null>(null);
  const [error, setError] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      setError(false);
      cargarInsignias()
        .then((r) => activo && setInsignias(r))
        .catch(() => activo && setError(true));
      return () => {
        activo = false;
      };
    }, []),
  );
  return { insignias, error };
}

/**
 * «Insignias de la Ruta» en el perfil: una fila que se desliza hacia el lado, primero las ganadas.
 * «Ver todas» abre la pantalla /insignias con la cuadrícula completa.
 */
export function InsigniasPerfil() {
  const { insignias, error } = useInsignias();
  const ganadas = insignias?.filter((i) => i.metal).length ?? 0;
  // Ganadas primero, luego las que ya pueden rendir, al final las bloqueadas
  const orden = insignias ? [...insignias].sort((a, b) => peso(b) - peso(a)) : null;
  const abrir = () => router.push('/insignias' as Href);

  return (
    <View style={styles.panel}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo}>Insignias de la Ruta</Text>
        {insignias && (
          <Text style={styles.contador}>
            {ganadas} de {insignias.length}
          </Text>
        )}
      </View>
      {error ? (
        <Text style={styles.detalle}>No se pudieron cargar tus insignias.</Text>
      ) : !orden ? (
        <ActivityIndicator color="#b9adff" />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carrusel} contentContainerStyle={styles.fila}>
          {orden.map((i) => (
            <TarjetaInsignia key={i.eje} insignia={i} angosta />
          ))}
        </ScrollView>
      )}
      <Pressable onPress={abrir} hitSlop={8} accessibilityRole="button" style={({ pressed }) => [styles.verMas, pressed && { opacity: 0.7 }]}>
        <Text style={styles.verMasTexto}>Ver todas</Text>
        <Ionicons name="chevron-forward" size={15} color="#c4b5fd" />
      </Pressable>
    </View>
  );
}

/** Todas las insignias en cuadrícula de dos columnas, para la pantalla /insignias. */
export function InsigniasRuta() {
  const { insignias, error } = useInsignias();
  const ganadas = insignias?.filter((i) => i.metal).length ?? 0;
  return (
    <View style={styles.panel}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo}>Insignias de la Ruta</Text>
        {insignias && (
          <Text style={styles.contador}>
            {ganadas} de {insignias.length}
          </Text>
        )}
      </View>
      <Text style={styles.detalle}>Completa un eje de la ruta y rinde su Mini-PAES para ganar bronce, plata u oro.</Text>
      {error ? (
        <Text style={styles.detalle}>No se pudieron cargar tus insignias.</Text>
      ) : !insignias ? (
        <ActivityIndicator color="#b9adff" />
      ) : (
        <View style={styles.grilla}>
          {insignias.map((i) => (
            <TarjetaInsignia key={i.eje} insignia={i} />
          ))}
        </View>
      )}
    </View>
  );
}

function peso(i: InsigniaEje) {
  return i.metal ? 2 : i.completo ? 1 : 0;
}

/**
 * Una insignia con su metal y la fecha; las pendientes en gris, con qué falta (completar el eje o
 * rendir la Mini-PAES). Si el eje está completo, abre la Mini-PAES.
 */
function TarjetaInsignia({ insignia: i, angosta }: { insignia: InsigniaEje; angosta?: boolean }) {
  const fecha = i.obtenida_el ? i.obtenida_el.slice(0, 10).split('-').reverse().join('-') : null;
  const estado = i.metal
    ? `${NOMBRE_METAL[i.metal]} · ${i.mejor_puntaje ? `${i.mejor_puntaje} pts` : `${i.porcentaje} %`}`
    : i.completo
      ? 'Mini-PAES disponible'
      : 'Completa el eje';
  return (
    <Pressable
      disabled={!i.completo}
      onPress={() => router.push({ pathname: '/ruta/prueba-eje', params: { eje: i.eje, nombre: i.nombre } } as unknown as Href)}
      accessibilityRole="button"
      accessibilityLabel={`${TITULO_INSIGNIA[i.eje]}, ${i.nombre}: ${estado}`}
      style={({ pressed }) => [
        styles.celda,
        angosta ? styles.celdaAngosta : styles.celdaGrilla,
        i.metal && { borderColor: `${COLORES_METAL[i.metal][2]}88` },
        !i.metal && i.completo && { borderColor: 'rgba(251,191,36,0.5)' },
        pressed && { opacity: 0.85 },
      ]}>
      <InsigniaEjeVista eje={i.eje} metal={i.metal} tamano={angosta ? 48 : 54} />
      <Text style={[styles.nombre, !i.metal && { color: colors.textMuted }]} numberOfLines={2}>
        {TITULO_INSIGNIA[i.eje]}
      </Text>
      <Text style={styles.eje}>{i.nombre}</Text>
      <Text
        style={[styles.estado, i.metal ? { color: COLORES_METAL[i.metal][2] } : i.completo ? { color: '#fcd34d' } : null]}
        numberOfLines={1}>
        {estado}
      </Text>
      {fecha && <Text style={styles.fecha}>{fecha}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 12, padding: 16, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  contador: { color: '#c4b5fd', fontSize: 13, fontWeight: '800' },
  detalle: { color: colors.textMuted, fontSize: 13.5, lineHeight: 19 },
  // El carrusel llega hasta los bordes del panel para que se note que sigue
  carrusel: { marginHorizontal: -16 },
  fila: { gap: 10, paddingHorizontal: 16 },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  celda: {
    alignItems: 'center',
    gap: 3,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#0f1629',
  },
  celdaGrilla: { width: '47.5%', flexGrow: 1 },
  celdaAngosta: { width: 132 },
  nombre: { color: '#ffffff', fontSize: 13.5, fontWeight: '900', textAlign: 'center' },
  eje: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
  estado: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  fecha: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  verMas: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 2 },
  verMasTexto: { color: '#c4b5fd', fontSize: 13, fontWeight: '800' },
});
