import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Colors, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { GoogleCancelado, obtenerIdTokenDeGoogle } from '@/lib/google';
import { entrarAlInicio } from '@/lib/navegacion';

const colors = Colors.dark;

/** La «G» de Google en sus cuatro colores de marca. */
function LogoGoogle() {
  return (
    <Svg width={20} height={20} viewBox="0 0 48 48" accessible={false}>
      <Path
        fill="#EA4335"
        d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
      />
      <Path
        fill="#4285F4"
        d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
      />
      <Path
        fill="#FBBC05"
        d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"
      />
      <Path
        fill="#34A853"
        d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
      />
    </Svg>
  );
}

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
          <ActivityIndicator color="#4285F4" />
        ) : (
          <>
            <LogoGoogle />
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
    // Botón claro con la marca de Google: se lee bien sobre el fondo oscuro de la app
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dadce0',
  },
  botonTexto: {
    color: '#1f1f1f',
    fontSize: 16,
    fontWeight: '700',
  },
});
