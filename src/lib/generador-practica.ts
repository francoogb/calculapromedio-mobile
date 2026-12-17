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
  const situacion = azar([
    { t: `Dos buses salen juntos y pasan cada ${a3} y cada ${b3} minutos. ¿Cuándo vuelven a coincidir?`, c: 'MCM', e: `Algo se repite cada cierto tiempo hasta coincidir: se busca el primer múltiplo común, MCM(${a3}, ${b3}) = ${mcm(a3, b3)}.` },
    { t: `Se reparten ${a3 * 2} chocolates y ${b3 * 2} galletas en la mayor cantidad de cajas iguales, sin que sobre nada.`, c: 'MCD', e: `Se reparte en partes iguales sin que sobre: se busca el mayor divisor común, MCD(${a3 * 2}, ${b3 * 2}) = ${mcd(a3 * 2, b3 * 2)}.` },
    { t: `Dos remedios se toman cada ${a3} y cada ${b3} horas. Si se tomaron juntos, ¿cuándo se vuelven a tomar juntos?`, c: 'MCM', e: `Se repiten cada cierto tiempo: MCM(${a3}, ${b3}) = ${mcm(a3, b3)} horas.` },
    { t: `Se cortan dos tablas de ${a3 * 3} cm y ${b3 * 3} cm en trozos iguales lo más largos posible.`, c: 'MCD', e: `Se corta en partes iguales sin que sobre: MCD(${a3 * 3}, ${b3 * 3}) = ${mcd(a3 * 3, b3 * 3)} cm.` },
  ]);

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
      id: `n4-${situacion.c}-${a3}-${b3}-${situacion.t.length}`,
      tipo: 'alternativas',
      etiqueta: '¿Repartir o repetir?',
      pregunta: `${situacion.t} ¿Qué se calcula?`,
      opciones: ['MCD', 'MCM'],
      correcta: situacion.c,
      metodo: 'Pregúntate si se reparte una cantidad en partes iguales (MCD) o si algo se repite hasta coincidir (MCM).',
      explicacion: situacion.e,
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

function generarOperatoria(): EjercicioExtra[] {
  const a1 = entero(15, 28);
  const b1 = entero(2, 5);
  const c1 = entero(2, 6);
  const r1 = a1 - b1 * c1;

  const a2 = entero(2, 4);
  const b2 = entero(2, 4);
  const c2 = entero(1, 4);
  const r2 = a2 * (b2 * b2 + c2);

  const d3 = entero(3, 8);
  const q3 = entero(3, 8);
  const k3 = entero(2, 5);
  const n3 = d3 * q3;
  const r3 = q3 * k3;

  const base4 = azar([2, 3, 4, 5]);
  const sq4 = base4 * base4;

  const cant5 = entero(2, 5);
  const precio5 = azar([1500, 2000, 2500, 3000]);
  const desc5 = azar([500, 1000]);
  const r5 = cant5 * precio5 - desc5;

  return [
    {
      id: `o1-${a1}-${b1}-${c1}`,
      tipo: 'numero',
      etiqueta: 'Prioridad × antes que −',
      pregunta: `Calcula ${a1} − ${b1} × ${c1}.`,
      respuesta: r1,
      permitirNegativo: true,
      metodo: `Resuelve primero la multiplicación (${b1} × ${c1}) y luego réstala de ${a1}.`,
      explicacion: `${a1} − ${b1 * c1} = ${fmtNeg(r1)}.`,
    },
    {
      id: `o2-${a2}-${b2}-${c2}`,
      tipo: 'numero',
      etiqueta: 'Paréntesis y potencia',
      pregunta: `Calcula ${a2} × (${b2}² + ${c2}).`,
      respuesta: r2,
      metodo: `Dentro del paréntesis calcula primero ${b2}², luego suma ${c2} y al final multiplica por ${a2}.`,
      explicacion: `${a2} × (${b2 * b2} + ${c2}) = ${a2} × ${b2 * b2 + c2} = ${r2}.`,
    },
    {
      id: `o3-${n3}-${d3}-${k3}`,
      tipo: 'numero',
      etiqueta: 'Izquierda a derecha',
      pregunta: `Calcula ${n3} ÷ ${d3} × ${k3}.`,
      respuesta: r3,
      metodo: `División y multiplicación tienen igual prioridad: empieza por ${n3} ÷ ${d3} y luego multiplica por ${k3}.`,
      explicacion: `${n3} ÷ ${d3} × ${k3} = ${q3} × ${k3} = ${r3}.`,
    },
    {
      id: `o4-${base4}`,
      tipo: 'alternativas',
      etiqueta: 'Signo y potencia',
      pregunta: `¿Cuál es el valor de −${base4}²?`,
      opciones: barajar([`−${sq4}`, `${sq4}`, `−${base4 * 2}`, `${base4 * 2}`]),
      correcta: `−${sq4}`,
      metodo: `Sin paréntesis, el cuadrado se aplica solo al ${base4} y el signo menos queda afuera: −(${base4} × ${base4}).`,
      explicacion: `−${base4}² = −(${base4} × ${base4}) = −${sq4}.`,
    },
    {
      id: `o5-${cant5}-${precio5}-${desc5}`,
      tipo: 'numero',
      etiqueta: 'Estilo PAES',
      pregunta: `Compras ${cant5} entradas de $${precio5.toLocaleString('es-CL')} y aplicas un cupón de $${desc5.toLocaleString('es-CL')} de descuento al total. ¿Cuántos pesos pagas?`,
      respuesta: r5,
      metodo: `Multiplica ${cant5} × ${precio5} y luego resta el descuento de ${desc5} una sola vez.`,
      explicacion: `${cant5} × ${precio5} − ${desc5} = ${cant5 * precio5} − ${desc5} = ${r5} pesos.`,
    },
  ];
}

function generarPorcentajes(): EjercicioExtra[] {
  const pct1 = azar([10, 20, 30, 40]);
  const precio1 = entero(4, 15) * 1000;
  const r1 = (precio1 * pct1) / 100;

  const desc2 = azar([20, 25, 30]);
  const precio2 = entero(3, 12) * 4000;
  const rebaja2 = (precio2 * desc2) / 100;
  const r2 = precio2 - rebaja2;

  const parteCaso = azar([
    { parte: 15, total: 60, correcta: '25%', malas: ['15%', '4%', '40%'], exp: '15/60 = 1/4 = 25%.' },
    { parte: 8, total: 40, correcta: '20%', malas: ['8%', '5%', '32%'], exp: '8/40 = 1/5 = 20%.' },
    { parte: 12, total: 40, correcta: '30%', malas: ['12%', '40%', '28%'], exp: '12/40 = 3/10 = 30%.' },
    { parte: 18, total: 36, correcta: '50%', malas: ['18%', '2%', '36%'], exp: '18/36 = 1/2 = 50%.' },
  ]);

  const neto4 = azar([50000, 100000, 150000, 200000, 300000]);
  const iva4 = (neto4 * 19) / 100;
  const r4 = neto4 + iva4;

  const pct5 = azar([25, 50]);
  const precio5 = entero(4, 14) * 2000;
  const r5 = (precio5 * pct5) / 100;

  return [
    {
      id: `p1-${pct1}-${precio1}`,
      tipo: 'numero',
      etiqueta: 'Porcentaje de un monto',
      pregunta: `¿Cuántos pesos son el ${pct1}% de $${precio1.toLocaleString('es-CL')}?`,
      respuesta: r1,
      metodo: `Calcula primero el 10% (${(precio1 / 10).toLocaleString('es-CL')}) y multiplícalo por ${pct1 / 10}.`,
      explicacion: `${pct1}% de $${precio1.toLocaleString('es-CL')} = $${r1.toLocaleString('es-CL')}.`,
    },
    {
      id: `p2-${desc2}-${precio2}`,
      tipo: 'numero',
      etiqueta: 'Precio con descuento',
      pregunta: `Un producto cuesta $${precio2.toLocaleString('es-CL')} y tiene ${desc2}% de descuento. ¿Cuántos pesos pagas al final?`,
      respuesta: r2,
      metodo: `Calcula el ${desc2}% de ${precio2.toLocaleString('es-CL')} y réstalo al precio original.`,
      explicacion: `Descuento: $${rebaja2.toLocaleString('es-CL')}. Precio final: ${precio2.toLocaleString('es-CL')} − ${rebaja2.toLocaleString('es-CL')} = $${r2.toLocaleString('es-CL')}.`,
    },
    {
      id: `p3-${parteCaso.parte}-${parteCaso.total}`,
      tipo: 'alternativas',
      etiqueta: 'Parte sobre total',
      pregunta: `En un grupo de ${parteCaso.total} personas, ${parteCaso.parte} prefieren música rock. ¿Qué porcentaje representan?`,
      opciones: barajar([parteCaso.correcta, ...parteCaso.malas]),
      correcta: parteCaso.correcta,
      metodo: `Divide la parte por el total (${parteCaso.parte} ÷ ${parteCaso.total}) y conviértelo a porcentaje.`,
      explicacion: parteCaso.exp,
    },
    {
      id: `p4-${neto4}`,
      tipo: 'numero',
      etiqueta: 'Precio con IVA',
      pregunta: `Un artículo cuesta $${neto4.toLocaleString('es-CL')} neto. Si se le agrega 19% de IVA, ¿cuántos pesos cuesta con IVA?`,
      respuesta: r4,
      metodo: `Calcula el 1% de ${neto4.toLocaleString('es-CL')} (÷ 100), multiplícalo por 19 y súmalo al precio neto.`,
      explicacion: `IVA (19%): $${iva4.toLocaleString('es-CL')}. Total con IVA: $${r4.toLocaleString('es-CL')}.`,
    },
    {
      id: `p5-${pct5}-${precio5}`,
      tipo: 'numero',
      etiqueta: 'Descuento rápido',
      pregunta: `Una chaqueta de $${precio5.toLocaleString('es-CL')} tiene ${pct5}% de descuento. ¿Cuántos pesos te ahorras?`,
      respuesta: r5,
      metodo: pct5 === 25 ? `25% es un cuarto: divide ${precio5.toLocaleString('es-CL')} por 4.` : `50% es la mitad: divide ${precio5.toLocaleString('es-CL')} por 2.`,
      explicacion: `${pct5}% de $${precio5.toLocaleString('es-CL')} = $${r5.toLocaleString('es-CL')} de ahorro.`,
    },
  ];
}

function generarPorcentajesSucesivos(): EjercicioExtra[] {
  const base1 = azar([10000, 20000, 30000, 40000, 50000]);
  const tras20 = base1 * 0.8;
  const r1 = Math.round(tras20 * 0.9);

  const base2 = azar([2000, 4000, 5000, 8000, 10000]);
  const trasSube = Math.round(base2 * 1.1);
  const r2 = Math.round(trasSube * 0.9);

  const base3 = azar([10000, 20000, 50000, 100000]);
  const r3 = Math.round(base3 * 1.1 * 1.1);

  const equivCaso = azar([
    {
      texto: '20% de descuento y luego 10% adicional',
      correcta: '28%',
      malas: ['30%', '72%', '15%'],
      metodo: 'Prueba con 100: baja a 80 y luego a 72 (bajó 28%).',
      exp: '100 × 0,8 × 0,9 = 72 → bajó 28% en total.',
    },
    {
      texto: '10% de descuento y luego otro 10% adicional',
      correcta: '19%',
      malas: ['20%', '81%', '10%'],
      metodo: 'Prueba con 100: baja a 90 y luego quita 10% de 90 (queda 81).',
      exp: '100 × 0,9 × 0,9 = 81 → bajó 19% en total.',
    },
    {
      texto: '50% de descuento y luego 20% adicional',
      correcta: '60%',
      malas: ['70%', '40%', '35%'],
      metodo: 'Prueba con 100: baja a 50 y luego quita 20% de 50 (queda 40).',
      exp: '100 × 0,5 × 0,8 = 40 → bajó 60% en total.',
    },
  ]);

  const factorCaso = azar([
    {
      texto: 'sube 10% y luego baja 10%',
      correcta: '0,99 · P',
      malas: ['P', '0,90 · P', '1,01 · P'],
      metodo: 'Multiplica los factores: 1,1 × 0,9.',
      exp: '1,1 × 0,9 = 0,99 · P (baja 1%).',
    },
    {
      texto: 'sube 20% y luego baja 20%',
      correcta: '0,96 · P',
      malas: ['P', '0,80 · P', '1,04 · P'],
      metodo: 'Multiplica los factores: 1,2 × 0,8.',
      exp: '1,2 × 0,8 = 0,96 · P (baja 4%).',
    },
    {
      texto: 'baja 20% y luego vuelve a bajar 20%',
      correcta: '0,64 · P',
      malas: ['0,60 · P', '0,80 · P', '0,36 · P'],
      metodo: 'Multiplica los factores: 0,8 × 0,8.',
      exp: '0,8 × 0,8 = 0,64 · P (baja 36%).',
    },
  ]);

  return [
    {
      id: `s1-${base1}`,
      tipo: 'numero',
      etiqueta: 'Dos descuentos seguidos',
      pregunta: `Un producto cuesta $${base1.toLocaleString('es-CL')}. Tiene 20% de descuento y 10% extra sobre el precio rebajado. ¿Cuántos pesos pagas?`,
      respuesta: r1,
      metodo: `Primero quita el 20% a ${base1.toLocaleString('es-CL')} (${tras20.toLocaleString('es-CL')}) y a ese nuevo monto réstale su 10%.`,
      explicacion: `${base1.toLocaleString('es-CL')} → ${tras20.toLocaleString('es-CL')} (−20%) → $${r1.toLocaleString('es-CL')} (−10%).`,
    },
    {
      id: `s2-${base2}`,
      tipo: 'numero',
      etiqueta: 'Sube y baja 10%',
      pregunta: `Un boleto cuesta $${base2.toLocaleString('es-CL')}. Sube 10% y luego baja 10% sobre el nuevo valor. ¿En cuántos pesos queda?`,
      respuesta: r2,
      metodo: `Primero suma el 10% a ${base2.toLocaleString('es-CL')} y luego resta el 10% del nuevo monto.`,
      explicacion: `${base2.toLocaleString('es-CL')} → ${trasSube.toLocaleString('es-CL')} (+10%) → $${r2.toLocaleString('es-CL')} (−10%).`,
    },
    {
      id: `s3-${equivCaso.correcta}`,
      tipo: 'alternativas',
      etiqueta: 'Descuento equivalente',
      pregunta: `¿A qué descuento único equivale aplicar ${equivCaso.texto}?`,
      opciones: barajar([equivCaso.correcta, ...equivCaso.malas]),
      correcta: equivCaso.correcta,
      metodo: equivCaso.metodo,
      explicacion: equivCaso.exp,
    },
    {
      id: `s4-${factorCaso.correcta}`,
      tipo: 'alternativas',
      etiqueta: 'Factor multiplicador',
      pregunta: `Si un precio P ${factorCaso.texto}, ¿qué expresión representa el precio final?`,
      opciones: barajar([factorCaso.correcta, ...factorCaso.malas]),
      correcta: factorCaso.correcta,
      metodo: factorCaso.metodo,
      explicacion: factorCaso.exp,
    },
    {
      id: `s5-${base3}`,
      tipo: 'numero',
      etiqueta: 'Dos aumentos seguidos',
      pregunta: `Un plan cuesta $${base3.toLocaleString('es-CL')}. Sube 10% un año y vuelve a subir 10% al año siguiente. ¿En cuántos pesos queda?`,
      respuesta: r3,
      metodo: `Aumenta 10% sobre ${base3.toLocaleString('es-CL')} y luego suma el 10% de ese nuevo monto.`,
      explicacion: `Año 1: $${Math.round(base3 * 1.1).toLocaleString('es-CL')}. Año 2: $${r3.toLocaleString('es-CL')} (+21% total).`,
    },
  ];
}

function generarPotencias(): EjercicioExtra[] {
  const base1 = azar([2, 3, 4, 5]);
  const exp1 = base1 === 2 ? entero(3, 5) : base1 === 3 ? entero(2, 3) : 2;
  const r1 = Math.pow(base1, exp1);

  const eA = entero(3, 5);
  const eB = entero(2, 4);
  const eC = entero(2, eA + eB - 1);
  const expRes = eA + eB - eC;
  const r2 = Math.pow(2, expRes);

  const negCaso = azar([
    { expr: '2⁻²', correcta: '1/4', malas: ['−4', '−2', '1/2'], exp: '2⁻² = 1 / 2² = 1/4.' },
    { expr: '2⁻³', correcta: '1/8', malas: ['−8', '−6', '1/6'], exp: '2⁻³ = 1 / 2³ = 1/8.' },
    { expr: '3⁻²', correcta: '1/9', malas: ['−9', '−6', '1/6'], exp: '3⁻² = 1 / 3² = 1/9.' },
    { expr: '5⁻²', correcta: '1/25', malas: ['−25', '−10', '1/10'], exp: '5⁻² = 1 / 5² = 1/25.' },
  ]);

  const sumaCaso = azar([
    { expr: '2³ + 2²', correcta: 12, metodo: 'Calcula 2³ (8) y 2² (4) por separado y súmalos.', exp: '8 + 4 = 12.' },
    { expr: '3² + 2³', correcta: 17, metodo: 'Calcula 3² (9) y 2³ (8) por separado y súmalos.', exp: '9 + 8 = 17.' },
    { expr: '2⁴ + 2²', correcta: 20, metodo: 'Calcula 2⁴ (16) y 2² (4) por separado y súmalos.', exp: '16 + 4 = 20.' },
  ]);

  const ini5 = entero(2, 5);
  const hrs5 = entero(3, 4);
  const r5 = ini5 * Math.pow(2, hrs5);

  return [
    {
      id: `pot1-${base1}-${exp1}`,
      tipo: 'numero',
      etiqueta: 'Definición de potencia',
      pregunta: `¿Cuál es el valor de ${base1}^${exp1}?`,
      respuesta: r1,
      metodo: `Multiplica ${base1} por sí mismo ${exp1} veces (no hagas ${base1} × ${exp1}).`,
      explicacion: `${base1}^${exp1} = ${r1}.`,
    },
    {
      id: `pot2-${eA}-${eB}-${eC}`,
      tipo: 'numero',
      etiqueta: 'Propiedades igual base',
      pregunta: `Calcula el valor numérico de (2^${eA} · 2^${eB}) ÷ 2^${eC}.`,
      respuesta: r2,
      metodo: `Mantén la base 2: suma ${eA} + ${eB}, resta ${eC} y calcula la potencia resultante.`,
      explicacion: `2^(${eA} + ${eB} − ${eC}) = 2^${expRes} = ${r2}.`,
    },
    {
      id: `pot3-${negCaso.expr}`,
      tipo: 'alternativas',
      etiqueta: 'Exponente negativo',
      pregunta: `¿Cuál es el valor de ${negCaso.expr}?`,
      opciones: barajar([negCaso.correcta, ...negCaso.malas]),
      correcta: negCaso.correcta,
      metodo: 'Un exponente negativo invierte la base (1 / aⁿ) y el resultado sigue siendo positivo.',
      explicacion: negCaso.exp,
    },
    {
      id: `pot4-${sumaCaso.expr}`,
      tipo: 'numero',
      etiqueta: 'Suma de potencias',
      pregunta: `Calcula ${sumaCaso.expr}.`,
      respuesta: sumaCaso.correcta,
      metodo: sumaCaso.metodo,
      explicacion: sumaCaso.exp,
    },
    {
      id: `pot5-${ini5}-${hrs5}`,
      tipo: 'numero',
      etiqueta: 'Estilo PAES',
      pregunta: `Un cultivo parte con ${ini5} bacterias y se duplica cada hora (× 2). ¿Cuántas bacterias hay tras ${hrs5} horas?`,
      respuesta: r5,
      metodo: `Calcula 2^${hrs5} (${Math.pow(2, hrs5)}) y multiplícalo por ${ini5}.`,
      explicacion: `${ini5} · 2^${hrs5} = ${ini5} · ${Math.pow(2, hrs5)} = ${r5} bacterias.`,
    },
  ];
}

function generarRaicesEnesimas(): EjercicioExtra[] {
  const base = entero(2, 5);
  const cuartaPotencia = base ** 4;
  const factor = entero(2, 6);
  const resto = azar([2, 3, 5, 7]);
  const radicando = factor ** 2 * resto;
  const simple = `${factor}√${resto}`;
  const lado = entero(5, 12);
  const parte = entero(1, lado - 1);
  const complemento = lado ** 2 - parte ** 2;
  const arista = entero(2, 8);
  const volumen = arista ** 3;
  const ladoPatio = entero(6, 15);
  const areaPatio = ladoPatio ** 2;

  return [
    {
      id: `raiz4-${base}`,
      tipo: 'numero',
      etiqueta: 'Potencia inversa',
      pregunta: `¿Cuál es la raíz cuarta de ${cuartaPotencia}?`,
      respuesta: base,
      metodo: 'Busca un número positivo que, elevado a cuatro, dé el radicando.',
      explicacion: `${base}⁴ = ${cuartaPotencia}, por eso su raíz cuarta es ${base}.`,
    },
    {
      id: `raiz-simple-${radicando}`,
      tipo: 'alternativas',
      etiqueta: 'Extraer un factor',
      pregunta: `¿Cuál es la forma simplificada de √${radicando}?`,
      opciones: barajar([simple, `${factor ** 2}√${resto}`, `${factor + 1}√${resto}`, `${factor * resto}`]),
      correcta: simple,
      metodo: 'Busca el mayor cuadrado perfecto que divide al radicando. Extrae su raíz.',
      explicacion: `${radicando} = ${factor ** 2} × ${resto}. Entonces √${radicando} = ${simple}.`,
    },
    {
      id: `raiz-suma-${lado}-${parte}`,
      tipo: 'numero',
      etiqueta: 'Una sola raíz',
      pregunta: `¿Cuánto vale la raíz cuadrada de la suma ${parte ** 2} + ${complemento}?`,
      respuesta: lado,
      metodo: 'Suma primero los dos términos. Después busca la raíz del total.',
      explicacion: `La suma da ${lado ** 2}. Como ${lado}² = ${lado ** 2}, la raíz es ${lado}.`,
    },
    {
      id: `raiz-cubo-${arista}`,
      tipo: 'numero',
      etiqueta: 'Volumen de un cubo',
      pregunta: `Una caja cúbica tiene un volumen de ${volumen} cm³. ¿Cuántos centímetros mide una arista?`,
      respuesta: arista,
      metodo: 'El volumen se obtiene multiplicando tres aristas iguales. Busca la raíz cúbica del volumen.',
      explicacion: `${arista} × ${arista} × ${arista} = ${volumen}. Cada arista mide ${arista} cm.`,
    },
    {
      id: `raiz-patio-${ladoPatio}`,
      tipo: 'numero',
      etiqueta: 'Del área al perímetro',
      pregunta: `Un patio cuadrado tiene ${areaPatio} m² de superficie. ¿Cuántos metros de reja se necesitan para cercar todo el borde?`,
      respuesta: 4 * ladoPatio,
      metodo: 'Obtén el lado a partir del área y suma los cuatro lados.',
      explicacion: `El lado mide √${areaPatio} = ${ladoPatio} m. El perímetro es 4 × ${ladoPatio} = ${4 * ladoPatio} m.`,
    },
  ];
}

function generarIrracionales(): EjercicioExtra[] {
  // Radicandos sin cuadrados perfectos dentro, para que la raíz simplificada sea única
  const sinCuadrado = [2, 3, 5, 6, 7];

  // 1) Reconocer el irracional entre decimales que terminan, que se repiten y raíces exactas
  const inexacta = azar([2, 3, 5, 6, 7, 10, 11, 13]);
  const exacta = entero(3, 9);
  const terminado = azar(['0,125', '2,75', '4,5']);
  const periodico = azar(['0,222…', '0,141414…', '1,666…']);
  const correcta1 = `√${inexacta}`;

  // 2) Simplificar √(f²·r)
  const f = entero(2, 7);
  const r = azar(sinCuadrado);

  // 3) Sumar raíces semejantes después de simplificar
  const a = entero(2, 5);
  const b = entero(2, 5);
  const rSuma = azar([2, 3, 5]);

  // 4) Comparar dos expresiones elevando al cuadrado
  let p = 2;
  let q = 2;
  let s = 3;
  let t = 3;
  do {
    p = entero(2, 5);
    q = azar([2, 3, 5, 7]);
    s = entero(2, 5);
    t = azar([2, 3, 5, 7]);
  } while (p * p * q === s * s * t);
  const izquierdaMayor = p * p * q > s * s * t;

  // 5) Área de un cuadrado de lado a√r
  const lado = entero(2, 6);
  const rArea = azar([2, 3, 5, 7]);

  return [
    {
      id: `irr-reconocer-${inexacta}-${exacta}`,
      tipo: 'alternativas',
      etiqueta: 'Reconocer un irracional',
      pregunta: '¿Cuál de estos números es irracional?',
      opciones: barajar([correcta1, `√${exacta ** 2}`, terminado, periodico]),
      correcta: correcta1,
      metodo: 'Un número es racional si sus decimales terminan, se repiten, o si es una raíz exacta. Busca el que no cumple ninguna.',
      explicacion: `${inexacta} no es cuadrado perfecto, así que √${inexacta} tiene decimales infinitos sin patrón. √${exacta ** 2} = ${exacta}, y los otros terminan o repiten.`,
    },
    {
      id: `irr-simplificar-${f}-${r}`,
      tipo: 'numero',
      etiqueta: 'Simplificar una raíz',
      pregunta: `Simplifica √${f * f * r} y escríbelo como a√${r}. ¿Cuánto vale a?`,
      respuesta: f,
      metodo: `Busca el cuadrado perfecto más grande que divide a ${f * f * r} y saca su raíz.`,
      explicacion: `${f * f * r} = ${f * f} × ${r}. Entonces √${f * f * r} = √${f * f} · √${r} = ${f}√${r}.`,
    },
    {
      id: `irr-suma-${a}-${b}-${rSuma}`,
      tipo: 'numero',
      etiqueta: 'Raíces semejantes',
      pregunta: `Sin calculadora: √${a * a * rSuma} + √${b * b * rSuma} = k√${rSuma}. ¿Cuánto vale k?`,
      respuesta: a + b,
      metodo: 'Simplifica cada raíz primero y después suma los números que acompañan a la raíz.',
      explicacion: `√${a * a * rSuma} = ${a}√${rSuma} y √${b * b * rSuma} = ${b}√${rSuma}. Entonces ${a}√${rSuma} + ${b}√${rSuma} = ${a + b}√${rSuma}.`,
    },
    {
      id: `irr-comparar-${p}-${q}-${s}-${t}`,
      tipo: 'alternativas',
      etiqueta: 'Comparar sin calculadora',
      pregunta: `¿Cuál es mayor: ${p}√${q} o ${s}√${t}?`,
      opciones: barajar([`${p}√${q} es mayor`, `${s}√${t} es mayor`, 'Son iguales', 'No se puede saber sin calculadora']),
      correcta: izquierdaMayor ? `${p}√${q} es mayor` : `${s}√${t} es mayor`,
      metodo: 'Eleva al cuadrado los dos números y compara los resultados.',
      explicacion: `(${p}√${q})² = ${p * p} · ${q} = ${p * p * q} y (${s}√${t})² = ${s * s} · ${t} = ${s * s * t}. Como ${Math.max(p * p * q, s * s * t)} es el mayor, gana ${izquierdaMayor ? `${p}√${q}` : `${s}√${t}`}.`,
    },
    {
      id: `irr-area-${lado}-${rArea}`,
      tipo: 'numero',
      etiqueta: 'Estilo PAES',
      pregunta: `Un cuadrado tiene lado ${lado}√${rArea} cm. ¿Cuántos cm² mide su área?`,
      respuesta: lado * lado * rArea,
      metodo: 'El área es lado · lado. Al elevar al cuadrado, el número de adelante también se eleva.',
      explicacion: `(${lado}√${rArea})² = ${lado}² · (√${rArea})² = ${lado * lado} · ${rArea} = ${lado * lado * rArea} cm².`,
    },
  ];
}

function generarReales(): EjercicioExtra[] {
  const a1 = entero(2, 5);
  const b1 = entero(2, 6);
  const rad1 = azar([2, 3, 5, 7]);
  const r1 = a1 * b1 * rad1;

  const rad2 = azar([5, 6, 7, 10, 11]);
  const k2 = entero(1, 2);
  const r2 = rad2 - k2 * k2;

  const conjCaso = azar([
    { num: '−9', correcta: 'ℤ (Entero)', malas: ['ℕ (Natural)', 'I (Irracional)', 'No es real'], exp: '−9 es negativo y exacto: su conjunto más pequeño es ℤ.' },
    { num: '√11', correcta: 'I (Irracional)', malas: ['ℚ (Racional)', 'ℤ (Entero)', 'ℕ (Natural)'], exp: '11 no es cuadrado perfecto, así que √11 es irracional.' },
    { num: '5/8', correcta: 'ℚ (Racional)', malas: ['ℤ (Entero)', 'ℕ (Natural)', 'I (Irracional)'], exp: '5/8 es fracción no entera: su conjunto más pequeño es ℚ.' },
    { num: '√36', correcta: 'ℕ (Natural)', malas: ['I (Irracional)', 'Solo ℚ', 'No es real'], exp: '√36 = 6, que es un número natural (ℕ).' },
  ]);

  const clausuraCaso = azar([
    { expr: '0 · √7', correcta: 'Racional (ℚ)', malas: ['Irracional (I)', 'Natural (ℕ)', 'No es real'], exp: '0 · √7 = 0, que es racional (y entero).' },
    { expr: '√2 · √18', correcta: 'Racional (ℚ)', malas: ['Irracional (I)', 'Solo negativo', 'No es real'], exp: '√2 · √18 = √36 = 6, que es racional.' },
    { expr: '5 + √3', correcta: 'Irracional (I)', malas: ['Racional (ℚ)', 'Entero (ℤ)', 'Natural (ℕ)'], exp: 'Entero más irracional sigue siendo irracional.' },
  ]);

  const lado5 = entero(2, 5);
  const rad5 = azar([2, 3, 5]);
  const r5 = lado5 * lado5 * rad5;

  return [
    {
      id: `real1-${a1}-${b1}-${rad1}`,
      tipo: 'numero',
      etiqueta: 'Producto en ℝ',
      pregunta: `Calcula ${a1}√${rad1} · ${b1}√${rad1}.`,
      respuesta: r1,
      metodo: `Multiplica los enteros (${a1} · ${b1}) y aparte multiplica las raíces (√${rad1} · √${rad1} = ${rad1}).`,
      explicacion: `${a1} · ${b1} · ${rad1} = ${r1}.`,
    },
    {
      id: `real2-${rad2}-${k2}`,
      tipo: 'numero',
      etiqueta: 'Suma por diferencia',
      pregunta: `Calcula (√${rad2} + ${k2})(√${rad2} − ${k2}).`,
      respuesta: r2,
      metodo: `Aplica (a + b)(a − b) = a² − b² con a = √${rad2} y b = ${k2}.`,
      explicacion: `(√${rad2})² − ${k2}² = ${rad2} − ${k2 * k2} = ${r2}.`,
    },
    {
      id: `real3-${conjCaso.num}`,
      tipo: 'alternativas',
      etiqueta: 'Conjuntos numéricos',
      pregunta: `¿Cuál es el conjunto más pequeño al que pertenece ${conjCaso.num}?`,
      opciones: barajar([conjCaso.correcta, ...conjCaso.malas]),
      correcta: conjCaso.correcta,
      metodo: 'Recuerda ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ, y que I reúne las raíces inexactas y π.',
      explicacion: conjCaso.exp,
    },
    {
      id: `real4-${clausuraCaso.expr}`,
      tipo: 'alternativas',
      etiqueta: 'Clausura en ℝ',
      pregunta: `El resultado de ${clausuraCaso.expr} es un número…`,
      opciones: barajar([clausuraCaso.correcta, ...clausuraCaso.malas]),
      correcta: clausuraCaso.correcta,
      metodo: 'Simplifica la expresión primero: si la raíz desaparece o da 0, es racional.',
      explicacion: clausuraCaso.exp,
    },
    {
      id: `real5-${lado5}-${rad5}`,
      tipo: 'numero',
      etiqueta: 'Estilo PAES',
      pregunta: `Un cuadrado tiene lado ${lado5}√${rad5} cm. ¿Cuántos cm² mide su área?`,
      respuesta: r5,
      metodo: `Eleva al cuadrado ambos factores del lado: (${lado5}√${rad5})² = ${lado5}² · (√${rad5})².`,
      explicacion: `Área = ${lado5 * lado5} · ${rad5} = ${r5} cm².`,
    },
  ];
}

function generarLogaritmos(): EjercicioExtra[] {
  const defCaso = azar([
    { base: '2', arg: 16, r: 4 },
    { base: '2', arg: 32, r: 5 },
    { base: '3', arg: 27, r: 3 },
    { base: '3', arg: 81, r: 4 },
    { base: '4', arg: 64, r: 3 },
    { base: '5', arg: 125, r: 3 },
  ]);

  const exp10 = entero(2, 5);
  const val10 = 10 ** exp10;

  const prodCaso = azar([
    {
      expr: 'log₆(4) + log₆(9)',
      correcta: '2',
      malas: ['3', '6', '13'],
      exp: 'log₆(4 · 9) = log₆(36) = 2 porque 6² = 36.',
    },
    {
      expr: 'log₂(4) + log₂(8)',
      correcta: '5',
      malas: ['6', '12', '3'],
      exp: 'log₂(4 · 8) = log₂(32) = 5 (o 2 + 3 = 5).',
    },
    {
      expr: 'log₁₀(20) + log₁₀(5)',
      correcta: '2',
      malas: ['25', '10', '3'],
      exp: 'log₁₀(20 · 5) = log₁₀(100) = 2.',
    },
    {
      expr: 'log₃(18) − log₃(2)',
      correcta: '2',
      malas: ['9', '3', '16'],
      exp: 'log₃(18 ÷ 2) = log₃(9) = 2 porque 3² = 9.',
    },
  ]);

  const propCaso = azar([
    {
      pregunta: '¿Cuánto vale log₂(1/8)?',
      correcta: '−3',
      malas: ['3', '−4', '1/3'],
      exp: '2⁻³ = 1/8, así que log₂(1/8) = −3.',
    },
    {
      pregunta: '¿Cuánto vale log₅(1) + log₄(4)?',
      correcta: '1',
      malas: ['0', '2', '5'],
      exp: 'log₅(1) = 0 y log₄(4) = 1; su suma es 1.',
    },
    {
      pregunta: 'Si log(x) = 3, ¿cuánto vale log(x²)?',
      correcta: '6',
      malas: ['9', '5', '8'],
      exp: 'Por propiedad de la potencia: log(x²) = 2 · log(x) = 2 · 3 = 6.',
    },
    {
      pregunta: '¿Cuál de estas expresiones NO existe en ℝ?',
      correcta: 'log₃(−9)',
      malas: ['log₃(1)', 'log₂(1/4)', 'log(100)'],
      exp: 'El argumento de un logaritmo siempre debe ser estrictamente positivo (> 0).',
    },
  ]);

  const expDb = azar([3, 4, 5, 6]);
  const iDb = 10 ** expDb;
  const rDb = 10 * expDb;

  return [
    {
      id: `log1-${defCaso.base}-${defCaso.arg}`,
      tipo: 'numero',
      etiqueta: 'Definición de logaritmo',
      pregunta: `Calcula log_${defCaso.base}(${defCaso.arg}).`,
      respuesta: defCaso.r,
      metodo: `Pregúntate a qué exponente debes elevar ${defCaso.base} para obtener ${defCaso.arg}.`,
      explicacion: `${defCaso.base}^${defCaso.r} = ${defCaso.arg}, por lo tanto log_${defCaso.base}(${defCaso.arg}) = ${defCaso.r}.`,
    },
    {
      id: `log2-${exp10}`,
      tipo: 'numero',
      etiqueta: 'Logaritmo base 10',
      pregunta: `Calcula log(${val10.toLocaleString('es-CL')}).`,
      respuesta: exp10,
      metodo: `Sin base escrita es base 10. Cuenta cuántos ceros tiene ${val10.toLocaleString('es-CL')} para saber el exponente de 10.`,
      explicacion: `10^${exp10} = ${val10.toLocaleString('es-CL')}, así que log(${val10.toLocaleString('es-CL')}) = ${exp10}.`,
    },
    {
      id: `log3-${prodCaso.expr}`,
      tipo: 'alternativas',
      etiqueta: 'Propiedades de logaritmos',
      pregunta: `¿Cuál es el valor exacto de ${prodCaso.expr}?`,
      opciones: barajar([prodCaso.correcta, ...prodCaso.malas]),
      correcta: prodCaso.correcta,
      metodo: 'Suma de logaritmos de igual base multiplica argumentos; resta los divide.',
      explicacion: prodCaso.exp,
    },
    {
      id: `log4-${propCaso.pregunta}`,
      tipo: 'alternativas',
      etiqueta: 'Dominio y reglas clave',
      pregunta: propCaso.pregunta,
      opciones: barajar([propCaso.correcta, ...propCaso.malas]),
      correcta: propCaso.correcta,
      metodo: 'Aplica la definición de logaritmo y recuerda que el argumento debe ser positivo.',
      explicacion: propCaso.exp,
    },
    {
      id: `log5-${expDb}`,
      tipo: 'numero',
      etiqueta: 'Estilo PAES · Decibeles',
      pregunta: `En la fórmula L = 10 · log(I), si I = ${iDb.toLocaleString('es-CL')}, ¿cuántos decibeles mide L?`,
      respuesta: rDb,
      metodo: `Primero halla log(${iDb.toLocaleString('es-CL')}) contando los ceros, y luego multiplica por 10.`,
      explicacion: `log(${iDb.toLocaleString('es-CL')}) = ${expDb}, así que L = 10 · ${expDb} = ${rDb} dB.`,
    },
  ];
}

function generarFinanciera(): EjercicioExtra[] {
  const pesos = (n: number) => `$${n.toLocaleString('es-CL')}`;
  const dec = (pct: number) => `0,${String(pct).padStart(2, '0')}`;
  const coma = (n: number) => String(n).replace('.', ',');

  // 1. Interés simple: monto total (capital múltiplo de 100.000 → resultado entero).
  const c1 = azar([100000, 200000, 300000, 400000, 500000]);
  const r1 = azar([1, 2, 3, 4, 5]);
  const n1 = entero(2, 6);
  const i1 = (c1 * r1 * n1) / 100;
  const m1 = c1 + i1;

  // 2. Interés compuesto a 2 años, calculado año a año para que sea exacto.
  const c2 = azar([100000, 200000, 300000, 400000, 500000]);
  const r2 = azar([5, 10, 20]);
  const a1 = c2 + (c2 * r2) / 100;
  const m2 = a1 + (a1 * r2) / 100;

  // 3. Concepto: tasa a decimal, unidad de tiempo, CAE o variaciones sucesivas.
  const tipo3 = azar(['decimal', 'unidad', 'cae', 'sucesivos'] as const);
  let tercero: EjercicioExtra;
  if (tipo3 === 'decimal') {
    const p = azar([3, 4, 6, 7, 8, 9]);
    const correcta = dec(p);
    tercero = {
      id: `fin3-dec-${p}`,
      tipo: 'alternativas',
      etiqueta: 'Tasa a decimal',
      pregunta: `Una tasa de ${p}% se usa en la fórmula. ¿Qué valor tiene r?`,
      opciones: barajar([correcta, String(p), `0,${p}`, `1,0${p}`]),
      correcta,
      metodo: 'Divide el porcentaje por 100: «por ciento» significa «de cada 100».',
      explicacion: `${p}% = ${p}/100 = ${correcta}.`,
    };
  } else if (tipo3 === 'unidad') {
    const anios = azar([1, 2, 3]);
    const correcta = String(anios * 12);
    tercero = {
      id: `fin3-uni-${anios}`,
      tipo: 'alternativas',
      etiqueta: 'Tasa y tiempo',
      pregunta: `Un crédito cobra 2% mensual durante ${anios} ${anios === 1 ? 'año' : 'años'}. ¿Qué valor de n usas en la fórmula?`,
      opciones: barajar([correcta, String(anios), String(anios * 365), String(anios * 30)]),
      correcta,
      metodo: 'La tasa y el tiempo van en la misma unidad. Si la tasa es mensual, cuenta el tiempo en meses.',
      explicacion: `La tasa es mensual, así que n se cuenta en meses: ${anios} × 12 = ${correcta}.`,
    };
  } else if (tipo3 === 'cae') {
    const caes = barajar([18, 22, 26]);
    const bancos = ['Banco A', 'Banco B', 'Banco C'].map((b, i) => `${b} (CAE ${caes[i]}%)`);
    const correcta = bancos[caes.indexOf(18)];
    tercero = {
      id: `fin3-cae-${caes.join('-')}`,
      tipo: 'alternativas',
      etiqueta: 'Comparar con CAE',
      pregunta: 'Tres bancos ofrecen el mismo crédito de $500.000 a 12 meses. ¿Cuál conviene?',
      opciones: [...bancos, 'Da lo mismo, el CAE no cambia el costo'],
      correcta,
      metodo: 'El CAE resume el costo de un crédito en un año (tasa, comisiones y seguros). Compara los números.',
      explicacion: `Conviene el de menor CAE: ${correcta}. Menor CAE = crédito más barato.`,
    };
  } else {
    const caso = azar([
      { precio: 50000, p: 20, final: 48000 },
      { precio: 100000, p: 10, final: 99000 },
      { precio: 80000, p: 50, final: 60000 },
    ]);
    const correcta = pesos(caso.final);
    tercero = {
      id: `fin3-suc-${caso.precio}-${caso.p}`,
      tipo: 'alternativas',
      etiqueta: 'Sube y baja',
      pregunta: `Un producto de ${pesos(caso.precio)} sube ${caso.p}% y después baja ${caso.p}%. ¿Cuánto cuesta al final?`,
      opciones: barajar([
        correcta,
        pesos(caso.precio),
        pesos(caso.precio + (caso.precio * caso.p) / 100),
        pesos(caso.precio - (caso.precio * caso.p) / 100),
      ]),
      correcta,
      metodo: 'Primero aplica la subida. Después calcula la bajada sobre el precio nuevo, no sobre el original.',
      explicacion: `${pesos(caso.precio)} × ${coma(1 + caso.p / 100)} × ${coma(1 - caso.p / 100)} = ${correcta}. Subir y bajar el mismo % no se compensa.`,
    };
  }

  // 4. Comparar créditos: B tiene el doble de cuotas y una cuota algo mayor que la mitad de A.
  const nA = azar([6, 10, 12]);
  const vA = azar([50000, 60000, 70000]);
  const nB = nA * 2;
  const vB = vA / 2 + azar([5000, 8000, 10000]);
  const tA = nA * vA;
  const tB = nB * vB;

  // 5. Solo el interés, con tasa mensual y tiempo en años.
  const c5 = azar([200000, 300000, 400000, 500000, 600000]);
  const r5 = azar([1, 2, 3]);
  const anios5 = azar([1, 2]);
  const i5 = (c5 * r5 * 12 * anios5) / 100;

  return [
    {
      id: `fin1-${c1}-${r1}-${n1}`,
      tipo: 'numero',
      etiqueta: 'Interés simple',
      pregunta: `Pides ${pesos(c1)} al ${r1}% mensual con interés simple y los devuelves en ${n1} meses. ¿Cuántos pesos devuelves en total?`,
      respuesta: m1,
      metodo: `Interés de un mes: ${r1}% de ${pesos(c1)}. Multiplícalo por ${n1} meses y súmalo al capital.`,
      explicacion: `Interés: ${c1.toLocaleString('es-CL')} × ${dec(r1)} × ${n1} = ${pesos(i1)}. Total: ${pesos(c1)} + ${pesos(i1)} = ${pesos(m1)}.`,
    },
    {
      id: `fin2-${c2}-${r2}`,
      tipo: 'numero',
      etiqueta: 'Interés compuesto',
      pregunta: `Depositas ${pesos(c2)} al ${r2}% anual con interés compuesto. ¿Cuántos pesos tienes al final del año 2?`,
      respuesta: m2,
      metodo: `Año 1: suma el ${r2}% de ${pesos(c2)}. Año 2: suma el ${r2}% del monto nuevo, no del inicial.`,
      explicacion: `Año 1: ${pesos(c2)} + ${pesos(a1 - c2)} = ${pesos(a1)}. Año 2: ${pesos(a1)} + ${pesos(m2 - a1)} = ${pesos(m2)}.`,
    },
    tercero,
    {
      id: `fin4-${nA}-${vA}-${vB}`,
      tipo: 'numero',
      etiqueta: 'Comparar créditos',
      pregunta: `Por el mismo préstamo, la Oferta A cobra ${nA} cuotas de ${pesos(vA)} y la B, ${nB} cuotas de ${pesos(vB)}. ¿Cuántos pesos más pagas en total con la B?`,
      respuesta: tB - tA,
      metodo: 'Calcula el total de cada oferta (cuotas × valor de la cuota) y resta B − A.',
      explicacion: `A: ${nA} × ${pesos(vA)} = ${pesos(tA)}. B: ${nB} × ${pesos(vB)} = ${pesos(tB)}. Diferencia: ${pesos(tB - tA)}, aunque la cuota de B sea más baja.`,
    },
    {
      id: `fin5-${c5}-${r5}-${anios5}`,
      tipo: 'numero',
      etiqueta: 'Tasa mensual, tiempo en años',
      pregunta: `Un préstamo de ${pesos(c5)} cobra ${r5}% mensual de interés simple durante ${anios5} ${anios5 === 1 ? 'año' : 'años'}. ¿Cuántos pesos de interés se pagan?`,
      respuesta: i5,
      metodo: 'La tasa es mensual: pasa el tiempo a meses. Interés = capital × tasa × meses (sin sumar el capital).',
      explicacion: `${anios5} × 12 = ${anios5 * 12} meses. Interés: ${c5.toLocaleString('es-CL')} × ${dec(r5)} × ${anios5 * 12} = ${pesos(i5)}.`,
    },
  ];
}

function generarEcuaciones(): EjercicioExtra[] {
  // 1. ax + b = c (dos pasos)
  const a1 = entero(2, 6);
  const x1 = entero(2, 9);
  const b1 = entero(1, 12);
  const c1 = a1 * x1 + b1;

  // 2. x en ambos lados: ax + b = cx + d
  const x2 = entero(2, 8);
  const a2 = entero(4, 7);
  const c2 = entero(1, a2 - 2);
  const b2 = entero(1, 9);
  const d2 = (a2 - c2) * x2 + b2;

  // 3. Paréntesis: k(x − m) = r
  const k3 = entero(2, 5);
  const m3 = entero(1, 6);
  const x3 = m3 + entero(1, 8);
  const r3 = k3 * (x3 - m3);

  // 4. Concepto: casos especiales o plantear desde una frase
  let cuarto: EjercicioExtra;
  if (azar(['casos', 'plantear'] as const) === 'casos') {
    const tipo = azar(['una', 'infinitas', 'ninguna'] as const);
    const k = entero(2, 5);
    const m = entero(1, 6);
    let ecuacion: string;
    let explicacion: string;
    if (tipo === 'infinitas') {
      ecuacion = `${k}(x + ${m}) = ${k}x + ${k * m}`;
      explicacion = `Al distribuir queda ${k}x + ${k * m} = ${k}x + ${k * m}: los dos lados son iguales para cualquier x (0 = 0). Tiene infinitas soluciones.`;
    } else if (tipo === 'ninguna') {
      const otro = k * m + entero(1, 5);
      ecuacion = `${k}(x + ${m}) = ${k}x + ${otro}`;
      explicacion = `Al distribuir queda ${k}x + ${k * m} = ${k}x + ${otro}. Al quitar ${k}x de los dos lados queda ${k * m} = ${otro}, que es falso: no tiene solución.`;
    } else {
      const x = entero(1, 6);
      const otroCoef = k + entero(1, 3);
      const d = k * x + k * m - otroCoef * x;
      ecuacion = d === 0 ? `${k}(x + ${m}) = ${otroCoef}x` : `${k}(x + ${m}) = ${otroCoef}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}`;
      explicacion = `Las x no se cancelan (${k}x y ${otroCoef}x), así que queda un solo valor: x = ${x}.`;
    }
    const correcta = tipo === 'una' ? 'Una solución' : tipo === 'infinitas' ? 'Infinitas soluciones' : 'Ninguna solución';
    cuarto = {
      id: `ec4-c-${tipo}-${k}-${m}`,
      tipo: 'alternativas',
      etiqueta: 'Casos especiales',
      pregunta: `¿Cuántas soluciones tiene ${ecuacion}?`,
      opciones: ['Una solución', 'Infinitas soluciones', 'Ninguna solución'],
      correcta,
      metodo: 'Distribuye y quita las x de los dos lados. Si queda algo siempre verdadero (como 0 = 0), son infinitas; si queda algo falso (como 3 = 8), ninguna.',
      explicacion,
    };
  } else {
    const frases = [
      { frase: 'El doble de un número, disminuido en 3, es 11', c: '2x − 3 = 11', malas: ['2(x − 3) = 11', '2x + 3 = 11', 'x − 6 = 11'] },
      { frase: 'Un número aumentado en 7 es igual a 15', c: 'x + 7 = 15', malas: ['7x = 15', 'x = 15 + 7', 'x + 15 = 7'] },
      { frase: 'El triple de un número, más 4, es 25', c: '3x + 4 = 25', malas: ['3(x + 4) = 25', '4x + 3 = 25', 'x + 12 = 25'] },
      { frase: 'La mitad de un número, más 6, es 10', c: 'x/2 + 6 = 10', malas: ['(x + 6)/2 = 10', '2x + 6 = 10', 'x + 3 = 10'] },
    ];
    const f = azar(frases);
    cuarto = {
      id: `ec4-p-${f.c}`,
      tipo: 'alternativas',
      etiqueta: 'Plantear',
      pregunta: `Si x es el número, ¿qué ecuación representa «${f.frase}»?`,
      opciones: barajar([f.c, ...f.malas]),
      correcta: f.c,
      metodo: 'Traduce por partes y en orden: el número es x; «doble» o «triple» multiplica a x; «aumentado» suma; «disminuido» resta; «es» es el signo =.',
      explicacion: `«${f.frase}» se escribe ${f.c}.`,
    };
  }

  // 5. Fracción: x/k + b = c
  const k5 = entero(2, 5);
  const q5 = entero(2, 9);
  const b5 = entero(1, 8);
  const x5 = k5 * q5;
  const c5 = q5 + b5;

  return [
    {
      id: `ec1-${a1}-${b1}-${c1}`,
      tipo: 'numero',
      etiqueta: 'Dos pasos',
      pregunta: `Resuelve ${a1}x + ${b1} = ${c1}. ¿Cuánto vale x?`,
      respuesta: x1,
      metodo: `Quita el + ${b1} de los dos lados y después divide los dos lados por ${a1}.`,
      explicacion: `${a1}x = ${c1} − ${b1} = ${a1 * x1}, entonces x = ${a1 * x1} ÷ ${a1} = ${x1}. Comprobación: ${a1} · ${x1} + ${b1} = ${c1}.`,
    },
    {
      id: `ec2-${a2}-${b2}-${c2}-${d2}`,
      tipo: 'numero',
      etiqueta: 'x en los dos lados',
      pregunta: `Resuelve ${a2}x + ${b2} = ${c2 === 1 ? '' : c2}x + ${d2}. ¿Cuánto vale x?`,
      respuesta: x2,
      metodo: `Quita ${c2 === 1 ? '' : c2}x de los dos lados, después el + ${b2}, y divide.`,
      explicacion: `${a2 - c2}x + ${b2} = ${d2} → ${a2 - c2}x = ${d2 - b2} → x = ${x2}. Comprobación: ${a2} · ${x2} + ${b2} = ${a2 * x2 + b2} y ${c2} · ${x2} + ${d2} = ${c2 * x2 + d2}.`,
    },
    {
      id: `ec3-${k3}-${m3}-${r3}`,
      tipo: 'numero',
      etiqueta: 'Con paréntesis',
      pregunta: `Resuelve ${k3}(x − ${m3}) = ${r3}. ¿Cuánto vale x?`,
      respuesta: x3,
      metodo: `Divide los dos lados por ${k3} (o distribuye) y después suma ${m3} a los dos lados.`,
      explicacion: `x − ${m3} = ${r3} ÷ ${k3} = ${x3 - m3}, entonces x = ${x3 - m3} + ${m3} = ${x3}. Comprobación: ${k3} · (${x3} − ${m3}) = ${r3}.`,
    },
    cuarto,
    {
      id: `ec5-${k5}-${b5}-${c5}`,
      tipo: 'numero',
      etiqueta: 'Con fracción',
      pregunta: `Resuelve x/${k5} + ${b5} = ${c5}. ¿Cuánto vale x?`,
      respuesta: x5,
      metodo: `Quita el + ${b5} de los dos lados y después multiplica los dos lados por ${k5}.`,
      explicacion: `x/${k5} = ${c5} − ${b5} = ${q5}, entonces x = ${q5} · ${k5} = ${x5}. Comprobación: ${x5}/${k5} + ${b5} = ${q5} + ${b5} = ${c5}.`,
    },
  ];
}

/** «ax + b» con signos tipográficos: coeficiente 1 → x, constante 0 se omite. */
function fmtLineal(a: number, b: number): string {
  const termX = a === 1 ? 'x' : a === -1 ? '−x' : `${fmtNeg(a)}x`;
  if (b === 0) return termX;
  return `${termX} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
}

function generarExpresionesAlgebraicas(): EjercicioExtra[] {
  // 1. Traducir, clasificar o plantear en contexto (cambia en cada tanda)
  const traducciones = [
    { frase: 'El doble de un número, aumentado en 7', c: '2x + 7', malas: ['2(x + 7)', 'x² + 7', '7x + 2'] },
    { frase: 'El triple de un número, disminuido en 2', c: '3x − 2', malas: ['3(x − 2)', 'x³ − 2', '2 − 3x'] },
    { frase: 'La mitad de un número, más 5', c: 'x/2 + 5', malas: ['(x + 5)/2', '2x + 5', 'x − 5/2'] },
    { frase: 'El cuadrado de un número, menos 4', c: 'x² − 4', malas: ['(x − 4)²', '2x − 4', '4 − x²'] },
    { frase: 'El doble de la suma de un número y 3', c: '2(x + 3)', malas: ['2x + 3', 'x² + 3', '2 + x + 3'] },
  ];
  const clasificaciones = [
    { expr: '5x', c: 'Monomio (1 término)' },
    { expr: 'x + 3', c: 'Binomio (2 términos)' },
    { expr: 'x² + 4x + 4', c: 'Trinomio (3 términos)' },
    { expr: '2x³ − x² + 5x − 1', c: 'Polinomio de 4 términos' },
  ];
  const tipo1 = azar(['traducir', 'clasificar', 'contexto'] as const);
  let primero: EjercicioExtra;
  if (tipo1 === 'traducir') {
    const t = azar(traducciones);
    primero = {
      id: `alg1-t-${t.c}`,
      tipo: 'alternativas',
      etiqueta: 'Traducir al álgebra',
      pregunta: `Si x es el número, ¿cómo se escribe «${t.frase}»?`,
      opciones: barajar([t.c, ...t.malas]),
      correcta: t.c,
      metodo: 'Llama x al número y traduce cada parte en orden: «doble» es 2x, «aumentado en» es sumar, «disminuido en» es restar.',
      explicacion: `«${t.frase}» se escribe ${t.c}.`,
    };
  } else if (tipo1 === 'clasificar') {
    const k = azar(clasificaciones);
    primero = {
      id: `alg1-c-${k.expr}`,
      tipo: 'alternativas',
      etiqueta: 'Monomio, binomio o polinomio',
      pregunta: `¿Cómo se clasifica la expresión ${k.expr}?`,
      opciones: barajar(clasificaciones.map((o) => o.c)),
      correcta: k.c,
      metodo: 'Cuenta los términos: cada parte separada por un + o un − es un término.',
      explicacion: `${k.expr} es un ${k.c.charAt(0).toLowerCase()}${k.c.slice(1)}.`,
    };
  } else {
    const precio = azar([2500, 3000, 3500, 4000, 4500]);
    const cargo = azar([800, 1000, 1200, 1500]);
    const n = entero(2, 5);
    const fmt = (v: number) => `$${v.toLocaleString('es-CL')}`;
    primero = {
      id: `alg1-x-${precio}-${cargo}-${n}`,
      tipo: 'numero',
      etiqueta: 'Expresión en contexto',
      pregunta: `Una entrada al cine cuesta ${fmt(precio)} y la compra online cobra un cargo fijo de ${fmt(cargo)}. El costo es ${precio.toLocaleString('es-CL')}x + ${cargo.toLocaleString('es-CL')}. ¿Cuántos pesos pagas por ${n} entradas?`,
      respuesta: precio * n + cargo,
      metodo: `Reemplaza x por ${n}: multiplica el precio por ${n} y suma el cargo fijo una sola vez.`,
      explicacion: `${precio.toLocaleString('es-CL')} · ${n} + ${cargo.toLocaleString('es-CL')} = ${(precio * n).toLocaleString('es-CL')} + ${cargo.toLocaleString('es-CL')} = ${fmt(precio * n + cargo)}.`,
    };
  }

  // 2. Restar expresiones: el menos cambia todos los signos del paréntesis
  const a = entero(4, 9);
  const c = entero(1, a - 1);
  const b = entero(1, 9);
  const d = entero(1, 9);
  const restaCorrecta = fmtLineal(a - c, b + d);
  const resta: EjercicioExtra = {
    id: `alg2-${a}-${b}-${c}-${d}`,
    tipo: 'alternativas',
    etiqueta: 'Restar con paréntesis',
    pregunta: `Reduce (${fmtLineal(a, b)}) − (${fmtLineal(c, -d)}).`,
    opciones: barajar([restaCorrecta, fmtLineal(a - c, b - d), fmtLineal(a + c, b + d), fmtLineal(a - c, -(b + d))]),
    correcta: restaCorrecta,
    metodo: 'El menos antes del segundo paréntesis cambia el signo de cada término de adentro. Después junta las x y los números.',
    explicacion: `${fmtLineal(a, b)} − ${c === 1 ? 'x' : `${c}x`} + ${d} = ${restaCorrecta}.`,
  };

  // 3. Distributiva con número negativo
  const k = entero(2, 6);
  const m = entero(2, 9);
  const distributiva: EjercicioExtra = {
    id: `alg3-${k}-${m}`,
    tipo: 'numero',
    etiqueta: 'Distributiva con signo',
    pregunta: `Desarrolla −${k}(x − ${m}). ¿Qué número queda sin x?`,
    respuesta: k * m,
    permitirNegativo: true,
    metodo: `Multiplica −${k} por cada término de adentro. Ojo: (−${k}) · (−${m}) es menos por menos.`,
    explicacion: `−${k} · x = −${k}x y (−${k}) · (−${m}) = +${k * m}. Resultado: −${k}x + ${k * m}.`,
  };

  // 4. Producto notable o factorización
  const tipo4 = azar(['cuadrado', 'suma-dif', 'factorizar'] as const);
  let cuarto: EjercicioExtra;
  if (tipo4 === 'cuadrado') {
    const p = entero(3, 7);
    const ok = `x² + ${2 * p}x + ${p * p}`;
    cuarto = {
      id: `alg4-c-${p}`,
      tipo: 'alternativas',
      etiqueta: 'Producto notable',
      pregunta: `¿Cuál es el desarrollo de (x + ${p})²?`,
      opciones: barajar([ok, `x² + ${p * p}`, `x² + ${p}x + ${p * p}`, `x² + ${2 * p}x + ${2 * p}`]),
      correcta: ok,
      metodo: '(a + b)² = a² + 2ab + b². No basta con elevar cada término: falta el término del medio 2ab.',
      explicacion: `(x + ${p})² = x² + 2 · x · ${p} + ${p}² = ${ok}.`,
    };
  } else if (tipo4 === 'suma-dif') {
    const p = entero(2, 9);
    const ok = `x² − ${p * p}`;
    cuarto = {
      id: `alg4-s-${p}`,
      tipo: 'alternativas',
      etiqueta: 'Suma por diferencia',
      pregunta: `¿Cuál es el resultado de (x + ${p})(x − ${p})?`,
      opciones: barajar([ok, `x² + ${p * p}`, `x² − ${2 * p}x + ${p * p}`, `x² − ${p}`]),
      correcta: ok,
      metodo: '(a + b)(a − b) = a² − b²: los términos del medio se cancelan.',
      explicacion: `x · x − ${p}x + ${p}x − ${p * p} = ${ok}. Los términos con x se anulan.`,
    };
  } else {
    const [p, q] = barajar([2, 3, 4, 5, 6]).slice(0, 2).sort((u, v) => u - v);
    const ok = `(x + ${p})(x + ${q})`;
    cuarto = {
      id: `alg4-f-${p}-${q}`,
      tipo: 'alternativas',
      etiqueta: 'Factorizar',
      pregunta: `Factoriza x² + ${p + q}x + ${p * q}.`,
      opciones: barajar([ok, `(x + 1)(x + ${p * q})`, `(x − ${p})(x − ${q})`, `(x + ${p + q})(x + ${p * q})`]),
      correcta: ok,
      metodo: `Busca dos números que multiplicados den ${p * q} y sumados den ${p + q}.`,
      explicacion: `${p} · ${q} = ${p * q} y ${p} + ${q} = ${p + q}, entonces x² + ${p + q}x + ${p * q} = ${ok}.`,
    };
  }

  // 5. Evaluar con un valor negativo (la trampa PAES)
  const xv = -entero(1, 3);
  const ca = entero(2, 3);
  const cb = entero(1, 5);
  const cc = entero(1, 6);
  const valor = ca * xv * xv - cb * xv + cc;
  const evaluar: EjercicioExtra = {
    id: `alg5-${xv}-${ca}-${cb}-${cc}`,
    tipo: 'numero',
    etiqueta: 'Evaluar',
    pregunta: `Si x = −${-xv}, ¿cuánto vale ${ca}x² − ${cb === 1 ? '' : cb}x + ${cc}?`,
    respuesta: valor,
    permitirNegativo: true,
    metodo: `Reemplaza x por (−${-xv}) con paréntesis. (−${-xv})² es positivo, y −${cb === 1 ? '' : cb}x con x negativo se vuelve suma.`,
    explicacion: `${ca} · (−${-xv})² − ${cb} · (−${-xv}) + ${cc} = ${ca * xv * xv} + ${-cb * xv} + ${cc} = ${valor}.`,
  };

  return [primero, resta, distributiva, cuarto, evaluar];
}

function generarNotacionCientifica(): EjercicioExtra[] {
  const grandeCaso = azar([
    { texto: '720.000', coef: '7,2', exp: 5 },
    { texto: '8.300.000', coef: '8,3', exp: 6 },
    { texto: '45.000', coef: '4,5', exp: 4 },
    { texto: '61.000.000', coef: '6,1', exp: 7 },
  ]);

  const peqCaso = azar([
    { dec: '0,004', coef: '4', c: '4 · 10⁻³', malas: ['4 · 10⁻²', '4 · 10³', '0,4 · 10⁻²'] },
    { dec: '0,00075', coef: '7,5', c: '7,5 · 10⁻⁴', malas: ['7,5 · 10⁻³', '7,5 · 10⁴', '75 · 10⁻⁵'] },
    { dec: '0,00009', coef: '9', c: '9 · 10⁻⁵', malas: ['9 · 10⁻⁴', '9 · 10⁵', '0,9 · 10⁻⁴'] },
  ]);

  const a3 = azar([2, 3, 4]);
  const b3 = azar([2, 2]);
  const e1 = entero(2, 5);
  const e2 = entero(3, 6);
  const prodExp = e1 + e2;

  const dCoef = azar([6, 8, 9]);
  const divPor = dCoef === 9 ? 3 : 2;
  const eTop = entero(6, 9);
  const eBot = entero(2, 4);
  const divRes = `${dCoef / divPor} · 10^${eTop - eBot}`;

  const ajusteCaso = azar([
    { c1: 4, e1: 3, c2: 5, e2: 4, coefFinal: '2', expFinal: 8, prod: 20, sumaExp: 7 },
    { c1: 5, e1: 2, c2: 6, e2: 5, coefFinal: '3', expFinal: 8, prod: 30, sumaExp: 7 },
    { c1: 3, e1: 4, c2: 5, e2: 3, coefFinal: '1,5', expFinal: 8, prod: 15, sumaExp: 7 },
    { c1: 6, e1: 3, c2: 4, e2: 2, coefFinal: '2,4', expFinal: 6, prod: 24, sumaExp: 5 },
  ]);

  return [
    {
      id: `not1-${grandeCaso.texto}`,
      tipo: 'numero',
      etiqueta: 'Número grande',
      pregunta: `Si escribes ${grandeCaso.texto} en notación científica como ${grandeCaso.coef} · 10ⁿ, ¿cuánto vale n?`,
      respuesta: grandeCaso.exp,
      metodo: `Cuenta cuántos lugares se mueve la coma hacia la izquierda desde el final hasta quedar en ${grandeCaso.coef}.`,
      explicacion: `${grandeCaso.texto} = ${grandeCaso.coef} · 10^${grandeCaso.exp} (la coma se movió ${grandeCaso.exp} lugares).`,
    },
    {
      id: `not2-${peqCaso.dec}`,
      tipo: 'alternativas',
      etiqueta: 'Número pequeño',
      pregunta: `¿Cómo se escribe ${peqCaso.dec} en notación científica correcta?`,
      opciones: barajar([peqCaso.c, ...peqCaso.malas]),
      correcta: peqCaso.c,
      metodo: 'Mueve la coma a la derecha hasta dejar una cifra del 1 al 9 antes de la coma y pon exponente negativo.',
      explicacion: `${peqCaso.dec} = ${peqCaso.c}.`,
    },
    {
      id: `not3-${a3}-${e1}-${e2}`,
      tipo: 'numero',
      etiqueta: 'Multiplicación',
      pregunta: `Al multiplicar (${a3} · 10^${e1}) · (${b3} · 10^${e2}) queda ${a3 * b3} · 10ⁿ. ¿Cuánto vale n?`,
      respuesta: prodExp,
      metodo: 'Al multiplicar potencias de 10, suma sus exponentes.',
      explicacion: `Como ${a3 * b3} ya está entre 1 y 10, el exponente es simplemente ${e1} + ${e2} = ${prodExp}.`,
    },
    {
      id: `not4-${dCoef}-${eTop}-${eBot}`,
      tipo: 'alternativas',
      etiqueta: 'División',
      pregunta: `¿Cuál es el resultado de (${dCoef} · 10^${eTop}) ÷ (${divPor} · 10^${eBot})?`,
      opciones: barajar([
        divRes,
        `${dCoef / divPor} · 10^${eTop + eBot}`,
        `${dCoef - divPor} · 10^${eTop - eBot}`,
        `${dCoef * divPor} · 10^${eTop - eBot}`,
      ]),
      correcta: divRes,
      metodo: `Divide los coeficientes (${dCoef} ÷ ${divPor}) y resta los exponentes (${eTop} − ${eBot}).`,
      explicacion: `${dCoef} ÷ ${divPor} = ${dCoef / divPor} y 10^${eTop} ÷ 10^${eBot} = 10^${eTop - eBot}.`,
    },
    {
      id: `not5-${ajusteCaso.c1}-${ajusteCaso.c2}-${ajusteCaso.e1}`,
      tipo: 'numero',
      etiqueta: 'Multiplicar y ajustar',
      pregunta: `Al resolver (${ajusteCaso.c1} · 10^${ajusteCaso.e1}) · (${ajusteCaso.c2} · 10^${ajusteCaso.e2}) y ajustarlo a ${ajusteCaso.coefFinal} · 10ⁿ, ¿cuánto vale n?`,
      respuesta: ajusteCaso.expFinal,
      metodo: `Multiplica ${ajusteCaso.c1} · ${ajusteCaso.c2} = ${ajusteCaso.prod}, suma ${ajusteCaso.e1} + ${ajusteCaso.e2} y suma 1 más al exponente al ajustar ${ajusteCaso.prod} → ${ajusteCaso.coefFinal}.`,
      explicacion: `${ajusteCaso.prod} · 10^${ajusteCaso.sumaExp} = ${ajusteCaso.coefFinal} · 10^${ajusteCaso.expFinal}, así que n = ${ajusteCaso.expFinal}.`,
    },
  ];
}

function generarProporcionalidad(): EjercicioExtra[] {
  const pesos = (n: number) => `$${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

  // 1. Directa: precio por unidad fijo
  const cosa = azar(['cuadernos', 'kilos de manzanas', 'entradas al cine', 'litros de jugo'] as const);
  const u1 = azar([300, 450, 500, 600, 800, 1200, 1500] as const);
  const a1 = entero(2, 6);
  let b1 = entero(2, 12);
  while (b1 === a1) b1 = entero(2, 12);

  // 2. Inversa: obreros y días para el mismo muro
  let t2 = 0;
  let m2 = 0;
  let divisores: number[] = [];
  while (!divisores.length) {
    t2 = entero(2, 12);
    m2 = entero(2, 8);
    const total = m2 * t2;
    divisores = Array.from({ length: 11 }, (_, i) => i + 2).filter((d) => total % d === 0 && d !== m2 && total / d >= 2);
  }
  const total2 = m2 * t2;
  const n2 = azar(divisores);
  const d2 = total2 / n2;

  // 3. Identificar el tipo de relación
  const situaciones = [
    { t: 'La cantidad de cuadernos que compras y lo que pagas', c: 'Directa', e: 'Si compras el doble de cuadernos, pagas el doble: las dos suben juntas.' },
    { t: 'La velocidad de un auto y el tiempo que demora en el mismo trayecto', c: 'Inversa', e: 'Al doble de velocidad, el mismo trayecto toma la mitad del tiempo: velocidad × tiempo es constante.' },
    { t: 'Las llaves abiertas y el tiempo que tarda en llenarse un estanque', c: 'Inversa', e: 'Con el doble de llaves, el mismo estanque se llena en la mitad del tiempo.' },
    { t: 'Los minutos que habla por teléfono y lo que cobra un plan por minuto', c: 'Directa', e: 'El doble de minutos cuesta el doble: el cobro por minuto es constante.' },
    { t: 'La edad de una persona y su estatura', c: 'No es proporcional', e: 'Al doble de edad no se tiene el doble (ni la mitad) de estatura: no hay una regla fija.' },
    { t: 'El lado de un cuadrado y su área', c: 'No es proporcional', e: 'Si el lado se duplica, el área se multiplica por 4, no por 2: crecen juntas, pero no en proporción.' },
  ];
  const s3 = azar(situaciones);

  // 4. Tabla con un valor faltante
  let cuarto: EjercicioExtra;
  if (azar(['directa', 'inversa'] as const) === 'directa') {
    const k = entero(2, 9);
    const xs = barajar([1, 2, 3, 4, 5, 6, 8, 10]).slice(0, 3).sort((x, y) => x - y);
    cuarto = {
      id: `pr4-d-${k}-${xs.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Tabla directa',
      pregunta: `x e y son directamente proporcionales. Si x = ${xs[0]} → y = ${k * xs[0]} y x = ${xs[1]} → y = ${k * xs[1]}, ¿cuánto vale y cuando x = ${xs[2]}?`,
      respuesta: k * xs[2],
      metodo: 'En la directa, y ÷ x da siempre lo mismo. Calcula ese cociente con una pareja conocida y úsalo con la nueva x.',
      explicacion: `y ÷ x = ${k * xs[0]} ÷ ${xs[0]} = ${k}. Entonces y = ${k} · ${xs[2]} = ${k * xs[2]}.`,
    };
  } else {
    const K = azar([24, 36, 48, 60, 72] as const);
    const divs = [2, 3, 4, 6, 8, 12].filter((d) => K % d === 0 && K / d >= 2);
    const xs = barajar(divs).slice(0, 3).sort((x, y) => x - y);
    cuarto = {
      id: `pr4-i-${K}-${xs.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Tabla inversa',
      pregunta: `x e y son inversamente proporcionales. Si x = ${xs[0]} → y = ${K / xs[0]} y x = ${xs[1]} → y = ${K / xs[1]}, ¿cuánto vale y cuando x = ${xs[2]}?`,
      respuesta: K / xs[2],
      metodo: 'En la inversa, x · y da siempre lo mismo. Calcula ese producto con una pareja conocida y divídelo por la nueva x.',
      explicacion: `x · y = ${xs[0]} · ${K / xs[0]} = ${K}. Entonces y = ${K} ÷ ${xs[2]} = ${K / xs[2]}.`,
    };
  }

  // 5. Compuesta: máquinas, horas y producción
  const r5 = entero(2, 12);
  const m5 = entero(2, 5);
  const h5 = entero(2, 6);
  let mm5 = entero(2, 8);
  let hh5 = entero(2, 8);
  while (mm5 === m5 && hh5 === h5) {
    mm5 = entero(2, 8);
    hh5 = entero(2, 8);
  }
  const q5 = r5 * m5 * h5;

  return [
    {
      id: `pr1-${u1}-${a1}-${b1}`,
      tipo: 'numero',
      etiqueta: 'Directa',
      pregunta: `${a1} ${cosa} cuestan ${pesos(a1 * u1)}. ¿Cuántos pesos cuestan ${b1} ${cosa}?`,
      respuesta: b1 * u1,
      metodo: `Es directa: más ${cosa}, más precio. Calcula primero el precio de 1 y después el de ${b1}.`,
      explicacion: `${pesos(a1 * u1)} ÷ ${a1} = ${pesos(u1)} cada uno; ${pesos(u1)} × ${b1} = ${pesos(b1 * u1)}.`,
    },
    {
      id: `pr2-${n2}-${d2}-${m2}`,
      tipo: 'numero',
      etiqueta: 'Inversa',
      pregunta: `${n2} obreros construyen un muro en ${d2} días. Al mismo ritmo, ¿cuántos días tardan ${m2} obreros en el mismo muro?`,
      respuesta: t2,
      metodo: 'Es inversa: con más obreros se termina antes. El producto obreros × días (el trabajo total) no cambia.',
      explicacion: `${n2} × ${d2} = ${total2} días de trabajo; ${total2} ÷ ${m2} = ${t2} días. Comprobación: ${m2} × ${t2} = ${total2}.`,
    },
    {
      id: `pr3-${s3.t}`,
      tipo: 'alternativas',
      etiqueta: '¿Qué relación es?',
      pregunta: `${s3.t}. ¿Qué tipo de relación tienen?`,
      opciones: ['Directa', 'Inversa', 'No es proporcional'],
      correcta: s3.c,
      metodo: 'Haz la prueba del doble: si una se duplica y la otra también, es directa; si la otra se reduce a la mitad, es inversa; si no pasa ninguna de las dos, no es proporcional.',
      explicacion: s3.e,
    },
    cuarto,
    {
      id: `pr5-${r5}-${m5}-${h5}-${mm5}-${hh5}`,
      tipo: 'numero',
      etiqueta: 'Compuesta',
      pregunta: `${m5} máquinas llenan ${q5} botellas en ${h5} horas. Al mismo ritmo, ¿cuántas botellas llenan ${mm5} máquinas en ${hh5} horas?`,
      respuesta: r5 * mm5 * hh5,
      metodo: 'Más máquinas, más botellas; más horas, más botellas: las dos son directas. Calcula lo que llena 1 máquina en 1 hora.',
      explicacion: `${q5} ÷ ${m5} ÷ ${h5} = ${r5} botellas por máquina y por hora; ${r5} × ${mm5} × ${hh5} = ${r5 * mm5 * hh5}.`,
    },
  ];
}

/**
 * L15 · Función Cuadrática: x del vértice (doble negativo), hacia dónde abre o corte con el eje y,
 * simetría de los cortes o forma canónica, cortes con el eje x y un problema de máximo.
 */
function generarCuadratica(): EjercicioExtra[] {
  const term = (n: number, txt: string, primero = false) =>
    n === 0 ? '' : `${n < 0 ? (primero ? '−' : ' − ') : primero ? '' : ' + '}${Math.abs(n) === 1 && txt ? '' : Math.abs(n)}${txt}`;
  const poli = (a: number, b: number, c: number) => `${term(a, 'x²', true)}${term(b, 'x')}${term(c, '')}`;
  const par = (n: number) => (n < 0 ? `(${fmtNeg(n)})` : String(n));

  // 1. x del vértice, con el doble negativo
  const a1 = azar([1, 2, -1, -2, 3] as const);
  const xv1 = azar([-4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const b1 = -2 * a1 * xv1;
  const c1 = entero(-6, 8);
  const ejercicio1: EjercicioExtra = {
    id: `cu1-${a1}-${b1}-${c1}`,
    tipo: 'numero',
    etiqueta: 'x del vértice',
    pregunta: `¿Cuál es la x del vértice de f(x) = ${poli(a1, b1, c1)}?`,
    respuesta: xv1,
    permitirNegativo: true,
    metodo: 'Usa xᵥ = −b / 2a. El − de adelante cambia el signo de b: si b es negativo, queda positivo.',
    explicacion: `a = ${fmtNeg(a1)} y b = ${fmtNeg(b1)}: xᵥ = −${par(b1)} / (2 · ${par(a1)}) = ${fmtNeg(-b1)} / ${par(2 * a1)} = ${fmtNeg(xv1)}.`,
  };

  // 2. Hacia dónde abre (con el término x² fuera de lugar a veces) o corte con el eje y
  let ejercicio2: EjercicioExtra;
  if (azar(['abre', 'cortey'] as const) === 'abre') {
    const a2 = azar([-4, -3, -2, -1, 1, 2, 3, 4]);
    const b2 = entero(-6, 6);
    const c2 = azar([-9, -5, -3, -1, 2, 4, 7, 10]);
    // A veces el término con x² va al final, para que no se lea el primer signo por costumbre.
    const alFinal = azar([true, false]);
    const formula2 = alFinal ? `${c2 < 0 ? '−' : ''}${Math.abs(c2)}${term(b2, 'x')}${term(a2, 'x²')}` : poli(a2, b2, c2);
    const opciones2 = ['Abre hacia arriba y tiene un mínimo', 'Abre hacia arriba y tiene un máximo', 'Abre hacia abajo y tiene un máximo', 'Abre hacia abajo y tiene un mínimo'];
    const correcta2 = a2 > 0 ? opciones2[0] : opciones2[2];
    ejercicio2 = {
      id: `cu2-abre-${a2}-${b2}-${c2}-${alFinal}`,
      tipo: 'alternativas',
      etiqueta: 'Hacia dónde abre',
      pregunta: `¿Qué describe la parábola de f(x) = ${formula2}?`,
      opciones: barajar(opciones2),
      correcta: correcta2,
      metodo: 'Busca el término con x², esté donde esté. Su número es a: positivo abre hacia arriba (mínimo); negativo, hacia abajo (máximo).',
      explicacion: `El término con x² es ${term(a2, 'x²', true)}: a = ${fmtNeg(a2)}${a2 > 0 ? ' > 0, abre hacia arriba y el vértice es un mínimo' : ' < 0, abre hacia abajo y el vértice es un máximo'}. b y c no deciden esto.`,
    };
  } else {
    let a2 = 1;
    let xv2 = 0;
    let k2 = 0;
    let c2 = 0;
    let opciones2: string[] = [];
    do {
      a2 = azar([1, -1, 2]);
      xv2 = azar([-3, -2, -1, 1, 2, 3, 4]);
      k2 = entero(-8, 8);
      c2 = a2 * xv2 * xv2 + k2;
      opciones2 = [`(0, ${fmtNeg(c2)})`, `(${fmtNeg(c2)}, 0)`, `(${fmtNeg(xv2)}, ${fmtNeg(k2)})`, `(0, ${fmtNeg(-2 * a2 * xv2)})`];
    } while (c2 === 0 || new Set(opciones2).size < 4);
    const b2 = -2 * a2 * xv2;
    ejercicio2 = {
      id: `cu2-cortey-${a2}-${b2}-${c2}`,
      tipo: 'alternativas',
      etiqueta: 'Corte con el eje y',
      pregunta: `¿En qué punto corta el eje y la parábola f(x) = ${poli(a2, b2, c2)}?`,
      opciones: barajar(opciones2),
      correcta: opciones2[0],
      metodo: 'El eje y es donde x = 0. Reemplaza x = 0: los términos con x se anulan y queda c.',
      explicacion: `f(0) = ${fmtNeg(c2)} = c, así que el corte es (0, ${fmtNeg(c2)}). (${fmtNeg(xv2)}, ${fmtNeg(k2)}) es el vértice, otro punto.`,
    };
  }

  // 3. Simetría de los cortes o forma canónica
  let ejercicio3: EjercicioExtra;
  if (azar(['simetria', 'canonica'] as const) === 'simetria') {
    const h3 = entero(-3, 4);
    const d3 = entero(1, 5);
    ejercicio3 = {
      id: `cu3-sim-${h3}-${d3}`,
      tipo: 'numero',
      etiqueta: 'Cortes en espejo',
      pregunta: `Una parábola tiene su eje de simetría en x = ${fmtNeg(h3)} y corta el eje x en x = ${fmtNeg(h3 - d3)}. ¿En qué x está el otro corte?`,
      respuesta: h3 + d3,
      permitirNegativo: true,
      metodo: 'Los dos cortes están a la misma distancia del eje, uno a cada lado.',
      explicacion: `${fmtNeg(h3 - d3)} está ${d3} a la izquierda del eje x = ${fmtNeg(h3)}. El otro corte queda ${d3} a la derecha: ${fmtNeg(h3)} + ${d3} = ${fmtNeg(h3 + d3)}.`,
    };
  } else {
    const h3 = azar([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
    const k3 = entero(-5, 5);
    ejercicio3 = {
      id: `cu3-can-${h3}-${k3}`,
      tipo: 'numero',
      etiqueta: 'Forma canónica',
      pregunta: `¿Cuál es la x del vértice de y = (x ${h3 > 0 ? '−' : '+'} ${Math.abs(h3)})²${k3 === 0 ? '' : ` ${k3 > 0 ? '+' : '−'} ${Math.abs(k3)}`}?`,
      respuesta: h3,
      permitirNegativo: true,
      metodo: 'En y = (x − h)² + k el vértice es (h, k): el número del paréntesis aparece con el signo contrario.',
      explicacion: `El paréntesis vale cero cuando x = ${fmtNeg(h3)}: el vértice es (${fmtNeg(h3)}, ${fmtNeg(k3)}).`,
    };
  }

  // 4. Cortes con el eje x: cuántos (discriminante) o el corte mayor
  let ejercicio4: EjercicioExtra;
  if (azar(['cuantos', 'mayor'] as const) === 'cuantos') {
    const tipo4 = azar(['dos', 'uno', 'ninguno'] as const);
    let b4: number;
    let c4: number;
    if (tipo4 === 'uno') {
      const r = azar([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      b4 = -2 * r;
      c4 = r * r;
    } else if (tipo4 === 'dos') {
      const r1 = entero(-5, 1);
      const r2 = r1 + entero(1, 6);
      b4 = -(r1 + r2);
      c4 = r1 * r2;
    } else {
      b4 = 2 * entero(-3, 3);
      c4 = (b4 * b4) / 4 + entero(1, 6);
    }
    const delta4 = b4 * b4 - 4 * c4;
    ejercicio4 = {
      id: `cu4-cuantos-${b4}-${c4}`,
      tipo: 'alternativas',
      etiqueta: 'Cuántos cortes',
      pregunta: `¿En cuántos puntos corta el eje x la parábola y = ${poli(1, b4, c4)}?`,
      opciones: ['0', '1', '2'],
      correcta: delta4 > 0 ? '2' : delta4 === 0 ? '1' : '0',
      metodo: 'Calcula Δ = b² − 4ac: positivo → 2 cortes, cero → 1, negativo → ninguno.',
      explicacion: `Δ = ${par(b4)}² − 4 · 1 · ${par(c4)} = ${b4 * b4} ${c4 < 0 ? '+' : '−'} ${Math.abs(4 * c4)} = ${fmtNeg(delta4)}: ${delta4 > 0 ? 'dos cortes' : delta4 === 0 ? 'un solo corte (el vértice toca el eje)' : 'no corta el eje x'}.`,
    };
  } else {
    const r1 = entero(-5, 4);
    const r2 = r1 + entero(1, 6);
    const b4 = -(r1 + r2);
    const c4 = r1 * r2;
    ejercicio4 = {
      id: `cu4-mayor-${r1}-${r2}`,
      tipo: 'numero',
      etiqueta: 'Cortes con el eje x',
      pregunta: `La parábola f(x) = ${poli(1, b4, c4)} corta el eje x en dos puntos. ¿Cuál es la x del corte mayor?`,
      respuesta: r2,
      permitirNegativo: true,
      metodo: `Resuelve f(x) = 0: busca dos números que multiplicados den ${fmtNeg(c4)} y sumados den ${fmtNeg(b4)}. Cada factor (x − r) se anula en x = r.`,
      explicacion: `f(x) = (x ${r1 > 0 ? '−' : '+'} ${Math.abs(r1)})(x ${r2 > 0 ? '−' : '+'} ${Math.abs(r2)})${r1 === 0 ? ' (con x − 0 = x)' : ''}: se anula en x = ${fmtNeg(r1)} y x = ${fmtNeg(r2)}. El mayor es ${fmtNeg(r2)}.`,
    };
  }

  // 5. Problema de máximo: altura de una pelota o área de un corral
  let ejercicio5: EjercicioExtra;
  if (azar(['pelota', 'corral'] as const) === 'pelota') {
    const t5 = entero(1, 4);
    const b5 = 10 * t5;
    const h5 = -5 * t5 * t5 + b5 * t5;
    ejercicio5 = {
      id: `cu5-pelota-${b5}`,
      tipo: 'numero',
      etiqueta: 'Altura máxima',
      pregunta: `Una pelota sube con altura h(t) = −5t² + ${b5}t metros. ¿Cuál es su altura máxima?`,
      respuesta: h5,
      metodo: 'a = −5 < 0: abre hacia abajo y el máximo está en el vértice, t = −b/2a. Después calcula h en ese tiempo.',
      explicacion: `t = −${b5} / (2 · (−5)) = ${t5} s. h(${t5}) = −5 · ${t5 * t5} + ${b5} · ${t5} = ${fmtNeg(-5 * t5 * t5)} + ${b5 * t5} = ${h5} m.`,
    };
  } else {
    const lado5 = entero(4, 15);
    const malla5 = 4 * lado5;
    const mitad5 = malla5 / 2;
    ejercicio5 = {
      id: `cu5-corral-${malla5}`,
      tipo: 'numero',
      etiqueta: 'Área máxima',
      pregunta: `Con ${malla5} m de malla se cerca un corral rectangular. Si un lado mide x, el área es A(x) = x(${mitad5} − x). ¿Cuál es el área máxima, en m²?`,
      respuesta: lado5 * lado5,
      metodo: `Expande: A(x) = −x² + ${mitad5}x, que abre hacia abajo. El máximo está en el vértice x = −b/2a.`,
      explicacion: `xᵥ = −${mitad5} / (2 · (−1)) = ${lado5}. A(${lado5}) = ${lado5} · (${mitad5} − ${lado5}) = ${lado5} · ${lado5} = ${lado5 * lado5} m²: un cuadrado.`,
    };
  }

  return [ejercicio1, ejercicio2, ejercicio3, ejercicio4, ejercicio5];
}

/** L16 · Función Exponencial: evaluar, crece o decrece, lineal o exponencial, igualar bases y valor inicial o base. */
function generarFuncionExponencial(): EjercicioExtra[] {
  const miles = (n: number) => n.toLocaleString('es-CL');
  const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const sup = (n: number) => String(n).split('').map((d) => SUP[d] ?? d).join('');

  // 1. Evaluar: primero se eleva, después se multiplica
  let a1 = 2;
  let b1 = 2;
  let x1 = 2;
  do {
    a1 = azar([2, 3, 4, 5, 6, 10]);
    b1 = azar([2, 3]);
    x1 = entero(2, 5);
  } while (a1 * b1 ** x1 > 3000);
  const y1 = a1 * b1 ** x1;

  // 2. Crece o decrece según la base
  const [b2, crece2] = azar([
    ['2', true], ['3', true], ['5', true], ['3/2', true], ['1,5', true],
    ['1/2', false], ['1/3', false], ['2/5', false], ['0,8', false],
  ] as const);
  const a2 = azar([1, 2, 4, 5, 10, 100]);
  const conParentesis = /[/,]/.test(b2);
  const opciones2 = ['Crece, porque b > 1', 'Decrece, porque 0 < b < 1', 'Crece, porque a > 0', 'Decrece, porque b es menor que a'];

  // 3. ¿Lineal o exponencial? desde una tabla
  const esExp3 = azar([true, false]);
  const a3 = azar([1, 2, 3, 5]);
  const b3 = azar([2, 3]);
  const v03 = entero(1, 9);
  const d3 = entero(2, 6);
  const valores3 = [0, 1, 2, 3].map((x) => (esExp3 ? a3 * b3 ** x : v03 + d3 * x));
  const correcta3 = esExp3 ? `Exponencial: se multiplica por ${b3}` : `Lineal: se suma ${d3}`;
  const otra3 = esExp3
    ? `Lineal: se suma ${valores3[1] - valores3[0]}`
    : `Exponencial: se multiplica por ${valores3[1] % valores3[0] === 0 ? valores3[1] / valores3[0] : `${valores3[1]}/${valores3[0]}`}`;

  // 4. Ecuación igualando bases (resultado entero)
  let p4 = 2;
  let m4 = 1;
  let k4 = 0;
  let x4 = 1;
  let n4 = 1;
  do {
    p4 = azar([2, 3]);
    m4 = p4 === 2 ? azar([1, 2, 3]) : azar([1, 2]);
    k4 = azar([0, 1]);
    x4 = entero(1, 4);
    n4 = m4 * (x4 + k4);
  } while (p4 ** n4 > (p4 === 2 ? 1024 : 729) || n4 < 2);
  const expo4 = k4 ? 'ˣ⁺¹' : 'ˣ';
  const izq4 = m4 === 1 ? `x${k4 ? ' + 1' : ''}` : `${m4}${k4 ? '(x + 1)' : 'x'}`;

  // 5. Valor inicial o base
  let ejercicio5: EjercicioExtra;
  if (azar(['inicial', 'base'] as const) === 'inicial') {
    let b5 = 2;
    let h5 = 1;
    let a5 = 2;
    do {
      b5 = azar([2, 3]);
      h5 = entero(1, 3);
      a5 = entero(2, 30);
    } while (a5 * b5 ** h5 > 2000);
    const v5 = a5 * b5 ** h5;
    ejercicio5 = {
      id: `ex16-inicial-${a5}-${b5}-${h5}`, tipo: 'numero', etiqueta: 'Valor inicial',
      pregunta: `Una población se ${b5 === 2 ? 'duplica' : 'triplica'} cada hora. A ${h5 === 1 ? 'la 1 hora' : `las ${h5} horas`} hay ${miles(v5)}. ¿Cuántas había al inicio?`,
      respuesta: a5,
      metodo: `Escribe a · ${b5}${sup(h5)} = ${miles(v5)} y despeja a dividiendo.`,
      explicacion: `${b5}${sup(h5)} = ${b5 ** h5}, así que a = ${miles(v5)} ÷ ${b5 ** h5} = ${a5}.`,
    };
  } else {
    const a5 = azar([1, 2, 3, 5, 10]);
    const b5 = azar([2, 3, 4, 5]);
    const k5 = entero(1, 3);
    const f1 = a5 * b5 ** k5;
    const f2 = a5 * b5 ** (k5 + 1);
    ejercicio5 = {
      id: `ex16-base-${a5}-${b5}-${k5}`, tipo: 'numero', etiqueta: 'La base',
      pregunta: `En una función exponencial f(x) = a · bˣ se sabe que f(${k5}) = ${miles(f1)} y f(${k5 + 1}) = ${miles(f2)}. ¿Cuánto vale b?`,
      respuesta: b5,
      metodo: 'Al avanzar 1 en x, el valor se multiplica por b: divide el valor siguiente por el anterior.',
      explicacion: `b = f(${k5 + 1}) ÷ f(${k5}) = ${miles(f2)} ÷ ${miles(f1)} = ${b5}.`,
    };
  }

  return [
    {
      id: `ex16-evaluar-${a1}-${b1}-${x1}`, tipo: 'numero', etiqueta: 'Evaluar',
      pregunta: `Si f(x) = ${a1} · ${b1}ˣ, ¿cuánto vale f(${x1})?`,
      respuesta: y1,
      metodo: 'Reemplaza x, calcula primero la potencia y después multiplica por el número de adelante.',
      explicacion: `f(${x1}) = ${a1} · ${b1}${sup(x1)} = ${a1} · ${b1 ** x1} = ${miles(y1)}.`,
    },
    {
      id: `ex16-crece-${a2}-${b2}`, tipo: 'alternativas', etiqueta: 'Crece o decrece',
      pregunta: `¿Cómo se comporta f(x) = ${a2} · ${conParentesis ? `(${b2})` : b2}ˣ?`,
      opciones: barajar(opciones2),
      correcta: crece2 ? opciones2[0] : opciones2[1],
      metodo: 'Mira solo la base b: si es mayor que 1 crece; si está entre 0 y 1, decrece. a no decide esto.',
      explicacion: `b = ${b2} ${crece2 ? 'es mayor que 1: crece' : 'está entre 0 y 1: decrece'}. El valor de a solo dice dónde parte.`,
    },
    {
      id: `ex16-tabla-${valores3.join('-')}`, tipo: 'alternativas', etiqueta: '¿Lineal o exponencial?',
      pregunta: `Para x = 0, 1, 2 y 3 una función vale ${valores3.join(', ')}. ¿Qué tipo de función es?`,
      opciones: barajar([correcta3, otra3, 'Ninguna: no sigue un patrón']),
      correcta: correcta3,
      metodo: 'Revisa todos los saltos: ¿se suma siempre lo mismo o se multiplica siempre por lo mismo?',
      explicacion: esExp3
        ? `Cada valor es el anterior por ${b3}: ${valores3.join(' → ')}. Las restas no son iguales (${valores3[1] - valores3[0]}, ${valores3[2] - valores3[1]}…), así que no es lineal.`
        : `Cada valor es el anterior más ${d3}: ${valores3.join(' → ')}. Los cocientes no son iguales, así que no es exponencial.`,
    },
    {
      id: `ex16-ecuacion-${p4}-${m4}-${k4}-${x4}`, tipo: 'numero', etiqueta: 'Igualar bases',
      pregunta: `Resuelve ${p4 ** m4}${expo4} = ${miles(p4 ** n4)}.`,
      respuesta: x4,
      metodo: `Escribe los dos lados como potencias de ${p4} y compara los exponentes.`,
      explicacion: `${m4 === 1 ? '' : `${p4 ** m4} = ${p4}${sup(m4)} y `}${miles(p4 ** n4)} = ${p4}${sup(n4)}. Igualando exponentes: ${izq4} = ${n4}, así que x = ${x4}.`,
    },
    ejercicio5,
  ];
}

/** L17 · Función Potencia: evaluar, forma o dominio, signo con base negativa, potencia o exponencial / agrandar, y leer a. */
function generarFuncionPotencia(): EjercicioExtra[] {
  const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const sup = (n: number) => String(n).split('').map((d) => SUP[d] ?? d).join('');
  const coef = (a: number) => (a === 1 ? '' : a === -1 ? '−' : fmtNeg(a));
  const par = (x: number) => (x < 0 ? `(${fmtNeg(x)})` : String(x));

  // 1. Evaluar con base negativa o positiva
  let a1 = 2;
  let n1 = 2;
  let x1 = 2;
  do {
    a1 = azar([-3, -2, -1, 2, 3, 4]);
    n1 = azar([2, 3, 4]);
    x1 = azar([-3, -2, -1, 2, 3]);
  } while (Math.abs(a1 * x1 ** n1) > 400);
  const p1 = x1 ** n1;
  const y1 = a1 * p1;

  // 2. Forma según n, o dominio
  let ejercicio2: EjercicioExtra;
  if (azar(['forma', 'dominio'] as const) === 'forma') {
    const n2 = azar([2, 3, 4, 5, -1, -2]);
    const a2 = azar([1, 2, 3]);
    const formas = [
      'Forma de U, simétrica respecto al eje y',
      'Forma de S, simétrica respecto al origen',
      'Dos ramas en cuadrantes opuestos',
      'Dos ramas, ambas sobre el eje x',
    ];
    const indice2 = n2 > 0 ? (n2 % 2 === 0 ? 0 : 1) : n2 === -1 ? 2 : 3;
    ejercicio2 = {
      id: `ex17-forma-${a2}-${n2}`, tipo: 'alternativas', etiqueta: 'Forma de la curva',
      pregunta: `¿Qué forma tiene la gráfica de f(x) = ${coef(a2)}x${sup(n2)}?`,
      opciones: barajar([...formas]),
      correcta: formas[indice2],
      metodo: 'Mira el exponente: ¿es positivo o negativo? ¿Es par o impar?',
      explicacion: n2 > 0
        ? `n = ${n2} es ${n2 % 2 === 0 ? 'par: f(−x) = f(x), forma de U' : 'impar: f(−x) = −f(x), forma de S'}.`
        : `n = ${fmtNeg(n2)} es negativo: x pasa al denominador y la curva tiene dos ramas. ${n2 === -1 ? 'Como es impar, las ramas van en cuadrantes opuestos.' : 'Como es par, x² siempre es positivo y las dos ramas quedan sobre el eje x.'}`,
    };
  } else {
    const n2 = azar([2, 3, 4, -1, -2, -3]);
    const a2 = azar([1, 2, 5]);
    const dominios = ['Todos los números reales', 'Todos los reales excepto el 0', 'Solo los reales positivos', 'Solo los reales mayores o iguales a 0'];
    ejercicio2 = {
      id: `ex17-dominio-${a2}-${n2}`, tipo: 'alternativas', etiqueta: 'Dominio',
      pregunta: `¿Cuál es el dominio de f(x) = ${coef(a2)}x${sup(n2)}?`,
      opciones: barajar([...dominios]),
      correcta: dominios[n2 > 0 ? 0 : 1],
      metodo: '¿Hay algún valor de x con el que no se pueda calcular? Recuerda que un exponente negativo manda la x al denominador.',
      explicacion: n2 > 0
        ? `Con n = ${n2} positivo, cualquier número se puede elevar a ${n2}: el dominio son todos los reales (también los negativos y el 0).`
        : `x${sup(n2)} = 1/x${n2 === -1 ? '' : sup(-n2)}: en x = 0 se dividiría por 0, así que el 0 queda fuera. Los negativos sí sirven.`,
    };
  }

  // 3. Signo con base negativa: f(−k) o la trampa −k²
  let ejercicio3: EjercicioExtra;
  if (azar(['parentesis', 'trampa'] as const) === 'parentesis') {
    let n3 = 2;
    let k3 = 2;
    do {
      n3 = azar([2, 3, 4]);
      k3 = azar([2, 3, 4, 5]);
    } while (k3 ** n3 === k3 * n3 || k3 ** n3 > 625);
    const v3 = (-k3) ** n3;
    ejercicio3 = {
      id: `ex17-signo-${k3}-${n3}`, tipo: 'alternativas', etiqueta: 'Base negativa',
      pregunta: `Si f(x) = x${sup(n3)}, ¿cuánto vale f(${fmtNeg(-k3)})?`,
      opciones: barajar([fmtNeg(v3), fmtNeg(-v3), fmtNeg(k3 * n3), fmtNeg(-k3 * n3)]),
      correcta: fmtNeg(v3),
      metodo: 'Reemplaza con paréntesis: (−k)ⁿ. Los − se anulan de a dos.',
      explicacion: `f(${fmtNeg(-k3)}) = (${fmtNeg(-k3)})${sup(n3)} = ${fmtNeg(v3)}: el exponente ${n3} es ${n3 % 2 === 0 ? 'par, los − se anulan todos y queda positivo' : 'impar, queda un − suelto y el resultado es negativo'}.`,
    };
  } else {
    let n3 = 2;
    let k3 = 3;
    do {
      n3 = azar([2, 4]);
      k3 = azar([2, 3, 4, 5]);
    } while (k3 ** n3 === k3 * n3 || k3 ** n3 > 625);
    const v3 = k3 ** n3;
    ejercicio3 = {
      id: `ex17-trampa-${k3}-${n3}`, tipo: 'alternativas', etiqueta: 'Ojo con el paréntesis',
      pregunta: `¿Cuánto vale −${k3}${sup(n3)}?`,
      opciones: barajar([fmtNeg(-v3), fmtNeg(v3), fmtNeg(-k3 * n3), fmtNeg(k3 * n3)]),
      correcta: fmtNeg(-v3),
      metodo: 'Sin paréntesis, el exponente afecta solo al número: primero la potencia y después el signo.',
      explicacion: `−${k3}${sup(n3)} = −(${Array.from({ length: n3 }, () => k3).join(' · ')}) = ${fmtNeg(-v3)}. En cambio (${fmtNeg(-k3)})${sup(n3)} = ${v3}.`,
    };
  }

  // 4. ¿Potencia o exponencial? / Agrandar una figura
  let ejercicio4: EjercicioExtra;
  if (azar(['tipo', 'agrandar'] as const) === 'tipo') {
    const [expr4, tipo4] = azar([
      ['5x³', 0], ['x⁻²', 0], ['2x⁴', 0], ['x⁵', 0], ['3x⁻¹', 0],
      ['3ˣ', 1], ['2 · 5ˣ', 1], ['(½)ˣ', 1], ['4 · 2ˣ', 1],
      ['3x + 2', 2], ['−2x + 1', 2],
    ] as const);
    const tipos = ['Potencia: la x está en la base', 'Exponencial: la x está en el exponente', 'Lineal: es de la forma mx + n'];
    ejercicio4 = {
      id: `ex17-tipo-${expr4}`, tipo: 'alternativas', etiqueta: '¿Potencia o exponencial?',
      pregunta: `¿Qué tipo de función es f(x) = ${expr4}?`,
      opciones: barajar([...tipos]),
      correcta: tipos[tipo4],
      metodo: 'Busca dónde está la x: ¿abajo, elevada a un número fijo, o arriba, como exponente?',
      explicacion: tipo4 === 0
        ? `En ${expr4} la x es la base y el exponente es fijo: función potencia.`
        : tipo4 === 1
          ? `En ${expr4} la x está en el exponente: función exponencial.`
          : `${expr4} es de la forma mx + n: función lineal (afín).`,
    };
  } else {
    const [figura4, medida4, magnitud4, n4] = azar([
      ['un cuadrado', 'el lado', 'el área', 2],
      ['una pizza', 'el radio', 'el área', 2],
      ['un cubo', 'la arista', 'el volumen', 3],
      ['una pelota', 'el radio', 'el volumen', 3],
    ] as const);
    const k4 = n4 === 2 ? entero(2, 5) : entero(2, 4);
    ejercicio4 = {
      id: `ex17-agrandar-${figura4}-${k4}`, tipo: 'numero', etiqueta: 'Agrandar',
      pregunta: `Si ${medida4} de ${figura4} se multiplica por ${k4}, ¿por cuánto se multiplica ${magnitud4}?`,
      respuesta: k4 ** n4,
      metodo: `${magnitud4 === 'el área' ? 'El área depende de la medida al cuadrado' : 'El volumen depende de la medida al cubo'}: (k · x)${sup(n4)} = k${sup(n4)} · x${sup(n4)}.`,
      explicacion: `${magnitud4 === 'el área' ? 'El área' : 'El volumen'} depende ${medida4 === 'el lado' ? 'del lado' : medida4 === 'el radio' ? 'del radio' : 'de la arista'} elevado a ${n4}: se multiplica por ${k4}${sup(n4)} = ${k4 ** n4}, no por ${k4}.`,
    };
  }

  // 5. Leer a desde un punto de la gráfica
  const a5 = azar([-4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const n5 = azar([2, 3]);
  const x5 = azar([2, 3]);
  const p5 = x5 ** n5;
  const v5 = a5 * p5;

  return [
    {
      id: `ex17-evaluar-${a1}-${n1}-${x1}`, tipo: 'numero', etiqueta: 'Evaluar',
      pregunta: `Si f(x) = ${coef(a1)}x${sup(n1)}, ¿cuánto vale f(${fmtNeg(x1)})?`,
      respuesta: y1,
      permitirNegativo: true,
      metodo: 'Reemplaza x entre paréntesis, calcula primero la potencia (cuidando el signo) y después multiplica por el número de adelante.',
      explicacion: `f(${fmtNeg(x1)}) = ${fmtNeg(a1)} · ${par(x1)}${sup(n1)} = ${fmtNeg(a1)} · ${par(p1)} = ${fmtNeg(y1)}.`,
    },
    ejercicio2,
    ejercicio3,
    ejercicio4,
    {
      id: `ex17-leer-a-${a5}-${n5}-${x5}`, tipo: 'numero', etiqueta: 'Encontrar a',
      pregunta: `La gráfica de f(x) = a · x${sup(n5)} pasa por el punto (${x5}, ${fmtNeg(v5)}). ¿Cuánto vale a?`,
      respuesta: a5,
      permitirNegativo: true,
      metodo: `Reemplaza el punto: ${fmtNeg(v5)} = a · ${x5}${sup(n5)}, y despeja a dividiendo.`,
      explicacion: `${x5}${sup(n5)} = ${p5}, así que a = ${fmtNeg(v5)} ÷ ${p5} = ${fmtNeg(a5)}.`,
    },
  ];
}

/** L54 · Función Logarítmica: evaluar, dominio, asíntota o punto fijo desplazados, ecuación o Richter, y crece o decrece. */
function generarFuncionLogaritmica(): EjercicioExtra[] {
  const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  const logDe = (b: number) => (b === 10 ? 'log' : `log${String(b).split('').map((d) => SUB[d] ?? d).join('')}`);
  const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const sup = (n: number) => String(n).split('').map((d) => SUP[d] ?? d).join('');
  const valor = (b: number, k: number) =>
    k >= 0 ? (b ** k).toLocaleString('es-CL') : b === 10 ? `0,${'0'.repeat(-k - 1)}1` : `1/${(b ** -k).toLocaleString('es-CL')}`;
  const arg = (h: number) => (h > 0 ? `x − ${h}` : `x + ${-h}`);
  const mas = (k: number) => (k === 0 ? '' : k > 0 ? ` + ${k}` : ` − ${-k}`);
  const punto = (x: number, y: number) => `(${fmtNeg(x)}, ${fmtNeg(y)})`;

  // 1. Evaluar logₐ(x) con resultado entero (también negativo o 0)
  let b1 = 2;
  let k1 = 1;
  do {
    b1 = azar([2, 3, 5, 10]);
    k1 = entero(-3, 5);
  } while (b1 ** Math.abs(k1) > 10000 || (b1 === 5 && k1 < -2) || (b1 === 3 && k1 < -3));
  const x1 = valor(b1, k1);

  // 2. Dominio de log(x − h) + k
  let h2 = 1;
  let k2 = 0;
  do {
    h2 = entero(-6, 7);
    k2 = entero(-3, 3);
  } while (h2 === 0 || k2 === h2 || k2 === -h2);
  const b2 = azar([2, 3, 10]);
  const dominios2 = [`x > ${fmtNeg(h2)}`, `x > ${fmtNeg(-h2)}`, k2 === 0 ? 'x > 0' : `x > ${fmtNeg(k2)}`, 'Todos los números reales'];

  // 3. Asíntota o punto fijo de logₐ(x − h) + k
  let h3 = 1;
  let k3 = 1;
  do {
    h3 = entero(-5, 6);
    k3 = entero(-3, 4);
  } while (h3 === 0 || k3 === 0 || Math.abs(h3) === Math.abs(k3));
  const b3 = azar([2, 3, 10]);
  const f3 = `${logDe(b3)}(${arg(h3)})${mas(k3)}`;
  let ejercicio3: EjercicioExtra;
  if (azar(['asintota', 'punto'] as const) === 'asintota') {
    const opciones = [`x = ${fmtNeg(h3)}`, `x = ${fmtNeg(-h3)}`, `x = ${fmtNeg(k3)}`, `y = ${fmtNeg(k3)}`];
    ejercicio3 = {
      id: `ex54-asintota-${b3}-${h3}-${k3}`, tipo: 'alternativas', etiqueta: 'Asíntota',
      pregunta: `¿Cuál es la asíntota vertical de f(x) = ${f3}?`,
      opciones: barajar(opciones),
      correcta: opciones[0],
      metodo: 'La pared está donde lo de adentro del log vale 0. Lo de afuera no la mueve.',
      explicacion: `${arg(h3)} = 0 cuando x = ${fmtNeg(h3)}: esa es la asíntota. El ${mas(k3).trim()} de afuera solo sube o baja la curva.`,
    };
  } else {
    const opciones = [punto(h3 + 1, k3), punto(1 - h3, k3), punto(h3 + 1, 0), punto(1, k3)];
    ejercicio3 = {
      id: `ex54-punto-${b3}-${h3}-${k3}`, tipo: 'alternativas', etiqueta: 'El punto (1, 0)',
      pregunta: `${logDe(b3)}(x) pasa por (1, 0). ¿Dónde queda ese punto en f(x) = ${f3}?`,
      opciones: barajar(opciones),
      correcta: opciones[0],
      metodo: 'Lo de adentro tiene que valer 1 (así el log vale 0); después suma lo de afuera.',
      explicacion: `${arg(h3)} = 1 cuando x = ${fmtNeg(h3 + 1)}. Ahí el log vale 0 y f vale 0${mas(k3)} = ${fmtNeg(k3)}: el punto es ${punto(h3 + 1, k3)}.`,
    };
  }

  // 4. Ecuación logₐ(x) = k o escala Richter
  let ejercicio4: EjercicioExtra;
  if (azar(['ecuacion', 'richter'] as const) === 'ecuacion') {
    let b4 = 2;
    let k4 = 2;
    do {
      b4 = azar([2, 3, 4, 5, 10]);
      k4 = entero(2, 5);
    } while (b4 ** k4 > 1000);
    ejercicio4 = {
      id: `ex54-ecuacion-${b4}-${k4}`, tipo: 'numero', etiqueta: 'Ecuación',
      pregunta: `Resuelve ${logDe(b4)}(x) = ${k4}.`,
      respuesta: b4 ** k4,
      metodo: `Pasa a potencia: ${logDe(b4)}(x) = ${k4} significa ${b4}${sup(k4)} = x.`,
      explicacion: `x = ${b4}${sup(k4)} = ${(b4 ** k4).toLocaleString('es-CL')}. Es positivo, así que está en el dominio.`,
    };
  } else {
    const m1 = entero(3, 6);
    const d4 = entero(1, 3);
    ejercicio4 = {
      id: `ex54-richter-${m1}-${d4}`, tipo: 'numero', etiqueta: 'Escala Richter',
      pregunta: `¿Cuántas veces más intenso es un sismo de magnitud ${m1 + d4} que uno de magnitud ${m1}?`,
      respuesta: 10 ** d4,
      metodo: 'Cada punto de la escala Richter multiplica la intensidad por 10: eleva 10 a la diferencia de magnitudes.',
      explicacion: `${m1 + d4} − ${m1} = ${d4} → 10${sup(d4)} = ${(10 ** d4).toLocaleString('es-CL')} veces. No ${d4} veces: cada punto multiplica.`,
    };
  }

  // 5. Crece o decrece según la base
  const [b5, crece5] = azar([
    ['2', true], ['3', true], ['10', true], ['5', true], ['1,5', true],
    ['½', false], ['⅓', false], ['0,2', false], ['0,8', false],
  ] as const);
  const opciones5 = [
    'Crece, porque la base es mayor que 1',
    'Decrece, porque la base está entre 0 y 1',
    'Crece, porque pasa por (1, 0)',
    'Decrece, porque los números entre 0 y 1 tienen logaritmo negativo',
  ];

  return [
    {
      id: `ex54-evaluar-${b1}-${k1}`, tipo: 'numero', etiqueta: 'Evaluar',
      pregunta: `¿Cuánto vale ${logDe(b1)}(${x1})?`,
      respuesta: k1,
      permitirNegativo: true,
      metodo: `Escríbelo como potencia: ${b1}^? = ${x1}.${k1 < 0 ? ' Si el número es menor que 1, el exponente es negativo.' : ''}`,
      explicacion: k1 === 0
        ? `${logDe(b1)}(1) = 0, porque ${b1}⁰ = 1.`
        : `${logDe(b1)}(${x1}) = ${fmtNeg(k1)}, porque ${b1}${sup(k1)} = ${x1}.`,
    },
    {
      id: `ex54-dominio-${b2}-${h2}-${k2}`, tipo: 'alternativas', etiqueta: 'Dominio',
      pregunta: `¿Cuál es el dominio de f(x) = ${logDe(b2)}(${arg(h2)})${mas(k2)}?`,
      opciones: barajar([...dominios2]),
      correcta: dominios2[0],
      metodo: 'Lo de adentro del log tiene que ser mayor que 0. Lo de afuera no cambia el dominio.',
      explicacion: `${arg(h2)} > 0 → x > ${fmtNeg(h2)}.${k2 === 0 ? '' : ` El ${mas(k2).trim()} está fuera del log: no cambia el dominio.`}`,
    },
    ejercicio3,
    ejercicio4,
    {
      id: `ex54-crece-${b5}`, tipo: 'alternativas', etiqueta: 'Crece o decrece',
      pregunta: `¿Cómo se comporta una función logarítmica de base b = ${b5}?`,
      opciones: barajar([...opciones5]),
      correcta: crece5 ? opciones5[0] : opciones5[1],
      metodo: 'Solo decide la base: si es mayor que 1, crece; si está entre 0 y 1, decrece. Todas pasan por (1, 0).',
      explicacion: `b = ${b5} ${crece5 ? 'es mayor que 1: crece' : 'está entre 0 y 1: decrece'}. Pasar por (1, 0) no dice nada: todas las logarítmicas pasan por ahí.`,
    },
  ];
}

/** L53 · Funciones Trigonométricas: máximo o mínimo, amplitud o línea media, período, b desde el período, lectura de gráfico, seno o coseno, valores notables y recorrido. */
function generarFuncionTrigonometrica(): EjercicioExtra[] {
  const coef = (a: number) => (a === 1 ? '' : a === -1 ? '−' : `${fmtNeg(a)} · `);
  const mas = (d: number) => (d === 0 ? '' : d > 0 ? ` + ${d}` : ` − ${-d}`);
  const adentro = (b: number) => (b === 1 ? 'x' : `${b}x`);
  const ola = (a: number, fn: string, b: number, d: number) => `${coef(a)}${fn}(${adentro(b)})${mas(d)}`;
  const aNoCero = (max: number) => {
    const v = entero(1, max);
    return Math.random() < 0.5 ? -v : v;
  };

  // Máximo o mínimo
  const maxMin = (): EjercicioExtra => {
    const a = aNoCero(6);
    const b = entero(1, 5);
    const d = entero(-5, 8);
    const fn = azar(['sin', 'cos']);
    const A = Math.abs(a);
    const pideMax = Math.random() < 0.5;
    return {
      id: `ex53-${pideMax ? 'max' : 'min'}-${a}-${fn}-${b}-${d}`, tipo: 'numero', etiqueta: pideMax ? 'Máximo' : 'Mínimo',
      pregunta: `¿Cuál es el valor ${pideMax ? 'máximo' : 'mínimo'} de f(x) = ${ola(a, fn, b, d)}?`,
      respuesta: pideMax ? d + A : d - A,
      permitirNegativo: true,
      metodo: `Amplitud = |a| y línea media = d. ${pideMax ? 'Máximo = d + |a|' : 'Mínimo = d − |a|'}. El número que multiplica a la x no influye.`,
      explicacion: `Amplitud |${fmtNeg(a)}| = ${A} y línea media ${fmtNeg(d)}: ${pideMax ? `máximo ${fmtNeg(d)} + ${A} = ${fmtNeg(d + A)}` : `mínimo ${fmtNeg(d)} − ${A} = ${fmtNeg(d - A)}`}.`,
    };
  };

  // Amplitud o línea media desde la ecuación
  const ampMedia = (): EjercicioExtra => {
    const a = aNoCero(9);
    const b = entero(1, 4);
    let d = 0;
    do d = entero(-6, 9);
    while (d === 0 || Math.abs(d) === Math.abs(a));
    const fn = azar(['sin', 'cos']);
    const pideAmp = Math.random() < 0.6;
    return {
      id: `ex53-${pideAmp ? 'amp' : 'media'}-${a}-${fn}-${b}-${d}`, tipo: 'numero', etiqueta: pideAmp ? 'Amplitud' : 'Línea media',
      pregunta: pideAmp
        ? `¿Cuál es la amplitud de f(x) = ${ola(a, fn, b, d)}?`
        : `¿Alrededor de qué altura oscila f(x) = ${ola(a, fn, b, d)}? Escribe el valor de su línea media.`,
      respuesta: pideAmp ? Math.abs(a) : d,
      permitirNegativo: true,
      metodo: pideAmp
        ? 'La amplitud es el número que multiplica afuera, en valor absoluto: siempre es positiva.'
        : 'La línea media es el número que se suma o se resta al final.',
      explicacion: pideAmp
        ? `Amplitud = |${fmtNeg(a)}| = ${Math.abs(a)}.${a < 0 ? ' El signo negativo solo da vuelta la ola.' : ''}`
        : `La ola oscila alrededor de y = ${fmtNeg(d)}.`,
    };
  };

  // Período con π (alternativas)
  const periodoPi = (): EjercicioExtra => {
    const [b, T, porB, entreB, bPi] = azar([
      [2, 'π', '4π', 'π/2', '2π'],
      [3, '2π/3', '6π', 'π/3', '3π'],
      [4, 'π/2', '8π', 'π/4', '4π'],
      [6, 'π/3', '12π', 'π/6', '6π'],
    ] as const);
    const a = entero(1, 5);
    const fn = azar(['sin', 'cos']);
    const opciones = [T, porB, entreB, bPi];
    return {
      id: `ex53-periodo-${a}-${fn}-${b}`, tipo: 'alternativas', etiqueta: 'Período',
      pregunta: `¿Cuál es el período de f(x) = ${ola(a, fn, b, 0)}?`,
      opciones: barajar([...opciones]),
      correcta: T,
      metodo: 'T = 2π ÷ |b|, donde b es el número que multiplica a la x. Con más b, el ciclo es más corto.',
      explicacion: `b = ${b}: T = 2π ÷ ${b} = ${T}. No es 2π · ${b} = ${porB}: con más b la ola se repite más rápido.`,
    };
  };

  // Período en unidades de tiempo (b = π/k)
  const periodoTiempo = (): EjercicioExtra => {
    const k = azar([2, 3, 4, 5, 6, 8, 10, 12]);
    const a = entero(1, 6);
    const d = entero(0, 9);
    const fn = azar(['sin', 'cos']);
    const [unidad, plural] = azar([['hora', 'horas'], ['minuto', 'minutos'], ['segundo', 'segundos']] as const);
    return {
      id: `ex53-periodo-t-${k}-${a}-${d}-${unidad}`, tipo: 'numero', etiqueta: 'Período',
      pregunta: `Un fenómeno sigue f(t) = ${coef(a)}${fn}(π/${k} · t)${mas(d)}, con t en ${plural}. ¿Cada cuántos ${plural} se repite?`,
      respuesta: 2 * k,
      metodo: `T = 2π ÷ |b| con b = π/${k}. Dividir por π/${k} es multiplicar por ${k}/π.`,
      explicacion: `T = 2π ÷ (π/${k}) = 2π · ${k}/π = ${2 * k} ${plural}. La amplitud y la línea media no cambian el período.`,
    };
  };

  // b desde el período (alternativas)
  const bDesdePeriodo = (): EjercicioExtra => {
    const T = azar([4, 6, 8, 10, 12, 24]);
    const correcta = `π/${T / 2}`;
    const opciones = [correcta, `π/${T}`, `${T / 2}π`, `${2 * T}π`];
    const [cosa, unidad] = azar([['El nivel de la marea', 'horas'], ['La temperatura media', 'meses'], ['El vaivén de una boya', 'segundos']] as const);
    return {
      id: `ex53-b-${T}-${unidad}`, tipo: 'alternativas', etiqueta: 'Despejar b',
      pregunta: `${cosa} se repite cada ${T} ${unidad}. Si se modela con f(t) = a · sin(b · t) + d, ¿cuánto vale b?`,
      opciones: barajar([...opciones]),
      correcta,
      metodo: 'Despeja b de T = 2π ÷ b: b = 2π ÷ T.',
      explicacion: `b = 2π ÷ ${T} = π/${T / 2}. Comprueba: 2π ÷ (π/${T / 2}) = ${T}.`,
    };
  };

  // Amplitud o línea media desde un gráfico
  const desdeGrafico = (): EjercicioExtra => {
    const A = entero(1, 7);
    let d = 0;
    do d = entero(-4, 8);
    while (Math.abs(d) === A);
    const C = d + A;
    const V = d - A;
    const pideAmp = Math.random() < 0.5;
    return {
      id: `ex53-grafico-${pideAmp ? 'amp' : 'media'}-${C}-${V}`, tipo: 'numero', etiqueta: 'Leer el gráfico',
      pregunta: `El gráfico de una función seno tiene sus crestas en y = ${fmtNeg(C)} y sus valles en y = ${fmtNeg(V)}. ¿Cuál es su ${pideAmp ? 'amplitud' : 'línea media'}?`,
      respuesta: pideAmp ? A : d,
      permitirNegativo: true,
      metodo: pideAmp ? 'Amplitud = (cresta − valle) ÷ 2.' : 'Línea media = (cresta + valle) ÷ 2: el promedio.',
      explicacion: pideAmp
        ? `(${fmtNeg(C)} − ${V < 0 ? `(${fmtNeg(V)})` : V}) ÷ 2 = ${2 * A} ÷ 2 = ${A}. Ojo: ${2 * A} es de cresta a valle; la amplitud es la mitad.`
        : `(${fmtNeg(C)} + ${V < 0 ? `(${fmtNeg(V)})` : V}) ÷ 2 = ${fmtNeg(2 * d)} ÷ 2 = ${fmtNeg(d)}.`,
    };
  };

  // Seno o coseno según el punto de partida
  const senoCoseno = (): EjercicioExtra => {
    const opciones = ['Seno con a positiva', 'Coseno con a positiva', 'Seno con a negativa', 'Coseno con a negativa'];
    const [i, desc, porque] = azar([
      [0, 'en su línea media y empieza a subir', 'parte en la línea media (seno) y sube (a positiva)'],
      [1, 'en su cresta (su punto más alto)', 'parte en un extremo (coseno), arriba (a positiva)'],
      [2, 'en su línea media y empieza a bajar', 'parte en la línea media (seno) y baja (a negativa)'],
      [3, 'en su valle (su punto más bajo)', 'parte en un extremo (coseno), abajo (a negativa)'],
    ] as const);
    return {
      id: `ex53-seno-coseno-${i}`, tipo: 'alternativas', etiqueta: 'Seno o coseno',
      pregunta: `Una ola de la forma a · sin(x) + d o a · cos(x) + d está, en x = 0, ${desc}. ¿Qué función es?`,
      opciones: barajar([...opciones]),
      correcta: opciones[i],
      metodo: 'En x = 0: si la ola está en su línea media es seno; si está en la cresta o en el valle, coseno. Si parte bajando o en el valle, a es negativa.',
      explicacion: `La ola ${porque}: ${opciones[i].toLowerCase()}.`,
    };
  };

  // Valores notables
  const evaluar = (): EjercicioExtra => {
    const a = aNoCero(5);
    const d = entero(-4, 6);
    const fn = azar(['sin', 'cos']);
    const j = entero(0, 3);
    const x = ['0', 'π/2', 'π', '3π/2'][j];
    const val = fn === 'sin' ? [0, 1, 0, -1][j] : [1, 0, -1, 0][j];
    const r = a * val + d;
    return {
      id: `ex53-evaluar-${a}-${fn}-${j}-${d}`, tipo: 'numero', etiqueta: 'Evaluar',
      pregunta: `Si f(x) = ${ola(a, fn, 1, d)}, ¿cuánto vale f(${x})?`,
      respuesta: r,
      permitirNegativo: true,
      metodo: 'Primero el seno o coseno (sin(0) = 0, sin(π/2) = 1, sin(π) = 0, sin(3π/2) = −1; cos(0) = 1, cos(π/2) = 0, cos(π) = −1, cos(3π/2) = 0), después multiplica y al final suma.',
      explicacion: `${fn}(${x}) = ${fmtNeg(val)}, así que f(${x}) = ${fmtNeg(a)} · ${val < 0 ? `(${fmtNeg(val)})` : val}${mas(d)} = ${fmtNeg(r)}.`,
    };
  };

  // Recorrido
  const recorrido = (): EjercicioExtra => {
    const a = aNoCero(5);
    const A = Math.abs(a);
    let d = 0;
    do d = entero(-4, 6);
    while (d === 0);
    const b = entero(1, 4);
    const fn = azar(['sin', 'cos']);
    const rango = (x: number, y: number) => `[${fmtNeg(x)}, ${fmtNeg(y)}]`;
    const correcta = rango(d - A, d + A);
    const opciones = [correcta, rango(-A, A), rango(d, d + A), rango(d - 2 * A, d + 2 * A)];
    return {
      id: `ex53-recorrido-${a}-${fn}-${b}-${d}`, tipo: 'alternativas', etiqueta: 'Recorrido',
      pregunta: `¿Cuál es el recorrido de f(x) = ${ola(a, fn, b, d)}?`,
      opciones: barajar([...opciones]),
      correcta,
      metodo: 'La ola va desde d − |a| (mínimo) hasta d + |a| (máximo).',
      explicacion: `Línea media ${fmtNeg(d)} y amplitud ${A}: de ${fmtNeg(d)} − ${A} = ${fmtNeg(d - A)} a ${fmtNeg(d)} + ${A} = ${fmtNeg(d + A)}.`,
    };
  };

  const numericos = barajar([maxMin, ampMedia, periodoTiempo, desdeGrafico, evaluar]).slice(0, 3);
  const alternativas = barajar([periodoPi, bDesdePeriodo, senoCoseno, recorrido]).slice(0, 2);
  return barajar([...numericos, ...alternativas]).map((g) => g());
}

/** L8 (conclusión del eje): un ejercicio de cada uno de cinco temas del eje elegidos al azar. */
function generarConclusionNumeros(): EjercicioExtra[] {
  const fuentes = barajar([
    generarNaturales,
    generarRacionales,
    generarOperatoria,
    generarPorcentajes,
    generarPorcentajesSucesivos,
    generarPotencias,
    generarReales,
    generarLogaritmos,
  ]).slice(0, 5);
  return fuentes.map((f, i) => {
    const e = azar(f());
    return { ...e, id: `l8-${i}-${e.id}` };
  });
}

function generarAngulos(): EjercicioExtra[] {
  // 1. Complemento o suplemento
  const tipo1 = azar(['complemento', 'suplemento'] as const);
  const a1 = tipo1 === 'complemento' ? entero(5, 17) * 5 : entero(5, 34) * 5;
  const r1 = (tipo1 === 'complemento' ? 90 : 180) - a1;

  // 2. Razón m : n entre complementarios o suplementarios
  const total2 = azar([90, 180] as const);
  const razones: [number, number][] =
    total2 === 90
      ? [[1, 2], [2, 3], [1, 5], [4, 5], [1, 4]]
      : [[1, 2], [2, 3], [1, 5], [4, 5], [7, 8], [1, 3]];
  const [m2, n2] = azar(razones);
  const x2 = total2 / (m2 + n2);
  const pideMenor = azar([true, false] as const);
  const r2 = (pideMenor ? m2 : n2) * x2;

  // 3. Paralelas: alterno (igual) o conjugado (suplementario)
  const a3 = entero(7, 16) * 5;
  const rel3 = azar(['alternos internos', 'correspondientes', 'conjugados internos'] as const);
  const r3 = rel3 === 'conjugados internos' ? 180 - a3 : a3;

  // 4. Ángulo exterior de un triángulo
  const b4 = entero(6, 14) * 5;
  const c4 = entero(6, 14) * 5;

  // 5. Opuestos por el vértice con ecuación: (k·x + p)° = (q·x + s)°
  const x5 = entero(5, 25);
  const k5 = entero(3, 6);
  const q5 = entero(1, k5 - 1);
  const p5 = entero(2, 20);
  const s5 = (k5 - q5) * x5 + p5;

  return [
    {
      id: `an1-${tipo1}-${a1}`,
      tipo: 'numero',
      etiqueta: tipo1 === 'complemento' ? 'Complemento' : 'Suplemento',
      pregunta: `¿Cuántos grados mide el ${tipo1} de un ángulo de ${a1}°?`,
      respuesta: r1,
      metodo: tipo1 === 'complemento' ? 'Complementarios suman 90°: resta a 90°.' : 'Suplementarios suman 180°: resta a 180°.',
      explicacion: `${tipo1 === 'complemento' ? 90 : 180}° − ${a1}° = ${r1}°.`,
    },
    {
      id: `an2-${total2}-${m2}-${n2}-${pideMenor}`,
      tipo: 'numero',
      etiqueta: 'Razón entre ángulos',
      pregunta: `Dos ángulos ${total2 === 90 ? 'complementarios' : 'suplementarios'} están en razón ${m2} : ${n2}. ¿Cuántos grados mide el ${pideMenor ? 'menor' : 'mayor'}?`,
      respuesta: r2,
      metodo: `Escribe los ángulos como ${m2}x y ${n2}x y súmalos: ${m2}x + ${n2}x = ${total2}°.`,
      explicacion: `${m2 + n2}x = ${total2}° → x = ${x2}°. Los ángulos miden ${m2 * x2}° y ${n2 * x2}°.`,
    },
    {
      id: `an3-${rel3}-${a3}`,
      tipo: 'numero',
      etiqueta: 'Paralelas y transversal',
      pregunta: `Dos paralelas cortadas por una transversal. Un ángulo mide ${a3}°. ¿Cuántos grados mide su ángulo ${rel3 === 'alternos internos' ? 'alterno interno' : rel3 === 'correspondientes' ? 'correspondiente' : 'conjugado interno'}?`,
      respuesta: r3,
      metodo: 'Alternos y correspondientes son iguales; los conjugados internos suman 180°.',
      explicacion: rel3 === 'conjugados internos' ? `Los conjugados suman 180°: 180° − ${a3}° = ${r3}°.` : `Los ${rel3} son iguales: ${a3}°.`,
    },
    {
      id: `an4-${b4}-${c4}`,
      tipo: 'numero',
      etiqueta: 'Ángulo exterior',
      pregunta: `En un triángulo, dos ángulos interiores miden ${b4}° y ${c4}°. ¿Cuántos grados mide el ángulo exterior adyacente al tercer ángulo?`,
      respuesta: b4 + c4,
      metodo: 'El ángulo exterior es igual a la suma de los dos interiores no adyacentes.',
      explicacion: `${b4}° + ${c4}° = ${b4 + c4}° (el tercer ángulo mide ${180 - b4 - c4}° y su suplemento es ${b4 + c4}°).`,
    },
    {
      id: `an5-${k5}-${p5}-${q5}-${s5}`,
      tipo: 'numero',
      etiqueta: 'Opuestos por el vértice',
      pregunta: `Dos ángulos opuestos por el vértice miden (${k5}x + ${p5})° y (${q5 === 1 ? '' : q5}x + ${s5})°. ¿Cuánto vale x?`,
      respuesta: x5,
      metodo: 'Los opuestos por el vértice son iguales: iguala las expresiones y despeja x.',
      explicacion: `${k5}x + ${p5} = ${q5 === 1 ? '' : q5}x + ${s5} → ${k5 - q5}x = ${s5 - p5} → x = ${x5}.`,
    },
  ];
}

function generarTriangulos(): EjercicioExtra[] {
  // 1. Tercer ángulo
  const a1 = entero(6, 16) * 5;
  const b1 = entero(4, 30 - a1 / 5) * 5;
  const r1 = 180 - a1 - b1;

  // 2. Isósceles: ángulo de la base o del vértice
  const pideBase = azar([true, false] as const);
  const base2 = entero(8, 17) * 5;
  const vertice2 = 180 - 2 * base2;

  // 3. ¿Puede existir? (desigualdad triangular)
  const x3 = entero(3, 9);
  const y3 = entero(3, 9);
  const existe = azar([true, false] as const);
  const z3 = existe ? entero(Math.abs(x3 - y3) + 1, x3 + y3 - 1) : x3 + y3 + entero(0, 3);
  const lados3 = barajar([x3, y3, z3]);

  // 4. Área con base y altura
  const b4 = entero(2, 9) * 2;
  const h4 = entero(3, 12);

  // 5. Ángulos en razón x : 2x : 3x (o similar)
  const razon5 = azar([[1, 2, 3], [1, 1, 2], [2, 3, 4], [1, 3, 5], [3, 4, 5]] as const);
  const suma5 = razon5[0] + razon5[1] + razon5[2];
  const x5 = 180 / suma5;
  const mayor5 = Math.max(...razon5) * x5;

  return [
    {
      id: `tr1-${a1}-${b1}`,
      tipo: 'numero',
      etiqueta: 'Tercer ángulo',
      pregunta: `Un triángulo tiene ángulos de ${a1}° y ${b1}°. ¿Cuántos grados mide el tercero?`,
      respuesta: r1,
      metodo: 'Los tres ángulos suman 180°: resta los dos conocidos a 180°.',
      explicacion: `180° − ${a1}° − ${b1}° = ${r1}°.`,
    },
    {
      id: `tr2-${pideBase}-${base2}`,
      tipo: 'numero',
      etiqueta: 'Isósceles',
      pregunta: pideBase
        ? `En un triángulo isósceles, el ángulo del vértice mide ${vertice2}°. ¿Cuántos grados mide cada ángulo de la base?`
        : `En un triángulo isósceles, cada ángulo de la base mide ${base2}°. ¿Cuántos grados mide el ángulo del vértice?`,
      respuesta: pideBase ? base2 : vertice2,
      metodo: 'Los dos ángulos de la base son iguales y los tres suman 180°.',
      explicacion: pideBase ? `(180° − ${vertice2}°) / 2 = ${base2}°.` : `180° − 2 · ${base2}° = ${vertice2}°.`,
    },
    {
      id: `tr3-${lados3.join('-')}`,
      tipo: 'alternativas',
      etiqueta: '¿Puede existir?',
      pregunta: `¿Se puede formar un triángulo con lados de ${lados3[0]}, ${lados3[1]} y ${lados3[2]} cm?`,
      opciones: ['Sí', 'No'],
      correcta: existe ? 'Sí' : 'No',
      metodo: 'Ordena los lados y revisa si los dos menores suman más que el mayor.',
      explicacion: (() => {
        const o = [...lados3].sort((p, q) => p - q);
        return `${o[0]} + ${o[1]} = ${o[0] + o[1]} ${o[0] + o[1] > o[2] ? '>' : '≤'} ${o[2]}: ${existe ? 'sí se forma' : 'no se forma'} un triángulo.`;
      })(),
    },
    {
      id: `tr4-${b4}-${h4}`,
      tipo: 'numero',
      etiqueta: 'Área',
      pregunta: `Un triángulo tiene base ${b4} cm y altura ${h4} cm. ¿Cuál es su área en cm²?`,
      respuesta: (b4 * h4) / 2,
      metodo: 'Área = (base × altura) / 2.',
      explicacion: `(${b4} × ${h4}) / 2 = ${(b4 * h4) / 2} cm².`,
    },
    {
      id: `tr5-${razon5.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Ángulos en razón',
      pregunta: `Los ángulos de un triángulo están en razón ${razon5.join(' : ')}. ¿Cuántos grados mide el mayor?`,
      respuesta: mayor5,
      metodo: `Escribe los ángulos como ${razon5[0]}x, ${razon5[1]}x y ${razon5[2]}x y súmalos: dan 180°.`,
      explicacion: `${suma5}x = 180° → x = ${x5}°. El mayor mide ${Math.max(...razon5)} · ${x5}° = ${mayor5}°.`,
    },
  ];
}

const TERNAS = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
] as const;

/** Terna pitagórica al azar (base o múltiplo), con lados de a lo más 40. */
function ternaAzar(): [number, number, number] {
  const t = azar(TERNAS);
  const maxK = Math.max(1, Math.floor(40 / t[2]));
  const k = entero(1, maxK);
  return [t[0] * k, t[1] * k, t[2] * k];
}

function generarPitagoras(): EjercicioExtra[] {
  // 1. Hipotenusa desde los catetos
  const [a1, b1, c1] = ternaAzar();

  // 2. Cateto desde hipotenusa y cateto
  const [a2, b2, c2] = ternaAzar();
  const pideA2 = azar([true, false] as const);
  const conocido2 = pideA2 ? b2 : a2;
  const buscado2 = pideA2 ? a2 : b2;

  // 3. ¿Es rectángulo? (terna o terna con la hipotenusa alterada)
  const [a3, b3, c3] = ternaAzar();
  const esRect3 = azar([true, false] as const);
  const m3 = esRect3 ? c3 : c3 + 1;
  const lados3 = barajar([a3, b3, m3]);

  // 4. Escalera contra una pared (cateto en contexto)
  const [a4, b4, c4] = ternaAzar();

  // 5. Diagonal de un cuadrado (alternativas)
  const l5 = entero(3, 12);
  const opciones5 = barajar([`${l5}√2`, `${2 * l5}`, `${l5 * l5}`, `${l5}√3`]);

  return [
    {
      id: `pi1-${a1}-${b1}`,
      tipo: 'numero',
      etiqueta: 'Hipotenusa',
      pregunta: `Los catetos de un triángulo rectángulo miden ${a1} y ${b1} cm. ¿Cuánto mide la hipotenusa en cm?`,
      respuesta: c1,
      metodo: 'Suma los cuadrados de los catetos y saca la raíz: c = √(a² + b²).',
      explicacion: `${a1}² + ${b1}² = ${a1 * a1} + ${b1 * b1} = ${c1 * c1}; √${c1 * c1} = ${c1} cm.`,
    },
    {
      id: `pi2-${conocido2}-${c2}`,
      tipo: 'numero',
      etiqueta: 'Cateto',
      pregunta: `En un triángulo rectángulo, la hipotenusa mide ${c2} cm y un cateto mide ${conocido2} cm. ¿Cuánto mide el otro cateto en cm?`,
      respuesta: buscado2,
      metodo: 'Para un cateto se resta: al cuadrado de la hipotenusa le quitas el del cateto conocido y sacas la raíz.',
      explicacion: `${c2}² − ${conocido2}² = ${c2 * c2} − ${conocido2 * conocido2} = ${buscado2 * buscado2}; √${buscado2 * buscado2} = ${buscado2} cm.`,
    },
    {
      id: `pi3-${lados3.join('-')}`,
      tipo: 'alternativas',
      etiqueta: '¿Es rectángulo?',
      pregunta: `¿Un triángulo de lados ${lados3[0]}, ${lados3[1]} y ${lados3[2]} cm es rectángulo?`,
      opciones: ['Sí', 'No'],
      correcta: esRect3 ? 'Sí' : 'No',
      metodo: 'Toma el lado mayor como c y revisa si a² + b² = c².',
      explicacion: `${a3}² + ${b3}² = ${a3 * a3 + b3 * b3} y ${m3}² = ${m3 * m3}: ${esRect3 ? 'son iguales, sí es rectángulo' : 'no son iguales, no es rectángulo'}.`,
    },
    {
      id: `pi4-${b4}-${c4}`,
      tipo: 'numero',
      etiqueta: 'Escalera',
      pregunta: `Una escalera de ${c4} m se apoya en una pared vertical con el pie a ${a4} m de la pared. ¿A qué altura de la pared llega, en metros?`,
      respuesta: b4,
      metodo: 'La escalera es la hipotenusa y la distancia al pie es un cateto. Resta los cuadrados y saca la raíz.',
      explicacion: `${c4}² − ${a4}² = ${c4 * c4} − ${a4 * a4} = ${b4 * b4}; √${b4 * b4} = ${b4} m.`,
    },
    {
      id: `pi5-${l5}`,
      tipo: 'alternativas',
      etiqueta: 'Diagonal del cuadrado',
      pregunta: `¿Cuánto mide la diagonal de un cuadrado de lado ${l5} cm?`,
      opciones: opciones5,
      correcta: `${l5}√2`,
      metodo: 'La diagonal es la hipotenusa de un triángulo rectángulo cuyos catetos son dos lados del cuadrado.',
      explicacion: `d² = ${l5}² + ${l5}² = 2 · ${l5 * l5}, así que d = √(2 · ${l5 * l5}) = ${l5}√2 cm.`,
    },
  ];
}

function generarSemejanza(): EjercicioExtra[] {
  // 1. Lado desconocido con razón k entera
  const k1 = entero(2, 4);
  const a1 = entero(2, 9);
  let b1 = entero(2, 9);
  if (b1 === a1) b1 = a1 + 1;

  // 2. Thales en triángulo: AD/DB = AE/EC
  const [p2, q2] = azar([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 2], [3, 2]] as const);
  const m2 = entero(1, 3);
  let n2 = entero(1, 4);
  if (n2 === m2) n2 = m2 + 1;
  const ad2 = p2 * m2;
  const db2 = q2 * m2;
  const ae2 = p2 * n2;
  const ec2 = q2 * n2;

  // 3. Sombras
  const [h3, s3] = azar([[2, 3], [3, 2], [2, 5], [4, 3], [3, 4], [1, 2]] as const);
  const k3 = entero(3, 8);

  // 4. Área con k²
  const k4 = entero(2, 4);
  const area4 = entero(2, 12);

  // 5. ¿Son semejantes? (LLL)
  const base5 = azar([[3, 4, 5], [2, 3, 4], [4, 5, 7], [2, 5, 6], [3, 5, 7]] as const);
  const k5 = entero(2, 3);
  const sem5 = azar([true, false] as const);
  const grande5 = base5.map((v, i) => v * k5 + (!sem5 && i === 2 ? 1 : 0));

  return [
    {
      id: `se1-${k1}-${a1}-${b1}`,
      tipo: 'numero',
      etiqueta: 'Lado homólogo',
      pregunta: `Dos triángulos son semejantes. Un lado de ${a1} cm del chico corresponde a uno de ${a1 * k1} cm en el grande. Otro lado del chico mide ${b1} cm. ¿Cuánto mide su homólogo en cm?`,
      respuesta: b1 * k1,
      metodo: 'Calcula la razón k dividiendo los lados homólogos conocidos (grande / chico) y multiplica el otro lado por k.',
      explicacion: `k = ${a1 * k1} / ${a1} = ${k1}. El lado buscado mide ${b1} × ${k1} = ${b1 * k1} cm.`,
    },
    {
      id: `se2-${ad2}-${db2}-${ae2}`,
      tipo: 'numero',
      etiqueta: 'Thales',
      pregunta: `En un triángulo ABC, DE es paralela a BC (D en AB, E en AC). Si AD = ${ad2}, DB = ${db2} y AE = ${ae2}, ¿cuánto mide EC?`,
      respuesta: ec2,
      metodo: 'Thales: AD/DB = AE/EC. Multiplica cruzado y despeja EC.',
      explicacion: `${ad2}/${db2} = ${ae2}/EC → EC = (${db2} × ${ae2}) / ${ad2} = ${ec2}.`,
    },
    {
      id: `se3-${h3}-${s3}-${k3}`,
      tipo: 'numero',
      etiqueta: 'Sombras',
      pregunta: `A la misma hora, una vara de ${h3} m da una sombra de ${s3} m y un árbol da una sombra de ${s3 * k3} m. ¿Cuántos metros mide el árbol?`,
      respuesta: h3 * k3,
      metodo: 'Altura/sombra es igual para la vara y el árbol: plantea la proporción y despeja.',
      explicacion: `${h3}/${s3} = h/${s3 * k3} → h = (${h3} × ${s3 * k3}) / ${s3} = ${h3 * k3} m.`,
    },
    {
      id: `se4-${k4}-${area4}`,
      tipo: 'numero',
      etiqueta: 'Áreas semejantes',
      pregunta: `Un triángulo tiene un área de ${area4} cm². Otro semejante tiene sus lados ${k4} veces más largos. ¿Cuál es su área en cm²?`,
      respuesta: area4 * k4 * k4,
      metodo: 'Si los lados se multiplican por k, el área se multiplica por k².',
      explicacion: `${area4} × ${k4}² = ${area4} × ${k4 * k4} = ${area4 * k4 * k4} cm².`,
    },
    {
      id: `se5-${base5.join('-')}-${grande5.join('-')}`,
      tipo: 'alternativas',
      etiqueta: '¿Son semejantes?',
      pregunta: `¿Son semejantes un triángulo de lados ${base5.join(', ')} y otro de lados ${grande5.join(', ')}?`,
      opciones: ['Sí', 'No'],
      correcta: sem5 ? 'Sí' : 'No',
      metodo: 'Ordena los lados de cada triángulo y divide los homólogos: las tres razones deben ser iguales.',
      explicacion: `${grande5.map((v, i) => `${v}/${base5[i]}`).join(', ')}: ${sem5 ? `las tres razones valen ${k5}, sí son semejantes` : 'las razones no son todas iguales, no son semejantes'}.`,
    },
  ];
}

function generarAreas(): EjercicioExtra[] {
  // 1. Perímetro de un rectángulo
  const b1 = entero(3, 15);
  let h1 = entero(2, 12);
  if (h1 === b1) h1 = b1 - 1;

  // 2. Paralelogramo con lado inclinado de distractor
  const b2 = entero(5, 14);
  const h2 = entero(3, 9);
  const l2 = h2 + entero(1, 4);

  // 3. Trapecio con área entera
  const bMenor3 = entero(2, 9);
  const bMayor3 = bMenor3 + entero(2, 8);
  let h3 = entero(2, 10);
  if (((bMayor3 + bMenor3) * h3) % 2 !== 0) h3 += 1;

  // 4. Zona sombreada: cuadrado menos rectángulo interior
  const L4 = entero(6, 15);
  const a4 = entero(2, L4 - 2);
  const c4 = entero(2, L4 - 2);

  // 5. Círculo con el diámetro dado (alternativas)
  const r5 = entero(3, 9);
  const d5 = 2 * r5;
  const opciones5 = barajar([`${r5 * r5}π cm²`, `${d5 * d5}π cm²`, `${d5}π cm²`, `${2 * r5 * r5}π cm²`]);

  return [
    {
      id: `ar1-${b1}-${h1}`,
      tipo: 'numero',
      etiqueta: 'Perímetro',
      pregunta: `Un rectángulo mide ${b1} cm de largo y ${h1} cm de ancho. ¿Cuál es su perímetro en cm?`,
      respuesta: 2 * (b1 + h1),
      metodo: 'El perímetro suma los cuatro lados: 2 · (largo + ancho).',
      explicacion: `2 · (${b1} + ${h1}) = 2 · ${b1 + h1} = ${2 * (b1 + h1)} cm.`,
    },
    {
      id: `ar2-${b2}-${h2}-${l2}`,
      tipo: 'numero',
      etiqueta: 'Paralelogramo',
      pregunta: `Un paralelogramo tiene base ${b2} cm, un lado inclinado de ${l2} cm y una altura de ${h2} cm. ¿Cuál es su área en cm²?`,
      respuesta: b2 * h2,
      metodo: 'Área = base × altura perpendicular. El lado inclinado no se usa para el área.',
      explicacion: `${b2} × ${h2} = ${b2 * h2} cm². El lado de ${l2} cm no es la altura.`,
    },
    {
      id: `ar3-${bMayor3}-${bMenor3}-${h3}`,
      tipo: 'numero',
      etiqueta: 'Trapecio',
      pregunta: `Un trapecio tiene bases de ${bMayor3} cm y ${bMenor3} cm, y una altura de ${h3} cm. ¿Cuál es su área en cm²?`,
      respuesta: ((bMayor3 + bMenor3) * h3) / 2,
      metodo: 'Área = (base mayor + base menor) × altura / 2.',
      explicacion: `(${bMayor3} + ${bMenor3}) × ${h3} / 2 = ${(bMayor3 + bMenor3) * h3} / 2 = ${((bMayor3 + bMenor3) * h3) / 2} cm².`,
    },
    {
      id: `ar4-${L4}-${a4}-${c4}`,
      tipo: 'numero',
      etiqueta: 'Zona sombreada',
      pregunta: `Un cuadrado de ${L4} cm de lado tiene un rectángulo blanco de ${a4} cm × ${c4} cm adentro. ¿Cuántos cm² mide la zona sombreada?`,
      respuesta: L4 * L4 - a4 * c4,
      metodo: 'Zona sombreada = área del cuadrado − área del rectángulo.',
      explicacion: `${L4}² − ${a4} × ${c4} = ${L4 * L4} − ${a4 * c4} = ${L4 * L4 - a4 * c4} cm².`,
    },
    {
      id: `ar5-${d5}`,
      tipo: 'alternativas',
      etiqueta: 'Círculo',
      pregunta: `Un círculo tiene ${d5} cm de diámetro. ¿Cuál es su área?`,
      opciones: opciones5,
      correcta: `${r5 * r5}π cm²`,
      metodo: 'El área usa el radio, que es la mitad del diámetro: A = π · r².',
      explicacion: `r = ${d5} / 2 = ${r5}, así que A = π · ${r5}² = ${r5 * r5}π cm².`,
    },
  ];
}

function generarHomotecia(): EjercicioExtra[] {
  // 1. Lado original a partir de la imagen y k
  const k1 = entero(2, 5);
  const orig1 = entero(2, 9);

  // 2. Centro en el origen: abscisa de la imagen (k puede ser negativo)
  const k2 = azar([2, 3, -2, -3] as const);
  const x2 = entero(1, 6);
  const y2 = entero(1, 6);

  // 3. Centro fuera del origen: ordenada de la imagen
  const a3 = entero(1, 3);
  const b3 = entero(1, 3);
  const k3 = entero(2, 3);
  const x3 = a3 + entero(1, 3);
  const y3 = b3 + entero(1, 3);

  // 4. Área con k (también negativo)
  const k4 = azar([2, 3, -2, -3] as const);
  const area4 = entero(2, 12);

  // 5. Escala 1:n del plano a la realidad (alternativas, en metros)
  const n5 = azar([50, 200, 250, 500] as const);
  const m5 = n5 === 50 || n5 === 250 ? 2 * entero(1, 6) : entero(2, 9);
  const real5 = (m5 * n5) / 100;
  const opciones5 = barajar([`${real5} m`, `${real5 * 100} m`, `${real5 * 10} m`, `${m5} m`]);

  return [
    {
      id: `ho1-${k1}-${orig1}`,
      tipo: 'numero',
      etiqueta: 'Razón k',
      pregunta: `Una homotecia de razón k = ${k1} transforma un segmento en otro de ${orig1 * k1} cm. ¿Cuántos cm medía el segmento original?`,
      respuesta: orig1,
      metodo: 'k = imagen / original, así que original = imagen / k.',
      explicacion: `${orig1 * k1} / ${k1} = ${orig1} cm.`,
    },
    {
      id: `ho2-${k2}-${x2}-${y2}`,
      tipo: 'numero',
      etiqueta: 'Centro en el origen',
      pregunta: `Con centro en el origen y razón k = ${fmtNeg(k2)}, ¿cuál es la abscisa (coordenada x) de la imagen del punto (${x2}, ${y2})?`,
      respuesta: k2 * x2,
      permitirNegativo: true,
      metodo: 'Si el centro es (0, 0), las coordenadas de la imagen son las del punto multiplicadas por k.',
      explicacion: `${fmtNeg(k2)} · ${x2} = ${fmtNeg(k2 * x2)}.`,
    },
    {
      id: `ho3-${a3}-${b3}-${k3}-${x3}-${y3}`,
      tipo: 'numero',
      etiqueta: 'Centro fuera del origen',
      pregunta: `Con centro O = (${a3}, ${b3}) y razón k = ${k3}, ¿cuál es la ordenada (coordenada y) de la imagen de P = (${x3}, ${y3})?`,
      respuesta: b3 + k3 * (y3 - b3),
      metodo: "P' = O + k · (P − O). Con las coordenadas y: resta la del centro, multiplica por k y vuelve a sumarla.",
      explicacion: `${b3} + ${k3} · (${y3} − ${b3}) = ${b3} + ${k3 * (y3 - b3)} = ${b3 + k3 * (y3 - b3)}.`,
    },
    {
      id: `ho4-${k4}-${area4}`,
      tipo: 'numero',
      etiqueta: 'Áreas',
      pregunta: `Una figura de ${area4} cm² se transforma con una homotecia de razón k = ${fmtNeg(k4)}. ¿Cuál es el área de la imagen en cm²?`,
      respuesta: area4 * k4 * k4,
      permitirNegativo: true,
      metodo: 'El área se multiplica por k², que siempre es positivo.',
      explicacion: `(${fmtNeg(k4)})² = ${k4 * k4}; ${area4} × ${k4 * k4} = ${area4 * k4 * k4} cm².`,
    },
    {
      id: `ho5-${n5}-${m5}`,
      tipo: 'alternativas',
      etiqueta: 'Escala',
      pregunta: `En un plano a escala 1:${n5}, un muro mide ${m5} cm. ¿Cuánto mide el muro real?`,
      opciones: opciones5,
      correcta: `${real5} m`,
      metodo: `Escala 1:${n5}: la medida real es la del plano por ${n5}. Después pasa de cm a m dividiendo por 100.`,
      explicacion: `${m5} × ${n5} = ${m5 * n5} cm = ${real5} m.`,
    },
  ];
}

function generarSistemas(): EjercicioExtra[] {
  const manzanas = entero(2, 7);
  const peras = entero(2, 8);
  const frutas = manzanas + peras;
  const fichas = 2 * manzanas + peras;
  const x = entero(2, 8);
  const constante = entero(1, 6);
  const y = 2 * x + constante;
  const total = x + y;
  const a = entero(2, 7);
  const b = entero(1, 5);
  const derecha = 2 * a + b;
  const k = entero(2, 5);
  const c = entero(5, 14);
  const coinciden = azar([true, false]);
  const diferencia = coinciden ? 0 : entero(1, 4);
  const ordenX = entero(2, 8);
  const ordenY = ordenX + entero(1, 4);
  const suma = ordenX + ordenY;
  const doble = 2 * ordenX + ordenY;
  const par = `(${ordenX}, ${ordenY})`;

  return [
    {
      id: `s11-modelo-${manzanas}-${peras}`, tipo: 'numero', etiqueta: 'Modelar y reducir',
      pregunta: `Hay ${frutas} frutas entre manzanas y peras. Cada manzana se canjea por 2 fichas y cada pera por 1. En total se reciben ${fichas} fichas. ¿Cuántas manzanas había?`,
      respuesta: manzanas,
      metodo: 'Escribe una igualdad para las frutas y otra para las fichas. Resta las dos para que desaparezcan las peras.',
      explicacion: `Con x manzanas e y peras: x + y = ${frutas} y 2x + y = ${fichas}. Resta: x = ${fichas} − ${frutas} = ${manzanas}. Quedan ${peras} peras. Comprueba: ${manzanas} + ${peras} = ${frutas} y 2 × ${manzanas} + ${peras} = ${fichas}.`,
    },
    {
      id: `s11-sustituir-${x}-${constante}`, tipo: 'numero', etiqueta: 'Sustitución',
      pregunta: `Si y = 2x + ${constante} y x + y = ${total}, ¿cuánto vale x?`,
      respuesta: x,
      metodo: 'Sustituye la y de la segunda ecuación por la expresión de la primera. Después junta las x.',
      explicacion: `x + (2x + ${constante}) = ${total} → 3x = ${total} − ${constante} = ${3 * x} → x = ${x}. Entonces y = ${y} y ${x} + ${y} = ${total}.`,
    },
    {
      id: `s11-igualar-${a}-${b}`, tipo: 'numero', etiqueta: 'Igualación',
      pregunta: `Las rectas y = x + ${b} e y = ${derecha} − x se cruzan en un punto. ¿Cuál es su coordenada x?`,
      respuesta: a,
      metodo: 'Las dos expresiones para y deben valer lo mismo en el punto donde se cruzan.',
      explicacion: `x + ${b} = ${derecha} − x → 2x = ${derecha} − ${b} = ${2 * a} → x = ${a}. En ambas rectas y = ${a + b}.`,
    },
    {
      id: `s11-casos-${k}-${c}-${diferencia}`, tipo: 'alternativas', etiqueta: 'Casos especiales',
      pregunta: `¿Cuántas soluciones tienen x + y = ${c} y ${k}x + ${k}y = ${k * c + diferencia}?`,
      opciones: barajar(['Ninguna', 'Una', 'Dos', 'Infinitas']),
      correcta: coinciden ? 'Infinitas' : 'Ninguna',
      metodo: 'Divide toda la segunda ecuación por el coeficiente de x. Compara los dos lados con los de la primera.',
      explicacion: coinciden
        ? `Al dividir toda la segunda fila por ${k}, queda x + y = ${c}, igual a la primera. Las rectas coinciden y comparten infinitos puntos.`
        : `Multiplica la primera fila por ${k}: ${k}x + ${k}y = ${k * c}. La segunda exige ${k * c + diferencia} para el mismo lado izquierdo. No pueden cumplirse juntas: son rectas paralelas distintas.`,
    },
    azar<EjercicioExtra>([
      {
        id: `s11-comprobar-${ordenX}-${ordenY}`, tipo: 'alternativas', etiqueta: 'Comprobar la pareja',
        pregunta: `¿Qué pareja (x, y) cumple x + y = ${suma} y 2x + y = ${doble}?`,
        opciones: barajar([par, `(${ordenY}, ${ordenX})`, `(${ordenX}, ${ordenY + 1})`, `(${ordenX - 1}, ${ordenY + 1})`]),
        correcta: par,
        metodo: 'Reemplaza cada coordenada en las dos filas. Respeta el orden: primero va x.',
        explicacion: `${par} cumple ambas: ${ordenX} + ${ordenY} = ${suma} y 2 × ${ordenX} + ${ordenY} = ${doble}. Invertir la pareja o bajar x y subir y conserva la suma, pero cambia la segunda fila. Subir solo y altera la primera.`,
      },
      metodoSistema(),
    ]),
  ];
}

/** L13 · Inecuaciones: palabras → signo, despejar, dividir por negativo, leer la recta y problema con enteros. */
function generarInecuaciones(): EjercicioExtra[] {
  const pesos = (n: number) => `$${n.toLocaleString('es-CL')}`;

  // 1. Palabras → signo
  const n1 = entero(3, 40);
  const [frase1, signo1, porque1] = azar([
    [`como máximo ${n1} personas`, '≤', '«Como máximo» incluye el borde y pone un techo.'],
    [`al menos ${n1} puntos`, '≥', '«Al menos» incluye el borde y pone un piso.'],
    [`menos de ${n1} años`, '<', '«Menos de» no incluye el borde.'],
    [`más de ${n1} votos`, '>', '«Más de» no incluye el borde.'],
    [`no más de ${n1} kilos`, '≤', '«No más de» permite llegar justo al borde, sin pasarse.'],
    [`no menos de ${n1} horas`, '≥', '«No menos de» permite justo el borde o más.'],
  ] as const);
  const opciones1 = ['<', '≤', '>', '≥'].map((s) => `x ${s} ${n1}`);

  // 2. Despejar y mayor entero
  const a2 = entero(2, 6);
  const s2 = entero(2, 9);
  const b2 = entero(1, 9);
  const c2 = a2 * s2 + b2;

  // 3. Dividir por negativo
  const a3 = entero(2, 6);
  const k3 = azar([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const signo3 = azar(['≥', '≤', '>', '<'] as const);
  const vuelta: Record<string, string> = { '≥': '≤', '≤': '≥', '>': '<', '<': '>' };
  const correcta3 = `x ${vuelta[signo3]} ${fmtNeg(-k3)}`;
  const opciones3 = [correcta3, `x ${signo3} ${fmtNeg(-k3)}`, `x ${vuelta[signo3]} ${fmtNeg(k3)}`, `x ${signo3} ${fmtNeg(k3)}`];

  // 4. Leer la recta
  const b4 = entero(-4, 6);
  const lleno4 = azar([true, false]);
  const derecha4 = azar([true, false]);
  const signo4 = derecha4 ? (lleno4 ? '≥' : '>') : lleno4 ? '≤' : '<';

  // 5. Problema con enteros
  const precio5 = azar([500, 800, 1000, 1200, 1500]);
  const x5 = entero(3, 8);
  const fijo5 = azar([1000, 1500, 2000, 2500]);
  const resto5 = 100 * entero(1, precio5 / 100 - 1);
  const total5 = fijo5 + precio5 * x5 + resto5;

  return [
    {
      id: `i13-signo-${frase1}`, tipo: 'alternativas', etiqueta: 'Palabras → signo',
      pregunta: `Si x es la cantidad, ¿qué desigualdad traduce «${frase1}»?`,
      opciones: barajar(opciones1),
      correcta: `x ${signo1} ${n1}`,
      metodo: '¿El número del borde cumple? Si cumple, el signo lleva raya (≤ o ≥). Después decide si es un techo o un piso.',
      explicacion: `${porque1} Por eso es x ${signo1} ${n1}.`,
    },
    {
      id: `i13-despejar-${a2}-${b2}-${c2}`, tipo: 'numero', etiqueta: 'Despejar',
      pregunta: `¿Cuál es el mayor número entero que cumple ${a2}x + ${b2} < ${c2}?`,
      respuesta: s2 - 1,
      metodo: 'Despeja como en una ecuación: resta y luego divide por el número positivo (el signo se mantiene). Ojo: el signo es estricto.',
      explicacion: `${a2}x < ${c2} − ${b2} = ${a2 * s2} → x < ${s2}. Como ${s2} no cumple (< es estricto), el mayor entero es ${s2 - 1}.`,
    },
    {
      id: `i13-negativo-${a3}-${k3}-${signo3}`, tipo: 'alternativas', etiqueta: 'Dividir por negativo',
      pregunta: `Resuelve −${a3}x ${signo3} ${fmtNeg(a3 * k3)}.`,
      opciones: barajar(opciones3),
      correcta: correcta3,
      metodo: 'Divide ambos lados por −' + a3 + '. Al dividir por un negativo, el signo se da vuelta y el resultado cambia de signo.',
      explicacion: `${fmtNeg(a3 * k3)} ÷ (−${a3}) = ${fmtNeg(-k3)}, y como se dividió por un negativo el signo pasa de ${signo3} a ${vuelta[signo3]}: ${correcta3}.`,
    },
    {
      id: `i13-recta-${b4}-${lleno4}-${derecha4}`, tipo: 'alternativas', etiqueta: 'Leer la recta',
      pregunta: `En una recta hay un círculo ${lleno4 ? 'relleno ●' : 'vacío ○'} en ${fmtNeg(b4)} y está pintado hacia la ${derecha4 ? 'derecha' : 'izquierda'}. ¿Qué inecuación representa?`,
      opciones: barajar(['<', '≤', '>', '≥'].map((s) => `x ${s} ${fmtNeg(b4)}`)),
      correcta: `x ${signo4} ${fmtNeg(b4)}`,
      metodo: '● significa que el borde cumple (≤ o ≥); ○ que no cumple (< o >). Derecha son los mayores; izquierda, los menores.',
      explicacion: `${lleno4 ? '● incluye el borde' : '○ no incluye el borde'} y ${derecha4 ? 'a la derecha están los mayores' : 'a la izquierda están los menores'}: x ${signo4} ${fmtNeg(b4)}.`,
    },
    {
      id: `i13-problema-${total5}-${fijo5}-${precio5}`, tipo: 'numero', etiqueta: 'Problema con enteros',
      pregunta: `Tienes ${pesos(total5)}. Pagas ${pesos(fijo5)} de entrada y cada ficha cuesta ${pesos(precio5)}. ¿Cuántas fichas puedes comprar como máximo?`,
      respuesta: x5,
      metodo: `Escribe ${fijo5} + ${precio5}x ≤ ${total5}, despeja x y quédate con el entero más grande que cumple.`,
      explicacion: `${precio5}x ≤ ${total5 - fijo5} → x ≤ ${((total5 - fijo5) / precio5).toLocaleString('es-CL', { maximumFractionDigits: 2 })}. Como máximo ${x5} fichas: ${fijo5 + precio5 * x5} ≤ ${total5}, y con ${x5 + 1} serían ${fijo5 + precio5 * (x5 + 1)}.`,
    },
  ];
}

/** f(x) = mx + n escrito con signos y coeficientes 1 / −1 correctos. */
function fx(m: number, n: number, conMiles = false): string {
  const f = (v: number) => (conMiles ? `${v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('es-CL')}` : fmtNeg(v));
  const tx = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : `${f(m)}x`;
  if (!tx) return `f(x) = ${f(n)}`;
  if (n === 0) return `f(x) = ${tx}`;
  return `f(x) = ${tx} ${n < 0 ? '−' : '+'} ${f(Math.abs(n))}`;
}

/** L14 · Función Lineal: evaluar, modelar un enunciado, tabla → f(x), m desde dos puntos y leer la recta. */
function generarFuncionLineal(): EjercicioExtra[] {
  const pesos = (n: number) => `$${n.toLocaleString('es-CL')}`;

  // 1. Evaluar
  const m1 = azar([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
  const n1 = azar([-9, -7, -5, -3, -1, 1, 2, 4, 6, 8, 10, 12]);
  const x1 = azar([-3, -2, -1, 2, 3, 4, 5, 6]);
  const y1 = m1 * x1 + n1;
  const prod1 = m1 * x1;

  // 2. Modelar desde un enunciado
  const [servicio2, unidad2, plural2] = azar([
    ['Un taxi cobra', 'kilómetro', 'kilómetros'],
    ['Un estacionamiento cobra', 'hora', 'horas'],
    ['Una imprenta cobra', 'copia en color', 'copias'],
    ['Un plan de internet cobra', 'GB extra', 'GB extra'],
    ['Un técnico cobra', 'hora de trabajo', 'horas de trabajo'],
  ] as const);
  const fijo2 = azar([1000, 1500, 2000, 3000, 5000]);
  const por2 = azar([200, 300, 500, 800, 1200]);
  const correcta2 = fx(por2, fijo2, true);

  // 3. Tabla → f(x)
  const m3 = azar([-4, -3, -2, 2, 3, 4, 5]);
  let n3 = entero(-6, 9);
  while (n3 === 0 || n3 === m3) n3 = entero(-6, 9);
  const tabla3 = [0, 1, 2, 3].map((x) => fmtNeg(m3 * x + n3)).join(', ');
  const correcta3 = fx(m3, n3);

  // 4. Pendiente desde dos puntos
  const m4 = azar([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
  const n4 = entero(-8, 10);
  const xa4 = entero(-2, 3);
  const xb4 = xa4 + entero(2, 5);
  const ya4 = m4 * xa4 + n4;
  const yb4 = m4 * xb4 + n4;

  // 5. Leer la recta: punto que pertenece o comportamiento
  const quinto = azar(['punto', 'comportamiento'] as const);
  let ejercicio5: EjercicioExtra;
  if (quinto === 'punto') {
    let m5 = 0;
    let n5 = 0;
    let a5 = 0;
    let puntos: string[] = [];
    do {
      m5 = azar([-3, -2, 2, 3, 4]);
      n5 = azar([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      a5 = azar([-2, 2, 3, 4]);
      const b5 = m5 * a5 + n5;
      puntos = [`(${fmtNeg(a5)}, ${fmtNeg(b5)})`, `(${fmtNeg(a5)}, ${fmtNeg(m5 * a5)})`, `(${fmtNeg(a5)}, ${fmtNeg(n5 * a5 + m5)})`, `(${fmtNeg(b5)}, ${fmtNeg(a5)})`];
    } while (new Set(puntos).size < 4);
    const b5 = m5 * a5 + n5;
    ejercicio5 = {
      id: `f14-punto-${m5}-${n5}-${a5}`, tipo: 'alternativas', etiqueta: '¿Está en la recta?',
      pregunta: `¿Cuál de estos puntos pertenece al gráfico de ${fx(m5, n5)}?`,
      opciones: barajar(puntos),
      correcta: puntos[0],
      metodo: 'Un punto (a, b) está en la recta si al reemplazar x = a en la función da exactamente b. El primer número del punto es la x.',
      explicacion: `f(${fmtNeg(a5)}) = ${fmtNeg(m5)} · ${a5 < 0 ? `(${fmtNeg(a5)})` : a5} ${n5 < 0 ? '−' : '+'} ${Math.abs(n5)} = ${fmtNeg(b5)}, así que el punto es (${fmtNeg(a5)}, ${fmtNeg(b5)}). Los otros olvidan n, cambian m por n o invierten las coordenadas.`,
    };
  } else {
    const m5 = azar([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
    const n5 = m5 === 0 ? azar([-4, -2, 3, 5]) : azar([0, 0, -5, -3, -1, 2, 4, 6]);
    const dir = m5 > 0 ? 'sube' : m5 < 0 ? 'baja' : 'es horizontal';
    const otraDir = m5 > 0 ? 'baja' : 'sube';
    const corte = n5 === 0 ? 'pasa por el origen' : `corta el eje vertical en ${fmtNeg(n5)}`;
    const otroCorte = n5 === 0 ? `corta el eje vertical en ${fmtNeg(m5)}` : 'pasa por el origen';
    const opciones5 = [`${dir} y ${corte}`, `${otraDir} y ${corte}`, `${dir} y ${otroCorte}`, `${otraDir} y ${otroCorte}`].map((o) => `La recta ${o}`);
    ejercicio5 = {
      id: `f14-recta-${m5}-${n5}`, tipo: 'alternativas', etiqueta: 'Leer m y n',
      pregunta: `¿Qué describe el gráfico de ${fx(m5, n5)}?`,
      opciones: barajar(opciones5),
      correcta: opciones5[0],
      metodo: 'El signo de m dice si sube (positiva), baja (negativa) o queda horizontal (cero). n es donde corta el eje vertical; si n = 0, pasa por el origen.',
      explicacion: `m = ${fmtNeg(m5)}: la recta ${dir}. n = ${fmtNeg(n5)}: ${corte}.`,
    };
  }

  return [
    {
      id: `f14-evaluar-${m1}-${n1}-${x1}`, tipo: 'numero', etiqueta: 'Evaluar',
      pregunta: `Si ${fx(m1, n1)}, ¿cuánto vale f(${fmtNeg(x1)})?`,
      respuesta: y1, permitirNegativo: true,
      metodo: 'Reemplaza la x por el número, multiplica primero y suma n al final. Cuida los signos.',
      explicacion: `f(${fmtNeg(x1)}) = ${fmtNeg(m1)} · ${x1 < 0 ? `(${fmtNeg(x1)})` : x1} ${n1 < 0 ? '−' : '+'} ${Math.abs(n1)} = ${fmtNeg(prod1)} ${n1 < 0 ? '−' : '+'} ${Math.abs(n1)} = ${fmtNeg(y1)}.`,
    },
    {
      id: `f14-modelar-${fijo2}-${por2}-${unidad2}`, tipo: 'alternativas', etiqueta: 'Modelar',
      pregunta: `${servicio2} ${pesos(fijo2)} fijos y ${pesos(por2)} por cada ${unidad2}. Si x es la cantidad de ${plural2}, ¿qué función da el total?`,
      opciones: barajar([correcta2, fx(fijo2, por2, true), fx(fijo2 + por2, 0, true), fx(por2, 0, true)]),
      correcta: correcta2,
      metodo: 'Lo que se paga una sola vez es n (el número suelto). Lo que se repite por cada unidad es m (multiplica a la x).',
      explicacion: `Los ${pesos(fijo2)} se pagan una vez: n = ${fijo2.toLocaleString('es-CL')}. Los ${pesos(por2)} se repiten por cada ${unidad2}: m = ${por2.toLocaleString('es-CL')}. Por eso ${correcta2}.`,
    },
    {
      id: `f14-tabla-${m3}-${n3}`, tipo: 'alternativas', etiqueta: 'Tabla → función',
      pregunta: `Para x = 0, 1, 2 y 3, una función lineal vale ${tabla3}. ¿Cuál es la función?`,
      opciones: barajar([correcta3, fx(n3, m3), fx(m3, n3 + m3), fx(-m3, n3)]),
      correcta: correcta3,
      metodo: 'm es el salto entre valores vecinos (cuando x sube 1). n es el valor cuando x = 0, el primero de la lista.',
      explicacion: `Los valores cambian siempre ${m3 > 0 ? '+' : '−'}${Math.abs(m3)}: m = ${fmtNeg(m3)}. En x = 0 vale ${fmtNeg(n3)}: n = ${fmtNeg(n3)}. Por eso ${correcta3}.`,
    },
    {
      id: `f14-pendiente-${xa4}-${ya4}-${xb4}-${yb4}`, tipo: 'numero', etiqueta: 'Pendiente',
      pregunta: `Una recta pasa por (${fmtNeg(xa4)}, ${fmtNeg(ya4)}) y (${fmtNeg(xb4)}, ${fmtNeg(yb4)}). ¿Cuál es su pendiente m?`,
      respuesta: m4, permitirNegativo: true,
      metodo: 'm = (diferencia de los y) ÷ (diferencia de los x), restando en el mismo orden arriba y abajo.',
      explicacion: `m = (${fmtNeg(yb4)} − ${ya4 < 0 ? `(${fmtNeg(ya4)})` : ya4}) ÷ (${fmtNeg(xb4)} − ${xa4 < 0 ? `(${fmtNeg(xa4)})` : xa4}) = ${fmtNeg(yb4 - ya4)} ÷ ${xb4 - xa4} = ${fmtNeg(m4)}.`,
    },
    ejercicio5,
  ];
}

/** Elegir el método según cómo vienen escritas las ecuaciones (L11). */
function metodoSistema(): EjercicioExtra {
  const b = entero(1, 4);
  const x = entero(b + 1, b + 5);
  const caso = azar(['sustitucion', 'igualacion', 'eliminacion'] as const);
  const sistema = caso === 'sustitucion'
    ? `y = 3x − ${b} y 2x + y = ${5 * x - b}`
    : caso === 'igualacion'
      ? `y = 2x + ${b} e y = ${3 * x + b} − x`
      : `2x + y = ${2 * x + b} y x − y = ${x - b}`;
  const correcta = caso === 'sustitucion' ? 'Sustitución' : caso === 'igualacion' ? 'Igualación' : 'Eliminación';
  return {
    id: `s11-metodo-${caso}-${x}-${b}`, tipo: 'alternativas', etiqueta: 'Elegir el método',
    pregunta: `¿Qué método conviene más para resolver ${sistema}?`,
    opciones: barajar(['Sustitución', 'Igualación', 'Eliminación']),
    correcta,
    metodo: 'Mira cómo vienen las ecuaciones: ¿una tiene una letra ya despejada? ¿Las dos? ¿Hay una letra con signos opuestos?',
    explicacion: caso === 'sustitucion'
      ? `Solo una ecuación tiene la y despejada: se reemplaza (3x − ${b}) en la otra. Es sustitución, y da x = ${x}.`
      : caso === 'igualacion'
        ? `Las dos ecuaciones tienen la y despejada: se igualan, 2x + ${b} = ${3 * x + b} − x. Es igualación, y da x = ${x}.`
        : `La y aparece como +y y −y: al sumar las ecuaciones desaparece y queda 3x = ${3 * x}. Es eliminación, y da x = ${x}.`,
  };
}

function generarVolumen(): EjercicioExtra[] {
  // 1. Volumen de una caja
  const l1 = entero(2, 12);
  const a1 = entero(2, 9);
  const h1 = entero(2, 8);

  // 2. Área total de un cubo a partir de su volumen
  const a2 = entero(2, 9);

  // 3. Cilindro con el diámetro dado: coeficiente de π
  const r3 = entero(2, 7);
  const h3 = entero(2, 10);

  // 4. Litros de una caja en cm (múltiplos de 10)
  const l4 = entero(2, 8) * 10;
  const a4 = entero(1, 5) * 10;
  const h4 = entero(1, 5) * 10;

  // 5. Área total de un cilindro (alternativas)
  const r5 = entero(3, 6);
  let h5 = entero(2, 9);
  if (h5 === r5) h5 += 1;
  const total5 = 2 * r5 * (r5 + h5);
  // Distractores: solo la etiqueta, una sola base, el volumen y sin el 2; se descartan los que repiten un valor.
  const candidatos5 = [2 * r5 * h5, r5 * r5 + 2 * r5 * h5, r5 * r5 * h5, r5 * (r5 + h5), 4 * r5 * (r5 + h5)];
  const distractores5 = candidatos5.filter((v, i) => v !== total5 && candidatos5.indexOf(v) === i).slice(0, 3);
  const opciones5 = barajar([total5, ...distractores5].map((v) => `${v}π`));

  return [
    {
      id: `vo1-${l1}-${a1}-${h1}`,
      tipo: 'numero',
      etiqueta: 'Caja',
      pregunta: `Una caja mide ${l1} cm de largo, ${a1} cm de ancho y ${h1} cm de alto. ¿Cuál es su volumen en cm³?`,
      respuesta: l1 * a1 * h1,
      metodo: 'Volumen = largo × ancho × alto.',
      explicacion: `${l1} × ${a1} × ${h1} = ${l1 * a1 * h1} cm³.`,
    },
    {
      id: `vo2-${a2}`,
      tipo: 'numero',
      etiqueta: 'Cubo',
      pregunta: `Un cubo tiene un volumen de ${a2 ** 3} cm³. ¿Cuál es su área total en cm²?`,
      respuesta: 6 * a2 * a2,
      metodo: 'Busca la arista (qué número al cubo da el volumen) y suma las 6 caras: 6 · a².',
      explicacion: `La arista es ${a2} (${a2}³ = ${a2 ** 3}). Área total = 6 · ${a2}² = 6 · ${a2 * a2} = ${6 * a2 * a2} cm².`,
    },
    {
      id: `vo3-${r3}-${h3}`,
      tipo: 'numero',
      etiqueta: 'Cilindro',
      pregunta: `Un cilindro tiene ${2 * r3} cm de diámetro y ${h3} cm de alto. Su volumen es k·π cm³. ¿Cuánto vale k?`,
      respuesta: r3 * r3 * h3,
      metodo: 'V = π · r² · h, con el radio igual a la mitad del diámetro.',
      explicacion: `r = ${2 * r3} / 2 = ${r3}. V = π · ${r3}² · ${h3} = ${r3 * r3 * h3}π cm³.`,
    },
    {
      id: `vo4-${l4}-${a4}-${h4}`,
      tipo: 'numero',
      etiqueta: 'Litros',
      pregunta: `Un estanque mide ${l4} cm × ${a4} cm × ${h4} cm. ¿Cuántos litros le caben?`,
      respuesta: (l4 * a4 * h4) / 1000,
      metodo: 'Calcula el volumen en cm³ y divide por 1.000 (1 L = 1.000 cm³).',
      explicacion: `${l4} × ${a4} × ${h4} = ${(l4 * a4 * h4).toLocaleString('es-CL')} cm³ = ${(l4 * a4 * h4) / 1000} L.`,
    },
    {
      id: `vo5-${r5}-${h5}`,
      tipo: 'alternativas',
      etiqueta: 'Área del cilindro',
      pregunta: `¿Cuál es el área total de un cilindro de radio ${r5} cm y altura ${h5} cm (en cm²)?`,
      opciones: opciones5,
      correcta: `${total5}π`,
      metodo: 'Área total = área lateral (2πrh) + las dos bases (2πr²).',
      explicacion: `2π · ${r5} · ${h5} + 2π · ${r5}² = ${2 * r5 * h5}π + ${2 * r5 * r5}π = ${total5}π cm².`,
    },
  ];
}

function generarProbabilidadSimple(): EjercicioExtra[] {
  // Bolsas: la de más premios tiene menor probabilidad (2/5 vs 3/9, etc.).
  const bolsas = azar([
    { a: [2, 5], b: [3, 9] },
    { a: [3, 4], b: [5, 8] },
    { a: [1, 3], b: [2, 7] },
    { a: [2, 3], b: [4, 7] },
    { a: [3, 5], b: [4, 9] },
  ]);
  const [pa, ta] = bolsas.a;
  const [pb, tb] = bolsas.b;
  const invertir = azar([true, false]);
  const [p1, t1, p2, t2] = invertir ? [pb, tb, pa, ta] : [pa, ta, pb, tb];
  const correctaBolsa = invertir ? 'La bolsa 2' : 'La bolsa 1';

  const suma = azar([4, 5, 6, 8, 9, 10]);
  const paresSuma = 6 - Math.abs(suma - 7);
  const primero = Math.max(1, suma - 6);
  const listaSuma = Array.from({ length: paresSuma }, (_, i) => `${primero + i}-${suma - primero - i}`).join(', ');

  const [d1, d2, tope] = azar([
    [2, 3, 12],
    [2, 5, 20],
    [3, 4, 24],
    [2, 3, 18],
    [3, 5, 30],
    [4, 6, 24],
  ]);
  const multD1 = Math.floor(tope / d1);
  const multD2 = Math.floor(tope / d2);
  const mcm = (d1 * d2) / mcd(d1, d2);
  const ambos = Math.floor(tope / mcm);
  const union = multD1 + multD2 - ambos;

  const curso = entero(28, 40);
  const futbol = entero(10, 16);
  const basquet = entero(8, 14);
  const amb = entero(2, 6);
  const unionCurso = futbol + basquet - amb;

  const evento = azar([
    { nombre: 'un 6', caras: 1 },
    { nombre: 'un número mayor que 4', caras: 2 },
    { nombre: 'un número par', caras: 3 },
    { nombre: 'un 1 o un 2', caras: 2 },
  ]);
  const sinEvento = (6 - evento.caras) ** 2;
  const alMenos = 36 - sinEvento;

  return [
    {
      id: `ps-bolsas-${p1}-${t1}-${p2}-${t2}`,
      tipo: 'alternativas',
      etiqueta: 'Comparar probabilidades',
      pregunta: `La bolsa 1 tiene ${p1} bolitas con premio de ${t1}. La bolsa 2 tiene ${p2} con premio de ${t2}. ¿En cuál es más probable sacar premio?`,
      opciones: barajar(['La bolsa 1', 'La bolsa 2', 'En las dos es igual', 'Depende de la suerte']),
      correcta: correctaBolsa,
      metodo: 'Compara las fracciones premios/total, no la cantidad de premios.',
      explicacion: `Bolsa 1: ${p1}/${t1} ≈ ${Math.round((p1 / t1) * 100)}%. Bolsa 2: ${p2}/${t2} ≈ ${Math.round((p2 / t2) * 100)}%. Gana ${correctaBolsa.toLowerCase()}.`,
    },
    {
      id: `ps-suma-${suma}`,
      tipo: 'numero',
      etiqueta: 'Dos dados',
      pregunta: `Lanzas dos dados. ¿Cuántos de los 36 pares ordenados suman ${suma}?`,
      respuesta: paresSuma,
      metodo: 'Recorre el primer dado del 1 al 6 y busca el número del segundo que completa la suma. 2-6 y 6-2 cuentan por separado.',
      explicacion: `Suman ${suma}: ${listaSuma}. Son ${paresSuma} pares, P = ${paresSuma}/36.`,
    },
    {
      id: `ps-fichas-${d1}-${d2}-${tope}`,
      tipo: 'numero',
      etiqueta: 'Regla «o»',
      pregunta: `Una caja tiene fichas numeradas del 1 al ${tope}. ¿Cuántas son múltiplo de ${d1} o de ${d2}?`,
      respuesta: union,
      metodo: `Cuenta los múltiplos de ${d1}, los de ${d2} y resta una vez los que son múltiplo de ambos (de ${mcm}).`,
      explicacion: `${multD1} + ${multD2} − ${ambos} = ${union}. P = ${union}/${tope}.`,
    },
    {
      id: `ps-curso-${curso}-${futbol}-${basquet}-${amb}`,
      tipo: 'numero',
      etiqueta: 'Regla «o»',
      pregunta: `En un curso de ${curso} estudiantes, ${futbol} juegan fútbol, ${basquet} juegan básquetbol y ${amb} juegan ambos. ¿Cuántos juegan fútbol o básquetbol?`,
      respuesta: unionCurso,
      metodo: 'Suma los dos grupos y resta una vez a los que juegan ambos.',
      explicacion: `${futbol} + ${basquet} − ${amb} = ${unionCurso}. Al elegir uno al azar, P = ${unionCurso}/${curso}.`,
    },
    {
      id: `ps-almenos-${evento.caras}-${evento.nombre.length}`,
      tipo: 'numero',
      etiqueta: 'Al menos uno',
      pregunta: `Lanzas dos dados. ¿En cuántos de los 36 pares sale al menos ${evento.nombre}?`,
      respuesta: alMenos,
      metodo: `Usa el complemento: cuenta los pares donde ningún dado cumple (${6 - evento.caras} caras por dado) y réstalos de 36.`,
      explicacion: `Sin el evento hay ${6 - evento.caras} × ${6 - evento.caras} = ${sinEvento} pares. 36 − ${sinEvento} = ${alMenos}, P = ${alMenos}/36.`,
    },
  ];
}

function generarReglasProbabilidad(): EjercicioExtra[] {
  // «O» con un dado: excluyentes o con intersección
  const parO = azar([
    { a: 'un número par', b: 'un número impar', setA: [2, 4, 6], setB: [1, 3, 5] },
    { a: 'un número par', b: 'un número menor que 4', setA: [2, 4, 6], setB: [1, 2, 3] },
    { a: 'un número mayor que 4', b: 'un 1', setA: [5, 6], setB: [1] },
    { a: 'un múltiplo de 3', b: 'un número par', setA: [3, 6], setB: [2, 4, 6] },
    { a: 'un número menor que 3', b: 'un número mayor que 4', setA: [1, 2], setB: [5, 6] },
    { a: 'un número impar', b: 'un número mayor que 3', setA: [1, 3, 5], setB: [4, 5, 6] },
  ]);
  const union = [...new Set([...parO.setA, ...parO.setB])].length;
  const comun = parO.setA.filter((n) => parO.setB.includes(n)).length;
  const fraccionO = `${union / mcd(union, 6)}/${6 / mcd(union, 6)}`;
  const opcionesO = ['1/6', '1/3', '1/2', '2/3', '5/6', '1'];
  const correctaO = union === 6 ? '1' : fraccionO;

  // «Y» independiente: moneda y dado → 1/n
  const evDado = azar([
    { nombre: 'un 6', caras: 1 },
    { nombre: 'un número par', caras: 3 },
    { nombre: 'un número menor que 3', caras: 2 },
    { nombre: 'un número mayor que 3', caras: 3 },
  ]);
  const nMoneda = 12 / evDado.caras;

  // «Y» sin reposición: ambas del mismo color, respuesta en n/denominador simplificado
  const [v, b] = azar([
    [3, 2],
    [4, 6],
    [5, 3],
    [2, 4],
    [3, 5],
    [4, 4],
  ]);
  const total = v + b;
  const num = v * (v - 1);
  const den = total * (total - 1);
  const g = mcd(num, den);

  // Lluvia u otro par de eventos independientes en porcentaje
  const p1 = azar([20, 30, 40, 50, 60]);
  const p2 = azar([10, 20, 30, 50]);
  const ambos = (p1 * p2) / 100;

  // Elegir la regla según el enunciado
  const regla = azar([
    { pregunta: 'Sacas una carta de un naipe. ¿Qué regla usas para «sacar un as o un corazón»?', c: 'Aditiva, restando el as de corazones' },
    { pregunta: 'Lanzas un dado dos veces. ¿Qué regla usas para «sacar un 6 en el primero y un 6 en el segundo»?', c: 'Multiplicativa, con eventos independientes' },
    { pregunta: 'Sacas dos bolitas de una bolsa sin devolver la primera. ¿Qué regla usas para «ambas azules»?', c: 'Multiplicativa, con la segunda fracción cambiada' },
    { pregunta: 'Lanzas un dado. ¿Qué regla usas para «sacar un 1 o un 6»?', c: 'Aditiva, sin restar nada (excluyentes)' },
  ]);
  const reglasTodas = [
    'Aditiva, restando el as de corazones',
    'Multiplicativa, con eventos independientes',
    'Multiplicativa, con la segunda fracción cambiada',
    'Aditiva, sin restar nada (excluyentes)',
  ];

  return [
    {
      id: `rp-o-${parO.setA.join('')}-${parO.setB.join('')}`,
      tipo: 'alternativas',
      etiqueta: 'Regla «o»',
      pregunta: `Lanzas un dado. ¿Cuál es la probabilidad de sacar ${parO.a} o ${parO.b}?`,
      opciones: barajar([correctaO, ...barajar(opcionesO.filter((f) => f !== correctaO)).slice(0, 3)]),
      correcta: correctaO,
      metodo: 'Suma los casos de cada evento y resta una vez los que cumplen los dos.',
      explicacion:
        comun > 0
          ? `${parO.setA.length}/6 + ${parO.setB.length}/6 − ${comun}/6 = ${union}/6${union === 6 ? ' = 1' : ` = ${fraccionO}`}.`
          : `No comparten resultados (excluyentes): ${parO.setA.length}/6 + ${parO.setB.length}/6 = ${union}/6${union === 6 ? ' = 1' : ` = ${fraccionO}`}.`,
    },
    {
      id: `rp-indep-${evDado.caras}-${evDado.nombre.length}`,
      tipo: 'numero',
      etiqueta: 'Regla «y»',
      pregunta: `Lanzas una moneda y un dado. La probabilidad de obtener cara y ${evDado.nombre} es 1/n. ¿Cuánto vale n?`,
      respuesta: nMoneda,
      metodo: 'La moneda no afecta al dado: multiplica P(cara) por la probabilidad del dado.',
      explicacion: `1/2 × ${evDado.caras}/6 = ${evDado.caras}/12 = 1/${nMoneda}.`,
    },
    {
      id: `rp-sinrep-${v}-${b}`,
      tipo: 'numero',
      etiqueta: 'Sin reposición',
      pregunta: `Una bolsa tiene ${v} bolitas verdes y ${b} blancas. Sacas dos sin devolver la primera. La probabilidad de que ambas sean verdes es n/${den / g}. ¿Cuánto vale n?`,
      respuesta: num / g,
      metodo: 'Multiplica la probabilidad de la primera por la de la segunda, contando lo que queda en la bolsa.',
      explicacion: `${v}/${total} × ${v - 1}/${total - 1} = ${num}/${den} = ${num / g}/${den / g}.`,
    },
    {
      id: `rp-pct-${p1}-${p2}`,
      tipo: 'numero',
      etiqueta: 'Independientes en %',
      pregunta: `La probabilidad de que un bus llegue atrasado es ${p1}% y la de que llueva es ${p2}%, y una no influye en la otra. ¿Cuál es la probabilidad, en porcentaje, de que pasen las dos cosas?`,
      respuesta: ambos,
      metodo: 'Es una «y» con eventos independientes: multiplica en decimal.',
      explicacion: `${(p1 / 100).toString().replace('.', ',')} × ${(p2 / 100).toString().replace('.', ',')} = ${(ambos / 100).toString().replace('.', ',')} = ${ambos}%.`,
    },
    {
      id: `rp-regla-${reglasTodas.indexOf(regla.c)}`,
      tipo: 'alternativas',
      etiqueta: 'Elegir la regla',
      pregunta: regla.pregunta,
      opciones: barajar(reglasTodas),
      correcta: regla.c,
      metodo: '«O» es aditiva y «y» es multiplicativa. Después revisa si hay algo en común o si la extracción cambia lo que queda.',
      explicacion: regla.c + '.',
    },
  ];
}

function fraccion(n: number, d: number): string {
  const g = mcd(n, d);
  return `${n / g}/${d / g}`;
}

/** Completa con fracciones de relleno hasta 4 opciones de valor distinto (la correcta primero). */
function opcionesFraccion(correcta: [number, number], malas: [number, number][]): { opciones: string[]; correcta: string } {
  const valor = ([n, d]: [number, number]) => n / d;
  const elegidas: [number, number][] = [correcta];
  const relleno: [number, number][] = [
    [1, 6],
    [1, 3],
    [1, 2],
    [2, 3],
    [5, 6],
    [1, 4],
    [3, 4],
    [2, 5],
    [3, 5],
    [1, 5],
  ];
  for (const m of [...malas, ...barajar(relleno)]) {
    if (elegidas.length === 4) break;
    if (m[1] === 0 || m[0] > m[1]) continue;
    if (elegidas.some((e) => Math.abs(valor(e) - valor(m)) < 1e-9)) continue;
    elegidas.push(m);
  }
  const textos = elegidas.map(([n, d]) => fraccion(n, d));
  return { opciones: barajar(textos), correcta: textos[0] };
}

function generarProbabilidadCondicional(): EjercicioExtra[] {
  // Tabla 2 × 2: condición en la fila o en la columna
  const a = entero(3, 12);
  const b = entero(2, 10);
  const c = entero(2, 10);
  const d = entero(2, 10);
  const n = a + b + c + d;
  const porFila = azar([true, false]);
  const tabla = porFila
    ? opcionesFraccion([a, a + b], [[a, a + c], [a, n], [a + c, n]])
    : opcionesFraccion([a, a + c], [[a, a + b], [a, n], [a + b, n]]);

  // Dado con una pista
  const dado = azar([
    { pista: 'salió par', caras: [2, 4, 6], evento: 'sea mayor que 3', cumple: (x: number) => x > 3 },
    { pista: 'salió un número mayor que 2', caras: [3, 4, 5, 6], evento: 'sea par', cumple: (x: number) => x % 2 === 0 },
    { pista: 'salió impar', caras: [1, 3, 5], evento: 'sea menor que 4', cumple: (x: number) => x < 4 },
    { pista: 'salió un número menor que 5', caras: [1, 2, 3, 4], evento: 'sea múltiplo de 3', cumple: (x: number) => x % 3 === 0 },
    { pista: 'salió un número mayor que 1', caras: [2, 3, 4, 5, 6], evento: 'sea primo', cumple: (x: number) => [2, 3, 5].includes(x) },
  ]);
  const favDado = dado.caras.filter(dado.cumple);
  const sinPista = [1, 2, 3, 4, 5, 6].filter(dado.cumple).length;
  const opDado = opcionesFraccion([favDado.length, dado.caras.length], [
    [favDado.length, 6],
    [sinPista, 6],
    [dado.caras.length, 6],
  ]);

  // Fórmula con porcentajes: P(B | A) = P(A y B) ÷ P(A)
  const [pA, pAyB, pBdadoA] = azar([
    [40, 10, 25],
    [50, 20, 40],
    [20, 5, 25],
    [80, 20, 25],
    [25, 10, 40],
    [60, 15, 25],
    [50, 35, 70],
    [40, 30, 75],
    [80, 60, 75],
    [30, 6, 20],
    [50, 10, 20],
  ] as const);
  const formula = azar([
    { a: 'llegar atrasado al colegio', b: 'que haya lluvia', ctxA: 'un estudiante llegue atrasado', ctxAyB: 'llegue atrasado y llueva', preg: 'Si hoy llegó atrasado, ¿cuál es la probabilidad, en porcentaje, de que haya llovido?' },
    { a: 'aprobar Matemática', b: 'aprobar Física', ctxA: 'un estudiante apruebe Matemática', ctxAyB: 'apruebe Matemática y Física', preg: 'Si un estudiante aprobó Matemática, ¿cuál es la probabilidad, en porcentaje, de que haya aprobado Física?' },
    { a: 'viento', b: 'lluvia', ctxA: 'un día haya viento', ctxAyB: 'haya viento y lluvia', preg: 'Si hoy hay viento, ¿cuál es la probabilidad, en porcentaje, de que llueva?' },
  ]);

  // Independencia en una tabla
  const indep = azar([
    { t: [6, 4, 9, 6], si: true },
    { t: [8, 12, 4, 6], si: true },
    { t: [3, 6, 5, 10], si: true },
    { t: [10, 5, 4, 2], si: true },
    { t: [12, 4, 6, 8], si: false },
    { t: [10, 5, 5, 10], si: false },
    { t: [9, 3, 6, 9], si: false },
    { t: [4, 8, 8, 4], si: false },
  ]);
  const [ia, ib, ic, id] = indep.t;
  const iN = ia + ib + ic + id;
  const opcionesIndep = ['Sí: P(taller | 1.º) = P(taller)', 'No: P(taller | 1.º) ≠ P(taller)'];

  // Test médico: P(enferma | positivo)
  const [enf, posEnf, sanas, posSanas] = azar([
    [20, 18, 180, 18],
    [10, 9, 90, 3],
    [40, 36, 160, 4],
    [50, 40, 150, 10],
    [25, 20, 175, 30],
    [30, 24, 170, 16],
  ] as const);
  const pctTest = (100 * posEnf) / (posEnf + posSanas);

  return [
    {
      id: `pc-tabla-${a}-${b}-${c}-${d}-${porFila ? 'f' : 'c'}`,
      tipo: 'alternativas',
      etiqueta: 'Tabla',
      pregunta: `En una encuesta, ${a} mujeres y ${c} hombres prefieren playa, y ${b} mujeres y ${d} hombres prefieren campo. ${
        porFila ? 'Se elige al azar una mujer. ¿Cuál es la probabilidad de que prefiera playa?' : 'Se elige al azar a alguien que prefiere playa. ¿Cuál es la probabilidad de que sea mujer?'
      }`,
      opciones: tabla.opciones,
      correcta: tabla.correcta,
      metodo: `Lo que ya sabes es «${porFila ? 'es mujer' : 'prefiere playa'}»: su total va abajo en la fracción.`,
      explicacion: porFila
        ? `Mujeres: ${a} + ${b} = ${a + b}. P(playa | mujer) = ${a}/${a + b} = ${tabla.correcta}.`
        : `Prefieren playa: ${a} + ${c} = ${a + c}. P(mujer | playa) = ${a}/${a + c} = ${tabla.correcta}.`,
    },
    {
      id: `pc-dado-${dado.caras.join('')}-${favDado.join('')}`,
      tipo: 'alternativas',
      etiqueta: 'Dado con pista',
      pregunta: `Se lanza un dado y te dicen que ${dado.pista}. ¿Cuál es la probabilidad de que ${dado.evento}?`,
      opciones: opDado.opciones,
      correcta: opDado.correcta,
      metodo: 'Tacha las caras que ya no pueden ser y cuenta solo entre las que quedan.',
      explicacion: `Quedan {${dado.caras.join(', ')}}: ${dado.caras.length} caras. Cumplen ${favDado.length} (${favDado.join(', ')}). P = ${opDado.correcta}.`,
    },
    {
      id: `pc-formula-${pA}-${pAyB}-${formula.a.length}`,
      tipo: 'numero',
      etiqueta: 'Fórmula',
      pregunta: `La probabilidad de que ${formula.ctxA} es ${pA}%, y la de que ${formula.ctxAyB} es ${pAyB}%. ${formula.preg} Escribe solo el número.`,
      respuesta: pBdadoA,
      metodo: 'P(B | A) = P(A y B) ÷ P(A). Divide, no multipliques.',
      explicacion: `${(pAyB / 100).toString().replace('.', ',')} ÷ ${(pA / 100).toString().replace('.', ',')} = ${(pBdadoA / 100).toString().replace('.', ',')} = ${pBdadoA}%.`,
    },
    {
      id: `pc-indep-${indep.t.join('-')}`,
      tipo: 'alternativas',
      etiqueta: 'Independencia',
      pregunta: `En un colegio, ${ia} estudiantes de 1.º medio y ${ic} de 2.º medio van al taller de robótica; ${ib} de 1.º y ${id} de 2.º no van. ¿Ser de 1.º medio y ir al taller son independientes?`,
      opciones: opcionesIndep,
      correcta: indep.si ? opcionesIndep[0] : opcionesIndep[1],
      metodo: 'Compara P(taller | 1.º) con P(taller) en todo el colegio. Si son iguales, son independientes.',
      explicacion: `P(taller | 1.º) = ${ia}/${ia + ib} = ${fraccion(ia, ia + ib)} y P(taller) = ${ia + ic}/${iN} = ${fraccion(ia + ic, iN)}. ${
        indep.si ? 'Son iguales: independientes.' : 'Son distintas: no son independientes.'
      }`,
    },
    {
      id: `pc-test-${enf}-${posEnf}-${posSanas}`,
      tipo: 'numero',
      etiqueta: 'Test médico',
      pregunta: `Un test se prueba en ${enf + sanas} personas. ${enf} están enfermas y ${posEnf} de ellas dan positivo. De las ${sanas} sanas, ${posSanas} también dan positivo. Una persona da positivo. ¿Cuál es la probabilidad, en porcentaje, de que esté enferma? Escribe solo el número.`,
      respuesta: pctTest,
      metodo: 'La condición es «dio positivo»: el total son todos los positivos, enfermos y sanos.',
      explicacion: `Positivos: ${posEnf} + ${posSanas} = ${posEnf + posSanas}. P(enferma | positivo) = ${posEnf}/${posEnf + posSanas} = ${pctTest}%.`,
    },
  ];
}

function generarEstadisticaDescriptiva(): EjercicioExtra[] {
  // Media de 5 datos con resultado entero
  const base = Array.from({ length: 4 }, () => entero(2, 20));
  let quinto = entero(2, 20);
  while ((base.reduce((s, v) => s + v, 0) + quinto) % 5 !== 0) quinto = quinto >= 20 ? 2 : quinto + 1;
  const datosMedia = barajar([...base, quinto]);
  const sumaMedia = datosMedia.reduce((s, v) => s + v, 0);

  // Mediana con cantidad impar (7 datos)
  const impares = Array.from({ length: 7 }, () => entero(1, 30));
  const ordImpares = [...impares].sort((x, y) => x - y);

  // Mediana con cantidad par (6 datos) y resultado entero
  let pares: number[] = [];
  let ordPares: number[] = [];
  do {
    pares = Array.from({ length: 6 }, () => entero(1, 30));
    ordPares = [...pares].sort((x, y) => x - y);
  } while ((ordPares[2] + ordPares[3]) % 2 !== 0 || ordPares[2] === ordPares[3]);
  const medianaPar = (ordPares[2] + ordPares[3]) / 2;

  // Moda única en una lista de tallas
  const tallas = [36, 37, 38, 39, 40, 41, 42];
  const modaTalla = azar(tallas);
  const otras = barajar(tallas.filter((t) => t !== modaTalla)).slice(0, 4);
  const listaTallas = barajar([modaTalla, modaTalla, modaTalla, otras[0], otras[0], otras[1], otras[2], otras[3]]);

  // Puntaje que falta para un promedio
  const nPruebas = azar([3, 4, 5]);
  const promActual = azar([50, 55, 60, 65, 70]);
  const sube = azar([2, 3, 4, 5]);
  const promDeseado = promActual + sube;
  const falta = promDeseado * (nPruebas + 1) - promActual * nPruebas;

  const caso = azar([
    { texto: 'Una tienda quiere saber qué talla de polera pedir en mayor cantidad.', c: 'Moda' },
    { texto: 'Se quiere resumir los sueldos de una empresa donde el gerente gana 15 veces más que el resto.', c: 'Mediana' },
    { texto: 'Se calcula la nota final de una asignatura en que todas las pruebas valen lo mismo.', c: 'Media' },
    { texto: 'Se quiere saber cuál es el deporte favorito del curso.', c: 'Moda' },
    { texto: 'Se resume el precio de las casas de un barrio donde hay una mansión muy cara.', c: 'Mediana' },
  ]);

  return [
    {
      id: `ed-media-${datosMedia.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Media',
      pregunta: `Calcula la media de estos datos: ${datosMedia.join(', ')}.`,
      respuesta: sumaMedia / 5,
      metodo: 'Suma todos los datos y divide por la cantidad (5).',
      explicacion: `${datosMedia.join(' + ')} = ${sumaMedia}. ${sumaMedia} ÷ 5 = ${sumaMedia / 5}.`,
    },
    {
      id: `ed-mediana7-${impares.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Mediana',
      pregunta: `¿Cuál es la mediana de estos 7 datos? ${impares.join(', ')}.`,
      respuesta: ordImpares[3],
      metodo: 'Ordena de menor a mayor y toma el dato del centro (el 4.º).',
      explicacion: `Ordenados: ${ordImpares.join(', ')}. El del centro es ${ordImpares[3]}.`,
    },
    {
      id: `ed-mediana6-${pares.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Mediana (cantidad par)',
      pregunta: `¿Cuál es la mediana de estos 6 datos? ${pares.join(', ')}.`,
      respuesta: medianaPar,
      metodo: 'Ordena. Con 6 datos hay dos en el centro (3.º y 4.º): promédialos.',
      explicacion: `Ordenados: ${ordPares.join(', ')}. (${ordPares[2]} + ${ordPares[3]}) ÷ 2 = ${medianaPar}.`,
    },
    {
      id: `ed-moda-${listaTallas.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Moda',
      pregunta: `Tallas de zapatillas vendidas en un día: ${listaTallas.join(', ')}. ¿Cuál es la moda?`,
      respuesta: modaTalla,
      metodo: 'Cuenta cuántas veces aparece cada talla. La moda es la que más se repite.',
      explicacion: `La talla ${modaTalla} aparece 3 veces; ninguna otra aparece tanto.`,
    },
    {
      id: `ed-falta-${nPruebas}-${promActual}-${promDeseado}`,
      tipo: 'numero',
      etiqueta: 'Lo que falta',
      pregunta: `Una estudiante tiene ${nPruebas} pruebas con promedio ${promActual} puntos. ¿Cuántos puntos necesita en la siguiente para que su promedio sea ${promDeseado}? Todas valen lo mismo.`,
      respuesta: falta,
      metodo: 'Suma necesaria = promedio deseado × cantidad total de pruebas. Réstale lo que ya suma.',
      explicacion: `Necesita ${promDeseado} × ${nPruebas + 1} = ${promDeseado * (nPruebas + 1)}. Ya tiene ${promActual} × ${nPruebas} = ${promActual * nPruebas}. Le faltan ${falta}.`,
    },
    {
      id: `ed-cual-${caso.texto.length}`,
      tipo: 'alternativas',
      etiqueta: '¿Qué medida?',
      pregunta: `${caso.texto} ¿Qué medida conviene usar?`,
      opciones: barajar(['Media', 'Mediana', 'Moda']),
      correcta: caso.c,
      metodo: '¿Lo que más se repite? Moda. ¿Hay datos extremos? Mediana. ¿Todos cuentan por igual? Media.',
      explicacion:
        caso.c === 'Moda'
          ? 'Se busca lo que más se repite: la moda.'
          : caso.c === 'Mediana'
            ? 'Un dato extremo arrastra la media; la mediana se mantiene en el centro.'
            : 'Todos los datos cuentan por igual: la media.',
    },
  ];
}

/** 2,4 con coma decimal y sin ceros sobrantes. */
function decimalCl(v: number): string {
  return String(Math.round(v * 100) / 100).replace('.', ',');
}

function generarTablasGraficos(): EjercicioExtra[] {
  // Frecuencia relativa en porcentaje
  const n = azar([20, 25, 40, 50]);
  // Con n = 40 solo una f par da porcentaje entero
  const pctOk = n === 40 ? 2 * entero(1, 19) : entero(1, n - 1);

  // Tabla de notas: frecuencia acumulada y «k o más»
  const notas = [4, 5, 6, 7];
  const fNotas = notas.map(() => entero(2, 9));
  const nNotas = fNotas.reduce((s, v) => s + v, 0);
  const k = azar([1, 2]);
  const acumK = fNotas.slice(0, k + 1).reduce((s, v) => s + v, 0);
  const masQue = nNotas - acumK;
  const tablaTxt = notas.map((x, i) => `${fNotas[i]} con ${x}`).join(', ');

  // Promedio desde una tabla: valores 0 a 3
  let fp: number[] = [];
  let suma = 0;
  let np = 0;
  let naive = 0;
  do {
    fp = [0, 1, 2, 3].map(() => entero(1, 6));
    np = fp.reduce((s, v) => s + v, 0);
    suma = fp.reduce((s, v, i) => s + v * i, 0);
    naive = 1.5;
  } while ((suma * 10) % np !== 0 || suma === 6 || Math.abs(suma / np - naive) < 1e-9 || Math.abs(suma / 4 - suma / np) < 1e-9);
  const promedio = suma / np;
  const opcionesProm = barajar([decimalCl(promedio), decimalCl(suma / 4), '1,5', String(suma)]);

  // Moda desde la tabla
  const cats = ['fútbol', 'básquetbol', 'vóleibol', 'tenis'];
  let fm: number[] = [];
  do fm = cats.map(() => entero(2, 12));
  while (fm.filter((v) => v === Math.max(...fm)).length !== 1);
  const moda = cats[fm.indexOf(Math.max(...fm))];

  const grafico = azar([
    { texto: 'Mostrar cómo cambió la cantidad de lluvia mes a mes durante un año.', c: 'Línea' },
    { texto: 'Mostrar qué porcentaje del presupuesto del colegio va a cada área.', c: 'Circular' },
    { texto: 'Comparar cuántos estudiantes eligió cada electivo.', c: 'Barras' },
    { texto: 'Mostrar la evolución del precio de la bencina semana a semana.', c: 'Línea' },
    { texto: 'Mostrar qué parte del día dedicas a dormir, estudiar y otras actividades.', c: 'Circular' },
    { texto: 'Comparar las ventas de cada sabor de helado en un día.', c: 'Barras' },
  ]);

  return [
    {
      id: `tg-fr-${n}-${pctOk}`,
      tipo: 'numero',
      etiqueta: 'Frecuencia relativa',
      pregunta: `En una encuesta a ${n} personas, ${pctOk} prefieren el campo. ¿Cuál es la frecuencia relativa de «campo», en porcentaje? Escribe solo el número.`,
      respuesta: (100 * pctOk) / n,
      metodo: 'fr = f ÷ n. Multiplica por 100 para el porcentaje.',
      explicacion: `${pctOk} ÷ ${n} = ${decimalCl(pctOk / n)} = ${(100 * pctOk) / n}%.`,
    },
    {
      id: `tg-acum-${fNotas.join('-')}-${k}`,
      tipo: 'numero',
      etiqueta: 'Frecuencia acumulada',
      pregunta: `Notas de un curso: ${tablaTxt}. ¿Cuántos estudiantes tienen nota ${notas[k]} o menos?`,
      respuesta: acumK,
      metodo: `Suma las f desde la primera fila hasta la del ${notas[k]}: es la F de esa nota.`,
      explicacion: `${fNotas.slice(0, k + 1).join(' + ')} = ${acumK}.`,
    },
    {
      id: `tg-mas-${fNotas.join('-')}-${k}`,
      tipo: 'numero',
      etiqueta: 'Más que',
      pregunta: `Notas de un curso: ${tablaTxt}. ¿Cuántos estudiantes tienen nota mayor que ${notas[k]}?`,
      respuesta: masQue,
      metodo: `Total menos la F del ${notas[k]}, o suma las f de las filas de abajo.`,
      explicacion: `Total ${nNotas}. ${nNotas} − ${acumK} = ${masQue}.`,
    },
    {
      id: `tg-prom-${fp.join('-')}`,
      tipo: 'alternativas',
      etiqueta: 'Promedio desde tabla',
      pregunta: `Cantidad de hermanos de un grupo: ${fp[0]} personas tienen 0, ${fp[1]} tienen 1, ${fp[2]} tienen 2 y ${fp[3]} tienen 3. ¿Cuál es el promedio de hermanos?`,
      opciones: opcionesProm,
      correcta: decimalCl(promedio),
      metodo: 'Multiplica cada cantidad de hermanos por su f, suma y divide por el total de personas.',
      explicacion: `Σ = 0·${fp[0]} + 1·${fp[1]} + 2·${fp[2]} + 3·${fp[3]} = ${suma}. Personas: ${np}. ${suma} ÷ ${np} = ${decimalCl(promedio)}.`,
    },
    {
      id: `tg-moda-${fm.join('-')}`,
      tipo: 'alternativas',
      etiqueta: 'Moda desde tabla',
      pregunta: `Deporte favorito: ${cats.map((c, i) => `${c} ${fm[i]}`).join(', ')}. ¿Cuál es la moda?`,
      opciones: barajar([...cats]),
      correcta: moda,
      metodo: 'La moda es el dato con la frecuencia más alta.',
      explicacion: `${moda} tiene la f más alta (${Math.max(...fm)}).`,
    },
    {
      id: `tg-graf-${grafico.texto.length}`,
      tipo: 'alternativas',
      etiqueta: '¿Qué gráfico?',
      pregunta: `${grafico.texto} ¿Qué gráfico conviene?`,
      opciones: barajar(['Barras', 'Circular', 'Línea']),
      correcta: grafico.c,
      metodo: 'Barras para comparar categorías, circular para partes de un total y línea para cambios en el tiempo.',
      explicacion:
        grafico.c === 'Línea' ? 'Cambia en el tiempo: línea.' : grafico.c === 'Circular' ? 'Son partes de un total: circular.' : 'Se comparan categorías: barras.',
    },
  ];
}

/** n datos enteros distintos entre min y max, de menor a mayor. */
function datosOrdenados(n: number, min: number, max: number): number[] {
  const set = new Set<number>();
  while (set.size < n) set.add(entero(min, max));
  return [...set].sort((a, b) => a - b);
}

/** Baraja hasta que la lista no quede ya ordenada. */
function desordenar(orden: number[]): number[] {
  let lista = barajar(orden);
  while (lista.every((v, i) => v === orden[i])) lista = barajar(orden);
  return lista;
}

function generarMedidasPosicion(): EjercicioExtra[] {
  // Q1 con n = 8 (promedio entero de los dos centrales de la mitad de abajo)
  let par: number[] = [];
  do par = datosOrdenados(8, 2, 40);
  while ((par[1] + par[2]) % 2 !== 0);
  const q1Par = (par[1] + par[2]) / 2;

  // RIC con n impar (7 u 11): Q1 y Q3 son datos de la lista
  const nImpar = azar([7, 11]);
  const impar = datosOrdenados(nImpar, 1, 60);
  const mitad = (nImpar - 1) / 2;
  const q1Impar = impar[(mitad - 1) / 2];
  const q3Impar = impar[mitad + 1 + (mitad - 1) / 2];
  const ric = q3Impar - q1Impar;

  // Porcentaje entre dos de los cinco números
  const nombres = ['el mínimo', 'Q1', 'Q2', 'Q3', 'el máximo'];
  const [desde, hasta] = azar([
    [1, 3],
    [0, 1],
    [2, 4],
    [0, 3],
    [3, 4],
    [1, 4],
    [0, 2],
  ]);
  const pctTramo = (hasta - desde) * 25;
  const base = entero(3, 6) * 10;
  const cinco = [base, base + entero(1, 3) * 10, base + 40 + entero(0, 1) * 10, base + 70 + entero(0, 2) * 10, base + 130];

  // Percentil ↔ cuartil
  const equivalencia = azar([
    { p: 'P25', q: 'Q1' },
    { p: 'P50', q: 'Q2 (la mediana)' },
    { p: 'P75', q: 'Q3' },
  ]);

  // Límite superior de atípicos (RIC par para que 1,5·RIC sea entero)
  const q1L = entero(5, 40);
  const ricL = 2 * entero(3, 12);
  const q3L = q1L + ricL;
  const limite = q3L + (3 * ricL) / 2;

  // Comparar dos cajones con la misma mediana
  const med = entero(10, 20) * 5;
  const ancho = [2 * entero(2, 4), 2 * entero(6, 9)];
  const masAncho = azar([0, 1]);
  const ricA = masAncho === 0 ? ancho[1] : ancho[0];
  const ricB = masAncho === 0 ? ancho[0] : ancho[1];
  const curso = masAncho === 0 ? 'Curso A' : 'Curso B';

  return [
    {
      id: `mp-q1par-${par.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Q1 con n par',
      pregunta: `Datos: ${desordenar(par).join(', ')}. ¿Cuánto vale el primer cuartil (Q1)?`,
      respuesta: q1Par,
      metodo: 'Ordena. Con 8 datos, la mitad de abajo son los 4 primeros; Q1 es el promedio de sus dos centrales.',
      explicacion: `Ordenados: ${par.join(', ')}. Mitad de abajo: ${par.slice(0, 4).join(', ')}. Q1 = (${par[1]} + ${par[2]}) ÷ 2 = ${q1Par}.`,
    },
    {
      id: `mp-ric-${impar.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Rango intercuartílico',
      pregunta: `Datos ordenados: ${impar.join(', ')}. ¿Cuánto vale el rango intercuartílico (RIC)?`,
      respuesta: ric,
      metodo: `Q2 es el dato del centro y no entra en las mitades. Q1 y Q3 son el centro de cada mitad de ${mitad} datos. RIC = Q3 − Q1.`,
      explicacion: `Q2 = ${impar[mitad]}. Q1 = ${q1Impar} y Q3 = ${q3Impar}. RIC = ${q3Impar} − ${q1Impar} = ${ric}.`,
    },
    {
      id: `mp-pct-${cinco.join('-')}-${desde}-${hasta}`,
      tipo: 'alternativas',
      etiqueta: 'Leer el cajón',
      pregunta: `Un diagrama de cajón tiene mínimo ${cinco[0]}, Q1 = ${cinco[1]}, Q2 = ${cinco[2]}, Q3 = ${cinco[3]} y máximo ${cinco[4]}. ¿Qué porcentaje de los datos está entre ${cinco[desde]} y ${cinco[hasta]}?`,
      opciones: ['25%', '50%', '75%', '100%'],
      correcta: `${pctTramo}%`,
      metodo: 'Cada tramo del diagrama (mín–Q1, Q1–Q2, Q2–Q3, Q3–máx) guarda el 25% de los datos.',
      explicacion: `De ${nombres[desde]} a ${nombres[hasta]} hay ${hasta - desde} tramo${hasta - desde === 1 ? '' : 's'} de 25%: ${pctTramo}%.`,
    },
    {
      id: `mp-equiv-${equivalencia.p}`,
      tipo: 'alternativas',
      etiqueta: 'Percentil y cuartil',
      pregunta: `¿A qué medida equivale el percentil ${equivalencia.p}?`,
      opciones: ['Q1', 'Q2 (la mediana)', 'Q3', 'El máximo'],
      correcta: equivalencia.q,
      metodo: 'El percentil k deja el k% de los datos debajo. Los cuartiles dejan 25%, 50% y 75%.',
      explicacion: `${equivalencia.p} deja el ${equivalencia.p.slice(1)}% de los datos debajo: es ${equivalencia.q}.`,
    },
    {
      id: `mp-lim-${q1L}-${q3L}`,
      tipo: 'numero',
      etiqueta: 'Límite de atípicos',
      pregunta: `En un diagrama de cajón, Q1 = ${q1L} y Q3 = ${q3L}. ¿Cuál es el límite superior (Q3 + 1,5 · RIC) sobre el que un dato es atípico?`,
      respuesta: limite,
      metodo: 'RIC = Q3 − Q1. Multiplica por 1,5 y súmalo a Q3.',
      explicacion: `RIC = ${q3L} − ${q1L} = ${ricL}. 1,5 · ${ricL} = ${(3 * ricL) / 2}. Límite = ${q3L} + ${(3 * ricL) / 2} = ${limite}.`,
    },
    {
      id: `mp-comp-${med}-${ricA}-${ricB}`,
      tipo: 'alternativas',
      etiqueta: 'Comparar cajones',
      pregunta: `Dos cursos tienen mediana ${med}. En el Curso A, Q1 = ${med - ricA / 2} y Q3 = ${med + ricA / 2}; en el Curso B, Q1 = ${med - ricB / 2} y Q3 = ${med + ricB / 2}. ¿En qué curso el 50% central de los datos está más disperso?`,
      opciones: ['Curso A', 'Curso B', 'Igual en ambos'],
      correcta: curso,
      metodo: 'La dispersión del 50% central es el RIC = Q3 − Q1, el ancho del cajón. La mediana no la mide.',
      explicacion: `RIC del Curso A = ${ricA} y del Curso B = ${ricB}. Más disperso: ${curso}.`,
    },
  ];
}

function factorial(n: number): number {
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
}

/** n · (n − 1) · … con r factores: ordenar r de n (permutación). */
function variacion(n: number, r: number): number {
  let p = 1;
  for (let i = 0; i < r; i++) p *= n - i;
  return p;
}

/** Elegir r de n sin orden (combinación). */
function combinacion(n: number, r: number): number {
  return variacion(n, r) / factorial(r);
}

function factores(n: number, r: number): string {
  return Array.from({ length: r }, (_, i) => n - i).join(' · ');
}

function generarPermutacionCombinatoria(): EjercicioExtra[] {
  // Principio multiplicativo
  const x = entero(2, 6);
  const y = entero(2, 5);
  const z = entero(2, 4);
  const mult = azar([
    {
      pregunta: `Para la salida tienes ${x} poleras, ${y} pantalones y ${z} pares de zapatillas. ¿Cuántas tenidas distintas puedes armar con una prenda de cada tipo?`,
      partes: 'poleras, pantalones y zapatillas',
    },
    {
      pregunta: `Un local de sándwiches ofrece ${x} tipos de pan, ${y} rellenos y ${z} salsas. Si eliges uno de cada uno, ¿cuántos sándwiches distintos puedes pedir?`,
      partes: 'panes, rellenos y salsas',
    },
    {
      pregunta: `Para ir de tu casa al colegio hay ${x} caminos hasta la plaza, ${y} desde la plaza hasta la avenida y ${z} desde la avenida hasta el colegio. ¿Cuántos recorridos distintos hay?`,
      partes: 'los tramos del recorrido',
    },
  ]);

  // Permutación: ordenar a todos o solo algunos lugares
  const enFila = azar([true, false]);
  const nFila = entero(4, 6);
  const nPodio = entero(6, 12);
  const rPodio = azar([2, 3]);
  const perm = enFila
    ? {
        id: `pcb-fila-${nFila}`,
        pregunta: `¿De cuántas formas distintas se pueden ordenar ${nFila} amigos en una fila para una foto?`,
        respuesta: factorial(nFila),
        metodo: `El 1.er lugar tiene ${nFila} opciones, el 2.º una menos, y así hasta el último: ${nFila}!.`,
        explicacion: `${nFila}! = ${factores(nFila, nFila)} = ${factorial(nFila)}.`,
      }
    : {
        id: `pcb-podio-${nPodio}-${rPodio}`,
        pregunta:
          rPodio === 3
            ? `En una carrera corren ${nPodio} estudiantes. ¿De cuántas formas distintas pueden quedar el 1.º, el 2.º y el 3.er lugar?`
            : `Entre ${nPodio} postulantes se elige un presidente y un vicepresidente. ¿De cuántas formas distintas se puede hacer?`,
        respuesta: variacion(nPodio, rPodio),
        metodo: `Importa el orden y nadie se repite: ${rPodio} factores, empezando en ${nPodio} y bajando de a uno.`,
        explicacion: `${factores(nPodio, rPodio)} = ${variacion(nPodio, rPodio)}.`,
      };

  // Combinación
  const nComb = entero(5, 10);
  const rComb = azar([2, 3]);
  const comb = azar([
    `De ${nComb} compañeros se eligen ${rComb} para el equipo de debate, sin cargos. ¿De cuántas formas se puede formar el equipo?`,
    `Una heladería tiene ${nComb} sabores. ¿Cuántas copas distintas de ${rComb} sabores diferentes se pueden armar? (El orden de los sabores no importa.)`,
    `Debes elegir ${rComb} de ${nComb} libros para llevar de vacaciones. ¿De cuántas formas puedes elegirlos?`,
  ]);

  // ¿Qué cálculo corresponde?
  const nCalc = entero(6, 9);
  const calc = azar([
    { texto: `Elegir presidente, secretario y tesorero entre ${nCalc} postulantes.`, orden: true },
    { texto: `Formar un código de 3 letras distintas usando ${nCalc} letras.`, orden: true },
    { texto: `Ordenar a 3 de ${nCalc} corredores en el podio.`, orden: true },
    { texto: `Elegir 3 de ${nCalc} compañeros para un equipo, sin cargos.`, orden: false },
    { texto: `Elegir 3 de ${nCalc} sabores para una copa de helado.`, orden: false },
    { texto: `Repartir una mano de 3 cartas tomadas de ${nCalc} cartas.`, orden: false },
  ]);
  const opPerm = factores(nCalc, 3);
  const opComb = `${factores(nCalc, 3)} ÷ 3!`;
  const opcionesCalc = [opPerm, opComb, `${nCalc} · ${nCalc} · ${nCalc}`, `${nCalc} + ${nCalc - 1} + ${nCalc - 2}`];

  // Juntos o «al menos uno»
  const juntos = azar([true, false]);
  const nJ = entero(4, 6);
  const h = entero(4, 6);
  const m = entero(2, 4);
  const cierre = juntos
    ? {
        id: `pcb-juntos-${nJ}`,
        etiqueta: 'Juntos',
        pregunta: `${nJ} amigos se ordenan en una fila para una foto, y dos de ellos quieren estar juntos. ¿De cuántas formas se pueden ordenar? Escribe solo el número.`,
        respuesta: factorial(nJ - 1) * 2,
        metodo: 'Pega a los dos en un bloque: ordena las piezas y multiplica por las 2 formas de ordenar el bloque por dentro.',
        explicacion: `Piezas: ${nJ - 1}. ${nJ - 1}! · 2! = ${factorial(nJ - 1)} · 2 = ${factorial(nJ - 1) * 2}.`,
      }
    : {
        id: `pcb-almenos-${h}-${m}`,
        etiqueta: 'Al menos uno',
        pregunta: `Hay ${h} hombres y ${m} mujeres. Se elige una comisión de 3 personas, sin cargos. ¿Cuántas comisiones tienen al menos una mujer? Escribe solo el número.`,
        respuesta: combinacion(h + m, 3) - combinacion(h, 3),
        metodo: 'Al menos una mujer = todas las comisiones − las que tienen solo hombres.',
        explicacion: `Todas: ${factores(h + m, 3)} ÷ 3! = ${combinacion(h + m, 3)}. Solo hombres: ${factores(h, 3)} ÷ 3! = ${combinacion(h, 3)}. ${combinacion(h + m, 3)} − ${combinacion(h, 3)} = ${combinacion(h + m, 3) - combinacion(h, 3)}.`,
      };

  return [
    {
      id: `pcb-mult-${x}-${y}-${z}-${mult.partes.length}`,
      tipo: 'numero',
      etiqueta: 'Multiplicativo',
      pregunta: `${mult.pregunta} Escribe solo el número.`,
      respuesta: x * y * z,
      metodo: `Eliges una cosa «y» otra «y» otra: multiplica las opciones de ${mult.partes}.`,
      explicacion: `${x} · ${y} · ${z} = ${x * y * z}.`,
    },
    {
      id: perm.id,
      tipo: 'numero',
      etiqueta: 'Permutación',
      pregunta: `${perm.pregunta} Escribe solo el número.`,
      respuesta: perm.respuesta,
      metodo: perm.metodo,
      explicacion: perm.explicacion,
    },
    {
      id: `pcb-comb-${nComb}-${rComb}-${comb.length}`,
      tipo: 'numero',
      etiqueta: 'Combinación',
      pregunta: `${comb} Escribe solo el número.`,
      respuesta: combinacion(nComb, rComb),
      metodo: `El orden no importa: cuenta con orden (${factores(nComb, rComb)}) y divide por ${rComb}!.`,
      explicacion: `${factores(nComb, rComb)} ÷ ${rComb}! = ${variacion(nComb, rComb)} ÷ ${factorial(rComb)} = ${combinacion(nComb, rComb)}.`,
    },
    {
      id: `pcb-calc-${nCalc}-${calc.texto.length}`,
      tipo: 'alternativas',
      etiqueta: '¿Qué cálculo?',
      pregunta: `¿Qué cálculo da la cantidad de formas? ${calc.texto}`,
      opciones: barajar(opcionesCalc),
      correcta: calc.orden ? opPerm : opComb,
      metodo: 'Cambia a dos de lugar: si el resultado es otro, importa el orden y no se divide. Nadie puede elegirse dos veces.',
      explicacion: calc.orden
        ? `Importa el orden y no se repite: ${opPerm} = ${variacion(nCalc, 3)}.`
        : `No importa el orden: ${opComb} = ${combinacion(nCalc, 3)}.`,
    },
    {
      id: cierre.id,
      tipo: 'numero',
      etiqueta: cierre.etiqueta,
      pregunta: cierre.pregunta,
      respuesta: cierre.respuesta,
      metodo: cierre.metodo,
      explicacion: cierre.explicacion,
    },
  ];
}

/** Desviaciones (suman 0) con varianza entera: los datos se arman sumándolas a una media. */
const DESVIOS_VARIANZA: number[][] = [
  [-2, 2],
  [-1, -1, 1, 1],
  [-3, -1, 1, 3],
  [-2, -1, 0, 1, 2],
  [-3, -1, 0, 1, 3],
  [-4, -2, 0, 2, 4],
  [-3, -3, 3, 3],
  [-2, -2, 2, 2],
  [-3, -1, -1, 0, 0, 5],
  [-6, 0, 0, 6],
];

function generarMedidasDispersion(): EjercicioExtra[] {
  // Rango, a veces con un dato atípico
  const baseRango = entero(8, 20);
  const rangoDatos = barajar([...Array.from({ length: 5 }, () => baseRango + entero(0, 8)), ...(azar([true, false]) ? [baseRango + entero(20, 35)] : [])]);
  const rango = Math.max(...rangoDatos) - Math.min(...rangoDatos);
  const ctxRango = azar([
    { texto: 'Los minutos que tardaron unos corredores fueron', unidad: 'minutos' },
    { texto: 'Las canastas de un jugador en sus partidos fueron', unidad: 'canastas' },
    { texto: 'Los goles de un equipo de balonmano en sus partidos fueron', unidad: 'goles' },
  ]);

  // Varianza desde los datos
  const desv = azar(DESVIOS_VARIANZA);
  const mediaV = entero(5, 15);
  const datosV = barajar(desv.map((d) => mediaV + d));
  const sumaCuad = desv.reduce((s, d) => s + d * d, 0);
  const varianza = sumaCuad / desv.length;

  // Desviación estándar desde la varianza
  const sigma = entero(2, 12);
  const unidadSigma = azar([
    { var: 'cm²', u: 'cm', que: 'las estaturas de un equipo' },
    { var: 'puntos²', u: 'puntos', que: 'los puntajes de un ensayo' },
    { var: 'kg²', u: 'kg', que: 'los pesos de unas mochilas' },
  ]);

  // ¿Qué grupo es más homogéneo?
  const sA = entero(2, 15);
  let sB = entero(2, 15);
  while (sB === sA) sB = entero(2, 15);
  const mA = entero(45, 65);
  const mB = entero(45, 65);
  const opcionesHomog = ['El grupo A', 'El grupo B', 'No se puede saber: las medias son distintas'];
  const fmt = (x: number) => (x / 10).toString().replace('.', ',');

  // Transformaciones
  const s0 = entero(2, 6);
  const suma = entero(1, 10);
  const k = entero(2, 4);
  const transf = azar([
    { op: `se le suma ${suma} puntos a cada puntaje`, pide: 'la nueva desviación estándar', resp: s0, expl: `Sumar a todos no cambia σ: sigue siendo ${s0}.` },
    { op: `se multiplica cada puntaje por ${k}`, pide: 'la nueva desviación estándar', resp: s0 * k, expl: `Multiplicar por ${k} multiplica σ por ${k}: ${s0} · ${k} = ${s0 * k}.` },
    { op: `se multiplica cada puntaje por ${k}`, pide: 'la nueva varianza', resp: s0 * s0 * k * k, expl: `σ² = ${s0}² = ${s0 * s0}. Multiplicar por ${k} multiplica σ² por ${k}² = ${k * k}: ${s0 * s0} · ${k * k} = ${s0 * s0 * k * k}.` },
    { op: `se suma ${suma} a cada puntaje y luego se multiplica cada resultado por ${k}`, pide: 'la nueva desviación estándar', resp: s0 * k, expl: `El + ${suma} no cambia σ; el × ${k} la multiplica: ${s0} · ${k} = ${s0 * k}.` },
  ]);

  return [
    {
      id: `md-rango-${rangoDatos.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Rango',
      pregunta: `${ctxRango.texto} ${rangoDatos.join(', ')}. ¿Cuál es el rango? Escribe solo el número.`,
      respuesta: rango,
      metodo: 'Rango = dato más grande − dato más chico. Incluye los datos atípicos.',
      explicacion: `${Math.max(...rangoDatos)} − ${Math.min(...rangoDatos)} = ${rango} ${ctxRango.unidad}.`,
    },
    {
      id: `md-var-${datosV.join('-')}`,
      tipo: 'numero',
      etiqueta: 'Varianza',
      pregunta: `Calcula la varianza de los datos ${datosV.join(', ')}. Escribe solo el número.`,
      respuesta: varianza,
      metodo: 'Calcula la media, resta la media a cada dato, eleva al cuadrado, suma y divide por la cantidad de datos.',
      explicacion: `Media ${mediaV}. Distancias: ${desv.map((d) => (d < 0 ? `−${-d}` : String(d))).join(', ')}. Cuadrados: ${desv.map((d) => d * d).join(' + ')} = ${sumaCuad}. σ² = ${sumaCuad} ÷ ${desv.length} = ${varianza}.`,
    },
    {
      id: `md-sigma-${sigma}-${unidadSigma.u}`,
      tipo: 'numero',
      etiqueta: 'Desviación estándar',
      pregunta: `La varianza de ${unidadSigma.que} es ${sigma * sigma} ${unidadSigma.var}. ¿Cuál es la desviación estándar, en ${unidadSigma.u}? Escribe solo el número.`,
      respuesta: sigma,
      metodo: 'σ = √σ²: busca el número que multiplicado por sí mismo da la varianza.',
      explicacion: `√${sigma * sigma} = ${sigma} ${unidadSigma.u}.`,
    },
    {
      id: `md-homog-${mA}-${sA}-${mB}-${sB}`,
      tipo: 'alternativas',
      etiqueta: 'Homogeneidad',
      pregunta: `En un ensayo, el grupo A promedió ${mA} puntos con desviación estándar ${fmt(sA)}, y el grupo B promedió ${mB} puntos con desviación estándar ${fmt(sB)}. ¿Qué grupo tiene resultados más homogéneos?`,
      opciones: opcionesHomog,
      correcta: sA < sB ? opcionesHomog[0] : opcionesHomog[1],
      metodo: 'La homogeneidad la dice la desviación estándar, no el promedio: la más chica es la del grupo más parejo.',
      explicacion: `σ de A = ${fmt(sA)} y σ de B = ${fmt(sB)}. Es más homogéneo el grupo ${sA < sB ? 'A' : 'B'}.`,
    },
    {
      id: `md-transf-${s0}-${suma}-${k}-${transf.op.length}-${transf.pide.length}`,
      tipo: 'numero',
      etiqueta: 'Transformaciones',
      pregunta: `Los puntajes de un curso tienen desviación estándar ${s0}. Si ${transf.op}, ¿cuál es ${transf.pide}? Escribe solo el número.`,
      respuesta: transf.resp,
      metodo: 'Sumar lo mismo a todos no cambia σ ni σ². Multiplicar por k multiplica σ por k y σ² por k².',
      explicacion: transf.expl,
    },
  ];
}

function generarDistribucionBinomial(): EjercicioExtra[] {
  // Media μ = n · p (entera)
  const pares: [number, number][] = [];
  for (const n of [20, 40, 50, 60, 100, 200, 300]) for (const p of [5, 10, 20, 25, 30, 40, 50]) if ((n * p) % 100 === 0) pares.push([n, p]);
  const [nMedia, pMedia] = azar(pares);
  const ctxMedia = azar([
    { texto: `Una máquina produce un ${pMedia}% de piezas defectuosas. En un lote de ${nMedia} piezas, ¿cuántas defectuosas se esperan?`, que: 'piezas defectuosas' },
    { texto: `Un ${pMedia}% de los pasajeros llega tarde a un vuelo. En un vuelo con ${nMedia} pasajeros, ¿cuántos se espera que lleguen tarde?`, que: 'pasajeros atrasados' },
    { texto: `Una semilla germina con probabilidad ${pMedia}%. Si se siembran ${nMedia}, ¿cuántas se espera que germinen?`, que: 'semillas' },
  ]);

  // Caminos C(n, k)
  const nCam = entero(4, 7);
  const kCam = entero(1, nCam - 1);
  const caminos = combinacion(nCam, kCam);

  // n = 2 con p múltiplo de 10: porcentajes enteros
  const p2 = azar([10, 20, 30, 40, 60, 70, 80, 90]);
  const q2 = 100 - p2;
  const d = (pct: number) => String(pct / 100).replace('.', ',');
  const caso2 = azar([
    { pide: 'exactamente una', resp: (2 * p2 * q2) / 100, metodo: 'Hay 2 caminos (acierta la 1.ª o la 2.ª); cada uno vale p · (1 − p).' },
    { pide: 'al menos una', resp: 100 - (q2 * q2) / 100, metodo: '«Al menos una» = 1 − P(ninguna) = 1 − (1 − p)².' },
    { pide: 'las dos', resp: (p2 * p2) / 100, metodo: 'Las dos a la vez: p · p.' },
  ]);
  const expl2 =
    caso2.pide === 'exactamente una'
      ? `C(2, 1) · ${d(p2)} · ${d(q2)} = 2 · ${d((p2 * q2) / 100)} = ${d(caso2.resp)} = ${caso2.resp}%.`
      : caso2.pide === 'al menos una'
        ? `1 − ${d(q2)}² = 1 − ${d((q2 * q2) / 100)} = ${d(caso2.resp)} = ${caso2.resp}%.`
        : `${d(p2)}² = ${d(caso2.resp)} = ${caso2.resp}%.`;

  // Moneda: exactamente k caras en n lanzamientos (fracción sobre 2ⁿ)
  const nMon = entero(3, 4);
  const kMon = entero(1, nMon - 1);
  const total = 2 ** nMon;
  const cMon = combinacion(nMon, kMon);
  const correctaMon = `${cMon}/${total}`;
  const malasMon = [`1/${total}`, `${kMon}/${nMon}`, `${cMon}/${nMon * 2}`, `${cMon + 1}/${total}`].filter((x) => x !== correctaMon);
  const opcionesMon = barajar([correctaMon, ...[...new Set(malasMon)].slice(0, 3)]);

  const ctx2 = azar([
    { frase: `Una tiradora acierta el ${p2}% de sus tiros`, intento: 'tiros', sujeto: 'acierte' },
    { frase: `Un arquero ataja el ${p2}% de los penales`, intento: 'penales', sujeto: 'ataje' },
    { frase: `Un semáforo está en verde el ${p2}% de las veces que llegas a él`, intento: 'días', sujeto: 'lo encuentres en verde' },
  ]);
  const fmtDec = (x: number) => String(x).replace('.', ',');

  // ¿Es binomial?
  const opcionesBin = ['Sí, es binomial', 'No: p no es constante', 'No: n no es fijo', 'No: hay más de 2 resultados'];
  const sit = azar([
    { texto: `Se lanza un dado ${entero(3, 8)} veces y se cuenta cuántas veces sale 6.`, correcta: 0 },
    { texto: `Se responden al azar ${entero(4, 10)} preguntas de 4 alternativas y se cuentan los aciertos.`, correcta: 0 },
    { texto: `Se sacan 3 bolitas de una urna con ${entero(3, 6)} rojas y ${entero(3, 6)} azules, sin devolverlas, y se cuentan las rojas.`, correcta: 1 },
    { texto: 'Se elige al azar a 4 personas de un curso de 10, sin repetir, y se cuentan las mujeres.', correcta: 1 },
    { texto: 'Se lanza una moneda hasta que salga cara y se cuentan los lanzamientos.', correcta: 2 },
    { texto: 'Un jugador patea penales hasta fallar uno y se cuentan los goles.', correcta: 2 },
    { texto: `Se lanza un dado ${entero(3, 6)} veces y se anota qué número sale cada vez.`, correcta: 3 },
  ]);

  return [
    {
      id: `bin-media-${nMedia}-${pMedia}-${ctxMedia.que.length}`,
      tipo: 'numero',
      etiqueta: 'Media',
      pregunta: `${ctxMedia.texto} Escribe solo el número.`,
      respuesta: (nMedia * pMedia) / 100,
      metodo: 'μ = n · p: total de intentos por la probabilidad de éxito (en decimal).',
      explicacion: `${nMedia} · ${fmtDec(pMedia / 100)} = ${(nMedia * pMedia) / 100} ${ctxMedia.que}.`,
    },
    {
      id: `bin-caminos-${nCam}-${kCam}`,
      tipo: 'numero',
      etiqueta: 'Caminos',
      pregunta: `En un test de ${nCam} preguntas, ¿de cuántas formas distintas se pueden acertar exactamente ${kCam}? Escribe solo el número.`,
      respuesta: caminos,
      metodo: `Elige cuáles ${kCam} de las ${nCam} preguntas aciertas, sin orden: C(${nCam}, ${kCam}).`,
      explicacion: `C(${nCam}, ${kCam}) = ${factores(nCam, kCam)} ÷ ${kCam}! = ${caminos}.`,
    },
    {
      id: `bin-dos-${p2}-${caso2.pide.length}-${ctx2.intento.length}`,
      tipo: 'numero',
      etiqueta: 'n = 2',
      pregunta: `${ctx2.frase}, y cada intento es independiente. En 2 ${ctx2.intento}, ¿cuál es la probabilidad, en porcentaje, de que ${ctx2.sujeto} ${caso2.pide === 'las dos' ? 'las dos veces' : caso2.pide === 'al menos una' ? 'al menos una vez' : 'exactamente una vez'}? Escribe solo el número.`,
      respuesta: caso2.resp,
      metodo: caso2.metodo,
      explicacion: expl2,
    },
    {
      id: `bin-moneda-${nMon}-${kMon}`,
      tipo: 'alternativas',
      etiqueta: 'Exactamente k',
      pregunta: `Se lanza una moneda ${nMon} veces. ¿Cuál es la probabilidad de obtener exactamente ${kMon} ${kMon === 1 ? 'cara' : 'caras'}?`,
      opciones: opcionesMon,
      correcta: correctaMon,
      metodo: `Cada resultado (por ejemplo, ${'C'.repeat(kMon)}${'S'.repeat(nMon - kMon)}) vale (1/2)^${nMon} = 1/${total}. Cuenta cuántos caminos tienen ${kMon} ${kMon === 1 ? 'cara' : 'caras'}: C(${nMon}, ${kMon}).`,
      explicacion: `C(${nMon}, ${kMon}) = ${cMon} caminos, cada uno de 1/${total}: ${cMon}/${total}.`,
    },
    {
      id: `bin-es-${sit.texto.length}-${sit.correcta}`,
      tipo: 'alternativas',
      etiqueta: '¿Es binomial?',
      pregunta: `¿Se puede usar el modelo binomial? ${sit.texto}`,
      opciones: opcionesBin,
      correcta: opcionesBin[sit.correcta]!,
      metodo: 'Revisa las 4 condiciones: n fijo, dos resultados, p constante e intentos independientes.',
      explicacion: [
        'Se cumplen las 4 condiciones: es binomial.',
        'Sin devolver, la probabilidad cambia de un intento a otro: no es binomial.',
        'No se sabe de antemano cuántos intentos habrá: no es binomial.',
        'Cada intento tiene más de dos resultados: no es binomial.',
      ][sit.correcta]!,
    },
  ];
}

function generarDistribucionNormal(): EjercicioExtra[] {
  const pct = (x: number) => `${String(x).replace('.', ',')}%`;
  const menos = (n: number) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const zTxt = (k: number) => (k === 0 ? 'μ' : k > 0 ? `μ + ${k === 1 ? '' : k}σ` : `μ − ${k === -1 ? '' : -k}σ`);

  // Porcentaje con la regla 68-95-99,7 (límites que caen en μ + kσ)
  const [mu1, s1] = azar([
    [60, 10],
    [50, 5],
    [70, 8],
    [100, 15],
    [500, 100],
    [500, 50],
  ] as const);
  const v = (k: number) => mu1 + k * s1;
  const casoPct = azar([
    { texto: `entre ${v(-1)} y ${v(1)}`, a: -1, b: 1, resp: 68, malas: [34, 95, 50] },
    { texto: `entre ${v(-2)} y ${v(2)}`, a: -2, b: 2, resp: 95, malas: [68, 47.5, 99.7] },
    { texto: `entre ${v(0)} y ${v(1)}`, a: 0, b: 1, resp: 34, malas: [68, 16, 50] },
    { texto: `entre ${v(-1)} y ${v(2)}`, a: -1, b: 2, resp: 81.5, malas: [95, 68, 47.5] },
    { texto: `más de ${v(1)}`, a: 1, b: 9, resp: 16, malas: [34, 32, 84] },
    { texto: `menos de ${v(-1)}`, a: -9, b: -1, resp: 16, malas: [34, 68, 84] },
    { texto: `más de ${v(2)}`, a: 2, b: 9, resp: 2.5, malas: [5, 13.5, 95] },
    { texto: `entre ${v(1)} y ${v(2)}`, a: 1, b: 2, resp: 13.5, malas: [34, 16, 27] },
    { texto: `menos de ${v(1)}`, a: -9, b: 1, resp: 84, malas: [68, 34, 16] },
  ]);
  const opcionesPct = barajar([casoPct.resp, ...casoPct.malas].map(pct));
  const limites = [casoPct.a, casoPct.b].filter((k) => Math.abs(k) < 9).map((k) => `${v(k)} = ${zTxt(k)}`).join(' y ');

  // Cuántos estudiantes (porcentaje × total, siempre entero)
  const casosCant = [
    { texto: 'entre μ − σ y μ + σ', p: 68, como: 'μ ± σ: 68%.' },
    { texto: 'entre μ − 2σ y μ + 2σ', p: 95, como: 'μ ± 2σ: 95%.' },
    { texto: 'más que μ + σ', p: 16, como: '50% − 34% = 16%.' },
    { texto: 'menos que μ + σ', p: 84, como: '50% + 34% = 84%.' },
    { texto: 'más que μ + 2σ', p: 2.5, como: '(100% − 95%) ÷ 2 = 2,5%.' },
    { texto: 'entre μ y μ + σ', p: 34, como: 'una franja: 34%.' },
  ];
  const opcionesCant: { n: number; c: (typeof casosCant)[number] }[] = [];
  for (const n of [200, 400, 500, 1000]) for (const c of casosCant) if (Number.isInteger((n * c.p) / 100)) opcionesCant.push({ n, c });
  const { n: nCant, c: casoCant } = azar(opcionesCant);
  const [mu2, s2] = azar([
    [60, 10],
    [500, 100],
    [70, 5],
    [150, 20],
  ] as const);
  const limitesCant = casoCant.texto.replace('μ − 2σ', String(mu2 - 2 * s2)).replace('μ + 2σ', String(mu2 + 2 * s2))
    .replace('μ − σ', String(mu2 - s2)).replace('μ + σ', String(mu2 + s2)).replace('μ', String(mu2));
  const respCant = (nCant * casoCant.p) / 100;

  // Puntaje Z
  const mu3 = azar([40, 45, 50, 55, 60, 65, 70, 75, 80]);
  const s3 = azar([4, 5, 6, 8, 10, 12, 15]);
  const z3 = azar([-2, -1, 1, 2, 3]);
  const x3 = mu3 + z3 * s3;

  // Comparar dos pruebas con Z (la nota mayor tiene el Z menor)
  let comp = { muA: 0, sA: 0, zA: 0, notaA: 0, muB: 0, sB: 0, zB: 0, notaB: 0 };
  for (let i = 0; i < 200; i++) {
    const muA = azar([50, 55, 60, 65, 70]);
    const sA = azar([4, 5, 6, 8]);
    const zA = azar([1, 2, 3]);
    const muB = azar([60, 65, 70, 75, 80]);
    const sB = azar([10, 12, 15, 20]);
    const zB = azar([1, 2]);
    const notaA = muA + zA * sA;
    const notaB = muB + zB * sB;
    if (zA !== zB && (notaA - notaB) * (zA - zB) < 0) {
      comp = { muA, sA, zA, notaA, muB, sB, zB, notaB };
      break;
    }
  }
  const [asigA, asigB] = barajar(['Matemática', 'Lenguaje', 'Química', 'Historia', 'Biología']).slice(0, 2) as [string, string];
  const opcionesComp = [asigA, asigB, 'Igual en ambas'];
  const mejor = comp.zA > comp.zB ? asigA : asigB;

  // Varianza en vez de σ, o valor inusual
  const mu5 = azar([50, 60, 70, 100]);
  const s5 = azar([4, 5, 6, 8, 10, 12]);
  const z5 = azar([-2, -1, 1, 2]);
  const x5 = mu5 + z5 * s5;
  const zInusual = azar([-3, -2.5, -1.5, -1, 1, 1.5, 2.5, 3]);
  const xInusual = mu5 + zInusual * 10;
  const esInusual = Math.abs(zInusual) > 2;
  const opcionesInusual = ['Sí, porque |Z| > 2', 'No, porque |Z| ≤ 2', 'No se puede saber sin una tabla'];
  const ultimo: EjercicioExtra = azar([
    {
      id: `norm-var-${mu5}-${s5}-${z5}`,
      tipo: 'numero',
      etiqueta: 'Varianza',
      pregunta: `Una prueba tiene media ${mu5} y varianza σ² = ${s5 * s5}. ¿Cuál es el puntaje Z de quien sacó ${x5}? Escribe solo el número.`,
      respuesta: z5,
      permitirNegativo: true,
      metodo: 'Te dan la varianza: primero saca σ = √σ². Después Z = (x − μ) ÷ σ.',
      explicacion: `σ = √${s5 * s5} = ${s5}. Z = (${x5} − ${mu5}) ÷ ${s5} = ${menos(z5 * s5)} ÷ ${s5} = ${menos(z5)}.`,
    },
    {
      id: `norm-inusual-${mu5}-${zInusual}`,
      tipo: 'alternativas',
      etiqueta: '¿Inusual?',
      pregunta: `En una prueba con μ = ${mu5} y σ = 10, alguien sacó ${xInusual}. ¿Es un puntaje inusual?`,
      opciones: opcionesInusual,
      correcta: opcionesInusual[esInusual ? 0 : 1]!,
      metodo: 'Calcula Z = (x − μ) ÷ σ. Un valor es inusual si |Z| > 2: queda fuera del 95% central.',
      explicacion: `Z = (${xInusual} − ${mu5}) ÷ 10 = ${String(zInusual).replace('.', ',').replace('-', '−')}. ${esInusual ? '|Z| > 2: es inusual.' : '|Z| ≤ 2: no es inusual.'}`,
    },
  ] as EjercicioExtra[]);

  return [
    {
      id: `norm-pct-${mu1}-${s1}-${casoPct.a}-${casoPct.b}`,
      tipo: 'alternativas',
      etiqueta: 'Regla 68-95-99,7',
      pregunta: `Los puntajes siguen una distribución normal con μ = ${mu1} y σ = ${s1}. ¿Qué porcentaje obtuvo ${casoPct.texto}?`,
      opciones: opcionesPct,
      correcta: pct(casoPct.resp),
      metodo: 'Escribe cada límite como μ ± algo de σ y suma las franjas: 34%, 13,5% y 2,35% desde el centro. Para «más de» o «menos de», parte desde el 50% de la mitad.',
      explicacion: `${limites}: ${pct(casoPct.resp)}.`,
    },
    {
      id: `norm-cant-${nCant}-${casoCant.p}-${mu2}`,
      tipo: 'numero',
      etiqueta: 'Cuántos',
      pregunta: `${nCant} estudiantes rinden una prueba con puntajes N(${mu2}, ${s2}). ¿Cuántos sacaron ${limitesCant.replace('más que', 'más de').replace('menos que', 'menos de')}? Escribe solo el número.`,
      respuesta: respCant,
      metodo: 'Pasa los límites a μ ± σ, busca el porcentaje con la regla y multiplícalo por el total.',
      explicacion: `${casoCant.texto.replace('más que', 'Más de').replace('menos que', 'Menos de').replace('entre', 'Entre')}: ${casoCant.como} ${String(casoCant.p / 100).replace('.', ',')} · ${nCant} = ${respCant}.`,
    },
    {
      id: `norm-z-${mu3}-${s3}-${z3}`,
      tipo: 'numero',
      etiqueta: 'Puntaje Z',
      pregunta: `En una prueba con μ = ${mu3} y σ = ${s3}, una estudiante sacó ${x3}. ¿Cuál es su puntaje Z? Escribe solo el número.`,
      respuesta: z3,
      permitirNegativo: true,
      metodo: 'Z = (x − μ) ÷ σ: resta la media y divide por σ. Si la nota está bajo la media, Z es negativo.',
      explicacion: `Z = (${x3} − ${mu3}) ÷ ${s3} = ${menos(z3 * s3)} ÷ ${s3} = ${menos(z3)}.`,
    },
    {
      id: `norm-comp-${comp.notaA}-${comp.notaB}-${asigA.length}`,
      tipo: 'alternativas',
      etiqueta: 'Comparar',
      pregunta: `Sofía sacó ${comp.notaA} en ${asigA} (μ = ${comp.muA}, σ = ${comp.sA}) y ${comp.notaB} en ${asigB} (μ = ${comp.muB}, σ = ${comp.sB}). ¿En qué prueba tuvo mejor desempeño respecto de su curso?`,
      opciones: opcionesComp,
      correcta: mejor,
      metodo: 'No compares las notas: calcula el Z de cada prueba. Gana el Z mayor.',
      explicacion: `${asigA}: Z = (${comp.notaA} − ${comp.muA}) ÷ ${comp.sA} = ${comp.zA}. ${asigB}: Z = (${comp.notaB} − ${comp.muB}) ÷ ${comp.sB} = ${comp.zB}. Mejor en ${mejor}.`,
    },
    ultimo,
  ];
}

function generarConceptosProbabilidad(): EjercicioExtra[] {
  const nMonedas = azar([2, 3]);
  const totalMonedas = 2 ** nMonedas;

  const dadoCaso = azar([
    { evento: 'un número mayor que 4', c: '2/6 = 1/3', malas: ['3/6 = 1/2', '4/6 = 2/3', '1/6'], exp: 'Mayores que 4 son {5, 6}: 2 casos de 6 = 1/3.' },
    { evento: 'un número divisor de 6', c: '4/6 = 2/3', malas: ['3/6 = 1/2', '2/6 = 1/3', '5/6'], exp: 'Divisores de 6 en el dado: {1, 2, 3, 6}, son 4 de 6 = 2/3.' },
    { evento: 'un múltiplo de 3', c: '2/6 = 1/3', malas: ['3/6 = 1/2', '1/6', '4/6 = 2/3'], exp: 'Múltiplos de 3 en el dado: {3, 6}, son 2 de 6 = 1/3.' },
  ]);

  const pctSi = azar([15, 25, 35, 40, 70, 85]);
  const pctNo = 100 - pctSi;

  const verdes = entero(2, 4);
  const blancas = verdes + entero(2, 5);
  const agregar = blancas - verdes;

  const tipoEvento = azar([
    {
      pregunta: 'Al lanzar un dado común, ¿cuál de estos eventos es imposible?',
      c: 'Obtener un 7', malas: ['Obtener un número par', 'Obtener un número menor que 7', 'Obtener un 1'],
      metodo: 'Un evento imposible no tiene ningún resultado de Ω = {1, 2, 3, 4, 5, 6}: su probabilidad es 0.',
      exp: 'El 7 no está en el dado, así que P(7) = 0/6 = 0. «Menor que 7» es seguro: P = 6/6 = 1.',
    },
    {
      pregunta: 'Al lanzar un dado común, ¿cuál de estos eventos es seguro?',
      c: 'Obtener un número menor que 7', malas: ['Obtener un 6', 'Obtener un número par', 'Obtener un número mayor que 6'],
      metodo: 'Un evento seguro contiene todos los resultados de Ω = {1, 2, 3, 4, 5, 6}: su probabilidad es 1.',
      exp: 'Las seis caras son menores que 7, así que P = 6/6 = 1. «Mayor que 6» es imposible: P = 0.',
    },
    {
      pregunta: '¿Cuál de estos valores no puede ser una probabilidad?',
      c: '5/4', malas: ['0', '1', '3/8'],
      metodo: 'Toda probabilidad está entre 0 (imposible) y 1 (seguro). Revisa si alguna fracción es mayor que 1.',
      exp: '5/4 es mayor que 1: habría más casos favorables que posibles. 0 y 1 sí valen (imposible y seguro).',
    },
  ]);

  return [
    {
      id: `pr1-${nMonedas}`,
      tipo: 'numero',
      etiqueta: 'Espacio muestral',
      pregunta: `Al lanzar ${nMonedas} monedas distintas, ¿cuántos resultados posibles tiene el espacio muestral Ω?`,
      respuesta: totalMonedas,
      metodo: `Cada moneda duplica las ramas posibles: multiplica 2 por sí mismo ${nMonedas} veces.`,
      explicacion: `Con ${nMonedas} monedas hay 2^${nMonedas} = ${totalMonedas} resultados posibles en Ω.`,
    },
    {
      id: `pr2-${dadoCaso.evento}`,
      tipo: 'alternativas',
      etiqueta: 'Evento en un dado',
      pregunta: `Al lanzar un dado común, ¿cuál es la probabilidad de obtener ${dadoCaso.evento}?`,
      opciones: barajar([dadoCaso.c, ...dadoCaso.malas]),
      correcta: dadoCaso.c,
      metodo: 'Lista qué caras del 1 al 6 cumplen la condición y divídelas por los 6 casos totales.',
      explicacion: dadoCaso.exp,
    },
    {
      id: `pr3-${pctSi}`,
      tipo: 'numero',
      etiqueta: 'Complemento (%)',
      pregunta: `Si un evento tiene ${pctSi}% de probabilidad de ocurrir, ¿cuál es el porcentaje de probabilidad de que no ocurra?`,
      respuesta: pctNo,
      metodo: 'El evento y su complemento siempre suman 100%.',
      explicacion: `100% − ${pctSi}% = ${pctNo}%.`,
    },
    {
      id: `pr4-${verdes}-${blancas}`,
      tipo: 'numero',
      etiqueta: 'Equiprobabilidad',
      pregunta: `Una urna tiene ${verdes} bolitas verdes y ${blancas} blancas. ¿Cuántas bolitas verdes debes agregar para que P(verde) = 1/2?`,
      respuesta: agregar,
      metodo: 'Iguala la cantidad de bolitas verdes con la cantidad de blancas.',
      explicacion: `Agregando ${agregar} verdes quedan ${blancas} verdes y ${blancas} blancas (${blancas}/${blancas * 2} = 1/2).`,
    },
    {
      id: `pr5-${tipoEvento.c}`,
      tipo: 'alternativas',
      etiqueta: 'Tipos de evento',
      pregunta: tipoEvento.pregunta,
      opciones: barajar([tipoEvento.c, ...tipoEvento.malas]),
      correcta: tipoEvento.c,
      metodo: tipoEvento.metodo,
      explicacion: tipoEvento.exp,
    },
  ];
}

function generarEcuacionesCuadraticas(): EjercicioExtra[] {
  const menor = entero(1, 5);
  const mayor = menor + entero(1, 4);
  const suma = menor + mayor;
  const producto = menor * mayor;
  const especial = entero(2, 9);
  const faltaConstante = azar([true, false]);
  const positiva = entero(3, 8);
  const impar = azar([1, 3, 5]);
  const b = impar - 2 * positiva;
  const c = -impar * positiva;
  const raizDelta = 2 * positiva + impar;
  const eje = entero(2, 6);
  const altura = azar([-1, 0, 1]);
  const termino = eje ** 2 + altura;
  const ancho = entero(3, 8);
  const extra = entero(1, 5);
  const largo = ancho + extra;
  const area = ancho * largo;
  const cantidadRaices = altura < 0 ? 'Dos' : altura === 0 ? 'Una' : 'Ninguna';

  return [
    {
      id: `ec12-factor-${menor}-${mayor}`, tipo: 'numero', etiqueta: 'Factorización',
      pregunta: `Resuelve x² − ${suma}x + ${producto} = 0. ¿Cuál es la menor de las dos raíces?`,
      respuesta: menor, permitirNegativo: true,
      metodo: 'Busca dos números que sumen el valor absoluto de b y cuyo producto sea c. Cada número se resta en su propio factor.',
      explicacion: `${menor} + ${mayor} = ${suma} y ${menor} × ${mayor} = ${producto}. Entonces (x − ${menor})(x − ${mayor}) = 0. La menor raíz es ${menor}: el primer factor queda cero.`,
    },
    {
      id: `ec12-especial-${especial}-${faltaConstante}`, tipo: 'alternativas', etiqueta: 'Factorización especial',
      pregunta: faltaConstante
        ? `¿Cuáles son las raíces de x² − ${especial}x = 0?`
        : `¿Cuáles son las raíces de x² − ${especial ** 2} = 0?`,
      opciones: barajar(faltaConstante
        ? [`0 y ${especial}`, `0 y −${especial}`, `Solo ${especial}`, `−${especial} y ${especial}`]
        : [`−${especial} y ${especial}`, `0 y ${especial}`, `Solo ${especial}`, `Solo −${especial}`]),
      correcta: faltaConstante ? `0 y ${especial}` : `−${especial} y ${especial}`,
      metodo: faltaConstante
        ? 'Saca x como factor común y revisa cuándo se anula cada factor.'
        : 'Despeja x². Piensa en los dos signos que dan el mismo cuadrado.',
      explicacion: faltaConstante
        ? `x(x − ${especial}) = 0. El primer factor se anula en 0 y el segundo en ${especial}.`
        : `x² = ${especial ** 2}. Tanto (${especial})² como (−${especial})² dan ${especial ** 2}, así que las dos sirven.`,
    },
    {
      id: `ec12-formula-${positiva}-${impar}`, tipo: 'numero', etiqueta: 'Fórmula general',
      pregunta: `Usa la fórmula general en 2x² − ${-b}x − ${-c} = 0. ¿Cuál es la raíz positiva?`,
      respuesta: positiva, permitirNegativo: true,
      metodo: 'Calcula Δ = b² − 4ac con los signos de b y c. Usa (−b + √Δ)/(2a) para la raíz positiva en este caso.',
      explicacion: `Δ = (${fmtNeg(b)})² − 4 × 2 × (${fmtNeg(c)}) = ${raizDelta ** 2}. La rama positiva da (${-b} + ${raizDelta})/4 = ${4 * positiva}/4 = ${positiva}. La otra rama da −${impar}/2.`,
    },
    {
      id: `ec12-delta-${eje}-${altura}`, tipo: 'alternativas', etiqueta: 'Discriminante',
      pregunta: `¿Cuántas raíces reales tiene x² − ${2 * eje}x + ${termino} = 0?`,
      opciones: barajar(['Dos', 'Una', 'Ninguna', 'Infinitas']),
      correcta: cantidadRaices,
      metodo: 'Calcula b² − 4ac. Su signo dice si la curva cruza el eje x, lo toca una sola vez o queda separada.',
      explicacion: `Δ = (${fmtNeg(-2 * eje)})² − 4 × ${termino} = ${fmtNeg(-4 * altura)}. ${altura < 0 ? 'Es positivo: hay dos cruces.' : altura === 0 ? 'Es cero: la curva toca el eje en un punto.' : 'Es negativo: no hay contacto con el eje x.'}`,
    },
    {
      id: `ec12-area-${ancho}-${extra}`, tipo: 'numero', etiqueta: 'Modelar un área',
      pregunta: `Una huerta rectangular tiene ${area} m². Su largo mide ${extra} m más que su ancho. ¿Cuál es el ancho en metros?`,
      respuesta: ancho, permitirNegativo: true,
      metodo: 'Llama x al ancho y escribe x por (x más la diferencia) igual al área. Busca la raíz que sirve como medida.',
      explicacion: `x(x + ${extra}) = ${area} → x² + ${extra}x − ${area} = 0 → (x + ${largo})(x − ${ancho}) = 0. Las raíces son −${largo} y ${ancho}. El ancho es ${ancho} m porque es positivo. Comprueba: ${ancho} × ${largo} = ${area} m².`,
    },
  ];
}

const VALORES_TRIGO: { f: 'sen' | 'cos' | 'tan'; ang: number; valor: string }[] = [
  { f: 'sen', ang: 30, valor: '1/2' },
  { f: 'sen', ang: 45, valor: '√2/2' },
  { f: 'sen', ang: 60, valor: '√3/2' },
  { f: 'cos', ang: 30, valor: '√3/2' },
  { f: 'cos', ang: 45, valor: '√2/2' },
  { f: 'cos', ang: 60, valor: '1/2' },
  { f: 'tan', ang: 30, valor: '√3/3' },
  { f: 'tan', ang: 45, valor: '1' },
  { f: 'tan', ang: 60, valor: '√3' },
];

function generarTrigonometria(): EjercicioExtra[] {
  // 1. Opuesto con sen 30°
  const hip1 = entero(2, 15) * 2;

  // 2. Adyacente con cos 60°
  const hip2 = entero(2, 15) * 2;

  // 3. tan desde una terna: opuesto = 3k con tan α = 3/4
  const [t3a, t3b] = azar([[3, 4], [4, 3], [5, 12], [12, 5], [8, 15]] as const);
  const k3 = entero(1, 4);

  // 4. Valor exacto (alternativas)
  const v4 = azar(VALORES_TRIGO);
  const otros4 = barajar([...new Set(VALORES_TRIGO.map((v) => v.valor).filter((v) => v !== v4.valor))]).slice(0, 3);
  const opciones4 = barajar([v4.valor, ...otros4]);

  // 5. Razón a partir de los lados (alternativas)
  const [a5, b5, c5] = azar([[3, 4, 5], [5, 12, 13], [8, 15, 17]] as const);
  const k5 = entero(1, 3);
  const op5 = a5 * k5;
  const ad5 = b5 * k5;
  const hip5 = c5 * k5;
  const f5 = azar(['sen', 'cos', 'tan'] as const);
  const correcta5 = f5 === 'sen' ? `${op5}/${hip5}` : f5 === 'cos' ? `${ad5}/${hip5}` : `${op5}/${ad5}`;
  const opciones5 = barajar([`${op5}/${hip5}`, `${ad5}/${hip5}`, `${op5}/${ad5}`, `${ad5}/${op5}`]);

  return [
    {
      id: `tg1-${hip1}`,
      tipo: 'numero',
      etiqueta: 'Seno',
      pregunta: `Una rampa de ${hip1} m forma 30° con el suelo. ¿A qué altura llega, en metros?`,
      respuesta: hip1 / 2,
      metodo: 'La altura es el opuesto y la rampa, la hipotenusa: altura = rampa · sen 30°.',
      explicacion: `${hip1} · 1/2 = ${hip1 / 2} m.`,
    },
    {
      id: `tg2-${hip2}`,
      tipo: 'numero',
      etiqueta: 'Coseno',
      pregunta: `Una escalera de ${hip2} m forma 60° con el suelo. ¿A cuántos metros de la pared está su pie?`,
      respuesta: hip2 / 2,
      metodo: 'La distancia al pie es el adyacente y la escalera, la hipotenusa: distancia = escalera · cos 60°.',
      explicacion: `${hip2} · 1/2 = ${hip2 / 2} m.`,
    },
    {
      id: `tg3-${t3a}-${t3b}-${k3}`,
      tipo: 'numero',
      etiqueta: 'Tangente',
      pregunta: `En un triángulo rectángulo, tan α = ${t3a}/${t3b} y el cateto adyacente a α mide ${t3b * k3} cm. ¿Cuánto mide el cateto opuesto en cm?`,
      respuesta: t3a * k3,
      metodo: 'tan α = opuesto / adyacente, así que opuesto = adyacente · tan α.',
      explicacion: `${t3b * k3} · ${t3a}/${t3b} = ${t3a * k3} cm.`,
    },
    {
      id: `tg4-${v4.f}-${v4.ang}`,
      tipo: 'alternativas',
      etiqueta: 'Valor exacto',
      pregunta: `¿Cuánto vale ${v4.f} ${v4.ang}°?`,
      opciones: opciones4,
      correcta: v4.valor,
      metodo: 'Usa los triángulos especiales: 30-60-90 (lados 1, √3, 2) y 45-45-90 (lados 1, 1, √2).',
      explicacion: `${v4.f} ${v4.ang}° = ${v4.valor}.`,
    },
    {
      id: `tg5-${f5}-${op5}-${ad5}`,
      tipo: 'alternativas',
      etiqueta: 'Elegir la razón',
      pregunta: `En un triángulo rectángulo, el cateto opuesto a α mide ${op5}, el adyacente ${ad5} y la hipotenusa ${hip5}. ¿Cuánto vale ${f5} α?`,
      opciones: opciones5,
      correcta: correcta5,
      metodo: 'SOH-CAH-TOA: sen = opuesto / hipotenusa, cos = adyacente / hipotenusa, tan = opuesto / adyacente.',
      explicacion: `${f5} α = ${correcta5}.`,
    },
  ];
}

const fmtPar = (x: number, y: number) => `(${fmtNeg(x)}, ${fmtNeg(y)})`;

/** Punto con coordenadas no nulas y |x| ≠ |y|, para que las reglas den imágenes distintas. */
function puntoAsimetrico(): [number, number] {
  for (;;) {
    const x = entero(-6, 6);
    const y = entero(-6, 6);
    if (x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y)) return [x, y];
  }
}

function generarIsometrias(): EjercicioExtra[] {
  // 1. Traslación: una coordenada de la imagen
  const [x1, y1] = puntoAsimetrico();
  let a1 = 0;
  let b1 = 0;
  while (a1 === 0 || b1 === 0) {
    a1 = entero(-5, 5);
    b1 = entero(-5, 5);
  }
  const pideX1 = Math.random() < 0.5;

  // 2. Rotación de 90° antihorario: (x, y) → (−y, x)
  const [x2, y2] = puntoAsimetrico();
  const pideX2 = Math.random() < 0.5;

  // 3. Rotación horaria o de 180° (alternativas)
  const [x3, y3] = puntoAsimetrico();
  const tipo3 = azar(['horario', '180'] as const);
  const imagenes3 = { anti: fmtPar(-y3, x3), horario: fmtPar(y3, -x3), '180': fmtPar(-x3, -y3), refl: fmtPar(x3, -y3) };
  const correcta3 = imagenes3[tipo3];

  // 4. Reflexión (alternativas)
  const [x4, y4] = puntoAsimetrico();
  const eje4 = azar(['eje x', 'eje y', 'la recta y = x'] as const);
  const correcta4 = eje4 === 'eje x' ? fmtPar(x4, -y4) : eje4 === 'eje y' ? fmtPar(-x4, y4) : fmtPar(y4, x4);
  const opciones4 = barajar([fmtPar(x4, -y4), fmtPar(-x4, y4), fmtPar(y4, x4), fmtPar(-x4, -y4)]);

  // 5. Reconocer la transformación (alternativas)
  const [x5, y5] = puntoAsimetrico();
  const trans5 = [
    { nombre: 'Reflexión respecto al eje x', img: [x5, -y5] },
    { nombre: 'Reflexión respecto al eje y', img: [-x5, y5] },
    { nombre: 'Rotación de 180° con centro en el origen', img: [-x5, -y5] },
    { nombre: 'Rotación de 90° antihorario con centro en el origen', img: [-y5, x5] },
  ];
  const t5 = azar(trans5);

  return [
    {
      id: `is1-${x1}-${y1}-${a1}-${b1}-${pideX1 ? 'x' : 'y'}`,
      tipo: 'numero',
      etiqueta: 'Traslación',
      pregunta: `El punto A${fmtPar(x1, y1)} se traslada con el vector v = ${fmtPar(a1, b1)}. ¿Cuál es la ${pideX1 ? 'abscisa (x)' : 'ordenada (y)'} de A′?`,
      respuesta: pideX1 ? x1 + a1 : y1 + b1,
      permitirNegativo: true,
      metodo: 'Suma el vector a cada coordenada: (x, y) → (x + a, y + b).',
      explicacion: `A′ = (${fmtNeg(x1)} + ${fmtNeg(a1)}, ${fmtNeg(y1)} + ${fmtNeg(b1)}) = ${fmtPar(x1 + a1, y1 + b1)}.`,
    },
    {
      id: `is2-${x2}-${y2}-${pideX2 ? 'x' : 'y'}`,
      tipo: 'numero',
      etiqueta: 'Rotación de 90°',
      pregunta: `El punto P${fmtPar(x2, y2)} se rota 90° en sentido antihorario con centro en el origen. ¿Cuál es la ${pideX2 ? 'abscisa (x)' : 'ordenada (y)'} de P′?`,
      respuesta: pideX2 ? -y2 : x2,
      permitirNegativo: true,
      metodo: 'Antihorario: (x, y) → (−y, x). La y pasa adelante con el signo cambiado.',
      explicacion: `P′ = ${fmtPar(-y2, x2)}.`,
    },
    {
      id: `is3-${x3}-${y3}-${tipo3}`,
      tipo: 'alternativas',
      etiqueta: tipo3 === 'horario' ? 'Rotación horaria' : 'Rotación de 180°',
      pregunta: `¿Cuál es la imagen de P${fmtPar(x3, y3)} al rotarlo ${tipo3 === 'horario' ? '90° en sentido horario' : '180°'} con centro en el origen?`,
      opciones: barajar(Object.values(imagenes3)),
      correcta: correcta3,
      metodo: '↻ 90°: (x, y) → (y, −x). 180°: (x, y) → (−x, −y). ↺ 90°: (x, y) → (−y, x).',
      explicacion: `P′ = ${correcta3}.`,
    },
    {
      id: `is4-${x4}-${y4}-${eje4}`,
      tipo: 'alternativas',
      etiqueta: 'Reflexión',
      pregunta: `¿Cuál es la imagen de Q${fmtPar(x4, y4)} al reflejarlo respecto ${eje4 === 'la recta y = x' ? 'a la recta y = x' : `al ${eje4}`}?`,
      opciones: opciones4,
      correcta: correcta4,
      metodo: 'Eje x: (x, −y). Eje y: (−x, y). Recta y = x: (y, x).',
      explicacion: `Q′ = ${correcta4}.`,
    },
    {
      id: `is5-${x5}-${y5}-${t5.nombre}`,
      tipo: 'alternativas',
      etiqueta: 'Reconocer el movimiento',
      pregunta: `El punto P${fmtPar(x5, y5)} tiene como imagen P′${fmtPar(t5.img[0], t5.img[1])}. ¿Qué transformación se aplicó?`,
      opciones: barajar(trans5.map((t) => t.nombre)),
      correcta: t5.nombre,
      metodo: 'Si cambia un solo signo es una reflexión; si cambian los dos, rotación de 180°; si las coordenadas se intercambian, rotación de 90°.',
      explicacion: `${t5.nombre}: ${fmtPar(x5, y5)} → ${fmtPar(t5.img[0], t5.img[1])}.`,
    },
  ];
}

function generarCircunferencia(): EjercicioExtra[] {
  // 1. Central, inscrito o Tales
  const variante1 = azar(['inscrito', 'arco', 'tales'] as const);
  const arco1 = 2 * entero(20, 85);
  const ang1 = entero(20, 80);
  let ej1: EjercicioExtra;
  if (variante1 === 'inscrito') {
    ej1 = {
      id: `ci1-i-${arco1}`,
      tipo: 'numero',
      etiqueta: 'Ángulo inscrito',
      pregunta: `Un ángulo inscrito abarca un arco de ${arco1}°. ¿Cuántos grados mide?`,
      respuesta: arco1 / 2,
      metodo: 'El vértice está sobre la circunferencia: ángulo inscrito = arco ÷ 2.',
      explicacion: `${arco1}° ÷ 2 = ${arco1 / 2}°.`,
    };
  } else if (variante1 === 'arco') {
    ej1 = {
      id: `ci1-a-${ang1}`,
      tipo: 'numero',
      etiqueta: 'Del ángulo al arco',
      pregunta: `Un ángulo inscrito mide ${ang1}°. ¿Cuántos grados mide el arco que abarca?`,
      respuesta: 2 * ang1,
      metodo: 'El inscrito es la mitad del arco, así que el arco es el doble del ángulo.',
      explicacion: `Arco = 2 × ${ang1}° = ${2 * ang1}°.`,
    };
  } else {
    ej1 = {
      id: 'ci1-t',
      tipo: 'alternativas',
      etiqueta: 'Teorema de Tales',
      pregunta: 'AC es un diámetro de la circunferencia y B es otro punto de ella. ¿Cuánto mide el ángulo ABC?',
      opciones: barajar(['90°', '180°', '45°', 'Depende de dónde esté B']),
      correcta: '90°',
      metodo: 'El ángulo en B es inscrito y abarca media circunferencia (180°).',
      explicacion: 'Ángulo inscrito = 180° ÷ 2 = 90°, esté donde esté B (teorema de Tales).',
    };
  }

  // 2. Ángulo entre dos cuerdas (alternativas)
  let a2 = 0;
  let b2 = 0;
  let opciones2: string[] = [];
  for (;;) {
    a2 = 10 * entero(6, 18);
    b2 = 10 * entero(2, a2 / 10 - 2);
    const valores = [(a2 + b2) / 2, (a2 - b2) / 2, a2 + b2, a2 - b2];
    if (a2 + b2 < 340 && new Set(valores).size === 4) {
      opciones2 = valores.map((v) => `${v}°`);
      break;
    }
  }

  // 3. Ángulo exterior (dos secantes)
  let M3 = 0;
  let m3 = 0;
  while (M3 - m3 < 20 || M3 + m3 > 320) {
    M3 = 10 * entero(10, 24);
    m3 = 10 * entero(2, 8);
  }

  // 4. Teorema de las cuerdas
  let ap4 = 0;
  let pb4 = 0;
  let cp4 = 0;
  for (;;) {
    ap4 = entero(2, 12);
    pb4 = entero(2, 12);
    cp4 = entero(2, 12);
    const pd = (ap4 * pb4) / cp4;
    if (Number.isInteger(pd) && pd >= 2 && pd <= 24 && cp4 !== ap4 && cp4 !== pb4) break;
  }
  const pd4 = (ap4 * pb4) / cp4;

  // 5. Teorema de las secantes (PB = PA + AB)
  let pa5 = 0;
  let ab5 = 0;
  let pc5 = 0;
  for (;;) {
    pa5 = entero(2, 9);
    ab5 = entero(3, 14);
    pc5 = entero(2, 12);
    const pd = (pa5 * (pa5 + ab5)) / pc5;
    if (Number.isInteger(pd) && pd > pc5 && pd <= 30 && pc5 !== pa5 && pd !== pa5 + ab5) break;
  }
  const pb5 = pa5 + ab5;
  const pd5 = (pa5 * pb5) / pc5;

  return [
    ej1,
    {
      id: `ci2-${a2}-${b2}`,
      tipo: 'alternativas',
      etiqueta: 'Ángulo entre cuerdas',
      pregunta: `Dos cuerdas se cortan dentro de una circunferencia. El ángulo que forman abarca un arco de ${a2}° y su opuesto, un arco de ${b2}°. ¿Cuánto mide el ángulo?`,
      opciones: barajar(opciones2),
      correcta: `${(a2 + b2) / 2}°`,
      metodo: 'Con el vértice dentro, los arcos se suman y se divide por 2: (a + b) ÷ 2.',
      explicacion: `(${a2}° + ${b2}°) ÷ 2 = ${(a2 + b2) / 2}°.`,
    },
    {
      id: `ci3-${M3}-${m3}`,
      tipo: 'numero',
      etiqueta: 'Ángulo exterior',
      pregunta: `Desde un punto exterior P se trazan dos secantes. El arco mayor que abarcan mide ${M3}° y el menor, ${m3}°. ¿Cuántos grados mide el ángulo en P?`,
      respuesta: (M3 - m3) / 2,
      metodo: 'Con el vértice afuera, se restan los arcos y se divide por 2: (mayor − menor) ÷ 2.',
      explicacion: `(${M3}° − ${m3}°) ÷ 2 = ${(M3 - m3) / 2}°.`,
    },
    {
      id: `ci4-${ap4}-${pb4}-${cp4}`,
      tipo: 'numero',
      etiqueta: 'Teorema de las cuerdas',
      pregunta: `Las cuerdas AB y CD se cortan en P. Si AP = ${ap4}, PB = ${pb4} y CP = ${cp4}, ¿cuánto mide PD?`,
      respuesta: pd4,
      metodo: 'Los trozos de cada cuerda se multiplican: AP × PB = CP × PD. Despeja PD dividiendo.',
      explicacion: `${ap4} × ${pb4} = ${cp4} × PD → ${ap4 * pb4} = ${cp4} × PD → PD = ${pd4}.`,
    },
    {
      id: `ci5-${pa5}-${ab5}-${pc5}`,
      tipo: 'numero',
      etiqueta: 'Teorema de las secantes',
      pregunta: `Desde un punto P exterior salen dos secantes. La primera corta la circunferencia en A y B, con PA = ${pa5} y AB = ${ab5}. La segunda la corta en C y D, con PC = ${pc5}. ¿Cuánto mide PD?`,
      respuesta: pd5,
      metodo: 'Primero la secante completa: PB = PA + AB. Después PA × PB = PC × PD.',
      explicacion: `PB = ${pa5} + ${ab5} = ${pb5}. ${pa5} × ${pb5} = ${pc5} × PD → PD = ${pa5 * pb5} ÷ ${pc5} = ${pd5}.`,
    },
  ];
}

/** Número con signo menos tipográfico; entre paréntesis si es negativo y va dentro de una cuenta. */
const conSigno = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `${n}`);
const enCuenta = (n: number) => (n < 0 ? `(−${Math.abs(n)})` : `${n}`);
/** Pendiente n/d como texto («2», «−1/3»). */
function textoPendiente(n: number, d: number) {
  if (d < 0) [n, d] = [-n, -d];
  const g = mcd(n, d);
  return d / g === 1 ? conSigno(n / g) : `${conSigno(n / g)}/${d / g}`;
}
/** Lado derecho de y = mx + b con m = n/d. */
function ladoRecta(n: number, d: number, b: number) {
  const m = textoPendiente(n, d);
  const tx = n === 0 ? '' : m === '1' ? 'x' : m === '−1' ? '−x' : m.includes('/') ? `${m.startsWith('−') ? '−' : ''}(${m.replace('−', '')})x` : `${m}x`;
  if (!tx) return conSigno(b);
  if (b === 0) return tx;
  return `${tx} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
}
const textoRectaY = (n: number, d: number, b: number, izquierda = 'y') => `${izquierda} = ${ladoRecta(n, d, b)}`;

function generarRectas(): EjercicioExtra[] {
  // 1. Pendiente con dos puntos
  const m1 = azar([-4, -3, -2, -1, 1, 2, 3, 4]);
  const dx1 = entero(1, 4);
  const x1 = entero(-3, 3);
  const y1 = entero(-4, 4);
  const x2 = x1 + dx1;
  const y2 = y1 + m1 * dx1;

  // 2. b de la recta que pasa por dos puntos
  const m2 = azar([-3, -2, -1, 1, 2, 3]);
  const b2 = azar([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
  const px = entero(1, 3);
  const qx = px + entero(1, 3);
  const py = m2 * px + b2;
  const qy = m2 * qx + b2;

  // 3. Posición relativa
  const tipo3 = azar(['paralelas', 'coincidentes', 'perpendiculares', 'secantes'] as const);
  const ma = azar([2, 3, 4, -2, -3]);
  const ba = entero(-5, 5);
  let r2 = '';
  let explic3 = '';
  if (tipo3 === 'paralelas') {
    const bb = azar([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].filter((v) => v !== ba));
    r2 = textoRectaY(ma, 1, bb);
    explic3 = `Las dos tienen pendiente ${conSigno(ma)} pero distinta b (${conSigno(ba)} y ${conSigno(bb)}): son paralelas y nunca se cortan.`;
  } else if (tipo3 === 'coincidentes') {
    r2 = textoRectaY(2 * ma, 1, 2 * ba, '2y');
    explic3 = `Dividiendo la segunda por 2 queda ${textoRectaY(ma, 1, ba)}: misma pendiente y misma b. Es la misma recta (coincidentes).`;
  } else if (tipo3 === 'perpendiculares') {
    const bb = entero(-4, 4);
    r2 = textoRectaY(-Math.sign(ma), Math.abs(ma), bb);
    explic3 = `Las pendientes son ${conSigno(ma)} y ${textoPendiente(-1, ma)}. Su producto es −1: son perpendiculares.`;
  } else {
    const mb = azar([-3, -2, -1, 1, 2, 3].filter((v) => v !== ma));
    const bb = entero(-4, 4);
    r2 = textoRectaY(mb, 1, bb);
    explic3 = `Las pendientes son distintas (${conSigno(ma)} y ${conSigno(mb)}): se cortan en un punto. Su producto es ${conSigno(ma * mb)}, no −1: no son perpendiculares.`;
  }
  const correcta3 = {
    paralelas: 'Paralelas',
    coincidentes: 'Coincidentes',
    perpendiculares: 'Perpendiculares',
    secantes: 'Secantes, no perpendiculares',
  }[tipo3];

  // 4. Punto de intersección
  const xi = entero(-3, 4);
  const yi = entero(-4, 8);
  const mi1 = entero(1, 4);
  const mi2 = azar(mi1 > 1 ? [-3, -2, -1, 1] : [-3, -2, -1]);
  const bi1 = yi - mi1 * xi;
  const bi2 = yi - mi2 * xi;
  const pideX = Math.random() < 0.5;

  // 5. Distancia o pendiente perpendicular
  let ej5: EjercicioExtra;
  if (Math.random() < 0.5) {
    const [a, b, c] = azar([
      [3, 4, 5],
      [4, 3, 5],
      [6, 8, 10],
      [8, 6, 10],
      [5, 12, 13],
      [12, 5, 13],
    ] as const);
    const ax = entero(-3, 3);
    const ay = entero(-3, 3);
    const bx = ax + azar([1, -1]) * a;
    const by = ay + azar([1, -1]) * b;
    ej5 = {
      id: `re5-d-${ax}-${ay}-${bx}-${by}`,
      tipo: 'numero',
      etiqueta: 'Distancia entre puntos',
      pregunta: `¿Cuál es la distancia entre A(${conSigno(ax)}, ${conSigno(ay)}) y B(${conSigno(bx)}, ${conSigno(by)})?`,
      respuesta: c,
      metodo: 'd = √[(x₂ − x₁)² + (y₂ − y₁)²]: las diferencias son los catetos y la distancia es la hipotenusa.',
      explicacion: `Δx = ${conSigno(bx)} − ${enCuenta(ax)} = ${conSigno(bx - ax)} y Δy = ${conSigno(by)} − ${enCuenta(ay)} = ${conSigno(by - ay)}. d = √(${a * a} + ${b * b}) = √${c * c} = ${c}.`,
    };
  } else {
    let p = 1;
    let q = 1;
    while (p === q || mcd(p, q) !== 1) {
      p = entero(1, 4);
      q = entero(1, 3);
    }
    const s = azar([1, -1]);
    const bp = entero(-4, 4);
    const dada = textoPendiente(s * p, q);
    const correcta = textoPendiente(-s * q, p);
    ej5 = {
      id: `re5-p-${s * p}-${q}-${bp}`,
      tipo: 'alternativas',
      etiqueta: 'Pendiente perpendicular',
      pregunta: `¿Cuál es la pendiente de una recta perpendicular a ${textoRectaY(s * p, q, bp)}?`,
      opciones: barajar([correcta, textoPendiente(-s * p, q), textoPendiente(s * q, p), dada]),
      correcta,
      metodo: 'Para la perpendicular se invierte la pendiente y se le cambia el signo: m₁ × m₂ = −1.',
      explicacion: `La pendiente dada es ${dada}. Invertida y con el signo cambiado: ${correcta}. Comprobación: ${dada} × ${correcta.startsWith('−') ? `(${correcta})` : correcta} = −1.`,
    };
  }

  return [
    {
      id: `re1-${x1}-${y1}-${x2}-${y2}`,
      tipo: 'numero',
      etiqueta: 'Pendiente',
      pregunta: `¿Cuál es la pendiente de la recta que pasa por A(${conSigno(x1)}, ${conSigno(y1)}) y B(${conSigno(x2)}, ${conSigno(y2)})?`,
      respuesta: m1,
      permitirNegativo: true,
      metodo: 'm = (y₂ − y₁) ÷ (x₂ − x₁): lo que sube dividido por lo que avanza.',
      explicacion: `m = (${conSigno(y2)} − ${enCuenta(y1)}) ÷ (${conSigno(x2)} − ${enCuenta(x1)}) = ${conSigno(y2 - y1)} ÷ ${dx1} = ${conSigno(m1)}.`,
    },
    {
      id: `re2-${px}-${py}-${qx}-${qy}`,
      tipo: 'numero',
      etiqueta: 'Ecuación de la recta',
      pregunta: `Una recta pasa por (${px}, ${conSigno(py)}) y (${qx}, ${conSigno(qy)}). Si su ecuación es y = mx + b, ¿cuánto vale b?`,
      respuesta: b2,
      permitirNegativo: true,
      metodo: 'Primero m = (y₂ − y₁) ÷ (x₂ − x₁). Después reemplaza un punto en y = mx + b y despeja b.',
      explicacion: `m = (${conSigno(qy)} − ${enCuenta(py)}) ÷ (${qx} − ${px}) = ${conSigno(m2)}. Con (${px}, ${conSigno(py)}): ${conSigno(py)} = ${enCuenta(m2)} · ${px} + b → b = ${conSigno(py)} − ${enCuenta(m2 * px)} = ${conSigno(b2)}.`,
    },
    {
      id: `re3-${tipo3}-${ma}-${ba}-${r2}`,
      tipo: 'alternativas',
      etiqueta: 'Posición relativa',
      pregunta: `¿Cómo son las rectas ${textoRectaY(ma, 1, ba)} ${r2.startsWith('y') ? 'e' : 'y'} ${r2}?`,
      opciones: barajar(['Paralelas', 'Coincidentes', 'Perpendiculares', 'Secantes, no perpendiculares']),
      correcta: correcta3,
      metodo: 'Compara las pendientes (despeja y si hace falta). Iguales: paralelas o coincidentes según la b. Distintas: se cortan; si su producto es −1, son perpendiculares.',
      explicacion: explic3,
    },
    {
      id: `re4-${mi1}-${bi1}-${mi2}-${bi2}-${pideX ? 'x' : 'y'}`,
      tipo: 'numero',
      etiqueta: 'Punto de intersección',
      pregunta: `Las rectas ${textoRectaY(mi1, 1, bi1)} e ${textoRectaY(mi2, 1, bi2)} se cortan en un punto. ¿Cuánto vale la ${pideX ? 'x' : 'y'} de ese punto?`,
      respuesta: pideX ? xi : yi,
      permitirNegativo: true,
      metodo: 'En el cruce las dos tienen la misma y: iguala las ecuaciones, despeja x y reemplázala en una de ellas.',
      explicacion: `${ladoRecta(mi1, 1, bi1)} = ${ladoRecta(mi2, 1, bi2)} → ${mi1 - mi2 === 1 ? '' : mi1 - mi2}x = ${conSigno(bi2 - bi1)} → x = ${conSigno(xi)}. Reemplazando, y = ${conSigno(yi)}: el punto es (${conSigno(xi)}, ${conSigno(yi)}).`,
    },
    ej5,
  ];
}

function generarConclusionGeometria(): EjercicioExtra[] {
  const fuentes = barajar([
    generarAngulos,
    generarTriangulos,
    generarPitagoras,
    generarSemejanza,
    generarAreas,
    generarHomotecia,
    generarVolumen,
    generarTrigonometria,
    generarIsometrias,
    generarCircunferencia,
    generarRectas,
  ]).slice(0, 5);
  return fuentes.map((f, i) => {
    const e = azar(f());
    return { ...e, id: `l28-${i}-${e.id}` };
  });
}

/** L18: la conclusión de Álgebra mezcla un ejercicio de cinco generadores distintos del eje. */
function generarConclusionAlgebra(): EjercicioExtra[] {
  const fuentes = barajar([
    generarExpresionesAlgebraicas,
    generarEcuaciones,
    generarProporcionalidad,
    generarSistemas,
    generarEcuacionesCuadraticas,
    generarInecuaciones,
    generarFuncionLineal,
    generarCuadratica,
    generarFuncionExponencial,
    generarFuncionPotencia,
    generarFuncionLogaritmica,
    generarFuncionTrigonometrica,
  ]).slice(0, 5);
  return fuentes.map((f, i) => {
    const e = azar(f());
    return { ...e, id: `l18-${i}-${e.id}` };
  });
}

/** L36: la conclusión de Probabilidad y Estadística mezcla un ejercicio de cinco generadores distintos del eje. */
function generarConclusionProbabilidad(): EjercicioExtra[] {
  const fuentes = barajar([
    generarConceptosProbabilidad,
    generarProbabilidadSimple,
    generarReglasProbabilidad,
    generarEstadisticaDescriptiva,
    generarTablasGraficos,
    generarMedidasPosicion,
    generarProbabilidadCondicional,
    generarPermutacionCombinatoria,
    generarMedidasDispersion,
    generarDistribucionBinomial,
    generarDistribucionNormal,
  ]).slice(0, 5);
  return fuentes.map((f, i) => {
    const e = azar(f());
    return { ...e, id: `l36-${i}-${e.id}` };
  });
}

export function tienePracticaExtra(leccionId: number): boolean {
  return (
    leccionId === 1 ||
    leccionId === 2 ||
    leccionId === 3 ||
    leccionId === 4 ||
    leccionId === 5 ||
    leccionId === 6 ||
    leccionId === 7 ||
    leccionId === 8 ||
    leccionId === 9 ||
    leccionId === 10 ||
    leccionId === 11 ||
    leccionId === 12 ||
    leccionId === 13 ||
    leccionId === 14 ||
    leccionId === 15 ||
    leccionId === 16 ||
    leccionId === 17 ||
    leccionId === 18 ||
    leccionId === 54 ||
    leccionId === 53 ||
    leccionId === 20 ||
    leccionId === 21 ||
    leccionId === 22 ||
    leccionId === 24 ||
    leccionId === 25 ||
    leccionId === 26 ||
    leccionId === 41 ||
    leccionId === 27 ||
    leccionId === 45 ||
    leccionId === 47 ||
    leccionId === 48 ||
    leccionId === 28 ||
    leccionId === 37 ||
    leccionId === 38 ||
    leccionId === 39 ||
    leccionId === 30 ||
    leccionId === 55 ||
    leccionId === 31 ||
    leccionId === 32 ||
    leccionId === 34 ||
    leccionId === 35 ||
    leccionId === 46 ||
    leccionId === 33 ||
    leccionId === 56 ||
    leccionId === 42 ||
    leccionId === 29 ||
    leccionId === 36 ||
    leccionId === 40 ||
    leccionId === 49 ||
    leccionId === 50 ||
    leccionId === 51
  );
}

export function generarTandaPractica(leccionId: number): EjercicioExtra[] {
  if (leccionId === 1) return generarNaturales();
  if (leccionId === 2) return generarEnteros();
  if (leccionId === 3) return generarRacionales();
  if (leccionId === 4) return generarIrracionales();
  if (leccionId === 5) return generarReales();
  if (leccionId === 6) return generarLogaritmos();
  if (leccionId === 7) return generarFinanciera();
  if (leccionId === 8) return generarConclusionNumeros();
  if (leccionId === 9) return generarExpresionesAlgebraicas();
  if (leccionId === 10) return generarEcuaciones();
  if (leccionId === 11) return generarSistemas();
  if (leccionId === 12) return generarEcuacionesCuadraticas();
  if (leccionId === 13) return generarInecuaciones();
  if (leccionId === 14) return generarFuncionLineal();
  if (leccionId === 15) return generarCuadratica();
  if (leccionId === 16) return generarFuncionExponencial();
  if (leccionId === 17) return generarFuncionPotencia();
  if (leccionId === 18) return generarConclusionAlgebra();
  if (leccionId === 54) return generarFuncionLogaritmica();
  if (leccionId === 53) return generarFuncionTrigonometrica();
  if (leccionId === 20) return generarAngulos();
  if (leccionId === 21) return generarTriangulos();
  if (leccionId === 22) return generarPitagoras();
  if (leccionId === 24) return generarSemejanza();
  if (leccionId === 25) return generarAreas();
  if (leccionId === 26) return generarHomotecia();
  if (leccionId === 41) return generarVolumen();
  if (leccionId === 27) return generarTrigonometria();
  if (leccionId === 45) return generarIsometrias();
  if (leccionId === 47) return generarCircunferencia();
  if (leccionId === 48) return generarRectas();
  if (leccionId === 28) return generarConclusionGeometria();
  if (leccionId === 37) return generarPorcentajes();
  if (leccionId === 38) return generarPotencias();
  if (leccionId === 39) return generarNotacionCientifica();
  if (leccionId === 30) return generarProbabilidadSimple();
  if (leccionId === 55) return generarReglasProbabilidad();
  if (leccionId === 31) return generarProbabilidadCondicional();
  if (leccionId === 32) return generarPermutacionCombinatoria();
  if (leccionId === 34) return generarMedidasDispersion();
  if (leccionId === 35) return generarDistribucionBinomial();
  if (leccionId === 46) return generarDistribucionNormal();
  if (leccionId === 33) return generarEstadisticaDescriptiva();
  if (leccionId === 56) return generarTablasGraficos();
  if (leccionId === 42) return generarMedidasPosicion();
  if (leccionId === 29) return generarConceptosProbabilidad();
  if (leccionId === 36) return generarConclusionProbabilidad();
  if (leccionId === 40) return generarProporcionalidad();
  if (leccionId === 49) return generarOperatoria();
  if (leccionId === 50) return generarRaicesEnesimas();
  if (leccionId === 51) return generarPorcentajesSucesivos();
  return [];
}
