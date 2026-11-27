import { apiFetch } from '@/lib/api';

export type MensajeTutor = { role: 'user' | 'assistant'; content: string };

export type RespuestaTutor = {
  explanation: string;
  /** Consultas que le quedan hoy al usuario. */
  remaining: number | null;
  /** Id del registro de esta respuesta; sirve para valorarla o reportarla. */
  log_id: number | null;
};

/**
 * Pregunta al Tutor IA sobre una pregunta del banco. Sin mensajes devuelve la explicación
 * inicial (o una guía con pistas si la pregunta aún no se ha respondido); con mensajes,
 * responde la última duda del historial. El servidor aplica el cupo diario (429).
 */
export function preguntarTutor(entrada: {
  preguntaId: number;
  respuestaUsuario: string | null;
  mensajes: MensajeTutor[];
}): Promise<RespuestaTutor> {
  return apiFetch<RespuestaTutor>('/tutor/explicar', {
    method: 'POST',
    body: {
      question_id: entrada.preguntaId,
      ...(entrada.respuestaUsuario ? { user_answer: entrada.respuestaUsuario } : {}),
      ...(entrada.mensajes.length ? { messages: entrada.mensajes } : {}),
    },
  });
}

/** Valora una respuesta del tutor. `util: false` también sirve para reportarla. */
export function valorarRespuestaTutor(logId: number, util: boolean): Promise<{ success: boolean }> {
  return apiFetch<{ success: boolean }>('/tutor/feedback', {
    method: 'POST',
    body: { log_id: logId, helpful: util },
  });
}
