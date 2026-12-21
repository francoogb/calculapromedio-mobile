/** Signos que identifican una lección por su título (flashcards, biblioteca). */
export const SIGNOS_TEMA: [RegExp, string][] = [
  // Gana la primera que calza: lo específico va antes que lo general
  [/naturales/i, 'ℕ'], [/enteros/i, 'ℤ'], [/irracionales/i, 'π'], [/racionales/i, 'ℚ'],
  [/reales/i, 'ℝ'], [/operatoria/i, '( )'], [/sucesivos/i, '%%'], [/porcentaje/i, '%'],
  [/función potencia/i, 'xⁿ'], [/potencia/i, '2³'], [/raíces/i, '√x'], [/pitágoras/i, 'c²'],
  [/función cuadrática/i, '∪'], [/cuadrátic/i, 'ax²'], [/notación/i, '10ⁿ'],
  [/fracciones/i, '½'], [/congruencia/i, '≅'], [/razones trigonom/i, 'tan'], [/triángulos/i, '△'],
  [/ángulos/i, '∠'], [/media aritmética/i, 'x̄'], [/inecuaci/i, '≤'],
  [/función logarítmica/i, 'logₐ'], [/logaritmo/i, 'log'], [/financiera/i, '$'],
  [/expresiones/i, '3x'], [/sistemas/i, '{ }'], [/función lineal/i, 'f(x)'],
  [/exponencial/i, 'aˣ'], [/semejanza/i, '∼'], [/proporcional/i, 'a:b'], [/funciones trigonom/i, 'sin'],
  [/áreas/i, 'm²'], [/figuras geom/i, 'm²'], [/cuerpos/i, 'cm³'], [/homotecia/i, '×k'], [/volumen/i, 'cm³'],
  [/isométric/i, '↻'], [/circunferencia/i, '○'], [/rectas/i, 'y=mx'],
  [/condicional/i, 'A|B'], [/combinatoria/i, 'n!'], [/binomial/i, 'ⁿCₖ'], [/modelos/i, 'ⁿCₖ'],
  [/reglas de probabilidad/i, 'A∪B'], [/probabilidad simple/i, '1/6'],
  [/descriptiva/i, 'x̄'], [/dispersión/i, 'σ'], [/posición/i, 'Q₁'], [/normal/i, 'Z'],
  [/tablas/i, 'fᵢ'], [/probabilidad/i, 'P(A)'], [/ecuaciones/i, 'x ='],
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
