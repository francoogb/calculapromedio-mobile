import Ionicons from '@expo/vector-icons/Ionicons';

import { apiFetch } from '@/lib/api';

export type Dificultad = 'facil' | 'medio' | 'dificil';
export type Nivel = 'M1' | 'M2';

export type EjeBanco = {
  eje: string;
  total: number;
  dificultad: Record<Dificultad, number>;
  respondidas: number;
  correctas: number;
};

/** Preguntas falladas y pendientes de repasar, por eje. */
export type MetricasEje = { eje: string; respondidas: number; correctas: number; acierto: number };

export type ErroresBanco = {
  /** Preguntas falladas pendientes de repasar. */
  total: number;
  por_eje: { eje: string; total: number }[];
  metricas: {
    respondidas: number;
    correctas: number;
    acierto: number;
    por_eje: MetricasEje[];
    por_dificultad: (Omit<MetricasEje, 'eje'> & { dificultad: Dificultad })[];
    subtemas_debiles: { eje: string; subtema: string; respondidas: number; falladas: number }[];
  };
  /** Lo que el Tutor dice de cada eje, armado con tus datos en el servidor (sin IA). */
  diagnosticos?: DiagnosticoEje[];
};

export type DiagnosticoEje = {
  eje: string;
  respondidas: number;
  falladas: number;
  acierto: number;
  /** Falladas que todavía no acierta en el repaso. */
  pendientes: number;
  subtemas: { subtema: string; respondidas: number; falladas: number; leccion_id: number | null; leccion: string | null }[];
  dificultad_debil: { dificultad: Dificultad; respondidas: number; acierto: number } | null;
  leccion: { id: number; titulo: string } | null;
  texto: string;
};

export type Alternativa = { id: number; texto: string };

export type PreguntaBanco = {
  id: number;
  eje: string;
  subtema: string | null;
  dificultad: Dificultad | null;
  nivel: Nivel | null;
  enunciado_html: string;
  imagen_svg: string | null;
  imagen_url: string | null;
  alternativas: Alternativa[];
};

export type RespuestaBanco = {
  is_correct: boolean;
  correct_option_id: number | null;
  pista_html: string | null;
  solucion_html: string | null;
  video_url: string | null;
};

/** Color de acento de cada eje (ícono, anillo de progreso y borde de la tarjeta). */
export const COLOR_EJE: Record<string, string> = {
  Álgebra: '#a78bfa',
  Geometría: '#22d3ee',
  Números: '#fb923c',
  'Probabilidad y Estadística': '#34d399',
};

export const COLOR_EJE_DEFECTO = '#818cf8';

export const ICONO_EJE: Record<string, keyof typeof Ionicons.glyphMap> = {
  Álgebra: 'git-network-outline',
  Geometría: 'triangle-outline',
  Números: 'calculator-outline',
  'Probabilidad y Estadística': 'stats-chart-outline',
};

export type FiltrosBanco ={ nivel?: Nivel | null; dificultad?: Dificultad | null };

function query(params: Record<string, string | number | null | undefined>): string {
  const partes = Object.entries(params)
    .filter(([, valor]) => valor !== null && valor !== undefined && valor !== '')
    .map(([clave, valor]) => `${clave}=${encodeURIComponent(String(valor))}`);
  return partes.length ? `?${partes.join('&')}` : '';
}

/** Valor de `eje` para repasar errores de todos los ejes a la vez. */
export const EJE_TODOS = 'todos';

/** Cuántas preguntas tiene falladas el usuario, total y por eje. */
export function cargarErrores(): Promise<ErroresBanco> {
  return apiFetch<ErroresBanco>('/banco/errores');
}

/** El Tutor (IA) analiza los errores de un eje y explica el patrón. Gasta 1 consulta. */
export function pedirDiagnosticoIa(eje: string): Promise<{ texto: string; restantes: number }> {
  return apiFetch('/banco/errores/diagnostico', { method: 'POST', body: { eje } });
}

/** Ejes del banco con su cantidad por dificultad y el progreso del usuario. */
export async function cargarEjes(nivel?: Nivel | null): Promise<EjeBanco[]> {
  const r = await apiFetch<{ data: EjeBanco[] }>(`/banco/temas${query({ nivel })}`);
  return r.data;
}

/** Una tanda de preguntas (sin solución) de un eje. */
export async function cargarPractica(
  eje: string,
  filtros: FiltrosBanco,
  cantidad = 10,
  /** Ids ya mostrados en esta práctica: se piden "más" sin repetirlos. */
  excluir: number[] = [],
  /** Solo las preguntas que el usuario tiene falladas (`eje` 'todos' = de cualquier eje). */
  soloErrores = false
): Promise<PreguntaBanco[]> {
  if (soloErrores) {
    const r = await apiFetch<{ data: PreguntaBanco[] }>(
      `/banco/errores/practica${query({
        eje: eje === EJE_TODOS ? null : eje,
        cantidad,
        excluir: excluir.join(','),
      })}`
    );
    return r.data;
  }
  const r = await apiFetch<{ data: PreguntaBanco[] }>(
    `/banco/temas/${encodeURIComponent(eje)}/practica${query({
      nivel: filtros.nivel,
      dificultad: filtros.dificultad,
      cantidad,
      excluir: excluir.join(','),
    })}`
  );
  return r.data;
}

/** Corrige una respuesta, la guarda en el historial y devuelve la solución. */
export function responderPregunta(preguntaId: number, alternativaId: number): Promise<RespuestaBanco> {
  return apiFetch<RespuestaBanco>('/banco/respuesta', {
    method: 'POST',
    body: { question_id: preguntaId, option_id: alternativaId },
  });
}
