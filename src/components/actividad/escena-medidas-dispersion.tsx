import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInUp, LinearTransition, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L34 · Medidas de dispersión con «la selección de lanzamiento».
 * Una pregunta por momento; la tarea va primero y el resumen al acertar.
 * - Intro: Tomás y Sofía promedian 5 puntos, pero Tomás va de 1 a 9 y Sofía de 4 a 6.
 * - Paso 1: rango con un elástico entre el menor y el mayor; un partido atípico lo estira.
 * - Paso 2: flechas desde la media (2, 4, 4, 4, 5, 5, 7, 9; media 5): con signo suman 0.
 * - Paso 3: cada flecha se vuelve un cuadrado; σ² = 32 ÷ 8 = 4 y σ = 2.
 * - Paso 4: ¿quién es más parejo? Se comparan σ, no promedios.
 * - Paso 5: +1 a todos corre la nube (σ igual); ×2 la estira (σ × 2, σ² × 4).
 */

const colors = Colors.dark;
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_ROJO = '#f87171';
const C_VERDE = '#4ade80';
const C_CYAN = '#22d3ee';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;
const R_DEF = 10;

const pct = (v: number, min: number, max: number) => ((v - min) / (max - min)) * 100;

/** Recta con puntos (los repetidos se apilan). Opcionalmente, línea de la media y elástico. */
function Franja({
  datos,
  min,
  max,
  marcas,
  media,
  elastico,
  resaltados = [],
  color = C_CYAN,
  radio = R_DEF,
  onTocar,
}: {
  datos: number[];
  min: number;
  max: number;
  marcas: number[];
  media?: number;
  elastico?: [number, number] | null;
  resaltados?: number[];
  color?: string;
  radio?: number;
  onTocar?: (i: number) => void;
}) {
  const R = radio;
  const pila: Record<number, number> = {};
  const altura = datos.map((v) => {
    pila[v] = (pila[v] ?? 0) + 1;
    return pila[v] - 1;
  });
  const maxPila = Math.max(1, ...Object.values(pila));
  return (
    <View style={[styles.franja, { height: 50 + maxPila * (2 * R + 3) }]}>
      <View style={styles.franjaLinea} />
      {marcas.map((m) => (
        <View key={m} style={[styles.marca, { left: `${pct(m, min, max)}%` }]}>
          <View style={styles.marcaPalito} />
          <Text style={styles.marcaTxt}>{m}</Text>
        </View>
      ))}
      {media !== undefined && (
        <Animated.View layout={LinearTransition.duration(450).reduceMotion(RM)} style={[styles.media, { left: `${pct(media, min, max)}%` }]}>
          <Text style={styles.mediaTxt}>x̄</Text>
        </Animated.View>
      )}
      {elastico && (
        <Animated.View
          layout={LinearTransition.duration(450).reduceMotion(RM)}
          style={[
            styles.elastico,
            { left: `${pct(elastico[0], min, max)}%`, width: `${pct(elastico[1], min, max) - pct(elastico[0], min, max)}%` },
          ]}
        />
      )}
      {datos.map((v, i) => (
        <Animated.View
          key={i}
          layout={LinearTransition.duration(450).reduceMotion(RM)}
          style={[styles.puntoPos, { width: 2 * R, height: 2 * R, marginLeft: -R, left: `${pct(v, min, max)}%`, bottom: 30 + altura[i]! * (2 * R + 3) }]}>
          <Pressable
            onPress={onTocar ? () => onTocar(i) : undefined}
            disabled={!onTocar}
            accessibilityRole={onTocar ? 'button' : 'image'}
            accessibilityLabel={`Dato ${v}`}
            hitSlop={4}
            style={({ pressed }) => [
              styles.punto,
              { width: 2 * R, height: 2 * R, borderRadius: R, backgroundColor: color },
              resaltados.includes(i) && styles.puntoResaltado,
              { transform: [{ scale: pressed ? 0.85 : 1 }] },
            ]}
          />
        </Animated.View>
      ))}
    </View>
  );
}

// ─── Intro: mismo promedio, distinta dispersión ──────────────────────────────────────────

const TOMAS = [1, 9, 2, 8, 3, 7, 1, 9];
const SOFIA = [5, 4, 6, 5, 5, 4, 6, 5];
const JUGADORES = [
  { nombre: 'Tomás', datos: TOMAS, color: C_ORO, texto: 'Tomás va de 1 a 9: a veces muy bien, a veces muy mal.' },
  { nombre: 'Sofía', datos: SOFIA, color: C_VIOLET, texto: 'Sofía va de 4 a 6: siempre cerca de 5.' },
];

const ALTO_PUNTO = 10;

function Marcador({ j, abierto, onAbrir }: { j: (typeof JUGADORES)[number]; abierto: boolean; onAbrir?: () => void }) {
  return (
    <Pressable
      onPress={onAbrir}
      disabled={!onAbrir}
      accessibilityRole={onAbrir ? 'button' : 'image'}
      accessibilityLabel={`Tiros de ${j.nombre}`}
      style={({ pressed }) => [
        styles.marcador,
        { borderColor: abierto ? j.color : onAbrir ? '#94a3b8' : '#334155' },
        { transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}>
      <View style={styles.marcadorCab}>
        <Ionicons name="basketball" size={20} color={j.color} />
        <Text style={styles.marcadorNombre}>{j.nombre}</Text>
        <View style={[styles.promedioChip, { borderColor: j.color }]}>
          <Text style={styles.promedioTxt}>Promedio 5</Text>
        </View>
      </View>
      <View style={styles.columnasArea}>
        <View style={[styles.lineaCinco, { bottom: 5 * ALTO_PUNTO }]}>
          <Text style={styles.lineaCincoTxt}>5</Text>
        </View>
        {j.datos.map((v, i) => (
          <View key={i} style={styles.columna}>
            {abierto ? (
              <Animated.View
                entering={FadeInUp.delay(110 * i).duration(320).reduceMotion(RM)}
                style={[styles.barraTiro, { height: v * ALTO_PUNTO, backgroundColor: j.color }]}
              />
            ) : (
              <View style={styles.huecoTiro} />
            )}
          </View>
        ))}
      </View>
      <View style={styles.columnasEtq}>
        {j.datos.map((v, i) => (
          <Text key={i} style={styles.columnaTxt}>
            {abierto ? v : '?'}
          </Text>
        ))}
      </View>
      {!abierto && onAbrir && <Text style={styles.tocaTxt}>Toca para ver sus 8 tiros</Text>}
    </Pressable>
  );
}

const PREG_INTRO = {
  opciones: ['Sí: tienen el mismo promedio', 'No: Tomás sube y baja mucho', 'No: Sofía sube y baja mucho'],
  correcta: 1,
  pistas: {
    0: 'El promedio es igual, pero mira las barras: ¿quedan todas cerca de la línea del 5?',
    2: 'Mira de nuevo: las barras de Sofía quedan pegadas a la línea del 5.',
  } as Record<number, string>,
};

export function EscenaLanzamientoIntro({ onMeta }: { onMeta: () => void }) {
  const [abiertos, setAbiertos] = useState<number[]>([]);
  const [pista, setPista] = useState<string | null>(null);
  const [listo, setListo] = useState(false);
  const ambos = abiertos.length === JUGADORES.length;

  const abrir = (i: number) => {
    if (!abiertos.includes(i)) setAbiertos([...abiertos, i]);
  };

  const responder = (i: number) => {
    if (i !== PREG_INTRO.correcta) return setPista(PREG_INTRO.pistas[i] ?? null);
    setPista(null);
    setListo(true);
    onMeta();
  };

  return (
    <Tarjeta logrado={listo}>
      <Text style={styles.pie}>8 rondas de tiro libre, de 0 a 10 puntos cada una</Text>
      {JUGADORES.map((j, i) => (
        <View key={j.nombre} style={styles.bloque}>
          <Marcador j={j} abierto={abiertos.includes(i)} onAbrir={!abiertos.includes(i) ? () => abrir(i) : undefined} />
          {abiertos.includes(i) && <Text style={styles.aviso}>{j.texto}</Text>}
        </View>
      ))}

      {!ambos && <Text style={styles.consigna}>Los dos promedian 5. Toca cada marcador para ver sus tiros.</Text>}

      {ambos && !listo && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Hay que llevar a uno al campeonato. ¿Son igual de regulares?</Text>
          <Segmentado opciones={PREG_INTRO.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
          {pista && <Text style={styles.pistaTxt}>{pista}</Text>}
        </Animated.View>
      )}

      {listo && (
        <Resultado texto="Mismo promedio, pero los tiros de Tomás se alejan mucho de la línea del 5 y los de Sofía casi nada. El promedio no lo dice: para eso están el rango, la varianza y la desviación estándar." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: el rango con un elástico ────────────────────────────────────────────────────

const CANASTAS = [14, 8, 17, 11, 20];
const ATIPICO = 38;

export function EscenaRangoElastico({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<'min' | 'max' | 'rango' | 'atipico' | 'nuevo' | 'listo'>(acertado ? 'listo' : 'min');
  const datos = fase === 'nuevo' || fase === 'listo' ? [...CANASTAS, ATIPICO] : CANASTAS;
  const maximo = Math.max(...datos);
  const elastico: [number, number] | null = fase === 'min' || fase === 'max' ? null : [8, maximo];
  const resaltados = fase === 'max' ? [1] : fase === 'min' ? [] : [1, datos.indexOf(maximo)];

  const tocar = (i: number) => {
    const v = datos[i]!;
    if (fase === 'min') {
      if (v !== 8) return onError(`Hay un dato más chico que ${v}. Busca el punto más a la izquierda.`);
      setFase('max');
    } else if (fase === 'max') {
      if (v === 8) return;
      if (v !== 20) return onError(`Hay un dato más grande que ${v}. Busca el punto más a la derecha.`);
      setFase('rango');
    }
  };

  const rango = (i: number) => {
    if (i === 1) return onError('El rango no suma: mide la distancia del menor al mayor. Resta.');
    if (i === 2) return onError('5 es la cantidad de partidos. El rango es máximo − mínimo.');
    setFase('atipico');
  };

  const nuevo = (i: number) => {
    if (i === 1) return onError('El elástico ya llega a 38: el máximo cambió. Resta desde el nuevo máximo.');
    if (i === 2) return onError('El mínimo sigue siendo 8. Rango = máximo − mínimo.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.pie}>Canastas de Matías en {datos.length} partidos</Text>
      <Franja
        datos={datos}
        min={0}
        max={40}
        marcas={[0, 10, 20, 30, 40]}
        elastico={elastico}
        resaltados={resaltados}
        onTocar={fase === 'min' || fase === 'max' ? tocar : undefined}
      />
      {fase === 'min' && <Text style={styles.consigna}>Toca el partido con menos canastas.</Text>}
      {fase === 'max' && <Text style={styles.consigna}>Ahora toca el partido con más canastas.</Text>}
      {fase === 'rango' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>El elástico va de 8 a 20.</Text>
          <Text style={styles.consigna}>¿Cuánto mide el rango?</Text>
          <Segmentado opciones={['20 − 8 = 12', '20 + 8 = 28', '5']} elegida={null} onElegir={rango} color={C_VIOLET} />
        </Animated.View>
      )}
      {fase === 'atipico' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>En el 6.º partido, Matías tuvo un día excepcional.</Text>
          <BotonMarca texto="Agregar el partido de 38 canastas" icono="add" onPress={() => setFase('nuevo')} />
        </Animated.View>
      )}
      {fase === 'nuevo' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>¿Cuál es el rango ahora?</Text>
          <Segmentado opciones={['38 − 8 = 30', '20 − 8 = 12', '38 − 20 = 18']} elegida={null} onElegir={nuevo} color={C_VIOLET} />
        </Animated.View>
      )}
      {fase === 'listo' && (
        <Resultado texto="Rango = máximo − mínimo. Es rápido, pero un solo dato atípico lo infla: pasó de 12 a 30 aunque los otros 5 partidos no cambiaron." />
      )}
    </Tarjeta>
  );
}

// ─── Pasos 2 y 3: flechas desde la media y cuadrados ─────────────────────────────────────

const DATOS = [2, 4, 4, 4, 5, 5, 7, 9];
const MEDIA = 5;
const fmtSigno = (d: number) => (d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '0');

function FilasDesviacion({
  tocadas,
  cuadrados,
  onTocar,
}: {
  tocadas: number[];
  cuadrados: boolean;
  onTocar?: (i: number) => void;
}) {
  return (
    <View style={styles.filas}>
      {DATOS.map((v, i) => {
        const d = v - MEDIA;
        const visto = tocadas.includes(i);
        const izq = Math.min(v, MEDIA);
        return (
          <Pressable
            key={i}
            onPress={onTocar && !visto ? () => onTocar(i) : undefined}
            disabled={!onTocar || visto}
            accessibilityRole={onTocar && !visto ? 'button' : 'text'}
            accessibilityLabel={`Dato ${v}`}
            style={({ pressed }) => [styles.filaDato, onTocar && !visto && styles.filaToque, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
            <Text style={styles.filaValor}>{v}</Text>
            <View style={styles.filaRecta}>
              <View style={styles.filaLinea} />
              <View style={[styles.filaMedia, { left: `${pct(MEDIA, 0, 10)}%` }]} />
              {visto && d !== 0 && (
                <Animated.View
                  entering={FadeIn.duration(260).reduceMotion(RM)}
                  style={[
                    styles.flecha,
                    { left: `${pct(izq, 0, 10)}%`, width: `${pct(Math.abs(d), 0, 10)}%`, backgroundColor: d < 0 ? C_ROJO : C_VERDE },
                  ]}
                />
              )}
              <View style={[styles.filaPunto, { left: `${pct(v, 0, 10)}%` }]} />
            </View>
            <View style={styles.filaFin}>
              {visto &&
                (cuadrados ? (
                  <Animated.View entering={ZoomIn.duration(240).reduceMotion(RM)} style={styles.cuadroCaja}>
                    {d !== 0 && <View style={[styles.cuadro, { width: 6 * Math.abs(d), height: 6 * Math.abs(d), borderColor: d < 0 ? C_ROJO : C_VERDE }]} />}
                    <Text style={styles.cuadroTxt}>{d * d}</Text>
                  </Animated.View>
                ) : (
                  <Text style={[styles.desvTxt, { color: d < 0 ? C_ROJO : d > 0 ? C_VERDE : '#94a3b8' }]}>{fmtSigno(d)}</Text>
                ))}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function EscenaFlechasMedia({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [tocadas, setTocadas] = useState<number[]>(acertado ? DATOS.map((_, i) => i) : []);
  const [fase, setFase] = useState<'tocar' | 'suma' | 'listo'>(acertado ? 'listo' : 'tocar');

  const tocar = (i: number) => {
    const nuevas = [...tocadas, i];
    setTocadas(nuevas);
    if (nuevas.length === DATOS.length) setFase('suma');
  };

  const suma = (i: number) => {
    if (i === 1) return onError('16 es la suma sin signos. Con signo, las flechas rojas restan y las verdes suman.');
    if (i === 2) return onError('5 es la media. Suma las distancias con su signo: −3 − 1 − 1 − 1 + 0 + 0 + 2 + 4.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.pie}>Puntos de Rocío en 8 rondas · media x̄ = 40 ÷ 8 = 5</Text>
      <FilasDesviacion tocadas={tocadas} cuadrados={false} onTocar={fase === 'tocar' ? tocar : undefined} />
      {fase === 'tocar' && <Text style={styles.consigna}>Toca cada dato para medir cuánto se aleja de la media.</Text>}
      {fase === 'suma' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Rojo: bajo la media (resta). Verde: sobre la media (suma).</Text>
          <Text style={styles.consigna}>¿Cuánto suman las 8 distancias, con su signo?</Text>
          <Segmentado opciones={['0', '16', '5']} elegida={null} onElegir={suma} color={C_VIOLET} />
        </Animated.View>
      )}
      {fase === 'listo' && (
        <Resultado texto="Siempre suman 0: lo que queda bajo la media compensa lo que queda sobre ella. Por eso, para medir la dispersión, cada distancia se eleva al cuadrado." />
      )}
    </Tarjeta>
  );
}

const PREG_CUADRADOS: { texto: string; opciones: string[]; correcta: number; pistas: Record<number, string>; ok: string }[] = [
  {
    texto: '¿Cuánto suman los 8 cuadrados?',
    opciones: ['16', '32', '0'],
    correcta: 1,
    pistas: { 0: '16 es la suma de las distancias sin signo. Suma los cuadrados: 9 + 1 + 1 + 1 + 0 + 0 + 4 + 16.', 2: 'Los cuadrados nunca son negativos: ya no se compensan.' },
    ok: 'Σ(x − x̄)² = 32.',
  },
  {
    texto: 'La varianza es el promedio de los cuadrados. ¿Cuánto vale σ²?',
    opciones: ['32 ÷ 7', '32', '32 ÷ 8 = 4'],
    correcta: 2,
    pistas: { 0: 'Son 8 datos: se divide por 8.', 1: 'Falta promediar: divide por la cantidad de datos.' },
    ok: 'σ² = 32 ÷ 8 = 4 (en puntos²).',
  },
  {
    texto: 'σ² = 4 está en puntos². Para volver a puntos, ¿cuánto vale σ?',
    opciones: ['2', '4', '16'],
    correcta: 0,
    pistas: { 1: '4 es la varianza, en puntos². Para volver a puntos, saca la raíz.', 2: 'Elevaste 4 al cuadrado. Es al revés: la raíz cuadrada.' },
    ok: 'σ = √4 = 2 puntos.',
  },
];

export function EscenaCuadradosVarianza({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [tocadas, setTocadas] = useState<number[]>(acertado ? DATOS.map((_, i) => i) : []);
  const [indice, setIndice] = useState(acertado ? PREG_CUADRADOS.length : 0);
  const todos = tocadas.length === DATOS.length;
  const actual = todos ? PREG_CUADRADOS[indice] : undefined;
  const terminado = indice >= PREG_CUADRADOS.length;

  const tocar = (i: number) => setTocadas([...tocadas, i]);

  const responder = (i: number) => {
    if (!actual) return;
    if (i !== actual.correcta) return onError(actual.pistas[i] ?? 'Revisa el cálculo.');
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= PREG_CUADRADOS.length) onCompletado();
  };

  return (
    <Tarjeta logrado={terminado}>
      <Text style={styles.pie}>Mismos datos · media x̄ = 5</Text>
      <FilasDesviacion tocadas={tocadas} cuadrados onTocar={!todos ? tocar : undefined} />
      {!todos && <Text style={styles.consigna}>Toca cada dato: su distancia a la media se vuelve un cuadrado.</Text>}
      {todos && indice > 0 && <Text style={styles.aviso}>{PREG_CUADRADOS.slice(0, indice).map((p) => p.ok).join('  ')}</Text>}
      {actual && (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{actual.texto}</Text>
          <Segmentado opciones={actual.opciones} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}
      {terminado && (
        <Resultado texto="Varianza: promedio de los cuadrados, σ² = Σ(x − x̄)² ÷ n = 4. Desviación estándar: su raíz, σ = 2. En promedio, los puntos de Rocío se alejan unos 2 puntos de la media." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: ¿quién es más parejo? ───────────────────────────────────────────────────────

function BarrasSigma({ filas }: { filas: { etq: string; sigma: number; color: string }[] }) {
  const tope = Math.max(...filas.map((f) => f.sigma));
  return (
    <View style={styles.barras}>
      {filas.map((f) => (
        <View key={f.etq} style={styles.barraFila}>
          <Text style={styles.barraEtq}>{f.etq}</Text>
          <View style={styles.barraFondo}>
            <Animated.View entering={FadeIn.duration(300).reduceMotion(RM)} style={[styles.barraRelleno, { width: `${(f.sigma / tope) * 100}%`, backgroundColor: f.color }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const CASOS_PAREJO: {
  texto: string;
  barras?: { etq: string; sigma: number; color: string }[];
  opciones: string[];
  correcta: number;
  pistas: Record<number, string>;
  ok: string;
}[] = [
  {
    texto: 'Tomás y Sofía promedian 5. Sus desviaciones estándar son 3,4 y 0,7. ¿A quién llevas si buscas a alguien parejo?',
    barras: [
      { etq: 'Tomás · σ ≈ 3,4', sigma: 3.4, color: C_ORO },
      { etq: 'Sofía · σ ≈ 0,7', sigma: 0.7, color: C_VIOLET },
    ],
    opciones: ['A Tomás', 'A Sofía', 'Da lo mismo: promedian igual'],
    correcta: 1,
    pistas: { 0: 'σ más grande significa datos más desparramados: Tomás es el menos parejo.', 2: 'El promedio es igual, pero σ no: compara las desviaciones.' },
    ok: 'Sofía: σ más chica, datos más juntos.',
  },
  {
    texto: '4.º A promedia 5,5 con σ = 0,4. 4.º B promedia 6,0 con σ = 1,2. ¿Qué curso es más homogéneo?',
    barras: [
      { etq: '4.º A · σ = 0,4', sigma: 0.4, color: C_CYAN },
      { etq: '4.º B · σ = 1,2', sigma: 1.2, color: C_ROJO },
    ],
    opciones: ['4.º A', '4.º B', 'No se sabe: las medias son distintas'],
    correcta: 0,
    pistas: {
      1: '4.º B tiene mejor promedio, pero σ más grande: sus notas están más desparramadas.',
      2: 'La homogeneidad la dice σ, no la media: la más chica es la más pareja.',
    },
    ok: '4.º A: más homogéneo, aunque su promedio sea menor.',
  },
  {
    texto: 'En un taller, la desviación estándar de las notas es 0. ¿Qué significa?',
    opciones: ['Que el promedio es 0', 'Que todos tienen la misma nota', 'Que nadie rindió'],
    correcta: 1,
    pistas: { 0: 'σ mide cuánto se alejan los datos de la media, no cuánto vale la media.', 2: 'σ = 0 sí tiene datos: ninguno se aleja de la media.' },
    ok: 'σ = 0: todos los datos son iguales.',
  },
];

export function EscenaMasParejo({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? CASOS_PAREJO.length : 0);
  const caso = CASOS_PAREJO[indice];
  const previo = CASOS_PAREJO[indice - 1];

  const responder = (i: number) => {
    if (!caso) return;
    if (i !== caso.correcta) return onError(caso.pistas[i] ?? 'Compara las σ.');
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= CASOS_PAREJO.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!caso}>
      {previo && <Text style={styles.aviso}>{previo.ok}</Text>}
      {caso ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>
            Caso {indice + 1} de {CASOS_PAREJO.length}
          </Text>
          <View style={styles.enunciado}>
            <Text style={styles.enunciadoTxt}>{caso.texto}</Text>
          </View>
          {caso.barras && <BarrasSigma filas={caso.barras} />}
          <Segmentado opciones={caso.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      ) : (
        <Resultado texto="Mayor σ → datos más dispersos → promedio menos representativo. Menor σ → grupo más homogéneo. σ = 0: todos los datos son iguales." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 5: si cambian todos los datos ──────────────────────────────────────────────────

const BASE = [2, 3, 4, 5, 6];
const PREG_TRANSF: Record<'sumar' | 'sigma' | 'varianza', { texto: string; opciones: string[]; correcta: number; pistas: Record<number, string> }> = {
  sumar: {
    texto: 'Todos subieron 1 punto. ¿Qué pasó con σ?',
    opciones: ['Subió 1', 'No cambió', 'Se duplicó'],
    correcta: 1,
    pistas: {
      0: 'La media subió 1, pero mira la nube: se corrió entera, sin abrirse. Las distancias a la media son las mismas.',
      2: 'Nada se estiró: la nube solo se corrió.',
    },
  },
  sigma: {
    texto: 'Todos los datos se multiplicaron por 2. ¿Qué pasó con σ?',
    opciones: ['Se duplicó', 'No cambió', 'Se cuadruplicó'],
    correcta: 0,
    pistas: { 1: 'Mira la nube: se estiró. Cada distancia a la media también se duplicó.', 2: 'Las distancias se duplican, y σ está en las mismas unidades que los datos.' },
  },
  varianza: {
    texto: '¿Y la varianza σ²?',
    opciones: ['Se duplicó', 'Se cuadruplicó', 'No cambió'],
    correcta: 1,
    pistas: { 0: 'σ² es σ al cuadrado: si σ se multiplica por 2, σ² se multiplica por 2² = 4.', 2: 'Si σ cambió, σ² también.' },
  },
};

export function EscenaTransformar({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<'boton1' | 'sumar' | 'boton2' | 'sigma' | 'varianza' | 'listo'>(acertado ? 'listo' : 'boton1');
  const sumado = fase !== 'boton1';
  const multiplicado = fase === 'sigma' || fase === 'varianza' || fase === 'listo';
  const datos = BASE.map((v) => (v + (sumado ? 1 : 0)) * (multiplicado ? 2 : 1));
  const media = datos.reduce((s, v) => s + v, 0) / datos.length;
  const sigma = multiplicado ? '≈ 2,8' : '≈ 1,4';
  const varianza = multiplicado ? '8' : '2';

  const responder = (clave: 'sumar' | 'sigma' | 'varianza') => (i: number) => {
    const p = PREG_TRANSF[clave];
    if (i !== p.correcta) return onError(p.pistas[i] ?? 'Mira la nube de puntos.');
    if (clave === 'sumar') setFase('boton2');
    else if (clave === 'sigma') setFase('varianza');
    else {
      setFase('listo');
      onCompletado();
    }
  };

  const pregunta = fase === 'sumar' || fase === 'sigma' || fase === 'varianza' ? PREG_TRANSF[fase] : null;

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.pie}>Notas de un taller: {datos.join(', ')}</Text>
      <Franja datos={datos} min={0} max={16} marcas={[0, 4, 8, 12, 16]} media={media} radio={7} elastico={[Math.min(...datos), Math.max(...datos)]} />
      <View style={styles.medidores}>
        <View style={styles.medidor}>
          <Text style={styles.medidorEtq}>Media</Text>
          <Text style={styles.medidorTxt}>{String(media).replace('.', ',')}</Text>
        </View>
        <View style={styles.medidor}>
          <Text style={styles.medidorEtq}>σ</Text>
          <Text style={styles.medidorTxt}>{fase === 'sumar' || fase === 'sigma' ? '?' : sigma}</Text>
        </View>
        <View style={styles.medidor}>
          <Text style={styles.medidorEtq}>σ²</Text>
          <Text style={styles.medidorTxt}>{fase === 'sumar' || fase === 'sigma' || fase === 'varianza' ? '?' : varianza}</Text>
        </View>
      </View>

      {fase === 'boton1' && <BotonMarca texto="+1 punto a todos" icono="add" onPress={() => setFase('sumar')} />}
      {fase === 'boton2' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Sumar a todos corre la nube: σ no cambia.</Text>
          <BotonMarca texto="Multiplicar todo por 2" icono="close" onPress={() => setFase('sigma')} />
        </Animated.View>
      )}
      {pregunta && (
        <Animated.View key={fase} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{pregunta.texto}</Text>
          <Segmentado opciones={pregunta.opciones} elegida={null} onElegir={responder(fase as 'sumar' | 'sigma' | 'varianza')} color={C_VIOLET} />
        </Animated.View>
      )}
      {fase === 'listo' && (
        <Resultado texto="Sumar k a todos: la media sube k y σ no cambia. Multiplicar todos por k: σ se multiplica por k y σ² por k²." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre ───────────────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { etq: 'Rango', texto: 'Máximo − mínimo. Rápido, pero un dato atípico lo infla.' },
  { etq: 'σ²', texto: 'Promedio de los cuadrados de las distancias a la media. En unidades².' },
  { etq: 'σ', texto: 'Raíz de σ²: en las unidades de los datos. Menor σ, más homogéneo.' },
  { etq: '+k, ×k', texto: 'Sumar k no cambia σ. Multiplicar por k: σ × k, σ² × k².' },
];

export function GraficoMedidasDispersion() {
  return (
    <View style={styles.cierreWrap}>
      <View style={styles.cuenta}>
        <Text style={styles.cuentaSub}>σ² = Σ(x − x̄)² ÷ n · σ = √σ²</Text>
        <Text style={styles.cuentaTxt}>32 ÷ 8 = 4 → σ = 2</Text>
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

  enunciado: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#64748b',
    gap: 4,
  },
  enunciadoTxt: { color: '#f8fafc', fontSize: 14.5, fontWeight: '900', textAlign: 'center', lineHeight: 20 },

  franja: { marginHorizontal: 14, marginTop: 4 },
  franjaLinea: { position: 'absolute', left: 0, right: 0, bottom: 26, height: 2, backgroundColor: '#64748b' },
  marca: { position: 'absolute', bottom: 0, width: 30, marginLeft: -15, alignItems: 'center' },
  marcaPalito: { width: 2, height: 8, backgroundColor: '#64748b', marginBottom: 2 },
  marcaTxt: { color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  media: { position: 'absolute', top: 0, bottom: 26, width: 2, marginLeft: -1, backgroundColor: `${C_ORO}aa` },
  mediaTxt: { position: 'absolute', top: -4, left: 4, color: C_ORO, fontSize: 12, fontWeight: '900' },
  elastico: { position: 'absolute', bottom: 22, height: 10, borderRadius: 5, backgroundColor: `${C_ORO}88` },
  puntoPos: { position: 'absolute' },
  punto: { borderWidth: 2, borderColor: '#0f172a' },
  puntoResaltado: { borderColor: '#ffffff', borderWidth: 3 },

  filas: { gap: 4, padding: 8, borderRadius: 12, backgroundColor: LIENZO },
  filaDato: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 34, paddingHorizontal: 4, borderRadius: 8 },
  filaToque: { backgroundColor: '#1e293b' },
  filaValor: { width: 18, color: '#f8fafc', fontSize: 15, fontWeight: '900', textAlign: 'center' },
  filaRecta: { flex: 1, height: 22, justifyContent: 'center' },
  filaLinea: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: '#334155' },
  filaMedia: { position: 'absolute', top: 0, bottom: 0, width: 2, marginLeft: -1, backgroundColor: C_ORO },
  flecha: { position: 'absolute', height: 6, borderRadius: 3 },
  filaPunto: { position: 'absolute', width: 12, height: 12, borderRadius: 6, marginLeft: -6, backgroundColor: C_CYAN },
  filaFin: { width: 50, alignItems: 'center', justifyContent: 'center' },
  desvTxt: { fontSize: 15, fontWeight: '900' },
  cuadroCaja: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cuadro: { borderWidth: 2, backgroundColor: '#ffffff14' },
  cuadroTxt: { color: '#f8fafc', fontSize: 13, fontWeight: '900' },

  marcador: { gap: 8, padding: 10, borderRadius: 14, borderWidth: 1.5, backgroundColor: LIENZO },
  marcadorCab: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  marcadorNombre: { flex: 1, color: '#f8fafc', fontSize: 15, fontWeight: '900' },
  promedioChip: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 999, borderWidth: 1.5 },
  promedioTxt: { color: '#f8fafc', fontSize: 12, fontWeight: '900' },
  columnasArea: { height: 10 * ALTO_PUNTO, flexDirection: 'row', alignItems: 'flex-end', gap: 6, paddingLeft: 18 },
  lineaCinco: { position: 'absolute', left: 0, right: 0, borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#e2e8f0aa' },
  lineaCincoTxt: { position: 'absolute', left: 0, top: -9, color: '#e2e8f0', fontSize: 11, fontWeight: '900' },
  columna: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  barraTiro: { borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  huecoTiro: { height: '100%', borderRadius: 5, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#334155' },
  columnasEtq: { flexDirection: 'row', gap: 6, paddingLeft: 18 },
  columnaTxt: { flex: 1, color: '#e2e8f0', fontSize: 12.5, fontWeight: '900', textAlign: 'center' },
  tocaTxt: { color: C_CYAN, fontSize: 12.5, fontWeight: '800', textAlign: 'center' },
  pistaTxt: { color: '#fca5a5', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  barras: { gap: 8, padding: 10, borderRadius: 12, backgroundColor: LIENZO },
  barraFila: { gap: 4 },
  barraEtq: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '800' },
  barraFondo: { height: 14, borderRadius: 7, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraRelleno: { height: 14, borderRadius: 7 },

  medidores: { flexDirection: 'row', gap: 8 },
  medidor: { flex: 1, padding: 8, borderRadius: 10, backgroundColor: LIENZO, alignItems: 'center', gap: 2 },
  medidorEtq: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  medidorTxt: { color: '#f8fafc', fontSize: 17, fontWeight: '900' },

  cuenta: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, alignItems: 'center', gap: 4 },
  cuentaSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cuentaTxt: { color: '#f8fafc', fontSize: 17, fontWeight: '900', textAlign: 'center' },

  cierreWrap: { width: '100%', gap: 10 },
  reglaFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reglaEtq: { minWidth: 58, paddingVertical: 4, paddingHorizontal: 6, borderRadius: 8, backgroundColor: `${C_VIOLET}22`, alignItems: 'center' },
  reglaEtqTxt: { color: C_VIOLET, fontSize: 12, fontWeight: '900' },
  reglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
});
