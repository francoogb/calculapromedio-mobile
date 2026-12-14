/**
 * Ayuda del Tutor IA en los ejercicios escritos de la ruta: arma la consulta para el tutor de
 * lecciones y tapa el resultado si el tutor lo escribe (la regla de no darlo va en la consulta,
 * no en las instrucciones del servidor).
 */

/** Formas en que puede aparecer el número: 72, 2.5 / 2,5 y 1.000 / 1000. */
function variantes(n: number): string[] {
  const base = String(n);
  const lista = new Set([base, base.replace('.', ',')]);
  if (Number.isInteger(n) && Math.abs(n) >= 1000) lista.add(Math.abs(n).toLocaleString('es-CL').replace(/\s/g, '.'));
  return [...lista].map((v) => v.replace(/^-/, ''));
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Tapa el resultado en el texto del tutor. Si el número también aparece en el enunciado (por
 * ejemplo, un dato), solo se tapa cuando va como resultado: después de «=», «es» o «son».
 */
export function taparResultado(texto: string, respuesta: number, enunciado: string): string {
  let salida = texto;
  for (const v of variantes(respuesta)) {
    const num = `(?<![\\d.,])${escapar(v)}(?![\\d]|[.,]\\d)`;
    const enEnunciado = new RegExp(num).test(enunciado);
    if (!enEnunciado) {
      salida = salida.replace(new RegExp(num, 'g'), '□');
      continue;
    }
    // Un dato del enunciado («k = 3») se deja tal cual; solo se tapa cuando es el resultado.
    const sinEspacios = enunciado.replace(/\s/g, '');
    const patron = new RegExp(`(\\S{0,3}\\s*(?:=|\\bes|\\bson)\\s*[−-]?\\s*)${num}`, 'gi');
    salida = salida.replace(patron, (m: string, pre: string) => (sinEspacios.includes(m.replace(/\s/g, '')) ? m : `${pre}□`));
  }
  return salida;
}

export function consultaInicial(enunciado: string, metodo: string, respuesta: number, fallidas: number[]): string {
  const intentos = fallidas.length ? fallidas.map((f) => String(f).replace('.', ',')).join(', ') : 'ninguna todavía';
  return [
    'Estoy resolviendo un ejercicio de esta lección y me equivoqué.',
    `Ejercicio: «${enunciado}»`,
    `Lo que respondí (incorrecto): ${intentos}.`,
    `Cómo se piensa: «${metodo}»`,
    `Solo para que me orientes bien: el resultado correcto es ${String(respuesta).replace('.', ',')}. No lo escribas.`,
    'Ayúdame a ver en qué me equivoqué y dame el siguiente paso, sin decirme el resultado final ni hacer la cuenta completa. Termina con una pregunta para que yo haga el cálculo.',
  ].join('\n');
}

/**
 * Texto a mostrar: la explicación, la idea clave y la pregunta final al alumno, que el tutor suele
 * escribir después de la línea de [CHIPS]. Se omiten el ejemplo (podría resolver el mismo ejercicio),
 * el consejo PAES y los chips.
 */
export function textoAyuda(respuestaTutor: string): string {
  const partes: Record<string, string> = {};
  let actual = 'EXPLICACION';
  for (const trozo of respuestaTutor.split(/\[(EXPLICACION|IDEA_CLAVE|EJEMPLO|CONSEJO_PAES|CHIPS)\]/)) {
    if (/^(EXPLICACION|IDEA_CLAVE|EJEMPLO|CONSEJO_PAES|CHIPS)$/.test(trozo)) actual = trozo;
    else partes[actual] = `${partes[actual] ?? ''}\n${trozo}`;
  }
  const limpiar = (t?: string) => (t ?? '').replace(/\*\*/g, '').trim();
  // En [CHIPS] la primera línea con texto son los botones; lo que sigue es texto para el alumno.
  const trasChips = limpiar(partes.CHIPS).split('\n').slice(1).join('\n').trim();
  return [limpiar(partes.EXPLICACION), limpiar(partes.IDEA_CLAVE), trasChips].filter(Boolean).join('\n\n');
}

/**
 * Consulta para un paso que no es de escribir un número (escena, alternativas, ordenar…). Se le da
 * al tutor la pista que mostró la app y, si hay alternativas, la correcta para que oriente bien sin
 * decirla (la app además la tapa con `taparOpcion`).
 */
export function consultaGuiar({
  enunciado,
  metodo,
  pista,
  opciones,
  correcta,
}: {
  enunciado: string;
  metodo: string;
  pista?: string | null;
  opciones?: string[];
  correcta?: string;
}): string {
  return [
    'Estoy resolviendo un paso de esta lección y me equivoqué.',
    `Lo que me piden: «${enunciado}»`,
    opciones?.length ? `Las opciones son: ${opciones.map((o) => `«${o}»`).join(', ')}.` : '',
    correcta ? `Solo para que me orientes bien: la opción correcta es «${correcta}». No me la digas.` : '',
    pista ? `La app me dijo: «${pista}»` : '',
    `Cómo se piensa: «${metodo}»`,
    'Explícame en pocas frases la idea que me falta, sin decirme cuál es la respuesta. Termina con una pregunta para que yo lo intente.',
  ]
    .filter(Boolean)
    .join('\n');
}

/** Tapa el texto de la alternativa correcta si el tutor lo escribe tal cual. */
export function taparOpcion(texto: string, correcta: string): string {
  if (correcta.trim().length < 2) return texto;
  return texto.split(correcta).join('□');
}

/**
 * Consulta para el «¿Por qué?» de un ejemplo guiado: el ejemplo ya está resuelto, así que el tutor
 * sí puede usar el resultado; se le pide por qué la opción correcta lo es y qué error hay en las otras.
 */
export function consultaPorQue({
  problema,
  instruccion,
  correcta,
  resumen,
  otras,
}: {
  problema: string;
  instruccion: string;
  correcta: string;
  resumen: string;
  otras: string[];
}): string {
  return [
    'Estoy viendo un ejemplo resuelto de esta lección y quiero entender uno de sus pasos.',
    `Problema: «${problema}»`,
    `Paso: «${instruccion}»`,
    `La opción correcta es «${correcta}» (${resumen}).`,
    otras.length ? `Las otras opciones eran: ${otras.map((o) => `«${o}»`).join(', ')}.` : '',
    'Explícame en 3 o 4 frases simples por qué esa es la correcta y qué error comete quien elige las otras. Como es un ejemplo ya resuelto, puedes usar el resultado.',
  ]
    .filter(Boolean)
    .join('\n');
}
