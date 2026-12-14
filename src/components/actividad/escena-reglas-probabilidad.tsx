import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L55 · Reglas de probabilidad: «La máquina de chicles», con las herramientas de la PAES.
 * - Intro: se saca un chicle rojo y se elige devolverlo o comerlo; P(2.º rojo) queda en 3/5 o baja a 2/4.
 * - Paso 1: mazo de enunciados; cada tarjeta se desliza a «o → sumo» (izquierda) o «y → multiplico» (derecha).
 * - Paso 2: naipe de 12 cartas; se tocan las que son corazón o figura y se completa 4/12 + 6/12 − ?/12.
 * - Paso 3: árbol de dos extracciones con reposición; se ponen las fracciones en las ramas y se multiplica el camino.
 * - Paso 4: el mismo árbol sin reposición: las ramas del 2.º nivel cambian; «distinto color» suma dos caminos.
 */

const colors = Colors.dark;
const C_ROJO = '#f87171';
const C_AZUL = '#38bdf8';
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_OK = '#4ade80';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;
const RESORTE = { duration: 380, dampingRatio: 0.75, reduceMotion: RM };

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

const pct = (n: number, d: number) => `${Math.round((n / d) * 100)}%`;

// ─── Máquina de chicles (intro) ──────────────────────────────────────────────────────────

function Chicle({ color, lado = 22 }: { color: 'rojo' | 'azul'; lado?: number }) {
  return (
    <View style={[styles.chicle, { width: lado, height: lado, borderRadius: lado / 2 }, color === 'rojo' ? styles.chicleRojo : styles.chicleAzul]}>
      <View style={styles.chicleBrillo} />
    </View>
  );
}

function Maquina({ rojos, azules }: { rojos: number; azules: number }) {
  return (
    <View style={styles.maquina} accessibilityLabel={`Máquina con ${rojos} chicles rojos y ${azules} azules`}>
      <View style={styles.globo}>
        {Array.from({ length: rojos }, (_, i) => (
          <Animated.View key={`r${i}`} entering={ZoomIn.duration(200).reduceMotion(RM)}>
            <Chicle color="rojo" />
          </Animated.View>
        ))}
        {Array.from({ length: azules }, (_, i) => (
          <Chicle key={`a${i}`} color="azul" />
        ))}
      </View>
      <View style={styles.base}>
        <View style={styles.ranuraMaquina} />
      </View>
      <Text style={styles.maquinaCuenta}>
        <Text style={{ color: C_ROJO }}>{rojos} rojos</Text> · <Text style={{ color: C_AZUL }}>{azules} azules</Text>
      </Text>
    </View>
  );
}

function BarraP({ etiqueta, n, d }: { etiqueta: string; n: number; d: number }) {
  const avance = useSharedValue(0);
  useEffect(() => {
    avance.set(withTiming(n / d, { duration: 600, reduceMotion: RM }));
  }, [avance, n, d]);
  const estilo = useAnimatedStyle(() => ({ width: `${avance.get() * 100}%` }));
  return (
    <View style={styles.barraBloque}>
      <Text style={styles.barraEtq}>
        {etiqueta}: <Text style={{ color: C_ROJO }}>{n}/{d}</Text> = {pct(n, d)}
      </Text>
      <View style={styles.barra}>
        <Animated.View style={[styles.barraRelleno, estilo]} />
      </View>
    </View>
  );
}

type Camino = 'devolver' | 'comer';

export function EscenaChiclesIntro({ onMeta }: { onMeta: () => void }) {
  const [sacado, setSacado] = useState(false);
  const [camino, setCamino] = useState<Camino | null>(null);
  const [probados, setProbados] = useState<Camino[]>([]);
  const ambos = probados.length === 2;

  const elegir = (c: Camino) => {
    setCamino(c);
    const nuevos = probados.includes(c) ? probados : [...probados, c];
    setProbados(nuevos);
    if (nuevos.length === 2 && probados.length < 2) onMeta();
  };

  const reiniciar = () => {
    setSacado(false);
    setCamino(null);
  };

  const rojos = !sacado || camino === 'devolver' ? 3 : 2;

  return (
    <Tarjeta logrado={ambos}>
      <Text style={styles.consigna}>Vas a sacar dos chicles, uno después del otro.</Text>
      <View style={styles.maquinaFila}>
        <Maquina rojos={rojos} azules={2} />
        <View style={styles.mano}>
          {sacado && camino !== 'devolver' ? (
            <Animated.View entering={ZoomIn.duration(240).reduceMotion(RM)} style={styles.manoChicle}>
              <Chicle color="rojo" lado={34} />
              <Text style={styles.pie}>{camino === 'comer' ? 'Te lo comiste' : 'Salió rojo'}</Text>
            </Animated.View>
          ) : (
            <Text style={styles.pie}>{camino === 'devolver' ? 'Lo devolviste' : 'Tu mano'}</Text>
          )}
        </View>
      </View>

      {!sacado ? (
        <BotonMarca texto="Sacar el primer chicle" icono="hand-left" onPress={() => setSacado(true)} />
      ) : camino === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>Salió rojo. ¿Qué haces con él?</Text>
          <Segmentado opciones={['Devolverlo', 'Comérmelo']} elegida={null} onElegir={(i) => elegir(i === 0 ? 'devolver' : 'comer')} color={C_VIOLET} />
        </View>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <BarraP etiqueta="Que el segundo sea rojo" n={rojos} d={rojos + 2} />
          {ambos ? (
            <Text style={styles.aviso}>Devuelto: 3/5 = 60%. Comido: 2/4 = 50%. Lo que pasa con el primero cambia al segundo.</Text>
          ) : (
            <BotonMarca texto="Probar el otro camino" icono="refresh" onPress={reiniciar} />
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: ¿sumo o multiplico? (mazo de tarjetas que se deslizan) ──────────────────────

type Buzon = 'o' | 'y';
const ENUNCIADOS: { texto: string; buzon: Buzon; pista: string }[] = [
  { texto: 'Sacar un as o un corazón de un naipe', buzon: 'o', pista: '«As o corazón»: sirve cualquiera de los dos. Es una «o»: se suma.' },
  { texto: 'Lanzar un dado dos veces y obtener 6 las dos veces', buzon: 'y', pista: 'Tienen que pasar las dos cosas: 6 en el primero y 6 en el segundo. Es una «y»: se multiplica.' },
  { texto: 'Elegir a alguien que juegue fútbol o básquetbol', buzon: 'o', pista: 'Basta con que juegue uno de los dos deportes. Es una «o»: se suma.' },
  { texto: 'Lanzar dos monedas y que ambas salgan cara', buzon: 'y', pista: '«Ambas» significa la primera y la segunda. Es una «y»: se multiplica.' },
];
const UMBRAL = 70;

export function EscenaSumoMultiplico({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? ENUNCIADOS.length : 0);
  const [hechas, setHechas] = useState<Buzon[]>(acertado ? ENUNCIADOS.map((e) => e.buzon) : []);
  const tx = useSharedValue(0);
  const sx = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();
  // Evita clasificar dos veces la misma tarjeta mientras sale volando
  const saliendo = useSharedValue(false);

  const actual = ENUNCIADOS[indice];
  const terminado = indice >= ENUNCIADOS.length;

  const clasificar = (b: Buzon) => {
    if (!actual || saliendo.get()) return;
    if (b !== actual.buzon) {
      // La tarjeta vuelve al centro con un pequeño rebote
      tx.set(withSequence(withTiming(b === 'o' ? -18 : 18, { duration: 90, reduceMotion: RM }), withSpring(0, RESORTE)));
      return onError(actual.pista);
    }
    saliendo.set(true);
    tx.set(withTiming(b === 'o' ? -420 : 420, { duration: 220, reduceMotion: RM }));
    setTimeout(() => {
      saliendo.set(false);
      tx.set(0);
      const sig = indice + 1;
      setHechas((h) => [...h, b]);
      setIndice(sig);
      if (sig >= ENUNCIADOS.length) onCompletado();
    }, 230);
  };

  const soltar = (dx: number) => {
    if (dx <= -UMBRAL) clasificar('o');
    else if (dx >= UMBRAL) clasificar('y');
    else tx.set(withSpring(0, RESORTE));
  };

  const pan = Gesture.Pan()
    .enabled(!terminado)
    .activeOffsetX([-8, 8])
    .onBegin((e) => {
      sx.set(e.absoluteX);
      scheduleOnRN(bloquearScroll, true);
    })
    .onUpdate((e) => tx.set(e.absoluteX - sx.get()))
    .onEnd((e) => scheduleOnRN(soltar, e.absoluteX - sx.get()))
    .onFinalize(() => scheduleOnRN(bloquearScroll, false));

  const estiloTarjeta = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { rotate: `${tx.get() / 22}deg` }],
  }));
  const estiloO = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, -tx.get() / UMBRAL)) }));
  const estiloY = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, tx.get() / UMBRAL)) }));

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={terminado}>
        {!terminado && actual ? (
          <>
            <Text style={styles.pie}>
              Tarjeta {indice + 1} de {ENUNCIADOS.length} · Deslízala hacia su lado o toca un botón.
            </Text>
            <View style={styles.mesa}>
              <View style={[styles.lado, styles.ladoO]}>
                <Text style={[styles.ladoTxt, { color: C_VIOLET }]}>← «o»{'\n'}sumo</Text>
              </View>
              <View style={[styles.lado, styles.ladoY]}>
                <Text style={[styles.ladoTxt, { color: C_ROJO }]}>«y» →{'\n'}multiplico</Text>
              </View>
              {indice + 1 < ENUNCIADOS.length && <View style={styles.tarjetaDebajo} />}
              <GestureDetector gesture={pan}>
                <Animated.View key={indice} entering={ZoomIn.duration(200).reduceMotion(RM)} style={[styles.tarjetaMazo, estiloTarjeta]}>
                  <Animated.View style={[styles.sello, styles.selloO, estiloO]}>
                    <Text style={[styles.selloTxt, { color: C_VIOLET }]}>SUMO</Text>
                  </Animated.View>
                  <Animated.View style={[styles.sello, styles.selloY, estiloY]}>
                    <Text style={[styles.selloTxt, { color: C_ROJO }]}>MULTIPLICO</Text>
                  </Animated.View>
                  <Text style={styles.tarjetaMazoTxt}>{actual.texto}</Text>
                </Animated.View>
              </GestureDetector>
            </View>
            <View style={styles.botonesMazo}>
              <Pressable
                onPress={() => clasificar('o')}
                accessibilityRole="button"
                accessibilityLabel="Es una o: sumo"
                style={({ pressed }) => [styles.botonMazo, { borderColor: C_VIOLET, transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                <Text style={[styles.botonMazoTxt, { color: C_VIOLET }]}>← «o» sumo</Text>
              </Pressable>
              <Pressable
                onPress={() => clasificar('y')}
                accessibilityRole="button"
                accessibilityLabel="Es una y: multiplico"
                style={({ pressed }) => [styles.botonMazo, { borderColor: C_ROJO, transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                <Text style={[styles.botonMazoTxt, { color: C_ROJO }]}>«y» multiplico →</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View style={styles.bloque}>
            {(['o', 'y'] as Buzon[]).map((b) => (
              <View key={b} style={styles.resumenFila}>
                <Text style={[styles.resumenTag, { color: b === 'o' ? C_VIOLET : C_ROJO }]}>{b === 'o' ? '«o» sumo' : '«y» multiplico'}</Text>
                <Text style={styles.resumenTxt}>
                  {ENUNCIADOS.filter((e, i) => e.buzon === b && hechas[i] === b)
                    .map((e) => e.texto)
                    .join(' · ')}
                </Text>
              </View>
            ))}
            <Resultado texto="«O» (basta con uno) se suma. «Y», «ambas» o «las dos veces» (pasan los dos) se multiplica." />
          </View>
        )}
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Paso 2: regla «o» con un naipe ──────────────────────────────────────────────────────

const PALOS = [
  { s: '♥', nombre: 'corazones', rojo: true },
  { s: '♠', nombre: 'picas', rojo: false },
  { s: '♣', nombre: 'tréboles', rojo: false },
];
const VALORES = ['A', '2', 'J', 'Q'];
const CARTAS = PALOS.flatMap((p) => VALORES.map((v) => ({ id: `${v}${p.s}`, v, palo: p })));
const esFigura = (v: string) => v === 'J' || v === 'Q';
const sirve = (c: (typeof CARTAS)[number]) => c.palo.s === '♥' || esFigura(c.v);
const OPCIONES_RESTA = ['0', '2', '4'];

export function EscenaNaipeO({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [marcadas, setMarcadas] = useState<string[]>(acertado ? CARTAS.filter(sirve).map((c) => c.id) : []);
  const [contadas, setContadas] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);

  const tocar = (id: string) => {
    if (contadas) return;
    setMarcadas((m) => (m.includes(id) ? m.filter((v) => v !== id) : [...m, id]));
  };

  const comprobar = () => {
    if (marcadas.length === 0) return onError('Toca las cartas que sean corazón o figura (J o Q).');
    const mala = CARTAS.find((c) => marcadas.includes(c.id) && !sirve(c));
    if (mala) return onError(`El ${mala.v} de ${mala.palo.nombre} no es corazón ni figura. Tócalo para quitarlo.`);
    const faltan = CARTAS.filter((c) => sirve(c) && !marcadas.includes(c.id));
    if (faltan.some((c) => c.palo.s !== '♥')) return onError('Faltan figuras de otros palos: la J y la Q de picas y de tréboles también sirven.');
    if (faltan.length) return onError('Faltan corazones: el A y el 2 de corazones también sirven, aunque no sean figuras.');
    setContadas(true);
  };

  const responder = (i: number) => {
    if (logrado) return;
    if (i === 0) return onError('Mira las cartas con borde dorado: son corazón y figura a la vez, y están en el 4 y también en el 6.');
    if (i === 2) return onError('Solo J♥ y Q♥ son corazón y figura a la vez. Son 2.');
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.pie}>Naipe de 12 cartas. Sacas una al azar. Figura = J o Q.</Text>
      <View style={styles.naipe}>
        {CARTAS.map((c) => {
          const sel = marcadas.includes(c.id);
          const doble = contadas && c.palo.s === '♥' && esFigura(c.v);
          return (
            <Pressable
              key={c.id}
              onPress={() => tocar(c.id)}
              disabled={contadas}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: sel }}
              accessibilityLabel={`${c.v} de ${c.palo.nombre}`}
              style={({ pressed }) => [styles.carta, sel && styles.cartaSel, doble && styles.cartaDoble, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
              <Text style={[styles.cartaValor, { color: c.palo.rojo ? '#dc2626' : '#0f172a' }]}>{c.v}</Text>
              <Text style={[styles.cartaPalo, { color: c.palo.rojo ? '#dc2626' : '#0f172a' }]}>{c.palo.s}</Text>
              {sel && (
                <View style={styles.cartaCheck}>
                  <Text style={styles.cartaCheckTxt}>✓</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {!contadas ? (
        <>
          <Text style={styles.pie}>Marcadas: {marcadas.length} de 12</Text>
          <BotonMarca texto="Comprobar cartas" icono="checkmark-done" onPress={comprobar} />
        </>
      ) : logrado ? (
        <Resultado texto="P(corazón o figura) = 4/12 + 6/12 − 2/12 = 8/12 = 2/3. Las cartas que cumplen las dos se restan una vez." />
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Sirven 8 cartas. Hay 4 corazones y 6 figuras, pero 4 + 6 = 10.</Text>
          <View style={styles.cuenta}>
            <Text style={styles.cuentaTxt}>4/12 + 6/12 − ?/12 = 8/12</Text>
          </View>
          <Text style={styles.consigna}>¿Cuántas cartas se cuentan dos veces?</Text>
          <Segmentado opciones={OPCIONES_RESTA} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Árbol de dos extracciones (pasos 3 y 4) ─────────────────────────────────────────────

type Rama = 'R' | 'A' | 'RR' | 'RA' | 'AR' | 'AA';
const NIVEL1: Rama[] = ['R', 'A'];
const HOJAS: Rama[] = ['RR', 'RA', 'AR', 'AA'];
const ALTO_ARBOL = 256;

const colorDe = (letra: string) => (letra === 'R' ? C_ROJO : C_AZUL);

function NodoChicle({ x, y, letra }: { x: number; y: number; letra: string }) {
  return (
    <View style={[styles.nodo, { left: x - 13, top: y - 13 }]}>
      <Chicle color={letra === 'R' ? 'rojo' : 'azul'} lado={24} />
    </View>
  );
}

function ArbolChicles({
  valores,
  editables,
  seleccion,
  onTocar,
  caminos,
}: {
  valores: Partial<Record<Rama, string>>;
  editables: Rama[];
  seleccion: Rama | null;
  onTocar: (r: Rama) => void;
  caminos: Rama[];
}) {
  const [W, onLayout] = useAncho();
  const y0 = 18;
  const y1 = 96;
  const y2 = 206;
  const x1: Record<'R' | 'A', number> = { R: W / 4, A: (3 * W) / 4 };
  const x2: Record<string, number> = { RR: W / 8, RA: (3 * W) / 8, AR: (5 * W) / 8, AA: (7 * W) / 8 };
  const enCamino = (r: Rama) => caminos.some((c) => c.startsWith(r));

  const ranura = (r: Rama, x: number, y: number) => {
    const v = valores[r];
    const editable = editables.includes(r);
    const sel = seleccion === r;
    return (
      <Pressable
        key={`s${r}`}
        onPress={() => onTocar(r)}
        disabled={!editable}
        accessibilityRole="button"
        accessibilityLabel={`Rama ${r.split('').map((l) => (l === 'R' ? 'rojo' : 'azul')).join(' luego ')}: ${v ?? 'vacía'}`}
        style={[
          styles.ranura,
          { left: x - 24, top: y - 14, borderColor: colorDe(r[r.length - 1] ?? 'R') },
          !v && styles.ranuraVacia,
          !editable && styles.ranuraFija,
          sel && styles.ranuraSel,
          enCamino(r) && styles.ranuraCamino,
        ]}>
        <Text style={[styles.ranuraTxt, !v && { color: colors.textMuted }]}>{v ?? '?'}</Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.lienzo, { height: ALTO_ARBOL }]} onLayout={onLayout}>
      {W > 0 && (
        <>
          <Svg width={W} height={ALTO_ARBOL} style={StyleSheet.absoluteFill}>
            {NIVEL1.map((r) => (
              <Line key={r} x1={W / 2} y1={y0} x2={x1[r as 'R' | 'A']} y2={y1} stroke={enCamino(r) ? C_VIOLET : '#475569'} strokeWidth={enCamino(r) ? 4 : 2.5} />
            ))}
            {HOJAS.map((h) => (
              <Line
                key={h}
                x1={x1[h[0] as 'R' | 'A']}
                y1={y1}
                x2={x2[h]}
                y2={y2}
                stroke={caminos.includes(h) ? C_VIOLET : '#475569'}
                strokeWidth={caminos.includes(h) ? 4 : 2.5}
              />
            ))}
          </Svg>
          <View style={[styles.raizArbol, { left: W / 2 - 34, top: y0 - 12 }]}>
            <Text style={styles.raizTxt}>1.º chicle</Text>
          </View>
          {NIVEL1.map((r) => (
            <NodoChicle key={`n${r}`} x={x1[r as 'R' | 'A']} y={y1} letra={r} />
          ))}
          {HOJAS.map((h) => (
            <View key={`h${h}`} style={{ position: 'absolute', left: (x2[h] ?? 0) - 24, top: y2 - 13, width: 48, alignItems: 'center' }}>
              <Chicle color={h[1] === 'R' ? 'rojo' : 'azul'} lado={24} />
              <Text style={[styles.hojaTxt, caminos.includes(h) && { color: '#ffffff' }]}>
                <Text style={{ color: colorDe(h[0] ?? 'R') }}>{h[0]}</Text>
                <Text style={{ color: colorDe(h[1] ?? 'R') }}>{h[1]}</Text>
              </Text>
            </View>
          ))}
          {NIVEL1.map((r) => ranura(r, (W / 2 + x1[r as 'R' | 'A']) / 2, (y0 + y1) / 2 + 4))}
          {HOJAS.map((h) => {
            const px = x1[h[0] as 'R' | 'A'];
            return ranura(h, px + 0.7 * ((x2[h] ?? 0) - px), y1 + 0.68 * (y2 - y1));
          })}
        </>
      )}
    </View>
  );
}

function Paleta({ fracciones, onElegir, activa }: { fracciones: string[]; onElegir: (f: string) => void; activa: boolean }) {
  return (
    <View style={styles.paleta}>
      {fracciones.map((f) => (
        <Pressable
          key={f}
          onPress={() => onElegir(f)}
          disabled={!activa}
          accessibilityRole="button"
          accessibilityLabel={`Fracción ${f}`}
          style={({ pressed }) => [styles.ficha, !activa && { opacity: 0.4 }, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
          <Text style={styles.fichaTxt}>{f}</Text>
        </Pressable>
      ))}
    </View>
  );
}

type Pregunta = { texto: string; caminos: Rama[]; opciones: string[]; correcta: number; pistas: Record<number, string>; ok: string };

function EscenaArbol({
  acertado,
  onError,
  onCompletado,
  conReposicion,
  fijos,
  esperados,
  pistasRama,
  fracciones,
  preguntas,
}: PropsEscenaPaso & {
  conReposicion: boolean;
  fijos: Partial<Record<Rama, string>>;
  esperados: Partial<Record<Rama, string>>;
  pistasRama: Partial<Record<Rama, string>>;
  fracciones: string[];
  preguntas: Pregunta[];
}) {
  const editables = Object.keys(esperados) as Rama[];
  const [valores, setValores] = useState<Partial<Record<Rama, string>>>(acertado ? { ...fijos, ...esperados } : { ...fijos });
  const [seleccion, setSeleccion] = useState<Rama | null>(acertado ? null : (editables[0] ?? null));
  const [ramasOk, setRamasOk] = useState(acertado);
  const [pregunta, setPregunta] = useState(acertado ? preguntas.length : 0);

  const logrado = pregunta >= preguntas.length;
  const actual = preguntas[Math.min(pregunta, preguntas.length - 1)];
  const caminos = ramasOk ? (actual?.caminos ?? []) : [];

  const poner = (f: string) => {
    if (!seleccion || ramasOk) return;
    const nuevos = { ...valores, [seleccion]: f };
    setValores(nuevos);
    const siguiente = editables.find((r) => !nuevos[r]);
    setSeleccion(siguiente ?? null);
  };

  const comprobar = () => {
    const vacia = editables.find((r) => !valores[r]);
    if (vacia) {
      setSeleccion(vacia);
      return onError('Faltan ramas: toca cada «?» y elige su fracción.');
    }
    const mala = editables.find((r) => valores[r] !== esperados[r]);
    if (mala) {
      setSeleccion(mala);
      return onError(pistasRama[mala] ?? 'Revisa esa rama: cuenta los chicles que hay en la máquina en ese momento.');
    }
    setRamasOk(true);
  };

  const responder = (i: number) => {
    if (!actual || logrado) return;
    if (i !== actual.correcta) return onError(actual.pistas[i] ?? 'Sigue el camino marcado y multiplica sus ramas.');
    const sig = pregunta + 1;
    setPregunta(sig);
    if (sig >= preguntas.length) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.maquinaChica}>
        <Text style={styles.pie}>
          Máquina: <Text style={{ color: C_ROJO }}>3 rojos</Text> y <Text style={{ color: C_AZUL }}>2 azules</Text> ·{' '}
          <Text style={{ color: '#ffffff' }}>{conReposicion ? 'devuelves el 1.º' : 'te comes el 1.º'}</Text>
        </Text>
      </View>
      <ArbolChicles valores={valores} editables={ramasOk ? [] : editables} seleccion={ramasOk ? null : seleccion} onTocar={setSeleccion} caminos={caminos} />

      {!ramasOk ? (
        <>
          <Text style={styles.pie}>Toca un «?» del árbol y elige su fracción.</Text>
          <Paleta fracciones={fracciones} onElegir={poner} activa={!!seleccion} />
          <BotonMarca texto="Comprobar ramas" icono="git-branch" onPress={comprobar} />
        </>
      ) : logrado ? (
        <Resultado texto={preguntas[preguntas.length - 1]?.ok ?? ''} />
      ) : (
        <Animated.View key={pregunta} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          {pregunta > 0 && <Text style={styles.aviso}>{preguntas[pregunta - 1]?.ok}</Text>}
          <Text style={styles.consigna}>{actual?.texto}</Text>
          <Segmentado opciones={actual?.opciones ?? []} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: árbol con reposición ────────────────────────────────────────────────────────

const CON_FIJOS: Partial<Record<Rama, string>> = { AR: '3/5', AA: '2/5' };
const CON_ESPERADOS: Partial<Record<Rama, string>> = { R: '3/5', A: '2/5', RR: '3/5', RA: '2/5' };
const CON_PISTAS: Partial<Record<Rama, string>> = {
  R: 'Primer chicle rojo: hay 3 rojos entre 5 chicles.',
  A: 'Primer chicle azul: hay 2 azules entre 5 chicles.',
  RR: 'Devolviste el rojo: la máquina vuelve a tener 3 rojos de 5. La rama no cambia.',
  RA: 'Devolviste el rojo: siguen 2 azules de 5. La rama no cambia.',
};
const CON_PREGUNTAS: Pregunta[] = [
  {
    texto: 'Sigue el camino marcado. ¿Cuánto vale P(rojo y rojo)?',
    caminos: ['RR'],
    opciones: ['3/5 + 3/5 = 6/5', '3/5 × 3/5 = 9/25', '3/5'],
    correcta: 1,
    pistas: {
      0: 'En un camino del árbol las ramas se multiplican. Además, 6/5 es más que 1.',
      2: '3/5 es solo la primera rama. El camino tiene dos ramas: multiplícalas.',
    },
    ok: 'P(rojo y rojo) = 3/5 × 3/5 = 9/25. Con reposición, las ramas del 2.º nivel repiten las del 1.º.',
  },
];

export function EscenaArbolConReposicion(props: PropsEscenaPaso) {
  return (
    <EscenaArbol
      {...props}
      conReposicion
      fijos={CON_FIJOS}
      esperados={CON_ESPERADOS}
      pistasRama={CON_PISTAS}
      fracciones={['3/5', '2/5', '2/4', '3/4']}
      preguntas={CON_PREGUNTAS}
    />
  );
}

// ─── Paso 4: árbol sin reposición ────────────────────────────────────────────────────────

const SIN_FIJOS: Partial<Record<Rama, string>> = { R: '3/5', A: '2/5' };
const SIN_ESPERADOS: Partial<Record<Rama, string>> = { RR: '2/4', RA: '2/4', AR: '3/4', AA: '1/4' };
const SIN_PISTAS: Partial<Record<Rama, string>> = {
  RR: 'Te comiste un rojo: quedan 4 chicles y solo 2 rojos.',
  RA: 'Te comiste un rojo: quedan 4 chicles, y los 2 azules siguen ahí.',
  AR: 'Te comiste un azul: quedan 4 chicles, y los 3 rojos siguen ahí.',
  AA: 'Te comiste un azul: quedan 4 chicles y solo 1 azul.',
};
const SIN_PREGUNTAS: Pregunta[] = [
  {
    texto: 'Sigue el camino marcado. ¿Cuánto vale P(rojo y rojo)?',
    caminos: ['RR'],
    opciones: ['3/5 × 3/5 = 9/25', '3/5 × 2/4 = 3/10', '3/5 + 2/4 = 11/10'],
    correcta: 1,
    pistas: {
      0: 'Esa es la rama con reposición. Aquí la segunda rama del camino es 2/4.',
      2: 'En un camino las ramas se multiplican. 11/10 es más que 1.',
    },
    ok: 'P(rojo y rojo) = 3/5 × 2/4 = 3/10.',
  },
  {
    texto: '¿Y la probabilidad de sacar uno de cada color? Hay dos caminos marcados.',
    caminos: ['RA', 'AR'],
    opciones: ['3/5 × 2/4 = 3/10', '3/5 × 2/4 + 2/5 × 3/4 = 3/5', '2/4 + 3/4 = 5/4'],
    correcta: 1,
    pistas: {
      0: 'Ese es solo el camino rojo-azul. También sirve azul-rojo: calcula los dos y súmalos («o»).',
      2: 'Cada camino se multiplica primero; después se suman los caminos.',
    },
    ok: 'Distinto color = RA o AR: 3/10 + 3/10 = 6/10 = 3/5. Cada camino se multiplica («y») y los caminos se suman («o»).',
  },
];

export function EscenaArbolSinReposicion(props: PropsEscenaPaso) {
  return (
    <EscenaArbol
      {...props}
      conReposicion={false}
      fijos={SIN_FIJOS}
      esperados={SIN_ESPERADOS}
      pistasRama={SIN_PISTAS}
      fracciones={['3/5', '2/5', '2/4', '3/4', '1/4']}
      preguntas={SIN_PREGUNTAS}
    />
  );
}

// ─── Gráfico animado de cierre ───────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { tag: '«o»', formula: 'P(A) + P(B) − P(A y B): 4/12 + 6/12 − 2/12', color: C_VIOLET },
  { tag: 'Excluyentes', formula: 'Si no comparten nada, solo se suma', color: C_AZUL },
  { tag: '«y» en árbol', formula: 'Multiplica las ramas del camino: 3/5 × 3/5', color: C_ROJO },
  { tag: 'Sin reposición', formula: 'La 2.ª rama cambia: 3/5 × 2/4 = 3/10', color: C_OK },
  { tag: 'Varios caminos', formula: 'Suma los caminos: RA + AR = 3/5', color: C_ORO },
];

export function GraficoReglasProbabilidad() {
  const [visibles, setVisibles] = useState(1);

  useEffect(() => {
    const ts = REGLAS_CIERRE.slice(1).map((_, i) => setTimeout(() => setVisibles(i + 2), 240 * (i + 1)));
    return () => ts.forEach(clearTimeout);
  }, []);

  return (
    <View style={styles.cierreWrap}>
      <View style={styles.cierreHero}>
        <Text style={styles.cierreTitulo}>Lee la palabra clave del enunciado</Text>
        <Text style={styles.cierreFormula}>«o» suma · «y» multiplica</Text>
      </View>
      <View style={styles.cierreLista}>
        {REGLAS_CIERRE.map((r, i) => (
          <View key={r.tag} style={[styles.cierreFila, { opacity: visibles > i ? 1 : 0.25 }]}>
            <View style={[styles.cierreBadge, { borderColor: `${r.color}66`, backgroundColor: `${r.color}18` }]}>
              <Text style={[styles.cierreBadgeTxt, { color: r.color }]}>{r.tag}</Text>
            </View>
            <Text style={styles.cierreReglaTxt}>{r.formula}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: 10 },
  consigna: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  lienzo: { width: '100%', borderRadius: 16, backgroundColor: LIENZO, overflow: 'hidden' },

  maquinaFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  maquina: { alignItems: 'center', gap: 4 },
  globo: {
    width: 118,
    height: 104,
    borderRadius: 52,
    borderWidth: 2,
    borderColor: '#94a3b8',
    backgroundColor: 'rgba(148,163,184,0.08)',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 12,
  },
  base: {
    width: 84,
    height: 34,
    marginTop: -6,
    borderRadius: 8,
    backgroundColor: '#be123c',
    borderBottomWidth: 4,
    borderBottomColor: '#881337',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ranuraMaquina: { width: 26, height: 10, borderRadius: 4, backgroundColor: '#1e293b' },
  maquinaCuenta: { fontSize: 12.5, fontWeight: '800' },
  maquinaChica: { alignItems: 'center' },
  chicle: { borderWidth: 1.5, borderBottomWidth: 3 },
  chicleRojo: { backgroundColor: '#ef4444', borderColor: '#fca5a5', borderBottomColor: '#991b1b' },
  chicleAzul: { backgroundColor: '#3b82f6', borderColor: '#93c5fd', borderBottomColor: '#1e3a8a' },
  chicleBrillo: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.6)', marginTop: 3, marginLeft: 4 },
  mano: {
    width: 112,
    minHeight: 90,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  manoChicle: { alignItems: 'center', gap: 6 },
  barraBloque: { gap: 4 },
  barraEtq: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  barra: { height: 14, borderRadius: 7, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraRelleno: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 7, backgroundColor: C_ROJO },

  raiz: { width: '100%' },
  mesa: { height: 200, justifyContent: 'center', alignItems: 'center' },
  lado: { position: 'absolute', top: 0, bottom: 0, width: '23%', borderRadius: 14, justifyContent: 'center', borderWidth: 1.5, borderStyle: 'dashed' },
  ladoO: { left: 0, borderColor: 'rgba(167,139,250,0.45)', backgroundColor: 'rgba(139,92,246,0.08)', alignItems: 'flex-start', paddingLeft: 8 },
  ladoY: { right: 0, borderColor: 'rgba(248,113,113,0.45)', backgroundColor: 'rgba(248,113,113,0.08)', alignItems: 'flex-end', paddingRight: 8 },
  ladoTxt: { fontSize: 12, fontWeight: '900' },
  tarjetaDebajo: {
    position: 'absolute',
    width: '52%',
    height: 150,
    borderRadius: 16,
    backgroundColor: '#1e293b',
    borderWidth: 1.5,
    borderColor: '#334155',
    transform: [{ rotate: '3deg' }, { translateY: 6 }],
  },
  tarjetaMazo: {
    width: '52%',
    height: 150,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#64748b',
    borderBottomWidth: 5,
    borderBottomColor: '#0f172a',
    justifyContent: 'center',
  },
  tarjetaMazoTxt: { color: '#f8fafc', fontSize: 16, fontWeight: '900', textAlign: 'center', lineHeight: 22 },
  sello: { position: 'absolute', top: 8, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, borderWidth: 2 },
  selloO: { left: 8, borderColor: C_VIOLET },
  selloY: { right: 8, borderColor: C_ROJO },
  selloTxt: { fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  botonesMazo: { flexDirection: 'row', gap: 8 },
  botonMazo: { flex: 1, minHeight: 50, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: LIENZO },
  botonMazoTxt: { fontSize: 14.5, fontWeight: '900' },
  resumenFila: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, gap: 4 },
  resumenTag: { fontSize: 13, fontWeight: '900' },
  resumenTxt: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '700' },

  naipe: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  carta: {
    width: 62,
    height: 80,
    borderRadius: 9,
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartaSel: { borderColor: C_VIOLET, borderWidth: 3, backgroundColor: '#ede9fe' },
  cartaDoble: { borderColor: C_ORO, borderWidth: 4 },
  cartaValor: { fontSize: 22, fontWeight: '900' },
  cartaPalo: { fontSize: 20, fontWeight: '900', marginTop: -2 },
  cartaCheck: {
    position: 'absolute',
    top: -7,
    right: -7,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C_VIOLET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartaCheckTxt: { color: '#ffffff', fontSize: 12, fontWeight: '900' },
  cuenta: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, alignItems: 'center' },
  cuentaTxt: { color: '#f8fafc', fontSize: 17, fontWeight: '900' },

  raizArbol: { position: 'absolute', width: 68, height: 24, borderRadius: 8, backgroundColor: '#273449', alignItems: 'center', justifyContent: 'center' },
  raizTxt: { color: '#e2e8f0', fontSize: 11, fontWeight: '900' },
  nodo: { position: 'absolute' },
  hojaTxt: { color: colors.textSecondary, fontSize: 12, fontWeight: '900', marginTop: 2 },
  ranura: {
    position: 'absolute',
    width: 48,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    backgroundColor: '#171F33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ranuraVacia: { borderStyle: 'dashed' },
  ranuraFija: { opacity: 0.75 },
  ranuraSel: { backgroundColor: '#3b2a6b', borderColor: '#ffffff' },
  ranuraCamino: { backgroundColor: '#3b2a6b', borderColor: C_VIOLET },
  ranuraTxt: { color: '#f8fafc', fontSize: 13.5, fontWeight: '900' },
  paleta: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  ficha: {
    minWidth: 58,
    height: 42,
    paddingHorizontal: 10,
    borderRadius: 11,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#475569',
    borderBottomWidth: 4,
    borderBottomColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fichaTxt: { color: '#f8fafc', fontSize: 16, fontWeight: '900' },

  cierreWrap: { width: '100%', gap: 10 },
  cierreHero: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(139,92,246,0.14)',
    borderWidth: 1.2,
    borderColor: 'rgba(167,139,250,0.4)',
    alignItems: 'center',
    gap: 4,
  },
  cierreTitulo: { color: '#c4b5fd', fontSize: 11.5, fontWeight: '800', textAlign: 'center' },
  cierreFormula: { color: '#ffffff', fontSize: 14, fontWeight: '900', textAlign: 'center' },
  cierreLista: { gap: 7 },
  cierreFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 12,
    backgroundColor: '#171F33',
    borderWidth: 1,
    borderColor: '#2A3550',
  },
  cierreBadge: { minWidth: 92, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  cierreBadgeTxt: { fontSize: 11.5, fontWeight: '900' },
  cierreReglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 12.5, fontWeight: '700' },
});
