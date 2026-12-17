import { apiFetch } from '@/lib/api';
import type { Nivel } from '@/lib/banco';

/** Lección en la lista de la ruta (sin el contenido). */
export type LeccionResumen = {
  id: number;
  /** Mismo nombre que el eje del banco de ejercicios («Álgebra», «Números»…). */
  eje: string;
  titulo: string;
  descripcion: string | null;
  nivel: Nivel | 'bonus';
  etapa: 'Básico' | 'Medio' | 'Avanzado' | 'Bonus';
  orden: number;
  /** Minutos de lectura aproximados. */
  duracion: number | null;
  completada: boolean;
};

export type ItemLeccion = { titulo: string; contenido: string };

/** Pregunta rápida del modo paso a paso (sale de las flashcards de la lección). */
export type PreguntaLeccion = {
  id: number;
  enunciado: string;
  opciones: string[];
  /** Posición de la correcta dentro de `opciones` (ya mezcladas). */
  correcta: number;
  explicacion_html: string | null;
};

/** Símbolo de la hoja «Símbolos» de la lección. */
export type SimboloLeccion = {
  simbolo: string;
  nombre: string;
  /** Cómo se lee en voz alta («equis barra»). */
  se_lee: string | null;
  descripcion: string;
  ejemplo: string | null;
  ejemplo_detalle: string | null;
  tip: string | null;
};

export type Leccion = {
  id: number;
  eje: string;
  titulo: string;
  descripcion: string | null;
  nivel: Nivel | 'bonus';
  etapa: LeccionResumen['etapa'];
  duracion: number | null;
  pasos_actividad?: number;
  contenido_html: string;
  /** El contenido partido en pantallas cortas. */
  secciones: { titulo: string; html: string }[];
  preguntas: PreguntaLeccion[];
  formulas: ItemLeccion[];
  ejemplos: { titulo: string; contenido_html: string }[];
  tips: ItemLeccion[];
  /** Símbolos que usa la lección (vacío si aún no tiene lista). Opcional por si el servidor es anterior. */
  simbolos?: SimboloLeccion[];
  completada: boolean;
  /** Video de YouTube de la lección (el mismo de «Videos explicativos»), si tiene. */
  youtube_id?: string | null;
  anterior_id: number | null;
  siguiente_id: number | null;
};

/** Todas las lecciones publicadas con el progreso del usuario. */
export async function cargarLecciones(): Promise<LeccionResumen[]> {
  const r = await apiFetch<{ data: LeccionResumen[] }>('/teoria');
  return r.data;
}

export function cargarLeccion(id: number): Promise<Leccion> {
  return apiFetch<Leccion>(`/teoria/${id}`);
}

/** Marca la lección como leída (repetirlo no cambia nada). */
export function completarLeccion(id: number): Promise<{ completada: boolean }> {
  return apiFetch<{ completada: boolean }>(`/teoria/${id}/completar`, { method: 'POST' });
}

export type PuestoRuta = { puesto: number; nombre: string; puntos: number; es_tu: boolean };

export function cargarPodioRuta() {
  return apiFetch<{ podio: PuestoRuta[] }>('/teoria/podio');
}

export function guardarPasoOperatoria(paso: number, respuesta: number) {
  return apiFetch<{ guardado: boolean }>('/teoria/operatoria/avance', { method: 'POST', body: { paso, respuesta } });
}

export type MedallaRuta = { puesto: number; lecciones: number; obtenida_el: string };

export function cargarMedallasRuta() {
  return apiFetch<{ medallas: MedallaRuta[] }>('/teoria/medallas');
}

/** Video de una lección (pantalla «Videos explicativos»). */
export type VideoLeccion = {
  id: number;
  eje: string;
  titulo: string;
  descripcion: string | null;
  nivel: Nivel | 'bonus' | null;
  duracion: number | null;
  youtube_id: string;
  completada: boolean;
};

/** Los videos de las lecciones publicadas, en el orden de la ruta. */
export async function cargarVideos(): Promise<VideoLeccion[]> {
  const r = await apiFetch<{ data: VideoLeccion[] }>('/videos');
  return r.data;
}

/** Miniatura de YouTube de un video. */
export const miniatura = (youtubeId: string) => `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
