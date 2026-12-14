import Ionicons from '@expo/vector-icons/Ionicons';

import { apiFetch } from '@/lib/api';

/**
 * Insignias de la ruta: al completar un eje se desbloquea la «Prueba del eje» (12 preguntas del
 * banco). El servidor corrige y guarda la mejor insignia (bronce ≥ 50 %, plata ≥ 70 %, oro ≥ 85 %).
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

export function enviarPrueba(eje: ClaveEje, respuestas: { question_id: number; option_id: number }[]): Promise<ResultadoPrueba> {
  return apiFetch<ResultadoPrueba>(`/ruta/insignias/${eje}/prueba`, { method: 'POST', body: { respuestas } });
}
