import { Stack } from 'expo-router';

import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { useSesion } from '@/context/sesion';

export default function BibliotecaLayout() {
  const { usuario, cargando } = useSesion();
  if (cargando) return null;
  if (!usuario) return <RequiereCuenta mensaje="Inicia sesión para consultar la biblioteca de teoría PAES." />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
