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

export type RespuestaTutorLeccion = RespuestaTutor & { figuras?: { src: string; alt: string }[] };

/**
 * Pregunta al Tutor IA sobre una lección (biblioteca). La primera duda va en `pregunta`; para
 * seguir la conversación se manda el historial completo en `mensajes`. Mismo cupo diario.
 */
export function preguntarTutorLeccion(entrada: {
  leccionId: number;
  pregunta?: string;
  mensajes?: MensajeTutor[];
}): Promise<RespuestaTutorLeccion> {
  return apiFetch<RespuestaTutorLeccion>('/tutor/leccion', {
    method: 'POST',
    body: {
      leccion_id: entrada.leccionId,
      ...(entrada.pregunta ? { pregunta: entrada.pregunta } : {}),
      ...(entrada.mensajes?.length ? { messages: entrada.mensajes } : {}),
    },
  });
}

export type PartesTutor = {
  explicacion: string;
  ideaClave: string | null;
  ejemplo: string | null;
  consejo: string | null;
  chips: string[];
};

/**
 * Separa la respuesta del tutor de lecciones en sus etiquetas ([EXPLICACION], [IDEA_CLAVE],
 * [EJEMPLO], [CONSEJO_PAES], [CHIPS]). Lo que venga sin etiqueta cuenta como explicación.
 */
export function partesTutor(texto: string): PartesTutor {
  const partes: Record<string, string> = {};
  let actual = 'EXPLICACION';
  for (const trozo of texto.split(/\[(EXPLICACION|IDEA_CLAVE|EJEMPLO|CONSEJO_PAES|CHIPS)\]/)) {
    if (/^(EXPLICACION|IDEA_CLAVE|EJEMPLO|CONSEJO_PAES|CHIPS)$/.test(trozo)) {
      actual = trozo;
    } else if (trozo.trim()) {
      partes[actual] = ((partes[actual] ?? '') + '\n' + trozo.replace(/\*\*/g, '')).trim();
    }
  }
  return {
    explicacion: partes.EXPLICACION ?? '',
    ideaClave: partes.IDEA_CLAVE ?? null,
    ejemplo: partes.EJEMPLO ?? null,
    consejo: partes.CONSEJO_PAES ?? null,
    chips: (partes.CHIPS ?? '').split('|').map((c) => c.trim()).filter(Boolean).slice(0, 4),
  };
}

/** Valora una respuesta del tutor. `util: false` también sirve para reportarla. */
export function valorarRespuestaTutor(logId: number, util: boolean): Promise<{ success: boolean }> {
  return apiFetch<{ success: boolean }>('/tutor/feedback', {
    method: 'POST',
    body: { log_id: logId, helpful: util },
  });
}
