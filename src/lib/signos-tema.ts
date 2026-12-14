/** Signos que identifican una lección por su título (flashcards, biblioteca). */
export const SIGNOS_TEMA: [RegExp, string][] = [
  [/naturales/i, 'ℕ'], [/enteros/i, 'ℤ'], [/racionales/i, 'ℚ'], [/irracionales/i, 'π'],
  [/reales/i, 'ℝ'], [/operatoria/i, '( )'], [/porcentaje/i, '%'], [/potencia/i, 'x²'],
  [/raíces/i, '√x'], [/pitágoras/i, 'c²'], [/cuadrátic/i, 'x²'], [/notación/i, '10ⁿ'],
  [/fracciones/i, '½'], [/ángulos/i, '∠'], [/probabilidad/i, 'P(A)'],
  [/media aritmética/i, 'x̄'], [/inecuaci/i, '≤'], [/logaritmo/i, 'log'],
  [/financiera/i, '$'], [/ecuaciones/i, 'x ='],
];

/** Un color por tarjeta de tema (biblioteca, mazos): base para el ícono y claro para textos. */
export const PALETA_TEMAS = [
  { base: '#7c3aed', claro: '#c4b5fd' },
  { base: '#db2777', claro: '#f9a8d4' },
  { base: '#0d9488', claro: '#5eead4' },
  { base: '#ea580c', claro: '#fdba74' },
  { base: '#2563eb', claro: '#93c5fd' },
  { base: '#ca8a04', claro: '#fde047' },
  { base: '#16a34a', claro: '#86efac' },
  { base: '#c026d3', claro: '#f0abfc' },
];

/** Color de la tarjeta según su posición en la lista completa (se mantiene al filtrar). */
export const colorTema = (indice: number) => PALETA_TEMAS[indice % PALETA_TEMAS.length];

const EJE_CORTO: Record<string, string> = { 'Probabilidad y Estadística': 'Probabilidad' };
/** Nombre corto del eje para pastillas y filtros. */
export const ejeCorto = (eje: string) => EJE_CORTO[eje] ?? eje;

/** Signo del tema según su título, o null si ninguno calza. */
export function signoTema(titulo: string): string | null {
  return SIGNOS_TEMA.find(([tema]) => tema.test(titulo))?.[1] ?? null;
}
