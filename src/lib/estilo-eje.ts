import { tonoDesde, type Tono } from '@/components/tarjeta-lista';
import { COLOR_EJE_DEFECTO } from '@/lib/banco';

/**
 * Color y símbolo de cada eje en las tarjetas grandes (Tutor, Mis errores). Calza por el inicio del
 * nombre porque el temario dice «Álgebra y funciones» y el banco, «Álgebra».
 */
const ESTILO_EJE: { patron: RegExp; glifo: string; tono: Tono }[] = [
  { patron: /^números/i, glifo: '123', tono: { claro: '#93c5fd', base: '#2563eb' } },
  { patron: /^álgebra/i, glifo: 'x+y', tono: { claro: '#f0abfc', base: '#c026d3' } },
  { patron: /^geometría/i, glifo: '△', tono: { claro: '#5eead4', base: '#0d9488' } },
  { patron: /^probabilidad/i, glifo: '1/6', tono: { claro: '#fdba74', base: '#ea580c' } },
];

export function estiloEje(nombre: string): { glifo: string | null; tono: Tono } {
  return ESTILO_EJE.find((e) => e.patron.test(nombre)) ?? { glifo: null, tono: tonoDesde(COLOR_EJE_DEFECTO) };
}
