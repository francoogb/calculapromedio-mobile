import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_FAVORITOS = 'favoritos:v1';
const KEY_HISTORIAL = 'historial:v1';
const MAX_HISTORIAL = 30;

export type EntradaHistorial = {
  id: string;
  calculadoraId: string;
  /** Valor principal mostrado (ej. "5.65") */
  resultado: string;
  /** Resumen corto de los datos (ej. "3 evaluaciones · 100%") */
  resumen: string;
  /** ISO 8601 */
  fecha: string;
  /**
   * Datos que escribió el usuario (JSON), para volver a abrir el cálculo con los campos llenos.
   * Su forma la define cada calculadora; las entradas antiguas no lo traen.
   */
  datos?: unknown;
};

async function leerJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function escribirJSON(key: string, valor: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento disponible: la app sigue funcionando sin persistir
  }
}

// ── Favoritos ────────────────────────────────────────────────

export function getFavoritos(): Promise<string[]> {
  return leerJSON<string[]>(KEY_FAVORITOS, []);
}

/** Alterna el favorito y devuelve el nuevo estado (true = quedó marcado). */
export async function toggleFavorito(calculadoraId: string): Promise<boolean> {
  const actuales = await getFavoritos();
  const marcado = actuales.includes(calculadoraId);
  const nuevos = marcado
    ? actuales.filter((id) => id !== calculadoraId)
    : [...actuales, calculadoraId];
  await escribirJSON(KEY_FAVORITOS, nuevos);
  return !marcado;
}

// ── Historial ────────────────────────────────────────────────

export function getHistorial(): Promise<EntradaHistorial[]> {
  return leerJSON<EntradaHistorial[]>(KEY_HISTORIAL, []);
}

/** Una entrada del historial por su id, o null si ya no existe. */
export async function getEntradaHistorial(id: string): Promise<EntradaHistorial | null> {
  const actuales = await getHistorial();
  return actuales.find((e) => e.id === id) ?? null;
}

export async function guardarEnHistorial(
  entrada: Omit<EntradaHistorial, 'id' | 'fecha'>
): Promise<void> {
  const actuales = await getHistorial();
  const nueva: EntradaHistorial = {
    ...entrada,
    id: Math.random().toString(36).slice(2, 10),
    fecha: new Date().toISOString(),
  };
  await escribirJSON(KEY_HISTORIAL, [nueva, ...actuales].slice(0, MAX_HISTORIAL));
}

export async function borrarDelHistorial(id: string): Promise<void> {
  const actuales = await getHistorial();
  await escribirJSON(
    KEY_HISTORIAL,
    actuales.filter((e) => e.id !== id)
  );
}

// ── Onboarding ───────────────────────────────────────────────

const KEY_ONBOARDING = 'onboarding:v1';

export function getOnboardingVisto(): Promise<boolean> {
  return leerJSON<boolean>(KEY_ONBOARDING, false);
}

export async function marcarOnboardingVisto(): Promise<void> {
  await escribirJSON(KEY_ONBOARDING, true);
}

// ── Plan de estudio (encuesta del onboarding) ────────────────

const KEY_PLAN = 'onboarding:plan:v1';

export type ObjetivoApp = 'paes' | 'calculadoras' | 'ambas';

export type PlanEstudio = {
  objetivo: ObjetivoApp;
  /** Prueba que rinde: solo si el objetivo incluye la PAES. */
  nivel?: 'M1' | 'M2';
  /** Puntaje meta (500, 600, 700, 800); null si aún no sabe. */
  meta?: number | null;
  /** Minutos de estudio al día. */
  minutos?: number;
};

export function getPlanEstudio(): Promise<PlanEstudio | null> {
  return leerJSON<PlanEstudio | null>(KEY_PLAN, null);
}

export function setPlanEstudio(plan: PlanEstudio): Promise<void> {
  return escribirJSON(KEY_PLAN, plan);
}

// ── Lecturas guardadas en la biblioteca ──────────────────────

const KEY_LECTURAS_GUARDADAS = 'biblioteca_guardadas:v1';

export function getLecturasGuardadas(): Promise<string[]> {
  return leerJSON<string[]>(KEY_LECTURAS_GUARDADAS, []);
}

/** Alterna el marcador de una lectura (por slug) y devuelve la lista nueva. */
export async function toggleLecturaGuardada(slug: string): Promise<string[]> {
  const actuales = await getLecturasGuardadas();
  const nuevas = actuales.includes(slug) ? actuales.filter((s) => s !== slug) : [...actuales, slug];
  await escribirJSON(KEY_LECTURAS_GUARDADAS, nuevas);
  return nuevas;
}

// ── Avance intermedio de lecciones en la ruta ────────────────

const KEY_AVANCE_RUTA = 'avance_ruta:v1';

export async function getAvanceLeccion(leccionId: number): Promise<number> {
  const mapa = await leerJSON<Record<string, number>>(KEY_AVANCE_RUTA, {});
  const valor = mapa[String(leccionId)];
  return typeof valor === 'number' && valor >= 0 ? valor : 0;
}

export async function guardarAvanceLeccion(leccionId: number, indice: number): Promise<void> {
  const mapa = await leerJSON<Record<string, number>>(KEY_AVANCE_RUTA, {});
  mapa[String(leccionId)] = indice;
  await escribirJSON(KEY_AVANCE_RUTA, mapa);
}

export async function limpiarAvanceLeccion(leccionId: number): Promise<void> {
  const mapa = await leerJSON<Record<string, number>>(KEY_AVANCE_RUTA, {});
  if (String(leccionId) in mapa) {
    delete mapa[String(leccionId)];
    await escribirJSON(KEY_AVANCE_RUTA, mapa);
  }
}

// ── Nivel PAES de la ruta ────────────────────────────────────

const KEY_NIVEL_RUTA = 'ruta:nivel:v1';

/** Último nivel elegido en la ruta de aprendizaje (null si nunca eligió). */
export async function getNivelRuta(): Promise<'M1' | 'M2' | null> {
  const v = await leerJSON<string | null>(KEY_NIVEL_RUTA, null);
  return v === 'M1' || v === 'M2' ? v : null;
}

export function setNivelRuta(nivel: 'M1' | 'M2'): Promise<void> {
  return escribirJSON(KEY_NIVEL_RUTA, nivel);
}

// ── Pestaña del inicio ───────────────────────────────────────

const KEY_MODO_HOME = 'home:modo:v1';

/** Última pestaña elegida en el inicio (null si nunca eligió). */
export async function getModoHome(): Promise<'calculadoras' | 'paes' | null> {
  const v = await leerJSON<string | null>(KEY_MODO_HOME, null);
  return v === 'calculadoras' || v === 'paes' ? v : null;
}

export function setModoHome(modo: 'calculadoras' | 'paes'): Promise<void> {
  return escribirJSON(KEY_MODO_HOME, modo);
}
