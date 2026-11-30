import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { GoogleCancelado, obtenerIdTokenDeGoogle } from '@/lib/google';
import { entrarAlInicio } from '@/lib/navegacion';

const colors = Colors.dark;

/**
 * «Continuar con Google» para login y registro: la misma cuenta sirve para ambos
 * (el backend vincula por correo o crea la cuenta). Los errores se muestran con `onError`.
 */
export function BotonGoogle({ onError }: { onError: (mensaje: string | null) => void }) {
  const { iniciarSesionConGoogle } = useSesion();
  const [cargando, setCargando] = useState(false);

  async function entrar() {
    if (cargando) return;
    onError(null);
    setCargando(true);
    try {
      const idToken = await obtenerIdTokenDeGoogle();
      await iniciarSesionConGoogle(idToken);
      entrarAlInicio();
    } catch (e) {
      if (e instanceof GoogleCancelado) return;
      if (e instanceof ApiError) {
        onError(e.message);
      } else if (e instanceof Error && e.message) {
        onError(e.message);
      } else {
        onError('No pudimos iniciar sesión con Google. Inténtalo de nuevo.');
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <View style={styles.contenedor}>
      <View style={styles.separador}>
        <View style={styles.linea} />
        <Text style={styles.separadorTexto}>o</Text>
        <View style={styles.linea} />
      </View>
      <Pressable
        onPress={entrar}
        disabled={cargando}
        accessibilityRole="button"
        accessibilityLabel="Continuar con Google"
        style={({ pressed }) => [styles.boton, { opacity: cargando ? 0.6 : pressed ? 0.85 : 1 }]}>
        {cargando ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <Ionicons name="logo-google" size={18} color="#ffffff" />
            <Text style={styles.botonTexto}>Continuar con Google</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: Spacing.three,
  },
  separador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  linea: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
    opacity: 0.6,
  },
  separadorTexto: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: colors.border,
  },
  botonTexto: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
