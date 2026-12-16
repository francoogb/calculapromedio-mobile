import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInUp, LinearTransition, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import Svg, { Line, Rect } from 'react-native-svg';
import { BotonMarca, EtiquetaSimulacion, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L35 · Distribución binomial con «la tanda de penales»: una jugadora convierte el 80% y patea 3.
 * Una pregunta por momento; la tarea va primero y el resumen al acertar.
 * - Intro: se patea una tanda y se simulan 100 tandas en un histograma (lo más frecuente: 3 goles).
 * - Paso 1: en enunciados tipo PAES se toca la frase que rompe el modelo binomial.
 * - Paso 2: fichas 0,8 / 0,2 bajo cada tiro de ⚽ ⚽ 🧤: un camino vale 0,128.
 * - Paso 3: se mueve la atajada entre los 3 tiros hasta hallar los 3 órdenes: C(3, 2).
 * - Paso 4: P(2) = 3 · 0,128 = 0,384 y P(3) = 0,8³, comparados con la simulación de la intro.
 * - Paso 5: se toca la barra que queda fuera de «al menos 1» y de «a lo más 2» (complemento).
 */

const colors = Colors.dark;
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_VERDE = '#4ade80';
const C_ROJO = '#f87171';
const C_CYAN = '#22d3ee';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;

/** P(X = k) en % para n = 3, p = 0,8 (k = 0…3). */
const TEORIA = [0.8, 9.6, 38.4, 51.2];
/** Resultado fijo de la «simulación» de 100 tandas (cercano a la teoría). */
const SIMULADAS = [1, 10, 37, 52];
const fmt = (x: number) => String(x).replace('.', ',');

/** 100 tandas en orden aleatorio con los totales de SIMULADAS. */
function tandasSimuladas(): number[] {
  const lista = SIMULADAS.flatMap((cant, k) => Array.from({ length: cant }, () => k));
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j]!, lista[i]!];
  }
  return lista;
}

// ─── Piezas visuales ─────────────────────────────────────────────────────────────────────

/** Arco con red, dibujado en SVG. */
function Arco() {
  const lineasV = Array.from({ length: 11 }, (_, i) => 20 + i * 16);
  const lineasH = Array.from({ length: 5 }, (_, i) => 18 + i * 14);
  return (
    <View style={styles.arcoCaja}>
      <Svg width="100%" height="100%" viewBox="0 0 200 92" preserveAspectRatio="xMidYMid meet">
        {lineasV.map((x) => (
          <Line key={`v${x}`} x1={x} y1={10} x2={x} y2={84} stroke="#94a3b8" strokeOpacity={0.35} strokeWidth={1} />
        ))}
        {lineasH.map((y) => (
          <Line key={`h${y}`} x1={12} y1={y} x2={188} y2={y} stroke="#94a3b8" strokeOpacity={0.35} strokeWidth={1} />
        ))}
        <Rect x={8} y={6} width={184} height={6} rx={2} fill="#f8fafc" />
        <Rect x={8} y={6} width={6} height={80} rx={2} fill="#f8fafc" />
        <Rect x={186} y={6} width={6} height={80} rx={2} fill="#f8fafc" />
        <Line x1={0} y1={88} x2={200} y2={88} stroke={C_VERDE} strokeOpacity={0.6} strokeWidth={3} />
      </Svg>
    </View>
  );
}

/** Un tiro de la tanda: gol (pelota verde) o atajada (guante rojo). `null` = por patear. */
function Tiro({ gol, numero, delay = 0 }: { gol: boolean | null; numero: number; delay?: number }) {
  return (
    <View style={styles.tiroCol}>
      <View style={[styles.tiro, gol === true && styles.tiroGol, gol === false && styles.tiroAtajada]}>
        {gol === null ? (
          <Ionicons name="football-outline" size={26} color="#475569" />
        ) : (
          <Animated.View entering={ZoomIn.delay(delay).duration(260).reduceMotion(RM)}>
            <Ionicons name={gol ? 'football' : 'hand-left'} size={28} color={gol ? C_VERDE : C_ROJO} />
          </Animated.View>
        )}
      </View>
      <Text style={styles.tiroNum}>Tiro {numero}</Text>
    </View>
  );
}

/** Histograma de 0 a 3 goles. `valores` en la unidad que se muestre (tandas o %). */
function Histograma({
  valores,
  tope,
  formato = (v) => String(v),
  resaltar = [],
  apagadas = [],
  onTocar,
  pie,
}: {
  valores: number[];
  tope: number;
  formato?: (v: number) => string;
  resaltar?: number[];
  apagadas?: number[];
  onTocar?: (k: number) => void;
  pie: string;
}) {
  return (
    <View style={styles.hist}>
      <View style={styles.histBarras}>
        {valores.map((v, k) => {
          const on = resaltar.includes(k);
          const off = apagadas.includes(k);
          return (
            <Pressable
              key={k}
              onPress={onTocar ? () => onTocar(k) : undefined}
              disabled={!onTocar}
              accessibilityRole={onTocar ? 'button' : 'image'}
              accessibilityLabel={`Barra ${k} ${k === 1 ? 'gol' : 'goles'}`}
              style={({ pressed }) => [styles.histCol, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
              <Text style={[styles.histValor, on && { color: C_ORO }, off && { color: '#64748b' }]}>{formato(v)}</Text>
              <Animated.View
                layout={LinearTransition.duration(140).reduceMotion(RM)}
                style={[
                  styles.histBarra,
                  {
                    height: Math.max(4, (v / tope) * 112),
                    backgroundColor: off ? '#334155' : on ? C_ORO : C_CYAN,
                  },
                  on && { borderWidth: 2, borderColor: '#ffffff' },
                ]}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.histEtqs}>
        {valores.map((_, k) => (
          <Text key={k} style={styles.histEtq}>
            {k}
          </Text>
        ))}
      </View>
      <Text style={styles.pie}>{pie}</Text>
    </View>
  );
}

// ─── Intro: la tanda de penales y 100 tandas simuladas ───────────────────────────────────

const PREG_MEDIA = {
  texto: 'Son 3 tiros con 0,8 de gol cada uno. En promedio, ¿cuántos goles hace por tanda?',
  opciones: ['2', '2,4', '3'],
  correcta: 1,
  pistas: {
    0: 'Ese es el resultado que muchos imaginan. Calcula: 3 tiros × 0,8 de gol cada uno.',
    2: 'Haría 3 solo si nunca fallara. Cada tiro aporta 0,8 de gol en promedio: 3 · 0,8.',
  } as Record<number, string>,
};

export function EscenaPenalesIntro({ onMeta }: { onMeta: () => void }) {
  const [tanda, setTanda] = useState<boolean[] | null>(null);
  const [prediccion, setPrediccion] = useState<number | null>(null);
  const [cuenta, setCuenta] = useState<number[] | null>(null);
  const [media, setMedia] = useState(false);
  const [pista, setPista] = useState<string | null>(null);
  const simulando = !!cuenta && cuenta.reduce((a, b) => a + b, 0) < 100;
  const reloj = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (reloj.current) clearInterval(reloj.current);
  }, []);

  // Una primera tanda de 0 goles (0,8% de probabilidad) confundiría al empezar: se repite
  const patear = () => {
    let t = [false, false, false];
    while (!t.some(Boolean)) t = [0, 1, 2].map(() => Math.random() < 0.8);
    setTanda(t);
  };

  const simular = () => {
    const orden = tandasSimuladas();
    let i = 0;
    setCuenta([0, 0, 0, 0]);
    reloj.current = setInterval(() => {
      const lote = orden.slice(i, i + 4);
      i += 4;
      setCuenta((c) => {
        const n = [...(c ?? [0, 0, 0, 0])];
        lote.forEach((k) => (n[k] = (n[k] ?? 0) + 1));
        return n;
      });
      if (i >= orden.length && reloj.current) clearInterval(reloj.current);
    }, 70);
  };

  const responderMedia = (i: number) => {
    if (i !== PREG_MEDIA.correcta) return setPista(PREG_MEDIA.pistas[i] ?? null);
    setPista(null);
    setMedia(true);
    onMeta();
  };

  const goles = tanda?.filter(Boolean).length ?? 0;
  const simulado = !!cuenta && !simulando;

  return (
    <Tarjeta logrado={media}>
      <View style={styles.chipFila}>
        <View style={styles.chip}>
          <Ionicons name="person" size={14} color={C_CYAN} />
          <Text style={styles.chipTxt}>Convierte el 80% de sus penales</Text>
        </View>
      </View>
      <Arco />
      <View style={styles.tiros}>
        {[0, 1, 2].map((i) => (
          <Tiro key={i} numero={i + 1} gol={tanda ? tanda[i]! : null} delay={i * 260} />
        ))}
      </View>

      {!tanda && <BotonMarca texto="Patear la tanda" icono="football" onPress={patear} />}

      {tanda && prediccion === null && (
        <Animated.View entering={FadeIn.delay(800).duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>
            Esta tanda: {goles} {goles === 1 ? 'gol' : 'goles'} de 3.
          </Text>
          <Text style={styles.consigna}>Si pateara 100 tandas, ¿qué resultado saldría más veces?</Text>
          <Segmentado opciones={['2 goles', '3 goles']} elegida={null} onElegir={(i) => setPrediccion(i + 2)} color={C_VIOLET} />
        </Animated.View>
      )}

      {prediccion !== null && !cuenta && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Tu apuesta: {prediccion} goles. Compruébalo.</Text>
          <BotonMarca texto="Simular 100 tandas" icono="play" onPress={simular} />
        </Animated.View>
      )}

      {cuenta && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <EtiquetaSimulacion texto="Simulación de 100 tandas" />
          <Histograma valores={cuenta} tope={60} resaltar={simulado ? [3] : []} pie="Goles por tanda · cantidad de tandas" />
          {simulado && (
            <Text style={styles.aviso}>
              {prediccion === 3
                ? '¡Bien! Lo más frecuente fueron 3 goles: 52 de 100 tandas.'
                : 'Sorpresa: lo más frecuente fueron 3 goles (52 tandas), no 2 (37).'}
            </Text>
          )}
        </Animated.View>
      )}

      {simulado && !media && (
        <Animated.View entering={FadeIn.delay(300).duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{PREG_MEDIA.texto}</Text>
          <Segmentado opciones={PREG_MEDIA.opciones} elegida={null} onElegir={responderMedia} color={C_VIOLET} />
          {pista && <Text style={styles.pistaTxt}>{pista}</Text>}
        </Animated.View>
      )}

      {media && (
        <Resultado texto="En promedio hace μ = n · p = 3 · 0,8 = 2,4 goles, pero lo más frecuente es 3. La distribución binomial calcula la probabilidad exacta de cada barra sin simular." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: la frase que rompe el modelo ────────────────────────────────────────────────

type Trozo = { t: string; rompe?: boolean };
const SITUACIONES: { trozos: Trozo[]; binomial: boolean; porque: string; pista: string }[] = [
  {
    trozos: [{ t: 'Se sacan 3 bolitas' }, { t: 'de una urna con 4 rojas y 6 azules,' }, { t: 'sin devolverlas,', rompe: true }, { t: 'y se cuentan las rojas.' }],
    binomial: false,
    porque: 'Sin devolver, la urna cambia: p deja de ser 4/10 en la 2.ª extracción.',
    pista: 'Busca lo que hace que la probabilidad de roja cambie de una extracción a otra.',
  },
  {
    trozos: [{ t: 'Una jugadora patea penales' }, { t: 'hasta fallar uno', rompe: true }, { t: 'y se cuentan sus goles.' }],
    binomial: false,
    porque: '«Hasta fallar» no fija n: no se sabe de antemano cuántos tiros habrá.',
    pista: '¿Se sabe antes de empezar cuántos penales va a patear?',
  },
  {
    trozos: [{ t: 'Se lanza un dado 5 veces' }, { t: 'y se anota' }, { t: 'qué número sale', rompe: true }, { t: 'cada vez.' }],
    binomial: false,
    porque: 'Anotar el número da 6 resultados por lanzamiento, no «éxito» o «fracaso».',
    pista: 'Fíjate en lo que se anota: ¿cada lanzamiento termina en solo dos resultados?',
  },
  {
    trozos: [{ t: 'Una jugadora que convierte el 80%' }, { t: 'patea 3 penales' }, { t: 'y se cuentan sus goles.' }],
    binomial: true,
    porque: 'Es binomial: n = 3, gol o atajada, p = 0,8 en cada tiro e independientes.',
    pista: 'Revisa: ¿n fijo? ¿dos resultados? ¿p constante? Si se cumple todo, ninguna frase lo rompe.',
  },
];

export function EscenaFraseRompe({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? SITUACIONES.length : 0);
  const [resuelta, setResuelta] = useState(false);
  const sit = SITUACIONES[indice];

  const tocar = (tr: Trozo) => {
    if (!sit || resuelta) return;
    if (!tr.rompe) return onError(sit.binomial ? sit.pista : `«${tr.t}» no rompe el modelo. ${sit.pista}`);
    setResuelta(true);
  };

  const esBinomial = () => {
    if (!sit || resuelta) return;
    if (!sit.binomial) return onError(`Hay una frase que lo rompe. ${sit.pista}`);
    setResuelta(true);
  };

  const seguir = () => {
    const sig = indice + 1;
    setIndice(sig);
    setResuelta(false);
    if (sig >= SITUACIONES.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!sit}>
      {sit ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>
            Enunciado {indice + 1} de {SITUACIONES.length} · ¿Se puede usar la binomial?
          </Text>
          <View style={styles.enunciado}>
            {sit.trozos.map((tr) => {
              const marcado = resuelta && tr.rompe;
              return (
                <Pressable
                  key={tr.t}
                  onPress={() => tocar(tr)}
                  disabled={resuelta}
                  accessibilityRole="button"
                  accessibilityLabel={`Frase: ${tr.t}`}
                  style={({ pressed }) => [styles.trozo, marcado && styles.trozoRompe, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                  <Text style={[styles.trozoTxt, marcado && { color: '#ffffff' }]}>{tr.t}</Text>
                </Pressable>
              );
            })}
          </View>
          {!resuelta ? (
            <>
              <Text style={styles.consigna}>Toca la frase que rompe el modelo binomial.</Text>
              <Pressable
                onPress={esBinomial}
                accessibilityRole="button"
                accessibilityLabel="Ninguna: es binomial"
                style={({ pressed }) => [styles.botonOk, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Ionicons name="checkmark-done" size={18} color={C_VERDE} />
                <Text style={styles.botonOkTxt}>Ninguna: es binomial</Text>
              </Pressable>
            </>
          ) : (
            <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
              <Text style={styles.aviso}>{sit.porque}</Text>
              <BotonMarca
                texto={indice + 1 < SITUACIONES.length ? 'Siguiente enunciado' : 'Terminar'}
                icono="arrow-forward"
                compacto
                onPress={seguir}
              />
            </Animated.View>
          )}
        </Animated.View>
      ) : (
        <Resultado texto="Binomial necesita n fijo, dos resultados, p constante e intentos independientes. En la PAES lo rompen frases como «sin devolver», «hasta que» o «qué número sale»." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: un camino (fichas bajo cada tiro) ───────────────────────────────────────────

const CAMINO = [true, true, false];
const FICHAS = ['0,8', '0,2'];

export function EscenaFichasCamino({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [puestas, setPuestas] = useState<(string | null)[]>(acertado ? ['0,8', '0,8', '0,2'] : [null, null, null]);
  const [ficha, setFicha] = useState<string | null>(null);
  const [listo, setListo] = useState(acertado);
  const llenas = puestas.every(Boolean);

  const poner = (i: number) => {
    if (puestas[i] || llenas) return;
    if (!ficha) return onError('Primero elige una ficha, 0,8 o 0,2, y luego toca el tiro.');
    const correcta = CAMINO[i] ? '0,8' : '0,2';
    if (ficha !== correcta) {
      return onError(CAMINO[i] ? 'Ese tiro fue gol: la probabilidad de gol es 0,8.' : 'Ese tiro fue atajada: si el gol es 0,8, fallar es 1 − 0,8 = 0,2.');
    }
    setPuestas(puestas.map((p, j) => (j === i ? ficha : p)));
  };

  const operar = (i: number) => {
    if (i === 1) return onError('Pasan los tres tiros a la vez: gol «y» gol «y» atajada. En probabilidad, «y» multiplica.');
    if (i === 2) return onError('0,8 · 0,8 deja fuera la atajada. También tiene su probabilidad: 0,2.');
    setListo(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={listo}>
      <Text style={styles.pie}>Una tanda posible: gol, gol, atajada</Text>
      <View style={styles.tiros}>
        {CAMINO.map((gol, i) => (
          <View key={i} style={styles.tiroCol}>
            <Tiro gol={gol} numero={i + 1} />
            <Pressable
              onPress={() => poner(i)}
              disabled={!!puestas[i]}
              accessibilityRole="button"
              accessibilityLabel={`Casilla del tiro ${i + 1}`}
              style={({ pressed }) => [styles.ranura, puestas[i] && styles.ranuraLlena, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
              {puestas[i] ? (
                <Animated.Text entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.ranuraTxt}>
                  {puestas[i]}
                </Animated.Text>
              ) : (
                <Text style={styles.ranuraVacia}>?</Text>
              )}
            </Pressable>
          </View>
        ))}
      </View>

      {!llenas && (
        <View style={styles.bloque}>
          <View style={styles.fichas}>
            {FICHAS.map((f) => (
              <Pressable
                key={f}
                onPress={() => setFicha(f)}
                accessibilityRole="button"
                accessibilityState={{ selected: ficha === f }}
                accessibilityLabel={`Ficha ${f}`}
                style={({ pressed }) => [styles.ficha, ficha === f && styles.fichaOn, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
                <Text style={styles.fichaTxt}>{f}</Text>
                <Text style={styles.fichaSub}>{f === '0,8' ? 'gol' : 'atajada'}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.consigna}>Elige una ficha y ponla bajo cada tiro.</Text>
        </View>
      )}

      {llenas && !listo && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>¿Cuál es la probabilidad de esta tanda completa?</Text>
          <Segmentado
            opciones={['0,8 · 0,8 · 0,2 = 0,128', '0,8 + 0,8 + 0,2 = 1,8', '0,8 · 0,8 = 0,64']}
            elegida={null}
            onElegir={operar}
            color={C_VIOLET}
            vertical
          />
        </Animated.View>
      )}

      {listo && <Resultado texto="Un camino con 2 goles y 1 atajada vale 0,8² · 0,2 = 0,128. Pero no es la única forma de hacer 2 goles." />}
    </Tarjeta>
  );
}

// ─── Paso 3: mover la atajada ────────────────────────────────────────────────────────────

const ORDENES = ['GGA', 'GAG', 'AGG'];

export function EscenaMoverAtajada({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [atajada, setAtajada] = useState(2);
  const [hallados, setHallados] = useState<string[]>(acertado ? ORDENES : ['GGA']);
  const [listo, setListo] = useState(acertado);
  const completos = hallados.length === ORDENES.length;

  const mover = (i: number) => {
    if (completos) return;
    const orden = [0, 1, 2].map((j) => (j === i ? 'A' : 'G')).join('');
    setAtajada(i);
    if (hallados.includes(orden)) return onError('Ese orden ya está anotado. Pon la atajada en otro tiro.');
    setHallados([...hallados, orden]);
  };

  const calculo = (i: number) => {
    if (i === 1) return onError('3 · 2 contaría con orden entre los goles, pero los dos goles son iguales. Es elegir cuáles 2 de 3 tiros son gol.');
    if (i === 2) return onError('2³ = 8 son todas las tandas posibles. Solo cuentan las que tienen 2 goles.');
    setListo(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={listo}>
      <Text style={styles.pie}>2 goles y 1 atajada: ¿en qué tiro puede estar la atajada?</Text>
      <View style={styles.tiros}>
        {[0, 1, 2].map((i) => (
          <Pressable
            key={i}
            onPress={() => mover(i)}
            disabled={completos}
            accessibilityRole="button"
            accessibilityLabel={`Atajada en el tiro ${i + 1}`}
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.93 : 1 }] })}>
            <Tiro key={`${i}-${atajada}`} gol={i !== atajada} numero={i + 1} />
          </Pressable>
        ))}
      </View>

      <View style={styles.lista}>
        {hallados.map((o) => (
          <Animated.View key={o} entering={FadeInUp.duration(240).reduceMotion(RM)} style={styles.listaFila}>
            <View style={styles.listaOrden} accessibilityLabel={o.split('').map((c) => (c === 'G' ? 'gol' : 'atajada')).join(', ')}>
              {o.split('').map((c, j) => (
                <Ionicons key={j} name={c === 'G' ? 'football' : 'hand-left'} size={20} color={c === 'G' ? C_VERDE : C_ROJO} />
              ))}
            </View>
            <Text style={styles.listaProb}>0,8 · 0,8 · 0,2 = 0,128</Text>
          </Animated.View>
        ))}
      </View>
      <Text style={styles.contador}>
        Órdenes con 2 goles: <Text style={{ color: C_ORO }}>{hallados.length}</Text>
      </Text>

      {!completos && <Text style={styles.consigna}>Toca otro tiro para mover la atajada y anotar un orden nuevo.</Text>}

      {completos && !listo && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Son 3. ¿Qué cálculo de combinatoria da 3?</Text>
          <Segmentado opciones={['C(3, 2) = 3', '3 · 2 = 6', '2³ = 8']} elegida={null} onElegir={calculo} color={C_VIOLET} vertical />
        </Animated.View>
      )}

      {listo && <Resultado texto="C(3, 2) = 3 caminos: elegir cuáles 2 de los 3 tiros son gol. Todos valen lo mismo, 0,128." />}
    </Tarjeta>
  );
}

// ─── Paso 4: la fórmula contra la simulación ─────────────────────────────────────────────

const PREG_FORMULA = [
  {
    texto: '3 caminos de 0,128 cada uno. ¿Cuánto es P(2 goles)?',
    opciones: ['0,128', '3 · 0,128 = 0,384', '0,128 ÷ 3'],
    correcta: 1,
    pistas: { 0: 'Ese es un solo camino. Hay 3, todos con 0,128.', 2: 'Los caminos se suman: 0,128 + 0,128 + 0,128.' } as Record<number, string>,
  },
  {
    texto: 'Y P(3 goles), ¿cuánto es?',
    opciones: ['0,8³ = 0,512', '3 · 0,8 = 2,4', '0,8'],
    correcta: 0,
    pistas: {
      1: '2,4 es el promedio de goles. Una probabilidad no pasa de 1: hay un solo camino, gol-gol-gol.',
      2: '0,8 es un solo tiro. Tienen que entrar los tres: 0,8 · 0,8 · 0,8.',
    } as Record<number, string>,
  },
];

export function EscenaFormulaSimulador({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? PREG_FORMULA.length : 0);
  const preg = PREG_FORMULA[indice];

  const responder = (i: number) => {
    if (!preg) return;
    if (i !== preg.correcta) return onError(preg.pistas[i] ?? 'Revisa el cálculo.');
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= PREG_FORMULA.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!preg}>
      <View style={styles.cuenta}>
        <Text style={styles.cuentaSub}>P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ</Text>
        <Text style={styles.cuentaTxt}>caminos × probabilidad de uno</Text>
      </View>

      {indice >= 1 && <Text style={styles.aviso}>P(2 goles) = C(3, 2) · 0,8² · 0,2 = 0,384</Text>}

      {preg ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{preg.texto}</Text>
          <Segmentado opciones={preg.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>P(3 goles) = 0,8³ = 0,512</Text>
          <View style={styles.comparar}>
            <View style={styles.compararCol}>
              <Text style={styles.compararTit}>Teoría (%)</Text>
              <Histograma valores={TEORIA} tope={60} formato={fmt} resaltar={[2, 3]} pie="P(X = k)" />
            </View>
            <View style={styles.compararCol}>
              <Text style={styles.compararTit}>Simulación</Text>
              <Histograma valores={SIMULADAS} tope={60} resaltar={[2, 3]} pie="de 100 tandas" />
            </View>
          </View>
          <Resultado texto="La fórmula predice 38,4% y 51,2%; la simulación dio 37 y 52 de 100. Por eso lo más frecuente es 3 goles: un solo camino, pero muy probable." />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 5: lo que queda fuera (complemento) ────────────────────────────────────────────

const METAS: { texto: string; fuera: number; pistaFuera: string; opciones: string[]; correcta: number; pistas: Record<number, string>; ok: string }[] = [
  {
    texto: '«Al menos 1 gol»: toca la barra que queda FUERA.',
    fuera: 0,
    pistaFuera: '«Al menos 1» es 1, 2 o 3 goles. ¿Cuál es la única que no entra?',
    opciones: ['1 − 0,008 = 0,992', '0,096', '1 − 0,512 = 0,488'],
    correcta: 0,
    pistas: { 1: '0,096 es solo «exactamente 1». «Al menos 1» suma 1, 2 y 3 goles.', 2: 'Le restaste P(3). Lo que queda fuera es 0 goles: 0,2³ = 0,008.' },
    ok: 'P(al menos 1) = 1 − P(0) = 1 − 0,2³ = 0,992.',
  },
  {
    texto: '«A lo más 2 goles»: toca la barra que queda FUERA.',
    fuera: 3,
    pistaFuera: '«A lo más 2» es 0, 1 o 2 goles. ¿Cuál no entra?',
    opciones: ['0,384', '1 − 0,512 = 0,488', '1 − 0,008 = 0,992'],
    correcta: 1,
    pistas: { 0: '0,384 es solo «exactamente 2». «A lo más 2» incluye también 0 y 1.', 2: 'Eso es «al menos 1». Ahora lo que queda fuera es 3 goles.' },
    ok: 'P(a lo más 2) = 1 − P(3) = 1 − 0,512 = 0,488.',
  },
];

export function EscenaAlMenosGol({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? METAS.length : 0);
  const [marcada, setMarcada] = useState(false);
  const meta = METAS[indice];

  const tocar = (k: number) => {
    if (!meta || marcada) return;
    if (k !== meta.fuera) return onError(meta.pistaFuera);
    setMarcada(true);
  };

  const responder = (i: number) => {
    if (!meta) return;
    if (i !== meta.correcta) return onError(meta.pistas[i] ?? 'Resta de 1 la barra que quedó fuera.');
    const sig = indice + 1;
    setIndice(sig);
    setMarcada(false);
    if (sig >= METAS.length) onCompletado();
  };

  const dentro = meta ? [0, 1, 2, 3].filter((k) => k !== meta.fuera) : [];

  return (
    <Tarjeta logrado={!meta}>
      {indice > 0 && <Text style={styles.aviso}>{METAS[indice - 1]?.ok}</Text>}
      {meta ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{meta.texto}</Text>
          <Histograma
            valores={TEORIA}
            tope={60}
            formato={fmt}
            resaltar={marcada ? dentro : []}
            apagadas={marcada ? [meta.fuera] : []}
            onTocar={!marcada ? tocar : undefined}
            pie="Goles · P(X = k) en % (0,8% = 0,008)"
          />
          {marcada && (
            <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
              <Text style={styles.aviso}>Entran todas las demás: es más rápido restar la de afuera.</Text>
              <Text style={styles.consigna}>¿Cuánto vale?</Text>
              <Segmentado opciones={meta.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
            </Animated.View>
          )}
        </Animated.View>
      ) : (
        <Resultado texto="Cuando entran casi todas las barras, resta de 1 las que quedan fuera. «Al menos 1» = 1 − P(0) = 1 − (1 − p)ⁿ." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre ───────────────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { etq: '¿Binomial?', texto: 'n fijo, 2 resultados, p constante, independientes.' },
  { etq: 'C(n, k)', texto: 'Cuántos caminos tienen k éxitos: C(3, 2) = 3.' },
  { etq: 'μ = n · p', texto: 'Éxitos esperados: 3 · 0,8 = 2,4 goles.' },
  { etq: 'Al menos 1', texto: '1 − P(0) = 1 − (1 − p)ⁿ.' },
];

export function GraficoDistribucionBinomial() {
  return (
    <View style={styles.cierreWrap}>
      <View style={styles.cuenta}>
        <Text style={styles.cuentaSub}>P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ</Text>
        <Text style={styles.cuentaTxt}>caminos × probabilidad de uno</Text>
      </View>
      <Histograma valores={TEORIA} tope={60} formato={fmt} resaltar={[3]} pie="3 penales con p = 0,8 · P(X = k) en %" />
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
  pistaTxt: { color: '#fca5a5', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  contador: { color: '#e2e8f0', fontSize: 14, fontWeight: '900', textAlign: 'center' },

  chipFila: { flexDirection: 'row', justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: `${C_CYAN}1a`,
    borderWidth: 1,
    borderColor: `${C_CYAN}55`,
  },
  chipTxt: { color: '#e0f2fe', fontSize: 12.5, fontWeight: '800' },

  arcoCaja: { width: '100%', aspectRatio: 200 / 92, borderRadius: 12, backgroundColor: '#0f2a1e', overflow: 'hidden' },
  tiros: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  tiroCol: { alignItems: 'center', gap: 6 },
  tiro: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: '#475569',
    borderStyle: 'dashed',
    backgroundColor: LIENZO,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tiroGol: { borderStyle: 'solid', borderColor: C_VERDE, backgroundColor: `${C_VERDE}1f` },
  tiroAtajada: { borderStyle: 'solid', borderColor: C_ROJO, backgroundColor: `${C_ROJO}1f` },
  tiroNum: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },

  hist: { gap: 4, padding: 10, borderRadius: 12, backgroundColor: LIENZO },
  histBarras: { height: 138, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  histCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 3 },
  histValor: { color: '#e2e8f0', fontSize: 12, fontWeight: '900' },
  histBarra: { alignSelf: 'stretch', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  histEtqs: { flexDirection: 'row', gap: 8 },
  histEtq: { flex: 1, color: '#f8fafc', fontSize: 14, fontWeight: '900', textAlign: 'center' },

  enunciado: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#64748b',
  },
  trozo: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#64748b',
    borderStyle: 'dashed',
    backgroundColor: LIENZO,
  },
  trozoRompe: { borderStyle: 'solid', borderColor: C_ROJO, backgroundColor: '#b91c1c' },
  trozoTxt: { color: '#f8fafc', fontSize: 14, fontWeight: '800' },
  botonOk: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C_VERDE,
    backgroundColor: `${C_VERDE}14`,
  },
  botonOkTxt: { color: '#f8fafc', fontSize: 14, fontWeight: '900' },

  ranura: {
    width: 62,
    height: 40,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#64748b',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ranuraLlena: { borderStyle: 'solid', borderColor: C_ORO, backgroundColor: `${C_ORO}22` },
  ranuraTxt: { color: '#f8fafc', fontSize: 16, fontWeight: '900' },
  ranuraVacia: { color: '#64748b', fontSize: 16, fontWeight: '900' },
  fichas: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  ficha: {
    width: 92,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#475569',
    backgroundColor: LIENZO,
    alignItems: 'center',
  },
  fichaOn: { borderColor: C_ORO, backgroundColor: `${C_ORO}22` },
  fichaTxt: { color: '#f8fafc', fontSize: 18, fontWeight: '900' },
  fichaSub: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },

  lista: { gap: 6 },
  listaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: LIENZO,
    borderWidth: 1,
    borderColor: '#334155',
  },
  listaOrden: { flexDirection: 'row', gap: 8 },
  listaProb: { color: '#e2e8f0', fontSize: 13, fontWeight: '800' },

  comparar: { flexDirection: 'row', gap: 8 },
  compararCol: { flex: 1, gap: 4 },
  compararTit: { color: '#e2e8f0', fontSize: 13, fontWeight: '900', textAlign: 'center' },

  cuenta: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, alignItems: 'center', gap: 4 },
  cuentaSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cuentaTxt: { color: '#f8fafc', fontSize: 16, fontWeight: '900', textAlign: 'center' },

  cierreWrap: { width: '100%', gap: 10 },
  reglaFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reglaEtq: { minWidth: 76, paddingVertical: 4, paddingHorizontal: 6, borderRadius: 8, backgroundColor: `${C_VIOLET}22`, alignItems: 'center' },
  reglaEtqTxt: { color: C_VIOLET, fontSize: 12, fontWeight: '900' },
  reglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
});
