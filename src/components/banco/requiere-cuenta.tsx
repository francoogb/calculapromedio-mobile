import { router } from 'expo-router';

import { RequiereSesion } from '@/components/resolver/requiere-sesion';

/** Invitados: misma pantalla de «Inicia sesión» que Resolver con foto, con el mensaje del banco. */
export function RequiereCuenta({ mensaje = "Para acceder al banco de ejercicios debes haber iniciado sesión previamente. Así guardamos tus respuestas y tu progreso." }: { mensaje?: string }) {
  return (
    <RequiereSesion
      mensaje={mensaje}
      onIniciarSesion={() => router.push('/login')}
      onVolver={() => router.back()}
    />
  );
}
