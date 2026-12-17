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
  /** Mini diagrama ilustrativo propio del concepto (opcional). */
  visual?: 'pct-cuarto' | 'pct-diez' | 'pct-descuento' | 'suc-cadena' | 'suc-subebaja';
};

/** Lectura introductoria breve y nativa (tema oscuro, 15-20 s) antes de la actividad. */
export type LecturaBreve = {
  /** Símbolo o expresión destacada en el hero (ej. "ℕ = {1, 2, 3, 4…}"). */
  notacion: string;
  titulo: string;
  resumen: string;
  /** Ilustración temática en el encabezado para hacer la lectura más visual. */
  ilustracion?:
    | 'naturales'
    | 'enteros'
    | 'racionales'
    | 'operatoria'
    | 'porcentajes'
    | 'sucesivos'
    | 'potencias'
    | 'raices'
    | 'reales'
    | 'logaritmos'
    | 'financiera'
    | 'algebra'
    | 'notacion'
    | 'probabilidad';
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
  | 'fracciones-jarra'
  | 'porcentaje-diez'
  | 'porcentaje-descuento'
  | 'porcentaje-error'
  | 'porcentaje-parte'
  | 'porcentaje-boleta'
  | 'sucesivos-dos-desc'
  | 'sucesivos-sube-baja'
  | 'sucesivos-equivalente'
  | 'sucesivos-factor'
  | 'sucesivos-boleta'
  | 'potencias-trampa'
  | 'potencias-negativo'
  | 'potencias-bacterias'
  | 'raices-suma'
  | 'raices-cubo'
  | 'raices-arbol'
  | 'irracionales-producto'
  | 'irracionales-diagonal'
  | 'reales-cero'
  | 'reales-terreno'
  | 'logaritmos-escalera-3'
  | 'logaritmos-escalera-uno'
  | 'logaritmos-maquina'
  | 'logaritmos-base10'
  | 'logaritmos-triangulo-log'
  | 'logaritmos-triangulo-arg'
  | 'logaritmos-triangulo-base'
  | 'financiera-gastos'
  | 'algebra-area-binomio'
  | 'algebra-area-distributiva'
  | 'areas-patio-piscina'
  | 'pitagoras-poste'
  | 'semejanza-sombras'
  | 'homotecia-area'
  | 'homotecia-escala'
  | 'volumen-pecera'
  | 'volumen-cubo'
  | 'trigonometria-rampa30'
  | 'trigonometria-escalera60'
  | 'pitagoras-diagonal'
  | 'semejanza-cruce'
  | 'areas-terreno'
  | 'homotecia-rayo'
  | 'volumen-estanque'
  | 'trigonometria-tan'
  | 'isometrias-vector'
  | 'isometrias-rotacion'
  | 'isometrias-dos-pasos'
  | 'circunferencia-cuerdas'
  | 'circunferencia-secantes'
  | 'circunferencia-desafio'
  | 'rectas-dos-puntos'
  | 'rectas-interseccion'
  | 'rectas-desafio'
  | 'conclusion-geo-maqueta'
  | 'conclusion-geo-jardin'
  | 'conclusion-alg-seguidores'
  | 'conclusion-alg-meta';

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
  /** Segunda pista progresiva opcional si el estudiante aún no logra resolver tras ver `metodo`. */
  metodoExtra?: string;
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
  /** Muestra la tecla «−» aunque la respuesta sea positiva (para que el signo no sea una pista). */
  teclaMenos?: boolean;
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
  inicioRecta?: number;
  tipo: 'alternativas';
  pregunta: string;
  ayuda?: string;
  opciones: OpcionPaso[];
  /** Guía del método tras fallar dos veces; nunca revelar cuál alternativa es. */
  metodo: string;
  /** Se muestra al acertar. */
  explicacion: string;
};

export type PasoVerdaderoFalso = PasoBase & {
  tipo: 'verdadero-falso';
  pregunta: string;
  /** Afirmación destacada en la tarjeta flashcard. */
  afirmacion: string;
  /** true si la afirmación es verdadera, false si es falsa. */
  esVerdadero: boolean;
  /** Pista específica si el estudiante elige la opción equivocada. */
  pistaError: string;
  ayuda?: string;
  metodo: string;
  explicacion: string;
};

export type ParEmparejar = {
  pistaError?: string;
  izquierda: string;
  derecha: string;
};

export type PasoEmparejar = PasoBase & {
  tipo: 'emparejar';
  pregunta: string;
  ayuda?: string;
  /** Parejas correctas; la columna derecha se presenta desordenada usando `ordenDerecha`. */
  pares: ParEmparejar[];
  /** Índices deterministas para desordenar la columna derecha (sin depender de Math.random en render). */
  ordenDerecha: number[];
  metodo: string;
  explicacion: string;
};

export type PasoOrdenar = PasoBase & {
  tipo: 'ordenar';
  pregunta: string;
  ayuda?: string;
  /** Fichas disponibles en el banco (incluye correctas y opcionalmente distractoras). */
  banco: string[];
  /** Secuencia exacta esperada (en orden) para validar la fórmula o pasos armados. */
  solucion: string[];
  pistaError: string;
  metodo: string;
  explicacion: string;
};

export type ItemClasificar = {
  texto: string;
  /** 0 para la primera categoría (`categorias[0]`), 1 para la segunda (`categorias[1]`). */
  categoria: 0 | 1;
  pistaError: string;
};

export type PasoClasificar = PasoBase & {
  tipo: 'clasificar';
  pregunta: string;
  ayuda?: string;
  /** Dos etiquetas cortas de las cajas destino (ej. ["Menor que 1", "Mayor que 1"]). */
  categorias: [string, string];
  items: ItemClasificar[];
  metodo: string;
  explicacion: string;
};

export type PasoCompletarHueco = PasoBase & {
  tipo: 'completar-hueco';
  pregunta: string;
  /** Etiqueta de propiedad sobre la ecuación (ej. «Producto de raíces»). */
  etiqueta?: string;
  /** Texto antes del hueco inline (ej. «√a · √b = √(»). */
  antes: string;
  /** Texto después del hueco inline (ej. «)»). */
  despues: string;
  opciones: OpcionPaso[];
  ayuda?: string;
  metodo: string;
  explicacion: string;
};

export type SubPasoGuiado = {
  /** Pregunta breve del sub-paso actual. */
  instruccion: string;
  opciones: OpcionPaso[];
  /** Línea resumen que queda fija en verde al acertar este sub-paso. */
  resumenOk: string;
};

export type PasoGuiado = PasoBase & {
  tipo: 'paso-a-paso';
  pregunta: string;
  subpasos: SubPasoGuiado[];
  ayuda?: string;
  metodo: string;
  explicacion: string;
};

export type PasoVisorComa = PasoBase & {
  tipo: 'visor-coma';
  /** 'automatico': el exponente se ajusta solo al mover la coma; 'equilibrio': el alumno ajusta coma y exponente. */
  modo: 'automatico' | 'equilibrio';
  contexto: string;
  etiquetaValor: string;
  pregunta: string;
  ayuda?: string;
  digitos: string[];
  posInicial: number;
  expInicial: number;
  posMeta: number;
  expMeta: number;
  metodo: string;
  explicacion: string;
};

export type EscenaPasoId =
  | 'algebra-cine'
  | 'algebra-anular'
  | 'algebra-menos'
  | 'algebra-construir'
  | 'algebra-factorizar'
  | 'financiera-reinversion'
  | 'financiera-pie'
  | 'financiera-plazo'
  | 'ecuaciones-balanza-simple'
  | 'ecuaciones-balanza-ambos'
  | 'sistemas-plantear'
  | 'sistemas-boletas'
  | 'sistemas-sobre'
  | 'sistemas-estanques'
  | 'sistemas-casos'
  | 'inecuaciones-carteles'
  | 'inecuaciones-recta'
  | 'inecuaciones-predice'
  | 'inecuaciones-resolver'
  | 'funcion-lineal-boleta'
  | 'funcion-lineal-rebelde'
  | 'funcion-lineal-clavos'
  | 'funcion-lineal-origen'
  | 'cuadratica-abc'
  | 'cuadratica-pareja'
  | 'cuadratica-factor-comun'
  | 'cuadratica-delta'
  | 'proporcionalidad-clasificar'
  | 'proporcionalidad-directa'
  | 'proporcionalidad-inversa'
  | 'naturales-criba'
  | 'naturales-ranas'
  | 'naturales-paquetes'
  | 'naturales-cajones'
  | 'enteros-ordenar'
  | 'enteros-billetera'
  | 'enteros-flecha'
  | 'racionales-vasos'
  | 'racionales-romper'
  | 'racionales-fraccion-de'
  | 'racionales-jarra'
  | 'irracionales-interruptores'
  | 'irracionales-parejas'
  | 'irracionales-caminos'
  | 'irracionales-meter'
  | 'operatoria-colapsar-a'
  | 'operatoria-colapsar-b'
  | 'operatoria-signo'
  | 'operatoria-parentesis'
  | 'porcentajes-portal-descuento'
  | 'porcentajes-portal-iva'
  | 'porcentajes-portal-neto'
  | 'porcentajes-base'
  | 'sucesivos-sube-baja'
  | 'sucesivos-cadena'
  | 'potencias-cancelar'
  | 'potencias-escalera'
  | 'raices-rueda'
  | 'raices-racionalizar'
  | 'notacion-coma-grande'
  | 'notacion-coma-pequeno'
  | 'notacion-coma-ajuste'
  | 'simple-dados-suma'
  | 'simple-fichas-o'
  | 'simple-sin-seis'
  | 'reglas-dado-o'
  | 'reglas-mapa'
  | 'reglas-naipe'
  | 'reglas-moneda-dado'
  | 'reglas-arbol-sin'
  | 'cond-dado-par'
  | 'cond-tabla'
  | 'cond-quien'
  | 'cond-arbol'
  | 'cond-independencia'
  | 'estad-media'
  | 'estad-mediana'
  | 'estad-moda'
  | 'estad-extremo'
  | 'estad-cual'
  | 'tabla-contar'
  | 'tabla-fr'
  | 'tabla-promedio'
  | 'tabla-graficos'
  | 'tabla-cual'
  | 'pos-impar'
  | 'pos-par'
  | 'pos-cajon'
  | 'pos-leer'
  | 'pos-atipico'
  | 'comb-menu'
  | 'comb-foto'
  | 'comb-comite'
  | 'comb-orden'
  | 'comb-juntos'
  | 'disp-rango'
  | 'disp-flechas'
  | 'disp-cuadrados'
  | 'disp-parejo'
  | 'disp-transformar'
  | 'bin-frase'
  | 'bin-fichas'
  | 'bin-atajada'
  | 'bin-formula'
  | 'bin-almenos'
  | 'normal-cursos'
  | 'normal-franjas'
  | 'normal-pintar'
  | 'normal-regla'
  | 'normal-comparar'
  | 'conclusion-prob-alianzas'
  | 'conclusion-prob-directiva'
  | 'conclusion-prob-ruleta'
  | 'conclusion-prob-corrida'
  | 'conclusion-prob-podio'
  | 'prob-arbol-monedas'
  | 'prob-tombola'
  | 'prob-probabilimetro'
  | 'reales-conjuntos'
  | 'reales-alfileres'
  | 'logaritmos-traductor'
  | 'logaritmos-regla'
  | 'log-matrioskas'
  | 'log-pared'
  | 'log-inspector'
  | 'trig-cajones'
  | 'trig-moldear'
  | 'trig-mareas'
  | 'trig-armar'
  | 'potencia-menos'
  | 'potencia-mitad'
  | 'potencia-manija'
  | 'exponencial-cadena'
  | 'exponencial-calco'
  | 'exponencial-duplicador'
  | 'cuadratica-tazon'
  | 'cuadratica-cazador'
  | 'cuadratica-niebla'
  | 'conclusion-numeros-herramientas'
  | 'conclusion-numeros-error'
  | 'conclusion-numeros-relevo'
  | 'angulos-cunas'
  | 'angulos-dos-colores'
  | 'triangulos-palitos'
  | 'triangulos-duplicar'
  | 'pitagoras-hipotenusa'
  | 'pitagoras-recortar'
  | 'pitagoras-cuerda'
  | 'semejanza-homologos'
  | 'semejanza-thales'
  | 'semejanza-estampar'
  | 'areas-paralelogramo'
  | 'areas-trapecio'
  | 'areas-rueda'
  | 'homotecia-clavar'
  | 'homotecia-negativa'
  | 'volumen-red'
  | 'volumen-monedas'
  | 'trigonometria-pegatinas'
  | 'trigonometria-sol'
  | 'isometrias-rieles'
  | 'isometrias-giro'
  | 'isometrias-espejo'
  | 'circunferencia-linterna'
  | 'circunferencia-cruce'
  | 'circunferencia-productos'
  | 'rectas-escuadra'
  | 'rectas-sintonizar'
  | 'rectas-barrido'
  | 'conclusion-geo-camino'
  | 'conclusion-geo-rampa'
  | 'conclusion-geo-pedido'
  | 'conclusion-alg-servilletas'
  | 'conclusion-alg-boletas'
  | 'conclusion-alg-gas'
  | 'conclusion-alg-precio';

/** Paso con escena manipulable propia (registrada en `escenas-paso.tsx`): la escena valida y avisa al motor. */
export type PasoEscena = PasoBase & {
  tipo: 'escena';
  escena: EscenaPasoId;
  pregunta: string;
  ayuda?: string;
  /** Texto del botón inferior mientras el paso no está resuelto. */
  etiquetaBoton?: string;
  metodo: string;
  explicacion: string;
};

export type PasoActividad =
  | PasoNumerico
  | PasoAlternativas
  | PasoVerdaderoFalso
  | PasoEmparejar
  | PasoOrdenar
  | PasoClasificar
  | PasoCompletarHueco
  | PasoGuiado
  | PasoVisorComa
  | PasoEscena;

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

/** Introducción interactiva: explorar 10%, 25% y 50% en una cuadrícula 10×10 y una barra de $10.000. */
export type IntroPorcentaje = {
  tipo: 'porcentaje';
  texto: string;
  conclusion: string;
};

export type IntroActividad =
  | { tipo: 'operatoria'; texto: string; conclusion: string }
  | { tipo: 'raices-enesimas'; texto: string; conclusion: string }
  | { tipo: 'sucesivos'; texto: string; conclusion: string }
  | { tipo: 'potencias'; texto: string; conclusion: string }
  | { tipo: 'irracionales'; texto: string; conclusion: string }
  | { tipo: 'reales'; texto: string; conclusion: string }
  | { tipo: 'logaritmos'; texto: string; conclusion: string }
  | { tipo: 'financiera'; texto: string; conclusion: string }
  | { tipo: 'algebra'; texto: string; conclusion: string }
  | { tipo: 'ecuaciones'; texto: string; conclusion: string }
  | { tipo: 'sistemas'; texto: string; conclusion: string }
  | { tipo: 'inecuaciones-ascensor'; texto: string; conclusion: string }
  | { tipo: 'funcion-lineal-taximetro'; texto: string; conclusion: string }
  | { tipo: 'cuadratica-maquina'; texto: string; conclusion: string }
  | { tipo: 'proporcionalidad'; texto: string; conclusion: string }
  | { tipo: 'naturales'; texto: string; conclusion: string }
  | { tipo: 'enteros'; texto: string; conclusion: string }
  | { tipo: 'racionales'; texto: string; conclusion: string }
  | { tipo: 'irracionales-lupa'; texto: string; conclusion: string }
  | { tipo: 'operatoria-lapices'; texto: string; conclusion: string }
  | { tipo: 'porcentaje-pintar'; texto: string; conclusion: string }
  | { tipo: 'sucesivos-fotocopia'; texto: string; conclusion: string }
  | { tipo: 'potencias-arbol'; texto: string; conclusion: string }
  | { tipo: 'raices-cubo'; texto: string; conclusion: string }
  | { tipo: 'notacion-zoom'; texto: string; conclusion: string }
  | { tipo: 'reales-crecer'; texto: string; conclusion: string }
  | { tipo: 'logaritmos-prensa'; texto: string; conclusion: string }
  | { tipo: 'cuadratica-pelota'; texto: string; conclusion: string }
  | { tipo: 'exponencial-frascos'; texto: string; conclusion: string }
  | { tipo: 'potencia-jardin'; texto: string; conclusion: string }
  | { tipo: 'log-espejo'; texto: string; conclusion: string }
  | { tipo: 'trig-rueda'; texto: string; conclusion: string }
  | { tipo: 'conclusion-numeros'; texto: string; conclusion: string }
  | { tipo: 'angulos-transportador'; texto: string; conclusion: string }
  | { tipo: 'triangulos-esquinas'; texto: string; conclusion: string }
  | { tipo: 'pitagoras-verter'; texto: string; conclusion: string }
  | { tipo: 'semejanza-pellizco'; texto: string; conclusion: string }
  | { tipo: 'areas-cerca'; texto: string; conclusion: string }
  | { tipo: 'homotecia-centro'; texto: string; conclusion: string }
  | { tipo: 'volumen-cajas'; texto: string; conclusion: string }
  | { tipo: 'trigonometria-rampa'; texto: string; conclusion: string }
  | { tipo: 'isometrias-calco'; texto: string; conclusion: string }
  | { tipo: 'circunferencia-borde'; texto: string; conclusion: string }
  | { tipo: 'rectas-escalera'; texto: string; conclusion: string }
  | { tipo: 'conclusion-geo-terreno'; texto: string; conclusion: string }
  | { tipo: 'conclusion-alg-fila'; texto: string; conclusion: string }
  | { tipo: 'notacion'; texto: string; conclusion: string }
  | { tipo: 'simple-bolsas'; texto: string; conclusion: string }
  | { tipo: 'reglas-dado'; texto: string; conclusion: string }
  | { tipo: 'condicional-encuesta'; texto: string; conclusion: string }
  | { tipo: 'estadistica-notas'; texto: string; conclusion: string }
  | { tipo: 'tablas-horas'; texto: string; conclusion: string }
  | { tipo: 'posicion-viaje'; texto: string; conclusion: string }
  | { tipo: 'combinatoria-cargos'; texto: string; conclusion: string }
  | { tipo: 'dispersion-lanzamiento'; texto: string; conclusion: string }
  | { tipo: 'binomial-penales'; texto: string; conclusion: string }
  | { tipo: 'normal-galton'; texto: string; conclusion: string }
  | { tipo: 'conclusion-prob-cartelera'; texto: string; conclusion: string }
  | { tipo: 'probabilidad'; texto: string; conclusion: string }
  | IntroCiclos
  | IntroParabola
  | IntroTermometro
  | IntroFracciones
  | IntroPorcentaje;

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
  grafico:
    | 'operatoria'
    | 'parabola-vertice'
    | 'buses-mcm'
    | 'enteros-recta'
    | 'racionales-barras'
    | 'porcentajes-barra'
    | 'raices-enesimas'
    | 'sucesivos-cadena'
    | 'potencias-reglas'
    | 'irracionales-reales'
    | 'reales-conjuntos'
    | 'logaritmos-propiedades'
    | 'financiera-resumen'
    | 'algebra-reglas'
    | 'ecuaciones-reglas'
    | 'sistemas-rectas'
    | 'inecuaciones-recta'
    | 'funcion-lineal-reglas'
    | 'ecuaciones-cuadraticas-raices'
    | 'proporcionalidad-graficos'
    | 'naturales-resumen'
    | 'enteros-reglas'
    | 'racionales-reglas'
    | 'irracionales-reglas'
    | 'operatoria-piramide'
    | 'porcentajes-factores'
    | 'sucesivos-reglas'
    | 'potencias-propiedades'
    | 'raices-indice'
    | 'notacion-reglas'
    | 'probabilidad-reglas'
    | 'probabilidad-simple-reglas'
    | 'reglas-probabilidad'
    | 'probabilidad-condicional'
    | 'estadistica-descriptiva'
    | 'tablas-graficos'
    | 'medidas-posicion'
    | 'permutacion-combinatoria'
    | 'medidas-dispersion'
    | 'distribucion-binomial'
    | 'distribucion-normal'
    | 'reales-capas'
    | 'logaritmos-rueda'
    | 'cuadratica-partes'
    | 'exponencial-reglas'
    | 'potencia-formas'
    | 'log-reflejo'
    | 'trig-ola'
    | 'conclusion-numeros-constelacion'
    | 'angulos-reglas'
    | 'triangulos-reglas'
    | 'pitagoras-reglas'
    | 'semejanza-reglas'
    | 'areas-reglas'
    | 'homotecia-reglas'
    | 'volumen-reglas'
    | 'trigonometria-reglas'
    | 'isometrias-reglas'
    | 'circunferencia-reglas'
    | 'rectas-reglas'
    | 'conclusion-geo-plaza'
    | 'conclusion-alg-carro'
    | 'conclusion-prob-mapa'
    | 'notacion-resumen';
  /** Cierre cuando se completan todos los pasos. */
  cierre: string;
};

const BUSES_MCM: ActividadCompletarPaso = {
  id: 'l1-naturales',
  tipo: 'completar-paso',
  titulo: 'Repartir o repetir',
  intro: {
    tipo: 'naturales',
    texto: 'Corta la barra de 12 cuadritos en trozos iguales. ¿Con qué números no sobra nada?',
    conclusion:
      'Con 2, 3, 4 y 6 la barra se corta en trozos iguales sin que sobre: son divisores de 12. Con 5 y 7 sobra un pedazo. Los divisores sirven para repartir en partes iguales.',
  },
  contexto: 'Repartir en partes iguales → divisores y MCD. Algo que se repite → múltiplos y MCM.',
  pizarra: ['Divisor: reparte exacto, sin que sobre', 'Múltiplo: se repite (6, 12, 18…)', 'Primo: solo se divide por 1 y por sí mismo'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'naturales-criba',
      insignia: 'Paso 1 · Los primos',
      sinPizarra: true,
      pregunta: 'Toca un número primo y se apagan todos sus múltiplos. Sigue hasta que solo queden encendidos los primos.',
      etiquetaBoton: 'Apaga los compuestos',
      metodo: 'Parte por el primer primo (el 2): sus múltiplos no pueden ser primos porque se dividen por 2. Después sigue con el siguiente número que quede encendido.',
      explicacion:
        'Al apagar los múltiplos de 2, 3 y 5 quedan solo los primos hasta 30: 2, 3, 5, 7, 11, 13, 17, 19, 23 y 29. El 1 no es primo: tiene un solo divisor.',
    },
    {
      tipo: 'escena',
      escena: 'naturales-ranas',
      insignia: 'Paso 2 · Repetir: el MCM',
      sinPizarra: true,
      pregunta: 'La ficha A salta de 6 en 6 y la ficha B de 8 en 8. Hazlas saltar hasta que pisen el mismo número.',
      etiquetaBoton: 'Haz saltar las fichas',
      metodo: 'Haz saltar la ficha que vaya más atrás. Cada huella es un múltiplo: busca la primera huella que esté en las dos rectas.',
      explicacion: 'Múltiplos de 6: 6, 12, 18, 24. Múltiplos de 8: 8, 16, 24. El primero en común es 24 = MCM(6, 8).',
    },
    {
      tipo: 'escena',
      escena: 'naturales-paquetes',
      insignia: 'Paso 3 · Repartir: el MCD',
      sinPizarra: true,
      pregunta: 'Con 12 pasajes A y 18 pasajes B, arma la mayor cantidad de bolsas iguales sin que sobre ningún pasaje.',
      etiquetaBoton: 'Arma las bolsas',
      metodo: 'El número de bolsas tiene que dividir exacto a 12 y también a 18. De esos números, elige el mayor.',
      explicacion: 'Divisores de 12: 1, 2, 3, 4, 6, 12. Divisores de 18: 1, 2, 3, 6, 9, 18. El mayor en común es 6 = MCD(12, 18): cada bolsa lleva 2 A y 3 B.',
    },
    {
      tipo: 'escena',
      escena: 'naturales-cajones',
      insignia: 'Paso 4 · ¿Repartir o repetir?',
      sinPizarra: true,
      pregunta: 'Antes de calcular, decide: arrastra cada problema al cajón del MCD (repartir) o del MCM (repetir).',
      etiquetaBoton: 'Ordena los problemas',
      metodo: 'Pregúntate: ¿se reparte una cantidad en partes iguales, o algo se repite cada cierto tiempo hasta coincidir?',
      explicacion: 'Repartir frutas, cortar cintas y armar grupos → MCD. Alarmas, gimnasio y luces que se repiten → MCM.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 5 · Aplicar',
      visual: 'semaforos-9-12',
      pregunta: 'Dos semáforos cambian a verde juntos. Uno cambia cada 9 s y el otro cada 12 s. ¿En cuántos segundos vuelven a coincidir?',
      respuesta: 36,
      pistas: [
        { valor: 108, texto: '9 × 12 es un múltiplo común, pero no el primero. Escribe los múltiplos de cada uno y busca el primero que se repita.' },
        { valor: 3, texto: 'Ese es el MCD: sirve para repartir. Aquí algo se repite hasta coincidir.' },
        { valor: 72, texto: '72 es múltiplo de los dos, pero hay uno más chico. Revisa las listas de múltiplos desde el comienzo.' },
      ],
      metodo: 'Se repite cada cierto tiempo: busca el MCM. Anota los múltiplos de 9 y de 12 hasta encontrar el primero en común.',
      explicacion: 'Múltiplos de 9: 9, 18, 27, 36. Múltiplos de 12: 12, 24, 36. Coinciden a los 36 s = MCM(9, 12).',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · sin apoyo',
      sinPizarra: true,
      pregunta:
        'En un curso hay 24 hombres y 30 mujeres. Se quiere formar la mayor cantidad de grupos posible, todos con la misma cantidad de hombres y de mujeres. ¿Cuántos grupos se forman?',
      respuesta: 6,
      pistas: [
        { valor: 120, texto: 'Ese es el MCM. Aquí no se repite nada: se reparten personas en grupos iguales.' },
        { valor: 54, texto: 'Sumaste los estudiantes. El número de grupos tiene que dividir exacto a 24 y a 30.' },
        { valor: 3, texto: 'Con 3 grupos no sobra nadie, pero se pueden formar más. Busca el mayor divisor común.' },
        { valor: 2, texto: 'Con 2 grupos no sobra nadie, pero se pueden formar más. Busca el mayor divisor común.' },
      ],
      metodo: 'Primero decide si es repartir o repetir. Después busca el mayor número que divida exacto a los dos.',
      explicacion: 'Es un reparto: MCD(24, 30) = 6 grupos, cada uno con 4 hombres y 5 mujeres.',
    },
  ],
  grafico: 'naturales-resumen',
  cierre:
    'Antes de calcular, pregúntate si se reparte o se repite. Repartir en partes iguales → MCD (nunca mayor que los números). Algo que se repite hasta coincidir → MCM (nunca menor que los números).',
};

const ENTEROS: ActividadCompletarPaso = {
  id: 'l2-enteros',
  tipo: 'completar-paso',
  titulo: 'Números Enteros',
  intro: {
    tipo: 'enteros',
    texto: 'Estás en el piso 2 de un edificio. Arrastra el ascensor y baja 5 pisos.',
    conclusion:
      'Bajaste 5 pisos desde el 2: pasaste por la calle (0) y llegaste al subterráneo −3. Por eso 2 − 5 = −3. El signo menos indica que estás bajo el punto de referencia.',
  },
  contexto: 'El signo dice el sentido: subir o bajar, tener o deber, sobre o bajo cero.',
  pizarra: ['En la recta, más a la derecha es mayor', 'Restar un negativo es sumar', 'Signos iguales → +; distintos → −'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'enteros-ordenar',
      insignia: 'Paso 1 · Ordenar',
      sinPizarra: true,
      pregunta: 'Toca los números de menor a mayor: 3, −1, −8, 0 y −5.',
      etiquetaBoton: 'Ordena los números',
      metodo: 'Imagina la recta: el menor es el que está más a la izquierda. En los negativos, el que está más lejos del 0 es el menor.',
      explicacion: '−8 < −5 < −1 < 0 < 3. Aunque 8 sea más grande que 1, −8 es menor que −1 porque está más a la izquierda.',
    },
    {
      tipo: 'escena',
      escena: 'enteros-billetera',
      insignia: 'Paso 2 · Restar un negativo',
      sinPizarra: true,
      pregunta: 'La billetera tiene saldo 4: 7 monedas (+1) y 3 deudas (−1). Calcula 4 − (−3) quitando 3 deudas.',
      etiquetaBoton: 'Resuélvelo en la billetera',
      metodo: 'Restar −3 significa quitar 3 deudas. Bota las fichas −1 y mira qué pasa con el saldo.',
      explicacion: 'Al quitar 3 deudas el saldo sube de 4 a 7. Por eso 4 − (−3) = 4 + 3 = 7: restar un negativo es sumar.',
    },
    {
      tipo: 'escena',
      escena: 'enteros-flecha',
      insignia: 'Paso 3 · Multiplicar signos',
      sinPizarra: true,
      pregunta: 'La flecha mide −2. Arma (−2) · (−3): repítela 3 veces y dale vuelta, en el orden que quieras.',
      etiquetaBoton: 'Resuélvelo con la flecha',
      metodo: 'Multiplicar por −3 es lo mismo que multiplicar por 3 y después por −1. Cada × (−1) da vuelta la flecha al otro lado del 0.',
      explicacion: '(−2) · 3 = −6 y al dar vuelta queda 6. Dos signos menos son dos vueltas: (−2) · (−3) = 6. Signos iguales dan positivo.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Ascensor',
      visual: 'ascensor-enteros',
      pregunta: 'Un ascensor parte en el piso −3, sube 7 pisos y luego baja 6. ¿En qué piso queda?',
      respuesta: -2,
      pistas: [
        { valor: 2, texto: 'Revisa el último movimiento: desde el piso 4 bajas 6 y pasas por la calle (0) hacia los subterráneos.' },
        { valor: -16, texto: 'Subir 7 es sumar, no restar. Solo el último movimiento baja.' },
        { valor: 10, texto: 'El ascensor parte bajo la calle: el −3 lleva signo menos.' },
      ],
      metodo: 'Hazlo en dos movimientos: primero desde −3 sube 7, y desde donde quedes baja 6.',
      explicacion: '−3 + 7 = 4, y luego 4 − 6 = −2 (2.º subterráneo).',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 5 · Distancia',
      teclaMenos: true,
      pregunta: 'En la mañana había 5 °C y en la noche −3 °C. ¿Cuántos grados bajó la temperatura?',
      respuesta: 8,
      pistas: [
        { valor: 2, texto: 'Calculaste 5 − 3, pero entre 5 y −3 está el 0: hay 5 grados hasta llegar a 0 y 3 más bajo cero.' },
        { valor: -8, texto: 'La pregunta es cuántos grados bajó: es una distancia y se responde sin signo.' },
        { valor: -2, texto: 'Revisa: desde 5 hasta 0 hay 5 grados, y desde 0 hasta −3 hay 3 más.' },
      ],
      metodo: 'Cuenta en dos tramos: desde 5 hasta 0, y desde 0 hasta −3. Después suma los dos tramos.',
      explicacion: 'De 5 a 0 bajan 5 grados y de 0 a −3 bajan 3: en total 8 grados. También 5 − (−3) = 5 + 3 = 8.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · sin apoyo',
      sinPizarra: true,
      teclaMenos: true,
      pregunta: 'Calcula (−3) · 4 − (−5).',
      respuesta: -7,
      pistas: [
        { valor: -17, texto: 'Restar −5 es sumar 5: −12 − (−5) = −12 + 5.' },
        { valor: 7, texto: 'Revisa el signo: −12 + 5 queda bajo cero, porque −12 está más lejos del 0 que 5.' },
        { valor: 17, texto: '(−3) · 4 es negativo: signos distintos dan negativo.' },
      ],
      metodo: 'Primero la multiplicación con su signo. Después cambia «− (−5)» por «+ 5» y suma.',
      explicacion: '(−3) · 4 = −12. Luego −12 − (−5) = −12 + 5 = −7.',
    },
  ],
  grafico: 'enteros-reglas',
  cierre:
    'El signo indica sentido. Sumar sube y restar baja en la recta; restar un negativo es sumar; y al multiplicar, signos iguales dan positivo y distintos dan negativo.',
};

const VERTICE: ActividadCompletarPaso = {
  id: 'l15-cuadratica',
  tipo: 'completar-paso',
  titulo: 'Función Cuadrática',
  intro: {
    tipo: 'cuadratica-pelota',
    texto: 'Sácale fotos a la pelota tocando los segundos. ¿Cuándo está más alta? ¿Qué pasa con las alturas a cada lado?',
    conclusion:
      'La altura sigue h(t) = −t² + 6t, una función cuadrática, y su gráfico es una parábola. Sube, llega a una cumbre (el vértice: t = 3 s y 9 m) y baja repitiendo las mismas alturas en espejo. La recta vertical t = 3 es el eje de simetría.',
  },
  contexto: 'En f(x) = ax² + bx + c: a dice hacia dónde abre, el vértice está en x = −b/2a y c es el corte con el eje y.',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'cuadratica-tazon', sinPizarra: true,
      insignia: 'Paso 1 · ¿Tazón o montaña?',
      pregunta: 'Mira solo la fórmula y predice: ¿la parábola retiene el agua (∪) o la derrama (∩)?',
      etiquetaBoton: 'Predice cada fórmula',
      metodo: 'Busca el término con x², esté donde esté. Su número es a: si es positivo la parábola abre hacia arriba (tazón); si es negativo, hacia abajo (montaña). b y c no deciden esto.',
      explicacion: '2x² − 3 y x² − 6x + 5 tienen a > 0: tazón, con mínimo. 4 − x² y −3x² + 2x + 1 tienen a < 0: montaña, con máximo.',
    },
    {
      tipo: 'escena', escena: 'cuadratica-cazador', sinPizarra: true,
      insignia: 'Paso 2 · El vértice',
      pregunta: 'Arma xᵥ = −b/2a con las piezas de la función y calcula el vértice.',
      etiquetaBoton: 'Arma la fórmula del vértice',
      metodo: 'Arriba va b (el número de la x) y abajo 2 · a (a es el número de x²). El − de adelante cambia el signo de b: si b es negativo, queda positivo. Después reemplaza xᵥ en f(x) para la altura.',
      explicacion: 'x² − 6x + 5: xᵥ = −(−6)/2 = 3 y f(3) = −4. −2x² + 8x − 3: xᵥ = −8/(−4) = 2 y f(2) = 5.',
    },
    {
      tipo: 'escena', escena: 'cuadratica-niebla', sinPizarra: true,
      insignia: 'Paso 3 · Cortes en espejo',
      pregunta: 'Encuentra el corte escondido en la niebla y después el corte con el eje y.',
      etiquetaBoton: 'Arrastra el alfiler',
      metodo: 'Los dos cortes con el eje x están a la misma distancia del eje de simetría, uno a cada lado. El corte con el eje y se obtiene con x = 0, y siempre es (0, c).',
      explicacion: 'El eje es x = 3 y un corte está en x = 1 (a 2 del eje): el otro está en x = 5. Con x = 0 queda f(0) = 5 = c: el corte con el eje y es (0, 5).',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Vértice',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. ¿Cuál es el valor mínimo de f(x) = x² + 6x + 5?',
      subpasos: [
        {
          instruccion: 'Calcula xᵥ = −b/2a, con a = 1 y b = 6.',
          opciones: [
            { texto: 'xᵥ = 6/2 = 3', pista: 'El − de adelante cambia el signo de b: −(6) = −6. Aquí b es positivo, así que xᵥ queda negativo.' },
            { texto: 'xᵥ = −6/2 = −3', correcta: true },
            { texto: 'xᵥ = −5/2', pista: 'El 5 es c y no entra en el vértice. Arriba va b, el número de la x.' },
          ],
          resumenOk: 'xᵥ = −3',
        },
        {
          instruccion: 'Reemplaza: f(−3) = (−3)² + 6 · (−3) + 5. ¿Cuánto da?',
          opciones: [
            { texto: '−9 − 18 + 5 = −22', pista: '(−3)² = (−3) · (−3) = 9: un negativo al cuadrado da positivo.' },
            { texto: '9 + 18 + 5 = 32', pista: '6 · (−3) = −18: ese término se resta.' },
            { texto: '9 − 18 + 5 = −4', correcta: true },
          ],
          resumenOk: 'f(−3) = −4',
        },
        {
          instruccion: '¿Es un mínimo o un máximo?',
          opciones: [
            { texto: 'Mínimo, porque a = 1 es positivo', correcta: true },
            { texto: 'Máximo, porque es donde la curva da la vuelta', pista: 'Todo vértice es donde la curva da la vuelta. Lo que decide si es mínimo o máximo es el signo de a.' },
            { texto: 'Mínimo, porque c = 5 es positivo', pista: 'c solo dice dónde corta el eje y. Lo que decide es a.' },
          ],
          resumenOk: 'V = (−3, −4): el mínimo es −4',
        },
      ],
      metodo: 'Calcula xᵥ = −b/2a cuidando el signo, reemplaza en f(x) para la altura y mira el signo de a.',
      explicacion: 'xᵥ = −6/2 = −3 y f(−3) = 9 − 18 + 5 = −4. Como a > 0, el valor mínimo es −4. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Valor mínimo',
      pregunta: '¿Cuál es el valor mínimo de f(x) = 2x² − 8x + 1?',
      respuesta: -7,
      pistas: [
        { valor: 2, texto: 'Eso es la x del vértice. El valor mínimo es la altura: f(2).' },
        { valor: 1, texto: 'Ese es c, el corte con el eje y. El mínimo está en el vértice.' },
        { valor: 25, texto: 'Revisa el signo: −8 · 2 = −16, se resta. f(2) = 8 − 16 + 1.' },
        { valor: -11, texto: 'Te faltó el 2 de 2x²: 2 · 2² = 2 · 4 = 8, no 4.' },
      ],
      metodo: 'Calcula xᵥ = −b/2a con a = 2 y b = −8, y reemplázalo en f(x).',
      metodoExtra: 'xᵥ = −(−8)/(2 · 2) = 8/4. Con ese valor calcula 2 · x² − 8 · x + 1.',
      explicacion: 'xᵥ = 8/4 = 2. f(2) = 2 · 4 − 16 + 1 = 8 − 16 + 1 = −7. Como a > 0, ese es el mínimo.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Cortes con el eje x',
      sinPizarra: true,
      pregunta: 'Otro juntos. ¿Dónde corta el eje x la parábola f(x) = x² − 2x − 8?',
      subpasos: [
        {
          instruccion: 'Primero, ¿cuántos cortes tiene? Calcula Δ = b² − 4ac con a = 1, b = −2 y c = −8.',
          opciones: [
            { texto: 'Δ = 4 − 32 = −28: ninguno', pista: '−4 · 1 · (−8) = +32: menos por menos da más. Se suma.' },
            { texto: 'Δ = 4 + 32 = 36: dos cortes', correcta: true },
            { texto: 'Δ = −4 + 32 = 28: dos cortes', pista: '(−2)² = (−2) · (−2) = 4, positivo.' },
          ],
          resumenOk: 'Δ = 36 > 0: dos cortes',
        },
        {
          instruccion: 'Factoriza: busca dos números que multiplicados den −8 y sumados den −2.',
          opciones: [
            { texto: '4 y −2', pista: '4 + (−2) = +2. Necesitas que sumen −2.' },
            { texto: '−8 y 1', pista: '−8 + 1 = −7, no −2.' },
            { texto: '−4 y 2', correcta: true },
          ],
          resumenOk: '(x − 4)(x + 2) = 0',
        },
        {
          instruccion: '¿En qué valores de x se anula?',
          opciones: [
            { texto: 'x = 4 y x = −2', correcta: true },
            { texto: 'x = −4 y x = 2', pista: '(x − 4) vale cero cuando x = 4: el número del paréntesis aparece con el signo contrario.' },
            { texto: 'x = 4 y x = 2', pista: '(x + 2) vale cero cuando x = −2, no cuando x = 2.' },
          ],
          resumenOk: 'Cortes en (−2, 0) y (4, 0)',
        },
        {
          instruccion: 'Comprueba con la simetría: el punto medio de −2 y 4 es 1. ¿Calza con el eje xᵥ = −b/2a?',
          opciones: [
            { texto: 'No: xᵥ = −2/2 = −1', pista: 'El − de adelante cambia el signo de b: −(−2) = +2.' },
            { texto: 'Sí: xᵥ = −(−2)/2 = 1', correcta: true },
            { texto: 'No: xᵥ = 8/2 = 4', pista: 'El 8 es c y no entra en el vértice.' },
          ],
          resumenOk: 'Eje x = 1, justo al medio de los cortes ✓',
        },
      ],
      metodo: 'Calcula Δ para saber cuántos cortes hay. Después resuelve f(x) = 0 factorizando y comprueba que el eje queda al medio.',
      explicacion: 'Δ = 36, (x − 4)(x + 2) = 0, cortes en x = −2 y x = 4, y el eje x = 1 queda justo al medio. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Cortes con el eje x',
      pregunta: 'La parábola f(x) = x² − 6x + 8 corta el eje x en dos puntos. ¿Cuál es la x del corte mayor?',
      respuesta: 4, teclaMenos: true,
      pistas: [
        { valor: 2, texto: 'Ese es el corte menor. Busca el otro.' },
        { valor: 8, texto: '8 es c: el corte con el eje y. Los cortes con el eje x salen de f(x) = 0.' },
        { valor: 3, texto: '3 es el eje de simetría: los cortes están a la misma distancia, uno a cada lado.' },
        { valor: -2, texto: 'Revisa los signos: (x − 2)(x − 4) se anula en x = 2 y x = 4, positivos.' },
        { valor: -4, texto: 'Revisa los signos: (x − 2)(x − 4) se anula en x = 2 y x = 4, positivos.' },
      ],
      metodo: 'Resuelve x² − 6x + 8 = 0: busca dos números que multiplicados den 8 y sumados den −6.',
      metodoExtra: 'Los números son −2 y −4: la ecuación queda (x − 2)(x − 4) = 0. ¿Qué valores de x la anulan?',
      explicacion: '(x − 2)(x − 4) = 0 → x = 2 o x = 4. El mayor es 4. Comprueba: 16 − 24 + 8 = 0 ✓, y el eje x = 3 queda al medio.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES',
      pregunta: 'Con 40 m de malla se cerca un corral rectangular. Si un lado mide x metros, el área es A(x) = x(20 − x). ¿Cuál es el área máxima, en m²?',
      respuesta: 100,
      pistas: [
        { valor: 10, texto: 'Ese es el lado x que da el área máxima. Falta calcular el área: A(10).' },
        { valor: 400, texto: 'Calculaste 20². Busca primero el vértice: A(x) = −x² + 20x, así que x = −20/(2 · (−1)).' },
        { valor: 200, texto: 'Multiplicaste 10 · 20. El otro lado es 20 − 10, no 20.' },
        { valor: 20, texto: '20 m es la suma de dos lados (la mitad de la malla). La pregunta es el área.' },
      ],
      metodo: 'Expande: A(x) = 20x − x², con a = −1 (abre hacia abajo): el máximo está en el vértice.',
      metodoExtra: 'xᵥ = −20/(2 · (−1)). Reemplaza ese valor en x(20 − x).',
      explicacion: 'A(x) = −x² + 20x → xᵥ = −20/(−2) = 10 → A(10) = 10 · 10 = 100 m². El corral óptimo es un cuadrado de 10 × 10.',
    },
  ],
  grafico: 'cuadratica-partes',
  cierre:
    'a dice hacia dónde abre: positivo es tazón (mínimo) y negativo, montaña (máximo). El vértice está en xᵥ = −b/2a (cuidado con el signo de b) y su altura es f(xᵥ). Los cortes con el eje x son espejo respecto del eje, y c es el corte con el eje y.',
};

const FUNCION_EXPONENCIAL: ActividadCompletarPaso = {
  id: 'l16-funcion-exponencial',
  tipo: 'completar-paso',
  titulo: 'Función Exponencial',
  intro: {
    tipo: 'exponencial-frascos',
    texto: 'Haz pasar las horas: en el frasco A cada bacteria se divide en dos y al frasco B entran 2 por hora. ¿Cuál tiene más a las 6 horas?',
    conclusion:
      'El frasco B suma 2 cada hora: 1 + 2x, una función lineal. El frasco A multiplica por 2: 1 · 2ˣ, una función exponencial. Al principio van parejos, pero desde la hora 3 el que multiplica se dispara: a la hora 10 serían 1.024 contra 21.',
  },
  contexto: 'En f(x) = a · bˣ, a es el valor inicial y b es por cuánto se multiplica en cada paso.',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'exponencial-cadena', sinPizarra: true,
      insignia: 'Paso 1 · ¿Suma o multiplica?',
      pregunta: 'Prueba una regla sobre cada cadena: tiene que llevar de cada eslabón al siguiente, en todos.',
      etiquetaBoton: 'Encuentra la regla de cada cadena',
      metodo: 'Compara dos eslabones seguidos de dos formas: restando (¿se suma siempre lo mismo?) y dividiendo (¿se multiplica siempre por lo mismo?). La regla tiene que servir en todos los saltos, no solo en el primero.',
      explicacion: '5, 15, 45, 135: × 3 (exponencial, crece). 3, 7, 11, 15: + 4 (lineal). 80, 40, 20, 10: × ½ (exponencial, decrece).',
    },
    {
      tipo: 'escena', escena: 'exponencial-calco', sinPizarra: true,
      insignia: 'Paso 2 · Calca la curva',
      pregunta: 'Elige a y b para que tu curva calce con la curva gris.',
      etiquetaBoton: 'Calca la curva',
      metodo: 'a es el valor en x = 0: donde la curva corta el eje y (porque b⁰ = 1). b es por cuánto se multiplica en cada paso: divide un valor por el anterior.',
      explicacion: 'Curva 1: a = 3 y b = 6 ÷ 3 = 2. Curva 2: a = 16 y b = 8 ÷ 16 = ½. Ninguna toca el eje x: y = 0 es una asíntota.',
    },
    {
      tipo: 'escena', escena: 'exponencial-duplicador', sinPizarra: true,
      insignia: 'Paso 3 · Iguala las bases',
      pregunta: 'Disfraza cada número como potencia de 2 y resuelve la ecuación.',
      etiquetaBoton: 'Usa el duplicador',
      metodo: 'Escribe los dos lados con la misma base: cuenta cuántas veces duplicas 1 hasta llegar al número. Con la misma base, los exponentes tienen que ser iguales. En (2²)ˣ los exponentes se multiplican.',
      explicacion: '2ˣ = 8 = 2³ → x = 3. 4ˣ = 32 → (2²)ˣ = 2⁵ → 2x = 5 → x = 5/2.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Evaluar',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Al inicio hay 5 bacterias y se triplican cada hora: f(x) = 5 · 3ˣ. ¿Cuántas hay a las 4 horas?',
      subpasos: [
        {
          instruccion: 'En f(4) = 5 · 3⁴, ¿qué se calcula primero?',
          opciones: [
            { texto: '5 · 3 = 15 y después 15⁴', pista: 'El exponente afecta solo al 3, no al 5. La potencia va antes que la multiplicación.' },
            { texto: '3⁴ y después se multiplica por 5', correcta: true },
            { texto: '3 · 4 = 12 y después por 5', pista: '3⁴ es 3 multiplicado por sí mismo 4 veces, no 3 · 4.' },
          ],
          resumenOk: 'Primero 3⁴',
        },
        {
          instruccion: '¿Cuánto es 3⁴?',
          opciones: [
            { texto: '12', pista: 'Eso es 3 · 4. 3⁴ = 3 · 3 · 3 · 3.' },
            { texto: '64', pista: 'Eso es 4³: diste vuelta la base y el exponente.' },
            { texto: '81', correcta: true },
          ],
          resumenOk: '3⁴ = 3 · 3 · 3 · 3 = 9 · 9 = 81',
        },
        {
          instruccion: 'Ahora multiplica por el valor inicial.',
          opciones: [
            { texto: '5 · 81 = 405', correcta: true },
            { texto: '81 + 5 = 86', pista: 'a multiplica: f(x) = 5 · 3ˣ. No se suma.' },
            { texto: '15⁴ = 50.625', pista: 'Eso es (5 · 3)⁴: el 5 no va dentro de la potencia.' },
          ],
          resumenOk: 'f(4) = 405 bacterias',
        },
        {
          instruccion: 'Comprueba el inicio: con x = 0, ¿cuántas hay?',
          opciones: [
            { texto: '0', pista: '3⁰ = 1, no 0. Cualquier base (distinta de 0) elevada a 0 da 1.' },
            { texto: '5', correcta: true },
            { texto: '15', pista: '15 = 5 · 3¹ es lo que hay a la 1 hora.' },
          ],
          resumenOk: 'f(0) = 5 · 3⁰ = 5 · 1 = 5 = a',
        },
      ],
      metodo: 'Reemplaza x, calcula primero la potencia y después multiplica por a.',
      explicacion: 'f(4) = 5 · 3⁴ = 5 · 81 = 405 bacterias. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Evaluar',
      pregunta: 'Una colonia parte con 3 bacterias y se duplica cada hora: f(x) = 3 · 2ˣ. ¿Cuántas hay a las 5 horas?',
      respuesta: 96,
      pistas: [
        { valor: 30, texto: 'Calculaste 3 · 2 · 5. 2⁵ es 2 multiplicado por sí mismo 5 veces.' },
        { valor: 7776, texto: 'Eso es 6⁵ = (3 · 2)⁵. El 3 no va dentro de la potencia: primero 2⁵ y después por 3.' },
        { valor: 48, texto: 'Eso es 3 · 2⁴, a las 4 horas. Te falta una duplicación.' },
        { valor: 13, texto: 'Sumaste 3 + 2 · 5, como si fuera lineal. Aquí se duplica: se multiplica.' },
        { valor: 35, texto: 'Sumaste 3 + 2⁵. a multiplica: 3 · 2⁵.' },
      ],
      metodo: 'Calcula primero 2⁵ y después multiplica por 3.',
      metodoExtra: '2⁵ = 2 · 2 · 2 · 2 · 2. Con ese resultado, multiplica por las 3 bacterias iniciales.',
      explicacion: 'f(5) = 3 · 2⁵ = 3 · 32 = 96 bacterias.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Decrecimiento',
      pregunta: 'Una persona toma 200 mg de un medicamento y cada hora su cuerpo elimina la mitad de lo que queda: f(x) = 200 · (½)ˣ. ¿Cuántos mg quedan a las 3 horas?',
      respuesta: 25,
      pistas: [
        { valor: 50, texto: 'Eso queda a las 2 horas. Falta una hora más: otra mitad.' },
        { valor: 100, texto: 'Eso queda a la 1 hora. Son 3 horas: tres mitades seguidas.' },
        { valor: 1600, texto: 'Multiplicaste por 2 cada hora. Se elimina la mitad: se divide por 2.' },
        { valor: 194, texto: 'Restaste 2 por hora. Cada hora queda la mitad: se multiplica por ½.' },
      ],
      metodo: 'Con b = ½, cada hora se divide por 2. Aplícalo 3 veces a 200.',
      metodoExtra: '(½)³ = 1/8. Entonces f(3) = 200 · 1/8 = 200 ÷ 8.',
      explicacion: '200 → 100 → 50 → 25 mg. Con la fórmula: 200 · (½)³ = 200 ÷ 8 = 25 mg.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES',
      pregunta: 'Una población de bacterias se triplica cada hora. A las 2 horas hay 360 bacterias. ¿Cuántas había al inicio?',
      respuesta: 40,
      pistas: [
        { valor: 120, texto: 'Esas son las de la 1 hora: retrocediste una sola vez. Son 2 horas: divide dos veces por 3.' },
        { valor: 180, texto: 'Dividiste por 2. Cada hora se triplica: para volver atrás se divide por 3, dos veces.' },
        { valor: 60, texto: 'Dividiste por 3 · 2 = 6. Con 2 horas se divide por 3² = 9.' },
        { valor: 3240, texto: 'Multiplicaste por 9. Vas hacia atrás en el tiempo: se divide.' },
      ],
      metodo: 'Escribe a · 3² = 360 y despeja a.',
      metodoExtra: '3² = 9, así que 9 · a = 360. ¿Qué número por 9 da 360?',
      explicacion: 'a · 3² = 360 → 9a = 360 → a = 40. Comprueba: 40 → 120 → 360 ✓.',
    },
  ],
  grafico: 'exponencial-reglas',
  cierre: 'f(x) = a · bˣ: a es el valor inicial (0, a) y b es por cuánto se multiplica en cada paso. Si b > 1 crece, si 0 < b < 1 decrece, y la curva nunca toca el eje x. Para evaluar, primero eleva y después multiplica.',
};

const FUNCION_POTENCIA: ActividadCompletarPaso = {
  id: 'l17-funcion-potencia',
  tipo: 'completar-paso',
  titulo: 'Función Potencia',
  intro: {
    tipo: 'potencia-jardin',
    texto: 'Toca cada valor de x del surco: brota una planta de altura f(x), y si el valor es negativo crece una raíz hacia abajo. Completa los tres jardines: x², x³ y x⁻¹.',
    conclusion:
      'Con exponente par (x²) los negativos dan lo mismo que los positivos: forma de U. Con exponente impar (x³) el signo se conserva: forma de S. Con exponente negativo (x⁻¹ = 1/x) hay dos ramas separadas y x = 0 queda fuera, porque no se puede dividir por 0.',
  },
  contexto: 'En f(x) = a · xⁿ la x está en la base y el exponente n es fijo: n decide la forma de la curva y a, su orientación y abertura.',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'potencia-menos', sinPizarra: true,
      insignia: 'Paso 1 · Los menos se anulan',
      pregunta: 'Despliega cada potencia en factores y junta los signos − de a dos.',
      etiquetaBoton: 'Anula los menos',
      metodo: 'Con base negativa, cada factor trae un −. Dos − se anulan: (−) · (−) = (+). Si el exponente es par, se anulan todos; si es impar, queda uno suelto. Ojo: en −3² el − está fuera del paréntesis y no se eleva.',
      explicacion: '(−2)⁴ = 16 (par: positivo). (−2)³ = −8 (impar: negativo). (−3)² = 9, pero −3² = −9.',
    },
    {
      tipo: 'escena', escena: 'potencia-mitad', sinPizarra: true,
      insignia: 'Paso 2 · La mitad escondida',
      pregunta: 'Solo ves la mitad derecha de cada curva. Complétala con un espejo o con media vuelta.',
      etiquetaBoton: 'Completa las curvas',
      metodo: 'Calcula f(−1) y compáralo con f(1). Si dan lo mismo (n par), la mitad izquierda es un reflejo en el eje y. Si dan lo mismo pero con signo contrario (n impar), es media vuelta en el origen.',
      explicacion: 'x⁴ y x⁻²: n par, espejo (simétrica respecto al eje y). x³ y x⁻¹: n impar, media vuelta (simétrica respecto al origen).',
    },
    {
      tipo: 'escena', escena: 'potencia-manija', sinPizarra: true,
      insignia: 'Paso 3 · La manija en x = 1',
      pregunta: 'Mueve la manija en x = 1 hasta que tu curva calce con la silueta gris.',
      etiquetaBoton: 'Calza las siluetas',
      metodo: 'Como 1ⁿ = 1, en x = 1 la función vale a: f(1) = a. Lee en qué altura cruza la silueta la línea x = 1. Si la curva está dada vuelta, a es negativo.',
      explicacion: 'Silueta 1: a = 3 (3x²). Silueta 2: a = −½ (−½x³). Silueta 3: a = 2 (2/x).',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Evaluar',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Si f(x) = −2x³, ¿cuánto vale f(−2)?',
      subpasos: [
        {
          instruccion: 'En f(−2) = −2 · (−2)³, ¿qué se calcula primero?',
          opciones: [
            { texto: '−2 · (−2) = 4 y después 4³', pista: 'a no va dentro de la potencia: el exponente afecta solo a la x. Primero (−2)³.' },
            { texto: '(−2)³ y después se multiplica por −2', correcta: true },
            { texto: '−2 · 3 = −6 y después por −2', pista: 'El 3 es un exponente, no un factor: (−2)³ = (−2) · (−2) · (−2).' },
          ],
          resumenOk: 'Primero la potencia (−2)³',
        },
        {
          instruccion: '¿Cuánto es (−2)³?',
          opciones: [
            { texto: '8', pista: 'Son tres factores negativos: dos − se anulan y queda uno suelto.' },
            { texto: '−6', pista: 'Eso es (−2) · 3. La potencia es (−2) · (−2) · (−2).' },
            { texto: '−8', correcta: true },
          ],
          resumenOk: '(−2)³ = (−2) · (−2) · (−2) = −8',
        },
        {
          instruccion: 'Ahora multiplica por a = −2.',
          opciones: [
            { texto: '−2 · (−8) = 16', correcta: true },
            { texto: '−2 · (−8) = −16', pista: 'Menos por menos da más.' },
            { texto: '(−2 · −2)³ = 64', pista: 'a no va dentro de la potencia: se multiplica después.' },
          ],
          resumenOk: 'f(−2) = −2 · (−8) = 16',
        },
        {
          instruccion: 'Comprueba con la forma: a es negativo y n = 3 es impar, así que la S está dada vuelta. ¿Tiene sentido que f(−2) sea positivo?',
          opciones: [
            { texto: 'Sí: dada vuelta, la S queda arriba a la izquierda', correcta: true },
            { texto: 'No: con x negativo siempre da negativo', pista: 'Eso pasa con x³ y a > 0. Aquí a = −2 da vuelta la curva.' },
          ],
          resumenOk: 'La S invertida sube a la izquierda: f(−2) = 16 > 0',
        },
      ],
      metodo: 'Reemplaza x, calcula primero la potencia (cuidando el signo) y después multiplica por a.',
      explicacion: 'f(−2) = −2 · (−2)³ = −2 · (−8) = 16. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Evaluar', teclaMenos: true,
      pregunta: 'Si f(x) = 3x⁴, ¿cuánto vale f(−2)?',
      respuesta: 48,
      pistas: [
        { valor: -48, texto: 'El exponente 4 es par: los cuatro − se anulan y (−2)⁴ es positivo.' },
        { valor: 1296, texto: 'Eso es (3 · (−2))⁴ = (−6)⁴. El 3 no va dentro de la potencia: primero (−2)⁴ y después por 3.' },
        { valor: 16, texto: '(−2)⁴ = 16 está bien, pero falta multiplicar por a = 3.' },
        { valor: -24, texto: 'Usaste exponente 3: 3 · (−2)³. El exponente es 4.' },
        { valor: 24, texto: 'Calculaste 3 · 2 · 4. (−2)⁴ es (−2) multiplicado por sí mismo 4 veces.' },
      ],
      metodo: 'Calcula primero (−2)⁴ y después multiplica por 3.',
      metodoExtra: '(−2)⁴ = (−2) · (−2) · (−2) · (−2): cuatro − se anulan de a dos. Con ese resultado, multiplica por 3.',
      explicacion: 'f(−2) = 3 · (−2)⁴ = 3 · 16 = 48.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Agrandar',
      sinPizarra: true,
      pregunta: 'Un cuadrado de lado x tiene área A(x) = x². Si el lado se triplica, ¿por cuánto se multiplica el área?',
      subpasos: [
        {
          instruccion: 'El lado pasa de x a 3x. ¿Cuál es la nueva área?',
          opciones: [
            { texto: '3x²', pista: 'Se eleva todo el lado nuevo, también el 3: (3x)².' },
            { texto: '(3x)²', correcta: true },
            { texto: 'x² + 3', pista: 'Triplicar es multiplicar el lado por 3, no sumarle 3 al área.' },
          ],
          resumenOk: 'Nueva área: (3x)²',
        },
        {
          instruccion: '¿Cuánto es (3x)²?',
          opciones: [
            { texto: '6x²', pista: '3² = 3 · 3, no 3 · 2.' },
            { texto: '3x²', pista: 'El 3 también se eleva al cuadrado: (3x)² = 3² · x².' },
            { texto: '9x²', correcta: true },
          ],
          resumenOk: '(3x)² = 3² · x² = 9x²',
        },
        {
          instruccion: 'Compara con el área original x². ¿Cuántas veces más grande es?',
          opciones: [
            { texto: '3 veces', pista: 'El lado creció 3 veces, pero el área crece 3² veces.' },
            { texto: '9 veces', correcta: true },
            { texto: '6 veces', pista: '9x² ÷ x² = 9.' },
          ],
          resumenOk: 'Lado × 3 → área × 3² = 9',
        },
        {
          instruccion: 'Comprueba con cuadraditos: en un cuadrado de lado 3, ¿cuántos cuadraditos de 1 × 1 caben?',
          opciones: [
            { texto: '3', pista: 'Son 3 filas de 3 cuadraditos cada una.' },
            { texto: '9', correcta: true },
            { texto: '6', pista: 'Son 3 filas de 3: 3 · 3.' },
          ],
          resumenOk: '3 filas de 3 = 9 cuadraditos ✓',
        },
      ],
      metodo: 'Reemplaza el lado por k veces el lado y eleva todo: (kx)ⁿ = kⁿ · xⁿ.',
      explicacion: 'Lado × 3 → área × 3² = 9. En general: lado × k → área × k² y volumen × k³. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES',
      pregunta: 'Un cubo tiene un volumen de 8 cm³. Se fabrica otro cubo con el lado 3 veces mayor. ¿Cuál es el volumen del nuevo cubo, en cm³?',
      respuesta: 216,
      pistas: [
        { valor: 24, texto: 'Multiplicaste el volumen por 3. El lado crece 3 veces, pero el volumen V = x³ crece 3³ veces.' },
        { valor: 72, texto: 'Multiplicaste por 3² = 9, como si fuera un área. El volumen es x³: se multiplica por 3³.' },
        { valor: 27, texto: '27 = 3³ es por cuánto se multiplica el volumen. Falta multiplicarlo por los 8 cm³ originales.' },
        { valor: 512, texto: 'Eso es 8³. Lo que se eleva al cubo es el factor del lado (3), no el volumen.' },
        { valor: 11, texto: 'Sumaste 8 + 3. Agrandar el lado multiplica el volumen.' },
      ],
      metodo: 'Si el lado se multiplica por 3, el volumen (x³) se multiplica por 3³.',
      metodoExtra: '3³ = 27. Multiplica los 8 cm³ por 27. Otra forma: el lado original mide 2 cm (2³ = 8) y el nuevo mide 6 cm.',
      explicacion: 'Volumen × 3³ = 27: 8 · 27 = 216 cm³. Comprueba: lado 2 → lado 6, y 6³ = 216 ✓.',
    },
  ],
  grafico: 'potencia-formas',
  cierre: 'f(x) = a · xⁿ: con n par la curva es una U simétrica respecto al eje y; con n impar, una S simétrica respecto al origen; con n negativo, dos ramas y x ≠ 0. a = f(1): si es negativo, la curva se da vuelta. Al evaluar, primero la potencia (cuidando el signo) y después por a.',
};

const FUNCION_LOGARITMICA: ActividadCompletarPaso = {
  id: 'l54-funcion-logaritmica',
  tipo: 'completar-paso',
  titulo: 'Función Logarítmica',
  intro: {
    tipo: 'log-espejo',
    texto: 'La curva dorada es y = 2ˣ. Toca cada uno de sus puntos: vuela al otro lado del espejo y = x cambiando (x, y) por (y, x). ¿Qué curva aparece?',
    conclusion:
      'Al dar vuelta la exponencial aparece y = log₂(x): lo que era salida pasa a ser entrada. Como 2³ = 8, log₂(8) = 3. El punto (0, 1) se convierte en (1, 0), y la asíntota horizontal y = 0 se vuelve vertical: x = 0. Por eso el logaritmo solo existe para x > 0.',
  },
  contexto: 'logₐ(x) responde: ¿a qué exponente hay que elevar a para obtener x? Es la inversa de aˣ.',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'log-matrioskas', sinPizarra: true,
      insignia: 'Paso 1 · Las matrioskas',
      pregunta: 'Abre o cierra cada muñeca hasta llegar a 1 y cuenta las capas.',
      etiquetaBoton: 'Abre las matrioskas',
      metodo: 'Cada capa es una vez la base: abrir divide por la base y cerrar multiplica por ella. El logaritmo es cuántas veces abriste hasta llegar a 1; si tuviste que cerrar, es negativo. Si ya es 1, es 0.',
      explicacion: 'log₃(81) = 4 (3⁴ = 81). log(0,01) = −2 (10⁻² = 0,01). log₅(1) = 0 (5⁰ = 1).',
    },
    {
      tipo: 'escena', escena: 'log-pared', sinPizarra: true,
      insignia: 'Paso 2 · La pared que se mueve',
      pregunta: 'Mueve la pared (la asíntota) y la curva para armar cada función.',
      etiquetaBoton: 'Arma las funciones',
      metodo: 'La pared va donde lo de adentro del log vale 0: en log₂(x − h) está en x = h. Lo que está fuera del log solo sube o baja la curva. El dominio parte en la pared.',
      explicacion: 'log₂(x − 3): pared en x = 3. log₂(x + 2) + 1: pared en x = −2 y la curva sube 1. Dominio de la segunda: x > −2.',
    },
    {
      tipo: 'escena', escena: 'log-inspector', sinPizarra: true,
      insignia: 'Paso 3 · El inspector',
      pregunta: 'Cuatro gráficas dicen ser y = log₂(x). Acusa a las impostoras con la prueba que no cumplen.',
      etiquetaBoton: 'Descubre a las impostoras',
      metodo: 'Tres pruebas: la logarítmica solo existe con x > 0 (nada a la izquierda del eje y), pasa por (1, 0) y, con base mayor que 1, sube.',
      explicacion: 'A no pasa por (1, 0), C baja y D existe con x ≤ 0. La verdadera es B.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Evaluar',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos: ¿cuánto vale log₂(32)?',
      subpasos: [
        {
          instruccion: '¿Qué pregunta log₂(32)?',
          opciones: [
            { texto: '¿Cuánto es 32 ÷ 2?', pista: 'Eso daría 16. El logaritmo no divide una vez: busca un exponente.' },
            { texto: '¿A qué exponente elevo 2 para obtener 32?', correcta: true },
            { texto: '¿Cuánto es 2 · 32?', pista: 'El logaritmo no multiplica: busca el exponente de la base 2.' },
          ],
          resumenOk: 'log₂(32) es el exponente que lleva el 2 hasta 32',
        },
        {
          instruccion: 'Escríbelo como potencia.',
          opciones: [
            { texto: '32^? = 2', pista: 'La base es el 2 (el número chico del log). Lo que se eleva es el 2.' },
            { texto: '?² = 32', pista: 'La incógnita es el exponente, no la base.' },
            { texto: '2^? = 32', correcta: true },
          ],
          resumenOk: '2^? = 32',
        },
        {
          instruccion: '¿Qué exponente sirve?',
          opciones: [
            { texto: '16', pista: '32 ÷ 2 = 16, pero 2¹⁶ es mucho más que 32.' },
            { texto: '5', correcta: true },
            { texto: '4', pista: '2⁴ = 16. Falta una vez más.' },
          ],
          resumenOk: '2⁵ = 32',
        },
        {
          instruccion: 'Comprueba.',
          opciones: [
            { texto: '2 · 2 · 2 · 2 · 2 = 32 ✓', correcta: true },
            { texto: '5² = 25', pista: 'Se eleva la base 2, no el 5: 2⁵.' },
          ],
          resumenOk: '2 · 2 · 2 · 2 · 2 = 32 ✓',
        },
      ],
      metodo: 'Escribe logₐ(x) = ? como a^? = x y busca el exponente.',
      explicacion: 'log₂(32) = 5, porque 2⁵ = 32. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Evaluar', teclaMenos: true,
      pregunta: '¿Cuánto vale log₂(1/8)?',
      respuesta: -3,
      pistas: [
        { valor: 3, texto: '2³ = 8, no 1/8. Como 1/8 es menor que 1, hay que cerrar (multiplicar por 2) para llegar a 1: el exponente es negativo.' },
        { valor: 8, texto: '8 es el número, no el exponente. Busca el exponente: 2^? = 1/8.' },
        { valor: -8, texto: '8 es el número, no el exponente. Busca el exponente: 2^? = 1/8.' },
        { valor: 4, texto: '2⁴ = 16. Y para 1/8 el exponente tiene que ser negativo.' },
        { valor: -4, texto: '2⁻⁴ = 1/16. Cuenta de nuevo: 1/8 → 1/4 → 1/2 → 1.' },
      ],
      metodo: 'Escríbelo como 2^? = 1/8. Un exponente negativo da una fracción: 2⁻ⁿ = 1/2ⁿ.',
      metodoExtra: '8 = 2³, así que 1/8 = 1/2³ = 2 elevado a menos 3. Cuenta cuántas veces hay que multiplicar 1/8 por 2 para llegar a 1.',
      explicacion: 'log₂(1/8) = −3, porque 2⁻³ = 1/2³ = 1/8.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Escala Richter',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Un sismo de magnitud 7 y otro de magnitud 5: ¿cuántas veces más intenso es el de magnitud 7?',
      subpasos: [
        {
          instruccion: '¿Qué significa un punto más en la escala Richter?',
          opciones: [
            { texto: 'Suma 10 a la intensidad', pista: 'La escala es logarítmica: cada punto multiplica, no suma.' },
            { texto: 'La intensidad se multiplica por 10', correcta: true },
            { texto: 'La intensidad se duplica', pista: 'La escala Richter usa base 10: cada punto es × 10.' },
          ],
          resumenOk: 'Cada punto: × 10',
        },
        {
          instruccion: '¿Cuántos puntos de diferencia hay?',
          opciones: [
            { texto: '7 ÷ 5 = 1,4', pista: 'En la escala se cuentan puntos de diferencia: se resta.' },
            { texto: '7 + 5 = 12', pista: 'Se busca la diferencia entre las magnitudes: se resta.' },
            { texto: '7 − 5 = 2', correcta: true },
          ],
          resumenOk: '7 − 5 = 2 puntos',
        },
        {
          instruccion: '¿Cuántas veces más intenso es?',
          opciones: [
            { texto: '2 veces', pista: '2 puntos no son 2 veces: cada punto multiplica por 10.' },
            { texto: '10² = 100 veces', correcta: true },
            { texto: '10 · 2 = 20 veces', pista: 'Son dos multiplicaciones por 10 seguidas: 10 · 10, no 10 · 2.' },
          ],
          resumenOk: '10² = 100 veces',
        },
        {
          instruccion: 'Comprueba punto a punto: de 5 a 6 y de 6 a 7.',
          opciones: [
            { texto: '× 10 y otra vez × 10: 100 ✓', correcta: true },
            { texto: '+ 10 y + 10: 20', pista: 'Cada punto multiplica por 10, no suma 10.' },
          ],
          resumenOk: '5 → 6 → 7: × 10 · × 10 = × 100 ✓',
        },
      ],
      metodo: 'Resta las magnitudes y eleva 10 a esa diferencia.',
      explicacion: 'Δm = 2 → 10² = 100 veces más intenso. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES',
      pregunta: 'Un sismo de magnitud 8 y otro de magnitud 5. ¿Cuántas veces más intenso es el de magnitud 8?',
      respuesta: 1000,
      pistas: [
        { valor: 3, texto: '3 es la diferencia de magnitudes. Cada punto multiplica por 10: son 3 multiplicaciones por 10.' },
        { valor: 30, texto: 'Calculaste 10 · 3. Son tres multiplicaciones seguidas: 10 · 10 · 10.' },
        { valor: 100, texto: '10² = 100 sería con 2 puntos de diferencia. Aquí son 8 − 5 = 3.' },
        { valor: 13, texto: 'Sumaste 10 + 3. Cada punto multiplica por 10.' },
      ],
      metodo: 'Resta las magnitudes y eleva 10 a esa diferencia.',
      metodoExtra: '8 − 5 = 3 puntos. Cada punto es × 10: calcula 10³.',
      explicacion: '8 − 5 = 3 → 10³ = 1.000 veces más intenso.',
    },
  ],
  grafico: 'log-reflejo',
  cierre: 'logₐ(x) = y significa aʸ = x: es la exponencial dada vuelta, su reflejo en y = x. Pasa siempre por (1, 0), tiene asíntota x = 0 y solo existe para x > 0. En logₐ(x − h) + k, lo de adentro mueve la pared y el dominio; lo de afuera solo sube o baja la curva.',
};

const FUNCION_TRIGONOMETRICA: ActividadCompletarPaso = {
  id: 'l53-funcion-trigonometrica',
  tipo: 'completar-paso',
  titulo: 'Funciones Trigonométricas',
  intro: {
    tipo: 'trig-rueda',
    texto: 'Una rueda de la fortuna tiene su centro a 10 m del suelo. Arrastra la cabina alrededor de la rueda y mira cómo su altura dibuja una ola en el tiempo.',
    conclusion:
      'La altura sube y baja siempre igual: cada vuelta (4 minutos) dibuja la misma ola. Eso es una función periódica, y el tiempo de un ciclo es su período. La ola oscila alrededor de 10 m (su línea media) y se aleja 8 m hacia arriba y hacia abajo (su amplitud): llega a 18 m y baja a 2 m.',
  },
  contexto: 'f(x) = a · sin(bx) + d: a es la altura de la ola (amplitud), b su rapidez (período T = 2π/|b|) y d su línea media.',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'trig-cajones', sinPizarra: true,
      insignia: 'Paso 1 · ¿Seno o coseno?',
      pregunta: 'Manda cada ola al cajón que le corresponde según dónde parte en x = 0.',
      etiquetaBoton: 'Ordena las olas',
      metodo: 'Compara el punto de x = 0 con la línea media de la ola (no con el eje x). Si está en la línea media, es seno. Si está en la cresta o en el valle, es coseno (en el valle, con a negativa).',
      explicacion: 'Seno: sin(x), sin(x) + 2 y −sin(x) parten en su línea media. Coseno: cos(x), 2 · cos(x) + 1 y −cos(x) parten en una cresta o un valle.',
    },
    {
      tipo: 'escena', escena: 'trig-moldear', sinPizarra: true,
      insignia: 'Paso 2 · Moldea la ola',
      pregunta: 'Arrastra las manijas de la ola hasta que calce con la silueta gris.',
      etiquetaBoton: 'Calza las tres olas',
      metodo: 'La cresta (a) dice cuánto sube la ola sobre su línea media. El fin del ciclo (b) dice cuánto dura una ola completa: T = 2π ÷ b, así que más b es un ciclo más corto. La línea media (d) va en el centro entre cresta y valle.',
      explicacion: '3 · sin(x): a = 3. sin(2x): el ciclo dura π, b = 2. 2 · sin(3x) − 1: amplitud 2, ciclo 2π/3 y línea media −1.',
    },
    {
      tipo: 'escena', escena: 'trig-mareas', sinPizarra: true,
      insignia: 'Paso 3 · Lee la marea',
      pregunta: 'Marca la marea alta y la baja, calcula la amplitud y mide cada cuánto se repite la marea.',
      etiquetaBoton: 'Lee el gráfico',
      metodo: 'Amplitud = (máximo − mínimo) ÷ 2 y línea media = (máximo + mínimo) ÷ 2. El período es la distancia horizontal entre dos crestas seguidas (no entre una cresta y un valle).',
      explicacion: 'Cresta 5 y valle 1: amplitud 2 y línea media 3. De cresta a cresta hay 12 h: T = 12 y b = 2π ÷ 12 = π/6.',
    },
    {
      tipo: 'escena', escena: 'trig-armar', sinPizarra: true,
      insignia: 'Paso 4 · Arma la ecuación',
      pregunta: 'Lee el gráfico y arma su ecuación con las fichas.',
      etiquetaBoton: 'Arma la ecuación',
      metodo: 'Tres lecturas: amplitud y línea media desde la cresta y el valle; el período desde dos cruces seguidos y b = 2π ÷ T; y seno o coseno según dónde parte la ola en x = 0.',
      explicacion: 'Cresta 5 y valle −1: a = 3 y d = 2. El ciclo dura π: b = 2. Parte en la línea media subiendo: seno. f(x) = 3 · sin(2x) + 2.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Máximo y mínimo',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos: ¿cuál es el valor máximo de f(x) = 4 · cos(2x) − 1?',
      subpasos: [
        {
          instruccion: '¿Qué número es la amplitud?',
          opciones: [
            { texto: '2, el que multiplica a la x', pista: 'El número que multiplica a la x es b: controla el período, no la altura.' },
            { texto: '4, el que multiplica afuera', correcta: true },
            { texto: '−1, el que va al final', pista: 'El número que se suma al final es d, la línea media.' },
          ],
          resumenOk: 'Amplitud = |4| = 4',
        },
        {
          instruccion: '¿Alrededor de qué altura oscila la ola?',
          opciones: [
            { texto: 'y = 0', pista: 'Sin el − 1 sí sería 0. El número del final mueve toda la ola.' },
            { texto: 'y = 4', pista: '4 es la amplitud. La línea media es el número que se suma o resta al final.' },
            { texto: 'y = −1', correcta: true },
          ],
          resumenOk: 'Línea media: y = −1',
        },
        {
          instruccion: '¿Cuánto es el máximo?',
          opciones: [
            { texto: '−1 + 4 = 3', correcta: true },
            { texto: '4', pista: '4 es lo que sube desde la línea media. Pero la línea media está en −1, no en 0.' },
            { texto: '4 · 2 − 1 = 7', pista: 'El 2 de adentro es b: cambia el período, no la altura. No entra en el máximo.' },
          ],
          resumenOk: 'Máximo = −1 + 4 = 3',
        },
        {
          instruccion: 'Comprueba: el coseno llega a su cresta cuando vale 1.',
          opciones: [
            { texto: '4 · 1 − 1 = 3 ✓', correcta: true },
            { texto: '4 · 0 − 1 = −1', pista: 'Ese es el valor cuando el coseno vale 0 (en la línea media). En la cresta el coseno vale 1.' },
          ],
          resumenOk: '4 · 1 − 1 = 3 ✓',
        },
      ],
      metodo: 'Máximo = línea media + amplitud. Mínimo = línea media − amplitud. El b no influye.',
      explicacion: 'Máximo = −1 + 4 = 3 (y el mínimo, −1 − 4 = −5). Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Máximo', teclaMenos: true,
      pregunta: '¿Cuál es el valor máximo de f(x) = −5 · sin(3x) + 2?',
      respuesta: 7,
      pistas: [
        { valor: -3, texto: 'Usaste −5 como amplitud. La amplitud es |−5| = 5: el signo solo da vuelta la ola, no la achica.' },
        { valor: 5, texto: '5 es la amplitud: lo que sube desde la línea media. Pero la línea media está en 2.' },
        { valor: 2, texto: '2 es la línea media. La ola sube 5 por encima de ella.' },
        { valor: 3, texto: 'Restaste. El máximo es línea media + amplitud.' },
        { valor: -5, texto: 'La amplitud es |−5| = 5, y hay que sumarle la línea media.' },
        { valor: 17, texto: 'El 3 de adentro es b: cambia el período, no la altura.' },
      ],
      metodo: 'Amplitud = |a| (siempre positiva). Máximo = línea media + amplitud.',
      metodoExtra: 'a = −5, así que la amplitud es 5. d = 2 es la línea media. Suma: 2 + 5.',
      explicacion: 'Amplitud |−5| = 5 y línea media 2: máximo 2 + 5 = 7 (y mínimo 2 − 5 = −3).',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Período',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. La altura de una cabina sigue f(t) = sin(π/4 · t), con t en minutos. ¿Cada cuántos minutos se repite?',
      subpasos: [
        {
          instruccion: '¿Qué número decide el período?',
          opciones: [
            { texto: 'b = π/4, el que multiplica a la t', correcta: true },
            { texto: 'a = 1, el de afuera', pista: 'El de afuera es la amplitud: la altura de la ola, no cuánto dura.' },
            { texto: 'El 4 solo', pista: 'b es todo lo que multiplica a la t: π/4.' },
          ],
          resumenOk: 'b = π/4',
        },
        {
          instruccion: '¿Con qué fórmula se calcula?',
          opciones: [
            { texto: 'T = 2π · b', pista: 'Es al revés: con más b la ola es más rápida y el ciclo más corto. Se divide.' },
            { texto: 'T = 2π ÷ b', correcta: true },
            { texto: 'T = b ÷ 2π', pista: 'El 2π (una vuelta completa) va arriba: T = 2π ÷ b.' },
          ],
          resumenOk: 'T = 2π ÷ (π/4)',
        },
        {
          instruccion: 'Calcula 2π ÷ (π/4).',
          opciones: [
            { texto: '2π · 4/π = 8', correcta: true },
            { texto: '2π ÷ 4 = π/2', pista: 'Se divide por π/4 completo, no solo por el 4. Dividir por π/4 es multiplicar por 4/π.' },
            { texto: '2π · 4 = 8π', pista: 'Dividir por π/4 es multiplicar por 4/π, no por 4. Los π se cancelan.' },
          ],
          resumenOk: '2π · 4/π = 8',
        },
        {
          instruccion: 'Comprueba: en t = 8, ¿cuánto vale lo de adentro?',
          opciones: [
            { texto: 'π/4 · 8 = 2π: una vuelta completa ✓', correcta: true },
            { texto: 'π/4 · 8 = π: media vuelta', pista: 'π/4 · 8 = 8π/4 = 2π. Es una vuelta completa.' },
          ],
          resumenOk: 'π/4 · 8 = 2π ✓',
        },
      ],
      metodo: 'T = 2π ÷ |b|. Si b trae π, los π se cancelan.',
      explicacion: 'T = 2π ÷ (π/4) = 8 minutos. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Período', teclaMenos: true,
      pregunta: 'El nivel del mar en un puerto sigue h(t) = 3 · cos(π/6 · t) + 4, con t en horas. ¿Cada cuántas horas se repite la marea?',
      respuesta: 12,
      pistas: [
        { valor: 6, texto: '6 es el número bajo la π de b. El período es 2π ÷ (π/6) = 2π · 6/π.' },
        { valor: 3, texto: '3 es la amplitud: la altura de la ola, no cuánto dura.' },
        { valor: 4, texto: '4 es la línea media. El período sale de b = π/6.' },
        { valor: 7, texto: '7 es la marea más alta (4 + 3). Se pregunta cada cuánto se repite.' },
        { valor: 1, texto: '1 es la marea más baja (4 − 3). Se pregunta cada cuánto se repite.' },
      ],
      metodo: 'T = 2π ÷ |b|, con b = π/6. Dividir por π/6 es multiplicar por 6/π.',
      metodoExtra: '2π ÷ (π/6) = 2π · 6/π. Los π se cancelan: queda 2 · 6.',
      explicacion: 'T = 2π ÷ (π/6) = 2 · 6 = 12 horas.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES', teclaMenos: true,
      pregunta: 'La temperatura media de una ciudad sigue T(t) = 12 · cos(π/6 · t) + 20 (°C), con t en meses y t = 0 en enero. ¿Qué temperatura hay en julio (t = 6)?',
      respuesta: 8,
      pistas: [
        { valor: 32, texto: 'Esa es la temperatura de enero (t = 0), cuando el coseno vale 1. En t = 6 lo de adentro vale π/6 · 6 = π.' },
        { valor: 20, texto: '20 es la línea media: ahí el coseno vale 0. Calcula π/6 · 6 y el coseno de eso.' },
        { valor: 12, texto: '12 es la amplitud. Calcula 12 · cos(π) + 20.' },
        { valor: -12, texto: 'Te faltó sumar la línea media 20.' },
      ],
      metodo: 'Reemplaza t = 6: lo de adentro vale π/6 · 6 = π. Como el período es 12 meses, t = 6 es medio ciclo después de la cresta de enero: la ola está en su valle.',
      metodoExtra: 'cos(π) = −1. Calcula 12 · (−1) + 20.',
      explicacion: 'π/6 · 6 = π y cos(π) = −1: T(6) = 12 · (−1) + 20 = 8 °C, la mínima del año (20 − 12).',
    },
  ],
  grafico: 'trig-ola',
  cierre: 'En f(x) = a · sin(bx) + d, la ola sube y baja |a| alrededor de su línea media d (máx = d + |a|, mín = d − |a|) y se repite cada T = 2π ÷ |b|. El seno parte en su línea media; el coseno, en la cresta.',
};

/** Lectura introductoria breve por id de `teoria`. */
export const LECTURAS_BREVES: Record<number, LecturaBreve> = {
  53: {
    notacion: 'f(x) = a · sin(bx) + d',
    titulo: 'Funciones Trigonométricas',
    ilustracion: 'algebra',
    resumen: 'El seno y el coseno dibujan una ola que se repite siempre igual. Con ellas se modelan las mareas, la temperatura del año, el sonido y la corriente eléctrica.',
    puntos: [
      {
        icono: 'sparkles-outline', color: '#22d3ee', titulo: 'Seno o coseno',
        texto: 'Es la misma ola con distinto punto de partida: en x = 0 el seno está en su línea media y sube; el coseno está en su cresta.',
        fichas: ['sin(0) = 0', 'cos(0) = 1'],
      },
      {
        icono: 'layers-outline', color: '#a78bfa', titulo: 'Altura y centro',
        texto: 'La ola sube |a| sobre su línea media d y baja |a| bajo ella.',
        fichas: ['3 · sin(x) − 1', 'máx 2 · mín −4'],
      },
      {
        icono: 'repeat-outline', color: '#fbbf24', titulo: 'El período',
        texto: 'b es la rapidez: un ciclo dura T = 2π ÷ |b|. Con más b, el ciclo es más corto.',
        fichas: ['cos(2x) → T = π', 'T = 12 h → b = π/6'],
      },
    ],
    ojoPaes: 'La amplitud de −5 · sin(x) es 5, no −5. Y si te piden el máximo, el b no influye: máximo = d + |a|.',
  },
  4: {
    notacion: 'ℝ = ℚ ∪ I',
    titulo: 'Números irracionales',
    resumen: 'Un irracional tiene infinitos decimales que nunca se repiten, por eso no se puede escribir como fracción. Junto con los racionales forman los números reales.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#22d3ee',
        titulo: 'La diagonal que no es fracción',
        texto: 'La diagonal de un cuadrado de lado 1 mide √2 = 1,41421356… Sus decimales no terminan ni se repiten, así que √2 no es una fracción.',
        fichas: ['Lado: 1', 'Diagonal: √2', '1,41421356…'],
      },
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'Raíz exacta o raíz inexacta',
        texto: 'Una raíz es irracional solo si el número de adentro no es un cuadrado perfecto. √49 = 7 es racional; √50 es irracional.',
        fichas: ['√49', '=', '7', 'racional'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Simplifica antes de sumar',
        texto: 'Para sumar raíces, primero saca los cuadrados perfectos. Así aparecen raíces iguales que sí se pueden sumar.',
        fichas: ['√8', '=', '2√2', '√18', '=', '3√2'],
      },
    ],
    ojoPaes: 'La raíz no se reparte en una suma: √(4 + 9) = √13 ≈ 3,6, pero √4 + √9 = 5.',
  },
  50: {
    notacion: 'ⁿ√a = b  →  bⁿ = a',
    titulo: 'Raíces enésimas',
    ilustracion: 'raices',
    resumen: 'El índice indica cuántos factores iguales necesitas. La raíz te dice cuál es ese factor.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#22d3ee',
        titulo: 'Del área al lado',
        texto: 'Si el índice no aparece, vale 2. Ejemplo: un cuadrado de 81 m² tiene 9 m de lado, porque 9 × 9 = 81.',
        fichas: ['Área: 81 m²', '√81 = 9', 'Lado: 9 m'],
      },
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'Del volumen a la arista',
        texto: 'El índice 3 pide tres factores iguales. Ejemplo: un cubo de 125 cm³ tiene aristas de 5 cm.',
        fichas: ['5 × 5 × 5 = 125', '∛125 = 5'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Extrae un cuadrado perfecto',
        texto: 'Ejemplo: descompón 45 en 9 × 5. Como √9 = 3, sale un 3 y el 5 queda dentro de la raíz.',
        fichas: ['√45', '=', '√(9 × 5)', '=', '3√5'],
      },
    ],
    ojoPaes: 'Cuando hay una suma dentro de la raíz, suma primero. Ejemplo: √(16 + 9) = √25 = 5.',
  },
  49: {
    titulo: 'Operatoria combinada', notacion: '2 + 3 × 4', ilustracion: 'operatoria',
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
    ilustracion: 'naturales',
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
    ilustracion: 'enteros',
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
    ilustracion: 'racionales',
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
  37: {
    notacion: 'p% = p / 100',
    titulo: 'Porcentajes',
    ilustracion: 'porcentajes',
    resumen: 'Un porcentaje indica cuántas partes tomas de cada 100. Sirve para descuentos, IVA, notas y gráficos.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#818cf8',
        titulo: 'De cada 100',
        texto: 'El 25% significa 25 de cada 100, es decir, un cuarto del total:',
        visual: 'pct-cuarto',
        fichas: ['25%', '=', '25/100', '=', '1/4'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: 'Truco del 10%',
        texto: 'El 10% se calcula dividiendo por 10 (quitar un cero). Desde ahí sacas 20%, 30% o 5%:',
        visual: 'pct-diez',
        fichas: ['10% de 8.000', '=', '800'],
      },
      {
        icono: 'sparkles-outline',
        color: '#fbbf24',
        titulo: 'Descuento y aumento',
        texto: 'Un descuento de 20% significa pagar el 80%; agregar 19% de IVA significa pagar el 119%:',
        visual: 'pct-descuento',
        fichas: ['100% − 20%', '=', '80%'],
      },
    ],
    ojoPaes: 'Nunca restes el número del porcentaje directo al precio: 20% de descuento sobre $20.000 NO es $20.000 − 20.',
  },
  51: {
    notacion: 'Precio × f₁ × f₂',
    titulo: 'Porcentajes sucesivos',
    ilustracion: 'sucesivos',
    resumen: 'Cuando aplicas dos porcentajes seguidos, el segundo se calcula sobre el NUEVO valor, nunca sobre el inicial.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Nunca se suman directo',
        texto: 'Un 20% y luego un 10% de descuento NO es 30%, porque el segundo se calcula sobre un monto más bajo:',
        visual: 'suc-cadena',
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Subir y bajar el mismo %',
        texto: 'Subir 10% y luego bajar 10% NO vuelve al precio inicial: siempre terminas un poco más abajo:',
        visual: 'suc-subebaja',
      },
      {
        icono: 'sparkles-outline',
        color: '#818cf8',
        titulo: 'Atajo multiplicador (PAES)',
        texto: 'En vez de calcular uno por uno, multiplica por lo que queda (ej. −20% es × 0,8 y −10% es × 0,9):',
        fichas: ['× 0,8', '× 0,9', '=', '× 0,72'],
      },
    ],
    ojoPaes: 'Dos descuentos de 20% y 10% equivalen a 28% de descuento total (pagas 72%), NO a 30%.',
  },
  38: {
    notacion: 'aⁿ = a · a · … · a',
    titulo: 'Potencias',
    ilustracion: 'potencias',
    resumen: 'Una potencia resume multiplicar la misma base varias veces. No es multiplicar la base por el exponente.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#818cf8',
        titulo: 'Base y exponente',
        texto: 'El exponente indica cuántas veces se multiplica la base por sí misma:',
        fichas: ['2³', '=', '2 · 2 · 2', '=', '8'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: 'Igual base (× y ÷)',
        texto: 'Con igual base, al multiplicar se SUMAN exponentes y al dividir se RESTAN:',
        fichas: ['2³ · 2² = 2⁵', '2⁵ ÷ 2² = 2³'],
      },
      {
        icono: 'sparkles-outline',
        color: '#fbbf24',
        titulo: 'Exponente 0 y negativo',
        texto: 'Toda base distinta de cero elevada a 0 vale 1; un exponente negativo invierte la base:',
        fichas: ['5⁰ = 1', '2⁻³ = 1/8'],
      },
    ],
    ojoPaes: '2³ NO es 2 × 3 = 6; en sumas NO se suman exponentes (2³ + 2² ≠ 2⁵); y 2⁻³ es 1/8 (positivo, no −8).',
  },
  5: {
    notacion: 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ',
    titulo: 'Números Reales',
    ilustracion: 'reales',
    resumen: 'Los reales (ℝ) reúnen todos los números de la recta: los racionales (ℚ) y los irracionales (I).',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#4ade80',
        titulo: 'Conjuntos anidados',
        texto: 'Todo natural es entero, todo entero es racional y todos están dentro de los reales:',
        fichas: ['ℕ', '⊂', 'ℤ', '⊂', 'ℚ', '⊂', 'ℝ'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: 'Clausura y trampa del 0',
        texto: 'Sumar o multiplicar reales siempre da un real. Ojo al multiplicar racional por irracional:',
        fichas: ['0 · √2 = 0 (ℚ)', '3 · √2 (I)'],
      },
      {
        icono: 'sparkles-outline',
        color: '#fbbf24',
        titulo: 'Opera exacto sin aproximar',
        texto: 'Antes de estimar decimales, simplifica: muchas veces las raíces desaparecen solas:',
        fichas: ['(√5 + 1)(√5 − 1)', '=', '5 − 1 = 4'],
      },
    ],
    ojoPaes: '«Racional × irracional = irracional» SOLO se cumple si el racional es distinto de cero (0 · π = 0 es racional).',
  },
  6: {
    notacion: 'log_b(a) = c  ⇔  bᶜ = a',
    titulo: 'Logaritmos',
    ilustracion: 'logaritmos',
    resumen: 'Un logaritmo pregunta por el exponente: ¿a qué potencia debo elevar la base para obtener el argumento?',
    puntos: [
      {
        icono: 'sparkles-outline',
        color: '#a78bfa',
        titulo: 'El logaritmo busca el exponente',
        texto: 'log₂(8) pregunta a qué exponente elevo el 2 para llegar a 8. Como 2³ = 8, el resultado es 3:',
        fichas: ['Base: 2', '2³ = 8', 'log₂(8) = 3'],
      },
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Base 10 y casos rápidos',
        texto: 'Si no se escribe base, siempre es 10. Además, el logaritmo de 1 siempre es 0 y el de la propia base es 1:',
        fichas: ['log(100) = 2', 'log_b(1) = 0', 'log_b(b) = 1'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Las 3 propiedades clave',
        texto: 'Un producto adentro se separa sumando, una división restando y un exponente baja multiplicando:',
        fichas: ['× → +', '÷ → −', 'aⁿ → n·log a'],
      },
    ],
    ojoPaes: 'No existe logaritmo de 0 ni de negativos en ℝ, y NO se reparte en una suma: log(a + b) ≠ log a + log b.',
  },
  8: {
    notacion: 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ',
    titulo: 'Conclusión: Números',
    ilustracion: 'reales',
    resumen: 'Cerramos el eje de Números. No hay temas nuevos: la clave es ver cómo se conectan y elegir la herramienta correcta antes de calcular.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#fbbf24',
        titulo: 'Los temas se apoyan entre sí',
        texto: 'El MCM sirve para sumar fracciones, un porcentaje es una fracción sobre 100 y el logaritmo busca el exponente de una potencia:',
        fichas: ['MCM → fracciones', '% = /100', 'log ↔ potencia'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: 'Primero, la herramienta',
        texto: 'Antes de calcular, pregúntate qué pide el problema:',
        fichas: ['Repetir → MCM', 'Repartir → MCD', 'Encadenar → factores'],
      },
      {
        icono: 'sparkles-outline',
        color: '#f472b6',
        titulo: 'Las trampas que más se repiten',
        texto: 'Estas tres aparecen en casi todos los ensayos:',
        fichas: ['20 % + 10 % ≠ 30 %', '0,333… es racional', 'log(a·b) = log a + log b'],
      },
    ],
    ojoPaes: 'Si dudas entre dos alternativas, revisa la herramienta: muchas respuestas incorrectas salen de usar MCD en vez de MCM o de sumar porcentajes encadenados.',
  },
  18: {
    notacion: 'x · f(x) · Δ',
    titulo: 'Conclusión: Álgebra y funciones',
    ilustracion: 'algebra',
    resumen: 'Cerramos el eje. No hay temas nuevos: la clave es traducir el problema a álgebra, elegir la herramienta y cuidar las trampas de signo.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#fbbf24',
        titulo: 'Cada pregunta, su herramienta',
        texto: 'Fíjate en lo que pide el problema:',
        fichas: ['¿cuánto? → ecuación', '¿dos datos? → sistema', '¿al menos? → inecuación'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: 'Cada función, su forma',
        texto: 'Reconoce la función por cómo cambia:',
        fichas: ['suma fija → lineal', 'sube y baja → cuadrática', '× fijo → exponencial'],
      },
      {
        icono: 'sparkles-outline',
        color: '#f472b6',
        titulo: 'Las trampas del eje',
        texto: 'Estas tres aparecen en casi todos los ensayos:',
        fichas: ['−(x − 3) = −x + 3', '÷ negativo: el signo se da vuelta', 'xᵥ = −b/2a'],
      },
    ],
    ojoPaes: 'Antes de despejar, revisa los signos: la mayoría de los errores del eje vienen de un − mal distribuido o de no dar vuelta la desigualdad al dividir por un negativo.',
  },
  28: {
    notacion: 'm · m² · m³',
    titulo: 'Conclusión: Geometría',
    resumen: 'Los temas del eje trabajan juntos: en un mismo problema puede aparecer un área, un triángulo rectángulo escondido y una escala. Lo primero es reconocer qué se está midiendo.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#fbbf24',
        titulo: '¿Qué se mide?',
        texto: 'Un borde, una superficie o algo que se llena:',
        fichas: ['perímetro → m', 'área → m²', 'volumen → m³'],
      },
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'El triángulo escondido',
        texto: 'Diagonales, rampas y distancias esconden un triángulo rectángulo:',
        fichas: ['diagonal = √(a² + b²)', 'tan α = opuesto ÷ adyacente'],
      },
      {
        icono: 'repeat-outline',
        color: '#a78bfa',
        titulo: 'Escalas',
        texto: 'Con razón k, los lados cambian por k y el área por k²:',
        fichas: ['k = 3 → área × 9', 'k = 1/10 → área ÷ 100'],
      },
    ],
    ojoPaes: 'En πr² y en 2πr va el radio: si te dan el diámetro, divide por 2 primero. Y al ampliar una figura, el área no se multiplica por k sino por k².',
  },
  48: {
    notacion: 'm = Δy ÷ Δx',
    titulo: 'Rectas en el plano',
    resumen: 'Una recta queda definida por su inclinación (la pendiente m) y un punto. Con eso se escribe su ecuación, se compara con otras rectas y se encuentra dónde se cruzan.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#fbbf24',
        titulo: 'Pendiente',
        texto: 'Lo que sube dividido por lo que avanza entre dos puntos:',
        fichas: ['A(1, 2) y B(4, 8) → m = 6 ÷ 3 = 2', 'm = 0: horizontal'],
      },
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Ecuación',
        texto: 'Con la pendiente y un punto se arma la ecuación; b es donde corta el eje y:',
        fichas: ['y = mx + b', 'y − y₁ = m(x − x₁)'],
      },
      {
        icono: 'repeat-outline',
        color: '#a78bfa',
        titulo: 'Dos rectas',
        texto: 'Se comparan las pendientes; si se cortan, el cruce sale igualando las y:',
        fichas: ['paralelas: misma m', 'perpendiculares: m₁ · m₂ = −1'],
      },
    ],
    ojoPaes: 'La perpendicular de m = 2 es −1/2, no −2: se invierte y se cambia el signo. Y misma m con misma b es la misma recta, no una paralela.',
  },
  47: {
    notacion: 'inscrito = arco ÷ 2',
    titulo: 'Relaciones métricas en la circunferencia',
    resumen: 'La medida de un ángulo depende de dónde está su vértice: en el centro, sobre la circunferencia, dentro o fuera. Y cuando dos rectas se cortan, los productos de sus trozos son iguales.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#fbbf24',
        titulo: 'Centro o borde',
        texto: 'Con el vértice en el centro el ángulo mide lo mismo que el arco; sobre la circunferencia, la mitad:',
        fichas: ['arco 100° → central 100°', 'inscrito 50°'],
      },
      {
        icono: 'repeat-outline',
        color: '#a78bfa',
        titulo: 'Dentro o fuera',
        texto: 'Dos cuerdas que se cortan dentro suman los arcos; dos secantes desde afuera los restan:',
        fichas: ['dentro: (a + b) ÷ 2', 'fuera: (mayor − menor) ÷ 2'],
      },
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Productos de los trozos',
        texto: 'Los trozos se multiplican desde el punto de corte P:',
        fichas: ['cuerdas: AP · PB = CP · PD', 'secantes: PA · PB = PC · PD'],
      },
    ],
    ojoPaes: 'En las secantes, PB es la secante completa (PA + AB), no solo la cuerda. Y un ángulo inscrito sobre un diámetro mide 90°.',
  },
  45: {
    notacion: '(x, y) → (x + a, y + b)',
    titulo: 'Transformaciones isométricas',
    resumen: 'Mover una figura sin cambiar su forma ni su tamaño: trasladarla con un vector, rotarla alrededor de un punto o reflejarla en un espejo. Cada movimiento tiene una regla de coordenadas.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#22d3ee',
        titulo: 'Traslación',
        texto: 'Se suma el vector a cada punto. El vector es cuánto moverse, no un lugar:',
        fichas: ['A(1, 4) + (3, −2)', 'A′(4, 2)'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Rotación (centro en el origen)',
        texto: 'Antihorario es contrario a las agujas del reloj:',
        fichas: ['↺ 90°: (−y, x)', '↻ 90°: (y, −x)', '180°: (−x, −y)'],
      },
      {
        icono: 'layers-outline',
        color: '#f472b6',
        titulo: 'Reflexión',
        texto: 'Cada punto queda a la misma distancia del espejo, al otro lado:',
        fichas: ['eje x: (x, −y)', 'eje y: (−x, y)', 'y = x: (y, x)'],
      },
    ],
    ojoPaes: 'No confundas ↺ 90° (−y, x) con ↻ 90° (y, −x). Y la reflexión cambia un solo signo; la rotación de 180°, los dos.',
  },
  27: {
    notacion: 'sen α = op / hip',
    titulo: 'Razones trigonométricas',
    resumen: 'En un triángulo rectángulo, cada ángulo agudo tiene un cateto opuesto (enfrente, sin tocarlo), un cateto adyacente (lo toca) y la hipotenusa (frente al 90°). Las razones dividen esos lados.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'SOH · CAH · TOA',
        texto: 'Elige la razón según los lados que tienes y los que buscas:',
        fichas: ['sen = op / hip', 'cos = ady / hip', 'tan = op / ady'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Valores que hay que saber',
        texto: 'Con 30°, 45° y 60° se resuelve casi todo:',
        fichas: ['sen 30° = 1/2', 'tan 45° = 1', 'cos 60° = 1/2'],
      },
      {
        icono: 'grid-outline',
        color: '#22d3ee',
        titulo: 'Elevación',
        texto: 'La altura es el opuesto y la distancia horizontal, el adyacente:',
        fichas: ['rampa 8 m a 30°', 'altura = 8 · 1/2 = 4 m'],
      },
    ],
    ojoPaes: 'Si cambias de ángulo, el opuesto y el adyacente se intercambian. Y sen 30° = 1/2, pero tan 30° = √3/3: no los mezcles.',
  },
  41: {
    notacion: 'V = base × altura',
    titulo: 'Volumen y cuerpos geométricos',
    resumen: 'El volumen es cuánto cabe adentro de un cuerpo (cm³, m³) y el área de superficie es cuánto material lo cubre por fuera (cm², m²). En M1 entran el cubo, la caja (paralelepípedo) y el cilindro.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Volumen: base por altura',
        texto: 'La base dice cuánto cabe en cada capa y la altura, cuántas capas hay:',
        fichas: ['Caja 4 × 3 × 2 = 24', 'Cilindro π · r² · h'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Radio, no diámetro',
        texto: 'Si te dan el diámetro, divídelo por 2 antes de elevar al cuadrado:',
        fichas: ['d = 6 → r = 3', 'π · 3² · 5 = 45π'],
      },
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'Área y litros',
        texto: 'La caja tiene 3 parejas de caras iguales. Y 1 litro son 1.000 cm³:',
        fichas: ['2(la + lh + ah)', '30.000 cm³ = 30 L'],
      },
    ],
    ojoPaes: 'Usar el diámetro como radio da un volumen 4 veces mayor: es la trampa más común. Revisa también que todas las medidas estén en la misma unidad.',
  },
  26: {
    notacion: "P' = O + k · (P − O)",
    titulo: 'Homotecia',
    resumen: 'Una homotecia agranda o achica una figura desde un punto fijo, el centro O. Cada punto se aleja (o se acerca) de O en la misma razón k, siempre por la recta que lo une con O.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'La razón k',
        texto: 'Divide un lado de la imagen por el lado que le corresponde en la original:',
        fichas: ['6 cm → 9 cm', 'k = 9/6 = 1,5'],
      },
      {
        icono: 'repeat-outline',
        color: '#f472b6',
        titulo: 'Imagen de un punto',
        texto: 'Resta el centro, multiplica por k y vuelve a sumar el centro:',
        fichas: ['O = (1, 1), P = (3, 2), k = 2', "P' = (5, 3)"],
      },
      {
        icono: 'grid-outline',
        color: '#fbbf24',
        titulo: 'Signo de k y áreas',
        texto: 'Si k es negativo, la imagen queda al otro lado de O. Las áreas se multiplican por k²:',
        fichas: ['k = −2 → lados × 2', 'Área × 4'],
      },
    ],
    ojoPaes: 'Solo si el centro es (0, 0) basta con multiplicar las coordenadas por k. Y en una escala 1:50, la medida real es la del plano por 50.',
  },
  25: {
    notacion: 'A = b × h',
    titulo: 'Áreas y perímetros',
    resumen: 'El perímetro es el largo del borde (se mide en m o cm) y el área es lo que cubre la figura por dentro (en m² o cm²). Son cosas distintas.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'La altura siempre es perpendicular',
        texto: 'En triángulos, paralelogramos y trapecios, la altura forma 90° con la base, nunca es el lado inclinado:',
        fichas: ['Paralelogramo: b × h', 'Triángulo: b × h / 2'],
      },
      {
        icono: 'repeat-outline',
        color: '#f472b6',
        titulo: 'Trapecio: promedia las bases',
        texto: 'Suma las dos bases, divide por 2 y multiplica por la altura:',
        fichas: ['B = 10, b = 4, h = 5', '(10 + 4) / 2 × 5 = 35'],
      },
      {
        icono: 'grid-outline',
        color: '#22d3ee',
        titulo: 'Círculo: usa el radio',
        texto: 'El radio es la mitad del diámetro:',
        fichas: ['A = π · r²', 'P = 2 · π · r'],
      },
    ],
    ojoPaes: 'Si te dan el diámetro, divídelo por 2 antes de elevar al cuadrado. Y una zona sombreada se calcula restando: figura grande − figura de adentro.',
  },
  24: {
    notacion: 'AD/DB = AE/EC',
    titulo: 'Semejanza y Thales',
    resumen: 'Dos figuras son semejantes si tienen la misma forma y distinto tamaño: los ángulos son iguales y todos los lados se multiplican por el mismo número k.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: '¿Son semejantes?',
        texto: 'Con dos ángulos iguales basta (criterio AA). Con lados, las tres razones deben ser iguales:',
        fichas: ['3, 4, 5 y 6, 8, 10', '6/3 = 8/4 = 10/5 = 2'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: 'Thales: la paralela reparte igual',
        texto: 'Una paralela a la base corta los otros dos lados en la misma proporción:',
        fichas: ['AD = 4, DB = 6, AE = 6', '4/6 = 6/EC → EC = 9'],
      },
      {
        icono: 'grid-outline',
        color: '#f472b6',
        titulo: 'Las áreas crecen al cuadrado',
        texto: 'Si los lados se multiplican por k, el área se multiplica por k²:',
        fichas: ['Lados × 3', 'Área × 9'],
      },
    ],
    ojoPaes: 'Compara siempre lados homólogos (frente al mismo ángulo) y deja el mismo triángulo arriba en todas las fracciones. En Thales no se suma: de 4 a 6 es × 1,5, no + 2.',
  },
  22: {
    notacion: 'a² + b² = c²',
    titulo: 'Teorema de Pitágoras',
    resumen: 'En un triángulo rectángulo, los dos lados que forman la esquina de 90° se llaman catetos (a y b) y el lado de enfrente, el más largo, es la hipotenusa (c).',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'Buscar la hipotenusa: se suma',
        texto: 'Suma los cuadrados de los catetos y saca la raíz:',
        fichas: ['6² + 8² = 36 + 64 = 100', 'c = √100 = 10'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: 'Buscar un cateto: se resta',
        texto: 'Al cuadrado de la hipotenusa le quitas el del cateto conocido:',
        fichas: ['13² − 5² = 169 − 25 = 144', 'a = √144 = 12'],
      },
      {
        icono: 'grid-outline',
        color: '#fbbf24',
        titulo: 'Ternas que conviene reconocer',
        texto: 'Si los lados calzan con una terna o un múltiplo, no hace falta calcular:',
        fichas: ['3-4-5 · 6-8-10', '5-12-13 · 8-15-17'],
      },
    ],
    ojoPaes: 'La hipotenusa nunca es la suma de los catetos (6 y 8 no dan 14) y no olvides la raíz: si c² = 100, entonces c = 10.',
  },
  21: {
    notacion: 'α + β + γ = 180°',
    titulo: 'Triángulos',
    resumen: 'El triángulo es la figura más simple que cierra un espacio. Casi todos los problemas usan cuatro ideas: la suma de 180°, la desigualdad triangular, el área y los isósceles.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Los ángulos suman 180°',
        texto: 'Si conoces dos ángulos, el tercero es inmediato:',
        fichas: ['50° + 70° + ? = 180°', '? = 60°'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: '¿Puede existir?',
        texto: 'Los dos lados menores tienen que sumar más que el lado mayor:',
        fichas: ['3, 5, 7 → 8 > 7 ✓', '3, 5, 9 → 8 < 9 ✗'],
      },
      {
        icono: 'grid-outline',
        color: '#f472b6',
        titulo: 'Área e isósceles',
        texto: 'El área es la mitad de base por altura. En un isósceles, los ángulos de la base son iguales:',
        fichas: ['A = (b · h) / 2', 'Base: (180° − vértice) / 2'],
      },
    ],
    ojoPaes: 'La altura siempre es perpendicular a la base: no uses un lado inclinado como altura. Y equilátero significa tres ángulos de 60°, sin calcular nada.',
  },
  20: {
    notacion: 'α + β = 90° · α + β = 180°',
    titulo: 'Ángulos',
    resumen: 'Un ángulo es la abertura entre dos rayos que parten del mismo punto (el vértice). Casi todos los problemas se resuelven con tres relaciones: 90°, 180° y ángulos iguales.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Tipos de ángulo',
        texto: 'Se clasifican por su medida:',
        fichas: ['Agudo < 90°', 'Recto = 90°', 'Obtuso > 90°', 'Llano = 180°'],
      },
      {
        icono: 'repeat-outline',
        color: '#a78bfa',
        titulo: 'Complemento y suplemento',
        texto: 'Complementarios suman 90° (una esquina); suplementarios suman 180° (una línea recta):',
        fichas: ['35° + 55° = 90°', '35° + 145° = 180°'],
      },
      {
        icono: 'grid-outline',
        color: '#fbbf24',
        titulo: 'Paralelas con transversal',
        texto: 'Solo hay dos medidas: los ángulos son iguales (forma de Z) o suman 180° (forma de C):',
        fichas: ['Alternos: iguales', 'Conjugados: suman 180°'],
      },
    ],
    ojoPaes: 'El error más común es confundir complemento (90°) con suplemento (180°). Y no asumas que dos rectas son paralelas solo porque se ven así.',
  },
  7: {
    notacion: '$100.000 + 10% = $110.000',
    titulo: 'Matemática Financiera',
    ilustracion: 'financiera',
    resumen: 'Cuando ahorras plata, el banco te paga un extra llamado interés. Cuando pides un crédito, ese interés lo pagas tú.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Los 3 ingredientes clave',
        texto: 'El Capital es la plata del inicio, la Tasa es el % por período (pasado a decimal: 5% = 0,05) y el Interés es la plata extra:',
        fichas: ['Capital: $100.000', 'Tasa: 5% = 0,05', 'Interés: lo extra'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Simple vs. Compuesto',
        texto: 'En simple, el % se calcula siempre sobre el capital inicial. En compuesto, se calcula sobre todo lo acumulado (los intereses ganan intereses):',
        fichas: ['Simple: +$10k, +$10k', 'Compuesto: +$10k, +$11k'],
      },
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'Créditos y Vivienda (PAES M2)',
        texto: 'Nunca elijas un crédito mirando solo la cuota: calcula el total pagado (cuotas + gastos). En vivienda, el crédito cubre Precio − Pie:',
        fichas: ['Total = Cuotas + Gastos', 'Crédito = Precio − Pie'],
      },
    ],
    ojoPaes: 'La tasa y el tiempo deben usar la misma unidad: si la tasa es mensual, pasa el plazo a meses (1 año = 12 meses).',
  },
  39: {
    notacion: '380.000 = 3,8 · 10⁵',
    titulo: 'Notación Científica',
    ilustracion: 'notacion',
    resumen: 'Sirve para escribir números gigantes o microscópicos sin filas eternas de ceros: dejamos una sola cifra (del 1 al 9) antes de la coma y una potencia de 10.',
    puntos: [
      {
        icono: 'sparkles-outline',
        color: '#a78bfa',
        titulo: 'La forma correcta: 1 ≤ a < 10',
        texto: 'El número de adelante tiene una sola cifra distinta de cero antes de la coma. Si dice 35 o 0,7, todavía falta ajustarlo:',
        fichas: ['3,8 · 10⁵ ✓', '38 · 10⁴ ✗', '0,38 · 10⁶ ✗'],
      },
      {
        icono: 'repeat-outline',
        color: '#22d3ee',
        titulo: 'Signo del exponente sin confundirse',
        texto: 'Si el número original es grande (> 10), el exponente es positivo. Si empieza con 0,… (menor que 1), el exponente es negativo:',
        fichas: ['8.000 = 8 · 10³', '0,008 = 8 · 10⁻³'],
      },
      {
        icono: 'layers-outline',
        color: '#fbbf24',
        titulo: 'Comparar y operar rápido',
        texto: 'Para comparar positivos manda el exponente de 10. Al multiplicar se suman exponentes y al dividir se restan:',
        fichas: ['(3·10⁴)(2·10⁵)', '=', '6 · 10⁹'],
      },
    ],
    ojoPaes: 'Si tras multiplicar te queda 15 · 10⁷, ajústalo siempre a 1,5 · 10⁸ para cumplir 1 ≤ a < 10.',
  },
  55: {
    titulo: 'Reglas de Probabilidad',
    notacion: '«o»: P(A) + P(B) − P(A ∩ B)   «y»: P(A) × P(B)',
    ilustracion: 'probabilidad',
    resumen: 'Cuando se combinan dos eventos, la palabra del enunciado dice qué hacer: «o» suma y «y» multiplica.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: '«O»: ¿pueden pasar juntos?',
        texto: 'Si no (dado: 1 o 6), solo se suma. Si sí (naipe de 12: corazón o figura), J♥ y Q♥ están en los dos grupos y se restan una vez.',
        fichas: ['1/6 + 1/6 = 2/6', '4/12 + 6/12 − 2/12 = 8/12'],
      },
      {
        icono: 'grid-outline',
        color: '#fb7185',
        titulo: '«Y»: si no se afectan, multiplica',
        texto: 'Moneda y dado: «sello y menor que 3» son 2 de las 12 parejas, lo mismo que 1/2 × 2/6. En un árbol, cada camino multiplica sus ramas; con reposición, las ramas se repiten.',
        fichas: ['1/2 × 2/6 = 2/12', '3/5 × 3/5 = 9/25'],
      },
      {
        icono: 'repeat-outline',
        color: '#4ade80',
        titulo: '«Y»: si lo 1.º cambia lo 2.º',
        texto: 'Si lo que sacas no vuelve, multiplica con lo que queda: las ramas del 2.º nivel cambian. Si sirven varios caminos (uno de cada color), se suman.',
        fichas: ['3/5 × 2/4 = 3/10', '3/10 + 3/10 = 3/5'],
      },
    ],
    ojoPaes: 'Una «y» da un resultado menor que cada probabilidad por separado. Si te sale mayor, sumaste en vez de multiplicar.',
  },
  30: {
    titulo: 'Probabilidad simple',
    notacion: 'P(A o B) = P(A) + P(B) − P(A y B)',
    ilustracion: 'probabilidad',
    resumen: 'Si todos los resultados son igual de posibles, la probabilidad es la parte del total que te sirve. El trabajo está en contar bien.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#fbbf24',
        titulo: 'Compara fracciones, no cantidades',
        texto: 'Una bolsa con 2 premios de 5 conviene más que una con 3 de 9: los premios ocupan una parte mayor.',
        fichas: ['2/5 = 40%', '3/9 ≈ 33%'],
      },
      {
        icono: 'grid-outline',
        color: '#38bdf8',
        titulo: 'Dos dados: 36 pares',
        texto: 'Cada cara del primer dado se combina con las 6 del segundo. 3-4 y 4-3 son resultados distintos.',
        fichas: ['6 × 6 = 36', 'Suma 7: 6/36'],
      },
      {
        icono: 'repeat-outline',
        color: '#a78bfa',
        titulo: '«O» y «al menos uno»',
        texto: 'En «A o B» suma los dos eventos y resta una vez lo que está en ambos. Para «al menos uno», resta de 1 el caso «ninguno».',
        fichas: ['6/12 + 4/12 − 2/12', '1 − 25/36'],
      },
    ],
    ojoPaes: 'En «A o B», si un resultado cumple los dos eventos, se cuenta una sola vez.',
  },
  31: {
    titulo: 'Probabilidad Condicional',
    notacion: 'P(A | B) = P(A ∩ B) / P(B)',
    ilustracion: 'probabilidad',
    resumen: 'Cuando ya sabes algo del resultado, el total se achica: solo cuentan los casos que cumplen lo que sabes.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'En una tabla: la fila de la condición',
        texto: 'De 16 mujeres del curso, 12 prefieren playa. Lo que ya sabes («es mujer») da el total; lo que preguntas, los favorables:',
        fichas: ['P(playa | mujer) = 12/16', 'no 12/30'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'El orden importa',
        texto: 'Los mismos 12 casos con otro total dan otra probabilidad. La condición va después de «|», «dado que» o «de los que»:',
        fichas: ['P(playa | mujer) = 12/16', 'P(mujer | playa) = 12/18'],
      },
      {
        icono: 'layers-outline',
        color: '#4ade80',
        titulo: 'Fórmula e independencia',
        texto: 'En un árbol, cada rama del 2.º nivel es una condicional. Si saber A no cambia a B, son independientes:',
        fichas: ['P(B | A) = P(A y B) ÷ P(A)', 'Independientes: P(B | A) = P(B)'],
      },
    ],
    ojoPaes: 'Antes de dividir, subraya lo que ya sabes. El error más común es dividir por todos o invertir la condición.',
  },
  32: {
    titulo: 'Permutación y Combinatoria',
    notacion: 'n! = n · (n − 1) · … · 2 · 1',
    ilustracion: 'probabilidad',
    resumen: 'Contar sin hacer la lista completa. Antes de calcular, una sola pregunta: ¿importa el orden?',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Principio multiplicativo',
        texto: 'Si eliges una cosa «y» otra, multiplicas las opciones de cada una. 3 entradas, 4 fondos y 2 postres:',
        fichas: ['3 · 4 · 2 = 24 menús'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Permutación: el orden importa',
        texto: 'Cargos, podios, claves y filas. Cada lugar tiene una opción menos que el anterior:',
        fichas: ['Foto de 4: 4! = 24', 'Podio de 8: 8 · 7 · 6 = 336'],
      },
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'Combinación: el orden no importa',
        texto: 'Grupos, comités y manos de cartas. Cuenta con orden y divide por las formas de ordenar a los elegidos:',
        fichas: ['Comité de 3 de 6: 6 · 5 · 4 ÷ 3! = 20'],
      },
    ],
    ojoPaes: 'Para saber si importa el orden, cambia a dos de lugar: si el resultado es otro, importa.',
  },
  34: {
    titulo: 'Medidas de Dispersión',
    notacion: 'σ = √[ Σ(x − x̄)² / n ]',
    ilustracion: 'probabilidad',
    resumen: 'Dos grupos pueden tener el mismo promedio y ser muy distintos. La dispersión mide cuánto se alejan los datos de la media.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#fbbf24',
        titulo: 'Rango',
        texto: 'Máximo menos mínimo. Es rápido, pero un solo dato atípico lo infla:',
        fichas: ['8, 11, 14, 17, 20 → 12', 'con un 38 → 30'],
      },
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'Varianza y desviación estándar',
        texto: 'Resta la media a cada dato, eleva al cuadrado y promedia: eso es σ². Su raíz es σ, en las unidades de los datos:',
        fichas: ['Σ(x − x̄)² = 32, n = 8', 'σ² = 4 → σ = 2'],
      },
      {
        icono: 'repeat-outline',
        color: '#4ade80',
        titulo: 'Cómo se lee σ',
        texto: 'Menor σ, grupo más homogéneo. Sumar lo mismo a todos no cambia σ; multiplicar por k la multiplica por k:',
        fichas: ['+3 a todos: σ igual', '×2 a todos: σ × 2, σ² × 4'],
      },
    ],
    ojoPaes: 'La varianza no es la desviación estándar: σ² = 9 significa σ = 3.',
  },
  35: {
    titulo: 'Distribución Binomial',
    notacion: 'P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ',
    ilustracion: 'probabilidad',
    resumen: 'Repites n veces el mismo intento, con éxito o fracaso, y cuentas los éxitos. La binomial dice qué tan probable es cada cantidad.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#4ade80',
        titulo: 'Cuándo se usa',
        texto: 'Las 4 condiciones: n intentos fijos, dos resultados, p constante e intentos independientes. Sacar sin devolver no sirve:',
        fichas: ['Penales: n = 3, p = 0,8'],
      },
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'Caminos × probabilidad de uno',
        texto: 'C(n, k) cuenta los caminos con k éxitos; cada camino vale pᵏ · (1 − p)ⁿ⁻ᵏ:',
        fichas: ['C(3, 2) = 3', '3 · 0,8² · 0,2 = 0,384'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Media y «al menos 1»',
        texto: 'En promedio hay μ = n · p éxitos. Para «al menos 1», resta de 1 el caso «ninguno»:',
        fichas: ['μ = 3 · 0,8 = 2,4', '1 − 0,2³'],
      },
    ],
    ojoPaes: 'No olvides C(n, k): sin él calculas un solo camino.',
  },
  36: {
    notacion: 'P(A) · x̄ · Z',
    titulo: 'Conclusión: Probabilidad y Estadística',
    ilustracion: 'probabilidad',
    resumen: 'Cerramos el eje. No hay temas nuevos: la clave es reconocer qué pide la pregunta y elegir la herramienta.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: '¿Qué tan probable?',
        texto: 'Una palabra del enunciado elige la herramienta:',
        fichas: ['favorables ÷ totales → P(A)', '«dado que» → P(A|B)', '¿importa el orden? → P(n,k) o C(n,k)'],
      },
      {
        icono: 'grid-outline',
        color: '#22d3ee',
        titulo: '¿Qué dicen los datos?',
        texto: 'Según lo que quieras resumir:',
        fichas: ['hay un dato extremo → mediana', '50% central → Q₁ y Q₃', 'escalas distintas → Z'],
      },
      {
        icono: 'sparkles-outline',
        color: '#f472b6',
        titulo: 'Las trampas del eje',
        texto: 'Estas tres aparecen en casi todos los ensayos:',
        fichas: ['P(A|B) ≠ P(B|A)', 'binomial sin C(n,k)', '«al menos uno» = 1 − ninguno'],
      },
    ],
    ojoPaes: 'Lee qué va después de «dado que» o «sabiendo que»: ese grupo es el nuevo total.',
  },
  46: {
    titulo: 'Distribución Normal',
    notacion: 'Z = (x − μ) / σ',
    ilustracion: 'probabilidad',
    resumen: 'Muchos datos (puntajes, estaturas, pesos) forman una campana simétrica. Con su media μ y su desviación σ se calculan porcentajes sin tablas.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#4ade80',
        titulo: 'μ y σ',
        texto: 'μ es el centro de la campana (media = mediana = moda). σ es su ancho: más σ, campana más ancha y baja:',
        fichas: ['N(60, 10): centro 60, saltos de 10'],
      },
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'Regla 68-95-99,7',
        texto: 'Cada mitad tiene 50%. Desde el centro, las franjas de 1σ valen 34%, 13,5% y 2,35%:',
        fichas: ['μ ± σ: 68%', 'μ ± 2σ: 95%', 'Más de μ + σ: 50% − 34% = 16%'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Puntaje Z',
        texto: 'Cuántos σ te separan de la media. Para comparar dos pruebas, gana el Z mayor:',
        fichas: ['(80 − 60) / 10 = 2', '|Z| > 2: inusual'],
      },
    ],
    ojoPaes: 'Si te dan la varianza σ² = 100, la desviación es σ = 10. Z usa σ, nunca σ².',
  },
  33: {
    titulo: 'Estadística Descriptiva',
    notacion: 'x̄ = (x₁ + x₂ + … + xₙ) / n',
    ilustracion: 'probabilidad',
    resumen: 'Tres números resumen una lista de datos: la media, la mediana y la moda. Cada una sirve para algo distinto.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#fbbf24',
        titulo: 'Media: repartir en partes iguales',
        texto: 'Suma todos los datos y divide por la cantidad. Para la nota que falta: promedio × cantidad = suma total.',
        fichas: ['(3 + 7 + 4 + 6 + 5) ÷ 5 = 5', '5,5 × 4 = 22'],
      },
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'Mediana: la del centro',
        texto: 'Primero ordena. Con cantidad impar es el dato del centro; con cantidad par, el promedio de los dos del centro:',
        fichas: ['2, 3, 4, 5, 5, 6, 7 → 5', '3, 4, 4, 6, 6, 7 → (4 + 6) ÷ 2'],
      },
      {
        icono: 'repeat-outline',
        color: '#4ade80',
        titulo: 'Moda y datos extremos',
        texto: 'La moda es el dato que más se repite (puede haber varias o ninguna). Un dato extremo mueve la media, pero casi no la mediana:',
        fichas: ['38, 38, 40, 40 → 38 y 40', 'Sueldos: media 1.000, mediana 500'],
      },
    ],
    ojoPaes: 'Antes de buscar la mediana, ordena los datos. Y en la media, divide por la cantidad total de datos, incluido el nuevo.',
  },
  56: {
    titulo: 'Tablas y Gráficos Estadísticos',
    notacion: 'fr = f / n    x̄ = Σ(x · f) / n',
    ilustracion: 'probabilidad',
    resumen: 'Una tabla de frecuencias ordena una lista de datos: cuántas veces aparece cada uno, qué parte del total es y cuántos van acumulados.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'f, fr y F',
        texto: 'f cuenta cuántas veces aparece cada dato (suman n). fr = f ÷ n (suman 100%). F suma las f hacia abajo y responde «k o menos»:',
        fichas: ['fr = 7 ÷ 20 = 35%', 'F = 1 + 3 + 7 = 11'],
      },
      {
        icono: 'layers-outline',
        color: '#fbbf24',
        titulo: 'Promedio desde la tabla',
        texto: 'Multiplica cada dato por su f, suma y divide por n. Dividir por la cantidad de filas es el error más común:',
        fichas: ['48 ÷ 20 = 2,4 ✓', '(0+1+2+3+4) ÷ 5 ✗'],
      },
      {
        icono: 'sparkles-outline',
        color: '#4ade80',
        titulo: 'Qué gráfico usar',
        texto: 'Barras para comparar categorías, circular para partes de un total y línea para algo que cambia en el tiempo:',
        fichas: ['Votos → barras', 'Presupuesto → circular', 'Meses → línea'],
      },
    ],
    ojoPaes: 'Antes de responder con un gráfico, lee el título de los ejes y si muestra cantidades (f) o porcentajes (fr).',
  },
  42: {
    titulo: 'Medidas de Posición',
    notacion: 'RIC = Q3 − Q1',
    ilustracion: 'probabilidad',
    resumen: 'Las medidas de posición ordenan los datos y los cortan en partes iguales para saber dónde queda cada valor: abajo, al centro o arriba.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#a78bfa',
        titulo: 'Cuartiles',
        texto: 'Ordena. Q2 es el centro (la mediana). Q1 y Q3 son el centro de la mitad de abajo y de la de arriba. Con n par, promedia los dos centrales:',
        fichas: ['5, 8, 10, 12, 15, 18, … → Q2 = 18', '4, 6, 10, 12 → Q1 = 8'],
      },
      {
        icono: 'layers-outline',
        color: '#fbbf24',
        titulo: 'Diagrama de cajón',
        texto: 'Resume 5 números: mínimo, Q1, Q2, Q3 y máximo. Cada tramo guarda el 25% de los datos; el cajón (RIC) es el 50% central:',
        fichas: ['RIC = 26 − 10 = 16', 'P25 = Q1 · P50 = Q2 · P75 = Q3'],
      },
      {
        icono: 'sparkles-outline',
        color: '#4ade80',
        titulo: 'Datos atípicos',
        texto: 'Un dato es atípico si queda fuera de los límites:',
        fichas: ['Q3 + 1,5 · RIC = 26 + 24 = 50', 'Q1 − 1,5 · RIC'],
      },
    ],
    ojoPaes: 'Q1 no es el primer dato ni el mínimo: es la mediana de la mitad de abajo. Y antes de cualquier cuartil, ordena.',
  },
  29: {
    notacion: 'P(A) = |A| / |Ω|   (0 ≤ P ≤ 1)',
    titulo: 'Conceptos Básicos de Probabilidad',
    ilustracion: 'probabilidad',
    resumen: 'Si todos los resultados tienen la misma posibilidad de salir, cuenta los que te sirven y divide por el total.',
    puntos: [
      {
        icono: 'grid-outline',
        color: '#fbbf24',
        titulo: 'Espacio muestral (Ω) completo',
        texto: 'Es la lista de todos los resultados posibles. Con dos monedas distintas el orden importa (CS y SC son dos casos separados):',
        fichas: ['Ω = {CC, CS, SC, SS}', '4 casos, no 3'],
      },
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'Evento (A) y escala de 0 a 1',
        texto: 'Un evento es el subconjunto de casos que cumplen tu condición. Imposible vale 0, mitad vale 1/2 y seguro vale 1:',
        fichas: ['Dado primo: {2, 3, 5}', 'P = 3/6 = 1/2'],
      },
      {
        icono: 'repeat-outline',
        color: '#38bdf8',
        titulo: 'El atajo del complemento',
        texto: 'Lo que ocurre más lo que NO ocurre siempre suma 1 (100%). Para «al menos uno», resta el caso «ninguno»:',
        fichas: ['P(no A) = 1 − P(A)', '35% + 65% = 100%'],
      },
    ],
    ojoPaes: 'El 1 no es primo, una probabilidad nunca supera 1, y dos monedas siempre dan 4 resultados posibles.',
  },
  40: {
    notacion: 'y = k · x    x · y = k',
    titulo: 'Proporcionalidad Directa e Inversa',
    ilustracion: 'algebra',
    resumen: 'Dos cantidades son proporcionales cuando cambian siguiendo una regla fija. Antes de calcular, decide si la relación es directa o inversa.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#22d3ee',
        titulo: 'Directa: las dos cambian igual',
        texto: 'Si una se duplica, la otra también. El cociente y ÷ x no cambia:',
        fichas: ['2 kg → $2.400', '5 kg → $6.000', '$1.200 por kg'],
      },
      {
        icono: 'repeat-outline',
        color: '#a78bfa',
        titulo: 'Inversa: una sube y la otra baja',
        texto: 'Si una se duplica, la otra se reduce a la mitad. El producto x · y no cambia:',
        fichas: ['3 personas · 8 h', '6 personas · 4 h', '= 24'],
      },
      {
        icono: 'sparkles-outline',
        color: '#fbbf24',
        titulo: 'Pasa por la unidad',
        texto: 'Calcula primero cuánto corresponde a 1 y después escala hasta lo que te piden:',
        fichas: ['6 cuadernos → $9.000', '1 → $1.500', '4 → $6.000'],
      },
    ],
    ojoPaes: 'La trampa típica es usar la regla de tres directa en un problema inverso. Si te da que con más trabajadores se tarda más, revisa: con más ayuda se termina antes.',
  },
  54: {
    notacion: 'logₐ(x) = y ↔ aʸ = x',
    titulo: 'Función Logarítmica',
    ilustracion: 'logaritmos',
    resumen: 'El logaritmo es la exponencial al revés: recibe un valor y devuelve el exponente que lo produjo. Con él se miden los sismos (Richter), el ruido (decibeles) y la acidez (pH).',
    puntos: [
      {
        icono: 'repeat-outline', color: '#22d3ee', titulo: 'Inversa de aˣ',
        texto: 'Su gráfica es el reflejo de aˣ en la recta y = x: los puntos cambian (x, y) por (y, x).',
        fichas: ['2³ = 8', 'log₂(8) = 3'],
      },
      {
        icono: 'grid-outline', color: '#fb7185', titulo: '(1, 0) y la pared x = 0',
        texto: 'Toda logarítmica pasa por (1, 0), porque a⁰ = 1. Nunca toca el eje y: solo existe para x > 0.',
        fichas: ['log(1) = 0', 'log(0) no existe'],
      },
      {
        icono: 'layers-outline', color: '#fbbf24', titulo: 'Adentro o afuera',
        texto: 'En log(x − h) + k, lo de adentro mueve la pared (asíntota x = h) y el dominio; lo de afuera solo sube o baja la curva.',
        fichas: ['log(x − 4): x > 4', 'log(x) + 3: x > 0'],
      },
    ],
    ojoPaes: 'log(x + 2) se corre a la izquierda: la pared está en x = −2, donde x + 2 vale 0. Y en la escala Richter 2 puntos más son 10² = 100 veces, no 2 veces.',
  },
  17: {
    notacion: 'f(x) = a · xⁿ',
    titulo: 'Función Potencia',
    ilustracion: 'potencias',
    resumen: 'La x está en la base y el exponente es fijo. El exponente decide la forma de la curva y a decide hacia dónde se abre: así se calculan áreas (x²), volúmenes (x³) y repartos inversos (1/x).',
    puntos: [
      {
        icono: 'grid-outline', color: '#a78bfa', titulo: 'n decide la forma',
        texto: 'n par: forma de U, simétrica respecto al eje y. n impar: forma de S, simétrica respecto al origen. n negativo: dos ramas que nunca tocan los ejes, y x ≠ 0.',
        fichas: ['x² → U', 'x³ → S', 'x⁻¹ = 1/x'],
      },
      {
        icono: 'layers-outline', color: '#fbbf24', titulo: 'a es f(1)',
        texto: 'Como 1ⁿ = 1, la curva pasa por (1, a). Si a < 0 se da vuelta; si |a| > 1 se estrecha.',
        fichas: ['f(x) = 3x²', 'f(1) = 3'],
      },
      {
        icono: 'repeat-outline', color: '#22d3ee', titulo: 'Base negativa',
        texto: 'Los − se anulan de a dos: con exponente par el resultado es positivo; con impar queda negativo.',
        fichas: ['(−2)⁴ = 16', '(−2)³ = −8'],
      },
    ],
    ojoPaes: '(−3)² = 9, pero −3² = −9: sin paréntesis, el − no se eleva. Y no confundas x² (potencia: la x en la base) con 2ˣ (exponencial: la x en el exponente).',
  },
  16: {
    notacion: 'f(x) = a · bˣ',
    titulo: 'Función Exponencial',
    ilustracion: 'potencias',
    resumen: 'La x está en el exponente: en cada paso el valor se multiplica por b, no se le suma algo. Así crecen las bacterias o el interés compuesto, y así se elimina un medicamento.',
    puntos: [
      {
        icono: 'repeat-outline', color: '#a78bfa', titulo: 'Multiplica, no suma',
        texto: 'b es por cuánto se multiplica en cada paso: divide un valor por el anterior. Si b > 1 crece; si 0 < b < 1 decrece.',
        fichas: ['1, 2, 4, 8, 16 (× 2)', '1, 3, 5, 7, 9 (+ 2)'],
      },
      {
        icono: 'layers-outline', color: '#fbbf24', titulo: 'a es el valor inicial',
        texto: 'Como b⁰ = 1, en x = 0 la función vale a: la curva corta el eje y en (0, a). Y nunca toca el eje x.',
        fichas: ['f(x) = 5 · 3ˣ', 'f(0) = 5 · 1 = 5'],
      },
      {
        icono: 'sparkles-outline', color: '#22d3ee', titulo: 'Ecuaciones: iguala las bases',
        texto: 'Escribe los dos lados como potencias de la misma base y compara los exponentes.',
        fichas: ['4ˣ = 32', '2²ˣ = 2⁵', 'x = 5/2'],
      },
    ],
    ojoPaes: 'Primero eleva y después multiplica: 5 · 3⁴ = 5 · 81 = 405, no 15⁴. Y no confundas 2ˣ (exponencial) con 2x (lineal).',
  },
  15: {
    notacion: 'f(x) = ax² + bx + c',
    titulo: 'Función Cuadrática',
    ilustracion: 'algebra',
    resumen: 'Su gráfico es una parábola: una curva que sube y baja (o baja y sube) con un punto de vuelta, el vértice. Aparece en lanzamientos, áreas máximas y ganancias.',
    puntos: [
      {
        icono: 'layers-outline', color: '#a78bfa', titulo: 'a decide hacia dónde abre',
        texto: 'Si a > 0 abre hacia arriba (∪) y el vértice es un mínimo. Si a < 0 abre hacia abajo (∩) y el vértice es un máximo. a es el número de x², esté donde esté.',
        fichas: ['2x² − 3 → ∪', '4 − x² → ∩'],
      },
      {
        icono: 'repeat-outline', color: '#f472b6', titulo: 'El vértice: −b/2a',
        texto: 'La x del vértice es −b/2a; su altura se obtiene reemplazando en f(x). Por ahí pasa el eje de simetría.',
        fichas: ['x² − 6x + 5', 'xᵥ = −(−6)/2 = 3', 'f(3) = −4'],
      },
      {
        icono: 'grid-outline', color: '#fbbf24', titulo: 'Cortes con los ejes',
        texto: 'Con el eje y siempre en (0, c). Con el eje x, donde f(x) = 0: los dos cortes quedan a la misma distancia del eje.',
        fichas: ['(0, 5)', 'x = 1 y x = 5, eje x = 3'],
      },
    ],
    ojoPaes: 'El error más común es el doble negativo: si b = −6, entonces −b = +6. Y no confundas c (corte con el eje y) con el vértice.',
  },
  14: {
    notacion: 'f(x) = mx + n',
    titulo: 'Función Lineal',
    ilustracion: 'algebra',
    resumen: 'Una regla que recibe un número x y entrega f(x), cambiando siempre lo mismo por cada 1 que sube x. Su gráfico es una recta.',
    puntos: [
      {
        icono: 'repeat-outline', color: '#a78bfa', titulo: 'm: lo que se repite',
        texto: 'La pendiente m es cuánto cambia f(x) cada vez que x sube 1. Si m es positiva la recta sube; si es negativa, baja; si es 0, queda horizontal.',
        fichas: ['Taxi: $300 por km', 'm = 300'],
      },
      {
        icono: 'layers-outline', color: '#fbbf24', titulo: 'n: el valor inicial',
        texto: 'n es lo que vale la función cuando x = 0: el monto fijo o el punto de partida. Ahí la recta corta el eje vertical.',
        fichas: ['f(x) = 300x + 700', 'f(0) = 700 = n'],
      },
      {
        icono: 'sparkles-outline', color: '#22d3ee', titulo: 'Evaluar: reemplaza x',
        texto: 'Para saber cuánto vale con un x dado, reemplaza y calcula. Si n = 0 la recta pasa por el origen (lineal); si no, es afín.',
        fichas: ['f(4) = 300 · 4 + 700', '= 1.200 + 700 = 1.900'],
      },
    ],
    ojoPaes: 'No confundas m con n: m multiplica a la x (cambia con x) y n es el número suelto. En una tabla, m es el salto cuando x sube 1 y n es el valor en x = 0.',
  },
  13: {
    notacion: 'x + 3 < 8  →  x < 5',
    titulo: 'Inecuaciones',
    ilustracion: 'algebra',
    resumen: 'Una inecuación compara con <, >, ≤ o ≥. No tiene una sola respuesta: tiene un rango de valores que cumplen el límite.',
    puntos: [
      {
        icono: 'layers-outline', color: '#a78bfa', titulo: 'El borde: ¿cuenta o no?',
        texto: 'Con < o > el borde no cumple y se marca ○. Con ≤ o ≥ sí cumple y se marca ●. «Como máximo» es ≤ y «al menos» es ≥.',
        fichas: ['x < 3 → ○ en 3', 'x ≤ 3 → ● en 3'],
      },
      {
        icono: 'repeat-outline', color: '#22d3ee', titulo: 'Despeja como en una ecuación',
        texto: 'Sumar o restar lo mismo a ambos lados no cambia el signo. Dividir por un positivo tampoco.',
        fichas: ['2x + 3 < 9', '2x < 6', 'x < 3'],
      },
      {
        icono: 'sparkles-outline', color: '#fbbf24', titulo: 'Negativo: da vuelta el signo',
        texto: 'Si multiplicas o divides por un número negativo, < pasa a > y ≤ pasa a ≥.',
        fichas: ['−2x < 10', 'x > −5'],
      },
    ],
    ojoPaes: 'Si x cuenta cosas enteras y te da x ≤ 4,5, la respuesta es 4. Comprueba siempre con un número de prueba.',
  },
  12: {
    notacion: 'ax² + bx + c = 0',
    titulo: 'Ecuaciones Cuadráticas',
    ilustracion: 'algebra',
    resumen: 'Busca los valores de x que hacen que la expresión valga cero. El número que acompaña a x², llamado a, debe ser distinto de cero.',
    puntos: [
      {
        icono: 'grid-outline', color: '#a78bfa', titulo: 'Primero deja cero a un lado',
        texto: 'Si un terreno mide x por x + 2 y su área es 24, multiplica los lados y resta 24 a ambos lados. Después ubica a, b y c con su signo.',
        fichas: ['x(x + 2) = 24', 'x² + 2x = 24', 'x² + 2x − 24 = 0'],
      },
      {
        icono: 'layers-outline', color: '#22d3ee', titulo: 'Si puedes, factoriza',
        texto: 'Un producto vale cero si al menos uno de sus factores vale cero. Prueba cada factor por separado.',
        fichas: ['(x − 2)(x − 3) = 0', 'x = 2 o x = 3'],
      },
      {
        icono: 'repeat-outline', color: '#fbbf24', titulo: 'Usa la fórmula general si hace falta',
        texto: 'Δ = b² − 4ac indica cuántas raíces reales hay. Si Δ es positivo, usa + y − por separado en la fórmula.',
        fichas: ['x = (−b ± √Δ)/(2a)', 'x² − 9 = 0 → Δ = 36', 'x = (0 ± 6)/2 = ±3'],
      },
    ],
    ojoPaes: 'Si Δ es cero hay una raíz repetida. Si Δ es negativo no hay raíces reales. En un problema de medidas, comprueba cuáles tienen sentido.',
  },
  11: {
    notacion: '(x, y)',
    titulo: 'Sistemas de ecuaciones 2×2',
    ilustracion: 'algebra',
    resumen: 'Buscas dos números que cumplan dos datos a la vez. Por ejemplo, cuántas manzanas y peras hay si juntas son 8 y se canjean por 13 fichas.',
    puntos: [
      {
        icono: 'layers-outline', color: '#a78bfa', titulo: 'Traduce cada dato',
        texto: 'Llama x a las manzanas e y a las peras. Cada manzana vale 2 fichas y cada pera vale 1.',
        fichas: ['x + y = 8', '2x + y = 13'],
      },
      {
        icono: 'repeat-outline', color: '#22d3ee', titulo: 'Deja una sola letra',
        texto: 'Resta las filas y desaparece y. También puedes reemplazar una letra despejada o igualar dos expresiones que valen lo mismo.',
        fichas: ['(2x + y) − (x + y)', '13 − 8 = 5', 'x = 5'],
      },
      {
        icono: 'sparkles-outline', color: '#fbbf24', titulo: 'Comprueba los dos datos',
        texto: 'Si x vale 5, quedan 3 peras. En el gráfico, la pareja que cumple ambas condiciones está en el cruce.',
        fichas: ['5 + 3 = 8', '2 × 5 + 3 = 13'],
      },
    ],
    ojoPaes: 'Si las rectas son paralelas distintas, no hay solución. Si son la misma recta, hay infinitas.',
  },
  10: {
    notacion: '3x + 4 = 19',
    titulo: 'Ecuaciones Lineales',
    ilustracion: 'algebra',
    resumen: 'Una ecuación es una igualdad con un número escondido (x). Resolverla es encontrar el valor de x que hace verdadera la igualdad.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'Una ecuación es una balanza',
        texto: 'Los dos lados pesan lo mismo. Si quitas algo de un lado, quítalo también del otro para que siga en equilibrio:',
        fichas: ['3x + 4 = 19', '− 4 a los dos lados', '3x = 15'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Despeja con la operación inversa',
        texto: 'Para deshacer una suma, resta; para deshacer una multiplicación, divide. Siempre en los dos lados:',
        fichas: ['3x = 15', '÷ 3 a los dos lados', 'x = 5'],
      },
      {
        icono: 'sparkles-outline',
        color: '#22d3ee',
        titulo: 'Comprueba tu respuesta',
        texto: 'Reemplaza x en la ecuación original. Si los dos lados dan lo mismo, está bien:',
        fichas: ['3 · 5 + 4', '=', '19 ✓'],
      },
    ],
    ojoPaes: 'Al «pasar» un número al otro lado cambia su operación: +4 pasa como −4. Y si al final queda algo falso como 3 = 8, la ecuación no tiene solución.',
  },
  9: {
    notacion: '3x + 2x = 5x',
    titulo: 'Expresiones Algebraicas',
    ilustracion: 'algebra',
    resumen: 'Una expresión algebraica mezcla números, letras y operaciones. La letra es un número que todavía no conoces o que puede cambiar.',
    puntos: [
      {
        icono: 'layers-outline',
        color: '#a78bfa',
        titulo: 'Las partes de una expresión',
        texto: 'Si una entrada cuesta x y pagas 4 entradas más un cargo fijo de 7, el total es 4x + 7. Cada pieza tiene nombre:',
        fichas: ['x → variable', '4 → coeficiente', '7 → constante'],
      },
      {
        icono: 'grid-outline',
        color: '#22d3ee',
        titulo: 'Solo se juntan los semejantes',
        texto: 'Piensa en x como una barra y en x² como un cuadrado: solo se cuentan juntas las piezas iguales. Se suman los números y la letra queda igual:',
        fichas: ['3x + 5x = 8x', 'x + x² no se junta', '2x + 3 no se junta'],
      },
      {
        icono: 'repeat-outline',
        color: '#fbbf24',
        titulo: 'Paréntesis: a todos y con signo',
        texto: 'El número de afuera multiplica a cada término de adentro. Un menos antes del paréntesis cambia todos los signos:',
        fichas: ['3(x + 4) = 3x + 12', '−(x − 2) = −x + 2'],
      },
    ],
    ojoPaes: 'x es lo mismo que 1x: 4x − x = 3x, no 4. Y x² no se suma con x: son términos distintos.',
  },
};

const RACIONALES: ActividadCompletarPaso = {
  id: 'l3-racionales',
  tipo: 'completar-paso',
  titulo: 'Números Racionales',
  intro: {
    tipo: 'racionales',
    texto: 'La mitad de esta tira de papel está pintada. Dóblala por la mitad dos veces y mira qué pasa con la parte pintada.',
    conclusion:
      'Al doblar, las partes se duplican y las partes pintadas también: 1/2 = 2/4 = 4/8. Son fracciones equivalentes, la misma porción escrita con piezas más chicas.',
  },
  contexto: 'Para comparar o sumar fracciones, primero hay que tener piezas del mismo tamaño.',
  pizarra: ['Equivalentes: 1/2 = 2/4 = 4/8', 'Sumar: primero el mismo denominador', 'Dividir: ¿cuántas veces cabe?'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'racionales-vasos',
      insignia: 'Paso 1 · Comparar',
      sinPizarra: true,
      pregunta: 'El vaso A está a 3/4 y el vaso B a 2/3. Pon las mismas marcas en los dos vasos y decide cuál tiene más.',
      etiquetaBoton: 'Compáralos con las marcas',
      metodo: 'Busca una cantidad de marcas que sirva para los dos vasos: un número que se pueda dividir por 4 y también por 3.',
      explicacion: 'Con 12 marcas: 3/4 = 9/12 y 2/3 = 8/12. Como 9 > 8, el vaso A tiene más.',
    },
    {
      tipo: 'escena',
      escena: 'racionales-romper',
      insignia: 'Paso 2 · Sumar',
      sinPizarra: true,
      pregunta: 'Suma 1/2 + 1/3. Rompe las dos piezas en trozos del mismo tamaño y cuenta.',
      etiquetaBoton: 'Rompe las piezas',
      metodo: 'El tamaño tiene que servir para las dos piezas: un medio y un tercio se tienen que poder armar exacto con él.',
      explicacion: '1/2 = 3/6 y 1/3 = 2/6, así que 1/2 + 1/3 = 5/6. No es 2/5: eso es incluso menos que 1/2.',
    },
    {
      tipo: 'escena',
      escena: 'racionales-fraccion-de',
      insignia: 'Paso 3 · Fracción de un total',
      sinPizarra: true,
      pregunta: 'En un curso de 30 alumnos, 2/5 llegan en bus. Separa al curso y marca a los que llegan en bus.',
      etiquetaBoton: 'Sepáralos en grupos',
      metodo: 'El denominador (5) dice en cuántos grupos iguales separar; el numerador (2), cuántos de esos grupos tomar.',
      explicacion: '30 ÷ 5 = 6 alumnos por grupo; 2 grupos son 12 alumnos. 2/5 de 30 = 12.',
    },
    {
      tipo: 'escena',
      escena: 'racionales-jarra',
      insignia: 'Paso 4 · Dividir',
      sinPizarra: true,
      pregunta: 'Una jarra tiene 2 litros. ¿Cuántos vasos de 1/3 de litro se pueden servir? Sírvelos.',
      etiquetaBoton: 'Sirve los vasos',
      metodo: 'Dividir por 1/3 es preguntar cuántas veces cabe 1/3 en el total.',
      explicacion: 'En 1 litro caben 3 vasos de 1/3, así que en 2 litros caben 2 · 3 = 6. Por eso 2 ÷ 1/3 = 2 · 3 = 6.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 5 · Aplicar',
      pregunta: 'Una cinta de 6 metros se corta en trozos de 3/4 de metro. ¿Cuántos trozos salen?',
      respuesta: 8,
      pistas: [
        { valor: 4, texto: 'Eso es 3/4 de 6 (multiplicaste). La pregunta es cuántas veces cabe 3/4 en 6: es una división.' },
        { valor: 24, texto: 'Multiplicaste por 4, pero cada trozo mide 3 cuartos, no uno. Divide también por 3.' },
        { valor: 2, texto: 'Dividiste 6 por 3. Cada trozo mide 3/4: dividir por 3/4 es multiplicar por 4/3.' },
      ],
      metodo: 'Calcula cuántas veces cabe 3/4 en 6: divide 6 por 3/4, es decir, multiplica 6 por el inverso (4/3).',
      explicacion: '6 ÷ 3/4 = 6 · 4/3 = 24/3 = 8 trozos.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · sin apoyo',
      sinPizarra: true,
      pregunta: 'En un curso de 60 alumnos, 2/5 prefieren fútbol y 1/3 del resto prefiere básquetbol. ¿Cuántos prefieren básquetbol?',
      respuesta: 12,
      pistas: [
        { valor: 20, texto: 'Calculaste 1/3 de 60, pero es 1/3 del resto: primero descuenta a los que prefieren fútbol.' },
        { valor: 24, texto: 'Esos son los que prefieren fútbol. Falta el resto y su tercio.' },
        { valor: 36, texto: 'Ese es el resto. Ahora calcula 1/3 de ese resto.' },
      ],
      metodo: 'Calcula primero a los de fútbol, réstalos para tener el resto, y saca 1/3 de ese resto.',
      explicacion: '2/5 de 60 = 24. El resto es 60 − 24 = 36, y 1/3 de 36 = 12 alumnos.',
    },
  ],
  grafico: 'racionales-reglas',
  cierre:
    'Para comparar o sumar fracciones, primero piezas del mismo tamaño. «Una fracción de» se calcula dividiendo por el denominador y multiplicando por el numerador. Y dividir es preguntar cuántas veces cabe.',
};

/** Actividad de cada lección, por id de `teoria`. */
const OPERATORIA: ActividadCompletarPaso = {
  id: 'l49-operatoria',
  tipo: 'completar-paso',
  titulo: 'Operatoria combinada',
  intro: {
    tipo: 'operatoria-lapices',
    texto: 'Hay 2 lápices sueltos y 3 cajas con 4 lápices. Calcula 2 + 3 × 4 de las dos formas y decide cuál cuenta bien los lápices.',
    conclusion:
      'Calculando de izquierda a derecha da 20, pero en el dibujo hay 14 lápices: primero se arman las cajas (3 × 4 = 12) y después se suman los 2 sueltos. Por eso la multiplicación va antes que la suma.',
  },
  contexto: 'En cada expresión, decide qué operación corresponde resolver primero.',
  pizarra: ['1 · Paréntesis', '2 · Potencias y raíces', '3 · × ÷ de izquierda a derecha', '4 · + − de izquierda a derecha'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'operatoria-colapsar-a',
      insignia: 'Paso 1 · Paréntesis y potencia',
      sinPizarra: true,
      pregunta: 'Resuelve 18 − 2 × (3² − 5) tocando, una por una, la operación que va primero.',
      etiquetaBoton: 'Resuélvelo tocando',
      metodo: 'Empieza dentro del paréntesis y, adentro, por la potencia. Después la multiplicación y al final la resta.',
      explicacion: '3² = 9; 9 − 5 = 4; 2 × 4 = 8; 18 − 8 = 10.',
    },
    {
      tipo: 'escena',
      escena: 'operatoria-colapsar-b',
      insignia: 'Paso 2 · Izquierda a derecha',
      sinPizarra: true,
      pregunta: 'Resuelve 30 ÷ 6 × 3 + 1. ¿Cuál va primero cuando la división y la multiplicación están juntas?',
      etiquetaBoton: 'Resuélvelo tocando',
      metodo: '× y ÷ tienen la misma prioridad: se resuelven en el orden en que aparecen, de izquierda a derecha. La suma va al final.',
      explicacion: '30 ÷ 6 = 5; 5 × 3 = 15; 15 + 1 = 16. Si se multiplica primero (6 × 3 = 18) da 30 ÷ 18, que es otro número.',
    },
    {
      tipo: 'escena',
      escena: 'operatoria-signo',
      insignia: 'Paso 3 · Signo y potencia',
      sinPizarra: true,
      pregunta: 'En −3² y en (−3)², marca lo que eleva el cuadrado.',
      etiquetaBoton: 'Marca la base',
      metodo: 'El exponente eleva solo lo que tiene pegado. Un paréntesis mete todo lo de adentro en la base, también el signo.',
      explicacion: '−3² = −(3 · 3) = −9, porque el cuadrado solo alcanza al 3. En cambio (−3)² = (−3) · (−3) = 9.',
    },
    {
      tipo: 'escena',
      escena: 'operatoria-parentesis',
      insignia: 'Paso 4 · Poner paréntesis',
      sinPizarra: true,
      pregunta: 'Sin paréntesis, 2 + 3 × 4 − 1 da 13. Pon un paréntesis para que dé 19.',
      etiquetaBoton: 'Pon el paréntesis',
      metodo: 'Para llegar a 19 hace falta un número más grande antes de restar 1. ¿Qué pasa si la suma se hace antes de multiplicar?',
      explicacion: '(2 + 3) × 4 − 1 = 5 × 4 − 1 = 20 − 1 = 19. El paréntesis cambia qué se calcula primero.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 5 · Con raíz',
      pregunta: 'Calcula 3 − 2 × √36.',
      respuesta: -9,
      pistas: [
        { valor: 6, texto: 'Restaste 3 − 2 primero. La multiplicación va antes que la resta: calcula 2 × √36.' },
        { valor: 15, texto: 'Revisa el signo: 3 − 12 queda bajo cero.' },
        { valor: -69, texto: '√36 no es 36: busca el número que multiplicado por sí mismo da 36.' },
      ],
      metodo: 'Primero la raíz, después la multiplicación y al final la resta.',
      explicacion: '√36 = 6. Entonces 3 − 2 × 6 = 3 − 12 = −9.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      sinPizarra: true,
      pregunta: 'Compras 3 entradas de $2.000 y te descuentan $500 del total. ¿Cuántos pesos pagas?',
      respuesta: 5500,
      pistas: [
        { valor: 4500, texto: 'Descontaste $500 a cada entrada. El descuento es una sola vez, al total.' },
        { valor: 6500, texto: 'El descuento se resta, no se suma: 6.000 − 500.' },
      ],
      metodo: 'Escribe la expresión: 3 × 2.000 − 500. Primero la multiplicación y después la resta.',
      explicacion: '3 × 2.000 − 500 = 6.000 − 500 = 5.500 pesos.',
    },
  ],
  grafico: 'operatoria-piramide',
  cierre: 'Resuelve los grupos desde dentro. En cada grupo, primero potencias y raíces, después × ÷ y al final + −; las operaciones del mismo nivel, de izquierda a derecha.',
};

const PORCENTAJES: ActividadCompletarPaso = {
  id: 'l37-porcentajes',
  tipo: 'completar-paso',
  titulo: 'Porcentajes',
  intro: {
    tipo: 'porcentaje-pintar',
    texto: 'La grilla tiene 100 cuadritos y vale $20.000. Pinta el 25 % arrastrando el dedo.',
    conclusion:
      'Cada cuadrito es 1 %, así que 25 % son 25 de cada 100: un cuarto de la grilla. Un cuarto de $20.000 son $5.000. Un porcentaje siempre es una parte de 100.',
  },
  contexto: 'Antes de calcular, identifica la base (el 100 %) y si se pide la parte o el total final.',
  pizarra: ['Descuento de p % → pagas (100 − p) %', 'Aumento de p % → pagas (100 + p) %', 'Variación: cambio ÷ valor inicial'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'porcentajes-portal-descuento',
      insignia: 'Paso 1 · Descuento',
      sinPizarra: true,
      pregunta: 'Una mochila cuesta $30.000 y tiene 20 % de descuento. Elige el portal que convierte el precio en lo que pagas.',
      etiquetaBoton: 'Elige el portal',
      metodo: 'Si te descuentan el 20 %, no pagas el 100 % sino lo que queda. ¿Qué porcentaje del precio queda?',
      explicacion: 'Pagas el 80 %: $30.000 × 0,8 = $24.000. El 20 % ($6.000) es lo que te descuentan.',
    },
    {
      tipo: 'escena',
      escena: 'porcentajes-portal-iva',
      insignia: 'Paso 2 · Aumento (IVA)',
      sinPizarra: true,
      pregunta: 'Un notebook cuesta $200.000 neto. Elige el portal que le agrega el 19 % de IVA.',
      etiquetaBoton: 'Elige el portal',
      metodo: 'Con IVA pagas el neto completo (100 %) más el 19 %. ¿Por cuánto se multiplica?',
      explicacion: 'Pagas el 119 %: $200.000 × 1,19 = $238.000. El IVA solo son $38.000.',
    },
    {
      tipo: 'escena',
      escena: 'porcentajes-portal-neto',
      insignia: 'Paso 3 · Sacar el IVA',
      sinPizarra: true,
      pregunta: 'Una boleta dice $119.000 con IVA incluido. Elige el portal que devuelve el precio neto.',
      etiquetaBoton: 'Elige el portal',
      metodo: 'El precio con IVA se obtuvo multiplicando el neto por 1,19. Para volver atrás hay que deshacer esa multiplicación.',
      explicacion: '$119.000 ÷ 1,19 = $100.000. Restar el 19 % al total da $96.390, porque ese 19 % se calcularía sobre una base equivocada.',
    },
    {
      tipo: 'escena',
      escena: 'porcentajes-base',
      insignia: 'Paso 4 · Variación',
      sinPizarra: true,
      pregunta: 'El pasaje subió de $500 a $600. ¿En qué porcentaje subió? Elige qué precio es el 100 %.',
      etiquetaBoton: 'Elige la base',
      metodo: 'La variación compara el cambio con lo que había antes. La base es el valor inicial.',
      explicacion: 'Subió $100. Sobre la base de $500: 100 ÷ 500 = 0,2 = 20 %.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 5 · Parte de un total',
      pregunta: 'En un curso de 40 estudiantes, 10 usan lentes. ¿Qué porcentaje del curso usa lentes?',
      respuesta: 25,
      pistas: [
        { valor: 10, texto: '10 es la cantidad de estudiantes, no el porcentaje. Compara 10 con el total de 40.' },
        { valor: 4, texto: 'Dividiste 40 ÷ 10. La parte va arriba: 10 de 40.' },
        { valor: 40, texto: '40 es el total del curso. Calcula qué parte de 40 son 10.' },
      ],
      metodo: 'Divide la parte por el total y multiplica por 100.',
      explicacion: '10 ÷ 40 = 1/4 = 0,25 = 25 % del curso.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      sinPizarra: true,
      pregunta: 'Una polera de $25.000 tiene 20 % de descuento. Si pagas con tarjeta, se cobra un recargo de 4 % sobre el precio rebajado. ¿Cuántos pesos pagas con tarjeta?',
      respuesta: 20800,
      pistas: [
        { valor: 21000, texto: 'Restaste 20 % y sumaste 4 % sobre el mismo $25.000. El recargo se calcula sobre el precio rebajado.' },
        { valor: 20000, texto: 'Ese es el precio con descuento. Falta el recargo de 4 % por pagar con tarjeta.' },
        { valor: 19200, texto: 'El recargo se suma, no se resta.' },
      ],
      metodo: 'Primero el descuento (× 0,8) y después el recargo sobre ese resultado (× 1,04).',
      explicacion: '$25.000 × 0,8 = $20.000; $20.000 × 1,04 = $20.800.',
    },
  ],
  grafico: 'porcentajes-factores',
  cierre:
    'Antes de calcular, identifica la base (el 100 %). Un descuento multiplica por menos de 1, un aumento por más de 1, para volver atrás se divide, y la variación se compara siempre con el valor inicial.',
};

const PORCENTAJES_SUCESIVOS: ActividadCompletarPaso = {
  id: 'l51-porcentajes-sucesivos',
  tipo: 'completar-paso',
  titulo: 'Porcentajes Sucesivos',
  intro: {
    tipo: 'sucesivos-fotocopia',
    texto: 'Saca una copia del dibujo al 80 % y después una copia de esa copia al 90 %. ¿El resultado mide el 70 % del original?',
    conclusion:
      'Quedó en 72 %, no en 70 %: el 90 % se aplicó sobre la copia, que ya medía 80 %. Los porcentajes sucesivos no se suman: se multiplican sus factores, 0,8 · 0,9 = 0,72.',
  },
  contexto: 'Cada variación se aplica sobre el valor que va quedando: se multiplican factores.',
  pizarra: ['Aumento de p % → × (1 + p/100)', 'Descuento de p % → × (1 − p/100)', 'Factores en cadena: se multiplican'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'sucesivos-sube-baja',
      insignia: 'Paso 1 · Sube y baja',
      sinPizarra: true,
      pregunta: 'Un producto de $100 sube 20 % y después baja 20 %. Predice, arma el gráfico y explica el resultado.',
      etiquetaBoton: 'Arma el gráfico',
      metodo: 'Cada 20 % se calcula sobre el precio que había en ese momento: la subida sobre $100 y la bajada sobre $120.',
      explicacion: '$100 × 1,2 = $120; $120 × 0,8 = $96. Subir y bajar el mismo porcentaje deja el precio más abajo: 1,2 · 0,8 = 0,96.',
    },
    {
      tipo: 'escena',
      escena: 'sucesivos-cadena',
      insignia: 'Paso 2 · Cadena de factores',
      sinPizarra: true,
      pregunta: 'Un precio P tiene un descuento de 15 % y después un aumento de 10 %. Arma la cadena con el factor de cada evento.',
      etiquetaBoton: 'Arma la cadena',
      metodo: 'El factor es el porcentaje que queda: un descuento de 15 % deja el 85 %, y un aumento de 10 % deja el 110 %.',
      explicacion: 'P × 0,85 × 1,1 = P × 0,935. Queda el 93,5 %: en total baja 6,5 %, no 5 %.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Batería',
      visual: 'sucesivos-equivalente',
      pregunta: 'Tu celular parte con 100 % de batería. En la mañana gastas 20 % y en la tarde la mitad de lo que quedaba. ¿Qué porcentaje gastaste en total?',
      respuesta: 60,
      pistas: [
        { valor: 70, texto: 'Sumaste 20 + 50, pero el 50 % se aplica sobre lo que quedaba (80 %), no sobre el 100 %.' },
        { valor: 40, texto: '40 % es la batería que te queda. La pregunta es cuánto gastaste.' },
        { valor: 50, texto: 'La mitad de lo que quedaba no es el 50 % del total: en la tarde quedaba 80 %.' },
      ],
      metodo: 'Después de la mañana queda 80 %. Calcula la mitad de ese 80 % y suma lo gastado en los dos momentos.',
      explicacion: 'En la mañana gastas 20 % (queda 80 %) y en la tarde la mitad de 80 % = 40 %. En total gastaste 20 % + 40 % = 60 %.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Dos descuentos',
      visual: 'sucesivos-boleta',
      pregunta: 'Una bicicleta cuesta $50.000. Tiene 20 % de descuento y, con tarjeta, 10 % extra sobre el precio rebajado. ¿Cuántos pesos pagas?',
      respuesta: 36000,
      pistas: [
        { valor: 35000, texto: 'Sumaste 20 % + 10 % = 30 % sobre $50.000. El 10 % extra se calcula sobre el precio ya rebajado.' },
        { valor: 40000, texto: 'Ese es el precio con el primer descuento. Falta el 10 % extra.' },
        { valor: 14000, texto: 'Eso es lo que te descuentan en total. La pregunta es cuánto pagas.' },
      ],
      metodo: 'Multiplica por el factor de cada descuento, uno después del otro: × 0,8 y × 0,9.',
      explicacion: '$50.000 × 0,8 = $40.000; $40.000 × 0,9 = $36.000.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      sinPizarra: true,
      pregunta: 'Un arriendo de $100.000 sube 10 % el primer año y vuelve a subir 10 % el segundo año. ¿Cuántos pesos cuesta al final del segundo año?',
      respuesta: 121000,
      pistas: [
        { valor: 120000, texto: 'Sumaste 10 % + 10 % = 20 %. La segunda subida se calcula sobre el arriendo del primer año.' },
        { valor: 110000, texto: 'Ese es el arriendo del primer año. Falta la subida del segundo año.' },
      ],
      metodo: 'Multiplica por 1,1 dos veces: la segunda subida se aplica sobre el valor del primer año.',
      explicacion: '$100.000 × 1,1 = $110.000; $110.000 × 1,1 = $121.000. Subió 21 % en total, no 20 %.',
    },
  ],
  grafico: 'sucesivos-reglas',
  cierre:
    'En porcentajes sucesivos no se suman los porcentajes: cada variación se aplica sobre lo que va quedando, así que se multiplican los factores. El factor total dice cuánto queda.',
};

const POTENCIAS: ActividadCompletarPaso = {
  id: 'l38-potencias',
  tipo: 'completar-paso',
  titulo: 'Potencias',
  intro: {
    tipo: 'potencias-arbol',
    texto: 'Un mensaje en cadena: cada persona que lo recibe se lo reenvía a 2 más. Reenvíalo 4 veces y cuenta cuántas personas lo reciben al final.',
    conclusion:
      'En la cuarta generación hay 2 · 2 · 2 · 2 = 2⁴ = 16 personas, no 2 × 4 = 8. Una potencia multiplica la base por sí misma tantas veces como dice el exponente.',
  },
  contexto: 'Una potencia es una multiplicación repetida: las propiedades salen de contar factores.',
  pizarra: ['aⁿ · aᵐ = aⁿ⁺ᵐ', 'aⁿ ÷ aᵐ = aⁿ⁻ᵐ', 'a⁰ = 1 · a⁻ⁿ = 1/aⁿ'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'potencias-cancelar',
      insignia: 'Paso 1 · Juntar y cancelar',
      sinPizarra: true,
      pregunta: 'Simplifica (3⁴ · 3²) ÷ 3³. Despliega cada potencia en factores y cancela los de abajo con los de arriba.',
      etiquetaBoton: 'Despliega y cancela',
      metodo: 'Despliega: 3⁴ son cuatro 3 multiplicados. Junta los de arriba y después cancela cada 3 de abajo con uno de arriba.',
      explicacion: 'Arriba hay 4 + 2 = 6 factores y abajo 3. Al cancelar quedan 6 − 3 = 3: (3⁴ · 3²) ÷ 3³ = 3³ = 27.',
    },
    {
      tipo: 'escena',
      escena: 'potencias-escalera',
      insignia: 'Paso 2 · Exponente cero y negativo',
      sinPizarra: true,
      pregunta: 'Baja la escalera: 2³ = 8, 2² = 4, 2¹ = 2… Cada escalón divide por 2. ¿Cuánto valen 2⁰, 2⁻¹, 2⁻² y 2⁻³?',
      etiquetaBoton: 'Baja la escalera',
      metodo: 'Bajar un escalón es dividir el valor anterior por 2. Sigue el patrón aunque el exponente sea 0 o negativo.',
      explicacion: '2⁰ = 2 ÷ 2 = 1; 2⁻¹ = 1/2; 2⁻² = 1/4; 2⁻³ = 1/8. Un exponente negativo da el inverso: 2⁻³ = 1/2³, no −8.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Potencia de potencia',
      pregunta: 'Calcula (2³)².',
      respuesta: 64,
      pistas: [
        { valor: 32, texto: 'Sumaste los exponentes (2⁵). Aquí 2³ se repite 2 veces: 2³ · 2³, que son 3 + 3 factores de 2.' },
        { valor: 12, texto: 'Multiplicaste la base por los exponentes. (2³)² es 2³ multiplicado por sí mismo.' },
        { valor: 36, texto: 'Elevaste 6 al cuadrado. Primero 2³ = 8, y después 8².' },
      ],
      metodo: '(2³)² = 2³ · 2³. Cuenta cuántos factores de 2 hay en total.',
      explicacion: '(2³)² = 2³ · 2³ = 2⁶ = 64. En una potencia de potencia se multiplican los exponentes: 3 · 2 = 6.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Crecimiento',
      visual: 'potencias-bacterias',
      pregunta: 'Un cultivo parte con 3 bacterias y se duplica cada hora. ¿Cuántas bacterias hay al cabo de 4 horas?',
      respuesta: 48,
      pistas: [
        { valor: 24, texto: 'Calculaste 3 × 2 × 4. Duplicar 4 veces es multiplicar por 2 cuatro veces: 2⁴.' },
        { valor: 81, texto: 'Calculaste 3⁴. Lo que se repite es el × 2, no el 3.' },
        { valor: 16, texto: 'Eso es 2⁴. Falta multiplicar por las 3 bacterias del comienzo.' },
      ],
      metodo: 'Multiplica la cantidad inicial (3) por 2⁴: duplicar 4 veces seguidas.',
      explicacion: '3 · 2⁴ = 3 · 16 = 48 bacterias.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      sinPizarra: true,
      pregunta: 'Si 2³ + 2³ = 2ⁿ, ¿cuánto vale n?',
      respuesta: 4,
      pistas: [
        { valor: 6, texto: 'Sumaste los exponentes, pero eso solo vale al multiplicar. Calcula 2³ + 2³ y busca qué potencia de 2 da ese número.' },
        { valor: 9, texto: 'Multiplicaste los exponentes. Calcula primero 2³ + 2³ = 8 + 8.' },
        { valor: 16, texto: '16 es el resultado de la suma. La pregunta es el exponente: 2 elevado a qué da 16.' },
      ],
      metodo: 'Las propiedades no sirven para sumar. Calcula la suma y escríbela como potencia de 2.',
      explicacion: '2³ + 2³ = 8 + 8 = 16 = 2⁴, así que n = 4. También: 2³ + 2³ = 2 · 2³ = 2⁴.',
    },
  ],
  grafico: 'potencias-propiedades',
  cierre:
    'Una potencia repite la base como factor. Al multiplicar se suman exponentes, al dividir se restan, en una potencia de potencia se multiplican, y bajar un exponente divide por la base. Las propiedades no sirven para sumar.',
};

const RAICES_ENESIMAS: ActividadCompletarPaso = {
  id: 'l50-raices-enesimas',
  tipo: 'completar-paso',
  titulo: 'Raíces Enésimas',
  intro: {
    tipo: 'raices-cubo',
    texto: 'Tienes 64 piezas. Agranda el cuadrado y el cubo hasta usar exactamente las 64 en cada uno.',
    conclusion:
      'Con 64 piezas el cuadrado tiene lado 8 (8² = 64) y el cubo arista 4 (4³ = 64). Por eso √64 = 8 y ∛64 = 4: la raíz deshace una potencia, y el índice dice cuál.',
  },
  contexto: 'Una raíz busca la base: ⁿ√a = b significa que bⁿ = a.',
  pizarra: ['ⁿ√a = b  ⇔  bⁿ = a', 'Índice impar: conserva el signo', 'a^(m/n) = ⁿ√(aᵐ)'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'raices-rueda',
      insignia: 'Paso 1 · Raíces de negativos',
      sinPizarra: true,
      pregunta: 'Usa la rueda para probar candidatos: ¿qué número al cubo da −8? ¿Y cuál al cuadrado da −9?',
      etiquetaBoton: 'Prueba con la rueda',
      metodo: 'Eleva cada candidato y compara. Prueba también con negativos: un negativo al cubo sigue siendo negativo, pero al cuadrado se vuelve positivo.',
      explicacion: '(−2)³ = −8, así que ∛(−8) = −2. En cambio, todo número al cuadrado da positivo o cero: √(−9) no existe en los reales.',
    },
    {
      tipo: 'escena',
      escena: 'raices-racionalizar',
      insignia: 'Paso 2 · Racionalizar',
      sinPizarra: true,
      pregunta: 'Racionalizar es sacar la raíz del denominador. Elige por qué «1 disfrazado» multiplicar 6/√3.',
      etiquetaBoton: 'Elige la tarjeta',
      metodo: 'Multiplicar por 1 no cambia el valor. Busca un 1 que, al multiplicarse con √3, deje un número sin raíz abajo.',
      explicacion: '6/√3 · √3/√3 = 6√3/(√3 · √3) = 6√3/3 = 2√3.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Exponente fraccionario',
      pregunta: 'Calcula 8^(2/3).',
      respuesta: 4,
      pistas: [
        { valor: 2, texto: 'Eso es ∛8. Falta elevar al cuadrado: el numerador 2 es la potencia.' },
        { valor: 64, texto: 'Eso es 8². Falta la raíz cúbica: el denominador 3 es el índice.' },
        { valor: 16, texto: 'Multiplicaste 8 · 2. El exponente 2/3 dice: raíz cúbica y después al cuadrado.' },
      ],
      metodo: 'En a^(m/n), el denominador es el índice de la raíz y el numerador la potencia. Conviene sacar primero la raíz.',
      explicacion: '8^(2/3) = (∛8)² = 2² = 4.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Estimar (sándwich)',
      pregunta: '√55 está entre dos números enteros consecutivos. Escribe el menor de ellos.',
      respuesta: 7,
      pistas: [
        { valor: 8, texto: '8 es el entero de arriba (8² = 64). La pregunta pide el menor.' },
        { valor: 5, texto: '5² = 25, muy lejos de 55. Busca los cuadrados perfectos más cercanos a 55.' },
        { valor: 27, texto: 'Dividiste 55 por 2. La raíz no es la mitad: busca qué número al cuadrado se acerca a 55.' },
      ],
      metodo: 'Busca los cuadrados perfectos que encierran a 55: uno justo por debajo y otro justo por encima.',
      explicacion: '7² = 49 < 55 < 64 = 8², así que 7 < √55 < 8. El menor es 7.',
    },
    {
      tipo: 'numero',
      visual: 'raices-cubo',
      insignia: 'Desafío · sin apoyo',
      pregunta: 'Una caja cúbica se llena con 64 cubitos iguales. Quitas toda la capa de arriba. ¿Cuántos cubitos quedan?',
      respuesta: 48,
      pistas: [
        { valor: 56, texto: 'Quitaste 8, que es √64. La arista del cubo es ∛64, y la capa de arriba es un cuadrado de arista × arista.' },
        { valor: 60, texto: 'Quitaste solo una fila de 4. La capa de arriba es un cuadrado de 4 × 4.' },
        { valor: 16, texto: 'Eso es la capa que quitaste. La pregunta es cuántos cubitos quedan.' },
      ],
      metodo: 'Primero la arista: ∛64. La capa de arriba es un cuadrado de arista × arista cubitos.',
      explicacion: '∛64 = 4. Arriba hay 4 × 4 = 16 cubitos. Quedan 64 − 16 = 48.',
    },
  ],
  grafico: 'raices-indice',
  cierre:
    'Una raíz deshace una potencia y el índice dice cuál. Con índice impar se conserva el signo; un índice par de un negativo no existe en los reales. Para racionalizar se multiplica por un 1 que saque la raíz de abajo.',
};

const IRRACIONALES: ActividadCompletarPaso = {
  id: 'l4-irracionales',
  tipo: 'completar-paso',
  titulo: 'Números Irracionales',
  intro: {
    tipo: 'irracionales-lupa',
    texto: '√2 está entre 1 y 2 en la recta. Toca el tramo donde está y la lupa se acercará. Pista: busca dónde el cuadrado pasa por 2.',
    conclusion:
      'Cada vez que te acercas, √2 cae entre dos marcas y nunca justo en una: 1,4… 1,41… 1,414… Sus decimales no terminan ni se repiten. Por eso √2 es irracional: no se puede escribir como fracción.',
  },
  contexto: 'Reconoce los irracionales y opera con raíces sin repartirlas en una suma.',
  pizarra: ['Irracional: decimales sin fin y sin patrón', 'Pareja de factores sale de la raíz', '√a + √b ≠ √(a + b)'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'irracionales-interruptores',
      insignia: 'Paso 1 · ¿Racional o irracional?',
      sinPizarra: true,
      pregunta: 'Mueve cada interruptor a racional o irracional, y después comprueba.',
      etiquetaBoton: 'Mueve los interruptores',
      metodo: 'Pregúntate si los decimales terminan o se repiten (racional), o si siguen para siempre sin patrón (irracional). Una raíz exacta es racional.',
      explicacion: 'Racionales: √49 = 7, 0,666… = 2/3 y 0,25 = 1/4. Irracionales: √50, π y √2 + 1.',
    },
    {
      tipo: 'escena',
      escena: 'irracionales-parejas',
      insignia: 'Paso 2 · Simplificar √72',
      sinPizarra: true,
      pregunta: 'Descompón 72 en factores primos y saca de la raíz cada pareja de factores iguales.',
      etiquetaBoton: 'Simplifica en la raíz',
      metodo: 'Toca los números morados hasta que todos sean primos. Después, cada par de números iguales sale de la raíz como un solo número.',
      explicacion: '√72 = √(2 · 2 · 2 · 3 · 3). Sale un 2 y sale un 3, y queda un 2 adentro: √72 = 2 · 3 · √2 = 6√2.',
    },
    {
      tipo: 'escena',
      escena: 'irracionales-caminos',
      insignia: 'Paso 3 · La trampa de la suma',
      sinPizarra: true,
      pregunta: 'Recorre el triángulo por los lados y por la diagonal. Después decide si √9 + √16 es igual a √(9 + 16).',
      etiquetaBoton: 'Recorre los caminos',
      metodo: 'Calcula cada raíz por separado: √9 y √16. Compáralo con √25, que es lo que da sumar primero.',
      explicacion: '√9 + √16 = 3 + 4 = 7, pero √(9 + 16) = √25 = 5. La raíz no se reparte en una suma.',
    },
    {
      tipo: 'escena',
      escena: 'irracionales-meter',
      insignia: 'Paso 4 · Comparar sin calculadora',
      sinPizarra: true,
      pregunta: '¿Cuál es mayor, 3√2 o 2√3? Mete el número de afuera a cada raíz y compara.',
      etiquetaBoton: 'Mete los números a la raíz',
      metodo: 'Un número entra a la raíz multiplicado por sí mismo: 3√2 = √(3 · 3 · 2). Después compara lo que quedó adentro.',
      explicacion: '3√2 = √18 y 2√3 = √12. Como 18 > 12, 3√2 es mayor.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 5 · Sumar raíces',
      pregunta: 'Si √50 + √8 = k√2, ¿cuánto vale k?',
      respuesta: 7,
      pistas: [
        { valor: 10, texto: 'Multiplicaste 5 · 2. Las raíces iguales se suman como las x: 5√2 + 2√2.' },
        { valor: 58, texto: 'Sumaste dentro de la raíz, y eso no se puede. Simplifica cada raíz por separado.' },
        { valor: 5, texto: 'Ese es √50 = 5√2. Falta simplificar √8 y sumar.' },
      ],
      metodo: 'Simplifica cada raíz por separado sacando las parejas: 50 = 2 · 5 · 5 y 8 = 2 · 2 · 2. Después suma las raíces de √2.',
      explicacion: '√50 = 5√2 y √8 = 2√2. Entonces 5√2 + 2√2 = 7√2, y k = 7.',
    },
    {
      tipo: 'numero',
      visual: 'irracionales-diagonal',
      insignia: 'Desafío · estilo PAES',
      pregunta: 'La diagonal de un cuadrado de lado 4 cm mide 4√2 cm. ¿Cuántos cm² tiene el área de un cuadrado cuyo lado es esa diagonal?',
      respuesta: 32,
      pistas: [
        { valor: 16, texto: 'Ese es el área del cuadrado de lado 4. El nuevo lado es la diagonal: 4√2.' },
        { valor: 8, texto: 'Elevaste al cuadrado solo la raíz o solo el 4. Eleva los dos: (4√2)² = 4² · (√2)².' },
      ],
      metodo: 'El área de un cuadrado es (lado)². Aquí el lado mide 4√2 cm.',
      metodoExtra: 'Recuerda elevar los dos factores por separado: (4√2)² = 4² · (√2)². Calcula ambos y multiplícalos.',
      explicacion: 'Área = (4√2)² = 16 · 2 = 32 cm². Elevar un irracional al cuadrado puede dar un número racional.',
    },
  ],
  grafico: 'irracionales-reglas',
  cierre:
    'Un irracional tiene decimales infinitos sin patrón. Para simplificar una raíz, saca las parejas de factores; para comparar, mete el número a la raíz; y nunca repartas la raíz en una suma.',
};

const REALES: ActividadCompletarPaso = {
  id: 'l5-reales',
  tipo: 'completar-paso',
  titulo: 'Números Reales',
  intro: {
    tipo: 'reales-crecer',
    texto: 'Empiezas con los naturales (1, 2, 3…). Calcula cada operación: si el resultado no cabe, agranda el conjunto.',
    conclusion:
      'Cada conjunto nació porque el anterior no alcanzaba: −2 necesitó a ℤ, 2,5 a ℚ y √2 a los irracionales. Por eso ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ, y ℝ junta a los racionales con los irracionales.',
  },
  contexto: 'Cada número vive en el conjunto más pequeño que lo contiene, y también en todos los que lo rodean.',
  pizarra: ['ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ', 'ℝ = ℚ ∪ I', 'No son reales: a/0 y raíz par de un negativo'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'reales-conjuntos',
      insignia: 'Paso 1 · ¿Dónde vive cada número?',
      sinPizarra: true,
      pregunta: 'Ubica cada número en el conjunto más pequeño que lo contiene. Si no es un número real, déjalo fuera de ℝ.',
      etiquetaBoton: 'Ubica los números',
      metodo: 'Pregúntate en orden: ¿es natural? ¿entero? ¿se puede escribir como fracción? Si no, ¿es irracional o ni siquiera es real?',
      explicacion: 'ℕ: 7 y √9 = 3. ℤ: −4. ℚ: 0,75 = 3/4. I: √5. Fuera de ℝ: √(−4) y 5/0.',
    },
    {
      tipo: 'escena',
      escena: 'reales-alfileres',
      insignia: 'Paso 2 · Ubicar en la recta',
      sinPizarra: true,
      pregunta: 'Arrastra los alfileres −1,5, 2/3 y √2 hasta su lugar en la recta real.',
      etiquetaBoton: 'Ubica los alfileres',
      metodo: 'Convierte cada número a decimal aproximado: 2/3 ≈ 0,67 y √2 ≈ 1,41 (porque 1,4² ≈ 2). Después busca su lugar entre las marcas.',
      explicacion: '−1,5 está entre −2 y −1; 2/3 ≈ 0,67 está entre 0,5 y 1; √2 ≈ 1,41 está entre 1 y 1,5. Todo número real tiene un punto en la recta.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Entre dos raíces',
      pregunta: '¿Cuántos números naturales hay entre √10 y √50?',
      respuesta: 4,
      pistas: [
        { valor: 40, texto: 'Restaste 50 − 10. Primero ubica cada raíz entre dos enteros.' },
        { valor: 5, texto: 'Revisa los extremos: √10 ≈ 3,2 (el 3 queda fuera) y √50 ≈ 7,1 (el 7 queda dentro).' },
        { valor: 3, texto: 'Revisa el extremo de arriba: 7² = 49 < 50, así que 7 está antes de √50.' },
      ],
      metodo: 'Ubica cada raíz entre cuadrados perfectos: 3² = 9 < 10 < 16 = 4² y 7² = 49 < 50 < 64 = 8². Cuenta los naturales que quedan entre ellas.',
      explicacion: '√10 ≈ 3,2 y √50 ≈ 7,1. Entre ellos están 4, 5, 6 y 7: son 4 naturales.',
    },
    {
      tipo: 'numero',
      visual: 'reales-terreno',
      insignia: 'Desafío · estilo PAES',
      pregunta: '¿Cuántos números enteros hay estrictamente entre −2,5 y 3,5 en la recta real?',
      respuesta: 6,
      pistas: [
        { valor: 5, texto: 'Te faltó uno: revisa que contaste el 0.' },
        { valor: 7, texto: 'Revisa los extremos: −2,5 y 3,5 no son enteros, y −3 queda fuera porque es menor que −2,5.' },
        { valor: 4, texto: 'Contaste solo los positivos o solo una parte. Cuenta desde −2 hasta 3.' },
      ],
      metodo: 'Busca el primer entero mayor que −2,5 y el último menor que 3,5, y cuenta todos los que hay entre ellos, incluido el 0.',
      explicacion: 'Los enteros entre −2,5 y 3,5 son −2, −1, 0, 1, 2 y 3: en total 6.',
    },
  ],
  grafico: 'reales-capas',
  cierre:
    'Los conjuntos están anidados: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ, y ℝ completa la recta con los irracionales. Todo real tiene un punto en la recta; a/0 y la raíz par de un negativo no son reales.',
};

const LOGARITMOS: ActividadCompletarPaso = {
  id: 'l6-logaritmos',
  tipo: 'completar-paso',
  titulo: 'Logaritmos',
  intro: {
    tipo: 'logaritmos-prensa',
    texto: 'La torre tiene 16 bloques. Cada vez que la prensas, queda la mitad. ¿Cuántas veces hay que prensar para que quede 1 bloque?',
    conclusion:
      'Prensaste 4 veces: 16 → 8 → 4 → 2 → 1. Ese conteo es el logaritmo: log₂ 16 = 4, porque 2⁴ = 16. Un logaritmo cuenta cuántas veces se multiplica (o divide) por la base.',
  },
  contexto: 'Un logaritmo responde una pregunta: ¿a qué exponente hay que elevar la base?',
  pizarra: ['log_b a = x  ⇔  bˣ = a', 'log(M · N) = log M + log N', 'log_b 1 = 0 · log_b b = 1'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'logaritmos-traductor',
      insignia: 'Paso 1 · Traducir',
      sinPizarra: true,
      pregunta: 'Traduce cada potencia a logaritmo: pon la base y el argumento en su casilla.',
      etiquetaBoton: 'Traduce las potencias',
      metodo: 'La base de la potencia es la base del logaritmo (abajo, pequeña). El resultado de la potencia va adentro, y el exponente es la respuesta.',
      explicacion: '2⁵ = 32 → log₂ 32 = 5. 10³ = 1000 → log₁₀ 1000 = 3. 3⁰ = 1 → log₃ 1 = 0.',
    },
    {
      tipo: 'escena',
      escena: 'logaritmos-regla',
      insignia: 'Paso 2 · Multiplicar es sumar',
      sinPizarra: true,
      pregunta: 'Usa la regla de cálculo: desliza la regla de arriba y multiplica 4 × 8 sumando distancias.',
      etiquetaBoton: 'Usa la regla de cálculo',
      metodo: 'Pon el 1 de arriba sobre el 4 de abajo. Después busca el 8 de arriba: debajo está el producto.',
      explicacion: 'En la regla, cada número está a una distancia igual a su logaritmo. 4 está a 2 y 8 a 3; juntas suman 5, y en 5 está el 32. Por eso log(4 · 8) = log 4 + log 8.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Calcular',
      pregunta: 'Calcula log₄ 64.',
      respuesta: 3,
      pistas: [
        { valor: 16, texto: 'Dividiste 64 ÷ 4 una vez. El logaritmo cuenta cuántas veces se multiplica 4 para llegar a 64.' },
        { valor: 4, texto: '4 es la base, y 4⁴ = 256 se pasa de 64. Prueba un exponente más pequeño.' },
        { valor: 2, texto: 'Con exponente 2 llegas a 4² = 16. Multiplica por 4 una vez más.' },
      ],
      metodo: 'Busca el exponente: ¿4 elevado a qué da 64? Multiplica 4 · 4 · 4… y cuenta.',
      explicacion: '4 · 4 · 4 = 64, así que 4³ = 64 y log₄ 64 = 3.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Propiedad del producto',
      pregunta: 'Calcula log₂(8 · 16) usando que log(M · N) = log M + log N.',
      respuesta: 7,
      pistas: [
        { valor: 12, texto: 'Multiplicaste los logaritmos (3 · 4). En un producto se suman.' },
        { valor: 128, texto: '128 es el producto 8 · 16. La pregunta es su logaritmo: ¿2 elevado a qué da 128?' },
        { valor: 24, texto: 'Sumaste 8 + 16. Suma los logaritmos: log₂ 8 + log₂ 16.' },
      ],
      metodo: 'Calcula cada logaritmo por separado (log₂ 8 y log₂ 16) y súmalos.',
      explicacion: 'log₂ 8 = 3 y log₂ 16 = 4, así que log₂(8 · 16) = 3 + 4 = 7. Comprobación: 2⁷ = 128 = 8 · 16.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · sin apoyo',
      sinPizarra: true,
      pregunta: 'Si log_b 27 = 3 (con b > 0 y b ≠ 1), ¿cuánto vale la base b?',
      respuesta: 3,
      pistas: [
        { valor: 9, texto: 'Dividiste 27 ÷ 3. Busca qué número multiplicado 3 veces por sí mismo da 27.' },
        { valor: 27, texto: '27 es el argumento. La base es el número b tal que b³ = 27.' },
        { valor: 81, texto: 'Calculaste 27 · 3. Traduce a potencia: b³ = 27.' },
      ],
      metodo: 'Traduce a potencia: log_b 27 = 3 significa b³ = 27. Busca la raíz cúbica.',
      explicacion: 'b³ = 27 → b = ∛27 = 3. Comprobación: log₃ 27 = 3 porque 3³ = 27.',
    },
  ],
  grafico: 'logaritmos-rueda',
  cierre:
    'El logaritmo cuenta exponentes: log_b a = x significa bˣ = a. Multiplicar dentro es sumar afuera, el exponente baja a multiplicar, log_b 1 = 0 y log_b b = 1. No hay logaritmo de negativos ni de cero.',
};

const FINANCIERA: ActividadCompletarPaso = {
  id: 'l7-financiera',
  tipo: 'completar-paso',
  titulo: 'Matemática Financiera',
  intro: {
    tipo: 'financiera',
    texto: 'Simulación educativa: dos cuentas parten con $100.000 al 10% anual. Toca «Avanzar 1 año» tres veces y fíjate de dónde sale el interés en cada una.',
    conclusion: 'En interés simple el 10% se calcula siempre sobre los $100.000 iniciales (+$10.000 fijos). En compuesto se calcula sobre lo acumulado (+$10.000, luego +$11.000, luego +$12.100): los intereses generan nuevos intereses.',
  },
  contexto: 'Explora cómo crecen los ahorros y cómo cambian el pie y el costo de un crédito.',
  pizarra: ['5% = 0,05', 'Total = n.º de cuotas × valor cuota + gastos'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'financiera-reinversion',
      insignia: 'Paso 1 · Interés compuesto',
      sinPizarra: true,
      pregunta: 'Ahorras $200.000 al 10% anual con interés compuesto. Al final del año 1 tienes $220.000. Arma el año 2.',
      etiquetaBoton: 'Arma el año 2',
      metodo: 'En compuesto, el 10% se calcula sobre el saldo acumulado.',
      explicacion: '10% de $220.000 = $22.000. El saldo llega a $242.000; en simple sería $240.000.',
    },
    {
      tipo: 'escena',
      escena: 'financiera-pie',
      insignia: 'Paso 2 · Pie de la vivienda (M2)',
      sinPizarra: true,
      pregunta: 'Una vivienda cuesta $80 millones y el banco presta como máximo $60 millones. Ajusta el pie mínimo que necesitas.',
      etiquetaBoton: 'Ajusta el pie',
      metodo: 'El pie cubre la diferencia entre el precio y el crédito máximo.',
      explicacion: 'Un pie de $20 millones (25%) deja el crédito justo en $60 millones.',
    },
    {
      tipo: 'escena',
      escena: 'financiera-plazo',
      insignia: 'Paso 3 · Plazo del crédito (M2)',
      sinPizarra: true,
      pregunta: 'Pides $600.000 y puedes pagar hasta $60.000 al mes. Elige el plazo que puedes pagar y que cobra menos intereses.',
      etiquetaBoton: 'Elige un plazo',
      metodo: 'Filtra las cuotas de hasta $60.000 y compara sus intereses.',
      explicacion: '12 cuotas de $55.000 cumplen el tope y cuestan $60.000 menos en intereses que 24 cuotas.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Paso 4 · Interés simple',
      pregunta: 'Simulación educativa: préstamo de $300.000 al 2% mensual simple por 12 meses. ¿Cuánto pagas solo en intereses?',
      respuesta: 72000,
      pistas: [
        { valor: 6000, texto: '$6.000 corresponde a un mes. Considera los 12 meses.' },
        { valor: 372000, texto: '$372.000 incluye el préstamo. Se piden solo los intereses.' },
        { valor: 7200000, texto: 'Usaste 2 en vez de 0,02: recuerda que 2% = 0,02.' },
      ],
      metodo: 'Calcula el 2% mensual de $300.000 y multiplícalo por 12.',
      metodoExtra: 'Halla primero el 1% del préstamo; duplícalo y considera los 12 meses.',
      explicacion: 'El 2% mensual son $6.000. En 12 meses: $72.000 de interés.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Paso 5 · Ahorro y jubilación (M2)',
      pregunta: 'Simulación educativa, sin rentabilidad: cotizas 10% mensual de un sueldo de $800.000. ¿Cuánto aportas en 12 meses?',
      respuesta: 960000,
      pistas: [
        { valor: 80000, texto: '$80.000 es un aporte mensual. Considera los 12 meses.' },
        { valor: 800000, texto: 'Ese monto equivale a 10 aportes, no a 12.' },
      ],
      metodo: 'Calcula el 10% mensual y multiplícalo por 12.',
      metodoExtra: 'Un año reúne 12 aportes mensuales.',
      explicacion: 'Aportas $80.000 al mes: en 12 meses sumas $960.000, sin rentabilidad.',
    },
    {
      tipo: 'numero',
      visual: 'financiera-gastos',
      insignia: 'Desafío · estilo PAES M2',
      pregunta: 'Simulación educativa: recibes $500.000 y pagas 10 cuotas de $55.000 más $15.000 de gasto. ¿Cuál es el costo extra?',
      respuesta: 65000,
      pistas: [
        { valor: 565000, texto: '$565.000 es el total. Resta el monto recibido.' },
        { valor: 50000, texto: 'Falta incluir el gasto único de $15.000.' },
        { valor: 550000, texto: 'Falta incluir el gasto y restar los $500.000 recibidos.' },
      ],
      metodo: 'Suma las cuotas y el gasto; resta los $500.000 recibidos.',
      metodoExtra: 'Primero calcula todo lo que pagas (cuotas y gasto); después compáralo con lo que recibiste.',
      explicacion: 'Pagas $565.000 en total. Descontando los $500.000 recibidos, el costo extra es $65.000.',
    },
  ],
  grafico: 'financiera-resumen',
  cierre:
    'Iguala la unidad de tasa y plazo. Al reinvertir, crece la base; más pie reduce la deuda. En un crédito, compara el costo total.',
};

const EXPRESIONES_ALGEBRAICAS: ActividadCompletarPaso = {
  id: 'l9-expresiones-algebraicas',
  tipo: 'completar-paso',
  titulo: 'Expresiones Algebraicas',
  intro: {
    tipo: 'algebra',
    texto: 'Cada ficha trae sus piezas: la barra es x, el cuadrado grande es x² y el cuadradito es 1. Toca una ficha y llévala a la caja de su tipo.',
    conclusion: 'Juntaste solo piezas iguales: 3 barras + 2 barras = 5 barras (5x) y 4 cuadraditos + 3 = 7. El cuadrado x² quedó solo porque es otra pieza. Resultado: x² + 5x + 7.',
  },
  contexto: 'Manipula fichas algebraicas para leer, reducir, desarrollar y factorizar expresiones.',
  pizarra: ['Semejantes: misma letra y mismo exponente', 'a(b + c) = ab + ac', 'x = 1x'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'algebra-cine',
      insignia: 'Paso 1 · Leer y evaluar',
      sinPizarra: true,
      pregunta: 'Van al cine: 5 entradas de x pesos cada una y un cargo fijo de $800, o sea 5x + 800. Cambia el precio x hasta que el total sea $20.800.',
      etiquetaBoton: 'Llega a $20.800',
      metodo: 'Fíjate cuánto cambia el total cada vez que mueves x: así sabes cuántos saltos te faltan.',
      explicacion: 'Con x = 4.000: 5 · 4.000 + 800 = 20.000 + 800 = $20.800. Cada vez que x sube $500, el total sube 5 · 500 = $2.500: el coeficiente 5 multiplica cada cambio de x. El 800 nunca cambia: es la constante.',
    },
    {
      tipo: 'escena',
      escena: 'algebra-anular',
      insignia: 'Paso 2 · Fichas que se anulan',
      sinPizarra: true,
      pregunta: 'La mesa muestra 4x + 5 − x − 2. Una ficha positiva y una roja del mismo tipo suman 0. Toca dos fichas para anularlas.',
      etiquetaBoton: 'Anula todos los pares',
      metodo: 'Busca una barra violeta y una barra roja: x + (−x) = 0. Haz lo mismo con los cuadraditos.',
      explicacion: '4x − x = 3x y 5 − 2 = 3, entonces 4x + 5 − x − 2 = 3x + 3. Reducir es justo esto: juntar las piezas iguales y anular las opuestas.',
    },
    {
      tipo: 'escena',
      escena: 'algebra-menos',
      insignia: 'Paso 3 · El menos del paréntesis',
      sinPizarra: true,
      pregunta: 'Ahora la mesa muestra (4x + 3) − (x − 2). Resuelve el menos y después anula los pares.',
      etiquetaBoton: 'Resuelve la mesa',
      metodo: 'El menos de afuera es como multiplicar por −1: cambia el signo de cada ficha de adentro, no solo de la primera.',
      explicacion: '(4x + 3) − (x − 2) = 4x + 3 − x + 2 = 3x + 5. El error típico es cambiar solo el signo de x y dejar el −2: daría 3x + 1.',
    },
    {
      tipo: 'numero',
      visual: 'algebra-area-distributiva',
      insignia: 'Paso 4 · Paréntesis por un número',
      pregunta: 'Desarrolla 3(x + 4). Queda 3x + □. ¿Qué número va en el cuadro?',
      respuesta: 12,
      pistas: [
        { valor: 4, texto: 'Multiplicaste el 3 solo por la x. El número de afuera multiplica a TODOS los de adentro: también al 4.' },
        { valor: 7, texto: 'Sumaste 3 + 4. El 3 está pegado al paréntesis: significa multiplicar.' },
      ],
      metodo: 'El 3 de afuera multiplica a cada término de adentro: 3 · x y 3 · 4.',
      metodoExtra: 'En el rectángulo, el lado 3 multiplica a la parte x y también a la parte 4. Mira el rectángulo de la derecha.',
      explicacion: '3(x + 4) = 3 · x + 3 · 4 = 3x + 12. Comprobación con x = 1: 3 · (1 + 4) = 15 y 3 · 1 + 12 = 15.',
    },
    {
      tipo: 'escena',
      escena: 'algebra-construir',
      insignia: 'Paso 5 · Binomio por binomio',
      sinPizarra: true,
      pregunta: 'Arma el rectángulo de lados x + 3 y x + 2. Elige una ficha y cubre cada parte: cada parte es una multiplicación.',
      etiquetaBoton: 'Cubre todo el rectángulo',
      metodo: 'Mira los dos lados de cada parte: si los dos miden x, va x²; si uno es x y el otro un número, van barras; si los dos son números, cuadraditos.',
      explicacion: '(x + 2)(x + 3) = x² + 3x + 2x + 6 = x² + 5x + 6. Fíjate: los 6 cuadraditos salen de 2 · 3 y las 5 barras de 2 + 3.',
    },
    {
      tipo: 'escena',
      escena: 'algebra-factorizar',
      insignia: 'Paso 6 · Al revés: factorizar',
      sinPizarra: true,
      pregunta: 'Ahora al revés: con las fichas de x² + 7x + 12 forma un rectángulo. Reparte las 7 barras entre la derecha y abajo para que la esquina use justo los 12 cuadraditos.',
      etiquetaBoton: 'Forma el rectángulo',
      metodo: 'La esquina tiene (barras a la derecha) × (barras abajo) cuadraditos. Busca dos números que sumen 7 y que multiplicados den 12.',
      explicacion: 'Con 3 y 4: 3 + 4 = 7 barras y 3 · 4 = 12 cuadraditos. Los lados del rectángulo son x + 3 y x + 4, así que x² + 7x + 12 = (x + 3)(x + 4).',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · sin fichas',
      sinPizarra: true,
      pregunta: 'Si x = 4, ¿cuánto vale (3x + 5) − (x − 1)?',
      respuesta: 14,
      pistas: [
        { valor: 12, texto: 'Cambiaste el signo de x pero no el del −1. El menos de afuera cambia todos: −(x − 1) = −x + 1.' },
        { valor: 22, texto: 'Cambiaste el signo del −1 pero no el de x. El menos de afuera cambia todos los signos del paréntesis.' },
        { valor: 20, texto: 'Sumaste el segundo paréntesis en vez de restarlo. Hay un menos delante de (x − 1).' },
      ],
      metodo: 'Quita el paréntesis cambiando todos los signos de adentro, junta los semejantes y al final reemplaza x por 4.',
      metodoExtra: 'Otra forma: calcula cada paréntesis por separado con x = 4 y después resta el segundo al primero.',
      explicacion: '(3x + 5) − (x − 1) = 3x + 5 − x + 1 = 2x + 6. Con x = 4: 2 · 4 + 6 = 14. Comprobación: (12 + 5) − (4 − 1) = 17 − 3 = 14.',
    },
  ],
  grafico: 'algebra-reglas',
  cierre: 'Junta solo las piezas iguales y anula las opuestas; el menos de afuera da vuelta todo el paréntesis; multiplicar es armar un rectángulo y factorizar es encontrar sus lados.',
};

const NOTACION_CIENTIFICA: ActividadCompletarPaso = {
  id: 'l39-notacion-cientifica',
  tipo: 'completar-paso',
  titulo: 'Notación Científica',
  intro: {
    tipo: 'notacion-zoom',
    texto: 'Multiplica y divide por 10. Mira qué le pasa al 1 y al exponente. Llega hasta 10⁵ y hasta 10⁻³.',
    conclusion:
      'Cada × 10 mueve el 1 un lugar hacia los miles y sube el exponente; cada ÷ 10 lo mueve hacia los decimales y lo baja. El exponente cuenta cuántos lugares se movió: 10⁵ = 100.000 y 10⁻³ = 0,001.',
  },
  contexto: 'Notación científica: a · 10ⁿ, con una sola cifra del 1 al 9 antes de la coma.',
  pizarra: ['a · 10ⁿ con 1 ≤ a < 10', 'Coma a la izquierda → exponente +', 'Coma a la derecha → exponente −'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'notacion-coma-grande',
      insignia: 'Paso 1 · Número grande',
      sinPizarra: true,
      pregunta: 'Escribe 720.000 en notación científica: arrastra la coma hasta dejar una sola cifra del 1 al 9 adelante.',
      etiquetaBoton: 'Mueve la coma',
      metodo: 'Mueve la coma hasta que adelante quede solo el 7. Cada lugar que la mueves a la izquierda sube el exponente en 1.',
      explicacion: 'La coma se mueve 5 lugares a la izquierda: 720.000 = 7,2 · 10⁵.',
    },
    {
      tipo: 'escena',
      escena: 'notacion-coma-pequeno',
      insignia: 'Paso 2 · Número muy pequeño',
      sinPizarra: true,
      pregunta: 'Ahora 0,00045: arrastra la coma hasta dejar una cifra del 1 al 9 adelante.',
      etiquetaBoton: 'Mueve la coma',
      metodo: 'La coma tiene que quedar justo después del 4. Cada lugar que la mueves a la derecha baja el exponente en 1.',
      explicacion: 'La coma se mueve 4 lugares a la derecha: 0,00045 = 4,5 · 10⁻⁴.',
    },
    {
      tipo: 'escena',
      escena: 'notacion-coma-ajuste',
      insignia: 'Paso 3 · Ajustar un resultado',
      sinPizarra: true,
      pregunta: 'Una multiplicación dio 15 · 10⁴, pero 15 tiene dos cifras. Mueve la coma y deja que el exponente compense.',
      etiquetaBoton: 'Ajusta la coma',
      metodo: 'Para que adelante quede 1,5 hay que dividir 15 por 10. Para no cambiar el valor, el exponente sube en 1.',
      explicacion: '15 · 10⁴ = 1,5 · 10⁵. Achicar adelante (÷ 10) se compensa subiendo el exponente (+1).',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Comparar escalas',
      pregunta: '¿Cuántas veces más grande es 6 · 10⁸ que 3 · 10⁵?',
      respuesta: 2000,
      pistas: [
        { valor: 2, texto: 'Dividiste solo 6 ÷ 3. Falta dividir también 10⁸ ÷ 10⁵.' },
        { valor: 3, texto: 'Restaste los exponentes (8 − 5 = 3), pero eso es 10³ = 1.000. Además falta 6 ÷ 3.' },
        { valor: 1000, texto: '10⁸ ÷ 10⁵ = 1.000, pero falta multiplicar por 6 ÷ 3.' },
      ],
      metodo: 'Divide: (6 ÷ 3) · (10⁸ ÷ 10⁵). Al dividir potencias de 10 se restan los exponentes.',
      explicacion: '(6 · 10⁸) ÷ (3 · 10⁵) = 2 · 10³ = 2.000 veces.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Paso 5 · Multiplicar',
      pregunta: 'Un festival vende 2 · 10⁴ entradas a $3 · 10⁴ cada una. La recaudación es 6 · 10 elevado a… ¿qué exponente?',
      respuesta: 8,
      pistas: [
        { valor: 16, texto: 'Multiplicaste los exponentes (4 × 4). Al multiplicar potencias de 10 se suman los exponentes.' },
        { valor: 4, texto: 'Dejaste el exponente en 4, pero estás multiplicando 10⁴ por otro 10⁴ (10.000 × 10.000).' },
      ],
      metodo: 'Multiplica los números de adelante (2 × 3 = 6) y suma los exponentes de las potencias de 10.',
      explicacion: '(2 · 10⁴) · (3 · 10⁴) = 6 · 10⁸ pesos ($600 millones).',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío · estilo PAES',
      pregunta: 'Una fábrica arma 4 · 10³ cajas con 3 · 10² pernos en cada una. Al escribir el total en notación científica correcta queda 1,2 · 10 elevado a… ¿qué exponente?',
      respuesta: 6,
      pistas: [
        { valor: 5, texto: '4 · 3 = 12 y 10³ · 10² = 10⁵ da 12 · 10⁵, pero al achicar 12 a 1,2 falta compensar subiendo el exponente en 1.' },
        { valor: 4, texto: 'Restaste 1 al exponente al pasar de 12 a 1,2. Si achicas adelante, el exponente sube.' },
        { valor: 7, texto: 'Sumaste 2 al exponente; de 12 a 1,2 la coma solo se movió 1 lugar.' },
      ],
      metodo: 'Multiplica primero (4 · 3 y suma exponentes 3 + 2) y después ajusta 12 a 1,2 como en el paso 3.',
      explicacion: '(4 · 10³)(3 · 10²) = 12 · 10⁵ = 1,2 · 10⁶ pernos (exponente 6).',
    },
  ],
  grafico: 'notacion-reglas',
  cierre:
    'Dejar una cifra del 1 al 9 adelante es un equilibrio: si achicas el número (÷ 10), el exponente sube (+1); si lo agrandas (× 10), el exponente baja (−1).',
};

const ECUACIONES_LINEALES: ActividadCompletarPaso = {
  id: 'l10-ecuaciones-lineales',
  tipo: 'completar-paso',
  titulo: 'Ecuaciones Lineales',
  intro: {
    tipo: 'ecuaciones',
    texto: 'La caja pesa x, pero no sabes cuánto. Agrega o quita pesas a la derecha hasta que la balanza quede derecha.',
    conclusion: 'Con 5 pesas la balanza quedó en equilibrio: x + 2 = 5. La caja pesa 3, porque 3 + 2 = 5. Resolver una ecuación es encontrar el valor que deja la balanza en equilibrio.',
  },
  contexto: 'Resuelve ecuaciones como una balanza: lo que haces en un lado, lo haces en el otro.',
  pizarra: ['Lo que haces en un lado, hazlo en el otro', 'Inversas: + ↔ −   × ↔ ÷', 'Comprueba reemplazando x'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'ecuaciones-balanza-simple',
      insignia: 'Paso 1 · Quitar de los dos lados',
      sinPizarra: true,
      pregunta: 'La balanza muestra 3x + 4 = 19. Quita piezas iguales de los dos platillos hasta dejar las cajas solas, y después reparte.',
      etiquetaBoton: 'Resuélvelo en la balanza',
      metodo: 'Quita una pesa de la izquierda junto con una de la derecha, hasta que a la izquierda queden solo cajas. Luego reparte las pesas de la derecha en partes iguales.',
      explicacion: '3x + 4 = 19 → quitar 4 de cada lado → 3x = 15 → repartir en 3 → x = 5. Comprobación: 3 · 5 + 4 = 19.',
    },
    {
      tipo: 'escena',
      escena: 'ecuaciones-balanza-ambos',
      insignia: 'Paso 2 · x en los dos lados',
      sinPizarra: true,
      pregunta: 'Ahora hay cajas en los dos platillos: 5x + 2 = 2x + 14. Quita cajas y pesas de a pares hasta despejar.',
      etiquetaBoton: 'Resuélvelo en la balanza',
      metodo: 'Quita las cajas que se repiten en los dos lados (una de cada lado a la vez) y después las pesas.',
      explicacion: '5x + 2 = 2x + 14 → quitar 2x → 3x + 2 = 14 → quitar 2 → 3x = 12 → x = 4. Comprobación: 5 · 4 + 2 = 22 y 2 · 4 + 14 = 22.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Con paréntesis',
      pregunta: 'Resuelve 3(x − 2) = 15. ¿Cuánto vale x?',
      respuesta: 7,
      pistas: [
        { valor: 5, texto: 'x − 2 = 5 todavía no es x: falta sumar 2 a los dos lados.' },
        { valor: 3, texto: 'Restaste 2 en vez de sumarlo. Para deshacer el − 2, suma 2 a los dos lados.' },
        { valor: 21, texto: 'Eso es 3x. Falta dividir por 3 a los dos lados.' },
      ],
      metodo: 'Distribuye el 3 a los dos términos del paréntesis (o divide los dos lados por 3) y después despeja x.',
      metodoExtra: 'Si divides los dos lados por 3, el paréntesis queda solo: x − 2 = 15 ÷ 3. Sigue desde ahí.',
      explicacion: '3(x − 2) = 15 → 3x − 6 = 15 → 3x = 21 → x = 7. Comprobación: 3 · (7 − 2) = 3 · 5 = 15.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Con fracción',
      pregunta: 'Resuelve x/3 + 2 = 6. ¿Cuánto vale x?',
      respuesta: 12,
      pistas: [
        { valor: 4, texto: 'x/3 = 4 todavía no es x. Para deshacer «dividido en 3», multiplica los dos lados por 3.' },
        { valor: 24, texto: 'Sumaste 2 en vez de restarlo. Primero quita el + 2 de los dos lados.' },
        { valor: 16, texto: 'Multiplicaste solo el 6 por 3. Si multiplicas, es a toda la ecuación: x + 6 = 18.' },
      ],
      metodo: 'Primero quita el + 2 de los dos lados. Lo que queda es «x dividido en 3»: para deshacer una división, multiplica.',
      explicacion: 'x/3 + 2 = 6 → x/3 = 4 → x = 4 · 3 = 12. Comprobación: 12/3 + 2 = 4 + 2 = 6.',
    },
    {
      tipo: 'ordenar',
      insignia: 'Paso 5 · Plantear la ecuación',
      sinPizarra: true,
      pregunta: 'Arma la ecuación de «el triple de un número, aumentado en 5, es 26». Toca las fichas en orden.',
      banco: ['3(x + 5)', '3x', '− 5', '= 26', 'x + 3', '+ 5'],
      solucion: ['3x', '+ 5', '= 26'],
      pistaError: '«El triple de un número» es 3x, y «aumentado en 5» le suma 5 a ese triple. Por eso no lleva paréntesis.',
      metodo: 'Traduce por partes: un número es x; su triple es 3x; aumentado en 5 es + 5; «es 26» es = 26.',
      explicacion: '3x + 5 = 26 → 3x = 21 → x = 7. Comprobación: el triple de 7 es 21, y 21 + 5 = 26.',
    },
    {
      tipo: 'alternativas',
      insignia: 'Paso 6 · Casos especiales',
      sinPizarra: true,
      pregunta: '¿Cuántas soluciones tiene 2x + 3 = 2x + 8?',
      opciones: [
        { texto: 'Una solución: x = 5', pista: 'Prueba x = 5: 2 · 5 + 3 = 13 y 2 · 5 + 8 = 18. No son iguales. Quita 2x de los dos lados y mira qué queda.' },
        { texto: 'Infinitas soluciones', pista: 'Serían infinitas si al final quedara algo siempre verdadero, como 3 = 3. Quita 2x de los dos lados y revisa.' },
        { texto: 'Ninguna solución', correcta: true },
      ],
      metodo: 'Quita 2x de los dos lados, como con las cajas de la balanza, y mira si lo que queda es verdadero o falso.',
      explicacion: '2x + 3 = 2x + 8 → 3 = 8, que es falso para cualquier x: no tiene solución. Si hubiera quedado algo como 0 = 0, tendría infinitas.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · sin balanza',
      sinPizarra: true,
      pregunta: 'Resuelve 4(x − 1) = 2x + 10. ¿Cuánto vale x?',
      respuesta: 7,
      pistas: [
        { valor: 3, texto: 'Revisa el − 4: para quitarlo del lado izquierdo, se suma 4 a los dos lados. Queda 2x = 10 + 4.' },
        { valor: 14, texto: 'Eso es 2x. Falta dividir por 2 a los dos lados.' },
      ],
      metodo: 'Distribuye el 4, junta las x en un lado y los números en el otro, y despeja.',
      metodoExtra: 'Después de distribuir, quita 2x de los dos lados, como hiciste con las cajas.',
      explicacion: '4x − 4 = 2x + 10 → 2x − 4 = 10 → 2x = 14 → x = 7. Comprobación: 4 · (7 − 1) = 24 y 2 · 7 + 10 = 24.',
    },
  ],
  grafico: 'ecuaciones-reglas',
  cierre: 'Una ecuación es una balanza: lo que haces en un lado lo haces en el otro, usas la operación inversa para despejar y compruebas reemplazando x.',
};

const ECUACIONES_CUADRATICAS: ActividadCompletarPaso = {
  id: 'l12-ecuaciones-cuadraticas',
  tipo: 'completar-paso',
  titulo: 'Ecuaciones Cuadráticas',
  intro: {
    tipo: 'cuadratica-maquina',
    texto: 'Mete tarjetas a la máquina que eleva al cuadrado. Busca los números que dan 9.',
    conclusion: 'Tanto 3 como −3 dan 9, porque (−3) · (−3) = 9. Por eso una ecuación con x² puede tener dos soluciones, y eso es lo nuevo de las cuadráticas.',
  },
  contexto: 'Encuentra los valores de x que hacen verdadera la ecuación.',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'cuadratica-abc', sinPizarra: true,
      insignia: 'Paso 1 · Ordena y ubica a, b y c',
      pregunta: 'Deja la ecuación igualada a cero y después reconoce a, b y c.',
      etiquetaBoton: 'Ordena la ecuación',
      metodo: 'Para dejar cero a la derecha, haz a ambos lados lo contrario de lo que está ahí. Después: a acompaña a x², b acompaña a x y c es el número suelto, cada uno con el signo que tiene adelante.',
      explicacion: 'x² + 3x = 18 → x² + 3x − 18 = 0. En −3x + 2x² − 5 = 0: a = 2, b = −3 y c = −5, sin importar el orden en que estén escritos.',
    },
    {
      tipo: 'escena', escena: 'cuadratica-pareja', sinPizarra: true,
      insignia: 'Paso 2 · Factoriza buscando la pareja',
      pregunta: 'Resuelve x² − 5x + 6 = 0 buscando dos números que multiplicados den 6 y sumados den −5.',
      etiquetaBoton: 'Encuentra la pareja',
      metodo: 'Da vuelta las tarjetas: todas multiplican 6, pero solo una suma −5. Con esa pareja se arman los paréntesis, y cada paréntesis vale cero con el número contrario.',
      explicacion: '(−2) · (−3) = 6 y (−2) + (−3) = −5, así que x² − 5x + 6 = (x − 2)(x − 3) = 0. Entonces x = 2 o x = 3.',
    },
    {
      tipo: 'escena', escena: 'cuadratica-factor-comun', sinPizarra: true,
      insignia: 'Paso 3 · Saca lo que se repite',
      pregunta: 'En 3x² − 12x = 0 no hay número suelto. Encuentra los factores que se repiten en los dos términos.',
      etiquetaBoton: 'Saca el factor común',
      metodo: '3x² es 3 · x · x y 12x es 3 · 4 · x. Lo que aparece en los dos sale afuera del paréntesis. No dividas por x: se perdería la solución x = 0.',
      explicacion: '3x² − 12x = 3x(x − 4) = 0. Entonces 3x = 0 (x = 0) o x − 4 = 0 (x = 4).',
    },
    {
      tipo: 'escena', escena: 'cuadratica-delta', sinPizarra: true,
      insignia: 'Paso 4 · ¿Cuántas soluciones?',
      pregunta: 'Sin resolver: compara b² con 4ac y decide cuántas soluciones tiene cada ecuación.',
      etiquetaBoton: 'Compara las barras',
      metodo: 'El discriminante es Δ = b² − 4ac. Si b² gana, Δ es positivo (2 soluciones). Si empatan, Δ = 0 (1 solución). Si 4ac gana, Δ es negativo (ninguna real).',
      explicacion: 'x² − 6x + 5: Δ = 36 − 20 = 16 → 2. x² + 2x + 5: Δ = 4 − 20 = −16 → ninguna. x² + 4x + 4: Δ = 16 − 16 = 0 → 1.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Fórmula general',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos con la fórmula x = (−b ± √Δ)/(2a). Ecuación: x² − 4x − 5 = 0.',
      subpasos: [
        {
          instruccion: '¿Cuánto valen a, b y c?',
          opciones: [
            { texto: 'a = 1, b = 4, c = 5', pista: 'El signo va con el número: −4x da b = −4 y −5 da c = −5.' },
            { texto: 'a = 1, b = −4, c = −5', correcta: true },
            { texto: 'a = 0, b = −4, c = −5', pista: 'x² es lo mismo que 1 · x²: a = 1.' },
          ],
          resumenOk: 'a = 1, b = −4, c = −5',
        },
        {
          instruccion: 'Δ = b² − 4ac = (−4)² − 4 · 1 · (−5). ¿Cuánto da?',
          opciones: [
            { texto: '−4', pista: '−4 · 1 · (−5) = +20, así que se suma: 16 + 20.' },
            { texto: '36', correcta: true },
            { texto: '−36', pista: '(−4)² = 16, positivo. Y restar −20 es sumar 20.' },
          ],
          resumenOk: 'Δ = 16 + 20 = 36, y √36 = 6',
        },
        {
          instruccion: 'x = (−b ± 6)/2 = (4 ± 6)/2. ¿Cuáles son las dos soluciones?',
          opciones: [
            { texto: '5 y −1', correcta: true },
            { texto: '10 y −2', pista: 'Falta dividir por 2a = 2.' },
            { texto: '−5 y 1', pista: '−b es −(−4) = 4, positivo: (4 + 6)/2 = 5.' },
          ],
          resumenOk: '(4 + 6)/2 = 5 y (4 − 6)/2 = −1',
        },
        {
          instruccion: 'Comprueba con x = 5 en x² − 4x − 5:',
          opciones: [
            { texto: '25 − 20 − 5 = 0, cumple', correcta: true },
            { texto: '25 + 20 − 5 = 40, no cumple', pista: '−4 · 5 = −20: se resta.' },
          ],
          resumenOk: 'Comprobado: 25 − 20 − 5 = 0',
        },
      ],
      metodo: 'Ordena a cero, saca a, b y c con su signo, calcula Δ, su raíz y reemplaza en (−b ± √Δ)/(2a): una vez con + y otra con −.',
      explicacion: 'x² − 4x − 5 = 0 → Δ = 36 → x = (4 ± 6)/2 → x = 5 o x = −1. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Fórmula general',
      pregunta: '¿Cuál es la solución positiva de x² − 2x − 15 = 0?',
      respuesta: 5, teclaMenos: true,
      pistas: [
        { valor: -3, texto: 'Esa es la otra solución, la negativa. Usa el signo + en la fórmula.' },
        { valor: 64, texto: 'Ese es Δ. Falta sacar su raíz y reemplazar en la fórmula.' },
        { valor: 8, texto: 'Ese es √Δ. Ahora calcula (−b + 8)/(2a).' },
        { valor: 10, texto: 'Falta dividir por 2a = 2.' },
      ],
      metodo: 'a = 1, b = −2, c = −15. Calcula Δ = b² − 4ac, saca la raíz y usa x = (−b + √Δ)/(2a).',
      metodoExtra: 'Δ = (−2)² − 4 · 1 · (−15) = 4 + 60. Saca la raíz de eso y súmala a −b, que es 2.',
      explicacion: 'Δ = 4 + 60 = 64 y √64 = 8. x = (2 + 8)/2 = 5 o x = (2 − 8)/2 = −3. La positiva es 5. Comprueba: 25 − 10 − 15 = 0.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Problema con enunciado',
      sinPizarra: true,
      pregunta: 'En la feria, las manzanas por las peras dan 48, y hay 2 peras más que manzanas. ¿Cuántas manzanas hay?',
      subpasos: [
        {
          instruccion: 'Si x son las manzanas, ¿cuántas peras hay?',
          opciones: [
            { texto: 'x + 2', correcta: true },
            { texto: '2x', pista: '«2 más» es sumar 2, no el doble.' },
            { texto: 'x − 2', pista: 'Hay más peras que manzanas: se suma.' },
          ],
          resumenOk: 'Peras: x + 2',
        },
        {
          instruccion: 'Manzanas × peras = 48. Ordenada a cero queda:',
          opciones: [
            { texto: 'x² + 2 = 48', pista: 'x · (x + 2) se multiplica por partes: x · x + x · 2 = x² + 2x.' },
            { texto: 'x² + 2x − 48 = 0', correcta: true },
            { texto: 'x² + 2x + 48 = 0', pista: 'Para dejar cero se resta 48 a ambos lados: queda −48.' },
          ],
          resumenOk: 'x(x + 2) = 48 → x² + 2x − 48 = 0',
        },
        {
          instruccion: 'Busca dos números que multipliquen −48 y sumen 2. ¿Cuáles son las soluciones?',
          opciones: [
            { texto: 'x = 8 o x = −6', pista: 'La pareja es 8 y −6, pero cada paréntesis vale cero con el número contrario: (x + 8)(x − 6).' },
            { texto: 'x = −8 o x = 6', correcta: true },
            { texto: 'x = 12 o x = −4', pista: '12 · (−4) = −48, pero 12 + (−4) = 8, no 2.' },
          ],
          resumenOk: '(x + 8)(x − 6) = 0 → x = −8 o x = 6',
        },
        {
          instruccion: '¿Cuál sirve en el problema?',
          opciones: [
            { texto: 'Las dos', pista: 'No puede haber −8 manzanas: una cantidad no es negativa.' },
            { texto: 'x = 6', correcta: true },
            { texto: 'x = −8', pista: 'Una cantidad de manzanas no puede ser negativa.' },
          ],
          resumenOk: '6 manzanas y 8 peras: 6 · 8 = 48 ✓',
        },
      ],
      metodo: 'Nombra x, escribe la otra cantidad con x, plantea el producto, ordena a cero, factoriza y descarta lo que no tenga sentido.',
      explicacion: 'x(x + 2) = 48 → x² + 2x − 48 = 0 → (x + 8)(x − 6) = 0 → x = 6 manzanas. Ahora el desafío.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES',
      pregunta: 'Un patio rectangular tiene 40 m² de área. El largo mide 3 m más que el ancho. ¿Cuánto mide el ancho, en metros?',
      respuesta: 5, teclaMenos: true,
      pistas: [
        { valor: -8, texto: 'Ese número resuelve la ecuación, pero una medida debe ser positiva.' },
        { valor: 8, texto: '8 m es el largo. El ancho mide 3 m menos.' },
      ],
      metodo: 'Llama x al ancho: el largo es x + 3. Escribe ancho × largo = 40, ordena a cero y busca la pareja que multiplica −40 y suma 3.',
      metodoExtra: 'Igual que con las manzanas: x(x + 3) = 40 → x² + 3x − 40 = 0. ¿Qué dos números multiplican −40 y suman 3?',
      explicacion: 'x(x + 3) = 40 → x² + 3x − 40 = 0 → (x + 8)(x − 5) = 0. Las raíces son −8 y 5. El ancho mide 5 m. Comprueba: 5 · 8 = 40 m².',
    },
  ],
  grafico: 'ecuaciones-cuadraticas-raices',
  cierre: 'Iguala a cero y elige el camino: factor común si no hay número suelto, la pareja si los números son simples, y la fórmula general si no. Δ te dice cuántas soluciones hay.',
};

const SISTEMAS: ActividadCompletarPaso = {
  id: 'l11-sistemas-2x2',
  tipo: 'completar-paso',
  titulo: 'Sistemas de ecuaciones 2×2',
  intro: {
    tipo: 'sistemas',
    texto: 'Reparte las 8 entradas entre adultos y niños hasta que la caja marque lo que pagaron.',
    conclusion: 'Con solo el dato «8 entradas» había 9 repartos posibles. El segundo dato, lo que pagaron, dejó uno solo. Eso es un sistema: dos datos que se cumplen a la vez.',
  },
  contexto: 'Busca la pareja de valores que cumple los dos datos a la vez.',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'sistemas-plantear', sinPizarra: true,
      insignia: 'Paso 1 · Plantea el sistema',
      pregunta: 'Convierte cada frase con un total en una ecuación.',
      etiquetaBoton: 'Arma las dos ecuaciones',
      metodo: 'Una frase cuenta cosas (cuántas hay) y la otra cuenta plata. En la de cantidades, cada objeto vale 1; en la de plata, cada objeto se multiplica por su precio.',
      explicacion: 'Cantidad: x + y = 12. Plata: 2.000x + 1.000y = 17.000. Resolviendo: x = 5 sándwiches e y = 7 jugos (5 + 7 = 12 y 10.000 + 7.000 = 17.000).',
    },
    {
      tipo: 'escena', escena: 'sistemas-boletas', sinPizarra: true,
      insignia: 'Paso 2 · Eliminación',
      pregunta: 'Resta una boleta de otra para que desaparezcan las peras.',
      etiquetaBoton: 'Resta las boletas',
      metodo: 'Al restar, se van las frutas que están en las dos boletas. Para que la pera desaparezca, las dos boletas deben tener la misma cantidad de peras: copia la boleta A las veces que haga falta, copiando también su total.',
      explicacion: 'x + y = 500 copiada 2 veces es 2x + 2y = 1.000. Restada de 3x + 2y = 1.300 queda x = 300. Luego y = 500 − 300 = 200. Esto es el método de eliminación.',
    },
    {
      tipo: 'escena', escena: 'sistemas-sobre', sinPizarra: true,
      insignia: 'Paso 3 · Sustitución',
      pregunta: 'La primera ecuación dice cuánto vale y. Mete ese valor en la segunda ecuación.',
      etiquetaBoton: 'Usa el sobre',
      metodo: 'Si y = 2x + 1, donde diga y puedes escribir (2x + 1). Después junta los términos que tienen x.',
      explicacion: 'x + (2x + 1) = 13 → 3x + 1 = 13 → 3x = 12 → x = 4. Entonces y = 2 · 4 + 1 = 9. Comprueba: 4 + 9 = 13.',
    },
    {
      tipo: 'escena', escena: 'sistemas-estanques', sinPizarra: true,
      insignia: 'Paso 4 · Igualación',
      pregunta: 'Busca el minuto en que los dos estanques tienen la misma cantidad de agua.',
      etiquetaBoton: 'Nivela los estanques',
      metodo: 'A sube 1 litro por minuto y B baja 2. Compara los litros de los dos en cada minuto; cuando sean iguales, las dos expresiones valen lo mismo.',
      explicacion: 'Si y = x + 2 e y = 14 − 2x, se igualan: x + 2 = 14 − 2x. Suma 2x y resta 2: 3x = 12, x = 4. Ambos tienen 6 L. Esto es el método de igualación.',
    },
    {
      tipo: 'escena', escena: 'sistemas-casos', sinPizarra: true,
      insignia: 'Paso 5 · ¿Una, ninguna o infinitas?',
      pregunta: 'Duplica la boleta A y compárala con la B. ¿Cuántos pares de precios cumplen las dos?',
      etiquetaBoton: 'Compara las boletas',
      metodo: 'Si A × 2 tiene las mismas frutas que B pero otro total, se contradicen. Si tiene las mismas frutas y el mismo total, es la misma información. Si las frutas son distintas, hay un solo par.',
      explicacion: 'Mismas frutas y distinto total: ninguna solución (rectas paralelas). Mismas frutas y mismo total: infinitas (la misma recta). Frutas distintas: una solución (rectas que se cruzan).',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Eliminación sumando',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos: x + y = 9 y x − y = 1. ¿Cuánto vale cada letra?',
      subpasos: [
        {
          instruccion: 'Una ecuación tiene +y y la otra −y. ¿Qué conviene hacer?',
          opciones: [
            { texto: 'Restar las ecuaciones', pista: 'Al restar queda y − (−y) = 2y: la y no se va. Con signos opuestos se suma.' },
            { texto: 'Sumar las ecuaciones', correcta: true },
            { texto: 'Multiplicar una por 2', pista: 'No hace falta: +y y −y ya se anulan entre sí.' },
          ],
          resumenOk: 'Se suman: (x + y) + (x − y) = 9 + 1',
        },
        {
          instruccion: '¿Qué queda después de sumar?',
          opciones: [
            { texto: 'x = 10', pista: 'x + x no es x: son dos x.' },
            { texto: '2x + 2y = 10', pista: '+y y −y se anulan: y − y = 0.' },
            { texto: '2x = 10', correcta: true },
          ],
          resumenOk: '2x = 10, así que x = 5',
        },
        {
          instruccion: 'Con x = 5 y x + y = 9, ¿cuánto vale y?',
          opciones: [
            { texto: '4', correcta: true },
            { texto: '5', pista: 'Ese es el valor de x. Falta encontrar y: 5 + y = 9.' },
            { texto: '14', pista: 'Sumaste 9 + 5. Si 5 + y = 9, la y es lo que le falta a 5 para llegar a 9.' },
          ],
          resumenOk: 'y = 9 − 5 = 4',
        },
        {
          instruccion: 'Comprueba en la otra ecuación: ¿x − y = 1 con x = 5 e y = 4?',
          opciones: [
            { texto: 'Sí: 5 − 4 = 1', correcta: true },
            { texto: 'No: 5 + 4 = 9', pista: 'Esa es la primera ecuación. Ahora revisa x − y.' },
          ],
          resumenOk: 'Comprobado: (5, 4) cumple las dos',
        },
      ],
      metodo: 'Si una letra aparece con signos opuestos (+y y −y), suma las ecuaciones y esa letra desaparece. Si aparece con el mismo signo, réstalas.',
      explicacion: 'x + y = 9 y x − y = 1 → 2x = 10 → x = 5 → y = 4. Ahora hazlo tú con otros números.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Eliminación',
      pregunta: 'Si x + y = 11 y x − y = 3, ¿cuánto vale y?',
      respuesta: 4, teclaMenos: true,
      pistas: [
        { valor: 7, texto: 'Ese valor corresponde a x. Reemplázalo en x + y = 11 para encontrar y.' },
        { valor: 14, texto: 'Ese es 2x, el resultado de sumar las ecuaciones. Falta dividir por 2 y después buscar y.' },
        { valor: 8, texto: 'Al restar las ecuaciones queda 2y = 8. Falta dividir por 2.' },
      ],
      metodo: 'La y aparece con signos opuestos: suma las ecuaciones para que se vaya, encuentra x y después vuelve a una ecuación para hallar y.',
      metodoExtra: 'Escribe la suma lado a lado: (x + y) + (x − y) = 11 + 3. A la izquierda, x + x y y − y; a la derecha, suma los números. Así sale x; después reemplázala en x + y = 11.',
      explicacion: 'Al sumar queda 2x = 14, así que x = 7. Luego y = 11 − 7 = 4. Comprueba: 7 + 4 = 11 y 7 − 4 = 3.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Problema con enunciado',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. En un estacionamiento hay 10 vehículos entre autos y motos, y en total tienen 32 ruedas. ¿Cuántos autos hay?',
      subpasos: [
        {
          instruccion: 'Primero, ¿qué representa cada letra?',
          opciones: [
            { texto: 'a = 10 y m = 32', pista: 'Esos son los totales, que ya conoces. Las letras son lo que no sabes: cuántos autos y cuántas motos.' },
            { texto: 'a = autos y m = motos', correcta: true },
            { texto: 'a = ruedas de autos, m = ruedas de motos', pista: 'Las letras cuentan vehículos. Las ruedas salen después, multiplicando por 4 o por 2.' },
          ],
          resumenOk: 'a = cantidad de autos, m = cantidad de motos',
        },
        {
          instruccion: 'Cada auto tiene 4 ruedas y cada moto 2. ¿Cuáles son las dos ecuaciones?',
          opciones: [
            { texto: 'a + m = 32 y 4a + 2m = 10', pista: 'Se cruzaron los totales: 10 cuenta vehículos y 32 cuenta ruedas.' },
            { texto: 'a + m = 10 y a + m = 32', pista: 'En la ecuación de ruedas, cada auto aporta 4 y cada moto 2: van multiplicando a cada letra.' },
            { texto: 'a + m = 10 y 4a + 2m = 32', correcta: true },
          ],
          resumenOk: 'Vehículos: a + m = 10 · Ruedas: 4a + 2m = 32',
        },
        {
          instruccion: 'Copia a + m = 10 dos veces (2a + 2m = 20) y réstala de 4a + 2m = 32. ¿Qué queda?',
          opciones: [
            { texto: '2a = 12', correcta: true },
            { texto: '3a + m = 22', pista: 'Restaste sin copiar la primera: queda 2m − m = m y la m no se va. Primero cópiala dos veces.' },
            { texto: '2a = 52', pista: 'Al restar, los totales también se restan: 32 − 20, no 32 + 20.' },
          ],
          resumenOk: '(4a + 2m) − (2a + 2m) = 32 − 20 → 2a = 12 → a = 6',
        },
        {
          instruccion: 'Si hay 6 autos, quedan 4 motos. Comprueba con las ruedas:',
          opciones: [
            { texto: '6 + 4 = 10, así que está bien', pista: 'Eso solo revisa la primera ecuación. Falta la de las ruedas.' },
            { texto: '6 × 4 + 4 × 2 = 32, cumple', correcta: true },
          ],
          resumenOk: 'Comprobado: 24 + 8 = 32 ruedas',
        },
      ],
      metodo: 'En un problema con enunciado: nombra las letras, escribe una ecuación por cada total, elimina una letra y comprueba en las dos.',
      explicacion: 'a + m = 10 y 4a + 2m = 32 → 2a = 12 → 6 autos y 4 motos. Ahora el desafío: sigue los mismos pasos.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES',
      pregunta: 'En una feria, 12 jugadores juntaron 31 puntos. Cada principiante aportó 2 puntos y cada avanzado aportó 3. ¿Cuántos eran avanzados?',
      respuesta: 7,
      pistas: [
        { valor: 24, texto: 'Ese sería el puntaje si todos aportaran 2. Compara ese total con el que juntaron.' },
        { valor: 5, texto: 'Ese es el número de principiantes. Revisa qué grupo aporta un punto extra.' },
        { valor: 19, texto: 'Restaste 31 − 12 sin copiar la primera ecuación: así la p no se elimina. Cópiala dos veces antes de restar.' },
      ],
      metodo: 'Llama p a los principiantes y a a los avanzados: p + a = 12 y 2p + 3a = 31. Copia la primera 2 veces y réstala de la segunda.',
      metodoExtra: 'Igual que con los autos y las motos: p + a = 12 copiada dos veces es 2p + 2a = 24. Ahora resta 2p + 3a = 31 menos esa fila, término a término.',
      explicacion: 'p + a = 12 copiada 2 veces es 2p + 2a = 24. Restada de 2p + 3a = 31 queda a = 7. Hay 7 avanzados y 5 principiantes. Comprueba: 7 × 3 + 5 × 2 = 31.',
    },
  ],
  grafico: 'sistemas-rectas',
  cierre: 'Elige el método según cómo vienen las ecuaciones: una letra ya despejada, sustitución; las dos despejadas, igualación; coeficientes iguales u opuestos, eliminación. Siempre comprueba la pareja en las dos ecuaciones.',
};

const INECUACIONES: ActividadCompletarPaso = {
  id: 'l13-inecuaciones',
  tipo: 'completar-paso',
  titulo: 'Inecuaciones',
  intro: {
    tipo: 'inecuaciones-ascensor',
    texto: 'Haz entrar personas al ascensor hasta encontrar cuántas caben como máximo.',
    conclusion: 'No hay una sola respuesta: sirven 0, 1, 2, 3, 4 y 5 personas. Eso es una inecuación: 80n ≤ 400 tiene un rango de soluciones, n ≤ 5, y el 5 cuenta porque el límite es «hasta 400».',
  },
  contexto: 'En una inecuación buscas todos los valores que cumplen un límite.',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'inecuaciones-carteles', sinPizarra: true,
      insignia: 'Paso 1 · Palabras → signo',
      pregunta: 'Traduce cada cartel a una desigualdad con su signo.',
      etiquetaBoton: 'Elige el signo de cada cartel',
      metodo: 'Pregúntate si el número del borde cumple. Si cumple («máximo», «mínimo», «hasta», «al menos»), el signo lleva raya: ≤ o ≥. Si no cumple («menos de», «más de»), va < o >.',
      explicacion: 'Máxima 80 → v ≤ 80. Mínima 4,0 → n ≥ 4,0. Menores de 18 → e < 18. Más de $20.000 → c > 20.000.',
    },
    {
      tipo: 'escena', escena: 'inecuaciones-recta', sinPizarra: true,
      insignia: 'Paso 2 · Dibuja la solución',
      pregunta: 'Marca en la recta todos los números que cumplen.',
      etiquetaBoton: 'Dibuja en la recta',
      metodo: 'Primero el borde (el número de la inecuación). Si el signo tiene raya (≤ o ≥), el borde cumple y va ●; si no, va ○. «Mayor» se pinta a la derecha y «menor» a la izquierda.',
      explicacion: 'x > 2: ○ en 2 y hacia la derecha. x ≤ −1: ● en −1 y hacia la izquierda. x ≥ 4: ● en 4 y hacia la derecha.',
    },
    {
      tipo: 'escena', escena: 'inecuaciones-predice', sinPizarra: true,
      insignia: 'Paso 3 · ¿Cuándo se da vuelta el signo?',
      pregunta: 'Parte de 3 > 1. Antes de cada operación, predice si el signo se mantiene o se da vuelta.',
      etiquetaBoton: 'Predice cada operación',
      metodo: 'Sumar, restar o multiplicar por un positivo mueve o estira los dos números juntos. Multiplicar por un negativo los lleva al otro lado del cero en espejo.',
      explicacion: '3 + 5 > 1 + 5, 3 − 6 > 1 − 6 y 3 · 2 > 1 · 2: el signo se mantiene. 3 · (−2) = −6 y 1 · (−2) = −2, y −6 < −2: se dio vuelta.',
    },
    {
      tipo: 'escena', escena: 'inecuaciones-resolver', sinPizarra: true,
      insignia: 'Paso 4 · Resuelve con cuidado',
      pregunta: 'Despeja x en 4 − 2x ≥ 10.',
      etiquetaBoton: 'Despeja la x',
      metodo: 'Igual que en una ecuación: primero quita el número que suma y después divide por el que multiplica a la x. Si ese número es negativo, el signo se da vuelta.',
      explicacion: '4 − 2x ≥ 10 → −2x ≥ 6 → al dividir por −2 se da vuelta: x ≤ −3.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Presupuesto',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Tienes $5.000. Compras un cuaderno de $1.400 y lápices de $800 cada uno. ¿Cuántos lápices puedes comprar como máximo?',
      subpasos: [
        {
          instruccion: 'Con x lápices gastas 1.400 + 800x. ¿Qué signo lo compara con 5.000?',
          opciones: [
            { texto: '1.400 + 800x < 5.000', pista: 'Gastar justo $5.000 está permitido: el borde cuenta.' },
            { texto: '1.400 + 800x ≤ 5.000', correcta: true },
            { texto: '1.400 + 800x ≥ 5.000', pista: 'Eso diría que gastas $5.000 o más. Tu plata es un techo, no un piso.' },
          ],
          resumenOk: '1.400 + 800x ≤ 5.000',
        },
        {
          instruccion: 'Resta 1.400 a ambos lados. ¿Qué queda?',
          opciones: [
            { texto: '800x ≥ 3.600', pista: 'Restar no da vuelta el signo: solo multiplicar o dividir por un negativo.' },
            { texto: '800x ≤ 6.400', pista: 'Sumaste 1.400 en vez de restarlo: 5.000 − 1.400 = 3.600.' },
            { texto: '800x ≤ 3.600', correcta: true },
          ],
          resumenOk: '800x ≤ 3.600',
        },
        {
          instruccion: 'Divide por 800. ¿Qué queda?',
          opciones: [
            { texto: 'x ≤ 4,5', correcta: true },
            { texto: 'x ≥ 4,5', pista: '800 es positivo: el signo se mantiene.' },
            { texto: 'x ≤ 45', pista: '800 × 4 = 3.200 y sobran 400, que es media vez 800: 3.600 ÷ 800 = 4,5.' },
          ],
          resumenOk: 'x ≤ 4,5',
        },
        {
          instruccion: 'No se compra medio lápiz. ¿Cuántos como máximo?',
          opciones: [
            { texto: '5', pista: '5 lápices cuestan $4.000 y con el cuaderno suman $5.400: te pasas.' },
            { texto: '4', correcta: true },
            { texto: '4,5', pista: 'Los lápices se cuentan enteros. Busca el entero más grande que no pase de 4,5.' },
          ],
          resumenOk: 'Como máximo 4: 1.400 + 3.200 = 4.600 ≤ 5.000',
        },
      ],
      metodo: 'Arma la inecuación con el signo del límite, despeja como una ecuación y, si x cuenta cosas enteras, quédate con el entero que cumple.',
      explicacion: '1.400 + 800x ≤ 5.000 → 800x ≤ 3.600 → x ≤ 4,5 → como máximo 4 lápices. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Presupuesto',
      pregunta: 'Tienes $12.000. La entrada a la feria cuesta $2.000 y cada juego $1.500. ¿Cuántos juegos puedes comprar como máximo?',
      respuesta: 6,
      pistas: [
        { valor: 7, texto: '7 juegos cuestan $10.500 y con la entrada suman $12.500: te pasas.' },
        { valor: 8, texto: 'Olvidaste la entrada. Primero resta los $2.000 y después ve cuántos juegos caben en lo que queda.' },
      ],
      metodo: 'Escribe 2.000 + 1.500x ≤ 12.000, despeja x y quédate con el entero más grande que cumple.',
      metodoExtra: 'Después de pagar la entrada te quedan 12.000 − 2.000 pesos. ¿Cuántas veces cabe $1.500 en eso sin pasarse?',
      explicacion: '1.500x ≤ 10.000 → x ≤ 6,66… → como máximo 6 juegos. Comprueba: 2.000 + 9.000 = 11.000 ≤ 12.000, y con 7 serían 12.500.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES',
      pregunta: '¿Cuál es el mayor número entero que cumple 3 − 2x > −7?',
      respuesta: 4, teclaMenos: true,
      pistas: [
        { valor: 5, texto: 'Llegas a x < 5, pero el signo es estricto: el 5 no cumple. Prueba 3 − 2 · 5.' },
        { valor: 6, texto: 'Si te quedó x > 5, olvidaste dar vuelta el signo al dividir por −2.' },
        { valor: -5, texto: 'Revisa la división: −10 ÷ (−2) da +5, no −5.' },
      ],
      metodo: 'Resta 3 a ambos lados y divide por −2 (dando vuelta el signo). Después busca el entero más grande que cumpla.',
      metodoExtra: 'Al restar 3 queda −2x > −10. Divide por −2: ¿qué número queda a la derecha y hacia dónde apunta el signo ahora?',
      explicacion: '3 − 2x > −7 → −2x > −10 → x < 5. El mayor entero es 4. Comprueba: 3 − 8 = −5 > −7 ✓, y con 5: 3 − 10 = −7, que no es mayor que −7.',
    },
  ],
  grafico: 'inecuaciones-recta',
  cierre: 'Despeja como en una ecuación y da vuelta el signo solo al multiplicar o dividir por un negativo. Comprueba con un número de prueba.',
};

const FUNCION_LINEAL: ActividadCompletarPaso = {
  id: 'l14-funcion-lineal',
  tipo: 'completar-paso',
  titulo: 'Función Lineal',
  intro: {
    tipo: 'funcion-lineal-taximetro',
    texto: 'Haz avanzar el taxi de a un kilómetro y mira qué pasa con el taxímetro y con los puntos del gráfico.',
    conclusion: 'El taxímetro sigue una regla: f(x) = 300x + 700. El 700 es lo que marca en x = 0 (n, el valor inicial) y el 300 es lo que suma cada km (m, la pendiente). Como suma siempre lo mismo, los puntos quedan en una recta: por eso se llama función lineal.',
  },
  contexto: 'Una función lineal tiene un valor inicial (n) y un cambio que se repite (m).',
  pizarra: [],
  pasos: [
    {
      tipo: 'escena', escena: 'funcion-lineal-boleta', sinPizarra: true,
      insignia: 'Paso 1 · Una vez o por cada',
      pregunta: 'Sella cada renglón de la boleta: ¿se paga una vez, se cobra por cada unidad o no es parte de la regla?',
      etiquetaBoton: 'Sella cada renglón',
      metodo: 'Pregúntate si el monto cambia cuando compras más. Si se paga igual compres 1 o 10, es n. Si se suma de nuevo por cada unidad, es m. La cantidad comprada es la x y el total es el resultado f(x).',
      explicacion: 'Feria: f(x) = 800x + 200 (bolsa una vez, peras por kilo). Celular: f(x) = 1.000x + 5.000 (cargo fijo una vez, GB por cada uno).',
    },
    {
      tipo: 'escena', escena: 'funcion-lineal-rebelde', sinPizarra: true,
      insignia: 'Paso 2 · El punto rebelde',
      pregunta: 'En cada tabla hay un valor que no sigue el patrón. Encuéntralo y arregla su punto.',
      etiquetaBoton: 'Encuentra y arregla el punto',
      metodo: 'Una tabla es lineal si f(x) cambia siempre lo mismo cuando x sube 1. Mira los saltos entre valores vecinos: el rebelde es el que descuadra los dos saltos que lo rodean.',
      explicacion: 'Tabla 1: los saltos son +3, así que f(3) = 11 y f(x) = 3x + 2. Tabla 2: los saltos son −2, así que f(1) = 8 y f(x) = −2x + 10.',
    },
    {
      tipo: 'escena', escena: 'funcion-lineal-clavos', sinPizarra: true,
      insignia: 'Paso 3 · Dos clavos',
      pregunta: 'Grafica cada historia con dos clavos: uno en x = 0 y otro en x = 1.',
      etiquetaBoton: 'Clava los dos clavos',
      metodo: 'El primer clavo va en (0, n): lo que hay al comienzo. Desde ahí avanza 1 a la derecha y sube m si es positiva o baja si es negativa. Con dos puntos ya tienes la recta.',
      explicacion: 'Alcancía: (0, 2) y (1, 3), sube. Bidón: (0, 6) y (1, 4), baja. Bicicleta: (0, 3) y (1, 3), horizontal.',
    },
    {
      tipo: 'escena', escena: 'funcion-lineal-origen', sinPizarra: true,
      insignia: 'Paso 4 · Lineal o afín',
      pregunta: 'Quita la matrícula: baja la recta hasta que pase por el origen.',
      etiquetaBoton: 'Baja la recta',
      metodo: 'Cambiar n sube o baja toda la recta sin cambiar su inclinación. Sin matrícula, con 0 clases pagas 0: la recta pasa por (0, 0).',
      explicacion: 'Con n = 0 queda f(x) = 2x, que pasa por el origen: es lineal. Con matrícula, f(x) = 2x + 3 es afín.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Evaluar',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Una imprenta cobra $3.000 por el diseño y $250 por cada tarjeta. ¿Cuánto cuestan 40 tarjetas?',
      subpasos: [
        {
          instruccion: '¿Cuál es la función, si x es la cantidad de tarjetas?',
          opciones: [
            { texto: 'f(x) = 3.000x + 250', pista: 'El diseño se paga una sola vez: es n, el número suelto. Lo que se repite por tarjeta es m.' },
            { texto: 'f(x) = 250x + 3.000', correcta: true },
            { texto: 'f(x) = 3.250x', pista: 'Juntar los montos supone que el diseño se cobra en cada tarjeta. Se cobra una vez.' },
          ],
          resumenOk: 'f(x) = 250x + 3.000',
        },
        {
          instruccion: 'Reemplaza x = 40. ¿Qué queda?',
          opciones: [
            { texto: 'f(40) = 250 + 3.000 · 40', pista: 'El 40 multiplica al precio de cada tarjeta, no al diseño.' },
            { texto: 'f(40) = 250 · 40', pista: 'Falta el diseño: se paga igual, pidas las tarjetas que pidas.' },
            { texto: 'f(40) = 250 · 40 + 3.000', correcta: true },
          ],
          resumenOk: 'f(40) = 250 · 40 + 3.000',
        },
        {
          instruccion: 'Calcula. ¿Cuánto da?',
          opciones: [
            { texto: '10.000 + 3.000 = 13.000', correcta: true },
            { texto: '1.000 + 3.000 = 4.000', pista: 'Revisa la multiplicación: 250 · 4 = 1.000, así que 250 · 40 = 10.000.' },
            { texto: '250 · 43 = 10.750', pista: 'El 3.000 no se suma a la cantidad de tarjetas: primero multiplica y después suma el diseño.' },
          ],
          resumenOk: '$13.000',
        },
        {
          instruccion: 'Comprueba el sentido: si pidieras 0 tarjetas, ¿cuánto pagarías?',
          opciones: [
            { texto: '$0', pista: 'El diseño se paga igual. Reemplaza x = 0: 250 · 0 + 3.000.' },
            { texto: '$250', pista: '250 es lo que suma cada tarjeta. Con 0 tarjetas no se suma ninguna vez.' },
            { texto: '$3.000', correcta: true },
          ],
          resumenOk: 'f(0) = 3.000 = n, el valor inicial',
        },
      ],
      metodo: 'Arma f(x) = mx + n con lo que se repite (m) y lo fijo (n). Reemplaza x, multiplica primero y suma n al final.',
      explicacion: 'f(x) = 250x + 3.000 → f(40) = 10.000 + 3.000 = $13.000. Ahora hazlo tú.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Tu turno · Evaluar',
      pregunta: 'Un gimnasio cobra $10.000 de matrícula y $6.000 por cada mes. ¿Cuánto pagas en total por 5 meses?',
      respuesta: 40000,
      pistas: [
        { valor: 30000, texto: 'Olvidaste la matrícula: se paga una vez, además de los meses.' },
        { valor: 56000, texto: 'Confundiste m con n: lo que se repite cada mes son los $6.000, no la matrícula.' },
        { valor: 16000, texto: 'Sumaste la matrícula y un solo mes. Son 5 meses: multiplica el valor mensual por 5.' },
        { valor: 80000, texto: 'Multiplicaste también la matrícula por 5, pero se paga una sola vez.' },
      ],
      metodo: 'Arma f(x) = 6.000x + 10.000 y reemplaza x = 5.',
      metodoExtra: 'Primero los meses: 6.000 · 5. Después suma la matrícula, una sola vez.',
      explicacion: 'f(5) = 6.000 · 5 + 10.000 = 30.000 + 10.000 = $40.000.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Desde dos puntos',
      sinPizarra: true,
      pregunta: 'Otro juntos. Una función lineal cumple f(2) = 11 y f(5) = 20. Encuentra la función.',
      subpasos: [
        {
          instruccion: '¿Cuánto vale m?',
          opciones: [
            { texto: 'm = 20 ÷ 5 = 4', pista: 'Dividir y ÷ x solo sirve si la recta pasa por el origen. m es lo que cambia f(x) dividido por lo que cambia x.' },
            { texto: 'm = (20 − 11) ÷ (5 − 2) = 3', correcta: true },
            { texto: 'm = (5 − 2) ÷ (20 − 11) = 1/3', pista: 'Lo diste vuelta: arriba va lo que cambia f(x) y abajo lo que cambia x.' },
          ],
          resumenOk: 'm = 9 ÷ 3 = 3',
        },
        {
          instruccion: 'Usa el punto (2, 11) para encontrar n.',
          opciones: [
            { texto: 'n = 11', pista: '11 es f(2), el valor cuando x = 2. n es el valor cuando x = 0.' },
            { texto: 'n = 11 + 3 · 2 = 17', pista: 'Para volver de x = 2 a x = 0 retrocedes 2 pasos: la función baja 2 veces m, no sube.' },
            { texto: 'n = 11 − 3 · 2 = 5', correcta: true },
          ],
          resumenOk: 'n = 5',
        },
        {
          instruccion: 'Comprueba con el otro punto, x = 5.',
          opciones: [
            { texto: 'f(5) = 3 · 5 + 5 = 20 ✓', correcta: true },
            { texto: 'f(5) = 5 · 5 + 3 = 28', pista: 'm multiplica a la x y n se suma: 3 · 5 + 5.' },
            { texto: 'f(5) = 3 · 5 = 15', pista: 'Falta sumar n.' },
          ],
          resumenOk: 'f(x) = 3x + 5',
        },
      ],
      metodo: 'm = (diferencia de f(x)) ÷ (diferencia de x). Después usa un punto para despejar n y comprueba con el otro.',
      explicacion: 'm = 9 ÷ 3 = 3 y n = 11 − 6 = 5: f(x) = 3x + 5. Ahora el desafío.',
    },
    {
      tipo: 'numero', sinPizarra: true, insignia: 'Desafío tipo PAES',
      pregunta: 'Un estanque se vacía de forma constante. A las 2 horas tiene 340 litros y a las 6 horas, 260 litros. ¿Cuántos litros tenía al comienzo?',
      respuesta: 380, teclaMenos: true,
      pistas: [
        { valor: 340, texto: 'Esos son los litros a las 2 horas. Al comienzo (x = 0) había más, porque el estanque se vacía.' },
        { valor: 300, texto: 'Usaste m = +20, pero el agua baja: m = −20. Para volver de x = 2 a x = 0 hay que sumar lo que se perdió.' },
        { valor: 360, texto: 'Retrocediste solo 1 hora. De x = 2 a x = 0 son 2 horas: suma 2 veces 20.' },
        { valor: -20, texto: 'Esa es la pendiente m. Falta usarla para llegar a x = 0.' },
      ],
      metodo: 'Calcula m con los dos puntos (te dará negativa porque se vacía). Después vuelve de x = 2 a x = 0 para encontrar n.',
      metodoExtra: 'm = (260 − 340) ÷ (6 − 2). En 2 horas se pierden 2 veces 20 litros: ¿cuánto había antes de perderlos?',
      explicacion: 'm = −80 ÷ 4 = −20 litros por hora. n = 340 − (−20) · 2 = 340 + 40 = 380 litros. Comprueba: f(6) = −20 · 6 + 380 = 260 ✓.',
    },
  ],
  grafico: 'funcion-lineal-reglas',
  cierre: 'f(x) = mx + n: n es el valor inicial (en x = 0) y m es lo que cambia por cada 1 de x. Si m > 0 sube, si m < 0 baja y si m = 0 queda horizontal.',
};

const PROPORCIONALIDAD: ActividadCompletarPaso = {
  id: 'l40-proporcionalidad',
  tipo: 'completar-paso',
  titulo: 'Proporcionalidad Directa e Inversa',
  intro: {
    tipo: 'proporcionalidad',
    texto: 'Arrastra el círculo: cambia a la vez los kilos de peras que compras y los pintores que pintan una pared.',
    conclusion:
      'Las peras y el precio suben juntos, y precio ÷ kilos siempre da $1.200: eso es proporcionalidad directa. Con más pintores los minutos bajan, y pintores × minutos siempre da 60: eso es proporcionalidad inversa.',
  },
  contexto: 'Antes de calcular, decide si la relación es directa o inversa.',
  pizarra: [
    'Directa: una sube y la otra sube (y ÷ x constante)',
    'Inversa: una sube y la otra baja (x · y constante)',
    'Prueba del doble: ¿se duplica o se reduce a la mitad?',
  ],
  pasos: [
    {
      tipo: 'escena',
      escena: 'proporcionalidad-clasificar',
      insignia: 'Paso 1 · ¿Directa o inversa?',
      sinPizarra: true,
      pregunta: 'Lanza cada tarjeta: a la derecha si la relación es directa y a la izquierda si es inversa.',
      etiquetaBoton: 'Clasifica las tarjetas',
      metodo: 'Haz la prueba del doble: imagina que una cantidad se duplica. Si la otra también se duplica, es directa; si se reduce a la mitad, es inversa.',
      explicacion:
        'Directas: pan y precio, bencina y kilómetros, horas y sueldo. Inversas: pintores y horas, velocidad y tiempo, invitados y trozo de torta. En las inversas siempre hay algo fijo que se reparte: la sala, el viaje, la torta.',
    },
    {
      tipo: 'escena',
      escena: 'proporcionalidad-directa',
      insignia: 'Paso 2 · Directa: lo mismo a los dos',
      sinPizarra: true,
      pregunta: '2 kg de peras cuestan $2.400. Arma la escalera hasta llegar a 5 kg: elige qué hacerle a los kilos y después qué le pasa al precio.',
      etiquetaBoton: 'Resuélvelo en la escalera',
      metodo: 'Pasa primero por 1 kg y después llega a 5 kg. En una relación directa, al precio le haces exactamente lo mismo que a los kilos.',
      explicacion: '2 kg → $2.400; ÷ 2 → 1 kg → $1.200; × 5 → 5 kg → $6.000. Comprobación: 6.000 ÷ 5 = 1.200, el mismo precio por kilo.',
    },
    {
      tipo: 'escena',
      escena: 'proporcionalidad-inversa',
      insignia: 'Paso 3 · Inversa: lo contrario',
      sinPizarra: true,
      pregunta: '3 pintores tardan 8 horas en pintar una sala. ¿Cuánto tardan 4 pintores? Arma la escalera y mira el rectángulo de trabajo.',
      etiquetaBoton: 'Resuélvelo en la escalera',
      metodo: 'Pasa primero por 1 pintor y después llega a 4. En una relación inversa, a las horas les haces lo contrario: si los pintores se multiplican, las horas se dividen.',
      explicacion: '3 pintores → 8 h; ÷ 3 → 1 pintor → 24 h; × 4 → 4 pintores → 6 h. Comprobación: 3 × 8 = 24 y 4 × 6 = 24, el mismo trabajo total.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Receta',
      pregunta: 'Un queque para 4 personas lleva 300 g de harina. ¿Cuántos gramos se necesitan para 10 personas?',
      respuesta: 750,
      pistas: [
        { valor: 120, texto: 'Te dio menos harina, pero con más personas se necesita más: la relación es directa. Lo que hagas a las personas, hazlo a la harina.' },
        { valor: 3000, texto: 'Multiplicaste 300 por 10, pero la receta es para 4 personas, no para 1. Primero calcula la harina para 1 persona.' },
        { valor: 306, texto: 'Sumaste 6. En la proporcionalidad se multiplica o se divide, no se suma.' },
      ],
      metodo: 'Es directa: más personas, más harina. Calcula primero la harina para 1 persona y después para 10.',
      metodoExtra: 'Para 1 persona se divide la harina en 4. Sigue desde ahí.',
      explicacion: '300 ÷ 4 = 75 g por persona; 75 × 10 = 750 g. Comprobación: 750 ÷ 10 = 75, igual que 300 ÷ 4.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 5 · La trampa',
      pregunta: 'Un bus a 60 km/h demora 6 horas en un viaje. ¿Cuántas horas demora en el mismo viaje a 90 km/h?',
      respuesta: 4,
      pistas: [
        { valor: 9, texto: 'Usaste la regla de tres directa. Si el bus va más rápido, ¿demora más o menos? Haz la prueba del doble.' },
        { valor: 540, texto: 'Eso es 6 × 90. En la inversa lo que no cambia es velocidad × tiempo, y debe ser igual en los dos viajes.' },
      ],
      metodo: 'Más velocidad, menos tiempo: es inversa. El producto velocidad × tiempo (la distancia) no cambia.',
      metodoExtra: 'Calcula la distancia del viaje con el primer bus y después repártela a 90 km/h.',
      explicacion: '60 × 6 = 360 km. A 90 km/h: 360 ÷ 90 = 4 horas. Comprobación: 60 × 6 = 90 × 4 = 360.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · sin apoyo',
      sinPizarra: true,
      pregunta: '3 máquinas llenan 120 botellas en 4 horas. Al mismo ritmo, ¿cuántas botellas llenan 6 máquinas en 5 horas?',
      respuesta: 300,
      pistas: [
        { valor: 240, texto: 'Consideraste las máquinas, pero no las horas: también pasan de 4 a 5.' },
        { valor: 150, texto: 'Consideraste las horas, pero no las máquinas: también pasan de 3 a 6.' },
        { valor: 10, texto: 'Eso es lo que llena 1 máquina en 1 hora. Falta escalar a 6 máquinas y 5 horas.' },
      ],
      metodo: 'Las dos relaciones son directas: más máquinas, más botellas; más horas, más botellas. Calcula cuánto llena 1 máquina en 1 hora.',
      metodoExtra: 'Divide las 120 botellas por las 3 máquinas y por las 4 horas.',
      explicacion: '120 ÷ 3 = 40 botellas por máquina en 4 h; 40 ÷ 4 = 10 por máquina y por hora; 10 × 6 × 5 = 300 botellas.',
    },
  ],
  grafico: 'proporcionalidad-graficos',
  cierre:
    'Antes de calcular, decide: si una cantidad se duplica y la otra también, es directa (y ÷ x constante); si la otra se reduce a la mitad, es inversa (x · y constante).',
};

const CONCLUSION_NUMEROS: ActividadCompletarPaso = {
  id: 'l8-conclusion-numeros',
  tipo: 'completar-paso',
  titulo: 'Conclusión: Números',
  intro: {
    tipo: 'conclusion-numeros',
    texto: 'Cada estrella es un tema del eje. Une dos estrellas que estén conectadas y descubre el puente entre ellas.',
    conclusion:
      'Los temas del eje no son islas: el MCM sirve para las fracciones, los porcentajes son fracciones sobre 100, la raíz y el logaritmo deshacen la potencia, y la financiera junta porcentajes con potencias.',
  },
  contexto: 'Repaso del eje: elige la herramienta, caza las trampas y encadena temas.',
  pizarra: ['Repetir → MCM · Repartir → MCD', 'Encadenar % → multiplicar factores', 'Exponente desconocido → logaritmo'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'conclusion-numeros-herramientas',
      insignia: 'Paso 1 · Caja de herramientas',
      sinPizarra: true,
      pregunta: 'Para cada situación, arrastra la herramienta que la resuelve.',
      etiquetaBoton: 'Elige las herramientas',
      metodo: 'No calcules todavía: pregúntate qué pide el problema (coincidir, repartir, encadenar, ordenar operaciones, buscar un exponente o clasificar).',
      explicacion: 'Buses → MCM; dos descuentos → factores; años para duplicar → logaritmo; estuches iguales → MCD; 18 − 2 · (3 + 4)² → jerarquía; √50 → clasificar.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-numeros-error',
      insignia: 'Paso 2 · Caza el error',
      sinPizarra: true,
      pregunta: 'Tres cuadernos con un error cada uno. Toca la línea donde está la trampa.',
      etiquetaBoton: 'Revisa los cuadernos',
      metodo: 'Lee cada línea y pregúntate si la regla que usa es correcta: ¿los porcentajes se suman? ¿un decimal infinito es siempre irracional? ¿el log de un producto es un producto?',
      explicacion: '20 % + 10 % no es 30 % (son factores: 0,72); 0,333… es periódico, por lo tanto racional; log(8 · 4) = log 8 + log 4.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-numeros-relevo',
      insignia: 'Paso 3 · Relevo',
      sinPizarra: true,
      pregunta: 'Un problema en tres etapas: cada resultado pasa a la siguiente. Porcentaje → potencia → exponente.',
      etiquetaBoton: 'Corre el relevo',
      metodo: 'Ganar 10 % es multiplicar por 1,1. Cada año se multiplica de nuevo sobre lo acumulado.',
      explicacion: '100.000 · 1,1 = 110.000; 110.000 · 1,1 = 121.000; por eso 100.000 · 1,1² = 121.000 y n = 2.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Aplicar',
      pregunta: 'Un precio de $50.000 baja 20 % y después sube 20 %. ¿Cuántos pesos cuesta al final?',
      respuesta: 48000,
      pistas: [
        { valor: 50000, texto: 'Bajar y subir el mismo porcentaje no deja el precio igual: el 20 % de subida se calcula sobre el precio rebajado.' },
        { valor: 40000, texto: 'Ese es el precio después de bajar. Falta subir 20 % sobre $40.000.' },
      ],
      metodo: 'Multiplica los factores: × 0,8 y después × 1,2.',
      explicacion: '$50.000 · 0,8 = $40.000; $40.000 · 1,2 = $48.000. En total 0,8 · 1,2 = 0,96.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      sinPizarra: true,
      pregunta: 'Depositas $200.000 al 5 % de interés compuesto anual. ¿Cuántos pesos tendrás después de 2 años?',
      respuesta: 220500,
      pistas: [
        { valor: 220000, texto: 'Calculaste interés simple (5 % de $200.000 dos veces). En el compuesto, el año 2 gana sobre lo acumulado.' },
        { valor: 210000, texto: 'Eso es después de 1 año. Falta el segundo año.' },
        { valor: 20500, texto: 'Eso es solo lo que ganaste. La pregunta es cuánto tienes en total.' },
      ],
      metodo: 'Usa C · (1 + r)ⁿ: multiplica $200.000 por 1,05 dos veces.',
      explicacion: '$200.000 · 1,05 = $210.000; $210.000 · 1,05 = $220.500. Es 200.000 · 1,05² = 220.500.',
    },
  ],
  grafico: 'conclusion-numeros-constelacion',
  cierre:
    'El eje de Números es una red: antes de calcular elige la herramienta (MCM, MCD, factores, jerarquía, logaritmo o clasificar) y revisa las trampas típicas.',
};

const ANGULOS: ActividadCompletarPaso = {
  id: 'l20-angulos',
  tipo: 'completar-paso',
  titulo: 'Ángulos',
  intro: {
    tipo: 'angulos-transportador',
    texto: 'Arrastra la punta del rayo sobre el transportador. Encuentra un ángulo agudo, uno recto, uno obtuso y uno llano.',
    conclusion:
      'Un ángulo agudo mide menos de 90°, el recto exactamente 90° (una esquina), el obtuso entre 90° y 180°, y el llano 180° (una línea recta). Las esquinas y las líneas rectas son las dos medidas clave.',
  },
  contexto: 'Casi todo se resuelve con tres ideas: suman 90°, suman 180° o son iguales.',
  pizarra: ['Complementarios: suman 90°', 'Suplementarios: suman 180°', 'Opuestos por el vértice: iguales'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'angulos-cunas',
      insignia: 'Paso 1 · Complemento y suplemento',
      sinPizarra: true,
      pregunta: 'Hay una cuña de 35°. Elige la cuña que completa la esquina de 90° y después la que completa la línea recta.',
      etiquetaBoton: 'Encaja las cuñas',
      metodo: 'Lo que falta es la resta: 90° − 35° para la esquina y 180° − 35° para la línea recta.',
      explicacion: 'El complemento de 35° es 55° (35 + 55 = 90) y su suplemento es 145° (35 + 145 = 180).',
    },
    {
      tipo: 'escena',
      escena: 'angulos-dos-colores',
      insignia: 'Paso 2 · Paralelas y transversal',
      sinPizarra: true,
      pregunta: 'Dos paralelas cortadas por una transversal forman 8 ángulos. Uno mide 65°. Pinta los otros 7: agudo (65°) u obtuso (115°).',
      etiquetaBoton: 'Pinta los ángulos',
      metodo: 'En cada cruce, los opuestos por el vértice son iguales y los vecinos suman 180°. Las dos paralelas repiten el mismo dibujo.',
      explicacion: 'Solo hay dos medidas: 65° y 115° (65 + 115 = 180). Los alternos (forma de Z) son iguales y los conjugados (forma de C) suman 180°.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Ángulos en razón',
      pregunta: 'Dos ángulos complementarios están en razón 2 : 3. ¿Cuántos grados mide el menor?',
      respuesta: 36,
      pistas: [
        { valor: 54, texto: 'Ese es el mayor (3 partes). La pregunta es por el menor (2 partes).' },
        { valor: 18, texto: 'Eso es una parte (x). El menor son 2 partes: 2x.' },
        { valor: 72, texto: 'Usaste 180°. Complementarios suman 90°.' },
      ],
      metodo: 'Escribe los ángulos como 2x y 3x. Como son complementarios, 2x + 3x = 90°.',
      explicacion: '5x = 90° → x = 18°. Los ángulos miden 36° y 54°; el menor es 36°.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Ángulo exterior',
      pregunta: 'En un triángulo, dos ángulos interiores miden 50° y 60°. ¿Cuántos grados mide el ángulo exterior junto al tercer ángulo?',
      respuesta: 110,
      pistas: [
        { valor: 70, texto: 'Ese es el tercer ángulo interior. El exterior forma una línea recta con él: suman 180°.' },
        { valor: 250, texto: 'El exterior no es 360° menos algo: es el suplemento del ángulo interior que está a su lado.' },
      ],
      metodo: 'El ángulo exterior suma 180° con el interior de su lado. También es igual a la suma de los otros dos interiores.',
      explicacion: 'El tercer ángulo mide 180 − 50 − 60 = 70°. El exterior mide 180 − 70 = 110°, que es justo 50 + 60.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      sinPizarra: true,
      pregunta: 'Dos paralelas cortadas por una transversal forman dos ángulos conjugados internos que miden (3x + 10)° y (2x + 20)°. ¿Cuánto vale x?',
      respuesta: 30,
      pistas: [
        { valor: 10, texto: 'Igualaste los ángulos, pero los conjugados internos suman 180°, no son iguales.' },
        { valor: 100, texto: 'Ese es uno de los ángulos. La pregunta es por x.' },
        { valor: 12, texto: 'Usaste 90°. Los conjugados internos suman 180°.' },
      ],
      metodo: 'Los conjugados internos (forma de C) suman 180°: (3x + 10) + (2x + 20) = 180.',
      explicacion: '5x + 30 = 180 → 5x = 150 → x = 30. Los ángulos miden 100° y 80°.',
    },
  ],
  grafico: 'angulos-reglas',
  cierre:
    'Para cualquier ángulo desconocido busca una de tres relaciones: suman 90° (esquina), suman 180° (línea recta) o son iguales (opuestos por el vértice, alternos, correspondientes).',
};

const TRIANGULOS: ActividadCompletarPaso = {
  id: 'l21-triangulos',
  tipo: 'completar-paso',
  titulo: 'Triángulos',
  intro: {
    tipo: 'triangulos-esquinas',
    texto: 'Toca cada esquina del triángulo para arrancarla. ¿Qué forman las tres juntas?',
    conclusion:
      'Las tres esquinas juntas forman una línea recta, es decir, 180°. Pasa con cualquier triángulo: α + β + γ = 180°. Si conoces dos ángulos, el tercero es 180° menos su suma.',
  },
  contexto: 'Cuatro ideas resuelven casi todo: 180°, la desigualdad triangular, el área y los isósceles.',
  pizarra: ['α + β + γ = 180°', 'Lados menores: a + b > c', 'Área = (base × altura) / 2'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'triangulos-palitos',
      insignia: 'Paso 1 · ¿Puede existir?',
      sinPizarra: true,
      pregunta: 'Tienes palitos de 3 y 5. Para cada tercer palito, predice si cierra un triángulo y después pruébalo.',
      etiquetaBoton: 'Prueba los palitos',
      metodo: 'Ordena los tres largos y compara: la suma de los dos menores tiene que ser mayor que el mayor.',
      explicacion: 'Con 4 (3 + 4 > 5) y con 7 (3 + 5 > 7) sí cierra. Con 2 (3 + 2 = 5) y con 9 (3 + 5 < 9) no.',
    },
    {
      tipo: 'escena',
      escena: 'triangulos-duplicar',
      insignia: 'Paso 2 · Área',
      sinPizarra: true,
      pregunta: 'Un triángulo tiene base 8 y altura 5. Duplícalo para descubrir su área.',
      etiquetaBoton: 'Duplica el triángulo',
      metodo: 'Dos triángulos iguales forman un paralelogramo de la misma base y altura. Su área es base por altura.',
      explicacion: 'El paralelogramo mide 8 × 5 = 40 y el triángulo es la mitad: 20.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Isósceles',
      pregunta: 'En un triángulo isósceles, el ángulo del vértice (entre los lados iguales) mide 40°. ¿Cuántos grados mide cada ángulo de la base?',
      respuesta: 70,
      pistas: [
        { valor: 140, texto: 'Eso es lo que suman los dos ángulos de la base. Repártelo entre los dos.' },
        { valor: 40, texto: 'En un isósceles los iguales son los ángulos de la base, no el del vértice.' },
        { valor: 25, texto: 'Usaste 90°. Los tres ángulos suman 180°.' },
      ],
      metodo: 'Resta el ángulo del vértice a 180° y reparte lo que queda entre los dos ángulos iguales de la base.',
      explicacion: '(180° − 40°) / 2 = 140° / 2 = 70° cada uno.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · La altura correcta',
      pregunta: 'Un triángulo tiene base 10 cm, un lado inclinado de 7 cm y una altura (perpendicular a la base) de 6 cm. ¿Cuál es su área en cm²?',
      respuesta: 30,
      pistas: [
        { valor: 35, texto: 'Usaste el lado inclinado (7) como altura. La altura es la perpendicular: 6.' },
        { valor: 60, texto: 'Falta dividir por 2: el triángulo es la mitad del paralelogramo.' },
        { valor: 70, texto: 'Usaste el lado inclinado y no dividiste por 2.' },
      ],
      metodo: 'Usa la altura perpendicular, no el lado inclinado: (base × altura) / 2.',
      explicacion: '(10 × 6) / 2 = 30 cm². El lado de 7 cm no es la altura porque no es perpendicular a la base.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      sinPizarra: true,
      pregunta: 'Los ángulos de un triángulo miden x, 2x y 3x. ¿Cuántos grados mide el ángulo mayor?',
      respuesta: 90,
      pistas: [
        { valor: 30, texto: 'Ese es x, el ángulo menor. El mayor es 3x.' },
        { valor: 60, texto: 'Ese es 2x. El mayor es 3x.' },
        { valor: 45, texto: 'Usaste 90° como suma. Los ángulos de un triángulo suman 180°.' },
      ],
      metodo: 'Suma los tres ángulos e iguala a 180°: x + 2x + 3x = 180°.',
      explicacion: '6x = 180° → x = 30°. Los ángulos miden 30°, 60° y 90°: el mayor mide 90° (es un triángulo rectángulo).',
    },
  ],
  grafico: 'triangulos-reglas',
  cierre:
    'Los ángulos de un triángulo suman 180°; para existir, los dos lados menores deben sumar más que el mayor; el área es la mitad de base por altura (perpendicular); y en un isósceles los ángulos de la base son iguales.',
};

const PITAGORAS: ActividadCompletarPaso = {
  id: 'l22-pitagoras',
  tipo: 'completar-paso',
  titulo: 'Teorema de Pitágoras',
  intro: {
    tipo: 'pitagoras-verter',
    texto: 'Cada cateto tiene un cuadrado pegado. Vacía sus cuadraditos en el cuadrado de la hipotenusa. ¿Alcanzan?',
    conclusion:
      'Los 9 cuadraditos del cateto 3 y los 16 del cateto 4 llenan justo los 25 del cuadrado de la hipotenusa: 3² + 4² = 5². En todo triángulo rectángulo, a² + b² = c².',
  },
  contexto: 'Solo en triángulos rectángulos: la hipotenusa (c) está frente al ángulo de 90° y es el lado mayor.',
  pizarra: ['Hipotenusa: c² = a² + b²', 'Cateto: a² = c² − b²', 'Al final, saca la raíz'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'pitagoras-hipotenusa',
      insignia: 'Paso 1 · Encontrar la hipotenusa',
      sinPizarra: true,
      pregunta: 'El triángulo va a girar. En cada posición, toca el lado que es la hipotenusa.',
      etiquetaBoton: 'Toca la hipotenusa',
      metodo: 'Busca primero el cuadradito que marca los 90°. Los dos lados que lo forman son catetos; el que queda enfrente es la hipotenusa.',
      explicacion: 'La hipotenusa no tiene que estar abajo ni ser horizontal: siempre es el lado opuesto al ángulo recto.',
    },
    {
      tipo: 'escena',
      escena: 'pitagoras-recortar',
      insignia: 'Paso 2 · Buscar un cateto',
      sinPizarra: true,
      pregunta: 'Una escalera de 10 m está apoyada en una pared, con el pie a 6 m. ¿A qué altura llega? Trabaja con los cuadrados.',
      etiquetaBoton: 'Recorta y arma el cuadrado',
      metodo: 'La escalera es la hipotenusa. Al cuadrado de la hipotenusa le quitas el del cateto conocido, y lo que queda es el cuadrado de la altura.',
      explicacion: '10² − 6² = 100 − 36 = 64 y √64 = 8. La escalera llega a 8 m de altura.',
    },
    {
      tipo: 'escena',
      escena: 'pitagoras-cuerda',
      insignia: 'Paso 3 · ¿Es rectángulo?',
      sinPizarra: true,
      pregunta: 'Una cuerda tiene 12 tramos iguales. Divídela en tres lados y ténsala hasta formar una esquina de 90°.',
      etiquetaBoton: 'Tensa la cuerda',
      metodo: 'Tres lados forman un ángulo recto solo si el cuadrado del mayor es igual a la suma de los cuadrados de los otros dos.',
      explicacion: '3 + 4 + 5 = 12 y 3² + 4² = 25 = 5². Así trazaban esquinas rectas los constructores egipcios.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Calcular la hipotenusa',
      visual: 'pitagoras-poste',
      pregunta: 'Un cable va desde la punta de un poste de 12 m hasta un punto del suelo a 5 m de la base del poste. ¿Cuántos metros mide el cable?',
      respuesta: 13,
      pistas: [
        { valor: 17, texto: 'Sumaste 12 + 5. Lo que se suma son los cuadrados: 12² + 5².' },
        { valor: 169, texto: 'Eso es el cable al cuadrado. Falta sacar la raíz.' },
        { valor: 119, texto: 'Restaste, pero el cable es la hipotenusa: para la hipotenusa se suma.' },
      ],
      metodo: 'El cable es la hipotenusa (frente al ángulo recto entre el poste y el suelo). Suma los cuadrados de 12 y 5 y saca la raíz.',
      explicacion: '12² + 5² = 144 + 25 = 169 y √169 = 13. El cable mide 13 m (terna 5-12-13).',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'pitagoras-diagonal',
      pregunta: 'Un rectángulo tiene una diagonal de 26 cm y uno de sus lados mide 10 cm. ¿Cuál es su perímetro en cm?',
      respuesta: 68,
      pistas: [
        { valor: 24, texto: 'Ese es el lado que faltaba. El perímetro suma los cuatro lados.' },
        { valor: 34, texto: 'Sumaste 10 + 24 una sola vez. El rectángulo tiene dos lados de cada medida.' },
        { valor: 72, texto: 'Usaste la diagonal como lado. Primero calcula el otro lado con Pitágoras.' },
      ],
      metodo: 'La diagonal divide el rectángulo en dos triángulos rectángulos: la diagonal es la hipotenusa y los lados son los catetos.',
      explicacion: '26² − 10² = 676 − 100 = 576 y √576 = 24. Perímetro = 2 · 10 + 2 · 24 = 68 cm.',
    },
  ],
  grafico: 'pitagoras-reglas',
  cierre:
    'En un triángulo rectángulo, a² + b² = c²: para la hipotenusa se suman los cuadrados, para un cateto se restan, y al final siempre se saca la raíz.',
};

const SEMEJANZA: ActividadCompletarPaso = {
  id: 'l24-semejanza',
  tipo: 'completar-paso',
  titulo: 'Semejanza y Thales',
  intro: {
    tipo: 'semejanza-pellizco',
    texto: 'Pellizca el triángulo (o usa los botones) para agrandarlo al doble y achicarlo a la mitad. ¿Qué cambia y qué no?',
    conclusion:
      'Los tres lados se multiplican por el mismo número k y los ángulos no cambian. Dos triángulos así son semejantes: misma forma, distinto tamaño.',
  },
  contexto: 'Semejantes: ángulos iguales y lados proporcionales. Basta con dos ángulos iguales (AA).',
  pizarra: ['Lados homólogos: frente al mismo ángulo', 'Thales: AD/DB = AE/EC', 'Áreas: × k²'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'semejanza-homologos',
      insignia: 'Paso 1 · Lados homólogos',
      sinPizarra: true,
      pregunta: 'Los triángulos son semejantes, pero el grande está girado. Une cada lado del chico con su homólogo en el grande.',
      etiquetaBoton: 'Une los lados',
      metodo: 'Los arcos marcan ángulos iguales. Dos lados son homólogos si están frente a ángulos con la misma cantidad de arcos.',
      explicacion: 'Frente al ángulo de un arco: 4 y 8; de dos arcos: 6 y 12; de tres arcos: 7 y 14. Todas las razones dan k = 2.',
    },
    {
      tipo: 'escena',
      escena: 'semejanza-thales',
      insignia: 'Paso 2 · Teorema de Thales',
      sinPizarra: true,
      pregunta: 'Tres rectas paralelas (L₁, L₂ y L₃) cortan dos transversales. Construye con bloques el tramo que falta y tiende L₃: solo queda paralela si el tramo es correcto.',
      etiquetaBoton: 'Construye el tramo',
      metodo: 'Las paralelas cortan las dos transversales en la misma proporción. Mira cuántas veces el primer tramo de la derecha contiene al de la izquierda, y aplica lo mismo abajo.',
      explicacion: 'Ronda 1: 2/3 = 4/6 (todo × 2). Ronda 2: 4/6 = 6/9 (todo × 1,5). En Thales se multiplica, no se suma.',
    },
    {
      tipo: 'escena',
      escena: 'semejanza-estampar',
      insignia: 'Paso 3 · Áreas semejantes',
      sinPizarra: true,
      pregunta: 'Un triángulo de lado 6 es semejante a uno de lado 2. Predice cuántas copias del chico lo cubren y estámpalas.',
      etiquetaBoton: 'Estampa las copias',
      metodo: 'La razón de los lados es k = 6/2 = 3. El área crece en dos direcciones a la vez.',
      explicacion: 'k = 3, así que el área se multiplica por 3² = 9: caben 9 copias.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Sombras',
      visual: 'semejanza-sombras',
      pregunta: 'A la misma hora, un poste de 2 m da una sombra de 3 m y un edificio da una sombra de 15 m. ¿Cuántos metros mide el edificio?',
      respuesta: 10,
      pistas: [
        { valor: 14, texto: 'Restaste 1 porque la sombra del poste es 1 m más larga. En semejanza no se suma ni se resta: se multiplica por k.' },
        { valor: 5, texto: 'Eso es k = 15/3. Falta multiplicar la altura del poste por k.' },
        { valor: 30, texto: 'Multiplicaste 15 por 2, pero no dividiste por 3. Mantén el mismo orden: altura/sombra en los dos.' },
      ],
      metodo: 'El sol forma triángulos semejantes: altura/sombra es igual para el poste y el edificio. Plantea 2/3 = h/15.',
      explicacion: '2/3 = h/15 → h = (2 × 15) / 3 = 10 m. La sombra del edificio es 5 veces la del poste, y su altura también.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'semejanza-cruce',
      pregunta: 'Dos rectas se cruzan en O entre dos paralelas. Sobre una recta, AO = 4 y OC = 6; sobre la otra, BO = 6. ¿Cuánto mide OD?',
      respuesta: 9,
      pistas: [
        { valor: 8, texto: 'Sumaste 2 (de 4 a 6). Los triángulos son semejantes: se multiplica por 1,5, no se suma.' },
        { valor: 4, texto: 'Mezclaste las rectas. Cada razón va sobre una misma recta: AO/OC = BO/OD.' },
      ],
      metodo: 'Los triángulos enfrentados en O son semejantes (ángulos opuestos por el vértice y alternos). Cada razón sigue una misma recta: AO/OC = BO/OD.',
      explicacion: '4/6 = 6/OD → 4 · OD = 36 → OD = 9.',
    },
  ],
  grafico: 'semejanza-reglas',
  cierre:
    'Figuras semejantes tienen ángulos iguales y lados multiplicados por el mismo k; compara siempre lados homólogos, en Thales la paralela reparte en la misma proporción, y las áreas crecen con k².',
};

const AREAS: ActividadCompletarPaso = {
  id: 'l25-areas',
  tipo: 'completar-paso',
  titulo: 'Áreas y perímetros',
  intro: {
    tipo: 'areas-cerca',
    texto: 'Tienes 20 m de cerca para encerrar un pasto rectangular. Arrastra el lado y prueba varias formas. ¿Cuál encierra más pasto?',
    conclusion:
      'La cerca (perímetro) siempre mide 20 m, pero el pasto (área) va de 9 m² en un rectángulo de 9 × 1 a 25 m² en un cuadrado de 5 × 5. El perímetro mide el borde; el área, lo que cubre por dentro.',
  },
  contexto: 'Perímetro = largo del borde. Área = lo que cubre por dentro, con la altura perpendicular a la base.',
  pizarra: ['Paralelogramo: b × h', 'Trapecio: (B + b) × h / 2', 'Círculo: π r²'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'areas-paralelogramo',
      insignia: 'Paso 1 · Paralelogramo',
      sinPizarra: true,
      pregunta: 'Un paralelogramo tiene base 8, un lado inclinado de 5 y altura 4. Recórtalo y transfórmalo en un rectángulo.',
      etiquetaBoton: 'Recorta y arrastra',
      metodo: 'Al mover la esquina recortada al otro lado se forma un rectángulo con la misma base y la misma altura.',
      explicacion: 'Base × altura = 8 × 4 = 32. El lado inclinado de 5 solo sirve para el perímetro: 2 · (8 + 5) = 26.',
    },
    {
      tipo: 'escena',
      escena: 'areas-trapecio',
      insignia: 'Paso 2 · Trapecio',
      sinPizarra: true,
      pregunta: 'Busca el rectángulo de altura 5 que tenga la misma área que el trapecio: lo que sobra (ámbar) debe igualar a lo que falta (rojo).',
      etiquetaBoton: 'Ajusta el rectángulo',
      metodo: 'El ancho correcto está entre la base menor y la mayor. Fíjate cómo cambian «sobra» y «falta» al ensanchar.',
      explicacion: 'El ancho es el promedio de las bases: (10 + 4) / 2 = 7. Área = 7 × 5 = 35, igual que ((10 + 4) × 5) / 2.',
    },
    {
      tipo: 'escena',
      escena: 'areas-rueda',
      insignia: 'Paso 3 · Círculo',
      sinPizarra: true,
      pregunta: 'Una rueda de diámetro 2 da una vuelta sobre una regla. Predice dónde termina y después calcula su área.',
      etiquetaBoton: 'Haz rodar la rueda',
      metodo: 'En una vuelta, la rueda recorre todo su borde: π veces el diámetro. Para el área se usa el radio, la mitad del diámetro.',
      explicacion: 'Perímetro = π · 2 ≈ 6,28. Área = π · 1² = π ≈ 3,14.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Zona sombreada',
      visual: 'areas-patio-piscina',
      pregunta: 'Un patio cuadrado de 10 m de lado tiene una piscina rectangular de 6 m × 4 m. ¿Cuántos m² de pasto quedan alrededor de la piscina?',
      respuesta: 76,
      pistas: [
        { valor: 124, texto: 'Sumaste las áreas. El pasto es lo que queda: se resta la piscina.' },
        { valor: 24, texto: 'Esa es el área de la piscina. Réstala del área del patio.' },
        { valor: 40, texto: 'Ese es el perímetro del patio. Aquí se necesita el área: 10 × 10.' },
      ],
      metodo: 'Zona sombreada = figura grande − figura de adentro.',
      explicacion: 'Patio: 10 × 10 = 100 m². Piscina: 6 × 4 = 24 m². Pasto: 100 − 24 = 76 m².',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'areas-terreno',
      pregunta: 'Un terreno rectangular tiene un área de 48 m² y uno de sus lados mide 6 m. ¿Cuál es su perímetro en metros?',
      respuesta: 28,
      pistas: [
        { valor: 8, texto: 'Ese es el otro lado. El perímetro suma los cuatro lados.' },
        { valor: 14, texto: 'Sumaste 6 + 8 una vez. El rectángulo tiene dos lados de cada medida.' },
        { valor: 54, texto: 'Sumaste el área y el lado. Primero despeja el otro lado: 48 / 6.' },
      ],
      metodo: 'Despeja el lado que falta desde el área (área / lado conocido) y después suma los cuatro lados.',
      explicacion: 'Otro lado = 48 / 6 = 8 m. Perímetro = 2 · (6 + 8) = 28 m.',
    },
  ],
  grafico: 'areas-reglas',
  cierre:
    'El perímetro mide el borde y el área lo de adentro; la altura siempre es perpendicular, el trapecio promedia sus bases y el círculo usa el radio.',
};

const HOMOTECIA: ActividadCompletarPaso = {
  id: 'l26-homotecia',
  tipo: 'completar-paso',
  titulo: 'Homotecia',
  intro: {
    tipo: 'homotecia-centro',
    texto: 'La figura amarilla es la imagen de la celeste con razón k = 2 desde el centro O. Mueve O hasta que la imagen calce en el marco.',
    conclusion:
      'La imagen depende del centro: cada vértice está en la recta que sale de O y pasa por el vértice original, a k veces la distancia. El centro es el único punto que no se mueve.',
  },
  contexto: 'Homotecia: desde un centro O, cada punto se aleja o se acerca en la razón k por su recta.',
  pizarra: ["P' = O + k · (P − O)", 'k < 0: al otro lado de O', 'Lados × |k| · áreas × k²'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'homotecia-clavar',
      insignia: 'Paso 1 · Imagen de un punto',
      sinPizarra: true,
      pregunta: 'El centro es O = (1, 1) y la razón es k = 2. Toca en la cuadrícula dónde quedan las imágenes de P y Q.',
      etiquetaBoton: 'Clava las imágenes',
      metodo: 'Cuenta cuánto se mueve el punto desde O (a la derecha y hacia arriba), duplica ese movimiento y hazlo de nuevo desde O.',
      explicacion: "P está 2 a la derecha y 1 arriba de O; el doble es 4 y 2, así que P' = (1 + 4, 1 + 2) = (5, 3). Del mismo modo, Q' = (3, 5).",
    },
    {
      tipo: 'escena',
      escena: 'homotecia-negativa',
      insignia: 'Paso 2 · Razón negativa',
      sinPizarra: true,
      pregunta: 'La sombra gris es la imagen de la figura celeste. Elige la razón k que la produce.',
      etiquetaBoton: 'Elige la razón',
      metodo: 'Mira dos cosas: ¿la sombra es más grande o más chica? ¿Está del mismo lado de O o del otro lado?',
      explicacion: 'La sombra es la mitad de la figura y está al otro lado del centro: k = −½.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Áreas',
      visual: 'homotecia-area',
      teclaMenos: true,
      pregunta: 'Un triángulo de 8 cm² de área se transforma con una homotecia de razón k = −3. ¿Cuál es el área de la imagen en cm²?',
      respuesta: 72,
      pistas: [
        { valor: -72, texto: 'Un área no puede ser negativa. El área se multiplica por k², y (−3)² = 9.' },
        { valor: 24, texto: 'Multiplicaste por |k|. Eso vale para los lados; el área se multiplica por k².' },
        { valor: -24, texto: 'Multiplicaste por k. El área se multiplica por k² = 9 y siempre es positiva.' },
      ],
      metodo: 'El signo de k solo indica de qué lado queda la imagen. Para áreas se usa k².',
      explicacion: '(−3)² = 9, así que el área de la imagen es 8 × 9 = 72 cm².',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Escala',
      visual: 'homotecia-escala',
      pregunta: 'En un plano a escala 1:50, una pared mide 6 cm. ¿Cuántos metros mide la pared real?',
      respuesta: 3,
      pistas: [
        { valor: 300, texto: 'Esa es la medida en centímetros. Pásala a metros: 100 cm = 1 m.' },
        { valor: 56, texto: 'Sumaste 6 + 50. La escala 1:50 significa que la medida real es 50 veces la del plano.' },
      ],
      metodo: 'Escala 1:50: cada centímetro del plano son 50 cm reales. Multiplica y después convierte a metros.',
      explicacion: '6 × 50 = 300 cm = 3 m.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'homotecia-rayo',
      pregunta: "Se aplica una homotecia de centro O = (2, 1) y razón k = 3 al punto P = (4, 2). ¿Cuál es la abscisa (coordenada x) de P'?",
      respuesta: 8,
      pistas: [
        { valor: 12, texto: 'Multiplicaste 4 por 3, pero el centro no es el origen. Primero resta el centro: 4 − 2.' },
        { valor: 6, texto: 'Eso es 3 · (4 − 2). Falta volver a sumar el centro: 2 + 6.' },
        { valor: 7, texto: 'Sumaste 4 + 3. La razón multiplica la distancia al centro, no se suma.' },
      ],
      metodo: "P' = O + k · (P − O). Hazlo solo con las coordenadas x: 2 + 3 · (4 − 2).",
      explicacion: "x' = 2 + 3 · (4 − 2) = 2 + 6 = 8. (Y y' = 1 + 3 · (2 − 1) = 4, así que P' = (8, 4).)",
    },
  ],
  grafico: 'homotecia-reglas',
  cierre:
    'En una homotecia cada punto se mueve por la recta que lo une con el centro: P\' = O + k · (P − O). Si k es negativo cruza al otro lado; los lados se multiplican por |k| y las áreas por k².',
};

const VOLUMEN: ActividadCompletarPaso = {
  id: 'l41-volumen',
  tipo: 'completar-paso',
  titulo: 'Volumen y cuerpos geométricos',
  intro: {
    tipo: 'volumen-cajas',
    texto: 'Cambia el largo, el ancho y el alto de la caja. Arma dos cajas distintas que tengan 24 cubitos.',
    conclusion:
      'El largo por el ancho dice cuántos cubitos tiene cada capa (la base) y el alto, cuántas capas hay. Por eso el volumen es base × altura: l × a × h.',
  },
  contexto: 'Volumen = lo que cabe adentro (cm³). Área de superficie = lo que cubre por fuera (cm²).',
  pizarra: ['V = base × altura', 'Cilindro: V = π r² h', '1 L = 1.000 cm³'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'volumen-red',
      insignia: 'Paso 1 · Área de superficie',
      sinPizarra: true,
      pregunta: 'Abre una caja de 4 × 3 × 2, empareja sus caras iguales y calcula cuánto cartón la cubre.',
      etiquetaBoton: 'Abre y empareja',
      metodo: 'Una caja tiene 6 caras: cada una tiene una gemela al frente. Suma las áreas de las 3 distintas y multiplica por 2.',
      explicacion: '4 × 3 = 12, 4 × 2 = 8 y 2 × 3 = 6. Área total = 2 · (12 + 8 + 6) = 52.',
    },
    {
      tipo: 'escena',
      escena: 'volumen-monedas',
      insignia: 'Paso 2 · Cilindro',
      sinPizarra: true,
      pregunta: 'Una lata mide 6 de diámetro y 5 de alto. Elige la moneda que sirve de base y llénala apilando capas.',
      etiquetaBoton: 'Elige la base',
      metodo: 'La base del cilindro es un círculo cuyo radio es la mitad del diámetro. El volumen es el área de la base por la altura.',
      explicacion: 'r = 6 / 2 = 3. Base = π · 3² = 9π. V = 9π · 5 = 45π.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Litros',
      visual: 'volumen-pecera',
      pregunta: 'Una pecera mide 50 cm de largo, 30 cm de ancho y 20 cm de alto. ¿Cuántos litros de agua le caben?',
      respuesta: 30,
      pistas: [
        { valor: 30000, texto: 'Ese es el volumen en cm³. Para pasar a litros divide por 1.000.' },
        { valor: 3000, texto: 'Dividiste por 10. Un litro son 1.000 cm³.' },
        { valor: 100, texto: 'Sumaste las medidas. El volumen se obtiene multiplicando largo × ancho × alto.' },
      ],
      metodo: 'Calcula el volumen en cm³ (largo × ancho × alto) y divide por 1.000 para pasar a litros.',
      explicacion: '50 × 30 × 20 = 30.000 cm³ = 30 litros.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Cubo',
      visual: 'volumen-cubo',
      pregunta: 'Un cubo tiene un volumen de 64 cm³. ¿Cuál es su área total en cm²?',
      respuesta: 96,
      pistas: [
        { valor: 16, texto: 'Esa es el área de una cara. Un cubo tiene 6 caras iguales.' },
        { valor: 24, texto: 'Multiplicaste la arista por 6. Cada cara mide arista × arista.' },
        { valor: 384, texto: 'Multiplicaste el volumen por 6. Primero busca la arista: ¿qué número al cubo da 64?' },
      ],
      metodo: 'Busca la arista: el número que multiplicado tres veces por sí mismo da 64. Después suma las 6 caras.',
      explicacion: 'La arista es 4 (4 × 4 × 4 = 64). Cada cara mide 4 × 4 = 16 y el área total es 6 × 16 = 96 cm².',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'volumen-estanque',
      pregunta: 'Un estanque cilíndrico tiene 6 m de diámetro y 4 m de alto. Su volumen es k·π m³. ¿Cuánto vale k?',
      respuesta: 36,
      pistas: [
        { valor: 144, texto: 'Usaste el diámetro como radio. El radio es 6 / 2 = 3.' },
        { valor: 24, texto: 'Eso es 2 · 3 · 4, el área lateral (la etiqueta), no el volumen. El volumen es π · r² · h.' },
        { valor: 9, texto: 'Esa es el área de la base (π · 3²). Falta multiplicar por la altura.' },
      ],
      metodo: 'V = π · r² · h. Primero pasa del diámetro al radio.',
      explicacion: 'r = 3, así que V = π · 3² · 4 = π · 9 · 4 = 36π m³. k = 36.',
    },
  ],
  grafico: 'volumen-reglas',
  cierre:
    'El volumen es base × altura (cubo a³, caja l × a × h, cilindro π r² h) y el área total suma todas las caras. En el cilindro usa el radio, y recuerda que 1 litro son 1.000 cm³.',
};

const PROBABILIDAD_SIMPLE: ActividadCompletarPaso = {
  id: 'l30-probabilidad-simple',
  tipo: 'completar-paso',
  titulo: 'Probabilidad simple',
  intro: {
    tipo: 'simple-bolsas',
    texto: 'Noche de juegos de mesa. Para ganar, sacas una bolita dorada de una bolsa. ¿Cuál conviene?',
    conclusion:
      'Conviene la bolsa A: 2/5 = 40% contra 3/9 ≈ 33%. La bolsa B tiene más premios, pero también más bolitas. Para comparar probabilidades importa qué parte del total te sirve, no cuántos casos son.',
  },
  contexto: 'Cuenta casos con cuidado: 3 + 4 y 4 + 3 por separado, lo repetido una sola vez y, si conviene, por el lado contrario.',
  pizarra: ['P(A) = favorables / posibles', 'P(A o B) = P(A) + P(B) − P(A y B)', 'P(al menos uno) = 1 − P(ninguno)'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'simple-dados-suma',
      insignia: 'Paso 1 · Dos dados',
      sinPizarra: true,
      pregunta: 'Lanzas un dado azul y uno rojo. Arma con los dados todas las parejas que suman 7 y guárdalas.',
      etiquetaBoton: 'Arma las parejas',
      metodo: 'Prueba cada cara del dado azul, del 1 al 6: con cada una hay una sola cara del rojo que completa 7.',
      explicacion: 'Suman 7: 1 + 6, 2 + 5, 3 + 4, 4 + 3, 5 + 2 y 6 + 1. Son 6 de las 6 × 6 = 36 parejas posibles, P = 6/36 = 1/6. Azul 3 con rojo 4 y azul 4 con rojo 3 son resultados distintos.',
    },
    {
      tipo: 'escena',
      escena: 'simple-fichas-o',
      insignia: 'Paso 2 · La regla «o»',
      sinPizarra: true,
      pregunta: 'Una caja tiene fichas del 1 al 12. Pinta los múltiplos de 2 y los múltiplos de 3, y cuenta cuántas cumplen «múltiplo de 2 o de 3».',
      etiquetaBoton: 'Pinta las fichas',
      metodo: '«A o B» cuenta cada ficha que tenga al menos una marca, una sola vez.',
      explicacion: '6 múltiplos de 2 y 4 de 3, pero el 6 y el 12 están en ambos: 6 + 4 − 2 = 8. P(2 o 3) = 8/12 = 2/3.',
    },
    {
      tipo: 'escena',
      escena: 'simple-sin-seis',
      insignia: 'Paso 3 · Al menos un 6',
      sinPizarra: true,
      pregunta: 'Vuelves a lanzar los dos dados. ¿En cuántas parejas sale al menos un 6? Cuéntalo por el lado contrario.',
      etiquetaBoton: 'Tacha y cuenta',
      metodo: '«Al menos un 6» es todo menos «ningún 6». Sin el 6, cada dado tiene 5 caras.',
      explicacion: 'Sin ningún 6 hay 5 × 5 = 25 parejas, así que con al menos un 6 hay 36 − 25 = 11. P = 11/36 = 1 − 25/36. Ojo: 6 + 6 = 12 cuenta dos veces la pareja 6 + 6.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Suma 8',
      pregunta: 'Resolvamos uno juntos. Lanzas dos dados. ¿Cuál es la probabilidad de que sumen 8?',
      subpasos: [
        {
          instruccion: '¿Cuántos resultados tiene Ω con dos dados?',
          opciones: [
            { texto: '12', pista: 'Sumaste las caras. Cada cara del primer dado se combina con las 6 del segundo: 6 × 6.' },
            { texto: '11', pista: '11 son las sumas posibles (de 2 a 12), pero no son igual de probables. Cuenta parejas.' },
            { texto: '36', correcta: true },
          ],
          resumenOk: 'Ω tiene 6 × 6 = 36 parejas',
        },
        {
          instruccion: '¿Qué parejas suman 8?',
          opciones: [
            { texto: '2 + 6, 3 + 5 y 4 + 4', pista: '2 + 6 y 6 + 2 son parejas distintas: el 6 puede salir en cualquiera de los dos dados.' },
            { texto: '2 + 6, 3 + 5, 4 + 4, 5 + 3 y 6 + 2', correcta: true },
            { texto: '1 + 7, 2 + 6, 3 + 5, 4 + 4, 5 + 3, 6 + 2 y 7 + 1', pista: 'Un dado no tiene 7. Revisa las parejas que empiezan o terminan en 7.' },
          ],
          resumenOk: '5 parejas: 2 + 6, 3 + 5, 4 + 4, 5 + 3 y 6 + 2',
        },
        {
          instruccion: 'El 4 + 4 aparece una sola vez. Entonces, P(suma 8) =',
          opciones: [
            { texto: '5/11', pista: 'El total no son las 11 sumas posibles, sino las 36 parejas.' },
            { texto: '6/36', pista: 'El 4 + 4 es una sola pareja: al revés da la misma. Son 5 casos.' },
            { texto: '5/36', correcta: true },
          ],
          resumenOk: 'P(suma 8) = 5/36',
        },
      ],
      metodo: 'Ω = 36 parejas. Cuenta las parejas favorables, con el doble (4 + 4) una sola vez.',
      explicacion: 'Hay 5 parejas que suman 8 de 36 posibles: P = 5/36. Ahora hazlo tú con otras sumas.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Suma 9 o 10',
      pregunta: 'Lanzas dos dados. ¿Cuántas de las 36 parejas suman 9 o 10?',
      respuesta: 7,
      pistas: [
        { valor: 4, texto: 'Esas son las parejas que suman 9. Falta agregar las que suman 10.' },
        { valor: 3, texto: 'Esas son las parejas que suman 10. Falta agregar las que suman 9.' },
        { valor: 8, texto: 'El 5 + 5 es una sola pareja: al revés da la misma.' },
        { valor: 5, texto: 'Revisa las parejas al revés: 3 + 6 y 6 + 3 son distintas.' },
      ],
      metodo: 'Igual que en el ejemplo: cuenta las parejas de cada suma. Ninguna pareja suma 9 y 10 a la vez, así que se suman directo.',
      metodoExtra: 'Suma 9 empieza en 3 + 6; suma 10 empieza en 4 + 6.',
      explicacion: 'Suma 9: 3 + 6, 4 + 5, 5 + 4, 6 + 3 (4 parejas). Suma 10: 4 + 6, 5 + 5, 6 + 4 (3 parejas). 4 + 3 = 7, P = 7/36.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · La regla «o»',
      pregunta: 'En un curso de 30 estudiantes, 12 juegan fútbol, 10 juegan básquetbol y 4 juegan ambos. ¿Cuántos juegan fútbol o básquetbol?',
      respuesta: 18,
      pistas: [
        { valor: 22, texto: 'Los 4 que juegan ambos están dentro de los 12 y también de los 10: los contaste dos veces.' },
        { valor: 14, texto: 'Restaste los 4 dos veces. Se repiten una sola vez, así que se restan una vez.' },
        { valor: 8, texto: '8 son los que juegan solo fútbol. «Fútbol o básquetbol» también incluye a los de básquetbol.' },
      ],
      metodo: 'Igual que con las fichas: suma los dos grupos y resta una vez a los que están en ambos.',
      metodoExtra: '12 + 10 − 4.',
      explicacion: '12 + 10 − 4 = 18 estudiantes. Al elegir uno al azar, P(fútbol o básquetbol) = 18/30 = 3/5.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta: 'Lanzas dos dados. ¿Cuál es el porcentaje de probabilidad de que salga al menos un número par? Escribe solo el número.',
      respuesta: 75,
      pistas: [
        { valor: 25, texto: '25% es la probabilidad de que ningún dado sea par. «Al menos uno» es el complemento.' },
        { valor: 50, texto: 'Ese es un solo dado. Con dos dados, el par puede salir en cualquiera de los dos.' },
        { valor: 100, texto: 'Sumaste 50% + 50%, pero las parejas con par en ambos dados se cuentan dos veces. Usa el complemento.' },
      ],
      metodo: 'Usa el complemento, como con el 6: cuenta las parejas sin ningún número par y réstalas del total.',
      metodoExtra: 'Cada dado tiene 3 impares: sin pares hay 3 × 3 = 9 parejas de 36.',
      explicacion: 'Sin ningún par hay 3 × 3 = 9 de 36 parejas (25%). Entonces P(al menos un par) = 1 − 9/36 = 27/36 = 3/4 = 75%.',
    },
  ],
  grafico: 'probabilidad-simple-reglas',
  cierre:
    'Compara probabilidades como fracciones del total. Con dos dados hay 36 parejas. En «A o B» resta lo repetido una vez, y para «al menos uno» usa 1 − P(ninguno).',
};

const REGLAS_PROBABILIDAD: ActividadCompletarPaso = {
  id: 'l55-reglas-probabilidad',
  tipo: 'completar-paso',
  titulo: 'Reglas de Probabilidad',
  intro: {
    tipo: 'reglas-dado',
    texto: 'Lanzas un dado y hay dos apuestas: «par o mayor que 4» y «par y mayor que 4». Antes de calcular, predice cuál gana más seguido.',
    conclusion:
      '«O» basta con cumplir una condición: gana con 4 caras. «Y» exige las dos: gana solo con el 6. Cada palabra tiene su regla, y cada regla tiene dos casos. Los vas a ordenar en un mapa de 4 casillas.',
  },
  contexto: 'Dos preguntas deciden la regla: ¿dice «o» o «y»? Y después: ¿pueden pasar juntos? o ¿lo primero cambia lo segundo?',
  pizarra: ['«o», no juntos: P(A) + P(B)', '«o», sí juntos: P(A) + P(B) − P(A y B)', '«y»: multiplica (con lo que queda, si cambia)'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'reglas-dado-o',
      insignia: 'Paso 1 · «o» que no pasan juntos',
      sinPizarra: true,
      pregunta: 'Ganas si el dado sale 1 o 6. Toca las caras con que ganas.',
      etiquetaBoton: 'Toca las caras',
      metodo: 'Ninguna cara es 1 y 6 a la vez: no pueden pasar juntos. Basta con sumar.',
      explicacion: 'P(1 o 6) = 1/6 + 1/6 = 2/6. Cuando los eventos no pueden pasar juntos (excluyentes), no hay nada repetido que restar.',
    },
    {
      tipo: 'escena',
      escena: 'reglas-naipe',
      insignia: 'Paso 2 · «o» que sí pasan juntos',
      sinPizarra: true,
      pregunta: 'Naipe de 12 cartas: ganas si sale corazón o figura. Pinta los corazones, después las figuras, y cuenta con cuántas cartas ganas.',
      etiquetaBoton: 'Pinta las cartas',
      metodo: 'Una carta que es corazón y figura a la vez queda pintada dos veces, pero es una sola carta.',
      explicacion: 'P(corazón o figura) = 4/12 + 6/12 − 2/12 = 8/12 = 2/3. J♥ y Q♥ se suman dos veces y se restan una. En un naipe inglés completo: 13/52 + 12/52 − 3/52 = 22/52.',
    },
    {
      tipo: 'escena',
      escena: 'reglas-moneda-dado',
      insignia: 'Paso 3 · «y» que no se afectan',
      sinPizarra: true,
      pregunta: 'Lanzas una moneda y un dado. Marca en la tabla los resultados de «sello y menor que 3», y después busca la cuenta que da lo mismo.',
      etiquetaBoton: 'Marca la tabla',
      metodo: 'La moneda no cambia al dado. Cada casilla junta un lado de la moneda con un número del dado; tienen que cumplirse las dos cosas.',
      explicacion: 'Sirven S1 y S2: 2 de 12. Con la regla: 1/2 × 2/6 = 2/12. Multiplicar es contar las parejas sin dibujar la tabla.',
    },
    {
      tipo: 'escena',
      escena: 'reglas-arbol-sin',
      insignia: 'Paso 4 · «y» cuando lo 1.º cambia lo 2.º',
      sinPizarra: true,
      pregunta: 'Una urna tiene 3 bolitas rojas y 2 azules. Sacas una, no la devuelves, y sacas otra. Completa las ramas del 2.º nivel mirando lo que queda en la urna.',
      etiquetaBoton: 'Completa el árbol',
      metodo: 'Al tocar una rama, la urna muestra lo que queda: 4 bolitas, con una roja o una azul menos según lo que salió.',
      explicacion: 'P(rojo y rojo) = 3/5 × 2/4 = 3/10. Si la devolvieras sería 3/5 × 3/5 = 9/25: lo que pasa con la primera cambia la segunda.',
    },
    {
      tipo: 'escena',
      escena: 'reglas-mapa',
      insignia: 'Paso 5 · El mapa completo',
      sinPizarra: true,
      pregunta: 'Así se ven en la PAES. Lleva cada enunciado a su casilla del mapa.',
      etiquetaBoton: 'Ordena los enunciados',
      metodo: 'Primero: ¿dice «o» o «y»? Después, para «o»: ¿pueden pasar juntos? Para «y»: ¿lo primero cambia lo segundo?',
      explicacion: 'Dado 2 o 5: sumar. As o corazón y fútbol o básquetbol: sumar y restar lo común. Dos caras: multiplicar. Dos rojas sin devolver: multiplicar con lo que queda.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Dos verdes',
      pregunta: 'Resolvamos uno juntos. Una bolsa tiene 4 bolitas verdes y 6 blancas. Sacas dos sin devolver. ¿Cuál es la probabilidad de que ambas sean verdes?',
      subpasos: [
        {
          instruccion: '¿Qué regla usas para «ambas verdes»?',
          opciones: [
            { texto: 'La aditiva: sumo', pista: '«Ambas» significa la primera y la segunda: es una «y».' },
            { texto: 'La multiplicativa: multiplico', correcta: true },
          ],
          resumenOk: '«Verde y verde»: se multiplica',
        },
        {
          instruccion: 'Probabilidad de que la primera sea verde:',
          opciones: [
            { texto: '4/6', pista: 'El denominador es el total de bolitas: 4 verdes + 6 blancas.' },
            { texto: '4/10', correcta: true },
            { texto: '6/10', pista: 'Esa es la probabilidad de sacar blanca.' },
          ],
          resumenOk: 'P(1.ª verde) = 4/10',
        },
        {
          instruccion: 'No la devuelves. Probabilidad de que la segunda sea verde:',
          opciones: [
            { texto: '4/10', pista: 'Eso sería si la devolvieras. Ahora quedan 9 bolitas y una verde menos.' },
            { texto: '3/9', correcta: true },
            { texto: '4/9', pista: 'Quedan 9 bolitas, pero también una verde menos: la que sacaste.' },
          ],
          resumenOk: 'P(2.ª verde | 1.ª verde) = 3/9',
        },
        {
          instruccion: 'Multiplica: 4/10 × 3/9 =',
          opciones: [
            { texto: '12/90 = 2/15', correcta: true },
            { texto: '7/19', pista: 'No se suman numeradores ni denominadores: 4 × 3 arriba y 10 × 9 abajo.' },
            { texto: '7/10', pista: 'Sumaste las fracciones. «Y» multiplica.' },
          ],
          resumenOk: 'P(verde y verde) = 12/90 = 2/15',
        },
      ],
      metodo: 'Casilla «y», lo 1.º cambia lo 2.º: multiplica la primera fracción por la segunda, contando lo que queda después de sacar la primera.',
      explicacion: '4/10 × 3/9 = 12/90 = 2/15. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Dos lanzamientos',
      pregunta: 'Lanzas un dado dos veces. La probabilidad de obtener 5 o 6 en ambos lanzamientos se escribe como 1/n. ¿Cuánto vale n?',
      respuesta: 9,
      pistas: [
        { valor: 3, texto: 'Esa es solo un lanzamiento. «En ambos» es una «y»: multiplica por el segundo.' },
        { valor: 36, texto: 'Contaste solo el 6. «5 o 6» son dos caras: en cada lanzamiento P = 2/6.' },
      ],
      metodo: 'Dos casillas: «5 o 6» en cada lanzamiento (no pasan juntos: suma) y «en ambos» entre los lanzamientos (no se afectan: multiplica).',
      metodoExtra: 'P(5 o 6) = 2/6 = 1/3 en cada lanzamiento.',
      explicacion: '1/3 × 1/3 = 1/9, así que n = 9.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Sin reposición',
      pregunta: 'En un curso de 10 estudiantes hay 4 mujeres. Se elige al azar un delegado y después, entre los que quedan, un subdelegado. La probabilidad de que ambos sean mujeres es n/15. ¿Cuánto vale n?',
      respuesta: 2,
      pistas: [
        { valor: 4, texto: 'Usaste 4/10 dos veces. La persona elegida como delegada ya no puede ser subdelegada.' },
        { valor: 12, texto: '12/90 está bien, pero simplifícalo hasta que el denominador sea 15.' },
      ],
      metodo: 'Igual que en el ejemplo: la primera fracción es 4/10 y la segunda cuenta las 9 personas que quedan.',
      metodoExtra: '4/10 × 3/9 = 12/90. Divide arriba y abajo por 6.',
      explicacion: '4/10 × 3/9 = 12/90 = 2/15, así que n = 2.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Uno de cada color',
      pregunta: 'La bolsa del ejemplo tiene 4 bolitas verdes y 6 blancas. Sacas dos sin devolver. La probabilidad de sacar una de cada color es n/15. ¿Cuánto vale n?',
      respuesta: 8,
      pistas: [
        { valor: 4, texto: 'Calculaste solo verde y luego blanca (24/90). También sirve blanca y luego verde: es otro camino del árbol.' },
        { valor: 24, texto: '24/90 es un solo camino. Suma el otro camino y simplifica hasta que el denominador sea 15.' },
        { valor: 48, texto: '48/90 está bien, pero simplifícalo hasta que el denominador sea 15.' },
      ],
      metodo: 'Hay dos caminos: verde-blanca y blanca-verde. Cada camino se multiplica («y») y los caminos se suman («o»).',
      metodoExtra: '4/10 × 6/9 = 24/90 y 6/10 × 4/9 = 24/90.',
      explicacion: '24/90 + 24/90 = 48/90 = 8/15, así que n = 8.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta: 'La probabilidad de lluvia es 30% hoy y 40% mañana, y una no influye en la otra. ¿Cuál es la probabilidad, en porcentaje, de que llueva los dos días? Escribe solo el número.',
      respuesta: 12,
      pistas: [
        { valor: 70, texto: 'Sumaste 30% + 40%. «Los dos días» es «hoy y mañana»: se multiplica.' },
        { valor: 58, texto: 'Esa es la probabilidad de que llueva hoy o mañana (30 + 40 − 12). La pregunta es «los dos días».' },
        { valor: 1200, texto: 'Multiplicaste 30 × 40. Pasa a decimales: 0,3 × 0,4.' },
      ],
      metodo: '«Los dos días» es una «y», y un día no cambia al otro: multiplica las probabilidades en decimal.',
      metodoExtra: '0,3 × 0,4 = 0,12.',
      explicacion: '0,3 × 0,4 = 0,12 = 12%. Es menor que cada probabilidad por separado, como debe ser en una «y».',
    },
  ],
  grafico: 'reglas-probabilidad',
  cierre:
    'Dos preguntas deciden la regla. ¿«O» o «y»? Para «o»: si no pueden pasar juntos se suma; si pueden, se suma y se resta lo común. Para «y»: se multiplica, y si lo primero cambia lo segundo, con lo que queda. Si sirven varios caminos del árbol, se suman.',
};

const PROBABILIDAD_CONDICIONAL: ActividadCompletarPaso = {
  id: 'l31-probabilidad-condicional',
  tipo: 'completar-paso',
  titulo: 'Probabilidad Condicional',
  intro: {
    tipo: 'condicional-encuesta',
    texto: 'El curso hizo una encuesta para el paseo de fin de año: playa o campo. Antes de contar, predice dónde es mayor la fracción que prefiere playa: en todo el curso o entre las mujeres.',
    conclusion:
      'Saber algo de la persona elegida cambia el total: de 30 estudiantes pasas a 16 mujeres. Eso es una probabilidad condicional, y se escribe P(playa | mujer).',
  },
  contexto: 'Encuesta del curso: 30 estudiantes eligen playa o campo. La pregunta clave en cada paso: ¿qué es lo que ya sabes?',
  pizarra: ['P(A | B): «A, dado que B»', 'Total = solo los casos de B', 'P(A y B) = P(A) × P(B | A)'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'cond-dado-par',
      insignia: 'Paso 1 · Lo que ya sabes achica el total',
      sinPizarra: true,
      pregunta: 'Se lanza un dado tapado y te dicen que salió par. Tacha las caras que ya no pueden ser.',
      etiquetaBoton: 'Tacha las caras',
      metodo: 'Si salió par, el 1, el 3 y el 5 ya no son posibles. Cuenta solo entre las caras que quedan.',
      explicacion: 'P(mayor que 3 | par) = 2/3: el 4 y el 6, de las 3 caras pares. Sin la pista sería 3/6.',
    },
    {
      tipo: 'escena',
      escena: 'cond-tabla',
      insignia: 'Paso 2 · Leer la tabla',
      sinPizarra: true,
      pregunta: 'Se elige al azar una mujer del curso. Toca la fila de lo que ya sabes, después la casilla favorable, y arma la fracción.',
      etiquetaBoton: 'Usa la tabla',
      metodo: 'La condición es la fila o columna de lo que ya sabes. Su total va abajo en la fracción.',
      explicacion: 'P(playa | mujer) = 12/16 = 3/4. Se divide por las 16 mujeres, no por los 30 del curso.',
    },
    {
      tipo: 'escena',
      escena: 'cond-quien',
      insignia: 'Paso 3 · ¿Quién es la condición?',
      sinPizarra: true,
      pregunta: 'Dos enunciados con la misma tabla. En cada uno, toca lo que ya sabes y elige la fracción.',
      etiquetaBoton: 'Busca la condición',
      metodo: 'La condición viene después de «de los que…», «dado que…» o «si se sabe que…». Esa fila o columna da el total.',
      explicacion: 'P(mujer | playa) = 12/18 y P(campo | hombre) = 8/14. P(mujer | playa) no es lo mismo que P(playa | mujer).',
    },
    {
      tipo: 'escena',
      escena: 'cond-arbol',
      insignia: 'Paso 4 · El árbol y la fórmula',
      sinPizarra: true,
      pregunta: 'La urna de las reglas: 3 rojas y 2 azules, sin reposición. Mira el camino marcado y responde.',
      etiquetaBoton: 'Mira el árbol',
      metodo: 'Cada rama del 2.º nivel ya sabe qué salió primero: es una condicional. El camino completo es P(A y B).',
      explicacion: 'P(A y B) = P(A) × P(B | A). Despejando: P(B | A) = P(A y B) ÷ P(A) = (3/10) ÷ (3/5) = 1/2.',
    },
    {
      tipo: 'escena',
      escena: 'cond-independencia',
      insignia: 'Paso 5 · ¿La condición cambia algo?',
      sinPizarra: true,
      pregunta: 'Compara la probabilidad sin pista con la probabilidad sabiendo la condición.',
      etiquetaBoton: 'Compara',
      metodo: 'Si P(B | A) = P(B), saber A no cambia nada: son independientes.',
      explicacion: 'Moneda y dado: P(6 | cara) = P(6) = 1/6, independientes. Encuesta: P(playa | mujer) = 75% y P(playa) = 60%, no lo son.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Deporte y curso',
      pregunta:
        'Resolvamos uno juntos. En 3.º medio, 10 juegan fútbol y 8 vóleibol. En 4.º medio, 14 juegan fútbol y 8 vóleibol. Se elige al azar a alguien que juega fútbol. ¿Cuál es la probabilidad de que sea de 4.º medio?',
      subpasos: [
        {
          instruccion: '¿Qué es lo que ya sabes de la persona elegida?',
          opciones: [
            { texto: 'Que es de 4.º medio', pista: 'Eso es lo que te preguntan. Lo que te dicen es otra cosa.' },
            { texto: 'Que juega fútbol', correcta: true },
            { texto: 'Nada, se elige de todos', pista: 'Te dicen algo: «se elige a alguien que juega fútbol».' },
          ],
          resumenOk: 'La condición es «juega fútbol»',
        },
        {
          instruccion: '¿Cuál es el total de la condición?',
          opciones: [
            { texto: '40', pista: '40 son todos. Ya sabes que juega fútbol: cuenta solo a esos.' },
            { texto: '22', pista: '22 son los de 4.º medio. La condición es fútbol.' },
            { texto: '24', correcta: true },
          ],
          resumenOk: 'Juegan fútbol 10 + 14 = 24',
        },
        {
          instruccion: 'De esos 24, ¿cuántos son de 4.º medio?',
          opciones: [
            { texto: '14', correcta: true },
            { texto: '22', pista: '22 son todos los de 4.º medio. Cuenta solo a los que juegan fútbol.' },
            { texto: '10', pista: '10 son los de 3.º medio que juegan fútbol.' },
          ],
          resumenOk: 'Casos favorables: 14',
        },
        {
          instruccion: 'P(4.º medio | fútbol) =',
          opciones: [
            { texto: '14/22 = 7/11', pista: 'Eso es P(fútbol | 4.º medio): la condición al revés.' },
            { texto: '14/24 = 7/12', correcta: true },
            { texto: '14/40 = 7/20', pista: 'Dividiste por todos. El total es el de la condición: 24.' },
          ],
          resumenOk: 'P(4.º medio | fútbol) = 14/24 = 7/12',
        },
      ],
      metodo: 'Primero la condición, después su total, después los favorables dentro de ella.',
      explicacion: '14/24 = 7/12. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Tabla',
      pregunta:
        'En una encuesta a 20 apoderados y 30 estudiantes, 12 apoderados y 4 estudiantes prefieren el acto en la mañana. Se elige al azar a alguien que prefiere la mañana. ¿Cuál es la probabilidad, en porcentaje, de que sea apoderado? Escribe solo el número.',
      respuesta: 75,
      pistas: [
        { valor: 60, texto: 'Calculaste 12/20: la condición al revés. Ya sabes que prefiere la mañana: el total son 12 + 4.' },
        { valor: 24, texto: 'Dividiste por las 50 personas. El total es el de la condición: los que prefieren la mañana.' },
        { valor: 32, texto: 'Esa es la probabilidad de preferir la mañana. Ahora, dentro de esos 16, ¿cuántos son apoderados?' },
      ],
      metodo: 'La condición es «prefiere la mañana». Su total va abajo; los apoderados de ese grupo, arriba.',
      metodoExtra: 'Prefieren la mañana 12 + 4 = 16 personas.',
      explicacion: '12/16 = 3/4 = 75%.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Fórmula',
      pregunta:
        'En una ciudad, el 40% de los días hay viento, y el 10% de los días hay viento y lluvia. Si hoy hay viento, ¿cuál es la probabilidad, en porcentaje, de que llueva? Escribe solo el número.',
      respuesta: 25,
      pistas: [
        { valor: 4, texto: 'Multiplicaste 0,4 × 0,1. Aquí ya tienes P(A y B): despeja dividiendo.' },
        { valor: 10, texto: '10% es P(viento y lluvia), contando todos los días. Ya sabes que hay viento: divide por P(viento).' },
        { valor: 30, texto: 'Restaste. La fórmula divide: P(B | A) = P(A y B) ÷ P(A).' },
      ],
      metodo: 'P(lluvia | viento) = P(viento y lluvia) ÷ P(viento).',
      metodoExtra: '0,10 ÷ 0,40 = 1/4.',
      explicacion: '0,10 ÷ 0,40 = 0,25 = 25%.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta:
        'Un test se prueba en 200 personas. 20 están enfermas y 18 de ellas dan positivo. De las 180 sanas, 18 también dan positivo. Una persona da positivo. ¿Cuál es la probabilidad, en porcentaje, de que esté enferma? Escribe solo el número.',
      respuesta: 50,
      pistas: [
        { valor: 90, texto: '18/20 es P(positivo | enferma): la condición al revés. Ya sabes que dio positivo.' },
        { valor: 9, texto: 'Dividiste por las 200 personas. El total es el de la condición: los que dieron positivo.' },
        { valor: 10, texto: '20/200 es P(enferma) sin pista. Ya sabes que dio positivo: eso cambia el total.' },
      ],
      metodo: 'La condición es «dio positivo». Cuenta todos los positivos, enfermos y sanos: ese es el total.',
      metodoExtra: 'Positivos: 18 enfermos + 18 sanos = 36.',
      explicacion: '18/36 = 1/2 = 50%. Aunque el test acierta con 9 de cada 10 enfermos, un positivo es enfermo solo la mitad de las veces.',
    },
  ],
  grafico: 'probabilidad-condicional',
  cierre:
    'Antes de calcular, pregúntate qué es lo que ya sabes: eso va después de «|» y su total va abajo en la fracción. P(A | B) no es P(B | A). Con fórmula, P(B | A) = P(A y B) ÷ P(A). Y si P(B | A) = P(B), los eventos son independientes.',
};

const PERMUTACION_COMBINATORIA: ActividadCompletarPaso = {
  id: 'l32-permutacion-combinatoria',
  tipo: 'completar-paso',
  titulo: 'Permutación y Combinatoria',
  intro: {
    tipo: 'combinatoria-cargos',
    texto: '5 compañeros postulan a la directiva de la graduación. Antes de contar, predice qué se puede elegir de más formas: un presidente y un tesorero, o dos delegados.',
    conclusion:
      'Con cargos hay 20 formas y con delegados 10: Ana presidenta con Beto tesorero no es lo mismo que al revés, pero la pareja de delegados sí. Antes de contar, pregúntate si importa el orden.',
  },
  contexto: 'La graduación de 4.º medio: menú, foto, podio y comité. En cada paso, la pregunta clave: ¿importa el orden?',
  pizarra: ['«Y» → multiplica las opciones', 'Importa el orden → n · (n − 1) · …', 'No importa → lo mismo ÷ r!'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'comb-menu',
      insignia: 'Paso 1 · Principio multiplicativo',
      sinPizarra: true,
      pregunta: 'La cena tiene 3 entradas. Agrega los fondos a la carta y mira cómo crecen los menús.',
      etiquetaBoton: 'Arma la carta',
      metodo: 'Cada entrada se combina con cada fondo: una fila por entrada y una columna por fondo.',
      explicacion: '3 × 4 × 2 = 24 menús. Si eliges una cosa «y» otra, se multiplican las opciones.',
    },
    {
      tipo: 'escena',
      escena: 'comb-foto',
      insignia: 'Paso 2 · Permutación',
      sinPizarra: true,
      pregunta: 'Sienta a los 4 amigos para la foto y mira cuántas opciones había en cada silla. Después, el podio del baile.',
      etiquetaBoton: 'Sienta a los amigos',
      metodo: 'Quien ya está sentado no vuelve a elegirse: cada lugar tiene una opción menos que el anterior.',
      explicacion: 'Foto: 4! = 24. Podio de 8 parejas: 8 · 7 · 6 = 336. Se multiplica solo por los lugares que hay.',
    },
    {
      tipo: 'escena',
      escena: 'comb-comite',
      insignia: 'Paso 3 · Combinación',
      sinPizarra: true,
      pregunta: 'El comité de la fiesta tiene 3 integrantes, sin cargos. Junta en el sobre las listas que forman el mismo comité.',
      etiquetaBoton: 'Llena el sobre',
      metodo: 'Si no hay cargos, las mismas 3 personas en otro orden son el mismo comité.',
      explicacion: 'Cada comité aparece en 3! = 6 listas. De 6 personas: 6 · 5 · 4 ÷ 3! = 120 ÷ 6 = 20 comités.',
    },
    {
      tipo: 'escena',
      escena: 'comb-orden',
      insignia: 'Paso 4 · ¿Importa el orden?',
      sinPizarra: true,
      pregunta: 'Para cada enunciado, elige candado (importa el orden) o sobre (no importa).',
      etiquetaBoton: 'Clasifica',
      metodo: 'Cambia a dos de lugar. Si el resultado es otro (otra clave, otro cargo, otra fila), importa el orden.',
      explicacion: 'Candado: claves, cargos y filas. Sobre: equipos, manos de cartas y saludos.',
    },
    {
      tipo: 'escena',
      escena: 'comb-juntos',
      insignia: 'Paso 5 · Los inseparables',
      sinPizarra: true,
      pregunta: 'Ana y Beto quieren salir juntos en la foto. Pégalos en un bloque y cuenta.',
      etiquetaBoton: 'Pega el bloque',
      metodo: 'Dos que van juntos cuentan como una sola pieza. Después, el bloque se puede ordenar por dentro.',
      explicacion: '3 piezas: 3! = 6. Por dentro, AB o BA: 2! = 2. Total 6 × 2 = 12.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Códigos de la rifa',
      pregunta:
        'Resolvamos uno juntos. Cada número de la rifa de la graduación lleva un código de 3 letras distintas, tomadas de A, B, C, D y E. ¿Cuántos códigos distintos hay?',
      subpasos: [
        {
          instruccion: '¿Importa el orden de las letras?',
          opciones: [
            { texto: 'No: ABC y CBA tienen las mismas letras', pista: 'Si tu código es ABC y escribes CBA, no es tu código. El orden importa.' },
            { texto: 'Sí: ABC y CBA son códigos distintos', correcta: true },
            { texto: 'Depende de qué letras salgan', pista: 'Prueba con cualquier código: al cambiar dos letras de lugar, ¿sigue siendo el mismo?' },
          ],
          resumenOk: 'Importa el orden: es una permutación',
        },
        {
          instruccion: '¿Cuántas letras puedes usar en cada posición?',
          opciones: [
            { texto: '5, 5 y 5', pista: 'Las letras son distintas: la que usaste no puede volver.' },
            { texto: '3, 2 y 1', pista: 'En la 1.ª posición puedes poner cualquiera de las 5 letras.' },
            { texto: '5, 4 y 3', correcta: true },
          ],
          resumenOk: '5 opciones, luego 4, luego 3',
        },
        {
          instruccion: '¿Hay que dividir por 3!?',
          opciones: [
            { texto: 'No: el orden importa', correcta: true },
            { texto: 'Sí, por 3! = 6', pista: 'Se divide solo cuando el orden no importa, como en un comité. Aquí ABC y CBA son códigos distintos.' },
            { texto: 'Sí, por 5!', pista: 'No se divide: el orden importa.' },
          ],
          resumenOk: 'No se divide',
        },
        {
          instruccion: '¿Cuántos códigos hay?',
          opciones: [
            { texto: '5 × 5 × 5 = 125', pista: 'Eso permite repetir letras. Usa 5, 4 y 3.' },
            { texto: '5 × 4 × 3 = 60', correcta: true },
            { texto: '60 ÷ 6 = 10', pista: 'Dividir por 3! cuenta grupos de letras, no códigos.' },
          ],
          resumenOk: '5 · 4 · 3 = 60 códigos',
        },
      ],
      metodo: 'Primero decide si importa el orden; después cuenta las opciones de cada lugar y multiplica.',
      explicacion: '5 · 4 · 3 = 60. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Combinación',
      pregunta:
        'El profesor jefe elige a 2 de los 7 mejores promedios para leer juntos el discurso de despedida, sin cargos. ¿De cuántas formas puede elegirlos? Escribe solo el número.',
      respuesta: 21,
      pistas: [
        { valor: 42, texto: 'Contaste con orden: Ana con Beto es la misma pareja que Beto con Ana. Divide por 2! = 2.' },
        { valor: 14, texto: '7 × 2 multiplica alumnos por cupos. Cuenta 7 · 6 con orden y después divide.' },
        { valor: 49, texto: '7 × 7 deja elegir dos veces al mismo alumno.' },
      ],
      metodo: 'Sin cargos no importa el orden: cuenta con orden y divide por las formas de ordenar a los 2 elegidos.',
      metodoExtra: 'Con orden: 7 · 6 = 42. Cada pareja aparece 2 veces.',
      explicacion: '7 · 6 ÷ 2! = 42 ÷ 2 = 21.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Multiplicativo',
      pregunta:
        'El polerón de la generación viene en 4 colores y 5 tallas, y puedes pedirlo con o sin tu nombre bordado. ¿Cuántos polerones distintos se pueden pedir? Escribe solo el número.',
      respuesta: 40,
      pistas: [
        { valor: 11, texto: 'Sumaste. Eliges un color «y» una talla «y» si lleva nombre: se multiplica.' },
        { valor: 20, texto: 'Te faltó el nombre: con o sin nombre son 2 opciones para cada polerón.' },
        { valor: 9, texto: 'Sumaste colores y tallas. Cada color va con cada talla: se multiplica.' },
      ],
      metodo: 'Cada elección tiene sus opciones: colores, tallas y nombre (con o sin). Multiplica.',
      metodoExtra: 'Con nombre o sin nombre: 2 opciones.',
      explicacion: '4 · 5 · 2 = 40 polerones.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta:
        'Para la comisión de la fiesta hay 5 hombres y 3 mujeres disponibles. Se eligen 3 personas, sin cargos. ¿De cuántas formas se puede elegir si debe haber al menos una mujer? Escribe solo el número.',
      respuesta: 46,
      pistas: [
        { valor: 56, texto: '56 son todas las comisiones. Quita las que no tienen ninguna mujer.' },
        { valor: 10, texto: '10 son las comisiones solo de hombres: son las que sobran. Réstalas del total.' },
        { valor: 336, texto: 'Contaste con orden. Una comisión sin cargos es una combinación: divide por 3!.' },
        { valor: 276, texto: 'Restaste las comisiones de hombres contadas con orden (60). Divide las dos por 3!.' },
      ],
      metodo: '«Al menos una mujer» = todas las comisiones − las que no tienen ninguna mujer.',
      metodoExtra: 'Todas: 8 · 7 · 6 ÷ 3! = 56. Solo hombres: 5 · 4 · 3 ÷ 3! = 10.',
      explicacion: '56 − 10 = 46 comisiones con al menos una mujer.',
    },
  ],
  grafico: 'permutacion-combinatoria',
  cierre:
    'Antes de contar, pregúntate si importa el orden. Si eliges una cosa «y» otra, multiplicas. Si importa el orden (cargos, podios, claves, filas), cada lugar tiene una opción menos: n · (n − 1) · … Si no importa (grupos, comités, manos), cuentas con orden y divides por r!. Para «juntos», pega un bloque; para «al menos uno», resta el caso «ninguno».',
};

const MEDIDAS_DISPERSION: ActividadCompletarPaso = {
  id: 'l34-medidas-dispersion',
  tipo: 'completar-paso',
  titulo: 'Medidas de Dispersión',
  intro: {
    tipo: 'dispersion-lanzamiento',
    texto: 'Tomás y Sofía promedian 5 puntos en tiro libre y hay que llevar a uno al campeonato. Mira sus tiros antes de elegir.',
    conclusion:
      'Mismo promedio, pero Tomás va de 1 a 9 y Sofía de 4 a 6. El promedio no dice cuánto se alejan los datos: para eso están el rango, la varianza y la desviación estándar.',
  },
  contexto: 'La selección de lanzamiento: ¿quién es más parejo? En cada paso, la pregunta es cuánto se alejan los datos de la media.',
  pizarra: ['Rango = máximo − mínimo', 'σ² = Σ(x − x̄)² ÷ n', 'σ = √σ²'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'disp-rango',
      insignia: 'Paso 1 · El rango',
      sinPizarra: true,
      pregunta: 'Canastas de Matías en 5 partidos. Toca el menor y el mayor para tender el elástico.',
      etiquetaBoton: 'Tiende el elástico',
      metodo: 'El rango es la distancia entre el dato más chico y el más grande: máximo − mínimo.',
      explicacion: 'Rango = 20 − 8 = 12. Con un partido de 38 canastas pasa a 30: un solo dato atípico lo infla.',
    },
    {
      tipo: 'escena',
      escena: 'disp-flechas',
      insignia: 'Paso 2 · Distancias a la media',
      sinPizarra: true,
      pregunta: 'Puntos de Rocío en 8 rondas, con media 5. Mide cuánto se aleja cada dato de la media.',
      etiquetaBoton: 'Mide las distancias',
      metodo: 'La distancia es dato − media: negativa si el dato queda bajo la media, positiva si queda sobre ella.',
      explicacion: 'Las distancias con signo siempre suman 0. Por eso, para medir la dispersión, se elevan al cuadrado.',
    },
    {
      tipo: 'escena',
      escena: 'disp-cuadrados',
      insignia: 'Paso 3 · Varianza y desviación estándar',
      sinPizarra: true,
      pregunta: 'Convierte cada distancia en un cuadrado y calcula la varianza y la desviación estándar.',
      etiquetaBoton: 'Arma los cuadrados',
      metodo: 'Varianza: promedio de los cuadrados (suma ÷ cantidad de datos). Desviación estándar: la raíz de la varianza.',
      explicacion: 'σ² = 32 ÷ 8 = 4 puntos² y σ = √4 = 2 puntos.',
    },
    {
      tipo: 'escena',
      escena: 'disp-parejo',
      insignia: 'Paso 4 · ¿Quién es más parejo?',
      sinPizarra: true,
      pregunta: 'Compara las desviaciones estándar para decidir quién es más homogéneo.',
      etiquetaBoton: 'Compara',
      metodo: 'La homogeneidad la dice σ, no el promedio: la σ más chica es la del grupo más parejo.',
      explicacion: 'Menor σ, datos más juntos. σ = 0 significa que todos los datos son iguales.',
    },
    {
      tipo: 'escena',
      escena: 'disp-transformar',
      insignia: 'Paso 5 · Si cambian todos los datos',
      sinPizarra: true,
      pregunta: 'Suma 1 punto a todos y después multiplica todo por 2. Mira qué pasa con la nube y con σ.',
      etiquetaBoton: 'Transforma',
      metodo: 'Sumar lo mismo a todos corre la nube sin abrirla. Multiplicar la estira.',
      explicacion: 'Sumar k: σ no cambia. Multiplicar por k: σ × k y σ² × k².',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Varianza de 4 datos',
      pregunta: 'Resolvamos uno juntos. Calcula la varianza de 3, 5, 7 y 9.',
      subpasos: [
        {
          instruccion: '¿Cuál es la media?',
          opciones: [
            { texto: '5', pista: 'Suma los 4 datos y divide por 4.' },
            { texto: '6', correcta: true },
            { texto: '24', pista: '24 es la suma. Falta dividir por 4.' },
          ],
          resumenOk: 'x̄ = 24 ÷ 4 = 6',
        },
        {
          instruccion: '¿Cuáles son las distancias a la media?',
          opciones: [
            { texto: '−3, −1, 1, 3', correcta: true },
            { texto: '3, 1, 1, 3', pista: 'Los datos bajo la media dan distancia negativa: 3 − 6 = −3.' },
            { texto: '−2, 0, 2, 4', pista: 'Esas son las distancias a 5. La media es 6.' },
          ],
          resumenOk: 'Distancias: −3, −1, 1, 3',
        },
        {
          instruccion: '¿Cuánto suman sus cuadrados?',
          opciones: [
            { texto: '0', pista: 'Esa es la suma sin elevar. Los cuadrados son 9, 1, 1 y 9.' },
            { texto: '8', pista: 'Sumaste las distancias sin signo. Elévalas al cuadrado.' },
            { texto: '20', correcta: true },
          ],
          resumenOk: '9 + 1 + 1 + 9 = 20',
        },
        {
          instruccion: '¿Cuánto vale la varianza?',
          opciones: [
            { texto: '20 ÷ 4 = 5', correcta: true },
            { texto: '√20', pista: 'Esa raíz no corresponde. La varianza es el promedio de los cuadrados.' },
            { texto: '20', pista: 'Falta promediar: divide por los 4 datos.' },
          ],
          resumenOk: 'σ² = 5',
        },
      ],
      metodo: 'Media, distancias, cuadrados, promedio de los cuadrados.',
      explicacion: 'σ² = 20 ÷ 4 = 5. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Rango',
      pregunta: 'Los tiempos, en minutos, de 6 corredores fueron 12, 14, 13, 15, 14 y 31. ¿Cuál es el rango? Escribe solo el número.',
      respuesta: 19,
      pistas: [
        { valor: 3, texto: 'Dejaste fuera el 31. El rango usa el máximo, aunque sea atípico.' },
        { valor: 43, texto: 'Sumaste. El rango es máximo − mínimo.' },
        { valor: 17, texto: 'Restaste desde el 14. El mínimo es 12.' },
      ],
      metodo: 'Busca el dato más grande y el más chico, y réstalos.',
      metodoExtra: 'Máximo 31, mínimo 12.',
      explicacion: '31 − 12 = 19 minutos. El 31 infla el rango: sin él sería 3.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · De σ² a σ',
      pregunta: 'La varianza de las estaturas de un equipo es 36 cm². ¿Cuál es la desviación estándar, en cm? Escribe solo el número.',
      respuesta: 6,
      pistas: [
        { valor: 18, texto: 'Dividiste por 2. La desviación estándar es la raíz cuadrada de la varianza.' },
        { valor: 1296, texto: 'Elevaste al cuadrado. Es al revés: σ = √σ².' },
        { valor: 36, texto: '36 es la varianza, en cm². Saca la raíz para volver a cm.' },
      ],
      metodo: 'σ = √σ². ¿Qué número multiplicado por sí mismo da 36?',
      explicacion: '√36 = 6 cm.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta:
        'Los puntajes de un curso tienen desviación estándar 4. El profesor suma 10 puntos a cada puntaje y después multiplica cada resultado por 3. ¿Cuál es la nueva desviación estándar? Escribe solo el número.',
      respuesta: 12,
      pistas: [
        { valor: 42, texto: 'Le sumaste 10 a σ. Sumar lo mismo a todos no cambia la desviación estándar.' },
        { valor: 4, texto: 'Sumar no la cambia, pero multiplicar sí: σ se multiplica por 3.' },
        { valor: 144, texto: '144 es la nueva varianza (σ² × 9). Te piden σ.' },
        { valor: 14, texto: 'Sumaste 10 a σ. Sumar a todos no la cambia; solo cuenta el × 3.' },
      ],
      metodo: 'Sumar a todos no cambia σ. Multiplicar a todos por k multiplica σ por k.',
      metodoExtra: 'El + 10 no afecta. Queda 4 × 3.',
      explicacion: 'σ = 4 × 3 = 12. El + 10 solo corre los datos.',
    },
  ],
  grafico: 'medidas-dispersion',
  cierre:
    'El promedio no basta: hay que ver cuánto se alejan los datos. El rango (máximo − mínimo) es rápido, pero sensible a los atípicos. La varianza promedia los cuadrados de las distancias a la media, y su raíz, σ, vuelve a las unidades de los datos. Menor σ, grupo más homogéneo. Sumar a todos no cambia σ; multiplicar por k la multiplica por k.',
};

const DISTRIBUCION_BINOMIAL: ActividadCompletarPaso = {
  id: 'l35-distribucion-binomial',
  tipo: 'completar-paso',
  titulo: 'Distribución Binomial',
  intro: {
    tipo: 'binomial-penales',
    texto: 'Una jugadora convierte el 80% de sus penales y patea una tanda de 3. Patea y mira qué pasa en 100 tandas.',
    conclusion:
      'Cada tiro tiene dos resultados, gol o atajada, con p = 0,8. En promedio hace 3 · 0,8 = 2,4 goles, pero lo más frecuente es 3. La distribución binomial calcula la probabilidad de cada cantidad de goles.',
  },
  contexto: 'La tanda de penales: 3 tiros, p = 0,8 de gol en cada uno. ¿Qué tan probable es cada cantidad de goles?',
  pizarra: ['n intentos, p de éxito en cada uno', 'P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ', 'μ = n · p'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'bin-frase',
      insignia: 'Paso 1 · ¿Es binomial?',
      sinPizarra: true,
      pregunta: 'Lee cada enunciado y toca la frase que rompe el modelo binomial, o «Ninguna» si se cumple.',
      etiquetaBoton: 'Busca la frase',
      metodo: 'Pregúntate: ¿se sabe cuántos intentos son? ¿Cada uno es éxito o fracaso? ¿p es siempre la misma?',
      explicacion: '«Sin devolver», «hasta que» y «qué número sale» rompen el modelo.',
    },
    {
      tipo: 'escena',
      escena: 'bin-fichas',
      insignia: 'Paso 2 · Un camino',
      sinPizarra: true,
      pregunta: 'Una tanda posible: gol, gol, atajada. Pon la probabilidad de cada tiro y calcula la de la tanda.',
      etiquetaBoton: 'Pon las fichas',
      metodo: 'Gol vale 0,8 y atajada 1 − 0,8 = 0,2. Los tres tiros pasan a la vez («y»): se multiplican.',
      explicacion: '0,8 · 0,8 · 0,2 = 0,128.',
    },
    {
      tipo: 'escena',
      escena: 'bin-atajada',
      insignia: 'Paso 3 · ¿Cuántos caminos?',
      sinPizarra: true,
      pregunta: 'Mueve la atajada entre los 3 tiros y anota cada orden distinto con 2 goles.',
      etiquetaBoton: 'Mueve la atajada',
      metodo: 'La atajada puede estar en el 1.º, el 2.º o el 3.º tiro.',
      explicacion: 'Son 3 = C(3, 2): elegir cuáles 2 de los 3 tiros son gol.',
    },
    {
      tipo: 'escena',
      escena: 'bin-formula',
      insignia: 'Paso 4 · La fórmula',
      sinPizarra: true,
      pregunta: 'Junta los caminos y la probabilidad de cada uno, y compáralo con la simulación del inicio.',
      etiquetaBoton: 'Usa la fórmula',
      metodo: 'P(X = k) = cantidad de caminos × probabilidad de un camino.',
      explicacion: 'P(2) = 3 · 0,128 = 0,384 y P(3) = 0,8³ = 0,512.',
    },
    {
      tipo: 'escena',
      escena: 'bin-almenos',
      insignia: 'Paso 5 · «Al menos» y «a lo más»',
      sinPizarra: true,
      pregunta: 'Toca la barra que queda fuera de cada pregunta y réstala de 1.',
      etiquetaBoton: 'Marca la barra',
      metodo: '«Al menos 1» deja fuera el 0. «A lo más 2» deja fuera el 3.',
      explicacion: 'Al menos 1 = 1 − 0,008 = 0,992. A lo más 2 = 1 − 0,512 = 0,488.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Test al azar',
      pregunta:
        'Resolvamos uno juntos. Un test tiene 4 preguntas de alternativas A, B, C y D, y las respondes al azar. ¿Cuál es la probabilidad de acertar exactamente 2?',
      subpasos: [
        {
          instruccion: '¿Cuáles son n, k y p?',
          opciones: [
            { texto: 'n = 4, k = 2, p = 1/4', correcta: true },
            { texto: 'n = 2, k = 4, p = 1/4', pista: 'n es el total de preguntas (4) y k los aciertos que buscas (2).' },
            { texto: 'n = 4, k = 2, p = 1/2', pista: 'Hay 4 alternativas y solo una es correcta: p = 1/4.' },
          ],
          resumenOk: 'n = 4, k = 2, p = 1/4',
        },
        {
          instruccion: '¿Cuántos caminos tienen 2 aciertos?',
          opciones: [
            { texto: '4 · 3 = 12', pista: '12 cuenta con orden. Da lo mismo en qué orden aciertas: divide por 2!.' },
            { texto: 'C(4, 2) = 6', correcta: true },
            { texto: '2⁴ = 16', pista: '16 son todas las hojas posibles. Solo cuentan las de 2 aciertos.' },
          ],
          resumenOk: '6 caminos',
        },
        {
          instruccion: '¿Cuánto vale un camino, por ejemplo ✓ ✓ ✗ ✗?',
          opciones: [
            { texto: '(1/4)² = 1/16', pista: 'Faltan los dos errores: cada uno vale 3/4.' },
            { texto: '(1/4)² · (3/4)² = 9/256', correcta: true },
            { texto: '1/4 + 1/4 + 3/4 + 3/4 = 2', pista: 'Una probabilidad no pasa de 1. Las 4 preguntas ocurren a la vez: se multiplica.' },
          ],
          resumenOk: 'Un camino: 9/256',
        },
        {
          instruccion: '¿Cuánto es P(X = 2)?',
          opciones: [
            { texto: '9/256', pista: 'Es un solo camino. Hay 6.' },
            { texto: '6/16', pista: 'Los caminos no valen lo mismo que las hojas al azar: cada uno vale 9/256.' },
            { texto: '6 · 9/256 = 54/256', correcta: true },
          ],
          resumenOk: 'P(X = 2) = 54/256 ≈ 21%',
        },
      ],
      metodo: 'Identifica n, k y p; cuenta los caminos y multiplica por la probabilidad de uno.',
      explicacion: 'C(4, 2) · (1/4)² · (3/4)² = 54/256. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Media',
      pregunta: 'Una máquina produce un 5% de piezas defectuosas. En un lote de 200 piezas, ¿cuántas defectuosas se esperan? Escribe solo el número.',
      respuesta: 10,
      pistas: [
        { valor: 40, texto: 'Dividiste 200 por 5. El 5% es 0,05: multiplica 200 · 0,05.' },
        { valor: 1000, texto: 'Multiplicaste por 5. El 5% es 0,05.' },
        { valor: 190, texto: 'Esas son las piezas buenas. Te preguntan por las defectuosas.' },
      ],
      metodo: 'μ = n · p: total de intentos por la probabilidad de éxito.',
      explicacion: '200 · 0,05 = 10 piezas defectuosas esperadas.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Caminos',
      pregunta: 'Una jugadora patea 5 penales. ¿De cuántas formas distintas puede convertir exactamente 3? Escribe solo el número.',
      respuesta: 10,
      pistas: [
        { valor: 60, texto: '5 · 4 · 3 cuenta con orden. Da lo mismo el orden de los goles: divide por 3!.' },
        { valor: 15, texto: '5 · 3 multiplica tiros por goles. Es C(5, 3).' },
        { valor: 32, texto: '2⁵ = 32 son todas las tandas. Solo cuentan las de 3 goles.' },
      ],
      metodo: 'Elige cuáles 3 de los 5 tiros son gol, sin orden: C(5, 3).',
      metodoExtra: 'C(5, 3) = 5 · 4 · 3 ÷ 3!.',
      explicacion: 'C(5, 3) = 60 ÷ 6 = 10 formas.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta:
        'La probabilidad de lluvia es 30% cada día, independiente de un día a otro. ¿Cuál es la probabilidad, en porcentaje, de que llueva exactamente uno de los próximos 2 días? Escribe solo el número.',
      respuesta: 42,
      pistas: [
        { valor: 21, texto: 'Calculaste un solo camino (0,3 · 0,7). Puede llover el 1.º o el 2.º día: hay 2 caminos.' },
        { valor: 51, texto: '51% es «al menos un día»: incluye que llueva los dos. Te piden exactamente uno.' },
        { valor: 9, texto: '9% es que llueva los dos días.' },
        { valor: 60, texto: 'Sumaste 30% + 30%. Cada camino es «llueve un día y el otro no»: 0,3 · 0,7.' },
        { valor: 49, texto: '49% es que no llueva ningún día.' },
      ],
      metodo: 'n = 2, k = 1, p = 0,3. Caminos × probabilidad de un camino.',
      metodoExtra: 'C(2, 1) = 2 caminos; cada uno vale 0,3 · 0,7.',
      explicacion: '2 · 0,3 · 0,7 = 0,42 = 42%.',
    },
  ],
  grafico: 'distribucion-binomial',
  cierre:
    'Si repites n veces un intento con éxito o fracaso, p constante e intentos independientes, el número de éxitos es binomial. P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ: caminos por la probabilidad de uno. En promedio hay μ = n · p éxitos, pero lo más probable no siempre es el promedio. «Al menos 1» = 1 − P(0).',
};

const CONCLUSION_PROBABILIDAD: ActividadCompletarPaso = {
  id: 'l36-conclusion-probabilidad',
  tipo: 'completar-paso',
  titulo: 'Conclusión: Probabilidad y Estadística',
  intro: {
    tipo: 'conclusion-prob-cartelera',
    texto: 'Semana aniversario del liceo: seis puestos y seis preguntas. Cuelga en cada puesto el símbolo que lo resuelve.',
    conclusion:
      'El eje tiene dos familias: «¿qué tan probable?» (P(A), P(A|B), conteo, binomial) y «¿qué dicen los datos?» (mediana, cuartiles, σ, Z). Una palabra del enunciado te dice cuál usar.',
  },
  contexto: 'La semana aniversario: en cada puesto eliges la herramienta y esquivas la trampa típica.',
  pizarra: ['«dado que B» → B es el total', '¿intercambiar cambia algo? → P(n,k); si no → C(n,k)', 'al menos uno = 1 − ninguno'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'conclusion-prob-alianzas',
      insignia: 'Paso 1 · Probabilidad condicional',
      sinPizarra: true,
      pregunta: 'Votación de alianzas. Mueve la barra «dado que» hasta que la expresión diga lo mismo que la frase.',
      etiquetaBoton: 'Arma la expresión',
      metodo: 'Lo que va después de la barra es lo que ya sabes. Ese grupo es el nuevo total (el denominador).',
      explicacion: 'P(Azul | 4.º) = 20/30 y P(4.º | Azul) = 20/32: mismo numerador, distinto total.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-prob-directiva',
      insignia: 'Paso 2 · Permutación o combinación',
      sinPizarra: true,
      pregunta: 'Intercambia a dos personas y decide si resultó otra directiva o la misma comisión.',
      etiquetaBoton: 'Intercambia a dos',
      metodo: 'Si al intercambiar cambia el resultado, importa el orden: 8 · 7 · 6. Si no cambia, son grupos: divide por 3!.',
      explicacion: 'Con cargos: 8 · 7 · 6 = 336. Sin cargos: 336 ÷ 6 = 56 = C(8, 3).',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-prob-ruleta',
      insignia: 'Paso 3 · Distribución binomial',
      sinPizarra: true,
      pregunta: 'Guarda todos los órdenes con exactamente 1 premio en 3 giros y calcula las probabilidades.',
      etiquetaBoton: 'Guarda los órdenes',
      metodo: 'Cada orden vale 0,2 · 0,8 · 0,8. Cuenta cuántos órdenes hay. Para «al menos 1», resta de 1 el caso «ninguno».',
      explicacion: 'Exactamente 1: 3 · 0,128 = 0,384. Al menos 1: 1 − 0,512 = 0,488.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-prob-corrida',
      insignia: 'Paso 4 · Media o mediana',
      sinPizarra: true,
      pregunta: 'Corrida solidaria. Agrega al corredor que llegó caminando y elige el tiempo típico.',
      etiquetaBoton: 'Agrega al corredor 7',
      metodo: 'Mira cuánto se mueve cada medida al agregar el 61. La que casi no se mueve representa mejor al grupo.',
      explicacion: 'El promedio sube de 26 a 31; la mediana solo de 26 a 27. Con un dato extremo, el típico es la mediana.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-prob-podio',
      insignia: 'Paso 5 · Puntaje Z',
      sinPizarra: true,
      pregunta: 'Ubica cada puntaje en una regla Z común y decide en qué prueba destacó más el curso.',
      etiquetaBoton: 'Ubica los puntajes',
      metodo: 'Z = (nota − μ) ÷ σ: cuántos σ separan la nota de su media. Gana el Z mayor, no la nota mayor.',
      explicacion: 'Matemática: (75 − 60) ÷ 10 = 1,5. Lenguaje: (78 − 70) ÷ 4 = 2. Destacó más en Lenguaje.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Combinaciones y complemento',
      pregunta:
        'Resolvamos uno juntos. Este tipo de ejercicio cuenta grupos sin orden y usa el caso contrario. Hay 6 voluntarios para ordenar el gimnasio y 2 son de 4.º medio. Se elige una pareja (sin cargos). ¿Cuántas parejas tienen al menos uno de 4.º?',
      subpasos: [
        {
          instruccion: '¿Cuántas parejas distintas se pueden formar con los 6?',
          opciones: [
            { texto: '30', pista: '6 · 5 = 30 cuenta cada pareja dos veces (Ana-Benja y Benja-Ana). En una pareja no hay orden: 30 ÷ 2.' },
            { texto: '15', correcta: true },
            { texto: '12', pista: '6 · 2 no cuenta parejas. Para la primera hay 6 opciones y para la segunda 5, y luego se divide por 2.' },
          ],
          resumenOk: 'C(6, 2) = 15 parejas',
        },
        {
          instruccion: '¿Cuántas parejas no tienen a nadie de 4.º?',
          opciones: [
            { texto: '4', pista: '4 son las personas que no son de 4.º. Con ellas se forman C(4, 2) parejas.' },
            { texto: '8', pista: '8 = 2 · 4 son las parejas con exactamente uno de 4.º. Te piden las que no tienen ninguno.' },
            { texto: '6', correcta: true },
          ],
          resumenOk: 'Ninguno de 4.º: C(4, 2) = 6',
        },
        {
          instruccion: '¿Cuántas tienen al menos uno de 4.º?',
          opciones: [
            { texto: '9', correcta: true },
            { texto: '8', pista: '8 son las de exactamente uno. «Al menos uno» también incluye la pareja con los dos de 4.º.' },
            { texto: '6', pista: '6 son las que no tienen ninguno. Al menos uno es lo que queda: total − ninguno.' },
          ],
          resumenOk: '15 − 6 = 9',
        },
      ],
      metodo: 'Cuenta el total, cuenta el caso contrario («ninguno») y réstalos.',
      explicacion: 'Total 15, ninguno de 4.º 6: al menos uno = 15 − 6 = 9 parejas. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Permutación (importa el orden)',
      pregunta: 'En la alianza hay 7 candidatos. ¿De cuántas formas se puede elegir presidente y vicepresidente? Escribe solo el número.',
      respuesta: 42,
      pistas: [
        { valor: 21, texto: '21 = C(7, 2) cuenta parejas sin cargos. Si intercambias presidente y vice, la directiva cambia: importa el orden.' },
        { valor: 49, texto: '7 · 7 permite que la misma persona tenga los dos cargos. Para el vice quedan 6.' },
        { valor: 13, texto: 'Sumaste 7 + 6. Cada presidente se combina con cada vice: se multiplica.' },
      ],
      metodo: 'Primero decide si importa el orden: ¿intercambiar a los dos da otra directiva?',
      metodoExtra: '7 opciones para presidente y 6 para vice.',
      explicacion: 'Importa el orden: 7 · 6 = 42 formas.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Mediana con un dato extremo',
      pregunta:
        'Los tiempos de 5 corredores fueron 20, 22, 24, 26 y 58 minutos. ¿Qué tiempo representa mejor al grupo? Escribe solo el número.',
      respuesta: 24,
      pistas: [
        { valor: 30, texto: '30 es el promedio: el 58 lo arrastra hacia arriba y 4 de los 5 corredores tardaron menos. Con un dato extremo, usa la mediana.' },
        { valor: 38, texto: '38 = 58 − 20 es el rango: mide la separación, no el valor típico.' },
        { valor: 26, texto: 'Con 5 datos ordenados, la mediana es el 3.º, no el 4.º.' },
      ],
      metodo: 'Hay un dato extremo (58). El valor típico es la mediana: ordena y toma el del centro.',
      metodoExtra: 'Con 5 datos, el del centro es el 3.º.',
      explicacion: 'Ordenados: 20, 22, 24, 26, 58. La mediana es 24 (el promedio, 30, queda inflado por el 58).',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES · Combinaciones y complemento',
      pregunta:
        'Una tómbola tiene 10 bolitas y 4 tienen premio. Se sacan 2 bolitas juntas. De todos los pares posibles, ¿cuántos tienen al menos una bolita con premio? Escribe solo el número.',
      respuesta: 30,
      pistas: [
        { valor: 15, texto: '15 = C(6, 2) son los pares sin premio. Te piden los que tienen al menos uno: el total menos esos.' },
        { valor: 45, texto: '45 = C(10, 2) son todos los pares. Réstale los que no tienen premio.' },
        { valor: 24, texto: '24 = 4 · 6 son los pares con exactamente un premio. Faltan los pares con los dos premios.' },
        { valor: 6, texto: '6 = C(4, 2) son los pares con dos premios. «Al menos uno» incluye también los de un premio.' },
      ],
      metodo: 'Igual que el ejemplo guiado: total de pares menos los pares sin premio.',
      metodoExtra: 'Total: C(10, 2). Sin premio: C(6, 2), porque 6 bolitas no tienen premio.',
      explicacion: 'Total C(10, 2) = 45. Sin premio C(6, 2) = 15. Al menos uno: 45 − 15 = 30 pares.',
    },
  ],
  grafico: 'conclusion-prob-mapa',
  cierre:
    'Antes de calcular, pregúntate: ¿qué tan probable o qué dicen los datos? «Dado que» cambia el total; si intercambiar cambia el resultado, importa el orden; «al menos uno» es 1 − ninguno; con un dato extremo usa la mediana, y para comparar escalas distintas, gana el Z mayor.',
};

const DISTRIBUCION_NORMAL: ActividadCompletarPaso = {
  id: 'l46-distribucion-normal',
  tipo: 'completar-paso',
  titulo: 'Distribución Normal',
  intro: {
    tipo: 'normal-galton',
    texto: 'Cada bolita rebota en 6 clavos, a la izquierda o a la derecha. Apuesta dónde caerán más y suelta 100.',
    conclusion:
      'Al juntar muchos rebotes al azar aparece una campana: la mayoría queda al centro y muy pocas en los bordes. Los puntajes de una prueba o las estaturas se reparten igual. Es la distribución normal.',
  },
  contexto: 'Los puntajes del ensayo forman una campana. ¿Qué porcentaje queda en cada zona y cómo comparar a alguien con su grupo?',
  pizarra: ['μ = centro, σ = ancho', 'μ ± σ: 68% · μ ± 2σ: 95% · μ ± 3σ: 99,7%', 'Z = (x − μ) / σ'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'normal-cursos',
      insignia: 'Paso 1 · Centro y ancho',
      sinPizarra: true,
      pregunta: 'Tres cursos rindieron el ensayo. Encuentra la campana de cada uno.',
      etiquetaBoton: 'Empareja los cursos',
      metodo: 'El pico de la campana está en μ. Con σ chico la campana es angosta y alta; con σ grande, ancha y baja.',
      explicacion: 'μ mueve la campana; σ la ensancha. Sumar lo mismo a todos solo la corre.',
    },
    {
      tipo: 'escena',
      escena: 'normal-franjas',
      insignia: 'Paso 2 · La regla 68-95-99,7',
      sinPizarra: true,
      pregunta: 'Pon el porcentaje de cada franja en la mitad derecha y usa el espejo.',
      etiquetaBoton: 'Pon las fichas',
      metodo: 'La franja pegada al centro es la más alta: lleva el porcentaje mayor. La campana es simétrica.',
      explicacion: 'μ ± σ = 34% + 34% = 68%. μ ± 2σ = 95%. μ ± 3σ = 99,7%.',
    },
    {
      tipo: 'escena',
      escena: 'normal-pintar',
      insignia: 'Paso 3 · Pintar un rango',
      sinPizarra: true,
      pregunta: 'Los puntajes siguen N(60, 10). Pinta el rango y calcula el porcentaje.',
      etiquetaBoton: 'Pinta las franjas',
      metodo: 'Ubica cada límite como μ ± algo de σ: 50 = μ − σ, 70 = μ + σ, 80 = μ + 2σ. Suma solo las franjas entre los límites.',
      explicacion: 'Entre 50 y 80: 81,5%. Más de 70: 50% − 34% = 16%.',
    },
    {
      tipo: 'escena',
      escena: 'normal-regla',
      insignia: 'Paso 4 · El puntaje Z',
      sinPizarra: true,
      pregunta: 'Transforma la regla de puntajes en la regla Z: córrela y encógela.',
      etiquetaBoton: 'Transforma la regla',
      metodo: 'Primero resta la media para que quede en 0. Después divide por σ para que cada salto valga 1.',
      explicacion: 'Z = (x − μ) / σ. Un 85 tiene Z = 2,5; un 95, Z = 3,5 (inusual).',
    },
    {
      tipo: 'escena',
      escena: 'normal-comparar',
      insignia: 'Paso 5 · Comparar con Z',
      sinPizarra: true,
      pregunta: 'Ana sacó 80 en química y 90 en historia. Calcula cada Z y decide dónde le fue mejor.',
      etiquetaBoton: 'Calcula los Z',
      metodo: 'En cada prueba: Z = (nota − μ) / σ. Gana el Z mayor, no la nota mayor.',
      explicacion: 'Química: Z = 2. Historia: Z = 1. Le fue mejor en química.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Cuántos estudiantes',
      pregunta:
        'Resolvamos uno juntos. 200 estudiantes rinden una prueba con puntajes N(500, 100). ¿Cuántos sacaron entre 400 y 600?',
      subpasos: [
        {
          instruccion: '¿Qué son 400 y 600 en esta campana?',
          opciones: [
            { texto: '400 = μ − σ y 600 = μ + σ', correcta: true },
            { texto: '400 = μ − 2σ y 600 = μ + 2σ', pista: '500 − 400 = 100, que es un solo σ.' },
            { texto: '400 = μ y 600 = μ + 2σ', pista: 'La media es 500, no 400.' },
          ],
          resumenOk: '400 = μ − σ · 600 = μ + σ',
        },
        {
          instruccion: '¿Qué porcentaje queda entre μ − σ y μ + σ?',
          opciones: [
            { texto: '34%', pista: '34% es un solo lado. Entre μ − σ y μ + σ hay una franja a cada lado.' },
            { texto: '68%', correcta: true },
            { texto: '95%', pista: '95% es μ ± 2σ.' },
          ],
          resumenOk: '68% de los estudiantes',
        },
        {
          instruccion: '¿Cuántos estudiantes son el 68% de 200?',
          opciones: [
            { texto: '68', pista: '68 sería el 68% de 100. Son 200 estudiantes: 0,68 · 200.' },
            { texto: '132', pista: 'Restaste 200 − 68. El 68% de 200 es 0,68 · 200.' },
            { texto: '136', correcta: true },
          ],
          resumenOk: '0,68 · 200 = 136',
        },
      ],
      metodo: 'Pasa los límites a μ ± σ, busca el porcentaje con la regla y multiplícalo por el total.',
      explicacion: '400 y 600 son μ ± σ: 68% de 200 = 136 estudiantes. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Cuántos',
      pregunta: 'En un ensayo con puntajes N(60, 10) participaron 500 estudiantes. ¿Cuántos sacaron más de 70? Escribe solo el número.',
      respuesta: 80,
      pistas: [
        { valor: 170, texto: '170 es el 34%: los que están entre 60 y 70. Te piden los que están sobre 70.' },
        { valor: 340, texto: '340 es el 68% (entre 50 y 70). Sobre 70 queda 50% − 34%.' },
        { valor: 250, texto: '250 es la mitad: todos sobre 60. Réstale los que están entre 60 y 70.' },
        { valor: 16, texto: '16% es el porcentaje. Te piden cuántos estudiantes: 16% de 500.' },
      ],
      metodo: '70 = μ + σ. «Más de μ + σ» = 50% − 34%. Luego aplica ese porcentaje a 500.',
      metodoExtra: '16% de 500 = 0,16 · 500.',
      explicacion: 'Más de 70: 50% − 34% = 16%. 0,16 · 500 = 80 estudiantes.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Puntaje Z',
      pregunta: 'En una prueba con μ = 70 y σ = 5, Tomás sacó 85. ¿Cuál es su puntaje Z? Escribe solo el número.',
      respuesta: 3,
      teclaMenos: true,
      pistas: [
        { valor: 15, texto: '85 − 70 = 15 son puntos. Falta dividir por σ = 5.' },
        { valor: 17, texto: 'Dividiste 85 por 5 sin restar la media.' },
        { valor: -3, texto: 'Revisa el signo: 85 está sobre la media, así que Z es positivo.' },
        { valor: 1, texto: 'Dividiste por 15. Divide la diferencia por σ = 5.' },
      ],
      metodo: 'Z = (x − μ) / σ: resta la media y divide por σ.',
      metodoExtra: '(85 − 70) / 5.',
      explicacion: 'Z = (85 − 70) / 5 = 15 / 5 = 3. Está 3σ sobre la media: un puntaje inusual.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta:
        'Los puntajes de una prueba siguen una distribución normal con μ = 500 y σ = 110. En un colegio la rindieron 400 estudiantes. ¿Cuántos sacaron más de 720? Escribe solo el número.',
      respuesta: 10,
      pistas: [
        { valor: 20, texto: '20 es el 5%: suma las dos colas. «Más de 720» es solo la cola derecha.' },
        { valor: 380, texto: '380 es el 95% del centro. Te piden los que quedan sobre μ + 2σ.' },
        { valor: 64, texto: '64 es el 16%: los que están sobre μ + σ. 720 es μ + 2σ.' },
        { valor: 54, texto: '54 es el 13,5% entre μ + σ y μ + 2σ. Te piden lo que está más arriba de 720.' },
      ],
      metodo: 'Ubica 720 como μ + algo de σ. Fuera de μ ± 2σ queda 5%, la mitad en cada cola.',
      metodoExtra: '720 − 500 = 220 = 2 · 110. Más de μ + 2σ = 5% ÷ 2 = 2,5%.',
      explicacion: '720 = μ + 2σ. Sobre él queda (100% − 95%) ÷ 2 = 2,5%. 0,025 · 400 = 10 estudiantes.',
    },
  ],
  grafico: 'distribucion-normal',
  cierre:
    'Muchos datos forman una campana simétrica: μ ubica el centro y σ el ancho. Dentro de μ ± σ, μ ± 2σ y μ ± 3σ quedan el 68%, el 95% y el 99,7%; para «más de» parte desde el 50% de cada mitad. Z = (x − μ) / σ dice cuántos σ te separan de la media: |Z| > 2 es inusual y, para comparar dos pruebas, gana el Z mayor.',
};

const ESTADISTICA_DESCRIPTIVA: ActividadCompletarPaso = {
  id: 'l33-estadistica-descriptiva',
  tipo: 'completar-paso',
  titulo: 'Estadística Descriptiva',
  intro: {
    tipo: 'estadistica-notas',
    texto: 'Dos cursos tienen promedio 5. Antes de mirar sus notas, predice si son parecidas.',
    conclusion:
      'Un mismo promedio puede esconder notas muy distintas. Por eso se usan tres medidas: la media, la mediana y la moda.',
  },
  contexto: 'Las notas del curso: tres maneras de resumir una lista de datos en un solo número.',
  pizarra: ['Media = suma ÷ cantidad', 'Mediana: ordena y toma el centro', 'Moda: el dato que más se repite'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'estad-media',
      insignia: 'Paso 1 · La media es emparejar',
      sinPizarra: true,
      pregunta: 'Pasa puntos de las notas altas a las bajas hasta que todas queden iguales.',
      etiquetaBoton: 'Empareja las barras',
      metodo: 'Toca una barra alta y después una baja: le pasas un punto. Repite hasta que todas tengan la misma altura.',
      explicacion: 'Media = (3 + 7 + 4 + 6 + 5) ÷ 5 = 25 ÷ 5 = 5. Repartir el total en partes iguales es dividir.',
    },
    {
      tipo: 'escena',
      escena: 'estad-mediana',
      insignia: 'Paso 2 · La mediana es la del centro',
      sinPizarra: true,
      pregunta: 'Ordena las notas de menor a mayor y busca la del centro.',
      etiquetaBoton: 'Ordena las notas',
      metodo: 'Primero ordena. La del centro deja la misma cantidad de notas a cada lado.',
      explicacion: 'Con 7 notas la mediana es la 4.ª (5). Con 6 notas se promedian la 3.ª y la 4.ª: (4 + 6) ÷ 2 = 5.',
    },
    {
      tipo: 'escena',
      escena: 'estad-moda',
      insignia: 'Paso 3 · La moda es la que más se repite',
      sinPizarra: true,
      pregunta: 'Busca la nota que más se repite.',
      etiquetaBoton: 'Busca la repetida',
      metodo: 'Cuenta cuántas veces aparece cada dato. Si dos empatan en el máximo, las dos son moda.',
      explicacion: 'Notas: la moda es 6 (3 veces). Tallas: 38 y 40 aparecen 2 veces cada una, así que hay dos modas.',
    },
    {
      tipo: 'escena',
      escena: 'estad-extremo',
      insignia: 'Paso 4 · Un dato extremo',
      sinPizarra: true,
      pregunta: 'Llega un sueldo mucho más alto que el resto. Predice qué medida cambia más.',
      etiquetaBoton: 'Predice',
      metodo: 'La media usa el valor de todos los datos; la mediana solo mira cuál queda al centro.',
      explicacion: 'Media: de 500 a 1.000. Mediana: se queda en 500. Con datos extremos, la mediana representa mejor.',
    },
    {
      tipo: 'escena',
      escena: 'estad-cual',
      insignia: 'Paso 5 · ¿Qué medida conviene?',
      sinPizarra: true,
      pregunta: 'Así se ven en la PAES. Elige la medida que conviene en cada caso.',
      etiquetaBoton: 'Elige la medida',
      metodo: '¿Lo que más se repite? Moda. ¿Hay datos extremos? Mediana. ¿Todos cuentan por igual? Media.',
      explicacion: 'Tallas y colores: moda. Sueldos con uno gigante: mediana. Notas que valen lo mismo: media.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · La nota que falta',
      pregunta:
        'Resolvamos uno juntos. Tienes 4,0, 5,5 y 6,0, y falta una nota. Las cuatro valen lo mismo. ¿Qué nota necesitas para terminar con promedio 5,5?',
      subpasos: [
        {
          instruccion: 'Para tener promedio 5,5 con 4 notas, ¿cuánto deben sumar las cuatro?',
          opciones: [
            { texto: '5,5', pista: 'Ese es el promedio. La suma es promedio × cantidad de notas.' },
            { texto: '22', correcta: true },
            { texto: '16,5', pista: 'Multiplicaste por 3, pero serán 4 notas.' },
          ],
          resumenOk: 'Suma necesaria: 5,5 × 4 = 22',
        },
        {
          instruccion: '¿Cuánto suman las tres notas que ya tienes?',
          opciones: [
            { texto: '15,5', correcta: true },
            { texto: '15', pista: 'Revisa: 4,0 + 5,5 = 9,5, y 9,5 + 6,0 = 15,5.' },
            { texto: '16', pista: 'Revisa: 4,0 + 5,5 = 9,5, y 9,5 + 6,0 = 15,5.' },
          ],
          resumenOk: 'Llevas 4,0 + 5,5 + 6,0 = 15,5',
        },
        {
          instruccion: 'La nota que falta es:',
          opciones: [
            { texto: '5,5', pista: 'Con otro 5,5 la suma sería 21, no 22. Tu 4,0 baja el promedio.' },
            { texto: '7,0', pista: 'Con un 7,0 la suma sería 22,5: te pasas.' },
            { texto: '6,5', correcta: true },
          ],
          resumenOk: 'Nota que falta = 22 − 15,5 = 6,5',
        },
      ],
      metodo: 'Promedio × cantidad = suma total. Lo que falta es la suma total menos lo que ya tienes.',
      explicacion: '5,5 × 4 = 22 y 22 − 15,5 = 6,5. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Mediana',
      pregunta: 'Los puntajes de 6 jugadores son 10, 16, 7, 14, 20 y 12. ¿Cuál es la mediana?',
      respuesta: 13,
      pistas: [
        { valor: 14, texto: '¿Ordenaste? 7, 10, 12, 14, 16, 20. Con 6 datos hay dos en el centro.' },
        { valor: 12, texto: 'Con 6 datos hay dos en el centro: 12 y 14. Promédialos.' },
        { valor: 26, texto: 'Sumaste las dos del centro, pero falta dividir por 2.' },
      ],
      metodo: 'Ordena de menor a mayor. Con una cantidad par de datos, la mediana es el promedio de los dos del centro.',
      metodoExtra: 'Ordenados: 7, 10, 12, 14, 16, 20.',
      explicacion: '(12 + 14) ÷ 2 = 13.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Media con un dato nuevo',
      pregunta: 'Cinco amigos tienen en promedio 14 años. Se une al grupo uno de 20 años. ¿Cuál es el nuevo promedio de edad?',
      respuesta: 15,
      pistas: [
        { valor: 17, texto: 'Promediaste 14 y 20 como si fueran solo dos personas. Son 6.' },
        { valor: 18, texto: 'La suma (90) está bien, pero ahora son 6 personas, no 5.' },
      ],
      metodo: 'Calcula la suma de las 5 edades (promedio × cantidad), agrega la nueva y divide por 6.',
      metodoExtra: '14 × 5 = 70 años entre los cinco.',
      explicacion: '(70 + 20) ÷ 6 = 90 ÷ 6 = 15.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta:
        'Un estudiante tiene 4 pruebas con promedio 60 puntos. ¿Cuántos puntos necesita en la 5.ª prueba para que su promedio sea 64? Todas valen lo mismo.',
      respuesta: 80,
      pistas: [
        { valor: 68, texto: 'Promediaste 60 con la nota nueva como si fueran dos datos. Son 5 pruebas.' },
        { valor: 64, texto: 'Con 64 el promedio quedaría bajo 64: las 4 primeras promedian 60.' },
        { valor: 4, texto: '4 es la diferencia entre los promedios. Busca la suma total.' },
      ],
      metodo: 'Suma necesaria = promedio deseado × cantidad. Resta lo que ya suma.',
      metodoExtra: 'Necesita 64 × 5 = 320 puntos; tiene 60 × 4 = 240.',
      explicacion: '320 − 240 = 80 puntos.',
    },
  ],
  grafico: 'estadistica-descriptiva',
  cierre:
    'Media: suma ÷ cantidad, y se mueve con los datos extremos. Mediana: ordena y toma el centro (si son pares, promedia los dos del centro). Moda: el dato que más se repite. Elige según la situación.',
};

const TABLAS_GRAFICOS: ActividadCompletarPaso = {
  id: 'l56-tablas-graficos',
  tipo: 'completar-paso',
  titulo: 'Tablas y Gráficos Estadísticos',
  intro: {
    tipo: 'tablas-horas',
    texto: 'Veinte estudiantes respondieron cuántas horas estudian al día. Intenta ver cuál es la respuesta más común mirando solo la lista.',
    conclusion:
      'Una tabla de frecuencias ordena los datos y cuenta cuántas veces aparece cada uno. Desde ella se calculan porcentajes, acumulados y promedios, y se dibujan los gráficos.',
  },
  contexto: 'La encuesta de horas de estudio: 20 respuestas, de 0 a 4 horas.',
  pizarra: ['f: cuántas veces · fr = f ÷ n', 'F: suma de f hacia abajo', 'Promedio = Σ(dato × f) ÷ n'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'tabla-contar',
      insignia: 'Paso 1 · Contar: la frecuencia absoluta',
      sinPizarra: true,
      pregunta: 'Toca cada respuesta para anotarla en su fila de la tabla.',
      etiquetaBoton: 'Cuenta las respuestas',
      metodo: 'Cada respuesta suma una rayita en la fila de sus horas. Al final, la columna f debe sumar 20.',
      explicacion: 'f = 1, 3, 7, 5 y 4. Suman 20 = n: cada estudiante quedó contado una vez.',
    },
    {
      tipo: 'escena',
      escena: 'tabla-fr',
      insignia: 'Paso 2 · Relativa y acumulada',
      sinPizarra: true,
      pregunta: 'Completa la tabla con la frecuencia relativa (fr) y la acumulada (F).',
      etiquetaBoton: 'Completa la tabla',
      metodo: 'fr = f ÷ 20. F suma las f desde la primera fila hasta la fila actual.',
      explicacion: 'fr(2 h) = 7 ÷ 20 = 35%. F(2 h) = 1 + 3 + 7 = 11. «3 horas o más» = 20 − 11 = 9.',
    },
    {
      tipo: 'escena',
      escena: 'tabla-promedio',
      insignia: 'Paso 3 · Promedio desde la tabla',
      sinPizarra: true,
      pregunta: 'Calcula el promedio de horas de estudio usando la tabla.',
      etiquetaBoton: 'Calcula el promedio',
      metodo: 'Cada valor se cuenta tantas veces como su f: multiplica horas × f, suma y divide por los 20 estudiantes.',
      explicacion: '(0·1 + 1·3 + 2·7 + 3·5 + 4·4) ÷ 20 = 48 ÷ 20 = 2,4 horas.',
    },
    {
      tipo: 'escena',
      escena: 'tabla-graficos',
      insignia: 'Paso 4 · Leer los gráficos',
      sinPizarra: true,
      pregunta: 'La misma tabla, dibujada como gráfico de barras y como gráfico circular.',
      etiquetaBoton: 'Lee el gráfico',
      metodo: 'En barras, la altura es la f. En el circular, cada sector es la fr (f ÷ n).',
      explicacion: 'La barra más alta (2 h) es la moda. 7 − 4 = 3 estudiantes más. En el círculo, 2 h ocupa 35%.',
    },
    {
      tipo: 'escena',
      escena: 'tabla-cual',
      insignia: 'Paso 5 · ¿Qué gráfico conviene?',
      sinPizarra: true,
      pregunta: 'Elige el gráfico que conviene en cada caso.',
      etiquetaBoton: 'Elige el gráfico',
      metodo: '¿Categorías para comparar? Barras. ¿Partes de un total? Circular. ¿Cambia en el tiempo? Línea.',
      explicacion: 'Temperatura y ventas mes a mes: línea. Presupuesto: circular. Votos por candidato: barras.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Goles por partido',
      pregunta:
        'Resolvamos uno juntos. Un equipo jugó varios partidos: en 3 hizo 0 goles, en 4 hizo 1 gol, en 2 hizo 2 goles y en 1 hizo 3 goles. ¿Cuál es el promedio de goles por partido?',
      subpasos: [
        {
          instruccion: '¿Cuántos partidos jugó en total (n)?',
          opciones: [
            { texto: '4', pista: '4 son las filas (0, 1, 2 y 3 goles). Suma las f: 3 + 4 + 2 + 1.' },
            { texto: '10', correcta: true },
            { texto: '6', pista: 'Esa es la suma de los goles distintos (0 + 1 + 2 + 3). Suma las f.' },
          ],
          resumenOk: 'n = 3 + 4 + 2 + 1 = 10 partidos',
        },
        {
          instruccion: '¿Cuántos goles hizo en total, Σ(goles × f)?',
          opciones: [
            { texto: '6', pista: 'Sumaste 0 + 1 + 2 + 3 sin las f. Cada gol se repite tantas veces como su f.' },
            { texto: '10', pista: 'Esa es la cantidad de partidos. Multiplica goles × f en cada fila.' },
            { texto: '11', correcta: true },
          ],
          resumenOk: '0·3 + 1·4 + 2·2 + 3·1 = 11 goles',
        },
        {
          instruccion: 'Promedio de goles por partido:',
          opciones: [
            { texto: '1,1', correcta: true },
            { texto: '2,75', pista: 'Dividiste 11 por las 4 filas. Son 10 partidos.' },
            { texto: '1,5', pista: 'Eso es (0 + 1 + 2 + 3) ÷ 4: ignora las frecuencias.' },
          ],
          resumenOk: 'Promedio = 11 ÷ 10 = 1,1 goles',
        },
      ],
      metodo: 'n = suma de las f. Total = Σ(dato × f). Promedio = total ÷ n.',
      explicacion: '11 ÷ 10 = 1,1 goles por partido. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Frecuencia relativa',
      pregunta: 'En una encuesta a 40 personas, 14 prefieren el té. ¿Cuál es la frecuencia relativa de «té», en porcentaje? Escribe solo el número.',
      respuesta: 35,
      pistas: [
        { valor: 14, texto: '14 es la frecuencia absoluta. La relativa la compara con el total: 14 ÷ 40.' },
        { valor: 26, texto: '26 son los que no prefieren té. Calcula 14 ÷ 40.' },
      ],
      metodo: 'fr = f ÷ n. Después multiplica por 100 para el porcentaje.',
      metodoExtra: '14 ÷ 40 = 0,35.',
      explicacion: '14 ÷ 40 = 0,35 = 35%.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Frecuencia acumulada',
      pregunta: 'Notas de un curso: 3 estudiantes con 4, 6 con 5, 8 con 6 y 3 con 7. ¿Cuántos estudiantes tienen nota 5 o menos?',
      respuesta: 9,
      pistas: [
        { valor: 6, texto: '6 son solo los que tienen 5. «5 o menos» incluye también a los que tienen 4.' },
        { valor: 17, texto: '17 es «6 o menos». Detente en la fila del 5.' },
        { valor: 11, texto: 'Sumaste los que tienen 6 o más. «5 o menos» es 3 + 6.' },
      ],
      metodo: 'Es la frecuencia acumulada F del 5: suma las f desde la primera fila hasta la del 5.',
      metodoExtra: 'F(4) = 3, F(5) = 3 + 6.',
      explicacion: 'F(5) = 3 + 6 = 9 estudiantes.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta:
        'En una encuesta sobre cantidad de mascotas, 2 familias tienen 0, x familias tienen 1, 6 familias tienen 2 y 2 familias tienen 3. Si el promedio es 1,5 mascotas por familia, ¿cuánto vale x?',
      respuesta: 6,
      pistas: [
        { valor: 10, texto: '10 es la cantidad de familias sin contar a las x. El total es 10 + x.' },
        { valor: 2, texto: 'Revisa: con x = 2 el total de mascotas es 20 y hay 12 familias, y 20 ÷ 12 no es 1,5.' },
      ],
      metodo: 'Total de mascotas = Σ(mascotas × f) = x + 18. Total de familias = 10 + x. Promedio = total de mascotas ÷ familias.',
      metodoExtra: '(x + 18) ÷ (10 + x) = 1,5 → x + 18 = 15 + 1,5x.',
      explicacion: 'x + 18 = 15 + 1,5x → 3 = 0,5x → x = 6. Comprueba: 24 mascotas ÷ 16 familias = 1,5.',
    },
  ],
  grafico: 'tablas-graficos',
  cierre:
    'Una tabla de frecuencias cuenta cuántas veces aparece cada dato (f). fr = f ÷ n y F suma las f hacia abajo. El promedio desde una tabla es Σ(dato × f) ÷ n. Barras para comparar, circular para partes de un total y línea para cambios en el tiempo.',
};

const MEDIDAS_POSICION: ActividadCompletarPaso = {
  id: 'l42-medidas-posicion',
  tipo: 'completar-paso',
  titulo: 'Medidas de Posición',
  intro: {
    tipo: 'posicion-viaje',
    texto: 'Once estudiantes anotaron cuántos minutos tardan en llegar al colegio. Tú tardas 22. ¿Estás entre los que más tardan?',
    conclusion:
      'Las medidas de posición no promedian: ordenan los datos y los cortan en partes iguales. Q1, Q2 y Q3 dividen la fila en 4 partes del 25% cada una.',
  },
  contexto: 'Los minutos de viaje al colegio: ordenar, cortar en cuartos y dibujar el diagrama de cajón.',
  pizarra: ['Ordena → Q2 = centro de todos', 'Q1 y Q3 = centro de cada mitad', 'RIC = Q3 − Q1 · atípico > Q3 + 1,5·RIC'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'pos-impar',
      insignia: 'Paso 1 · Cortar la fila (n impar)',
      sinPizarra: true,
      pregunta: 'La fila de 11 datos ya está ordenada. Encuentra Q2, Q1 y Q3 tocando los datos.',
      etiquetaBoton: 'Toca los cuartiles',
      metodo: 'Q2 es el dato del centro. Quítalo y busca el centro de la mitad de abajo (Q1) y el de la mitad de arriba (Q3).',
      explicacion: 'Q2 = 18, Q1 = 10 y Q3 = 26.',
    },
    {
      tipo: 'escena',
      escena: 'pos-par',
      insignia: 'Paso 2 · Cuando n es par',
      sinPizarra: true,
      pregunta: 'Ahora el 4.º B: 8 datos. Encuentra Q2, Q1 y Q3.',
      etiquetaBoton: 'Calcula los cuartiles',
      metodo: 'Q2 es el promedio de los dos centrales. Cada mitad se lleva 4 datos y su mediana es el promedio de sus dos centrales.',
      explicacion: 'Q2 = (12 + 14) ÷ 2 = 13. Q1 = (6 + 10) ÷ 2 = 8. Q3 = (16 + 20) ÷ 2 = 18.',
    },
    {
      tipo: 'escena',
      escena: 'pos-cajon',
      insignia: 'Paso 3 · Armar el diagrama de cajón',
      sinPizarra: true,
      pregunta: 'Pon cada etiqueta en su punto de la recta para armar el cajón del 4.º A.',
      etiquetaBoton: 'Arma el cajón',
      metodo: 'El cajón va de Q1 a Q3, la raya interior es Q2 y los bigotes llegan al mínimo y al máximo. RIC = Q3 − Q1.',
      explicacion: 'Mín 5, Q1 10, Q2 18, Q3 26, Máx 40. RIC = 26 − 10 = 16.',
    },
    {
      tipo: 'escena',
      escena: 'pos-leer',
      insignia: 'Paso 4 · Leer el cajón',
      sinPizarra: true,
      pregunta: 'Lee el diagrama de cajón y compáralo con el de otro curso.',
      etiquetaBoton: 'Lee el cajón',
      metodo: 'Cada tramo (mín–Q1, Q1–Q2, Q2–Q3, Q3–máx) tiene el 25% de los datos. El ancho del cajón mide la dispersión del 50% central.',
      explicacion: 'Dentro del cajón: 50%. Sobre Q3: 25% (Q3 = P75). El 4.º A tiene el cajón más ancho: más disperso.',
    },
    {
      tipo: 'escena',
      escena: 'pos-atipico',
      insignia: 'Paso 5 · ¿Hay un dato atípico?',
      sinPizarra: true,
      pregunta: 'En el 4.º C alguien vive muy lejos. Usa la regla del 1,5 · RIC para decidir si su dato es atípico.',
      etiquetaBoton: 'Busca el atípico',
      metodo: 'Límite superior = Q3 + 1,5 · RIC. Límite inferior = Q1 − 1,5 · RIC. Lo que queda fuera es atípico.',
      explicacion: '1,5 · 16 = 24. Límite superior = 26 + 24 = 50. El 60 es atípico.',
    },
    {
      tipo: 'paso-a-paso',
      sinPizarra: true,
      insignia: 'Ejemplo guiado · Q1 con n par',
      pregunta: 'Resolvamos uno juntos. Puntajes ordenados de 8 jugadores: 3, 5, 7, 8, 10, 12, 15, 17. ¿Cuánto vale Q1?',
      subpasos: [
        {
          instruccion: 'Primero, Q2 (son 8 datos):',
          opciones: [
            { texto: '8', pista: '8 es solo uno de los dos centrales. Promedia 8 y 10.' },
            { texto: '18', pista: 'Esa es la suma de los dos centrales. Falta dividir por 2.' },
            { texto: '9', correcta: true },
          ],
          resumenOk: 'Q2 = (8 + 10) ÷ 2 = 9',
        },
        {
          instruccion: '¿Cuál es la mitad de abajo?',
          opciones: [
            { texto: '3, 5, 7, 8', correcta: true },
            { texto: '3, 5, 7', pista: 'Con n par, cada mitad se lleva la mitad de los datos: 4 y 4. El 8 va abajo.' },
            { texto: '3, 5, 7, 8, 10', pista: 'El 10 es uno de los centrales de arriba. Cada mitad tiene 4 datos.' },
          ],
          resumenOk: 'Mitad de abajo: 3, 5, 7, 8',
        },
        {
          instruccion: 'Q1 es la mediana de esa mitad:',
          opciones: [
            { texto: '3', pista: '3 es el mínimo. Q1 es el centro de 3, 5, 7, 8.' },
            { texto: '6', correcta: true },
            { texto: '5', pista: '5 es uno de los dos del centro de la mitad. Promedia 5 y 7.' },
          ],
          resumenOk: 'Q1 = (5 + 7) ÷ 2 = 6',
        },
      ],
      metodo: 'Ordena, parte en dos mitades y saca la mediana de la mitad de abajo.',
      explicacion: 'Q1 = 6: un 25% de los jugadores sacó 6 o menos. Ahora hazlo tú.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Rango intercuartílico',
      pregunta: 'Puntos de 7 partidos, ordenados: 12, 15, 18, 20, 24, 27, 30. ¿Cuánto vale el RIC?',
      respuesta: 12,
      pistas: [
        { valor: 18, texto: '18 es el rango (máximo − mínimo). El RIC es Q3 − Q1.' },
        { valor: 7, texto: '7 es Q3 − Q2. El RIC va desde Q1, no desde la mediana.' },
        { valor: 15, texto: '15 es Q1. Falta encontrar Q3 y restar.' },
      ],
      metodo: 'Q2 = 20 (el centro). Q1 es el centro de 12, 15, 18 y Q3 el centro de 24, 27, 30.',
      metodoExtra: 'Q1 = 15 y Q3 = 27.',
      explicacion: 'RIC = 27 − 15 = 12.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Límite de atípicos',
      pregunta: 'En un diagrama de cajón, Q1 = 20 y Q3 = 32. ¿Desde qué valor un dato grande es atípico? Calcula el límite superior.',
      respuesta: 50,
      pistas: [
        { valor: 18, texto: '18 es 1,5 · RIC. Súmalo a Q3.' },
        { valor: 38, texto: '38 = 20 + 18: partiste desde Q1. El límite superior parte desde Q3.' },
        { valor: 44, texto: '44 = 32 + 12: sumaste el RIC sin multiplicar por 1,5.' },
      ],
      metodo: 'RIC = Q3 − Q1. Límite superior = Q3 + 1,5 · RIC.',
      metodoExtra: 'RIC = 12 y 1,5 · 12 = 18.',
      explicacion: 'Límite superior = 32 + 18 = 50.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta:
        'Un ensayo lo rindieron 40 estudiantes. La mediana del puntaje fue 600 y el tercer cuartil, 720. ¿Cuántos estudiantes obtuvieron entre 600 y 720 puntos?',
      respuesta: 10,
      pistas: [
        { valor: 20, texto: '20 es la mitad del curso. Entre Q2 y Q3 hay solo un cuarto.' },
        { valor: 30, texto: '30 son los que quedan bajo Q3. Entre Q2 y Q3 hay un solo tramo del cajón.' },
        { valor: 25, texto: '25 es el porcentaje. La pregunta pide estudiantes: 25% de 40.' },
      ],
      metodo: 'La mediana es Q2. Entre Q2 y Q3 queda el 25% de los datos.',
      metodoExtra: '25% de 40 = 40 ÷ 4.',
      explicacion: 'Entre Q2 y Q3 está el 25%: 40 ÷ 4 = 10 estudiantes.',
    },
  ],
  grafico: 'medidas-posicion',
  cierre:
    'Ordena primero. Q2 es el centro; Q1 y Q3, el centro de cada mitad (con n par, promedia los dos centrales). RIC = Q3 − Q1 es el ancho del cajón. P25 = Q1, P50 = Q2, P75 = Q3. Un dato es atípico si queda fuera de Q1 − 1,5·RIC o Q3 + 1,5·RIC.',
};

const CONCEPTOS_PROBABILIDAD: ActividadCompletarPaso = {
  id: 'l29-conceptos-probabilidad',
  tipo: 'completar-paso',
  titulo: 'Conceptos Básicos de Probabilidad',
  intro: {
    tipo: 'probabilidad',
    texto: 'En la kermés del curso hay dos ruletas. Gíralas y compara cuántas veces sale el premio en cada una.',
    conclusion:
      'Las dos tienen 1 premio entre 4 sectores, pero en la trucha el premio salió la mitad de las veces. «Casos favorables ÷ casos posibles» solo sirve cuando cada resultado tiene la misma posibilidad: en la pareja, P(premio) = 1/4.',
  },
  contexto: 'Arma el espacio muestral (Ω), marca eventos y ubícalos en la escala de 0 a 1.',
  pizarra: ['P(A) = |A| / |Ω|', '0 ≤ P(A) ≤ 1', 'P(no A) = 1 − P(A)'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'prob-arbol-monedas',
      insignia: 'Paso 1 · El espacio muestral',
      sinPizarra: true,
      pregunta: 'Lanzas una moneda dorada y una plateada. Predice cuántos resultados hay, abre el árbol y marca los que tienen exactamente una cara.',
      etiquetaBoton: 'Abre el árbol y marca el evento',
      metodo: 'Abre primero las ramas de la moneda dorada y después, en cada una, las de la plateada. Cada hoja del árbol es un resultado de Ω.',
      explicacion: 'Ω = {CC, CS, SC, SS} tiene 4 resultados: CS y SC son distintos porque la cara sale en monedas diferentes. Exactamente una cara: {CS, SC}, P = 2/4 = 1/2.',
    },
    {
      tipo: 'escena',
      escena: 'prob-tombola',
      insignia: 'Paso 2 · Favorables sobre el total',
      sinPizarra: true,
      pregunta: 'Arma una tómbola con al menos 6 bolitas donde la probabilidad de sacar una dorada sea 1/3.',
      etiquetaBoton: 'Arma la tómbola',
      metodo: 'P(dorada) = doradas ÷ total de bolitas. El total cuenta las doradas y también las blancas.',
      explicacion: 'Con 2 doradas y 4 blancas: P = 2/6 = 1/3. Por cada dorada van 2 blancas, porque 1 de cada 3 bolitas es dorada.',
    },
    {
      tipo: 'escena',
      escena: 'prob-probabilimetro',
      insignia: 'Paso 3 · La escala de 0 a 1',
      sinPizarra: true,
      pregunta: 'Ubica cuatro eventos de un dado en la regla de la probabilidad.',
      etiquetaBoton: 'Ubica los eventos',
      metodo: 'Cuenta cuántas de las 6 caras cumplen cada evento. Ninguna vale 0 (imposible) y todas valen 1 (seguro).',
      explicacion: 'Sacar un 7: 0/6 = 0. Sacar un 6: 1/6. Sacar par: 3/6 = 1/2. Sacar menos de 7: 6/6 = 1. Una probabilidad nunca pasa de 1.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · «Al menos uno»',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Lanzas las dos monedas, Ω = {CC, CS, SC, SS}. ¿En cuántos resultados sale al menos un sello?',
      subpasos: [
        {
          instruccion: '«Al menos uno» es todo, menos el caso «ninguno». ¿Qué resultado no tiene ningún sello?',
          opciones: [
            { texto: 'SS', pista: 'SS tiene dos sellos. Busca el resultado donde no aparece ninguna S.' },
            { texto: 'CC', correcta: true },
            { texto: 'CS', pista: 'CS tiene un sello: la S de la moneda plateada.' },
          ],
          resumenOk: 'Sin sellos solo está CC',
        },
        {
          instruccion: '¿Cuántos resultados tiene Ω en total?',
          opciones: [
            { texto: '3', pista: 'CS y SC son distintos: la moneda dorada y la plateada caen al revés.' },
            { texto: '2', pista: '2 son las caras de una sola moneda. Cuenta los elementos de Ω.' },
            { texto: '4', correcta: true },
          ],
          resumenOk: 'Ω tiene 4 resultados',
        },
        {
          instruccion: 'Quita el caso «ninguno»: 4 − 1',
          opciones: [
            { texto: '3', correcta: true },
            { texto: '2', pista: 'Contaste solo CS y SC, que tienen un sello. «Al menos uno» también incluye SS, con dos.' },
            { texto: '1', pista: '1 es el caso sin sellos, el que se descarta. Réstalo a los 4.' },
          ],
          resumenOk: '4 − 1 = 3 resultados: CS, SC y SS',
        },
        {
          instruccion: 'Entonces P(al menos un sello) = 3/4. ¿Tiene sentido?',
          opciones: [
            { texto: 'No, la probabilidad es 3', pista: '3 es la cantidad de casos. La probabilidad los divide por los 4 de Ω: 3/4.' },
            { texto: 'Sí: está entre 0 y 1', correcta: true },
          ],
          resumenOk: 'P = 3/4, entre 0 y 1',
        },
      ],
      metodo: '«Al menos uno» = todos los resultados menos el caso «ninguno».',
      explicacion: 'De 4 resultados, solo CC no tiene sellos: 4 − 1 = 3, así que P = 3/4. Ahora hazlo tú con tres monedas.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · «Al menos una»',
      pregunta: 'Ahora lanzas tres monedas distintas. Su Ω tiene 8 resultados, de CCC a SSS. ¿En cuántos sale al menos una cara?',
      respuesta: 7,
      pistas: [
        { valor: 8, texto: 'En SSS no sale ninguna cara, así que no sirven los 8.' },
        { valor: 1, texto: '1 es el caso sin caras (SSS). Réstalo a los 8 resultados.' },
        { valor: 3, texto: '3 son los resultados con exactamente una cara. «Al menos una» también incluye dos y tres caras.' },
      ],
      metodo: 'Igual que en el ejemplo: busca el único resultado sin caras y réstalo al total.',
      metodoExtra: 'Sin caras solo está SSS.',
      explicacion: 'Solo SSS no tiene caras: 8 − 1 = 7 resultados, así que P = 7/8.',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Tu turno · Complemento en porcentaje',
      pregunta: 'Según el pronóstico, mañana hay un 35% de probabilidad de lluvia. ¿Cuál es el porcentaje de probabilidad de que no llueva? Escribe solo el número.',
      respuesta: 65,
      pistas: [
        { valor: 35, texto: '35% es la probabilidad de que sí llueva. Réstale ese valor a 100%.' },
        { valor: 75, texto: 'Revisa la resta: 35 + 75 daría 110%. Calcula 100 − 35.' },
      ],
      metodo: 'En porcentajes, el evento seguro vale 100%. Resta 100 − 35.',
      metodoExtra: 'De 35 a 40 faltan 5, y de 40 a 100 faltan 60.',
      explicacion: 'P(no llueve) = 100% − 35% = 65% (o 0,65 en decimal).',
    },
    {
      tipo: 'numero',
      sinPizarra: true,
      insignia: 'Desafío estilo PAES',
      pregunta: 'Una bolsa tiene 3 bolitas verdes y 5 blancas. ¿Cuántas bolitas verdes debes agregar para que sacar verde tenga probabilidad 1/2?',
      respuesta: 2,
      pistas: [
        { valor: 5, texto: '5 es el total de verdes que debe haber al final, pero ya tienes 3 verdes adentro: ¿cuántas agregas?' },
        { valor: 8, texto: '8 es el total actual de bolitas (3 + 5). Para que P(verde) = 1/2, iguala la cantidad de verdes con las 5 blancas.' },
        { valor: 1, texto: 'Si agregas 1 verde quedan 4 verdes y 5 blancas (4/9), todavía menos de la mitad.' },
      ],
      metodo: 'Para que la probabilidad sea exactamente 1/2, debe haber la misma cantidad de bolitas verdes que de blancas.',
      metodoExtra: 'Hay 5 blancas fijas y ya tienes 3 verdes: ¿cuántas verdes faltan para empatar en 5?',
      explicacion: 'Al agregar 2 verdes quedan 5 verdes y 5 blancas (5/10 = 1/2).',
    },
  ],
  grafico: 'probabilidad-reglas',
  cierre:
    'Escribe siempre Ω completo antes de contar (en 2 monedas son 4 casos), verifica que 0 ≤ P(A) ≤ 1 y usa P(no A) = 1 − P(A) como atajo.',
};

const TRIGONOMETRIA: ActividadCompletarPaso = {
  id: 'l27-trigonometria',
  tipo: 'completar-paso',
  titulo: 'Razones trigonométricas',
  intro: {
    tipo: 'trigonometria-rampa',
    texto: 'Alarga la rampa sin cambiar su ángulo y mira la división altura ÷ rampa. Después cambia el ángulo.',
    conclusion:
      'Con el mismo ángulo, altura ÷ rampa no cambia aunque la rampa crezca: ese número fijo es el seno del ángulo (sen 30° = 0,5). Cada ángulo tiene su propio valor.',
  },
  contexto: 'Primero ubica el ángulo; después nombra los lados: opuesto, adyacente e hipotenusa.',
  pizarra: ['sen = op / hip', 'cos = ady / hip', 'tan = op / ady'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'trigonometria-pegatinas',
      insignia: 'Paso 1 · Nombrar los lados',
      sinPizarra: true,
      pregunta: 'Pega las etiquetas opuesto, adyacente e hipotenusa en los lados, primero mirando el ángulo α y después el ángulo β.',
      etiquetaBoton: 'Pega las etiquetas',
      metodo: 'La hipotenusa está frente al ángulo de 90°. De los otros dos lados, el que toca el ángulo marcado es el adyacente; el que queda enfrente es el opuesto.',
      explicacion: 'Para α, el lado vertical es el opuesto y el de abajo el adyacente. Para β se intercambian. La hipotenusa es la misma para los dos.',
    },
    {
      tipo: 'escena',
      escena: 'trigonometria-sol',
      insignia: 'Paso 2 · Ángulo de elevación',
      sinPizarra: true,
      pregunta: 'Un edificio de 30 m da una sombra de 30 m. Elige la razón que une la altura con la sombra y ubica el sol.',
      etiquetaBoton: 'Mueve el sol',
      metodo: 'La altura es el opuesto al ángulo del sol y la sombra, el adyacente. La razón entre opuesto y adyacente es la tangente.',
      explicacion: 'tan α = 30 / 30 = 1 y tan 45° = 1, así que el sol está a 45°. Con más ángulo la sombra se acorta; con menos, se alarga.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 3 · Calcular un lado',
      visual: 'trigonometria-rampa30',
      pregunta: 'Una rampa de 8 m forma un ángulo de 30° con el suelo. ¿A qué altura llega, en metros?',
      respuesta: 4,
      pistas: [
        { valor: 16, texto: 'Dividiste por sen 30°. La altura es el opuesto: opuesto = hipotenusa · sen 30°.' },
        { valor: 8, texto: 'Ese es el largo de la rampa (la hipotenusa). La altura es más baja: 8 · sen 30°.' },
      ],
      metodo: 'La rampa es la hipotenusa y la altura, el opuesto al ángulo de 30°: sen 30° = altura / rampa.',
      explicacion: 'altura = 8 · sen 30° = 8 · 1/2 = 4 m.',
    },
    {
      tipo: 'numero',
      insignia: 'Paso 4 · Coseno',
      visual: 'trigonometria-escalera60',
      pregunta: 'Una escalera de 6 m está apoyada en una pared y forma 60° con el suelo. ¿A cuántos metros de la pared está su pie?',
      respuesta: 3,
      pistas: [
        { valor: 12, texto: 'Dividiste por cos 60°. La distancia es el adyacente: adyacente = hipotenusa · cos 60°.' },
        { valor: 6, texto: 'Ese es el largo de la escalera. La distancia al pie es el adyacente al ángulo del suelo.' },
      ],
      metodo: 'La escalera es la hipotenusa y la distancia del pie a la pared es el adyacente al ángulo de 60°: usa el coseno.',
      explicacion: 'distancia = 6 · cos 60° = 6 · 1/2 = 3 m.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'trigonometria-tan',
      pregunta: 'En un triángulo rectángulo, tan α = 3/4 y la hipotenusa mide 20 cm. ¿Cuántos cm mide el cateto opuesto a α?',
      respuesta: 12,
      pistas: [
        { valor: 15, texto: 'Multiplicaste la hipotenusa por 3/4, pero 3/4 es opuesto / adyacente, no opuesto / hipotenusa.' },
        { valor: 16, texto: 'Ese es el cateto adyacente. El opuesto es el que corresponde al 3.' },
        { valor: 3, texto: 'El 3 es solo la proporción. Los lados son 3k, 4k y 5k, con 5k = 20.' },
      ],
      metodo: 'Si tan α = 3/4, los catetos son 3k y 4k, y por Pitágoras la hipotenusa es 5k. Busca k con la hipotenusa.',
      explicacion: '5k = 20 → k = 4. Opuesto = 3k = 12 cm (y adyacente = 16 cm).',
    },
  ],
  grafico: 'trigonometria-reglas',
  cierre:
    'Ubica el ángulo, nombra los lados (opuesto no lo toca, adyacente sí) y elige la razón con SOH-CAH-TOA. Con 30°, 45° y 60° se usan los valores exactos.',
};

const ISOMETRIAS: ActividadCompletarPaso = {
  id: 'l45-isometrias',
  tipo: 'completar-paso',
  titulo: 'Transformaciones isométricas',
  intro: {
    tipo: 'isometrias-calco',
    texto: 'Mueve el papel de calco hasta cubrir cada silueta. Puedes deslizarlo, girarlo o darlo vuelta. ¿Qué movimiento necesita cada una?',
    conclusion:
      'Deslizar es una traslación, girar es una rotación y dar vuelta es una reflexión. Las tres son isometrías: la figura conserva su forma y su tamaño. Solo la reflexión la deja al revés, como en un espejo.',
  },
  contexto: 'Isometría: mover una figura sin cambiar su forma ni su tamaño. Cada movimiento tiene una regla de coordenadas.',
  pizarra: ['Traslación: (x + a, y + b)', 'Rotación ↺ 90°: (−y, x)', 'Reflexión eje x: (x, −y)'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'isometrias-rieles',
      insignia: 'Paso 1 · Traslación',
      sinPizarra: true,
      pregunta: 'Mueve el triángulo con los rieles (abajo y a la derecha) hasta la silueta. Después indica cuál fue el vector.',
      etiquetaBoton: 'Mueve los rieles',
      metodo: 'Mira cuánto se movió un vértice: hacia la derecha o la izquierda (a) y hacia arriba o abajo (b). Ese desplazamiento es el vector, no el punto de llegada.',
      explicacion: 'A(1, 4) → A′(4, 2): se movió 3 a la derecha y 2 hacia abajo, así que v = (3, −2). Todos los vértices se mueven igual.',
    },
    {
      tipo: 'escena',
      escena: 'isometrias-giro',
      insignia: 'Paso 2 · Rotación',
      sinPizarra: true,
      pregunta: 'Gira el triángulo alrededor del origen hasta la silueta. Elige el sentido y el ángulo.',
      etiquetaBoton: 'Elige y gira',
      metodo: 'Antihorario es contrario a las agujas del reloj. Un cuarto de vuelta son 90°; media vuelta, 180°.',
      explicacion: '↺ 90°: (x, y) → (−y, x), así P(3, 1) → (−1, 3). ↻ 90° (igual a ↺ 270°): (x, y) → (y, −x), así P → (1, −3).',
    },
    {
      tipo: 'escena',
      escena: 'isometrias-espejo',
      insignia: 'Paso 3 · Reflexión',
      sinPizarra: true,
      pregunta: 'Toca la recta que sirve de espejo para llevar el triángulo a la silueta.',
      etiquetaBoton: 'Toca el espejo',
      metodo: 'Cada punto y su imagen quedan a la misma distancia del espejo, en lados opuestos. Mira qué coordenada cambió.',
      explicacion: 'Eje y: (x, y) → (−x, y), solo cambia el signo de x. Recta y = x: (x, y) → (y, x), las coordenadas se intercambian.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Traslación',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. B(1, 2) se traslada con el vector v = (3, −4). ¿Dónde queda B′?',
      subpasos: [
        {
          instruccion: '¿Qué se hace con el vector?',
          opciones: [
            { texto: 'Se resta a B', pista: 'Restar mueve el punto al revés. El vector dice hacia dónde ir: se suma.' },
            { texto: 'Se suma a cada coordenada', correcta: true },
            { texto: 'B′ es el vector', pista: 'El vector no es un punto: dice cuánto se mueve. B′ sale de sumarle el vector a B.' },
          ],
          resumenOk: 'Se suma: B′ = (1 + 3, 2 + (−4))',
        },
        {
          instruccion: '¿Cuánto da la x? 1 + 3',
          opciones: [
            { texto: '3', pista: 'Ese es el desplazamiento horizontal. Hay que sumárselo a la x de B, que es 1.' },
            { texto: '−2', pista: 'Esa es la cuenta de la y. Ahora va la x: 1 + 3.' },
            { texto: '4', correcta: true },
          ],
          resumenOk: 'x′ = 1 + 3 = 4',
        },
        {
          instruccion: '¿Y la y? 2 + (−4)',
          opciones: [
            { texto: '6', pista: 'Sumar un negativo es restar: 2 + (−4) = 2 − 4.' },
            { texto: '−2', correcta: true },
            { texto: '−4', pista: 'Ese es el desplazamiento vertical. Hay que sumárselo a la y de B, que es 2.' },
          ],
          resumenOk: 'y′ = 2 − 4 = −2, así que B′(4, −2)',
        },
        {
          instruccion: 'Comprueba: el vector (3, −4) va a la derecha y hacia abajo. ¿B′(4, −2) quedó así respecto de B(1, 2)?',
          opciones: [
            { texto: 'No, debería quedar arriba', pista: 'El −4 baja el punto: un desplazamiento negativo en y es hacia abajo.' },
            { texto: 'Sí: la x creció y la y bajó', correcta: true },
          ],
          resumenOk: 'Comprobado: 4 > 1 (derecha) y −2 < 2 (abajo)',
        },
      ],
      metodo: 'Traslación: (x, y) → (x + a, y + b). La primera componente del vector se suma a la x y la segunda a la y.',
      explicacion: 'B(1, 2) + (3, −4) = (4, −2). Ahora hazlo tú con otro punto.',
    },
    {
      tipo: 'numero',
      insignia: 'Tu turno · Traslación',
      visual: 'isometrias-vector',
      teclaMenos: true,
      pregunta: 'El punto A(−2, 5) se traslada con el vector v = (4, −3). ¿Cuál es la ordenada (y) de A′?',
      respuesta: 2,
      pistas: [
        { valor: 8, texto: 'Sumaste 3 a la y. El vector (4, −3) baja 3: se resta.' },
        { valor: -3, texto: 'Esa es la segunda componente del vector. A′ se obtiene sumándole el vector a A: 5 + (−3).' },
        { valor: 5, texto: 'Esa es la y de A, antes de moverse. Falta sumarle −3.' },
      ],
      metodo: 'Suma el vector a cada coordenada: A′ = (x + a, y + b).',
      explicacion: 'A′ = (−2 + 4, 5 + (−3)) = (2, 2). La ordenada es 2.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Rotación',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Q(4, 1) gira 90° en sentido antihorario con centro en el origen. ¿Dónde queda Q′?',
      subpasos: [
        {
          instruccion: '¿Qué regla usa un giro de 90° antihorario?',
          opciones: [
            { texto: '(x, y) → (y, −x)', pista: 'Esa es la del giro horario, como las agujas del reloj.' },
            { texto: '(x, y) → (−y, x)', correcta: true },
            { texto: '(x, y) → (−x, −y)', pista: 'Esa es media vuelta (180°). Un cuarto de vuelta intercambia las coordenadas.' },
          ],
          resumenOk: '↺ 90°: (x, y) → (−y, x)',
        },
        {
          instruccion: 'En Q(4, 1), ¿qué número va adelante?',
          opciones: [
            { texto: '4', pista: 'Adelante va −y, no la x. La y de Q es 1.' },
            { texto: '1', pista: 'Va la y, pero con el signo cambiado: −y.' },
            { texto: '−1', correcta: true },
          ],
          resumenOk: 'Adelante va −y = −1',
        },
        {
          instruccion: '¿Y atrás?',
          opciones: [
            { texto: '4', correcta: true },
            { texto: '−4', pista: 'Atrás va la x tal cual, sin cambiarle el signo.' },
            { texto: '1', pista: 'El 1 ya se usó adelante. Atrás va la x de Q.' },
          ],
          resumenOk: 'Atrás va x = 4, así que Q′(−1, 4)',
        },
        {
          instruccion: 'Comprueba: Q está a la derecha, casi sobre el eje x. Un cuarto de vuelta antihorario lo lleva…',
          opciones: [
            { texto: 'Abajo, cerca del eje y', pista: 'Abajo sería el giro horario. En sentido antihorario, desde la derecha se sube.' },
            { texto: 'Arriba, cerca del eje y', correcta: true },
          ],
          resumenOk: 'Comprobado: Q′(−1, 4) quedó arriba, cerca del eje y',
        },
      ],
      metodo: 'Rotación de 90° antihorario con centro en el origen: (x, y) → (−y, x). La y pasa adelante con el signo cambiado y la x pasa atrás.',
      explicacion: 'Q(4, 1) → Q′(−1, 4). Ahora hazlo tú con otro punto.',
    },
    {
      tipo: 'numero',
      insignia: 'Tu turno · Rotación de 90°',
      visual: 'isometrias-rotacion',
      teclaMenos: true,
      pregunta: 'El punto P(2, 5) se rota 90° en sentido antihorario con centro en el origen. ¿Cuál es la abscisa (x) de P′?',
      respuesta: -5,
      pistas: [
        { valor: 5, texto: 'Ese resultado es de un giro horario: (x, y) → (y, −x). En antihorario: (x, y) → (−y, x).' },
        { valor: -2, texto: 'Eso es un giro de 180°: (−x, −y). Con 90° las coordenadas se intercambian.' },
        { valor: 2, texto: 'Copiaste la x de P. En un giro de 90° la y pasa al primer lugar, con el signo cambiado.' },
      ],
      metodo: 'Rotación de 90° antihorario con centro en el origen: (x, y) → (−y, x). La y pasa adelante con el signo cambiado.',
      explicacion: 'P(2, 5) → P′(−5, 2). La abscisa es −5.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'isometrias-dos-pasos',
      teclaMenos: true,
      pregunta: 'El punto P(3, −2) se refleja respecto al eje x y después se traslada con el vector (−1, 4). ¿Cuál es la ordenada (y) del punto final?',
      respuesta: 6,
      pistas: [
        { valor: -2, texto: 'Trasladaste primero y reflejaste después. El orden importa: primero se refleja.' },
        { valor: 2, texto: 'Falta la reflexión en el eje x (o usaste el eje y): el eje x cambia el signo de y, (3, −2) → (3, 2).' },
        { valor: 4, texto: 'Ese es el desplazamiento vertical del vector. Súmalo a la y del punto ya reflejado.' },
      ],
      metodo: 'Primero refleja (eje x: cambia el signo de y) y después suma el vector al punto reflejado.',
      explicacion: '(3, −2) → (3, 2) → (3 − 1, 2 + 4) = (2, 6). La ordenada es 6.',
    },
  ],
  grafico: 'isometrias-reglas',
  cierre:
    'Traslación: sumar el vector. Rotación: ↺ 90° es (−y, x) y ↻ 90° es (y, −x). Reflexión: cambia el signo de una coordenada (o las intercambia con y = x). Las tres conservan forma y tamaño.',
};

const CIRCUNFERENCIA: ActividadCompletarPaso = {
  id: 'l47-circunferencia',
  tipo: 'completar-paso',
  titulo: 'Relaciones métricas en la circunferencia',
  intro: {
    tipo: 'circunferencia-borde',
    texto: 'Arrastra el vértice P por la circunferencia. El ángulo siempre abarca el mismo arco AB: ¿cambia su medida?',
    conclusion:
      'Desde cualquier punto de la circunferencia, el ángulo que abarca el arco AB mide lo mismo (60°): es un ángulo inscrito y vale la mitad del arco. Con el vértice en el centro mide 120°, igual al arco: es un ángulo central.',
  },
  contexto: 'Primero mira dónde está el vértice del ángulo: en el centro, sobre la circunferencia, dentro o fuera. Eso decide la fórmula.',
  pizarra: ['Central = arco · Inscrito = arco ÷ 2', 'Dentro: (a + b) ÷ 2 · Fuera: (mayor − menor) ÷ 2', 'AP × PB = CP × PD'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'circunferencia-linterna',
      insignia: 'Paso 1 · Central e inscrito',
      sinPizarra: true,
      pregunta: 'La linterna ilumina el arco AB. Súbela o bájala por el riel hasta que su haz tenga el ángulo pedido.',
      etiquetaBoton: 'Ubica la linterna',
      metodo: 'Con el vértice en el centro, el ángulo mide lo mismo que el arco. Con el vértice sobre la circunferencia, mide la mitad del arco.',
      explicacion:
        'Ángulo central = arco (100°). Ángulo inscrito = arco ÷ 2 (50°). Si el arco es media circunferencia (180°), el inscrito mide 90°: es el teorema de Tales.',
    },
    {
      tipo: 'escena',
      escena: 'circunferencia-cruce',
      insignia: 'Paso 2 · Dentro o fuera',
      sinPizarra: true,
      pregunta: 'Dos rectas se cruzan en V. Mueve V dentro y fuera del círculo: el ángulo sigue en 60°, pero los arcos cambian. ¿Qué cuenta los une?',
      etiquetaBoton: 'Mueve el cruce',
      metodo: 'El ángulo abarca el arco de abajo (a) y su opuesto abarca el de arriba (b). Prueba sumarlos o restarlos y divide por 2: ¿cuál da 60?',
      explicacion:
        'Con V dentro (dos cuerdas) los arcos se suman: (a + b) ÷ 2. Con V afuera (dos secantes) se restan: (arco mayor − arco menor) ÷ 2.',
    },
    {
      tipo: 'escena',
      escena: 'circunferencia-productos',
      insignia: 'Paso 3 · Trozos de cuerdas y secantes',
      sinPizarra: true,
      pregunta: 'Estira el segmento hasta que los dos rectángulos tengan la misma cantidad de cuadritos.',
      etiquetaBoton: 'Iguala los rectángulos',
      metodo: 'Cada rectángulo multiplica los dos trozos de una misma recta, medidos desde P. Cuenta los cuadritos del rectángulo que ya está completo.',
      explicacion:
        'Cuerdas que se cortan: AP × PB = CP × PD (6 × 4 = 3 × 8). Secantes desde P: PA × PB = PC × PD (4 × 15 = 6 × 10), donde PB = PA + AB es la secante completa.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Ángulo entre cuerdas',
      sinPizarra: true,
      pregunta:
        'Resolvamos uno juntos. Dos cuerdas se cortan dentro de una circunferencia. El ángulo que forman abarca un arco de 100° y su ángulo opuesto abarca un arco de 60°. ¿Cuánto mide el ángulo?',
      subpasos: [
        {
          instruccion: '¿Dónde está el vértice del ángulo?',
          opciones: [
            { texto: 'En el centro', pista: 'Las cuerdas se cortan en un punto cualquiera de adentro, no necesariamente en el centro. Si fuera el centro, el ángulo sería igual al arco.' },
            { texto: 'Dentro, donde se cruzan las cuerdas', correcta: true },
            { texto: 'Fuera de la circunferencia', pista: 'Afuera se cruzan las secantes. Aquí son cuerdas que se cortan dentro.' },
          ],
          resumenOk: 'Vértice dentro → ángulo = (arco₁ + arco₂) ÷ 2',
        },
        {
          instruccion: '¿Qué se hace con los dos arcos?',
          opciones: [
            { texto: 'Se restan: 100 − 60 = 40', pista: 'Restar es para el vértice afuera (dos secantes). Dentro se suman.' },
            { texto: 'Se multiplican: 100 × 60', pista: 'Los arcos se suman. Multiplicar daría un número enorme: un ángulo no puede pasar de 360°.' },
            { texto: 'Se suman: 100 + 60 = 160', correcta: true },
          ],
          resumenOk: 'arco₁ + arco₂ = 100° + 60° = 160°',
        },
        {
          instruccion: '¿Y después?',
          opciones: [
            { texto: '160 ÷ 2 = 80', correcta: true },
            { texto: 'Queda en 160', pista: 'Esa es la suma de los arcos. El ángulo es la mitad de esa suma.' },
            { texto: '160 × 2 = 320', pista: 'Se divide por 2, no se multiplica. Un ángulo de 320° no cabe entre dos cuerdas.' },
          ],
          resumenOk: 'Ángulo = 160° ÷ 2 = 80°',
        },
        {
          instruccion: 'Comprueba: (a + b) ÷ 2 es el promedio de los dos arcos, así que el ángulo debe quedar entre 60° y 100°. ¿80° cumple?',
          opciones: [
            { texto: 'No: debería ser mayor que 100°', pista: 'El ángulo es el promedio de los dos arcos: siempre queda entre el menor y el mayor.' },
            { texto: 'Sí: 60 < 80 < 100', correcta: true },
          ],
          resumenOk: 'Comprobado: 80° queda entre 60° y 100°',
        },
      ],
      metodo: 'Dos cuerdas que se cortan dentro: ángulo = (arco₁ + arco₂) ÷ 2. Se suman los arcos que abarcan el ángulo y su opuesto, y se divide por 2.',
      explicacion: '(100° + 60°) ÷ 2 = 80°. Ahora hazlo tú con otros arcos.',
    },
    {
      tipo: 'numero',
      insignia: 'Tu turno · Ángulo entre cuerdas',
      visual: 'circunferencia-cuerdas',
      pregunta:
        'Dos cuerdas se cortan dentro de una circunferencia. El ángulo que forman abarca un arco de 130° y su opuesto abarca un arco de 70°. ¿Cuántos grados mide el ángulo?',
      respuesta: 100,
      pistas: [
        { valor: 30, texto: 'Restaste los arcos. Eso es para el vértice afuera (secantes). Dentro se suman.' },
        { valor: 200, texto: 'Esa es la suma de los arcos. El ángulo es la mitad de esa suma.' },
        { valor: 60, texto: 'Esa es la resta 130 − 70. Con el vértice dentro, los arcos se suman y después se divide por 2.' },
        { valor: 65, texto: 'Usaste solo un arco (130 ÷ 2), como si fuera un ángulo inscrito. Aquí entran los dos arcos.' },
      ],
      metodo: 'El vértice está dentro: ángulo = (arco₁ + arco₂) ÷ 2.',
      explicacion: '(130° + 70°) ÷ 2 = 200° ÷ 2 = 100°.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Secantes',
      sinPizarra: true,
      pregunta:
        'Resolvamos uno juntos. Desde un punto P fuera de la circunferencia salen dos secantes. La primera corta en A y B, con PA = 4 y AB = 11. La segunda corta en C y D, con PC = 6. ¿Cuánto mide PD?',
      subpasos: [
        {
          instruccion: '¿Cuánto mide PB, la secante completa desde P?',
          opciones: [
            { texto: '11', pista: 'Ese es solo el largo de la cuerda AB. PB parte en P: tramo de afuera más la cuerda.' },
            { texto: '15', correcta: true },
            { texto: '44', pista: 'Eso es 4 × 11. PB es un largo: se suma PA + AB.' },
          ],
          resumenOk: 'PB = PA + AB = 4 + 11 = 15',
        },
        {
          instruccion: '¿Qué igualdad se usa?',
          opciones: [
            { texto: 'PA × AB = PC × PD', pista: 'El tramo de afuera se multiplica por la secante completa (PB), no por la cuerda AB.' },
            { texto: 'PA + PB = PC + PD', pista: 'Son productos, no sumas: el tramo de afuera por la secante completa.' },
            { texto: 'PA × PB = PC × PD', correcta: true },
          ],
          resumenOk: '4 × 15 = 6 × PD → 60 = 6 × PD',
        },
        {
          instruccion: '60 = 6 × PD. ¿Cuánto mide PD?',
          opciones: [
            { texto: '54', pista: 'PD está multiplicado por 6: se divide 60 ÷ 6, no se resta.' },
            { texto: '10', correcta: true },
            { texto: '360', pista: 'Multiplicaste 60 × 6. Para despejar PD se divide.' },
          ],
          resumenOk: 'PD = 60 ÷ 6 = 10',
        },
        {
          instruccion: 'Comprueba: D es el segundo corte, así que PD tiene que ser más largo que PC = 6. ¿Se cumple?',
          opciones: [
            { texto: 'Sí: 10 > 6', correcta: true },
            { texto: 'No: PD debería ser menor que 6', pista: 'D está más lejos de P que C: es el segundo punto donde la secante corta la circunferencia.' },
          ],
          resumenOk: 'Comprobado: PD = 10 > PC = 6 (y CD = 10 − 6 = 4)',
        },
      ],
      metodo: 'Secantes desde un punto exterior: PA × PB = PC × PD. Primero arma la secante completa: PB = PA + AB.',
      explicacion: 'PB = 15 y 4 × 15 = 6 × PD, así que PD = 10. Ahora hazlo tú con otros números.',
    },
    {
      tipo: 'numero',
      insignia: 'Tu turno · Secantes',
      visual: 'circunferencia-secantes',
      pregunta:
        'Desde un punto P exterior salen dos secantes. La primera corta la circunferencia en A y B, con PA = 2 y AB = 10. La segunda la corta en C y D, con PC = 4. ¿Cuánto mide PD?',
      respuesta: 6,
      pistas: [
        { valor: 5, texto: 'Usaste la cuerda AB = 10 en vez de la secante completa. PB = PA + AB = 12.' },
        { valor: 12, texto: 'Ese es PB, la secante completa de la primera recta. Falta usarlo: 2 × 12 = 4 × PD.' },
        { valor: 24, texto: 'Ese es el producto 2 × 12. Falta dividirlo por PC = 4.' },
        { valor: 2, texto: 'Ese sería CD, el trozo de adentro. Te piden PD, desde P hasta D.' },
      ],
      metodo: 'Primero PB = PA + AB. Después PA × PB = PC × PD y despeja PD dividiendo.',
      explicacion: 'PB = 2 + 10 = 12. 2 × 12 = 4 × PD → 24 = 4 × PD → PD = 6.',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'circunferencia-desafio',
      pregunta:
        'Desde un punto P exterior se trazan dos secantes que cortan la circunferencia en cuatro puntos. Así quedan cuatro arcos: el más cercano a P mide 60°, los dos de los lados miden 100° y 80°, y falta el arco más lejano. ¿Cuántos grados mide el ángulo en P?',
      respuesta: 30,
      pistas: [
        { valor: 120, texto: 'Ese es el arco que faltaba (360 − 100 − 80 − 60). Ahora úsalo en la fórmula del ángulo exterior.' },
        { valor: 60, texto: 'Esa es la resta 120 − 60. Falta dividir por 2.' },
        { valor: 90, texto: 'Sumaste los arcos: (120 + 60) ÷ 2. Con el vértice afuera, se restan.' },
        { valor: 20, texto: 'Restaste los arcos equivocados. Las secantes abarcan el arco lejano (el que faltaba) y el cercano (60°).' },
      ],
      metodo: 'Los cuatro arcos suman 360°: con eso sale el arco lejano. Después, como P está afuera: (arco mayor − arco menor) ÷ 2.',
      metodoExtra: 'Arco lejano = 360 − 100 − 80 − 60. Las secantes abarcan ese arco y el de 60°.',
      explicacion: 'Arco lejano = 360° − 100° − 80° − 60° = 120°. Ángulo en P = (120° − 60°) ÷ 2 = 30°.',
    },
  ],
  grafico: 'circunferencia-reglas',
  cierre:
    'Mira dónde está el vértice: centro = arco, borde = arco ÷ 2, dentro = (a + b) ÷ 2, fuera = (mayor − menor) ÷ 2. Con trozos de cuerdas o secantes, los productos desde P son iguales.',
};

const RECTAS: ActividadCompletarPaso = {
  id: 'l48-rectas',
  tipo: 'completar-paso',
  titulo: 'Rectas en el plano',
  intro: {
    tipo: 'rectas-escalera',
    texto: 'Arrastra B por la cuadrícula. Entre A y B se dibuja una escalera: 1 paso a la derecha y m hacia arriba. ¿Qué pasa con m cuando la recta baja, queda plana o vertical?',
    conclusion:
      'La pendiente m es lo que sube dividido por lo que avanza. Positiva: la recta sube; negativa: baja; m = 0: es horizontal. En una vertical no se avanza nada (Δx = 0) y no se puede dividir por 0: no tiene pendiente.',
  },
  contexto: 'Una recta queda definida por su pendiente (cuánto sube por cada paso a la derecha) y un punto por donde pasa.',
  pizarra: ['m = (y₂ − y₁) ÷ (x₂ − x₁)', 'y = mx + b · b = corte con el eje y', 'Paralelas: misma m · Perpendiculares: m₁ × m₂ = −1'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'rectas-escuadra',
      insignia: 'Paso 1 · Pendiente y distancia',
      sinPizarra: true,
      pregunta: 'Estira la escuadra desde A: primero hacia la derecha hasta quedar bajo B, después hacia arriba hasta B.',
      etiquetaBoton: 'Arma la escuadra',
      metodo: 'El lado horizontal de la escuadra es lo que avanza (Δx) y el vertical, lo que sube (Δy). La pendiente compara los dos; la diagonal es la hipotenusa.',
      explicacion:
        'Pendiente: m = Δy ÷ Δx = 6 ÷ 3 = 2. Distancia: la diagonal es la hipotenusa del triángulo, d = √(4² + 3²) = √25 = 5 (Pitágoras).',
    },
    {
      tipo: 'escena',
      escena: 'rectas-sintonizar',
      insignia: 'Paso 2 · Paralelas y perpendiculares',
      sinPizarra: true,
      pregunta: 'La recta azul es y = 2x + 1. Ajusta la m y la b de la recta ámbar hasta cumplir lo que pide cada ronda.',
      etiquetaBoton: 'Sintoniza la recta',
      metodo: 'Compara primero las pendientes. Iguales: paralelas o la misma recta (mira la b). Para la perpendicular, el producto de las pendientes debe dar −1.',
      explicacion:
        'Paralelas: misma pendiente y distinta b. Coincidentes: misma pendiente y misma b (es la misma recta). Perpendicular a m = 2: se invierte y se cambia el signo, m = −1/2, porque 2 × (−1/2) = −1.',
    },
    {
      tipo: 'escena',
      escena: 'rectas-barrido',
      insignia: 'Paso 3 · Dónde se cruzan',
      sinPizarra: true,
      pregunta: 'Mueve la barra por el plano. Cada punto marca la y de una recta en ese x: busca dónde quedan juntos.',
      etiquetaBoton: 'Barre el plano',
      metodo: 'En el punto de cruce las dos rectas tienen la misma x y la misma y. Por eso sus ecuaciones se pueden igualar.',
      explicacion: 'Se igualan las y: 2x − 1 = −x + 5 → 3x = 6 → x = 2. Reemplazando, y = 3 en las dos: se cruzan en (2, 3).',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Ecuación de la recta',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Una recta pasa por (1, 2) y (3, 8). ¿Cuál es su ecuación y = mx + b?',
      subpasos: [
        {
          instruccion: '¿Cuánto vale la pendiente?',
          opciones: [
            { texto: '(3 − 1) ÷ (8 − 2) = 1/3', pista: 'Quedó al revés: arriba va lo que sube (las y) y abajo lo que avanza (las x).' },
            { texto: '(8 − 2) ÷ (3 − 1) = 3', correcta: true },
            { texto: '8 ÷ 3', pista: 'Se usan las diferencias entre los dos puntos, no las coordenadas de uno solo.' },
          ],
          resumenOk: 'm = 6 ÷ 2 = 3, así que y = 3x + b',
        },
        {
          instruccion: 'Reemplaza el punto (1, 2) en y = 3x + b. ¿Qué queda?',
          opciones: [
            { texto: '1 = 3 · 2 + b', pista: 'Cambiaste x por y. En (1, 2) la x es 1 y la y es 2.' },
            { texto: '2 = 3 · 1 + b', correcta: true },
            { texto: '2 = 3 + 1 + b', pista: 'El 3 multiplica a la x: es 3 · 1, no 3 + 1.' },
          ],
          resumenOk: '2 = 3 · 1 + b → 2 = 3 + b',
        },
        {
          instruccion: '2 = 3 + b. ¿Cuánto vale b?',
          opciones: [
            { texto: '5', pista: 'Sumaste. El 3 está sumando a la b: pasa al otro lado restando, 2 − 3.' },
            { texto: '1', pista: 'Cuidado con el orden: es 2 − 3, no 3 − 2.' },
            { texto: '−1', correcta: true },
          ],
          resumenOk: 'b = 2 − 3 = −1, así que y = 3x − 1',
        },
        {
          instruccion: 'Comprueba con el otro punto, (3, 8). ¿Cuánto da 3 · 3 − 1?',
          opciones: [
            { texto: '8: la recta pasa por (3, 8)', correcta: true },
            { texto: '10: hay un error', pista: '3 · 3 = 9 y 9 − 1 = 8. Da justo la y del punto.' },
          ],
          resumenOk: 'Comprobado: 3 · 3 − 1 = 8',
        },
      ],
      metodo: 'Primero la pendiente con los dos puntos. Después reemplaza uno de los puntos en y = mx + b y despeja b.',
      explicacion: 'm = 3 y b = −1: la recta es y = 3x − 1. Ahora hazlo tú con otros puntos.',
    },
    {
      tipo: 'numero',
      insignia: 'Tu turno · Ecuación de la recta',
      visual: 'rectas-dos-puntos',
      pregunta: 'Una recta pasa por (2, 1) y (4, 7). Si su ecuación es y = mx + b, ¿cuánto vale b?',
      respuesta: -5,
      pistas: [
        { valor: 7, texto: 'Al despejar, el 6 pasa restando: b = 1 − 6.' },
        { valor: 5, texto: 'Revisa el signo: b = 1 − 6 queda negativo.' },
        { valor: 3, texto: 'Esa es la pendiente. Falta reemplazar un punto en y = 3x + b y despejar b.' },
        { valor: -1, texto: 'Cambiaste x por y. En (2, 1) la x es 2: 1 = 3 · 2 + b.' },
      ],
      metodo: 'Calcula m = (7 − 1) ÷ (4 − 2). Después reemplaza (2, 1) en y = mx + b y despeja b.',
      explicacion: 'm = 6 ÷ 2 = 3. Con (2, 1): 1 = 3 · 2 + b → 1 = 6 + b → b = −5. La recta es y = 3x − 5.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Punto de intersección',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. ¿En qué punto se cortan y = x + 2 e y = −2x + 11?',
      subpasos: [
        {
          instruccion: '¿Qué se hace primero?',
          opciones: [
            { texto: 'Poner x = 0 en las dos', pista: 'Eso da dónde cada recta corta el eje y, y son puntos distintos. En el cruce, las dos tienen la misma y.' },
            { texto: 'Igualar: x + 2 = −2x + 11', correcta: true },
            { texto: 'Sumar: x + 2 + (−2x + 11) = 0', pista: 'En el cruce las dos y son iguales: se igualan, no se suman.' },
          ],
          resumenOk: 'x + 2 = −2x + 11',
        },
        {
          instruccion: '¿Cuánto vale x?',
          opciones: [
            { texto: 'x = 9', pista: 'Llegaste a 3x = 9: falta dividir por 3.' },
            { texto: 'x = 13', pista: 'El 2 está sumando a la izquierda: pasa restando, 11 − 2 = 9.' },
            { texto: 'x = 3', correcta: true },
          ],
          resumenOk: '3x = 11 − 2 = 9 → x = 3',
        },
        {
          instruccion: 'Con x = 3, ¿cuánto vale y en y = x + 2?',
          opciones: [
            { texto: '5', correcta: true },
            { texto: '3', pista: 'Ese es el valor de x. La y sale de reemplazarlo: 3 + 2.' },
            { texto: '6', pista: 'En y = x + 2 se suma: 3 + 2, no 3 · 2.' },
          ],
          resumenOk: 'y = 3 + 2 = 5 → el cruce es (3, 5)',
        },
        {
          instruccion: 'Comprueba en la otra recta: −2 · 3 + 11 = ?',
          opciones: [
            { texto: '17: no coincide', pista: '−2 · 3 = −6, no +6. Y −6 + 11 = 5.' },
            { texto: '5: el punto está en las dos', correcta: true },
          ],
          resumenOk: 'Comprobado: −6 + 11 = 5 en las dos rectas',
        },
      ],
      metodo: 'En el cruce las dos rectas tienen la misma y: iguala las ecuaciones, despeja x y reemplázala en cualquiera para obtener y.',
      explicacion: 'Se cortan en (3, 5). Ahora hazlo tú con otras rectas.',
    },
    {
      tipo: 'numero',
      insignia: 'Tu turno · Punto de intersección',
      visual: 'rectas-interseccion',
      pregunta: 'Las rectas y = 3x − 1 e y = x + 5 se cortan en un punto. ¿Cuánto vale la y de ese punto?',
      respuesta: 8,
      pistas: [
        { valor: 3, texto: 'Ese es el valor de x. Falta reemplazarlo en una de las rectas para obtener y.' },
        { valor: 6, texto: 'Llegaste a 2x = 6: es el doble de x. Divide por 2 y después calcula y.' },
        { valor: 7, texto: 'Revisa el despeje: el −1 pasa sumando, 2x = 5 + 1 = 6.' },
      ],
      metodo: 'Iguala 3x − 1 = x + 5, despeja x y reemplázala en cualquiera de las dos rectas.',
      explicacion: '3x − 1 = x + 5 → 2x = 6 → x = 3. Entonces y = 3 + 5 = 8: se cortan en (3, 8).',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'rectas-desafio',
      teclaMenos: true,
      pregunta: 'Una recta es perpendicular a y = 2x + 3 y pasa por el punto (4, 1). Si su ecuación es y = mx + b, ¿cuánto vale b?',
      respuesta: 3,
      pistas: [
        { valor: 9, texto: 'Usaste m = −2: solo cambiaste el signo. La perpendicular de 2 es −1/2 (se invierte y se cambia el signo).' },
        { valor: -1, texto: 'Usaste m = 1/2: invertiste, pero falta cambiar el signo. Es −1/2.' },
        { valor: -7, texto: 'Usaste m = 2, la misma pendiente: esa sería una paralela, no una perpendicular.' },
      ],
      metodo: 'Primero la pendiente perpendicular: invierte 2 y cámbiale el signo. Después reemplaza (4, 1) en y = mx + b y despeja b.',
      metodoExtra: 'm = −1/2. Reemplazando: 1 = −1/2 · 4 + b → 1 = −2 + b.',
      explicacion: 'Perpendicular a m = 2: m = −1/2. Con (4, 1): 1 = −1/2 · 4 + b → 1 = −2 + b → b = 3. La recta es y = −(1/2)x + 3.',
    },
  ],
  grafico: 'rectas-reglas',
  cierre:
    'La pendiente es lo que sube ÷ lo que avanza. Con m y un punto sale y = mx + b. Paralelas: misma m; perpendiculares: m₁ × m₂ = −1; y el cruce se encuentra igualando las y.',
};

const CONCLUSION_GEOMETRIA: ActividadCompletarPaso = {
  id: 'l28-conclusion-geometria',
  tipo: 'completar-paso',
  titulo: 'Conclusión: Geometría',
  intro: {
    tipo: 'conclusion-geo-terreno',
    texto: 'Eres el arquitecto de una plaza de barrio. Primero, el terreno: arrastra su esquina hasta cumplir lo que pide el municipio.',
    conclusion:
      'El perímetro mide el borde (la cerca) y el área mide la superficie (el suelo). Un terreno de 50 m × 20 m también tiene 140 m de perímetro, pero solo 1000 m²: el mismo borde puede encerrar distinta área.',
  },
  contexto: 'Un proyecto, todas las herramientas del eje: cada paso construye una parte de la plaza.',
  pizarra: ['Perímetro (m) · Área (m²) · Volumen (m³)', 'Diagonal = hipotenusa: √(a² + b²)', 'Escala k → área × k²'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'conclusion-geo-camino',
      insignia: 'Paso 1 · El camino',
      sinPizarra: true,
      pregunta: 'Un camino cruza la plaza en diagonal, de esquina a esquina. Pide los metros de adoquines justos para pavimentarlo.',
      etiquetaBoton: 'Pavimenta el camino',
      metodo: 'El camino y dos lados del terreno forman un triángulo rectángulo: el camino es la hipotenusa.',
      explicacion: 'Camino = √(40² + 30²) = √(1600 + 900) = √2500 = 50 m. Ir por los bordes serían 70 m.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-geo-rampa',
      insignia: 'Paso 2 · La rampa',
      sinPizarra: true,
      pregunta: 'La plaza está 2 m más alta que la calle. Construye la rampa más corta cuyo ángulo no pase de 6°.',
      etiquetaBoton: 'Construye la rampa',
      metodo: 'Mientras más largo es el suelo de la rampa, más suave sube. La razón que compara la altura con el largo del suelo es la tangente.',
      explicacion: 'Con 20 m de largo: tan α = 2 ÷ 20 = 0,1 → α ≈ 5,7°. Con 18 m sube 6,3°: pasa la norma.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-geo-pedido',
      insignia: 'Paso 3 · El pedido de materiales',
      sinPizarra: true,
      pregunta: 'Encarga la cerca, el pasto y el agua de la fuente. Cada material se pide en su unidad.',
      etiquetaBoton: 'Envía el pedido',
      metodo: 'Pregúntate qué se mide: un borde (perímetro, en m), una superficie (área, en m²) o algo que se llena (volumen, en m³).',
      explicacion: 'Cerca = 2 · (40 + 30) = 140 m. Pasto = 40 · 30 = 1200 m². Agua = π · r² · h ≈ 3 · 2² · 1 = 12 m³ (con el radio, no el diámetro).',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · La maqueta',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. Para presentar la plaza (40 m × 30 m, 1200 m²) se hace una maqueta con razón 1/10. ¿Qué área tiene la maqueta?',
      subpasos: [
        {
          instruccion: '¿Cuánto miden los lados en la maqueta?',
          opciones: [
            { texto: '400 m y 300 m', pista: 'Razón 1/10 achica: cada lado se divide por 10, no se multiplica.' },
            { texto: '4 m y 3 m', correcta: true },
            { texto: '30 m y 20 m', pista: 'Restaste 10 a cada lado. Una escala divide: 40 ÷ 10 y 30 ÷ 10.' },
          ],
          resumenOk: 'Lados: 40 ÷ 10 = 4 m y 30 ÷ 10 = 3 m',
        },
        {
          instruccion: '¿Qué área tiene la maqueta?',
          opciones: [
            { texto: '12 m²', correcta: true },
            { texto: '120 m²', pista: 'Eso es 1200 ÷ 10: dividiste el área solo una vez. Calcula 4 · 3.' },
            { texto: '7 m²', pista: '4 + 3 es medio perímetro. El área multiplica: 4 · 3.' },
          ],
          resumenOk: 'Área = 4 · 3 = 12 m²',
        },
        {
          instruccion: 'El área real era 1200 m² y la maqueta tiene 12 m². ¿Cuántas veces más chica es?',
          opciones: [
            { texto: '10 veces, igual que los lados', pista: '1200 ÷ 12 = 100. Los lados se achican 10 veces, pero el área 100.' },
            { texto: '100 veces: 10²', correcta: true },
          ],
          resumenOk: '1200 ÷ 12 = 100 = 10²: el área cambia con k²',
        },
      ],
      metodo: 'Con razón k, los lados se multiplican por k y el área por k². Con k = 1/10, el área se divide por 100.',
      explicacion: 'Lados 4 m y 3 m, área 12 m² = 1200 ÷ 10². Ahora hazlo tú con el quiosco.',
    },
    {
      tipo: 'numero',
      insignia: 'Tu turno · La maqueta',
      visual: 'conclusion-geo-maqueta',
      pregunta: 'El quiosco de la plaza tiene un piso de 48 m². En una maqueta con razón 1/4, ¿cuántos m² mide ese piso?',
      respuesta: 3,
      pistas: [
        { valor: 12, texto: 'Dividiste el área por 4, como los lados. El área se divide por 4² = 16.' },
        { valor: 48, texto: 'Ese es el piso real. La maqueta es más chica.' },
        { valor: 6, texto: 'Dividiste por 8. Con razón 1/4 el área se divide por 4 · 4 = 16.' },
        { valor: 768, texto: 'Multiplicaste por 16. La maqueta achica: se divide por 16.' },
      ],
      metodo: 'Razón 1/4: los lados se dividen por 4 y el área por 4².',
      explicacion: '48 ÷ 4² = 48 ÷ 16 = 3 m². (Por ejemplo, 8 m × 6 m pasa a 2 m × 1,5 m.)',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'conclusion-geo-jardin',
      pregunta: 'Un jardín rectangular de la plaza mide 24 m de largo y un sendero lo cruza en diagonal, de esquina a esquina, con 26 m. ¿Cuál es el área del jardín, en m²?',
      respuesta: 240,
      pistas: [
        { valor: 624, texto: 'Multiplicaste 24 · 26, pero 26 m es la diagonal, no un lado. Primero calcula el ancho con Pitágoras.' },
        { valor: 10, texto: 'Ese es el ancho del jardín. Falta el área: largo · ancho.' },
        { valor: 120, texto: 'Dividiste por 2, como en un triángulo. El jardín es un rectángulo: largo · ancho.' },
        { valor: 312, texto: 'Eso es 24 · 26 ÷ 2. La diagonal no es un lado: calcula el ancho con Pitágoras.' },
      ],
      metodo: 'La diagonal es la hipotenusa de un triángulo con el largo y el ancho. Saca el ancho y después multiplica.',
      metodoExtra: 'Ancho = √(26² − 24²) = √(676 − 576).',
      explicacion: 'Ancho = √(676 − 576) = √100 = 10 m. Área = 24 · 10 = 240 m².',
    },
  ],
  grafico: 'conclusion-geo-plaza',
  cierre:
    'Construiste una plaza con todo el eje: perímetro y área para el terreno, Pitágoras para el camino, tangente para la rampa, m / m² / m³ para los materiales y k² para la maqueta.',
};

const CONCLUSION_ALGEBRA: ActividadCompletarPaso = {
  id: 'l18-conclusion-algebra',
  tipo: 'completar-paso',
  titulo: 'Conclusión: Álgebra y funciones',
  intro: {
    tipo: 'conclusion-alg-fila',
    texto: 'Vas a abrir un carro de sopaipillas. Primero, la cuenta: arrastra la fila de clientes hasta el punto donde no ganas ni pierdes.',
    conclusion:
      'Cada sopaipilla deja 500 − 200 = $300, y hay que pagar $12.000 fijos. El equilibrio es la ecuación 300n = 12.000 → n = 40: antes de 40 ventas pierdes y después ganas.',
  },
  contexto: 'Un negocio, todas las herramientas del eje: cada paso resuelve una decisión del carro.',
  pizarra: ['Ganancia = ingresos − costos', '−(a + b) = −a − b', 'Dividir por negativo: el signo se da vuelta'],
  pasos: [
    {
      tipo: 'escena',
      escena: 'conclusion-alg-servilletas',
      insignia: 'Paso 1 · La fórmula de la ganancia',
      sinPizarra: true,
      pregunta: 'Tres socios simplificaron la ganancia en una servilleta. Prueba cada una con n = 40 y copia en la pizarra la que está bien.',
      etiquetaBoton: 'Copia la fórmula correcta',
      metodo: 'El «−» antes del paréntesis cambia el signo de todo lo que hay adentro. Y para comprobar, reemplaza n = 40: en el equilibrio la ganancia es $0.',
      explicacion: '500n − (200n + 12.000) = 500n − 200n − 12.000 = 300n − 12.000. Con n = 40: 12.000 − 12.000 = 0.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-alg-boletas',
      insignia: 'Paso 2 · Los insumos',
      sinPizarra: true,
      pregunta: 'Dos boletas del proveedor mezclan harina y aceite. Encuentra el precio del litro de aceite con el que las dos boletas dan el mismo precio para la harina.',
      etiquetaBoton: 'Cuadra las boletas',
      metodo: 'Con cada precio del aceite, despeja la harina en las dos boletas. Un kilo de harina tiene un solo precio: las dos cuentas deben coincidir.',
      explicacion: 'Con el aceite a $2.500: lunes (9.900 − 7.500) ÷ 2 = 1.200 y jueves (14.900 − 12.500) ÷ 2 = 1.200. Harina $1.200, aceite $2.500.',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-alg-gas',
      insignia: 'Paso 3 · El turno',
      sinPizarra: true,
      pregunta: 'El balón tiene 18 kg de gas, el carro gasta 2 kg por hora y siempre debe quedar una reserva de 4 kg. ¿Cuál es el turno más largo?',
      etiquetaBoton: 'Fija el turno',
      metodo: 'Lo que queda es 18 − 2h y debe ser al menos 4: 18 − 2h ≥ 4. Ojo al despejar: dividir por un negativo da vuelta la desigualdad.',
      explicacion: '18 − 2h ≥ 4 → −2h ≥ −14 → h ≤ 7. El turno puede durar hasta 7 horas (quedan justo 4 kg).',
    },
    {
      tipo: 'escena',
      escena: 'conclusion-alg-precio',
      insignia: 'Paso 4 · El mejor precio',
      sinPizarra: true,
      pregunta: 'Si subes el precio, vendes menos. Prueba precios y busca el que deja la mayor ganancia.',
      etiquetaBoton: 'Elige el mejor precio',
      metodo: 'Ganancia = (precio − 200) · ventas − 12.000. Mira la forma de los puntos: la mayor ganancia está donde la curva deja de subir.',
      explicacion: 'Con $900 se venden 70: (900 − 200) · 70 − 12.000 = $37.000. Los puntos forman una parábola que abre hacia abajo, y $900 es su vértice.',
    },
    {
      tipo: 'paso-a-paso',
      insignia: 'Ejemplo guiado · Seguidores',
      sinPizarra: true,
      pregunta: 'Resolvamos uno juntos. El carro abre su cuenta en redes con 50 seguidores y cada semana se duplican. ¿Cuántos tendrá en la semana 3?',
      subpasos: [
        {
          instruccion: '¿Qué función describe los seguidores después de t semanas?',
          opciones: [
            { texto: 'S(t) = 50 + 2t', pista: 'Eso suma 2 por semana. Duplicar es multiplicar por 2 cada semana.' },
            { texto: 'S(t) = 50 · 2ᵗ', correcta: true },
            { texto: 'S(t) = 2 · 50ᵗ', pista: 'La base es lo que se repite cada semana (× 2) y va elevada a t. El 50 es el valor inicial: va adelante.' },
          ],
          resumenOk: 'S(t) = 50 · 2ᵗ: parte en 50 y se multiplica por 2 cada semana',
        },
        {
          instruccion: '¿Cuánto vale 2³?',
          opciones: [
            { texto: '6', pista: '2³ no es 2 · 3: es 2 · 2 · 2.' },
            { texto: '9', pista: 'Eso es 3². Aquí la base es 2: 2 · 2 · 2.' },
            { texto: '8', correcta: true },
          ],
          resumenOk: '2³ = 2 · 2 · 2 = 8',
        },
        {
          instruccion: '¿Cuántos seguidores tendrá en la semana 3?',
          opciones: [
            { texto: '400', correcta: true },
            { texto: '300', pista: 'Eso es 50 · 6, con 2 · 3. Con 2³ = 8: 50 · 8.' },
            { texto: '56', pista: 'Eso es 50 + 6: sumaste. Los seguidores se multiplican: 50 · 8.' },
          ],
          resumenOk: 'S(3) = 50 · 8 = 400 (50 → 100 → 200 → 400)',
        },
      ],
      metodo: 'Crecer «× b cada período» es una exponencial: valor inicial · bᵗ. Primero la potencia, después la multiplicación.',
      explicacion: 'S(3) = 50 · 2³ = 50 · 8 = 400. Ahora hazlo tú con otro carro.',
    },
    {
      tipo: 'numero',
      insignia: 'Tu turno · Seguidores',
      visual: 'conclusion-alg-seguidores',
      pregunta: 'Otro carro parte con 30 seguidores y cada mes se triplican. ¿Cuántos tendrá en el mes 4?',
      respuesta: 2430,
      pistas: [
        { valor: 360, texto: 'Multiplicaste 30 · 12, con 3 · 4. Triplicar 4 veces es 3⁴ = 3 · 3 · 3 · 3.' },
        { valor: 42, texto: 'Sumaste 30 + 12. Los seguidores se multiplican por 3 cada mes.' },
        { valor: 810, texto: 'Ese es el mes 3 (30 · 27). Falta un mes más: × 3.' },
        { valor: 7290, texto: 'Ese es el mes 5. En el mes 4 el exponente es 4: 30 · 3⁴.' },
      ],
      metodo: 'S(t) = 30 · 3ᵗ. Calcula 3⁴ y multiplícalo por 30.',
      explicacion: '30 · 3⁴ = 30 · 81 = 2.430 seguidores (30 → 90 → 270 → 810 → 2.430).',
    },
    {
      tipo: 'numero',
      insignia: 'Desafío · estilo PAES',
      visual: 'conclusion-alg-meta',
      pregunta: 'Un carro gasta $200 en cada sopaipilla, la vende a $500 y paga $15.000 diarios de permiso. ¿Cuántas sopaipillas debe vender, como mínimo, para ganar más de $30.000 en un día?',
      respuesta: 151,
      pistas: [
        { valor: 150, texto: 'Con 150 gana justo $30.000, y la meta es ganar MÁS de $30.000.' },
        { valor: 50, texto: 'Con 50 solo cubre el permiso (15.000 ÷ 300). Falta sumar la meta.' },
        { valor: 100, texto: 'Dividiste 30.000 ÷ 300 sin contar el permiso de $15.000.' },
        { valor: 90, texto: 'Usaste $500 por sopaipilla, pero cada una deja 500 − 200 = $300.' },
      ],
      metodo: 'Ganancia = (500 − 200) · n − 15.000. Plantea que sea mayor que 30.000 y despeja n.',
      metodoExtra: '300n − 15.000 > 30.000 → 300n > 45.000 → n > 150.',
      explicacion: '300n > 45.000 → n > 150. Como n es entero y debe ser mayor que 150, el mínimo es 151 (gana $30.300).',
    },
  ],
  grafico: 'conclusion-alg-carro',
  cierre:
    'Abriste un carro con todo el eje: una ecuación para el equilibrio, signos bien distribuidos para la ganancia, un sistema para los precios, una inecuación para el turno y el vértice de una parábola para el mejor precio.',
};

export const ACTIVIDADES: Record<number, ActividadCompletarPaso> = {
  1: BUSES_MCM,
  2: ENTEROS,
  3: RACIONALES,
  4: IRRACIONALES,
  5: REALES,
  6: LOGARITMOS,
  7: FINANCIERA,
  8: CONCLUSION_NUMEROS,
  9: EXPRESIONES_ALGEBRAICAS,
  10: ECUACIONES_LINEALES,
  11: SISTEMAS,
  12: ECUACIONES_CUADRATICAS,
  13: INECUACIONES,
  14: FUNCION_LINEAL,
  40: PROPORCIONALIDAD,
  15: VERTICE,
  16: FUNCION_EXPONENCIAL,
  17: FUNCION_POTENCIA,
  54: FUNCION_LOGARITMICA,
  53: FUNCION_TRIGONOMETRICA,
  18: CONCLUSION_ALGEBRA,
  20: ANGULOS,
  21: TRIANGULOS,
  22: PITAGORAS,
  24: SEMEJANZA,
  25: AREAS,
  26: HOMOTECIA,
  41: VOLUMEN,
  27: TRIGONOMETRIA,
  45: ISOMETRIAS,
  47: CIRCUNFERENCIA,
  48: RECTAS,
  28: CONCLUSION_GEOMETRIA,
  37: PORCENTAJES,
  38: POTENCIAS,
  39: NOTACION_CIENTIFICA,
  30: PROBABILIDAD_SIMPLE,
  55: REGLAS_PROBABILIDAD,
  31: PROBABILIDAD_CONDICIONAL,
  32: PERMUTACION_COMBINATORIA,
  34: MEDIDAS_DISPERSION,
  35: DISTRIBUCION_BINOMIAL,
  46: DISTRIBUCION_NORMAL,
  36: CONCLUSION_PROBABILIDAD,
  33: ESTADISTICA_DESCRIPTIVA,
  56: TABLAS_GRAFICOS,
  42: MEDIDAS_POSICION,
  29: CONCEPTOS_PROBABILIDAD,
  49: OPERATORIA,
  50: RAICES_ENESIMAS,
  51: PORCENTAJES_SUCESIVOS,
};
