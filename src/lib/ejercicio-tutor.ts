import { apiFetch } from '@/lib/api';
import type { Alternativa, Dificultad, Nivel } from '@/lib/banco';
import type { MensajeTutor, RespuestaTutor as RespuestaChat } from '@/lib/tutor';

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
  /** Ejercicios que la persona todavía puede crear hoy (tope diario y cupo del Tutor). */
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

/**
 * `soloGuardado`: entrega uno guardado sin crear (404 si el tema no tiene ninguno).
 * `nuevo`: el Tutor crea uno aunque queden guardados sin responder (gasta 1 consulta).
 * `excluir`: ejercicios ya vistos en la sesión, para que no vuelva a entregar el mismo.
 */
export function pedirEjercicio(
  temarioId: string,
  dificultad: Dificultad,
  { soloGuardado = false, nuevo = false, excluir = [] }: { soloGuardado?: boolean; nuevo?: boolean; excluir?: number[] } = {},
): Promise<EntregaEjercicio> {
  return apiFetch<EntregaEjercicio>('/tutor/ejercicio', {
    method: 'POST',
    body: {
      temario_id: temarioId,
      dificultad,
      ...(soloGuardado && { solo_guardado: true }),
      ...(nuevo && { nuevo: true }),
      // El servidor acepta hasta 100: se mandan los más recientes
      ...(excluir.length > 0 && { excluir: excluir.slice(-100) }),
    },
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

/** Chat del Tutor sobre un ejercicio ya respondido (gasta el cupo diario del Tutor). */
export function explicarEjercicio(id: number, mensajes: MensajeTutor[]): Promise<RespuestaChat> {
  return apiFetch<RespuestaChat>(`/tutor/ejercicio/${id}/explicar`, {
    method: 'POST',
    body: mensajes.length ? { messages: mensajes } : {},
  });
}
