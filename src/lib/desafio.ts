import { apiFetch } from '@/lib/api';
import type { PreguntaBanco } from '@/lib/banco';

export type ResultadoDesafio = { correctas: number; total: number; porcentaje: number };

/** Revisión de una pregunta; solo llega cuando el desafío del día ya está completado. */
export type DetalleDesafio = {
  pregunta: PreguntaBanco;
  elegida_id: number | null;
  correct_option_id: number | null;
  is_correct: boolean;
  pista_html: string | null;
  solucion_html: string | null;
  video_url: string | null;
};

export type EstadoDesafio = {
  fecha: string;
  racha: number;
  mejor_racha: number;
  completado: boolean;
  resultado: ResultadoDesafio | null;
  detalle: DetalleDesafio[] | null;
  /** Vacío si ya lo completó. */
  preguntas: PreguntaBanco[];
};

/** Estado del desafío de hoy: racha y, si falta, las 10 preguntas del día. */
export function cargarDesafio(): Promise<EstadoDesafio> {
  return apiFetch<EstadoDesafio>('/desafio-diario');
}

/** Envía todas las respuestas juntas; el servidor corrige, guarda y devuelve la revisión. */
export function enviarDesafio(respuestas: { questionId: number; optionId: number }[]): Promise<EstadoDesafio> {
  return apiFetch<EstadoDesafio>('/desafio-diario', {
    method: 'POST',
    body: { respuestas: respuestas.map((r) => ({ question_id: r.questionId, option_id: r.optionId })) },
  });
}
