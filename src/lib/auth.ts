import * as SecureStore from 'expo-secure-store';

const KEY_TOKEN = 'auth_token';

/**
 * Respaldo en memoria para donde no hay almacenamiento seguro (la vista previa web de Expo):
 * la sesión dura mientras la app esté abierta y el token nunca se escribe en el navegador.
 * En el celular el token vive en SecureStore y este valor solo lo replica.
 */
let tokenEnMemoria: string | null = null;

/** Guarda el token Sanctum en el almacenamiento seguro del dispositivo (nunca en AsyncStorage). */
export async function guardarToken(token: string): Promise<void> {
  tokenEnMemoria = token;
  try {
    await SecureStore.setItemAsync(KEY_TOKEN, token);
  } catch {
    // Sin almacenamiento seguro disponible: la sesión no persiste entre aperturas de la app
  }
}

export async function leerToken(): Promise<string | null> {
  if (tokenEnMemoria) return tokenEnMemoria;
  try {
    tokenEnMemoria = await SecureStore.getItemAsync(KEY_TOKEN);
    return tokenEnMemoria;
  } catch {
    return null;
  }
}

export async function borrarToken(): Promise<void> {
  tokenEnMemoria = null;
  try {
    await SecureStore.deleteItemAsync(KEY_TOKEN);
  } catch {
    // Ignorar: el token ya no está o no hay almacenamiento seguro
  }
}
