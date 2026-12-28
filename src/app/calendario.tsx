import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';

import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { CalendarioEstudio } from '@/components/calendario-estudio';
import { CabeceraCuenta } from '@/components/cuenta/campos';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';

const colors = Colors.dark;

/** Calendario de estudio completo: se abre desde «Mi semana» en el perfil. */
export default function CalendarioScreen() {
  const { usuario, cargando } = useSesion();
  if (!cargando && !usuario) return <RequiereCuenta mensaje="Para ver tu calendario de estudio debes iniciar sesión. Así guardamos los días que estudias." />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CabeceraCuenta titulo="Mi calendario" />
      <ScrollView contentContainerStyle={[styles.scroll, ContenidoCentrado]} showsVerticalScrollIndicator={false}>
        <CalendarioEstudio />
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
