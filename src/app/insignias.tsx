import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';

import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { CabeceraCuenta } from '@/components/cuenta/campos';
import { InsigniasRuta } from '@/components/ruta/insignias-perfil';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';

const colors = Colors.dark;

/** Todas las insignias de la ruta: se abre desde «Ver todas» en el perfil. */
export default function InsigniasScreen() {
  const { usuario, cargando } = useSesion();
  if (!cargando && !usuario) return <RequiereCuenta mensaje="Para ver tus insignias debes iniciar sesión. Así guardamos lo que ganas en la ruta." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CabeceraCuenta titulo="Mis insignias" />
      <ScrollView contentContainerStyle={[styles.scroll, ContenidoCentrado]} showsVerticalScrollIndicator={false}>
        <InsigniasRuta />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
  },
});
