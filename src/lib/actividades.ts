/**
 * Actividades interactivas de la app, escritas como datos. Cada lección (por id de `teoria`) puede
 * tener una; el flujo de la lección la muestra como primer paso. Hoy hay un solo tipo,
 * «completar-paso»: pasos con respuesta numérica, pista por error y guía del método.
 */

export type PuntoLectura = {
  icono: 'layers-outline' | 'repeat-outline' | 'grid-outline' | 'sparkles-outline';
  color: string;
  titulo: string;
  texto: string;
  /** Fichas numéricas visuales de ejemplo (ej. ["3", "6", "9", "12"]). */
  fichas?: string[];
};

/** Lectura introductoria breve y nativa (tema oscuro, 15-20 s) antes de la actividad. */
export type LecturaBreve = {
  /** Símbolo o expresión destacada en el hero (ej. "ℕ = {1, 2, 3, 4…}"). */
  notacion: string;
  titulo: string;
  resumen: string;
  puntos: PuntoLectura[];
  /** Dato clave de 1 línea para evitar un error típico en la PAES. */
  ojoPaes?: string;
};

export type VisualPaso =
  | 'saltos-bus-24'
  | 'semaforos-9-12'
  | 'recta-enteros'
  | 'orden-enteros'
  | 'restar-negativo'
  | 'ascensor-enteros'
  | 'fracciones-orden'
  | 'fracciones-suma'
  | 'fracciones-sendero'
  | 'fracciones-division'
  | 'fracciones-jarra';

/** Campos comunes a todos los tipos de paso. */
export type CuadroOperacion = { antes: string; foco: string; despues: string; pista: string };
type PasoBase = {
  escenaOperacion?: {
    modelo?: 'grupos' | 'cuadrado' | 'raiz' | 'cuartos' | 'entradas';
    cuadros: CuadroOperacion[];
  };
  /** Pizarra propia de este paso (reemplaza la de la actividad). */
  pizarraPaso?: Pick<PizarraCiclos, 'filas'>;
  /** Visual ilustrativo propio de este paso (reemplaza la pizarra general). */
  visual?: VisualPaso;
  /** Valores de `pizarraPaso` que se iluminan al acertar. */
  resaltarAlAcertar?: number[];
  /** Oculta la pizarra (problema nuevo, sin apoyos visuales). */
  sinPizarra?: boolean;
  /** Etiqueta breve sobre la pregunta (ej. «Problema nuevo»). */
  insignia?: string;
};

export type PasoNumerico = PasoBase & {
  tipo?: 'numero';
  /** Cuando se indica, el alumno construye el recorrido avanzando tramo a tramo. */
  tramos?: number;
  /** Lo que se pide en este paso. */
  pregunta: string;
  /** Recordatorio breve del método (se muestra desde el inicio, sin dar el resultado). */
  ayuda?: string;
  respuesta: number;
  /** Pista específica según el error más común (la respuesta equivocada que se detecta). */
  pistas: { valor: number; texto: string }[];
  /**
   * Guía del método tras fallar dos veces; nunca el número final. Si el paso no tiene `pistas`
   * (problema nuevo), se ofrece con el botón «No sé».
   */
  metodo: string;
  /** Se muestra al acertar. */
  explicacion: string;
};

export type OpcionPaso = {
  /** Texto visible en la tarjeta de alternativa (ej. "24 min"). */
  texto: string;
  /** true solo en la alternativa correcta. */
  correcta?: boolean;
  /** Pista pedagógica específica si el estudiante elige esta opción incorrecta. */
  pista?: string;
};

export type PasoAlternativas = PasoBase & {
  tipo: 'alternativas';
  pregunta: string;
  ayuda?: string;
  opciones: OpcionPaso[];
  /** Guía del método tras fallar dos veces; nunca revelar cuál alternativa es. */
  metodo: string;
  /** Se muestra al acertar. */
  explicacion: string;
};

export type PasoActividad = PasoNumerico | PasoAlternativas;

/** Introducción interactiva: dos ciclos con ritmos distintos que el estudiante hace avanzar. */
export type IntroCiclos = {
  tipo: 'ciclos';
  texto: string;
  ciclos: [{ nombre: string; cada: number }, { nombre: string; cada: number }];
  /** Hasta qué minuto llega el reloj. */
  horizonte: number;
  /** Se muestra al llegar a la primera coincidencia. */
  conclusion: string;
};

/** Introducción interactiva: explorar una parábola moviendo x hasta encontrar el vértice. */
export type IntroParabola = {
  tipo: 'parabola';
  texto: string;
  /** Coeficientes de f(x) = a·x² + b·x + c */
  a: number;
  b: number;
  c: number;
  /** Valores enteros de x que el estudiante puede recorrer. */
  valoresX: number[];
  /** Valor de x donde está el vértice. */
  verticeX: number;
  /** Se muestra al descubrir el vértice. */
  conclusion: string;
};

/** Introducción interactiva: termómetro que baja desde positivo hasta bajo cero. */
export type IntroTermometro = {
  tipo: 'termometro';
  texto: string;
  /** Temperatura inicial en °C (ej. 2). */
  inicio: number;
  /** Cuántos grados debe bajar el estudiante (ej. 5 → llega a −3 °C). */
  bajar: number;
  conclusion: string;
};

/** Introducción interactiva: subdividir dos barras de fracciones hasta igualar denominadores. */
export type IntroFracciones = {
  tipo: 'fracciones';
  texto: string;
  conclusion: string;
};

export type IntroActividad = { tipo: 'operatoria'; texto: string; conclusion: string } | IntroCiclos | IntroParabola | IntroTermometro | IntroFracciones;

/** Múltiplos estructurados para la pizarra viva de ciclos (se iluminan al descubrir coincidencias). */
export type PizarraCiclos = {
  filas: { nombre: string; color: string; valores: number[] }[];
  /** Qué valores resaltar en cada paso (por índice de paso ya resuelto). */
  resaltarPorPaso: number[][];
};

export type ActividadCompletarPaso = {
  id: string;
  tipo: 'completar-paso';
  titulo: string;
  /** Explicación breve e interactiva antes de las preguntas (opcional). */
  intro?: IntroActividad;
  /** Situación o enunciado general. */
  contexto: string;
  /** Líneas de la pizarra (lo que hay que mirar para resolver). */
  pizarra: string[];
  /** Pizarra visual de fichas para ciclos (opcional; si existe, reemplaza las líneas planas). */
  pizarraCiclos?: PizarraCiclos;
  pasos: PasoActividad[];
  /** Dibujo que se muestra al completar todos los pasos. */
  grafico: 'operatoria' | 'parabola-vertice' | 'buses-mcm' | 'enteros-recta' | 'racionales-barras';
  /** Cierre cuando se completan todos los pasos. */
  cierre: string;
};

const BUSES_MCM: ActividadCompletarPaso = {
  id: 'l1-buses-mcm',
  tipo: 'completar-paso',
  titulo: 'Cuándo coinciden dos ciclos',
  intro: {
    tipo: 'ciclos',
    texto: 'Bus A pasa cada 2 min y Bus B cada 3. Avanza el reloj y ve cuándo llegan juntos.',
    ciclos: [
      { nombre: 'Bus A', cada: 2 },
      { nombre: 'Bus B', cada: 3 },
    ],
    horizonte: 12,
    conclusion: '¡Llegaron juntos en el min 6! Ese primer encuentro es el MCM de 2 y 3.',
  },
  contexto: 'Dos buses salen juntos a las 8:00: el Bus A cada 6 min y el Bus B cada 8 min.',
  pizarra: ['Bus A: 6 · 12 · 18 · 24 · 30', 'Bus B: 8 · 16 · 24 · 32'],
  pizarraCiclos: {
    filas: [
      { nombre: 'Bus A (c/6 min)', color: '#818cf8', valores: [6, 12, 18, 24, 30] },
      { nombre: 'Bus B (c/8 min)', color: '#22d3ee', valores: [8, 16, 24, 32] },
    ],
    resaltarPorPaso: [[], [24], [24]],
  },
  pasos: [
    {
      tipo: 'alternativas',
      pregunta: '¿Cuándo pasan juntos por primera vez?',
      ayuda: 'Primer número repetido en ambas filas',
      opciones: [
        {
          texto: '12 min',
          pista: '12 solo está en Bus A. Debe estar en ambas filas.',
        },
        {
          texto: '16 min',
          pista: '16 solo está en Bus B. Debe estar en ambas filas.',
        },
        {
          texto: '24 min',
          correcta: true,
        },
        {
          texto: '48 min',
          pista: 'En 48 también coinciden, pero busca la primera vez.',
        },
      ],
      metodo: 'Recorre Bus B (8, 16, 24…) hasta ver uno que también esté en Bus A.',
      explicacion: '24 es el primer número en común: MCM(6, 8) = 24.',
    },
    {
      tipo: 'alternativas',
      visual: 'saltos-bus-24',
      pregunta: 'Comprobemos: ¿cuántas vueltas completas dio el Bus A hasta el min 24?',
      ayuda: 'Divide 24 por 6',
      opciones: [
        {
          texto: '18 vueltas',
          pista: 'Restaste 24 − 6. Para ver cuántas veces cabe 6 en 24 hay que dividir.',
        },
        {
          texto: '4 vueltas',
          correcta: true,
        },
        {
          texto: '3 vueltas',
          pista: '24 ÷ 8 = 3 son las vueltas del Bus B. Pide las del Bus A (c/6).',
        },
        {
          texto: '144 vueltas',
          pista: 'Multiplicaste 24 · 6. Divide 24 entre 6.',
        },
      ],
      metodo: 'Calcula 24 ÷ 6.',
      explicacion: '24 ÷ 6 = 4 y 24 ÷ 8 = 3, ambas exactas: el 24 tiene sentido.',
    },
    {
      tipo: 'alternativas',
      pregunta: 'Con 12 pasajes A y 18 pasajes B, ¿cuál es el máximo de paquetes iguales?',
      pizarraPaso: {
        filas: [
          { nombre: 'Divisores de 12 (Bus A)', color: '#818cf8', valores: [1, 2, 3, 4, 6, 12] },
          { nombre: 'Divisores de 18 (Bus B)', color: '#22d3ee', valores: [1, 2, 3, 6, 9, 18] },
        ],
      },
      resaltarAlAcertar: [6],
      opciones: [
        {
          texto: '12 paquetes',
          pista: '18 ÷ 12 = 1,5: sobrarían pasajes del Bus B.',
        },
        {
          texto: '3 paquetes',
          pista: '3 divide a 12 y 18, pero hay un divisor común más grande.',
        },
        {
          texto: '36 paquetes',
          pista: '36 es el MCM. Con 12 pasajes no puedes armar 36 paquetes.',
        },
        {
          texto: '6 paquetes',
          correcta: true,
        },
      ],
      metodo: 'Busca el mayor número que esté en ambas filas de divisores.',
      explicacion: 'MCD(12, 18) = 6 paquetes (2 pasajes A y 3 pasajes B en cada uno).',
    },
    {
      tipo: 'numero',
      insignia: 'Problema nuevo · sin pistas',
      visual: 'semaforos-9-12',
      pregunta: 'Dos semáforos cambian a verde cada 9 s y 12 s. ¿En cuántos segundos coinciden?',
      respuesta: 36,
      pistas: [],
      metodo: 'Anota múltiplos de 9 (9, 18, 27…) y de 12 (12, 24, 36…). Busca el primero en común.',
      explicacion: '9 · 4 = 36 y 12 · 3 = 36: coinciden a los 36 s.',
    },
  ],
  grafico: 'buses-mcm',
  cierre:
    'MCM: cuándo coinciden dos ciclos (el menor múltiplo común). MCD: el reparto en grupos iguales más grande (el mayor divisor común). Revisa: el MCM nunca es menor que los números dados; el MCD nunca es mayor.',
};

const ENTEROS: ActividadCompletarPaso = {
  id: 'l2-enteros',
  tipo: 'completar-paso',
  titulo: 'Números Enteros',
  intro: {
    tipo: 'termometro',
    texto: 'Hay 2 °C en la cordillera y baja 5 °C. Toca «Bajar 1 °C» hasta bajar los 5 grados.',
    inicio: 2,
    bajar: 5,
    conclusion: 'Bajaste 5 desde 2 y pasaste bajo cero hasta −3 °C: 2 − 5 = −3.',
  },
  contexto: 'Usa la recta para sumar, ordenar y restar números negativos.',
  pizarra: ['ℤ = { …, −3, −2, −1, 0, 1, 2, 3, … }'],
  pasos: [
    {
      tipo: 'alternativas',
      visual: 'recta-enteros',
      pregunta: 'Hay −3 °C y baja 5 °C más. ¿Qué temperatura marca ahora?',
      ayuda: 'Desde −3, muévete 5 espacios a la izquierda',
      opciones: [
        { texto: '8 °C', pista: '«Menos por menos da más» es solo para multiplicar. Si ya hace frío y baja más, sigue bajo cero.' },
        { texto: '−8 °C', correcta: true },
        { texto: '−2 °C', pista: 'Restaste 5 − 3. Como ambos movimientos son hacia abajo, se acumulan en negativo.' },
        { texto: '2 °C', pista: 'Sumaste 5 hacia arriba (−3 + 5 = 2), pero la temperatura bajó 5 °C.' },
      ],
      metodo: 'Desde −3 cuenta 5 pasos a la izquierda: −4, −5, −6, −7…',
      explicacion: '−3 − 5 = −8 °C. Dos movimientos hacia la izquierda se suman en negativo.',
    },
    {
      tipo: 'alternativas',
      visual: 'orden-enteros',
      pregunta: 'En el sur de Chile registraron estas 4 temperaturas. ¿Cuál es la más fría (menor)?',
      ayuda: 'En negativos, el más alejado del 0 es menor',
      opciones: [
        { texto: '0 °C', pista: '0 °C está sobre todos los negativos; es la mayor de las cuatro.' },
        { texto: '−2 °C', pista: '−2 está más cerca de 0. En negativos, mientras mayor es la cifra, menor es el valor.' },
        { texto: '−5 °C', pista: '−5 °C es frío, pero hay otra temperatura 3 grados más abajo.' },
        { texto: '−8 °C', correcta: true },
      ],
      metodo: 'Busca el punto más a la izquierda en la recta numérica.',
      explicacion: '−8 < −5 < −2 < 0. Más lejos del 0 hacia la izquierda significa menor valor.',
    },
    {
      tipo: 'alternativas',
      visual: 'restar-negativo',
      pregunta: '¿Cuánto es 4 − (−3)?',
      opciones: [
        { texto: '1', pista: 'Calculaste 4 − 3 = 1. Restar un negativo equivale a sumar.' },
        { texto: '−1', pista: 'Hiciste 3 − 4 = −1. Primero cambia −(−3) por +3.' },
        { texto: '7', correcta: true },
        { texto: '−7', pista: '4 y +3 son ambos positivos, así que el resultado también es positivo.' },
      ],
      metodo: 'Reemplaza −(−3) por +3 y luego suma 4 + 3.',
      explicacion: 'Restar un negativo es sumar: 4 − (−3) = 4 + 3 = 7.',
    },
    {
      tipo: 'numero',
      insignia: 'Problema nuevo · sin pistas',
      visual: 'ascensor-enteros',
      pregunta: 'Un ascensor parte en el piso −3, sube 7 pisos y luego baja 6. ¿En qué piso queda?',
      respuesta: -2,
      pistas: [],
      metodo: 'Hazlo en dos pasos: primero −3 + 7, y al resultado réstale 6.',
      explicacion: '−3 + 7 = 4, y luego 4 − 6 = −2 (2.º subterráneo).',
    },
  ],
  grafico: 'enteros-recta',
  cierre:
    'En enteros: sumar mueve a la derecha y restar a la izquierda; restar un negativo equivale a sumar. Verifica siempre el signo viendo si el resultado queda sobre o bajo cero.',
};

const VERTICE: ActividadCompletarPaso = {
  id: 'l15-vertice-1',
  tipo: 'completar-paso',
  titulo: 'Encuentra el vértice',
  intro: {
    tipo: 'parabola',
    texto: 'Mueve el punto sobre f(x) = x² − 4x + 3 y busca su parte más baja.',
    a: 1,
    b: -4,
    c: 3,
    valoresX: [0, 1, 2, 3, 4],
    verticeX: 2,
    conclusion: 'En (2, −1) alcanza su mínimo y vuelve a subir. Ese punto es el vértice.',
  },
  contexto: 'Calcula primero la x del vértice y luego su altura.',
  pizarra: ['f(x) = x² − 4x + 3'],
  pasos: [
    {
      tipo: 'alternativas',
      pregunta: 'En la gráfica, la curva baja y luego vuelve a subir. ¿Qué representa la altura del vértice?',
      opciones: [
        { texto: 'El valor mínimo de la función', correcta: true },
        { texto: 'La distancia entre las raíces', pista: 'La distancia entre las raíces se mide horizontalmente. Observa la altura del punto más bajo.' },
        { texto: 'El valor de la función cuando x = 0', pista: 'Eso se lee donde la curva cruza el eje vertical. El vértice puede estar en otro lugar.' },
      ],
      metodo: 'Compara la altura del vértice con la de los puntos a su izquierda y a su derecha.',
      explicacion: 'La parábola abre hacia arriba. La altura del vértice es el menor valor que alcanza la función.',
    },
    {
      pregunta: 'Con a = 1 y b = −4, ¿cuánto vale la x del vértice?',
      ayuda: 'x = −b / (2a)',
      respuesta: 2,
      pistas: [
        { valor: -2, texto: 'Ojo con el signo: b = −4, así que −b = +4.' },
        { valor: 4, texto: 'Falta dividir por 2a (que es 2).' },
        { valor: -4, texto: 'Ese es b. Reemplázalo en −b / (2a).' },
      ],
      metodo: 'Cambia el signo de b y divide por 2a.',
      explicacion: 'x = −(−4) / (2·1) = 2.',
    },
    {
      pregunta: 'Reemplaza x = 2 en f(x). ¿Cuánto vale f(2)?',
      ayuda: 'f(2) = 2² − 4·2 + 3',
      respuesta: -1,
      pistas: [
        { valor: 3, texto: 'Eso es f(0). Aquí x vale 2.' },
        { valor: 15, texto: '−4·2 es −8 (se resta). Revisa el signo.' },
        { valor: -7, texto: 'El último término es +3 (se suma).' },
        { valor: 1, texto: 'Calcula: 4 − 8 + 3.' },
      ],
      metodo: 'Calcula 2², luego −4·2 y suma 3.',
      explicacion: 'f(2) = 4 − 8 + 3 = −1.',
    },
  ],
  grafico: 'parabola-vertice',
  cierre: 'El vértice es (2, −1). Como a > 0, la parábola abre hacia arriba y es su mínimo.',
};

/** Lectura introductoria breve por id de `teoria`. */
export const LECTURAS_BREVES: Record<number, LecturaBreve> = {
  49: {
    titulo: 'Operatoria combinada', notacion: '2 + 3 × 4',
    resumen: 'Tienes dos fichas sueltas y tres bolsas con cuatro fichas cada una. Primero cuentas las fichas de las bolsas y luego agregas las dos sueltas. Ese orden también se lee en la expresión.',
    puntos: [
      { icono: 'layers-outline', color: '#a5b4fc', titulo: 'Empieza dentro del paréntesis',
        texto: 'En (2 + 3) × 4 se multiplica el grupo completo. Si hay un paréntesis dentro de otro, empieza por el más interno.',
        fichas: ['(2 + 3) × 4', '=', '5 × 4'] },
      { icono: 'sparkles-outline', color: '#22d3ee', titulo: 'Potencias y raíces antes de los productos',
        texto: 'En 2 × 3², el cuadrado afecta al 3. Calcula 3 × 3 y después duplica ese valor. Una raíz como √16 ocupa el mismo nivel de prioridad.' },
      { icono: 'repeat-outline', color: '#fbbf24', titulo: 'En un mismo nivel, avanza hacia la derecha',
        texto: 'Multiplicaciones y divisiones comparten nivel. Después vienen sumas y restas, también de izquierda a derecha.',
        fichas: ['12 ÷ 3 × 2', '=', '4 × 2', '=', '8'] },
    ],
    ojoPaes: 'Al elevar un número negativo, fíjate si el signo está dentro del paréntesis: (−2)² = 4 y −2² = −4.',
  },
  1: {
    notacion: 'ℕ = { 1, 2, 3, 4, … }',
    titulo: 'Números Naturales',
    resumen: 'Base del conteo y la divisibilidad. Dominar múltiplos y divisores te resuelve problemas de ciclos y repartos exactos.',
    puntos: [
      {
        icono: 'repeat-outline',
        color: '#818cf8',
        titulo: 'Múltiplos',
        texto: 'Se obtienen al multiplicar un número por 1, 2, 3… (ej. múltiplos de 3):',
        fichas: ['3', '6', '9', '12', '15', '…'],
      },
      {
        icono: 'grid-outline',
        color: '#22d3ee',
        titulo: 'Divisores',
        texto: 'Dividen al número en partes exactas, sin resto (ej. divisores de 12):',
        fichas: ['1', '2', '3', '4', '6', '12'],
      },
      {
        icono: 'sparkles-outline',
        color: '#fbbf24',
        titulo: 'Números primos',
        texto: 'Solo tienen dos divisores exactos: el 1 y ellos mismos:',
        fichas: ['2', '3', '5', '7', '11', '13'],
      },
    ],
    ojoPaes: 'El 1 no es primo (solo tiene un divisor) y el 2 es el único número primo par.',
  },
  2: {
    notacion: 'ℤ = { …, −2, −1, 0, 1, 2, … }',
    titulo: 'Números Enteros',
    resumen: 'Incluyen negativos, cero y positivos. Sirven para temperaturas bajo cero, pisos subterráneos y saldos.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Orden en la recta',
        texto: 'Mientras más a la izquierda está un número, menor es:',
        fichas: ['−8', '<', '−5', '<', '−2', '<', '0', '<', '3'],
      },
      {
        icono: 'repeat-outline',
        color: '#818cf8',
        titulo: 'Sumar y restar',
        texto: 'Sumar avanza a la derecha (+); restar retrocede a la izquierda (−):',
        fichas: ['−3', '+ 5', '=', '2'],
      },
      {
        icono: 'sparkles-outline',
        color: '#fbbf24',
        titulo: 'Restar un negativo',
        texto: 'Quitar una deuda suma: dos signos menos seguidos pasan a +:',
        fichas: ['4 − (−3)', '=', '4 + 3', '=', '7'],
      },
    ],
    ojoPaes: 'En sumas NO se usa «menos por menos da más»: −3 − 5 es −8 (no +8).',
  },
  3: {
    notacion: '1/2 = 0,5',
    titulo: 'Números racionales',
    resumen: 'Media barra de chocolate se puede escribir como 1/2 o como 0,5. Ambas formas representan la misma cantidad.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#818cf8',
        titulo: '¿Cómo leo 1/2?',
        texto: 'Imagina que cortas una barra en dos partes iguales y tomas una. El 2 de abajo indica en cuántas partes dividiste la barra (denominador). El 1 de arriba indica cuántas tomaste (numerador).',
        fichas: ['1/2', '=', 'una mitad'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: '¿Qué pasa si vuelvo a cortar?',
        texto: 'Corta cada mitad en dos. La barra entera tiene ahora cuatro trozos iguales. Tu mitad ocupa dos de esos trozos. Tienes el mismo chocolate.',
        fichas: ['1/2', '=', '2/4'],
      },
      {
        icono: 'grid-outline',
        color: '#a5b4fc',
        titulo: '¿Qué significa «racional»?',
        texto: 'Es cualquier número que se puede escribir como un entero dividido por otro entero distinto de cero. También hay racionales negativos, como −1/2, y enteros, como 3.',
        fichas: ['3', '=', '3/1'],
      },
    ],
    ojoPaes: 'Antes de comparar dos porciones, comprueba que las barras enteras sean del mismo tamaño.',
  },
};

const RACIONALES: ActividadCompletarPaso = {
  id: 'l3-racionales',
  tipo: 'completar-paso',
  titulo: 'Números Racionales',
  intro: {
    tipo: 'fracciones',
    texto: 'Imagina dos barras de chocolate iguales. Tienes media barra de una y un tercio de la otra. ¿Cómo podrías medir las dos porciones usando piezas del mismo tamaño?',
    conclusion: 'Cada barra entera tiene ahora seis piezas iguales. Reúnes tres piezas violetas y dos celestes: cinco sextos de una barra.',
  },
  contexto: 'Usa fracciones para comparar porciones, sumar distancias y repartir cantidades.',
  pizarra: ['ℚ = { a/b | b ≠ 0 }'],
  pasos: [
    {
      tipo: 'alternativas',
      visual: 'fracciones-orden',
      pregunta: 'Tienes dos pizzas iguales. ¿Qué porción es más grande: 1/4 o 1/8?',
      ayuda: 'Imagina una pizza cortada en 4 partes iguales y otra del mismo tamaño cortada en 8. Compara un trozo de cada una.',
      opciones: [
        {
          texto: '1/8, porque 8 es mayor que 4',
          pista: 'El denominador dice en cuántas partes se corta el entero: más cortes da trozos más pequeños.',
        },
        {
          texto: '1/4, porque se reparte en menos partes',
          correcta: true,
        },
        {
          texto: 'Son iguales, porque ambas tienen 1 arriba',
          pista: 'El 1 indica cuántos trozos tomas, pero el tamaño del trozo depende del denominador.',
        },
        {
          texto: 'No se pueden comparar sin decimales',
          pista: 'Un cuarto de pizza ocupa dos octavos. Compara ese trozo con un solo octavo.',
        },
      ],
      metodo: 'Compara en cuántas partes se divide el entero: menos partes iguales significa trozos más grandes.',
      explicacion: '1/4 > 1/8: repartir en 4 da trozos el doble de grandes que repartir en 8.',
    },
    {
      tipo: 'numero',
      visual: 'fracciones-suma',
      pregunta: 'Tienes media barra y agregas un cuarto de otra barra igual. ¿Cuántos cuartos reúnes?',
      ayuda: 'Escribe la cantidad de cuartos. Puedes usar el dibujo para medir la mitad.',
      respuesta: 3,
      pistas: [
        { valor: 2, texto: 'Ya contaste los cuartos de la media barra. ¿Qué pieza queda por agregar?' },
        { valor: 4, texto: 'Cuatro cuartos llenarían la barra entera. Observa cuánto espacio queda después de agregar la pieza.' },
      ],
      metodo: 'Imagina que cubres la mitad violeta con piezas del tamaño de la celeste. Cuenta esas piezas y agrega la que tenías aparte.',
      explicacion: 'Media barra equivale a 2 cuartos. Con 1 cuarto más reúnes 3 cuartos: 1/2 + 1/4 = 3/4.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      tramos: 8,
      pregunta: 'El camino tiene 8 tramos iguales. Camina solo un cuarto del camino.',
      ayuda: 'Usa «Avanzar un tramo». Cuando hayas recorrido uno de los cuatro grupos, pulsa «Comprobar».',
      respuesta: 2,
      pistas: [
        { valor: 1, texto: 'Una casilla es un octavo. Mira cuántas casillas juntas forman el primer grupo.' },
        { valor: 4, texto: 'Has marcado la mitad del camino. Para caminar un cuarto, detente al final del primer grupo.' },
        { valor: 8, texto: 'Has llegado al final del sendero. Por la mañana solo recorres uno de los cuatro grupos.' },
      ],
      metodo: 'Cuenta los tramos de un grupo. Ese grupo ocupa la cuarta parte del sendero.',
      explicacion: 'Por la mañana caminaste 2 tramos de 8. Así se ve que 1/4 = 2/8.',
    },
    {
      tipo: 'numero',
      visual: 'fracciones-sendero',
      pregunta: 'Por la tarde sigues desde donde te detuviste y caminas 3 tramos más. ¿Cuántos tramos caminaste en todo el día?',
      ayuda: 'Escribe el número de tramos. Los que ya caminaste por la mañana aparecen marcados.',
      respuesta: 5,
      pistas: [
        { valor: 2, texto: 'Contaste el recorrido de la mañana. Desde allí, avanza tres casillas más.' },
        { valor: 3, texto: 'Esos son los tramos de la tarde. Cuenta también los que ya habías caminado.' },
        { valor: 8, texto: 'Ocho es la longitud del sendero completo. Cuenta solo lo que caminaste hoy.' },
      ],
      metodo: 'Parte de la última casilla marcada y cuenta tres casillas hacia la derecha. Luego cuenta todo el recorrido desde el inicio.',
      explicacion: 'Caminaste 2 tramos por la mañana y 3 por la tarde: 5 de los 8 tramos. Recorriste 5/8 del sendero.',
    },
    {
      tipo: 'alternativas',
      visual: 'fracciones-division',
      pregunta: '¿Cuánto es (3/4) ÷ (1/2)?',
      opciones: [
        {
          texto: '3/8',
          pista: 'Multiplicaste 3/4 · 1/2 sin dar vuelta la segunda fracción.',
        },
        {
          texto: '3/2',
          correcta: true,
        },
        {
          texto: '4/6',
          pista: 'Invertiste la primera fracción en vez de la segunda.',
        },
        {
          texto: '2/3',
          pista: 'Invertiste el resultado final: 6/4 simplificado es 3/2, no 2/3.',
        },
      ],
      metodo: 'Cambia ÷ por × e invierte la segunda fracción: (3/4) × (2/1). Luego simplifica.',
      explicacion: '(3/4) ÷ (1/2) = (3/4) · (2/1) = 6/4 = 3/2.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío 1 · sin pistas',
      visual: 'fracciones-jarra',
      pregunta: 'Una jarra tiene 3 litros de jugo y cada vaso hace 1/4 de litro. ¿Cuántos vasos completos se llenan?',
      respuesta: 12,
      pistas: [],
      metodo: 'Piensa cuántos vasos de 1/4 L salen de 1 litro (4) y multiplícalo por 3 litros, o calcula 3 ÷ (1/4).',
      explicacion: '3 ÷ (1/4) = 3 · 4 = 12 vasos completos.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío 2 · estilo PAES',
      sinPizarra: true,
      pregunta: 'De un estanque de 40 litros se usa primero 1/4 y luego 1/2 del total. ¿Cuántos litros quedan?',
      respuesta: 10,
      pistas: [],
      metodo: 'Suma las fracciones usadas (1/4 + 1/2 = 3/4) y calcula la parte que falta para completar el entero (1/4 de 40).',
      explicacion: 'Se usaron 3/4 de 40 L (30 L), así que quedan 1/4 de 40 L = 10 litros.',
    },
  ],
  grafico: 'racionales-barras',
  cierre:
    'En racionales: para sumar o restar siempre iguala denominadores; para dividir multiplica por el inverso de la segunda fracción; y verifica el resultado estimando si debe ser mayor o menor que 1/2 o 1.',
};

/** Actividad de cada lección, por id de `teoria`. */
const OPERATORIA: ActividadCompletarPaso = {
  id: 'l49-operatoria', tipo: 'completar-paso', titulo: 'Operatoria combinada',
  intro: { tipo: 'operatoria', texto: 'Observa 2 + 3 × 4. ¿Qué cambiaría si agruparas la suma? Prueba a poner y quitar los paréntesis.',
    conclusion: 'Con los mismos números aparecen dos resultados. Los paréntesis indican qué cantidad se calcula como un grupo.' },
  contexto: 'En cada expresión, decide qué operación corresponde resolver primero.',
  pizarra: [],
  pasos: [
    { tipo: 'alternativas', sinPizarra: true, pregunta: 'En 18 − 2 × (3 + 4), ¿qué calcularías primero?',
      escenaOperacion: {
        cuadros: [
          { antes: "", foco: "18 − 2 × (3 + 4)", despues: "", pista: "Busca el grupo que puedes resolver sin conocer el resto." },
          { antes: "", foco: "9 − 2 × (1 + 3)", despues: "", pista: "Prueba con este ejemplo parecido. ¿Qué hay dentro del paréntesis?" },
          { antes: "9 − 2 × ", foco: "4", despues: "", pista: "El grupo se reemplaza por su valor. Aplica esa idea a la pregunta." },
        ],
      },
      opciones: [{ texto: '18 − 2', pista: 'Antes de restar necesitas conocer el producto completo.' },
        { texto: '3 + 4', correcta: true }, { texto: '2 × 3', pista: 'El 2 multiplica todo el grupo que está entre paréntesis.' }],
      metodo: 'Busca la agrupación más interna.', explicacion: 'Primero se obtiene 7 dentro del paréntesis.' },
    { sinPizarra: true, pregunta: 'Ahora tienes 18 − 2 × 7. Escribe solo el valor del producto.',
      escenaOperacion: {
        modelo: 'grupos',
        cuadros: [
          { antes: "18 − ", foco: "2 × 7", despues: "", pista: "Cada fila tiene siete fichas. Imagina cuántas reúnen las dos filas." },
          { antes: "18 − (", foco: "7 + 7", despues: ")", pista: "La multiplicación junta dos grupos iguales. Escribe cuántas fichas hay antes de restar." },
        ],
      },
      respuesta: 14, pistas: [{ valor: 4, texto: 'Ese sería el resultado final. Aquí buscamos la cantidad que vas a restar.' }],
      metodo: 'Calcula dos grupos de siete.', explicacion: 'El producto es 14. La expresión completa vale 18 − 14 = 4.' },
    { sinPizarra: true, pregunta: 'Calcula 2 × (3² + 1).',
      escenaOperacion: {
        modelo: 'cuadrado',
        cuadros: [
          { antes: "2 × (", foco: "3²", despues: " + 1)", pista: "El cuadrado tiene tres filas de tres. Predice cuántas casillas contiene." },
          { antes: "2 × (", foco: "9 + 1", despues: ")", pista: "El cuadrado ya vale nueve. Agrega la casilla que falta dentro del paréntesis." },
          { antes: "", foco: "2 × 10", despues: "", pista: "Tienes dos grupos de diez. Calcula el total." },
        ],
      }, respuesta: 20, pistas: [],
      metodo: 'Dentro del paréntesis calcula primero el cuadrado, luego suma uno y al final duplica.',
      explicacion: '2 × (9 + 1) = 2 × 10 = 20.' },
    { sinPizarra: true, pregunta: 'Calcula 30 ÷ 6 × 3.',
      escenaOperacion: {
        cuadros: [
          { antes: "", foco: "30 ÷ 6", despues: " × 3", pista: "Dividir y multiplicar tienen igual prioridad. Empieza por la izquierda." },
          { antes: "", foco: "5 × 3", despues: "", pista: "Ya repartiste treinta en seis grupos. Ahora triplica el tamaño de un grupo." },
        ],
      }, respuesta: 15, pistas: [],
      metodo: 'División y multiplicación tienen la misma prioridad. Empieza por 30 ÷ 6.',
      explicacion: '30 ÷ 6 × 3 = 5 × 3 = 15.' },
    { tipo: 'alternativas', sinPizarra: true, pregunta: '¿Qué expresión vale 9?',
      escenaOperacion: {
        cuadros: [
          { antes: "", foco: "−2²", despues: "", pista: "Ensaya con un 2. Observa si el signo queda dentro o fuera de la potencia." },
          { antes: "−(", foco: "2 × 2", despues: ")", pista: "Sin paréntesis en la base, el signo menos queda fuera del cuadrado." },
          { antes: "", foco: "(−2) × (−2)", despues: "", pista: "Con (−2)² se repite la base entera, incluido su signo. Aplica la comparación al 3." },
        ],
      },
      opciones: [{ texto: '−3²', pista: 'El cuadrado se aplica al 3 antes del signo menos.' },
        { texto: '−(3 × 3)', pista: 'El signo exterior cambia el signo del producto.' }, { texto: '(−3)²', correcta: true }],
      metodo: 'Identifica la base completa de la potencia.', explicacion: '(−3)² = (−3) × (−3) = 9.' },
    { sinPizarra: true, pregunta: 'Calcula 3 − 2 × √36.',
      escenaOperacion: {
        modelo: 'raiz',
        cuadros: [
          { antes: "3 − 2 × ", foco: "√36", despues: "", pista: "Un cuadrado tiene 36 casillas. Su raíz es la cantidad de casillas de un lado." },
          { antes: "3 − ", foco: "2 × 6", despues: "", pista: "El lado mide seis. Calcula cuánto vas a restar." },
          { antes: "", foco: "3 − 12", despues: "", pista: "Empieza en tres y retrocede doce unidades. ¿De qué lado del cero terminas?" },
        ],
      }, respuesta: -9, pistas: [],
      metodo: 'Busca el número positivo que al cuadrado da 36. Luego multiplica y resta.',
      explicacion: '√36 = 6. Entonces 3 − 2 × 6 = 3 − 12 = −9.' },
    { sinPizarra: true, pregunta: 'Calcula 10 − (3/4 + 1/4) × 3.',
      escenaOperacion: {
        modelo: 'cuartos',
        cuadros: [
          { antes: "10 − (", foco: "3/4 + 1/4", despues: ") × 3", pista: "Tres cuartos están pintados. Imagina que agregas el cuarto que falta." },
          { antes: "10 − ", foco: "1 × 3", despues: "", pista: "Los cuatro cuartos forman una unidad. Multiplica esa unidad antes de restar." },
        ],
      }, respuesta: 7, pistas: [],
      metodo: 'Suma los cuartos dentro del paréntesis. Después multiplica esa cantidad por tres y réstala de diez.',
      explicacion: '3/4 + 1/4 es un entero. Queda 10 − 1 × 3 = 7.' },
    { sinPizarra: true, pregunta: 'Compras 3 entradas de $2.000 y aplicas un descuento de $500 al total. ¿Cuántos pesos pagas?',
      escenaOperacion: {
        modelo: 'entradas',
        cuadros: [
          { antes: "", foco: "3 × 2.000", despues: " − 500", pista: "Cada entrada cuesta $2.000. Junta el precio de las tres." },
          { antes: "", foco: "6.000 − 500", despues: "", pista: "El descuento se aplica una sola vez sobre el precio del conjunto." },
        ],
      },
      respuesta: 5500, pistas: [], metodo: 'Calcula el precio de las tres entradas y descuenta los $500 una sola vez.',
      explicacion: '3 × 2.000 − 500 = 5.500 pesos.' },
  ],
  grafico: 'operatoria', cierre: 'Resuelve los grupos desde dentro. En cada grupo, sigue la prioridad y lee de izquierda a derecha las operaciones del mismo nivel.',
};

export const ACTIVIDADES: Record<number, ActividadCompletarPaso> = {
  1: BUSES_MCM,
  2: ENTEROS,
  3: RACIONALES,
  15: VERTICE,
  49: OPERATORIA,
};
