import Ionicons from '@expo/vector-icons/Ionicons';

import { apiFetch } from '@/lib/api';
import type { PreguntaBanco } from '@/lib/banco';

/**
 * Insignias de la ruta: al completar un eje se desbloquea la «Mini-PAES del eje» (15 preguntas que
 * arma el servidor, con reloj de 32 min). El servidor corrige, guarda cada intento con su puntaje
 * estimado y la mejor insignia (bronce ≥ 50 %, plata ≥ 70 %, oro ≥ 85 %).
 */

export type ClaveEje = 'numeros' | 'algebra' | 'geometria' | 'probabilidad';
export type Metal = 'bronce' | 'plata' | 'oro';

export type InsigniaEje = {
  eje: ClaveEje;
  /** Mismo nombre que el eje del banco y de la ruta («Geometría»). */
  nombre: string;
  /** Todas las lecciones del eje (sin las bonus) están completas: la prueba está desbloqueada. */
  completo: boolean;
  metal: Metal | null;
  porcentaje: number | null;
  intentos: number;
  obtenida_el: string | null;
  /** Mini-PAES: mejor y último puntaje estimado, cuántas rindió y los últimos 8 puntajes (del más antiguo al último). */
  mejor_puntaje?: number | null;
  ultimo_puntaje?: number | null;
  ensayos?: number;
  historial?: number[];
};

export type ResultadoPrueba = {
  correctas: number;
  total: number;
  porcentaje: number;
  /** Metal de este intento (null si no llegó al 50 %). */
  metal: Metal | null;
  /** Este intento mejoró la insignia guardada. */
  mejora: boolean;
  mejor: { metal: Metal; porcentaje: number } | null;
  detalle: { question_id: number; option_id: number; correcta: boolean; correct_option_id: number | null }[];
};

export const PREGUNTAS_PRUEBA = 12;
export const MINIMO_METAL: Record<Metal, number> = { bronce: 50, plata: 70, oro: 85 };

/** Nombre de cada insignia (sin género: lo ganan todos). */
export const TITULO_INSIGNIA: Record<ClaveEje, string> = {
  numeros: 'Mente numérica',
  algebra: 'Lógica algebraica',
  geometria: 'Arquitectura geométrica',
  probabilidad: 'Intuición del azar',
};

export const ICONO_INSIGNIA: Record<ClaveEje, keyof typeof Ionicons.glyphMap> = {
  numeros: 'calculator',
  algebra: 'git-network',
  geometria: 'triangle',
  probabilidad: 'stats-chart',
};

/** Colores del metal: [claro, oscuro, borde]. */
export const COLORES_METAL: Record<Metal, [string, string, string]> = {
  bronce: ['#f3c29b', '#b8693a', '#ecb591'],
  plata: ['#f1f5f9', '#94a3b8', '#cee4ff'],
  oro: ['#fde68a', '#f59e0b', '#ffda86'],
};

export const NOMBRE_METAL: Record<Metal, string> = { bronce: 'Bronce', plata: 'Plata', oro: 'Oro' };

export async function cargarInsignias(): Promise<InsigniaEje[]> {
  const r = await apiFetch<{ data: InsigniaEje[] }>('/ruta/insignias');
  return r.data;
}

/* ───────────── Mini-PAES del eje (reemplaza a la prueba de 12 preguntas) ───────────── */

export const PREGUNTAS_ENSAYO = 15;
export const MINUTOS_ENSAYO = 32;
export const MEZCLA_ENSAYO = { facil: 5, medio: 6, dificil: 4 } as const;

/** Puntaje estimado desde el que se gana cada metal (100 + % × 900 con el % mínimo del metal). */
export const PUNTAJE_METAL: Record<Metal, number> = { bronce: 550, plata: 730, oro: 865 };

export type EnsayoIniciado = { ensayo_id: number; minutos: number; preguntas: PreguntaBanco[] };

export type LeccionEnsayo = {
  teoria_id: number | null;
  titulo: string;
  correctas: number;
  total: number;
  estado: 'verde' | 'amarillo' | 'rojo';
};

export type DetalleEnsayo = {
  question_id: number;
  option_id: number | null;
  correcta: boolean;
  en_blanco: boolean;
  correct_option_id: number | null;
  teoria_id: number | null;
  pista_html: string | null;
  solucion_html: string | null;
};

export type ResultadoEnsayo = {
  ensayo_id: number;
  correctas: number;
  omitidas: number;
  total: number;
  porcentaje: number;
  /** Puntaje PAES estimado (100 + % × 900, no oficial) y su rango de ±1 error estándar. */
  puntaje: number;
  rango: [number, number];
  /** Puntaje del ensayo anterior de este eje (null si es el primero). */
  anterior: number | null;
  /** Es el mejor puntaje del eje hasta ahora. */
  record: boolean;
  segundos: number;
  metal: Metal | null;
  mejora: boolean;
  mejor: { metal: Metal; porcentaje: number } | null;
  lecciones: LeccionEnsayo[];
  detalle: DetalleEnsayo[];
};

export function empezarEnsayo(eje: ClaveEje): Promise<EnsayoIniciado> {
  return apiFetch<EnsayoIniciado>(`/ruta/insignias/${eje}/ensayo`, { method: 'POST' });
}

export function entregarEnsayo(
  ensayoId: number,
  respuestas: { question_id: number; option_id: number | null }[],
): Promise<ResultadoEnsayo> {
  return apiFetch<ResultadoEnsayo>(`/ruta/ensayos/${ensayoId}/entregar`, { method: 'POST', body: { respuestas } });
}

/** Metal que da un puntaje (el mismo corte que usa el servidor con el porcentaje). */
export function metalDePuntaje(puntaje: number): Metal | null {
  return puntaje >= PUNTAJE_METAL.oro ? 'oro' : puntaje >= PUNTAJE_METAL.plata ? 'plata' : puntaje >= PUNTAJE_METAL.bronce ? 'bronce' : null;
}

export function enviarPrueba(eje: ClaveEje, respuestas: { question_id: number; option_id: number }[]): Promise<ResultadoPrueba> {
  return apiFetch<ResultadoPrueba>(`/ruta/insignias/${eje}/prueba`, { method: 'POST', body: { respuestas } });
}
