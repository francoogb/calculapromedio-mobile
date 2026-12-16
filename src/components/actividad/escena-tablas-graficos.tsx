import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L56 · Tablas y gráficos con «la encuesta de horas de estudio» (20 estudiantes, 0 a 4 horas).
 * Una pregunta por momento; la tarea va primero y el resumen al acertar.
 * - Intro: la lista desordenada contra la tabla.
 * - Paso 1: contar cada respuesta en su fila (f); la suma de f es n.
 * - Paso 2: fr = f ÷ n y F acumulada; «3 horas o más» = 20 − F(2).
 * - Paso 3: promedio desde la tabla: Σ(horas × f) ÷ 20, no ÷ 5 filas.
 * - Paso 4: leer el gráfico de barras y el circular de la misma tabla.
 * - Paso 5: elegir barras, circular o línea.
 */

const colors = Colors.dark;
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_VERDE = '#4ade80';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;

// ─── La encuesta ─────────────────────────────────────────────────────────────────────────

const HORAS = [0, 1, 2, 3, 4];
const F = [1, 3, 7, 5, 4];
const FR = ['5%', '15%', '35%', '25%', '20%'];
const FA = [1, 4, 11, 16, 20];
const COLOR_HORA = ['#94a3b8', '#38bdf8', C_ORO, C_VIOLET, C_VERDE];
/** Las 20 respuestas en el orden en que llegaron. */
const RESPUESTAS = [2, 3, 1, 2, 4, 2, 0, 3, 2, 4, 1, 3, 2, 4, 3, 2, 1, 4, 3, 2];

type Columna = 'f' | 'fr' | 'F' | 'xf';
const TITULO_COL: Record<Columna, string> = { f: 'f', fr: 'fr', F: 'F', xf: 'h × f' };
const VALOR_COL: Record<Columna, (i: number) => string> = {
  f: (i) => String(F[i]),
  fr: (i) => FR[i],
  F: (i) => String(FA[i]),
  xf: (i) => String(HORAS[i] * F[i]),
};

/** Tabla de frecuencias. `visibles` decide qué casillas ya se muestran; `resaltar` marca una fila. */
function TablaHoras({
  columnas,
  visible = () => true,
  resaltar,
  pie,
}: {
  columnas: Columna[];
  visible?: (col: Columna, i: number) => boolean;
  resaltar?: number[];
  pie?: Partial<Record<Columna, string>>;
}) {
  return (
    <View style={styles.tabla}>
      <View style={styles.filaTabla}>
        <Text style={[styles.celdaCab, styles.colHoras]}>Horas</Text>
        {columnas.map((c) => (
          <Text key={c} style={styles.celdaCab}>
            {TITULO_COL[c]}
          </Text>
        ))}
      </View>
      {HORAS.map((h, i) => (
        <View key={h} style={[styles.filaTabla, resaltar?.includes(i) && styles.filaResaltada]}>
          <Text style={[styles.celda, styles.colHoras, { color: COLOR_HORA[i] }]}>{h}</Text>
          {columnas.map((c) => (
            <Text key={c} style={[styles.celda, !visible(c, i) && styles.celdaVacia]}>
              {visible(c, i) ? VALOR_COL[c](i) : '?'}
            </Text>
          ))}
        </View>
      ))}
      {pie && (
        <View style={[styles.filaTabla, styles.filaPie]}>
          <Text style={[styles.celdaCab, styles.colHoras]}>Total</Text>
          {columnas.map((c) => (
            <Text key={c} style={styles.celdaCab}>
              {pie[c] ?? ''}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

function Lista({ contadas, onTocar }: { contadas?: number[]; onTocar?: (i: number) => void }) {
  return (
    <View style={styles.lista}>
      {RESPUESTAS.map((v, i) => {
        const hecha = contadas?.includes(i);
        return (
          <Pressable
            key={i}
            onPress={onTocar && !hecha ? () => onTocar(i) : undefined}
            disabled={!onTocar || hecha}
            accessibilityRole={onTocar ? 'button' : 'text'}
            accessibilityLabel={`Respuesta ${i + 1}: ${v} horas`}
            style={({ pressed }) => [styles.resp, hecha && { opacity: 0.2 }, { transform: [{ scale: pressed ? 0.9 : 1 }] }]}>
            <Text style={[styles.respTxt, { color: COLOR_HORA[v] }]}>{v}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Intro: lista contra tabla ───────────────────────────────────────────────────────────

export function EscenaHorasIntro({ onMeta }: { onMeta: () => void }) {
  const [prediccion, setPrediccion] = useState<number | null>(null);
  const [conTabla, setConTabla] = useState(false);

  const verTabla = () => {
    setConTabla(true);
    onMeta();
  };

  return (
    <Tarjeta logrado={conTabla}>
      <Text style={styles.pie}>¿Cuántas horas al día estudias? Respuestas de 20 estudiantes:</Text>
      <Lista />
      {prediccion === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>Sin contar con calma: ¿cuántas horas es la respuesta más común?</Text>
          <Segmentado opciones={['1 hora', '2 horas', '3 horas']} elegida={null} onElegir={setPrediccion} color={C_VIOLET} />
        </View>
      ) : !conTabla ? (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>¿Seguro? Con la lista desordenada cuesta saberlo.</Text>
          <BotonMarca texto="Ordenar en una tabla" icono="grid" onPress={verTabla} />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <TablaHoras columnas={['f']} resaltar={[2]} pie={{ f: '20' }} />
          <Resultado
            texto={`${prediccion === 1 ? 'Acertaste.' : 'Era 2 horas.'} Con la tabla se ve al instante: 2 horas, con 7 estudiantes. La tabla cuenta cuántas veces aparece cada respuesta.`}
          />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: contar (frecuencia absoluta) ────────────────────────────────────────────────

export function EscenaContarFrecuencia({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [contadas, setContadas] = useState<number[]>(acertado ? RESPUESTAS.map((_, i) => i) : []);
  const [fase, setFase] = useState<'contar' | 'total' | 'listo'>(acertado ? 'listo' : 'contar');
  const conteo = HORAS.map((h) => contadas.filter((i) => RESPUESTAS[i] === h).length);

  const tocar = (i: number) => {
    const nuevas = [...contadas, i];
    setContadas(nuevas);
    if (nuevas.length === RESPUESTAS.length) setFase('total');
  };

  const responder = (i: number) => {
    if (i === 0) return onError('5 son las filas (0 a 4 horas). Suma las f: cada estudiante está contado una vez.');
    if (i === 2) return onError('Suma toda la columna f: 1 + 3 + 7 + 5 + 4.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Lista contadas={contadas} onTocar={fase === 'contar' ? tocar : undefined} />
      {fase === 'contar' && (
        <Text style={styles.consigna}>
          Toca cada respuesta para anotarla en su fila. Van {contadas.length} de {RESPUESTAS.length}.
        </Text>
      )}
      <View style={styles.tabla}>
        <View style={styles.filaTabla}>
          <Text style={[styles.celdaCab, styles.colHoras]}>Horas</Text>
          <Text style={[styles.celdaCab, styles.colRayas]}>Conteo</Text>
          <Text style={styles.celdaCab}>f</Text>
        </View>
        {HORAS.map((h, i) => (
          <View key={h} style={styles.filaTabla}>
            <Text style={[styles.celda, styles.colHoras, { color: COLOR_HORA[i] }]}>{h}</Text>
            <View style={[styles.colRayas, styles.rayas]}>
              {Array.from({ length: conteo[i] }, (_, k) => (
                <Animated.View key={k} entering={ZoomIn.duration(160).reduceMotion(RM)} style={[styles.raya, { backgroundColor: COLOR_HORA[i] }]} />
              ))}
            </View>
            <Text style={styles.celda}>{conteo[i]}</Text>
          </View>
        ))}
      </View>

      {fase === 'total' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>La columna f es la frecuencia absoluta: cuántas veces aparece cada respuesta.</Text>
          <Text style={styles.consigna}>¿Cuánto suma la columna f?</Text>
          <Segmentado opciones={['5', '20', '7']} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}
      {fase === 'listo' && <Resultado texto="La suma de f es n = 20: cada estudiante quedó contado una sola vez. Si no da n, falta o sobra alguien." />}
    </Tarjeta>
  );
}

// ─── Paso 2: frecuencia relativa y acumulada ─────────────────────────────────────────────

const PREGUNTAS_FR: { texto: string; opciones: string[]; correcta: number; pistas: Record<number, string>; ok: string }[] = [
  {
    texto: 'fr = f ÷ 20. ¿Cuál es la fr de 2 horas?',
    opciones: ['7%', '35%', '70%'],
    correcta: 1,
    pistas: { 0: '7 es la f. La fr compara con el total: 7 ÷ 20.', 2: '7 ÷ 20 = 0,35. En porcentaje: 35%.' },
    ok: 'fr(2 h) = 7 ÷ 20 = 0,35 = 35%.',
  },
  {
    texto: 'F suma las f hacia abajo, desde la primera fila. ¿Cuál es la F de 2 horas?',
    opciones: ['7', '16', '11'],
    correcta: 2,
    pistas: { 0: 'Esa es solo la f de 2 horas. F suma también las filas de arriba: 1 + 3 + 7.', 1: '16 es la F de 3 horas. Para 2 horas: 1 + 3 + 7.' },
    ok: 'F(2 h) = 1 + 3 + 7 = 11: once estudiantes estudian 2 horas o menos.',
  },
  {
    texto: 'Con la tabla completa: ¿cuántos estudiantes estudian 3 horas o más?',
    opciones: ['9', '16', '5'],
    correcta: 0,
    pistas: { 1: '16 son los que estudian 3 horas o menos. «O más» es el resto: 20 − F(2 h).', 2: '5 son solo los de 3 horas. Faltan los de 4.' },
    ok: '3 horas o más = 20 − 11 = 9 (o 5 + 4).',
  },
];

export function EscenaRelativaAcumulada({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? PREGUNTAS_FR.length : 0);
  const actual = PREGUNTAS_FR[indice];

  const responder = (i: number) => {
    if (!actual) return;
    if (i !== actual.correcta) return onError(actual.pistas[i] ?? 'Mira la tabla.');
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= PREGUNTAS_FR.length) onCompletado();
  };

  // 0: solo f · 1: fr lista · 2 o más: F lista
  const visible = (c: Columna) => {
    if (c === 'f') return true;
    if (c === 'fr') return indice >= 1;
    return indice >= 2;
  };

  return (
    <Tarjeta logrado={!actual}>
      <TablaHoras
        columnas={['f', 'fr', 'F']}
        visible={visible}
        resaltar={indice === 0 || indice === 1 ? [2] : indice === 2 ? [3, 4] : undefined}
        pie={{ f: '20', fr: '100%' }}
      />
      {actual ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          {indice > 0 && <Text style={styles.aviso}>{PREGUNTAS_FR[indice - 1]?.ok}</Text>}
          <Text style={styles.consigna}>{actual.texto}</Text>
          <Segmentado opciones={actual.opciones} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      ) : (
        <Resultado texto="fr = f ÷ n (las fr suman 100%). F suma las f hacia abajo: la última F es n. «k o menos» se lee en F; «más que k» es n − F." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: promedio desde la tabla ─────────────────────────────────────────────────────

export function EscenaPromedioTabla({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<'metodo' | 'dividir' | 'listo'>(acertado ? 'listo' : 'metodo');

  const metodo = (i: number) => {
    if (i === 0) return onError('Así cada fila cuenta igual, pero 7 estudiantes estudian 2 horas y solo 1 estudia 0. Cada hora se cuenta tantas veces como su f.');
    setFase('dividir');
  };

  const dividir = (i: number) => {
    if (i === 0) return onError('Dividiste por las 5 filas. El promedio es por estudiante: son 20.');
    if (i === 2) return onError('2 sale de promediar las filas sin su f. Usa la suma 48.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <TablaHoras
        columnas={fase === 'metodo' ? ['f'] : ['f', 'xf']}
        pie={fase === 'metodo' ? { f: '20' } : { f: '20', xf: '48' }}
      />
      {fase === 'metodo' && (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>¿Cómo se calcula el promedio de horas del curso?</Text>
          <Segmentado opciones={['(0 + 1 + 2 + 3 + 4) ÷ 5', 'Σ(horas × f) ÷ 20']} elegida={null} onElegir={metodo} color={C_VIOLET} vertical />
        </View>
      )}
      {fase === 'dividir' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Cada fila aporta horas × f: 0 + 3 + 14 + 15 + 16 = 48 horas en total.</Text>
          <Text style={styles.consigna}>¿Cuál es el promedio?</Text>
          <Segmentado opciones={['48 ÷ 5 = 9,6', '48 ÷ 20 = 2,4', '2']} elegida={null} onElegir={dividir} color={C_VIOLET} vertical />
        </Animated.View>
      )}
      {fase === 'listo' && (
        <Resultado texto="Promedio = Σ(horas × f) ÷ n = 48 ÷ 20 = 2,4 horas. El error típico es (0 + 1 + 2 + 3 + 4) ÷ 5 = 2, que ignora las frecuencias." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: leer los gráficos ───────────────────────────────────────────────────────────

const ALTO = 130;

function GraficoBarras({ onTocar, marcada }: { onTocar?: (i: number) => void; marcada?: number | null }) {
  return (
    <View style={styles.graf}>
      <View style={styles.grafZona}>
        {HORAS.map((h, i) => (
          <Pressable
            key={h}
            onPress={onTocar ? () => onTocar(i) : undefined}
            disabled={!onTocar}
            accessibilityRole={onTocar ? 'button' : 'image'}
            accessibilityLabel={`Barra de ${h} horas`}
            style={styles.grafCol}>
            <Text style={styles.grafValor}>{F[i]}</Text>
            <View style={[styles.grafBarra, { height: (F[i] / 7) * ALTO, backgroundColor: COLOR_HORA[i] }, marcada === i && styles.grafBarraSel]} />
          </Pressable>
        ))}
      </View>
      <View style={styles.grafEje}>
        {HORAS.map((h) => (
          <Text key={h} style={styles.grafEjeTxt}>
            {h} h
          </Text>
        ))}
      </View>
    </View>
  );
}

function arco(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
}

function GraficoCircular({ resaltar, conPorcentaje }: { resaltar?: number; conPorcentaje: boolean }) {
  const T = 160;
  const c = T / 2;
  return (
    <View style={styles.tortaFila}>
      <Svg width={T} height={T}>
        {HORAS.map((h, i) => {
          // FA es la frecuencia acumulada: el sector va de FA − f a FA
          const a0 = ((FA[i] - F[i]) / 20) * 2 * Math.PI;
          const a1 = (FA[i] / 20) * 2 * Math.PI;
          const medio = (a0 + a1) / 2;
          return [
            <Path
              key={`p${h}`}
              d={arco(c, c, c - 4, a0, a1)}
              fill={COLOR_HORA[i]}
              stroke={LIENZO}
              strokeWidth={2}
              opacity={resaltar === undefined || resaltar === i ? 1 : 0.35}
            />,
            conPorcentaje && F[i] >= 3 ? (
              <SvgText key={`t${h}`} x={c + 0.6 * c * Math.sin(medio)} y={c - 0.6 * c * Math.cos(medio) + 5} fill={resaltar === undefined || resaltar === i ? '#0f172a' : '#e2e8f0'} fontSize={13} fontWeight="900" textAnchor="middle">
                {FR[i]}
              </SvgText>
            ) : null,
          ];
        })}
      </Svg>
      <View style={styles.leyenda}>
        {HORAS.map((h, i) => (
          <View key={h} style={styles.leyendaFila}>
            <View style={[styles.leyendaColor, { backgroundColor: COLOR_HORA[i] }]} />
            <Text style={styles.leyendaTxt}>{h} h</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function EscenaLeerGraficos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<'moda' | 'diferencia' | 'circular' | 'listo'>(acertado ? 'listo' : 'moda');

  const tocarBarra = (i: number) => {
    if (i !== 2) return onError(`Esa barra llega a ${F[i]}. Busca la más alta.`);
    setFase('diferencia');
  };

  const diferencia = (i: number) => {
    if (i === 1) return onError('7 es la altura de la barra de 2 h. La pregunta es cuántos más que los de 4 h: resta.');
    if (i === 2) return onError('Sumaste las dos barras. «Cuántos más» es una resta: 7 − 4.');
    setFase('circular');
  };

  const circular = (i: number) => {
    if (i === 0) return onError('7 son estudiantes, no porcentaje. En el círculo cada parte es f ÷ 20.');
    if (i === 2) return onError('Ese sector es el de 3 horas. El de 2 horas es el más grande: 7 de 20.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      {(fase === 'moda' || fase === 'diferencia') && (
        <>
          <Text style={styles.pie}>Gráfico de barras · estudiantes por horas de estudio</Text>
          <GraficoBarras onTocar={fase === 'moda' ? tocarBarra : undefined} marcada={fase === 'diferencia' ? 2 : null} />
        </>
      )}
      {fase === 'moda' && <Text style={styles.consigna}>Toca la barra de la respuesta más común (la moda).</Text>}
      {fase === 'diferencia' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>La moda es 2 horas: la barra más alta.</Text>
          <Text style={styles.consigna}>¿Cuántos estudiantes más estudian 2 horas que 4 horas?</Text>
          <Segmentado opciones={['3', '7', '11']} elegida={null} onElegir={diferencia} color={C_VIOLET} />
        </Animated.View>
      )}
      {(fase === 'circular' || fase === 'listo') && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>7 − 4 = 3 estudiantes más.</Text>
          <Text style={styles.pie}>Los mismos datos en un gráfico circular</Text>
          <GraficoCircular resaltar={fase === 'listo' ? 2 : undefined} conPorcentaje={fase === 'listo'} />
          {fase === 'circular' ? (
            <>
              <Text style={styles.consigna}>¿Qué porcentaje del círculo ocupa 2 horas?</Text>
              <Segmentado opciones={['7%', '35%', '25%']} elegida={null} onElegir={circular} color={C_VIOLET} />
            </>
          ) : (
            <Resultado texto="Barras: se comparan cantidades (la más alta es la moda). Circular: cada sector es la fr, y todos suman 100%. 2 horas = 7 ÷ 20 = 35%." />
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 5: ¿qué gráfico conviene? ──────────────────────────────────────────────────────

const TIPOS = ['Barras', 'Circular', 'Línea'];
const CASOS: { texto: string; correcta: number; pista: string }[] = [
  {
    texto: 'La temperatura máxima de cada día de la semana.',
    correcta: 2,
    pista: 'Es un dato que cambia en el tiempo, día a día. Un gráfico que una los puntos muestra si sube o baja.',
  },
  {
    texto: 'En qué se reparte el presupuesto de una familia: arriendo, comida, transporte y otros.',
    correcta: 1,
    pista: 'Son partes de un total (el 100% del presupuesto). Eso se ve como sectores de un círculo.',
  },
  {
    texto: 'Cuántos votos sacó cada candidato a presidente del curso.',
    correcta: 0,
    pista: 'Se comparan cantidades de categorías separadas, una al lado de otra.',
  },
  {
    texto: 'Las ventas de una tienda mes a mes durante un año.',
    correcta: 2,
    pista: 'Cambia en el tiempo, mes a mes: interesa ver la tendencia.',
  },
];

export function EscenaQueGrafico({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? CASOS.length : 0);
  const caso = CASOS[indice];

  const responder = (i: number) => {
    if (!caso) return;
    if (i !== caso.correcta) return onError(caso.pista);
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= CASOS.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!caso}>
      {caso ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>
            Caso {indice + 1} de {CASOS.length}
          </Text>
          {indice > 0 && <Text style={styles.aviso}>{TIPOS[CASOS[indice - 1]?.correcta ?? 0]}, bien.</Text>}
          <View style={styles.enunciado}>
            <Text style={styles.enunciadoTxt}>{caso.texto}</Text>
          </View>
          <Text style={styles.consigna}>¿Qué gráfico conviene?</Text>
          <Segmentado opciones={TIPOS} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      ) : (
        <Resultado texto="Barras para comparar categorías. Circular para partes de un total (100%). Línea para algo que cambia en el tiempo." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre ───────────────────────────────────────────────────────────────────

const REGLAS = [
  { etq: 'f', texto: 'Cuántas veces aparece cada dato. Suman n.' },
  { etq: 'fr', texto: 'f ÷ n. Suman 1 (100%).' },
  { etq: 'F', texto: 'Suma de f hacia abajo: «k o menos».' },
  { etq: 'x̄', texto: 'Σ(dato × f) ÷ n, nunca ÷ filas.' },
];

export function GraficoTablasGraficos() {
  return (
    <View style={styles.cierreWrap}>
      <TablaHoras columnas={['f', 'fr', 'F', 'xf']} pie={{ f: '20', fr: '100%', xf: '48' }} />
      {REGLAS.map((r, i) => (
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

  enunciado: { padding: 12, borderRadius: 14, backgroundColor: '#273449', borderWidth: 1.5, borderColor: '#64748b' },
  enunciadoTxt: { color: '#f8fafc', fontSize: 15, fontWeight: '900', textAlign: 'center', lineHeight: 21 },

  lista: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, padding: 8, borderRadius: 12, backgroundColor: LIENZO },
  resp: { width: 38, height: 38, borderRadius: 9, borderWidth: 1.5, borderColor: '#475569', backgroundColor: '#1e293b', alignItems: 'center', justifyContent: 'center' },
  respTxt: { fontSize: 17, fontWeight: '900' },

  tabla: { padding: 8, borderRadius: 12, backgroundColor: LIENZO, gap: 2 },
  filaTabla: { flexDirection: 'row', alignItems: 'center', minHeight: 30, borderRadius: 6 },
  filaResaltada: { backgroundColor: `${C_ORO}26` },
  filaPie: { borderTopWidth: 1.5, borderTopColor: '#334155', marginTop: 2 },
  celdaCab: { flex: 1, color: colors.textSecondary, fontSize: 12.5, fontWeight: '900', textAlign: 'center' },
  celda: { flex: 1, color: '#f8fafc', fontSize: 15, fontWeight: '900', textAlign: 'center' },
  celdaVacia: { color: colors.textMuted },
  colHoras: { flex: 0.8 },
  colRayas: { flex: 2.4 },
  rayas: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, paddingHorizontal: 4 },
  raya: { width: 4, height: 18, borderRadius: 2 },

  graf: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, gap: 4 },
  grafZona: { height: ALTO + 22, flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  grafCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 3 },
  grafBarra: { width: '100%', borderTopLeftRadius: 6, borderTopRightRadius: 6, borderWidth: 2, borderColor: 'transparent' },
  grafBarraSel: { borderColor: '#ffffff', borderWidth: 3 },
  grafValor: { color: '#f8fafc', fontSize: 14, fontWeight: '900' },
  grafEje: { flexDirection: 'row', gap: 12, borderTopWidth: 1.5, borderTopColor: '#475569', paddingTop: 4 },
  grafEjeTxt: { flex: 1, color: colors.textSecondary, fontSize: 12, fontWeight: '800', textAlign: 'center' },

  tortaFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 10, borderRadius: 12, backgroundColor: LIENZO },
  leyenda: { gap: 5 },
  leyendaFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  leyendaColor: { width: 14, height: 14, borderRadius: 4 },
  leyendaTxt: { color: '#e2e8f0', fontSize: 13, fontWeight: '800' },

  cierreWrap: { width: '100%', gap: 10 },
  reglaFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reglaEtq: { minWidth: 44, paddingVertical: 4, paddingHorizontal: 6, borderRadius: 8, backgroundColor: `${C_VIOLET}22`, alignItems: 'center' },
  reglaEtqTxt: { color: C_VIOLET, fontSize: 14, fontWeight: '900' },
  reglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
});
