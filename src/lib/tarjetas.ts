import { apiFetch } from '@/lib/api';

export type TipoTarjeta = 'concepto' | 'formula' | 'error' | 'ejemplo' | 'tip';

export type Mazo = {
  leccion_id: number;
  eje: string;
  titulo: string;
  total: number;
  nuevas: number;
  vencidas: number;
  dominadas: number;
  aprendiendo: number;
};

export type ResumenTarjetas = {
  vencidas: number;
  /** Tarjetas nuevas que todavía puede empezar hoy. */
  nuevas_hoy: number;
  dominadas: number;
  total: number;
  repasadas_hoy: number;
  favoritas: number;
};

export type Tarjeta = {
  id: number;
  leccion_id: number;
  leccion: string | null;
  eje: string | null;
  tipo: TipoTarjeta;
  anverso: string;
  reverso: string;
  pista: string | null;
  nueva: boolean;
  favorita: boolean;
  /** Días hasta el próximo repaso según el botón: otra vez, difícil, bien, fácil. */
  proximos: [number, number, number, number];
};

/** 1 = otra vez, 2 = difícil, 3 = bien, 4 = fácil. */
export type Calidad = 1 | 2 | 3 | 4;

export const TIPO_TARJETA: Record<TipoTarjeta, { etiqueta: string; color: string }> = {
  concepto: { etiqueta: 'Concepto', color: '#a78bfa' },
  formula: { etiqueta: 'Fórmula', color: '#22d3ee' },
  error: { etiqueta: 'Error frecuente', color: '#f87171' },
  ejemplo: { etiqueta: 'Ejemplo', color: '#34d399' },
  tip: { etiqueta: 'Truco', color: '#fbbf24' },
};

export function cargarMazos() {
  return apiFetch<{ resumen: ResumenTarjetas; mazos: Mazo[] }>('/tarjetas');
}

/** Sesión del día: vencidas primero y luego nuevas. Con `leccionId`, solo de ese mazo. */
export async function cargarSesion(leccionId?: number | null, soloFavoritas = false): Promise<Tarjeta[]> {
  const filtro = soloFavoritas ? '?favoritas=1' : leccionId ? `?leccion_id=${leccionId}` : '';
  const r = await apiFetch<{ tarjetas: Tarjeta[] }>(`/tarjetas/sesion${filtro}`);
  return r.tarjetas;
}

/** Marca o desmarca la estrella de una tarjeta. */
export function alternarFavorita(tarjetaId: number) {
  return apiFetch<{ favorita: boolean }>(`/tarjetas/${tarjetaId}/favorita`, { method: 'POST' });
}

export function registrarRepaso(tarjetaId: number, calidad: Calidad) {
  return apiFetch<{ intervalo: number; proximo_repaso: string; dominada: boolean }>('/tarjetas/repaso', {
    method: 'POST',
    body: { tarjeta_id: tarjetaId, calidad },
  });
}

/** «1 día», «6 días», «2 meses» para el botón de cada respuesta. */
export function etiquetaIntervalo(dias: number): string {
  if (dias <= 1) return '1 día';
  if (dias < 30) return `${dias} días`;
  const meses = Math.round(dias / 30);
  return meses === 1 ? '1 mes' : `${meses} meses`;
}
