import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { ArbolUrna, Urna } from '@/components/actividad/escena-reglas-probabilidad';
import { Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L31 · Probabilidad condicional con «la encuesta del curso» (30 estudiantes, playa o campo).
 * Una pregunta por momento; la tarea va primero y el resumen al acertar.
 * - Intro: de todo el curso 18/30 prefieren playa; de las mujeres 12/16. La condición achica el total.
 * - Paso 1: dado tapado, «salió par»: se tachan las caras imposibles y P(mayor que 3 | par) = 2/3.
 * - Paso 2: tabla 2 × 2; se toca la fila de la condición, la casilla favorable y la fracción 12/16.
 * - Paso 3: ¿quién es la condición? P(mujer | playa) = 12/18 y P(campo | hombre) = 8/14.
 * - Paso 4: la 2.ª rama del árbol sin reposición de L55 es P(B | A); se despeja con la fórmula.
 * - Paso 5: independencia: P(6 | cara) = P(6), pero P(playa | mujer) ≠ P(playa).
 */

const colors = Colors.dark;
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_VERDE = '#4ade80';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;

// ─── La encuesta: 30 estudiantes ─────────────────────────────────────────────────────────

type Fila = 'M' | 'H';
type Col = 'P' | 'C';
type Cabecera = Fila | Col;
type Celda = `${Fila}${Col}` | `${Fila}T` | `T${Col}` | 'TT';

const FILAS: { k: Fila; nombre: string; P: number; C: number }[] = [
  { k: 'M', nombre: 'Mujeres', P: 12, C: 4 },
  { k: 'H', nombre: 'Hombres', P: 6, C: 8 },
];
const COLS: { k: Col; nombre: string; color: string }[] = [
  { k: 'P', nombre: 'Playa', color: C_ORO },
  { k: 'C', nombre: 'Campo', color: C_VERDE },
];
const totalFila = (f: Fila) => FILAS.find((x) => x.k === f)!.P + FILAS.find((x) => x.k === f)!.C;
const totalCol = (c: Col) => FILAS.reduce((s, f) => s + f[c], 0);
const NOMBRE: Record<Cabecera, string> = { M: 'Mujeres', H: 'Hombres', P: 'Playa', C: 'Campo' };

/** ¿La celda queda dentro de la fila o columna de la condición? */
function dentro(celda: Celda, cond: Cabecera | null) {
  if (!cond) return true;
  return cond === 'M' || cond === 'H' ? celda[0] === cond : celda[1] === cond;
}
/** El total de la condición: el denominador. */
function esTotalCond(celda: Celda, cond: Cabecera | null) {
  if (!cond) return false;
  return cond === 'M' || cond === 'H' ? celda === `${cond}T` : celda === `T${cond}`;
}

export function TablaEncuesta({
  cond,
  favorable,
  onCabecera,
  onCelda,
}: {
  cond: Cabecera | null;
  favorable?: Celda | null;
  onCabecera?: (k: Cabecera) => void;
  onCelda?: (c: Celda) => void;
}) {
  const cabecera = (k: Cabecera, color?: string) => {
    const activa = cond === k;
    return (
      <Pressable
        key={k}
        onPress={onCabecera ? () => onCabecera(k) : undefined}
        disabled={!onCabecera}
        accessibilityRole={onCabecera ? 'button' : 'text'}
        accessibilityLabel={`Condición ${NOMBRE[k]}`}
        style={({ pressed }) => [
          styles.cab,
          k === 'M' || k === 'H' ? styles.cabFila : null,
          onCabecera && styles.cabToque,
          activa && styles.cabActiva,
          { transform: [{ scale: pressed ? 0.94 : 1 }] },
        ]}>
        <Text style={[styles.cabTxt, color ? { color } : null, activa && { color: '#ffffff' }]}>{NOMBRE[k]}</Text>
      </Pressable>
    );
  };

  const celda = (id: Celda, valor: number) => {
    const visible = dentro(id, cond);
    const fav = favorable === id;
    const total = esTotalCond(id, cond);
    const tocable = !!onCelda && visible;
    return (
      <Pressable
        key={id}
        onPress={tocable ? () => onCelda!(id) : undefined}
        disabled={!tocable}
        accessibilityRole={tocable ? 'button' : 'text'}
        accessibilityLabel={`Casilla ${valor}`}
        style={({ pressed }) => [
          styles.celda,
          id.includes('T') && styles.celdaTotal,
          !visible && { opacity: 0.22 },
          tocable && styles.celdaToque,
          total && styles.celdaDenominador,
          fav && styles.celdaFavorable,
          { transform: [{ scale: pressed ? 0.94 : 1 }] },
        ]}>
        <Text style={[styles.celdaTxt, fav && { color: '#0f172a' }]}>{valor}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.tabla}>
      <View style={styles.filaTabla}>
        <View style={[styles.cab, styles.cabFila]} />
        {COLS.map((c) => cabecera(c.k, c.color))}
        <View style={styles.cab}>
          <Text style={styles.cabTxt}>Total</Text>
        </View>
      </View>
      {FILAS.map((f) => (
        <View key={f.k} style={styles.filaTabla}>
          {cabecera(f.k)}
          {COLS.map((c) => celda(`${f.k}${c.k}`, f[c.k]))}
          {celda(`${f.k}T`, totalFila(f.k))}
        </View>
      ))}
      <View style={styles.filaTabla}>
        <View style={[styles.cab, styles.cabFila]}>
          <Text style={styles.cabTxt}>Total</Text>
        </View>
        {COLS.map((c) => celda(`T${c.k}`, totalCol(c.k)))}
        {celda('TT', 30)}
      </View>
    </View>
  );
}

// ─── Intro: el curso completo contra solo las mujeres ────────────────────────────────────

function Personas({ playa, campo, apagada }: { playa: number; campo: number; apagada: boolean }) {
  return (
    <View style={[styles.personas, apagada && { opacity: 0.18 }]}>
      {Array.from({ length: playa + campo }, (_, i) => (
        <Ionicons key={i} name="person" size={16} color={i < playa ? C_ORO : C_VERDE} />
      ))}
    </View>
  );
}

const VISTAS = [
  { nombre: 'Todo el curso', texto: 'Prefieren playa 18 de 30: 60%.' },
  { nombre: 'Solo mujeres', texto: 'Prefieren playa 12 de 16: 75%.' },
];

export function EscenaEncuestaIntro({ onMeta }: { onMeta: () => void }) {
  const [prediccion, setPrediccion] = useState<number | null>(null);
  const [vista, setVista] = useState<number | null>(null);
  const [vistas, setVistas] = useState<number[]>([]);
  const ambas = vistas.length === 2;

  const ver = (i: number) => {
    setVista(i);
    const nuevas = vistas.includes(i) ? vistas : [...vistas, i];
    setVistas(nuevas);
    if (nuevas.length === 2 && vistas.length < 2) onMeta();
  };

  return (
    <Tarjeta logrado={ambas}>
      <Text style={styles.pie}>Encuesta del curso para el paseo de fin de año.</Text>
      <View style={styles.leyenda}>
        <Ionicons name="person" size={14} color={C_ORO} />
        <Text style={styles.leyendaTxt}>Playa</Text>
        <Ionicons name="person" size={14} color={C_VERDE} />
        <Text style={styles.leyendaTxt}>Campo</Text>
      </View>
      {FILAS.map((f) => (
        <View key={f.k} style={styles.grupo}>
          <Text style={[styles.grupoTxt, vista === 1 && f.k === 'H' && { opacity: 0.3 }]}>
            {f.nombre} ({f.P + f.C})
          </Text>
          <Personas playa={f.P} campo={f.C} apagada={vista === 1 && f.k === 'H'} />
        </View>
      ))}

      {prediccion === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>¿Dónde es mayor la fracción que prefiere playa?</Text>
          <Segmentado opciones={['En todo el curso', 'Entre las mujeres']} elegida={null} onElegir={setPrediccion} color={C_VIOLET} vertical />
        </View>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Mira los dos grupos.</Text>
          <Segmentado opciones={VISTAS.map((v) => v.nombre)} elegida={vista} onElegir={ver} color={C_VIOLET} />
          {vista !== null && <Text style={styles.aviso}>{VISTAS[vista]?.texto}</Text>}
          {ambas && (
            <Resultado
              texto={`${prediccion === 1 ? 'Acertaste.' : 'Era al revés.'} Al saber que es mujer, el total baja de 30 a 16. Eso es una probabilidad condicional: P(playa | mujer) = 12/16.`}
            />
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: dado tapado, «salió par» ────────────────────────────────────────────────────

function Cara({ n, tachada, marcada, onPress }: { n: number; tachada: boolean; marcada: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={`Cara ${n}`}
      style={({ pressed }) => [
        styles.dado,
        marcada && { backgroundColor: C_ORO, borderColor: '#ffffff' },
        tachada && { opacity: 0.3 },
        { transform: [{ scale: pressed ? 0.92 : 1 }] },
      ]}>
      <Text style={styles.dadoTxt}>{n}</Text>
      {tachada && <Text style={styles.tache}>✕</Text>}
    </Pressable>
  );
}

const IMPARES = [1, 3, 5];

export function EscenaDadoPar({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [tachadas, setTachadas] = useState<number[]>(acertado ? IMPARES : []);
  const [fase, setFase] = useState<'tachar' | 'contar' | 'prob' | 'listo'>(acertado ? 'listo' : 'tachar');

  const tocar = (n: number) => {
    if (n % 2 === 0) return onError(`El ${n} es par: pudo haber salido. Tacha solo las caras que ya no pueden ser.`);
    if (tachadas.includes(n)) return;
    const nuevas = [...tachadas, n];
    setTachadas(nuevas);
    if (nuevas.length === IMPARES.length) setFase('contar');
  };

  const contar = (i: number) => {
    if (i === 0) return onError('Las caras tachadas ya no cuentan: sabes que salió par.');
    if (i === 2) return onError('Cuenta todas las que no tachaste.');
    setFase('prob');
  };

  const responder = (i: number) => {
    if (i === 0) return onError('Ya sabes que salió par: el total no es 6, son las 3 caras que quedan.');
    if (i === 2) return onError('3/6 es P(mayor que 3) sin la pista. Con la pista, cuenta solo entre 2, 4 y 6.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <View style={styles.letrero}>
        <Text style={styles.letreroTxt}>
          Dado tapado. Te dicen: <Text style={{ color: C_VIOLET }}>«salió par»</Text>
        </Text>
      </View>
      <View style={styles.dados}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Cara
            key={n}
            n={n}
            tachada={tachadas.includes(n)}
            marcada={fase === 'listo' && n > 3 && n % 2 === 0}
            onPress={fase === 'tachar' ? () => tocar(n) : undefined}
          />
        ))}
      </View>

      {fase === 'tachar' && <Text style={styles.consigna}>Tacha las caras que ya no pueden haber salido.</Text>}

      {fase === 'contar' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>¿Cuántas caras siguen siendo posibles?</Text>
          <Segmentado opciones={['6', '3', '2']} elegida={null} onElegir={contar} color={C_VIOLET} />
        </Animated.View>
      )}

      {fase === 'prob' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Se escribe P(mayor que 3 | par). La barra «|» se lee «dado que».</Text>
          <Text style={styles.consigna}>Entre esas 3 caras, ¿cuál es la probabilidad de que sea mayor que 3?</Text>
          <Segmentado opciones={['2/6', '2/3', '3/6']} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}

      {fase === 'listo' && (
        <Resultado texto="P(mayor que 3 | par) = 2/3: el 4 y el 6, de 3 caras posibles. Lo que va después de «|» es lo que ya sabes, y achica el total de 6 a 3." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: la tabla, condición → favorable → fracción ──────────────────────────────────

export function EscenaTablaCondicional({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<'condicion' | 'favorable' | 'fraccion' | 'listo'>(acertado ? 'listo' : 'condicion');
  const cond: Cabecera | null = fase === 'condicion' ? null : 'M';

  const elegirCondicion = (k: Cabecera) => {
    if (k === 'P') return onError('Playa es lo que te preguntan. Lo que ya sabes es que la persona elegida es mujer.');
    if (k !== 'M') return onError('Lo que ya sabes es que la persona elegida es mujer.');
    setFase('favorable');
  };

  const elegirCelda = (c: Celda) => {
    if (c === 'MC') return onError('Esas 4 mujeres prefieren campo.');
    if (c === 'MT') return onError('16 es el total de mujeres: va abajo en la fracción. Busca las que prefieren playa.');
    if (c !== 'MP') return;
    setFase('fraccion');
  };

  const responder = (i: number) => {
    if (i === 0) return onError('Dividiste por todo el curso. Ya sabes que es mujer: el total son 16.');
    if (i === 1) return onError('18 es el total de playa. Ya sabes que es mujer: divide por el total de mujeres.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <View style={styles.enunciado}>
        <Text style={styles.enunciadoTxt}>Se elige al azar una mujer del curso. ¿Cuál es la probabilidad de que prefiera playa?</Text>
      </View>
      <TablaEncuesta
        cond={cond}
        favorable={fase === 'fraccion' || fase === 'listo' ? 'MP' : null}
        onCabecera={fase === 'condicion' ? elegirCondicion : undefined}
        onCelda={fase === 'favorable' ? elegirCelda : undefined}
      />

      {fase === 'condicion' && <Text style={styles.consigna}>1.º Toca la fila o columna de lo que ya sabes.</Text>}
      {fase === 'favorable' && <Text style={styles.consigna}>2.º Dentro de esa fila, toca las que prefieren playa.</Text>}
      {fase === 'fraccion' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>12 prefieren playa, de 16 mujeres.</Text>
          <Text style={styles.consigna}>¿Cuánto es P(playa | mujer)?</Text>
          <Segmentado opciones={['12/30', '12/18', '12/16']} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}
      {fase === 'listo' && (
        <Resultado texto="P(playa | mujer) = 12/16 = 3/4 = 75%. Se divide por el total de la fila de la condición, no por todo el curso." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: ¿quién es la condición? ─────────────────────────────────────────────────────

const ITEMS_CONDICION: {
  texto: string;
  cond: Cabecera;
  fav: Celda;
  pistaCond: (k: Cabecera) => string;
  opciones: string[];
  correcta: number;
  pistas: Record<number, string>;
  ok: string;
}[] = [
  {
    texto: 'De los que prefieren playa, ¿qué fracción son mujeres?',
    cond: 'P',
    fav: 'MP',
    pistaCond: (k) =>
      k === 'M'
        ? '«Mujeres» es lo que te preguntan. Lo que ya sabes viene después de «de los que…»: prefieren playa.'
        : 'Lo que ya sabes viene después de «de los que…»: prefieren playa.',
    opciones: ['12/16', '12/18', '12/30'],
    correcta: 1,
    pistas: {
      0: '12/16 es P(playa | mujer): la condición al revés. Aquí el total son los 18 que prefieren playa.',
      2: 'Divide por los que prefieren playa, no por todo el curso.',
    },
    ok: 'P(mujer | playa) = 12/18 = 2/3.',
  },
  {
    texto: 'Se elige a alguien al azar y es hombre. ¿Cuál es la probabilidad de que prefiera campo?',
    cond: 'H',
    fav: 'HC',
    pistaCond: (k) => (k === 'C' ? 'Campo es lo que te preguntan. Lo que ya sabes es que es hombre.' : 'Lo que ya sabes es que la persona elegida es hombre.'),
    opciones: ['8/30', '8/12', '8/14'],
    correcta: 2,
    pistas: {
      0: 'Ya sabes que es hombre: no dividas por todo el curso.',
      1: '12 es el total de campo. Ya sabes que es hombre: el total son 14.',
    },
    ok: 'P(campo | hombre) = 8/14 = 4/7.',
  },
];

export function EscenaQuienCondicion({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? ITEMS_CONDICION.length : 0);
  const [condOk, setCondOk] = useState(false);
  const item = ITEMS_CONDICION[indice];
  const terminado = indice >= ITEMS_CONDICION.length;

  const elegirCondicion = (k: Cabecera) => {
    if (!item) return;
    if (k !== item.cond) return onError(item.pistaCond(k));
    setCondOk(true);
  };

  const responder = (i: number) => {
    if (!item) return;
    if (i !== item.correcta) return onError(item.pistas[i] ?? 'Divide por el total de la condición.');
    const sig = indice + 1;
    setIndice(sig);
    setCondOk(false);
    if (sig >= ITEMS_CONDICION.length) onCompletado();
  };

  return (
    <Tarjeta logrado={terminado}>
      {item ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>
            Enunciado {indice + 1} de {ITEMS_CONDICION.length}
          </Text>
          <View style={styles.enunciado}>
            <Text style={styles.enunciadoTxt}>{item.texto}</Text>
          </View>
          {indice > 0 && <Text style={styles.aviso}>{ITEMS_CONDICION[indice - 1]?.ok}</Text>}
        </Animated.View>
      ) : null}

      <TablaEncuesta
        cond={terminado ? null : condOk && item ? item.cond : null}
        favorable={condOk && item ? item.fav : null}
        onCabecera={!terminado && !condOk ? elegirCondicion : undefined}
      />

      {item && !condOk && <Text style={styles.consigna}>Toca la fila o columna de lo que ya sabes.</Text>}
      {item && condOk && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>¿Qué fracción es?</Text>
          <Segmentado opciones={item.opciones} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}
      {terminado && (
        <Resultado texto="P(playa | mujer) = 12/16, pero P(mujer | playa) = 12/18: los mismos 12 casos con distinto total. El orden importa: lo que va después de «|» decide el total." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: cada rama del 2.º nivel es una condicional ──────────────────────────────────

const ARBOL_VALORES = { R: '3/5', A: '2/5', RR: '2/4', RA: '2/4', AR: '3/4', AA: '1/4' } as const;

const PREGUNTAS_ARBOL: { texto: string; formula?: string; opciones: string[]; correcta: number; pistas: Record<number, string>; ok: string }[] = [
  {
    texto: 'La rama marcada del 2.º nivel vale 2/4. ¿Qué probabilidad es?',
    opciones: ['P(2.ª roja)', 'P(2.ª roja | 1.ª roja)', 'P(1.ª roja y 2.ª roja)'],
    correcta: 1,
    pistas: {
      0: 'Esa rama ya sabe que la 1.ª fue roja: por eso quedan 2 rojas de 4. Es una condicional.',
      2: '«Roja y roja» es el camino completo, con las dos ramas multiplicadas. Una sola rama del 2.º nivel es otra cosa.',
    },
    ok: 'Cada rama del 2.º nivel es una condicional: P(2.ª roja | 1.ª roja) = 2/4.',
  },
  {
    texto: 'El camino completo vale 3/10 y la 1.ª rama 3/5. Si no tuvieras el árbol, ¿cómo despejas P(2.ª roja | 1.ª roja)?',
    formula: '3/10 = 3/5 × ?',
    opciones: ['3/10 × 3/5 = 9/50', '3/10 − 3/5', '(3/10) ÷ (3/5) = 1/2'],
    correcta: 2,
    pistas: {
      0: 'El ? está multiplicando a 3/5. Para despejarlo se divide.',
      1: 'El ? está multiplicando, no sumando: se despeja dividiendo.',
    },
    ok: 'P(B | A) = P(A y B) ÷ P(A) = (3/10) ÷ (3/5) = 1/2 = 2/4: la misma rama del árbol.',
  },
];

export function EscenaArbolCondicional({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? PREGUNTAS_ARBOL.length : 0);
  const actual = PREGUNTAS_ARBOL[indice];

  const responder = (i: number) => {
    if (!actual) return;
    if (i !== actual.correcta) return onError(actual.pistas[i] ?? 'Mira el camino marcado.');
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= PREGUNTAS_ARBOL.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!actual}>
      <Urna rama="RR" conReposicion={false} />
      <ArbolUrna valores={ARBOL_VALORES} editables={[]} seleccion={null} onTocar={() => undefined} caminos={['RR']} />
      {actual ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          {indice > 0 && <Text style={styles.aviso}>{PREGUNTAS_ARBOL[indice - 1]?.ok}</Text>}
          {actual.formula && (
            <View style={styles.cuenta}>
              <Text style={styles.cuentaSub}>P(A y B) = P(A) × P(B | A)</Text>
              <Text style={styles.cuentaTxt}>{actual.formula}</Text>
            </View>
          )}
          <Text style={styles.consigna}>{actual.texto}</Text>
          <Segmentado opciones={actual.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      ) : (
        <Resultado texto={`${PREGUNTAS_ARBOL[PREGUNTAS_ARBOL.length - 1]?.ok} Fórmula: P(B | A) = P(A y B) ÷ P(A).`} />
      )}
    </Tarjeta>
  );
}

// ─── Paso 5: ¿la condición cambia algo? ──────────────────────────────────────────────────

function Barras({ sin, con, etqSin, etqCon }: { sin: number; con: number; etqSin: string; etqCon: string }) {
  return (
    <View style={styles.barras}>
      {[
        { etq: etqSin, v: sin, color: '#94a3b8' },
        { etq: etqCon, v: con, color: C_VIOLET },
      ].map((b) => (
        <View key={b.etq} style={styles.barraFila}>
          <Text style={styles.barraEtq}>{b.etq}</Text>
          <View style={styles.barraFondo}>
            <Animated.View entering={FadeIn.duration(300).reduceMotion(RM)} style={[styles.barraRelleno, { width: `${b.v * 100}%`, backgroundColor: b.color }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const CASOS_INDEP: {
  titulo: string;
  texto: string;
  opciones: string[];
  correcta: number;
  pistas: Record<number, string>;
  ok: string;
  barras: { sin: number; con: number; etqSin: string; etqCon: string };
}[] = [
  {
    titulo: 'Moneda y dado',
    texto: 'Lanzas una moneda y un dado. Sin pista, P(6) = 1/6. Si te dicen «salió cara», ¿cuánto vale P(6 | cara)?',
    opciones: ['1/12', '1/2', '1/6'],
    correcta: 2,
    pistas: {
      0: '1/12 es P(cara y 6). Ya sabes que salió cara: solo queda mirar el dado.',
      1: '1/2 es la moneda. La pregunta es por el dado.',
    },
    ok: 'P(6 | cara) = 1/6 = P(6): la moneda no cambia al dado. Son independientes.',
    barras: { sin: 1 / 6, con: 1 / 6, etqSin: 'P(6) = 1/6', etqCon: 'P(6 | cara) = 1/6' },
  },
  {
    titulo: 'La encuesta',
    texto: 'En el curso, P(playa) = 18/30 = 60% y P(playa | mujer) = 12/16 = 75%. ¿Ser mujer cambia la probabilidad de preferir playa?',
    opciones: ['No: son independientes', 'Sí: 75% ≠ 60%, no son independientes'],
    correcta: 1,
    pistas: { 0: 'Compara: sin pista es 60% y sabiendo que es mujer es 75%. Si cambia, no son independientes.' },
    ok: 'Pasa de 60% a 75%: «mujer» y «playa» no son independientes.',
    barras: { sin: 0.6, con: 0.75, etqSin: 'P(playa) = 60%', etqCon: 'P(playa | mujer) = 75%' },
  },
];

export function EscenaIndependencia({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? CASOS_INDEP.length : 0);
  const caso = CASOS_INDEP[indice];
  const previo = CASOS_INDEP[indice - 1];

  const responder = (i: number) => {
    if (!caso) return;
    if (i !== caso.correcta) return onError(caso.pistas[i] ?? 'Compara P(B | A) con P(B).');
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= CASOS_INDEP.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!caso}>
      {previo && (
        <Animated.View key={`p${indice}`} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>{previo.titulo}</Text>
          <Barras {...previo.barras} />
          <Text style={styles.aviso}>{previo.ok}</Text>
        </Animated.View>
      )}
      {caso ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <View style={styles.enunciado}>
            <Text style={styles.pie}>{caso.titulo}</Text>
            <Text style={styles.enunciadoTxt}>{caso.texto}</Text>
          </View>
          <Segmentado opciones={caso.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      ) : (
        <Resultado texto="Independientes: P(B | A) = P(B), saber A no cambia nada. Solo entonces P(A y B) = P(A) × P(B), la casilla «multiplicar» de las reglas." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre ───────────────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { etq: '«|»', texto: 'Se lee «dado que»: lo de después es lo que ya sabes.' },
  { etq: 'Total', texto: 'Se divide por el total de la condición, no por todos.' },
  { etq: 'Orden', texto: 'P(playa | mujer) = 12/16, pero P(mujer | playa) = 12/18.' },
  { etq: 'Indep.', texto: 'Si P(B | A) = P(B), saber A no cambia nada.' },
];

export function GraficoProbabilidadCondicional() {
  return (
    <View style={styles.cierreWrap}>
      <TablaEncuesta cond="M" favorable="MP" />
      <View style={styles.cuenta}>
        <Text style={styles.cuentaSub}>P(A | B) = casos de A dentro de B ÷ total de B</Text>
        <Text style={styles.cuentaTxt}>P(playa | mujer) = 12/16</Text>
      </View>
      {REGLAS_CIERRE.map((r, i) => (
        <Animated.View key={r.etq} entering={FadeIn.delay(150 * i).duration(260).reduceMotion(RM)} style={styles.reglaFila}>
          <View style={styles.reglaEtq}>
            <Text style={styles.reglaEtqTxt}>{r.etq}</Text>
          </View>
          <Text style={styles.reglaTxt}>{r.texto}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: 10 },
  consigna: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },

  letrero: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: `${C_VIOLET}88`,
    backgroundColor: LIENZO,
  },
  letreroTxt: { color: '#f8fafc', fontSize: 17, fontWeight: '900', textAlign: 'center' },

  enunciado: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#64748b',
    gap: 4,
  },
  enunciadoTxt: { color: '#f8fafc', fontSize: 14.5, fontWeight: '900', textAlign: 'center', lineHeight: 20 },

  tabla: { gap: 5, padding: 8, borderRadius: 14, backgroundColor: LIENZO },
  filaTabla: { flexDirection: 'row', gap: 5 },
  cab: { flex: 1, minHeight: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  cabFila: { flex: 1.3 },
  cabToque: { borderWidth: 1.5, borderColor: '#64748b', backgroundColor: '#1e293b' },
  cabActiva: { borderWidth: 2, borderColor: C_VIOLET, backgroundColor: `${C_VIOLET}55` },
  cabTxt: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '900' },
  celda: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#171F33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  celdaTotal: { backgroundColor: '#0f172a', borderStyle: 'dashed' },
  celdaToque: { borderColor: '#94a3b8' },
  celdaDenominador: { borderColor: C_VIOLET, borderWidth: 2.5, borderStyle: 'solid' },
  celdaFavorable: { backgroundColor: C_ORO, borderColor: '#ffffff' },
  celdaTxt: { color: '#f8fafc', fontSize: 16, fontWeight: '900' },

  leyenda: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  leyendaTxt: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', marginRight: 8 },
  grupo: { gap: 4, alignItems: 'center' },
  grupoTxt: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '900' },
  personas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 1 },

  dados: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  dado: {
    width: 46,
    height: 46,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dadoTxt: { color: '#0f172a', fontSize: 20, fontWeight: '900' },
  tache: { position: 'absolute', color: '#ef4444', fontSize: 34, fontWeight: '900' },

  cuenta: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, alignItems: 'center', gap: 4 },
  cuentaSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cuentaTxt: { color: '#f8fafc', fontSize: 17, fontWeight: '900', textAlign: 'center' },

  barras: { gap: 8, padding: 10, borderRadius: 12, backgroundColor: LIENZO },
  barraFila: { gap: 4 },
  barraEtq: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '800' },
  barraFondo: { height: 14, borderRadius: 7, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraRelleno: { height: 14, borderRadius: 7 },

  cierreWrap: { width: '100%', gap: 10 },
  reglaFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reglaEtq: { minWidth: 58, paddingVertical: 4, paddingHorizontal: 6, borderRadius: 8, backgroundColor: `${C_VIOLET}22`, alignItems: 'center' },
  reglaEtqTxt: { color: C_VIOLET, fontSize: 12, fontWeight: '900' },
  reglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
});
