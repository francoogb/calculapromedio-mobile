import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { cargarMedallasRuta, type MedallaRuta } from '@/lib/teoria';

const METALES = [
  { nombre: 'Oro', color: '#ffda86' },
  { nombre: 'Plata', color: '#cee4ff' },
  { nombre: 'Bronce', color: '#ecb591' },
];

export function MedallasPerfil() {
  const [medallas, setMedallas] = useState<MedallaRuta[] | null>(null);
  const [error, setError] = useState(false);
  useFocusEffect(useCallback(() => {
    let activo = true;
    setError(false);
    cargarMedallasRuta().then(r => { if (activo) setMedallas(r.medallas); })
      .catch(() => { if (activo) setError(true); });
    return () => { activo = false; };
  }, []));

  return (
    <View style={styles.panel}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo}>Mis medallas</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/ruta/podio' as Href)} hitSlop={8}>
          <Text style={styles.enlace}>Ver podio ›</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.detalle}>No se pudieron cargar tus medallas.</Text>
        : !medallas ? <ActivityIndicator color="#b9adff" />
        : medallas.length === 0 ? <Text style={styles.detalle}>Gana tu primera medalla al entrar al podio de la ruta.</Text>
        : medallas.map(medalla => {
          const metal = METALES[medalla.puesto - 1];
          const [anio, mes, dia] = medalla.obtenida_el.slice(0, 10).split('-');
          return (
            <View key={medalla.puesto} style={styles.fila}>
              <View style={[styles.insignia, { borderColor: metal.color }]}>
                <Ionicons name="medal" color={metal.color} size={25} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.nombre, { color: metal.color }]}>{metal.nombre} · {medalla.puesto}° lugar</Text>
                <Text style={styles.detalle}>{dia}/{mes}/{anio} · {medalla.lecciones} {medalla.lecciones === 1 ? 'lección' : 'lecciones'}</Text>
              </View>
            </View>
          );
        })}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 12, padding: 16, borderRadius: 18, backgroundColor: '#1b2035', borderWidth: 1, borderColor: '#3a405e' },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  titulo: { flexShrink: 1, color: '#f3f1ff', fontWeight: '800', fontSize: 17 },
  enlace: { color: '#c5b8ff', fontSize: 14, fontWeight: '700' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  insignia: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 1, backgroundColor: '#2b2a40' },
  nombre: { fontWeight: '700', fontSize: 16 },
  detalle: { color: '#c3ccde', fontSize: 14, lineHeight: 20 },
});
