import { apiFetch } from '@/lib/api';
import type { Alternativa, Dificultad, Nivel } from '@/lib/banco';

/**
 * «Crear ejercicio con el Tutor»: ejercicios generados por IA, verificados en el servidor y
 * compartidos entre todos (tope por conocimiento del temario). Backend en
 * pagina_con_laravel/docs/features/EJERCICIOS-TUTOR.md.
 */

export type ConocimientoTutor = {
  id: string;
  texto: string;
  disponibles: Record<Dificultad, number>;
};

export type EjeTutor = {
  eje: string;
  unidades: { id: string; nombre: string; conocimientos: ConocimientoTutor[] }[];
};

export type TemasTutor = {
  nivel: Nivel;
  tope: number;
  /** Consultas al Tutor que quedan hoy (crear un ejercicio nuevo gasta una). */
  restantes: number;
  ejes: EjeTutor[];
};

export type EjercicioTutor = {
  id: number;
  temario_id: string;
  tema: string | null;
  nivel: Nivel;
  dificultad: Dificultad;
  enunciado_html: string;
  alternativas: Alternativa[];
};

export type EntregaEjercicio = {
  ejercicio: EjercicioTutor;
  /** true si el Tutor lo acaba de crear (gastó una consulta). */
  nuevo: boolean;
  /** true si el tema está lleno y ya los respondiste todos: es un repaso. */
  repetido: boolean;
  respuesta_previa: { opcion_id: number; is_correct: boolean } | null;
  restantes: number;
};

export type RespuestaTutor = {
  is_correct: boolean;
  correct_option_id: number | null;
  /** Qué error suele llevar a la alternativa que marcaste (null si acertaste). */
  error_elegida: string | null;
  solucion_html: string;
  idea_clave: string | null;
};

export type MotivoReporte = 'respuesta_incorrecta' | 'enunciado_confuso' | 'fuera_de_tema' | 'otro';

export const MOTIVOS_REPORTE: { valor: MotivoReporte; etiqueta: string }[] = [
  { valor: 'respuesta_incorrecta', etiqueta: 'La respuesta correcta está mal' },
  { valor: 'enunciado_confuso', etiqueta: 'El enunciado es confuso' },
  { valor: 'fuera_de_tema', etiqueta: 'No es de este tema' },
  { valor: 'otro', etiqueta: 'Otro problema' },
];

export function cargarTemasTutor(nivel: Nivel): Promise<TemasTutor> {
  return apiFetch<TemasTutor>(`/tutor/ejercicios/temas?nivel=${nivel}`);
}

export function pedirEjercicio(temarioId: string, dificultad: Dificultad): Promise<EntregaEjercicio> {
  return apiFetch<EntregaEjercicio>('/tutor/ejercicio', {
    method: 'POST',
    body: { temario_id: temarioId, dificultad },
  });
}

export function responderEjercicio(id: number, opcionId: number): Promise<RespuestaTutor> {
  return apiFetch<RespuestaTutor>(`/tutor/ejercicio/${id}/respuesta`, {
    method: 'POST',
    body: { opcion_id: opcionId },
  });
}

export function reportarEjercicio(id: number, motivo: MotivoReporte, comentario?: string): Promise<{ ok: boolean; message: string }> {
  return apiFetch(`/tutor/ejercicio/${id}/reporte`, {
    method: 'POST',
    body: { motivo, comentario: comentario || null },
  });
}
