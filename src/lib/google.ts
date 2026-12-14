/**
 * Inicio de sesión con Google (Etapa 3, docs/mobile/MOBILE-LOGIN.md).
 *
 * El `webClientId` es el cliente OAuth «Aplicación web» de Google Cloud: con él Google emite un
 * id_token cuyo `aud` coincide con GOOGLE_MOBILE_CLIENT_IDS del backend. Es un ID público.
 * Los clientes Android (EAS y Play) se validan solos por paquete + SHA-1, no se usan en el código.
 */
const WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ??
  '766222461742-i9rftiibjrq19ukq7a59amdlg2guom1l.apps.googleusercontent.com';

/** El usuario cerró el selector de cuentas sin elegir una: no es un error que mostrar. */
export class GoogleCancelado extends Error {}

let configurado = false;

/**
 * Abre el selector de cuentas de Google y devuelve el id_token para enviarlo a `/auth/google`.
 * La librería es nativa y se importa al usarla: en Expo Go no existe y se avisa con un mensaje claro.
 */
export async function obtenerIdTokenDeGoogle(): Promise<string> {
  let modulo: typeof import('@react-native-google-signin/google-signin');
  try {
    modulo = await import('@react-native-google-signin/google-signin');
  } catch {
    throw new Error('Google no está disponible en esta versión de la app.');
  }
  const { GoogleSignin, isCancelledResponse, isErrorWithCode, statusCodes } = modulo;

  if (!configurado) {
    GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
    configurado = true;
  }

  let respuesta;
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Cerrar la sesión previa de Google para que siempre se ofrezca elegir la cuenta
    await GoogleSignin.signOut().catch(() => {});
    respuesta = await GoogleSignin.signIn();
  } catch (e) {
    const codigo = isErrorWithCode(e) ? e.code : 'desconocido';
    // Detalle completo en la consola de Metro para diagnosticar (paquete/SHA-1/clientId)
    if (__DEV__) {
      console.warn('[Google] signIn falló', { codigo, mensaje: (e as Error)?.message, webClientId: WEB_CLIENT_ID });
    }
    if (codigo === statusCodes.SIGN_IN_CANCELLED) throw new GoogleCancelado();
    if (codigo === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error('Necesitas Google Play Services actualizado para entrar con Google.');
    }
    if (codigo === statusCodes.IN_PROGRESS) throw new GoogleCancelado();
    throw new Error(
      `No pudimos iniciar sesión con Google (código ${codigo}). ${(e as Error)?.message ?? ''}`.trim()
    );
  }
  if (isCancelledResponse(respuesta)) throw new GoogleCancelado();

  const idToken = respuesta.data.idToken;
  if (!idToken) throw new Error('Google no entregó la credencial. Inténtalo de nuevo.');
  return idToken;
}
