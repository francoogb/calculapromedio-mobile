/**
 * Generador de tandas de 5 ejercicios nuevos (con números aleatorios verificados)
 * para reforzar L1 (Naturales), L2 (Enteros) y L3 (Racionales) sin memorizar respuestas.
 */

export type EjercicioExtra =
  | {
      id: string;
      tipo: 'numero';
      etiqueta: string;
      pregunta: string;
      respuesta: number;
      permitirNegativo?: boolean;
      metodo: string;
      explicacion: string;
    }
  | {
      id: string;
      tipo: 'alternativas';
      etiqueta: string;
      pregunta: string;
      opciones: string[];
      correcta: string;
      metodo: string;
      explicacion: string;
    };

function azar<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

function entero(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function barajar<T>(lista: T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function mcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

function mcm(a: number, b: number): number {
  return (a * b) / mcd(a, b);
}

function fmtNeg(n: number): string {
  return n < 0 ? `−${Math.abs(n)}` : String(n);
}

function generarNaturales(): EjercicioExtra[] {
  const paresMcm = barajar([
    [4, 6],
    [6, 9],
    [8, 12],
    [6, 10],
    [9, 12],
    [10, 15],
    [4, 10],
    [8, 10],
  ]);
  const paresMcd = barajar([
    [12, 18],
    [16, 24],
    [15, 25],
    [18, 27],
    [20, 30],
    [14, 21],
    [24, 36],
  ]);

  const [a1, b1] = paresMcm[0];
  const r1 = mcm(a1, b1);

  const [a2, b2] = paresMcd[0];
  const r2 = mcd(a2, b2);

  const [a3, b3] = paresMcm[1];
  const r3 = mcm(a3, b3);

  const vueltas = entero(3, 8);
  const cada = azar([4, 5, 6, 7, 8, 9]);
  const totalMin = vueltas * cada;

  const [a5, b5] = paresMcd[1];
  const r5 = mcd(a5, b5);

  return [
    {
      id: `n1-${a1}-${b1}`,
      tipo: 'numero',
      etiqueta: 'MCM',
      pregunta: `Dos buses pasan cada ${a1} min y ${b1} min. Si acaban de salir juntos, ¿en cuántos minutos vuelven a coincidir?`,
      respuesta: r1,
      metodo: `Anota los múltiplos de ${a1} y de ${b1} hasta hallar el primero en común.`,
      explicacion: `MCM(${a1}, ${b1}) = ${r1} minutos.`,
    },
    {
      id: `n2-${a2}-${b2}`,
      tipo: 'numero',
      etiqueta: 'MCD',
      pregunta: `Tienes ${a2} lápices y ${b2} cuadernos. ¿Cuál es el máximo de bolsas iguales que puedes armar sin que sobre nada?`,
      respuesta: r2,
      metodo: `Busca el mayor número que divida en forma exacta tanto a ${a2} como a ${b2}.`,
      explicacion: `MCD(${a2}, ${b2}) = ${r2} bolsas (${a2 / r2} lápices y ${b2 / r2} cuadernos por bolsa).`,
    },
    {
      id: `n3-${totalMin}-${cada}`,
      tipo: 'numero',
      etiqueta: 'División exacta',
      pregunta: `Una alarma suena cada ${cada} minutos. En ${totalMin} minutos, ¿cuántas veces exactas ha sonado?`,
      respuesta: vueltas,
      metodo: `Divide el tiempo total (${totalMin}) por el intervalo (${cada}).`,
      explicacion: `${totalMin} ÷ ${cada} = ${vueltas} veces.`,
    },
    {
      id: `n4-${a3}-${b3}`,
      tipo: 'numero',
      etiqueta: 'MCM',
      pregunta: `Dos semáforos cambian a verde cada ${a3} s y ${b3} s. ¿Cada cuántos segundos coinciden?`,
      respuesta: r3,
      metodo: `Recorre los múltiplos del número mayor (${Math.max(a3, b3)}) hasta encontrar uno divisible por ${Math.min(a3, b3)}.`,
      explicacion: `MCM(${a3}, ${b3}) = ${r3} segundos.`,
    },
    {
      id: `n5-${a5}-${b5}`,
      tipo: 'numero',
      etiqueta: 'MCD',
      pregunta: `Se quieren cortar dos cuerdas de ${a5} m y ${b5} m en trozos iguales del mayor largo posible. ¿Cuántos metros mide cada trozo?`,
      respuesta: r5,
      metodo: `Calcula el máximo común divisor de ${a5} y ${b5}.`,
      explicacion: `MCD(${a5}, ${b5}) = ${r5} m (${a5 / r5} y ${b5 / r5} trozos respectivamente).`,
    },
  ];
}

function generarEnteros(): EjercicioExtra[] {
  const t1 = -entero(2, 7);
  const baja1 = entero(3, 8);
  const r1 = t1 - baja1;

  const t2 = -entero(4, 9);
  const sube2 = entero(2, 11);
  const r2 = t2 + sube2;

  const a3 = entero(2, 9);
  const b3 = entero(2, 7);
  const r3 = a3 + b3;

  const pisoIni = -entero(2, 5);
  const sube4 = entero(5, 9);
  const baja4 = entero(4, 8);
  const r4 = pisoIni + sube4 - baja4;

  const a5 = -entero(3, 8);
  const b5 = entero(2, 6);
  const r5 = a5 + b5; // a5 - (-b5)

  return [
    {
      id: `e1-${t1}-${baja1}`,
      tipo: 'numero',
      etiqueta: 'Suma de negativos',
      pregunta: `Hay ${fmtNeg(t1)} °C en la cordillera y la temperatura baja ${baja1} °C más. ¿Qué temperatura marca ahora?`,
      respuesta: r1,
      permitirNegativo: true,
      metodo: `Desde ${fmtNeg(t1)}, avanza ${baja1} espacios hacia la izquierda en la recta.`,
      explicacion: `${fmtNeg(t1)} − ${baja1} = ${fmtNeg(r1)} °C.`,
    },
    {
      id: `e2-${t2}-${sube2}`,
      tipo: 'numero',
      etiqueta: 'Enteros en la recta',
      pregunta: `Al amanecer había ${fmtNeg(t2)} °C y al mediodía subió ${sube2} °C. ¿Cuál es la temperatura al mediodía?`,
      respuesta: r2,
      permitirNegativo: true,
      metodo: `Parte en ${fmtNeg(t2)} y muévete ${sube2} unidades hacia la derecha (+${sube2}).`,
      explicacion: `${fmtNeg(t2)} + ${sube2} = ${fmtNeg(r2)} °C.`,
    },
    {
      id: `e3-${a3}-${b3}`,
      tipo: 'numero',
      etiqueta: 'Restar negativo',
      pregunta: `Calcula ${a3} − (−${b3}).`,
      respuesta: r3,
      permitirNegativo: true,
      metodo: `Restar un negativo equivale a sumar: cambia −(−${b3}) por +${b3}.`,
      explicacion: `${a3} − (−${b3}) = ${a3} + ${b3} = ${r3}.`,
    },
    {
      id: `e4-${pisoIni}-${sube4}-${baja4}`,
      tipo: 'numero',
      etiqueta: 'Ascensor',
      pregunta: `Un ascensor parte en el piso ${fmtNeg(pisoIni)}, sube ${sube4} pisos y luego baja ${baja4}. ¿En qué piso queda?`,
      respuesta: r4,
      permitirNegativo: true,
      metodo: `Hazlo en dos pasos: primero ${fmtNeg(pisoIni)} + ${sube4}, y a ese resultado réstale ${baja4}.`,
      explicacion: `${fmtNeg(pisoIni)} + ${sube4} = ${fmtNeg(pisoIni + sube4)}, y ${fmtNeg(pisoIni + sube4)} − ${baja4} = ${fmtNeg(r4)}.`,
    },
    {
      id: `e5-${a5}-${b5}`,
      tipo: 'numero',
      etiqueta: 'Signos combinados',
      pregunta: `¿Cuánto es ${fmtNeg(a5)} − (−${b5})?`,
      respuesta: r5,
      permitirNegativo: true,
      metodo: `Reemplaza −(−${b5}) por +${b5} y luego suma desde ${fmtNeg(a5)} hacia la derecha.`,
      explicacion: `${fmtNeg(a5)} − (−${b5}) = ${fmtNeg(a5)} + ${b5} = ${fmtNeg(r5)}.`,
    },
  ];
}

function generarRacionales(): EjercicioExtra[] {
  // 1) Fracción de una cantidad entera
  const casosFrac = azar([
    { num: 3, den: 4, mult: entero(4, 12) },
    { num: 2, den: 5, mult: entero(4, 10) },
    { num: 3, den: 5, mult: entero(3, 9) },
    { num: 2, den: 3, mult: entero(5, 12) },
  ]);
  const total1 = casosFrac.den * casosFrac.mult;
  const r1 = casosFrac.num * casosFrac.mult;

  // 2) Jarra / vasos (división por fracción unitaria)
  const litros2 = entero(2, 6);
  const den2 = azar([2, 3, 4, 5]);
  const r2 = litros2 * den2;

  // 3) Suma de fracciones con alternativas (barajadas)
  const sumaCaso = azar([
    {
      enunciado: '1/2 + 1/6',
      correcta: '2/3',
      malas: ['2/8', '1/8', '3/8'],
      metodo: 'Convierte 1/2 en 3/6, suma 3/6 + 1/6 = 4/6 y simplifica por 2.',
      explicacion: '1/2 + 1/6 = 3/6 + 1/6 = 4/6 = 2/3.',
    },
    {
      enunciado: '1/3 + 1/6',
      correcta: '1/2',
      malas: ['2/9', '1/9', '2/6'],
      metodo: 'Convierte 1/3 en 2/6, suma 2/6 + 1/6 = 3/6 y simplifica.',
      explicacion: '1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2.',
    },
    {
      enunciado: '2/3 + 1/6',
      correcta: '5/6',
      malas: ['3/9', '3/6', '4/9'],
      metodo: 'Amplifica 2/3 por 2 para obtener 4/6 y luego suma 1/6.',
      explicacion: '2/3 + 1/6 = 4/6 + 1/6 = 5/6.',
    },
    {
      enunciado: '1/4 + 3/8',
      correcta: '5/8',
      malas: ['4/12', '4/8', '3/12'],
      metodo: 'Convierte 1/4 en 2/8 y suma solo los numeradores.',
      explicacion: '1/4 + 3/8 = 2/8 + 3/8 = 5/8.',
    },
  ]);

  // 4) División de fracciones con alternativas (barajadas)
  const divCaso = azar([
    {
      enunciado: '(2/3) ÷ (1/6)',
      correcta: '4',
      malas: ['2/18', '1/4', '3'],
      metodo: 'Multiplica 2/3 por el inverso de 1/6 (que es 6/1).',
      explicacion: '(2/3) · (6/1) = 12/3 = 4.',
    },
    {
      enunciado: '(3/5) ÷ (1/5)',
      correcta: '3',
      malas: ['3/25', '1/3', '5/3'],
      metodo: 'Invierte 1/5 a 5/1 y multiplica: (3/5) · (5/1).',
      explicacion: '(3/5) · (5/1) = 15/5 = 3.',
    },
    {
      enunciado: '(4/5) ÷ (2/5)',
      correcta: '2',
      malas: ['8/25', '1/2', '4'],
      metodo: 'Invierte la segunda fracción: (4/5) · (5/2).',
      explicacion: '(4/5) · (5/2) = 20/10 = 2.',
    },
    {
      enunciado: '(5/6) ÷ (1/2)',
      correcta: '5/3',
      malas: ['5/12', '3/5', '6/10'],
      metodo: 'Multiplica 5/6 por el inverso de 1/2 (2/1) y simplifica.',
      explicacion: '(5/6) · (2/1) = 10/6 = 5/3.',
    },
  ]);

  // 5) Problema estilo PAES: queda 1/4 del estanque tras usar 1/2 y 1/4
  const mult5 = entero(4, 15);
  const estanque = mult5 * 4;
  const r5 = mult5;

  return [
    {
      id: `r1-${casosFrac.num}-${casosFrac.den}-${total1}`,
      tipo: 'numero',
      etiqueta: 'Fracción de un total',
      pregunta: `En un curso de ${total1} estudiantes, ${casosFrac.num}/${casosFrac.den} practica deporte. ¿Cuántos estudiantes practican deporte?`,
      respuesta: r1,
      metodo: `Divide ${total1} por ${casosFrac.den} para hallar 1/${casosFrac.den}, y multiplica ese resultado por ${casosFrac.num}.`,
      explicacion: `(${total1} ÷ ${casosFrac.den}) · ${casosFrac.num} = ${casosFrac.mult} · ${casosFrac.num} = ${r1}.`,
    },
    {
      id: `r2-${litros2}-${den2}`,
      tipo: 'numero',
      etiqueta: 'División de fracciones',
      pregunta: `Una botella tiene ${litros2} litros de agua y cada vaso hace 1/${den2} de litro. ¿Cuántos vasos completos se llenan?`,
      respuesta: r2,
      metodo: `Calcula cuántos vasos de 1/${den2} L caben en 1 litro (${den2}) y multiplica por ${litros2}.`,
      explicacion: `${litros2} ÷ (1/${den2}) = ${litros2} · ${den2} = ${r2} vasos.`,
    },
    {
      id: `r3-${sumaCaso.enunciado}`,
      tipo: 'alternativas',
      etiqueta: 'Suma de fracciones',
      pregunta: `¿Cuál es el resultado simplificado de ${sumaCaso.enunciado}?`,
      opciones: barajar([sumaCaso.correcta, ...sumaCaso.malas]),
      correcta: sumaCaso.correcta,
      metodo: sumaCaso.metodo,
      explicacion: sumaCaso.explicacion,
    },
    {
      id: `r4-${divCaso.enunciado}`,
      tipo: 'alternativas',
      etiqueta: 'División de fracciones',
      pregunta: `Calcula ${divCaso.enunciado}.`,
      opciones: barajar([divCaso.correcta, ...divCaso.malas]),
      correcta: divCaso.correcta,
      metodo: divCaso.metodo,
      explicacion: divCaso.explicacion,
    },
    {
      id: `r5-${estanque}`,
      tipo: 'numero',
      etiqueta: 'Estilo PAES',
      pregunta: `De un bidón de ${estanque} litros se ocupa primero 1/2 y luego 1/4 del total. ¿Cuántos litros quedan?`,
      respuesta: r5,
      metodo: `Suma 1/2 + 1/4 = 3/4 usados; entonces queda 1/4 del bidón (${estanque} ÷ 4).`,
      explicacion: `Queda 1/4 de ${estanque} L = ${r5} litros.`,
    },
  ];
}

export function tienePracticaExtra(leccionId: number): boolean {
  return leccionId === 1 || leccionId === 2 || leccionId === 3;
}

export function generarTandaPractica(leccionId: number): EjercicioExtra[] {
  if (leccionId === 1) return generarNaturales();
  if (leccionId === 2) return generarEnteros();
  if (leccionId === 3) return generarRacionales();
  return [];
}
