import { router, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import { PaisajeZona } from '@/components/ruta/paisaje-zona';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CabeceraPantalla } from '@/components/banco/cabecera-pantalla';
import { RequiereSesion } from '@/components/resolver/requiere-sesion';
import { PodioRuta } from '@/components/ruta/podio-ruta';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { cargarPodioRuta, type PuestoRuta } from '@/lib/teoria';

const EJEMPLO: PuestoRuta[] = __DEV__ ? [
  'Antonia', 'Benjamín', 'Sofía', 'Tomás', 'Martina', 'Vicente', 'Isidora', 'Matías',
  'Florencia', 'Joaquín', 'Josefa', 'Alonso', 'Catalina', 'Lucas', 'Emilia', 'Agustín',
  'Valentina', 'Diego', 'Amanda', 'Gabriel',
].map((nombre, i) => ({ nombre, puesto: i + 1, puntos: 24 - i, es_tu: i === 7 })) : [];

export default function PantallaPodio() {
  const { usuario, cargando } = useSesion();
  const [intento, setIntento] = useState(0);
  if (cargando) return <ActivityIndicator color="#c4b5fd" />;
  if (!usuario) return (
    <RequiereSesion mensaje="Inicia sesión para ver el podio de la ruta de aprendizaje."
      onIniciarSesion={() => router.push('/login')} onVolver={() => router.back()} />
  );
  return <Clasificacion key={`${usuario.id}-${intento}`} reintentar={() => setIntento(i => i + 1)} />;
}

function Clasificacion({ reintentar }: { reintentar: () => void }) {
  const insets = useSafeAreaInsets();
  const [filas, setFilas] = useState<PuestoRuta[] | null>(null);
  const [ejemplo, setEjemplo] = useState(false);
  const [error, setError] = useState(false);

  useFocusEffect(useCallback(() => {
    let activo = true;
    setError(false);
    cargarPodioRuta().then(({ podio }) => { if (activo) setFilas(podio); })
      .catch(() => { if (activo) setError(true); });
    return () => { activo = false; };
  }, []));

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />
      <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
        <LinearGradient colors={['#101329', '#29244b', '#101b32']} style={StyleSheet.absoluteFill} />
        <Svg width="100%" height="100%" viewBox="0 0 380 720" preserveAspectRatio="xMidYMax slice">
          {[[27,100],[87,145],[168,74],[284,124],[346,180],[64,343],[244,398],[320,331],[142,442]].map(([x,y]) =>
            <Circle key={x} cx={x} cy={y} r={1.6} fill="#d7d8ff" opacity={0.7} />)}
          <PaisajeZona ancho={380} y={388} zona={2} espejo />
          <PaisajeZona ancho={380} y={456} zona={0} espejo={false} />
          <Path d="M0 665Q80 624 175 665T380 642V720H0Z" fill="#111d31" />
        </Svg>
      </View>
      <CabeceraPantalla titulo="Podio de la ruta" icono="trophy-outline" color="#e7c675" />
      <ScrollView contentContainerStyle={[ContenidoCentrado, styles.contenido, { paddingBottom: insets.bottom + Spacing.four }]}>
        {__DEV__ && (
          <Pressable accessibilityRole="button" accessibilityState={{ selected: ejemplo }}
            onPress={() => setEjemplo(previo => !previo)} style={styles.vistaPrevia}>
            <Text style={styles.texto}>{ejemplo ? 'Vista de ejemplo · Volver al podio real' : 'Ver ejemplo con 20 estudiantes'}</Text>
          </Pressable>
        )}
        {ejemplo ? <PodioRuta filas={EJEMPLO} /> : error ? (
          <View style={styles.aviso}>
            <Text style={styles.texto}>No pudimos cargar el podio.</Text>
            <Pressable accessibilityRole="button" onPress={reintentar} style={styles.reintentar}>
              <Text style={styles.texto}>Reintentar</Text>
            </Pressable>
          </View>
        ) : filas ? <PodioRuta filas={filas} /> : <ActivityIndicator color="#c4b5fd" />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colors.dark.background },
  contenido: { padding: Spacing.three },
  vistaPrevia: { alignSelf: 'center', padding: 12, borderRadius: 12, backgroundColor: '#413568', marginBottom: 12 },
  aviso: { alignItems: 'center', gap: 12 },
  texto: { color: Colors.dark.text, fontSize: 15 },
  reintentar: { backgroundColor: '#413568', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
});
