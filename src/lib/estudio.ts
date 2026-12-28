import { apiFetch } from '@/lib/api';
import type { PlanEstudio } from '@/lib/storage';

/** Lo que hizo el estudiante un día. */
export type DiaEstudio = {
  fecha: string;
  /** Preguntas de práctica (banco, ensayos, Tutor); el desafío va aparte. */
  preguntas: number;
  /** Actividades de la ruta e interactivos. */
  actividades: number;
  tarjetas: number;
  lecciones: number;
  desafio: boolean;
};

export type CalendarioEstudio = {
  mes: string;
  hoy: string;
  /** Primer mes con datos (Y-m): hasta ahí se puede retroceder. */
  desde: string;
  racha: number;
  mejor_racha: number;
  dias_totales: number;
  dias: DiaEstudio[];
};

export function cargarCalendario(mes: string): Promise<CalendarioEstudio> {
  return apiFetch<CalendarioEstudio>(`/estudio/calendario?mes=${mes}`);
}

/** Avisa al servidor que se terminó un paso práctico de la ruta. Si falla, no interrumpe nada. */
export function anotarActividad(): void {
  apiFetch('/estudio/actividad', { method: 'POST' }).catch(() => {});
}

/**
 * Las tres tareas del día: desafío, ruta (actividades o lecciones) y práctica (banco o tarjetas).
 * Cuántas pide la meta depende de los minutos que eligió en la encuesta.
 */
export function tareasDelDia(d: DiaEstudio): { desafio: boolean; ruta: boolean; practica: boolean; hechas: number } {
  const ruta = d.actividades + d.lecciones > 0;
  const practica = d.preguntas + d.tarjetas > 0;
  return { desafio: d.desafio, ruta, practica, hechas: Number(d.desafio) + Number(ruta) + Number(practica) };
}

/** Tareas al día que pide el plan: 10 min = 1, 20 min = 2, 30 o más = 3. Sin plan, basta una. */
export function tareasMeta(plan: PlanEstudio | null): number {
  const minutos = plan?.minutos ?? 0;
  if (minutos >= 30) return 3;
  if (minutos >= 20) return 2;
  return 1;
}
