import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L55 · Reglas de probabilidad con un mapa de decisión de 4 casillas: ¿dice «o» o «y»?
 * «o» → ¿pueden pasar juntos? (no: sumar · sí: sumar y restar lo común).
 * «y» → ¿lo 1.º cambia lo 2.º? (no: multiplicar · sí: multiplicar con lo que queda).
 * - Intro: un dado; «par o mayor que 4» (4 caras) contra «par y mayor que 4» (1 cara); aparece el mapa vacío.
 * - Paso 1: dado, «1 o 6»: no pueden pasar juntos → 1/6 + 1/6.
 * - Paso 2: naipe de 12; se pintan corazones y figuras; J♥ y Q♥ quedan ×2 → 4/12 + 6/12 − 2/12.
 * - Paso 3: tabla moneda × dado; «sello y menor que 3» = 2/12 = 1/2 × 2/6.
 * - Paso 4: urna viva y árbol sin reposición: 3/5 × 2/4 (contra 3/5 × 3/5 si se devolviera).
 * - Paso 5: cada enunciado se lleva a su casilla del mapa.
 */

const colors = Colors.dark;
const C_ROJO = '#f87171';
const C_AZUL = '#38bdf8';
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

// ─── Bolitas de la urna (árbol del paso 4) ──────────────────────────────────────────────

function Bolita({ color, lado = 22 }: { color: 'rojo' | 'azul'; lado?: number }) {
  return (
    <View style={[styles.bolita, { width: lado, height: lado, borderRadius: lado / 2 }, color === 'rojo' ? styles.bolitaRojo : styles.bolitaAzul]}>
      <View style={styles.bolitaBrillo} />
    </View>
  );
}

// ─── Mapa de decisión: 4 casillas que se llenan paso a paso ──────────────────────────────

const CASILLAS = [
  { rama: 'o', pregunta: 'No pueden pasar juntos', regla: 'Sumar', ejemplo: '1/6 + 1/6', color: C_VIOLET },
  { rama: 'o', pregunta: 'Sí pueden pasar juntos', regla: 'Sumar y restar lo común', ejemplo: '4/12 + 6/12 − 2/12', color: C_VIOLET },
  { rama: 'y', pregunta: 'Lo 1.º no cambia lo 2.º', regla: 'Multiplicar', ejemplo: '1/2 × 2/6', color: C_ROJO },
  { rama: 'y', pregunta: 'Lo 1.º sí cambia lo 2.º', regla: 'Multiplicar con lo que queda', ejemplo: '3/5 × 2/4', color: C_ROJO },
];

/**
 * `hasta`: cuántas casillas muestran su regla. `activa`: la casilla del paso actual (borde dorado).
 * Con `onElegir`, las casillas son botones (paso 5).
 */
export function MapaReglas({
  hasta,
  activa,
  onElegir,
  ejemplos = false,
}: {
  hasta: number;
  activa?: number;
  onElegir?: (i: number) => void;
  ejemplos?: boolean;
}) {
  return (
    <View style={styles.mapa}>
      {(['o', 'y'] as const).map((rama) => (
        <View key={rama} style={styles.mapaCol}>
          <View style={[styles.mapaCab, { borderColor: rama === 'o' ? C_VIOLET : C_ROJO }]}>
            <Text style={[styles.mapaCabTxt, { color: rama === 'o' ? C_VIOLET : C_ROJO }]}>{rama === 'o' ? '«o»' : '«y»'}</Text>
            <Text style={styles.mapaCabSub}>{rama === 'o' ? '¿Pueden pasar juntos?' : '¿Lo 1.º cambia lo 2.º?'}</Text>
          </View>
          {CASILLAS.map((c, i) =>
            c.rama !== rama ? null : (
              <Pressable
                key={i}
                onPress={onElegir ? () => onElegir(i) : undefined}
                disabled={!onElegir}
                accessibilityRole={onElegir ? 'button' : 'text'}
                accessibilityLabel={`Casilla ${c.rama}: ${c.pregunta}${i < hasta ? `, ${c.regla}` : ''}`}
                style={({ pressed }) => [
                  styles.casilla,
                  i < hasta && { borderColor: `${c.color}88`, backgroundColor: `${c.color}14` },
                  activa === i && styles.casillaActiva,
                  { transform: [{ scale: pressed ? 0.96 : 1 }] },
                ]}>
                <Text style={styles.casillaPregunta}>{c.pregunta}</Text>
                {i < hasta ? (
                  <Animated.Text entering={FadeIn.duration(260).reduceMotion(RM)} style={[styles.casillaRegla, { color: c.color }]}>
                    {c.regla}
                  </Animated.Text>
                ) : (
                  <Text style={styles.casillaVacia}>?</Text>
                )}
                {ejemplos && i < hasta && <Text style={styles.casillaEjemplo}>{c.ejemplo}</Text>}
              </Pressable>
            ),
          )}
        </View>
      ))}
    </View>
  );
}

// ─── Caras de dado (intro y paso 1) ──────────────────────────────────────────────────────

const CARAS = [1, 2, 3, 4, 5, 6];

function CaraDado({ n, color, apagada = false, onPress }: { n: number; color?: string; apagada?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'checkbox' : 'image'}
      accessibilityState={onPress ? { checked: !!color } : undefined}
      accessibilityLabel={`Cara ${n}`}
      style={({ pressed }) => [
        styles.dado,
        color ? { borderColor: '#ffffff', backgroundColor: color } : null,
        apagada && { opacity: 0.25 },
        { transform: [{ scale: pressed ? 0.92 : 1 }] },
      ]}>
      <Text style={[styles.dadoTxt, color ? { color: '#ffffff' } : null]}>{n}</Text>
    </Pressable>
  );
}

// ─── Intro: dos apuestas con un dado ─────────────────────────────────────────────────────

const APUESTAS = [
  { tag: '«o»', texto: 'Par o mayor que 4', gana: (n: number) => n % 2 === 0 || n > 4, color: C_VIOLET, lectura: 'Basta con cumplir una: 2, 4, 5 y 6.' },
  { tag: '«y»', texto: 'Par y mayor que 4', gana: (n: number) => n % 2 === 0 && n > 4, color: C_ROJO, lectura: 'Tiene que cumplir las dos: solo el 6.' },
];

export function EscenaDadoIntro({ onMeta }: { onMeta: () => void }) {
  const [prediccion, setPrediccion] = useState<number | null>(null);
  const [vista, setVista] = useState<number | null>(null);
  const [vistas, setVistas] = useState<number[]>([]);
  const ambas = vistas.length === 2;
  const apuesta = vista === null ? null : APUESTAS[vista];

  const ver = (i: number) => {
    setVista(i);
    const nuevas = vistas.includes(i) ? vistas : [...vistas, i];
    setVistas(nuevas);
    if (nuevas.length === 2 && vistas.length < 2) onMeta();
  };

  return (
    <Tarjeta logrado={ambas}>
      <Text style={styles.pie}>Lanzas un dado. Hay dos apuestas.</Text>
      <View style={styles.dados}>
        {CARAS.map((n) => (
          <CaraDado key={n} n={n} color={apuesta && apuesta.gana(n) ? apuesta.color : undefined} apagada={!!apuesta && !apuesta.gana(n)} />
        ))}
      </View>

      {prediccion === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>¿Qué apuesta gana más seguido?</Text>
          <Segmentado opciones={APUESTAS.map((a) => a.texto)} elegida={null} onElegir={setPrediccion} color={C_VIOLET} vertical />
        </View>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Toca cada apuesta para ver con qué caras gana.</Text>
          <Segmentado opciones={APUESTAS.map((a) => `${a.tag} ${a.texto}`)} elegida={vista} onElegir={ver} color={C_VIOLET} vertical />
          {apuesta && (
            <Text style={styles.aviso}>
              Gana con {CARAS.filter(apuesta.gana).length} de 6. {apuesta.lectura}
            </Text>
          )}
          {ambas && (
            <>
              <Resultado
                texto={`${prediccion === 0 ? 'Acertaste.' : 'Era al revés.'} «O» gana con 4 caras y «y» solo con 1. Cada palabra tiene su regla, y cada regla tiene dos casos: este mapa se llena en los próximos pasos.`}
              />
              <MapaReglas hasta={0} />
            </>
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: «o» sin nada en común (dado: 1 o 6) ─────────────────────────────────────────

const OPCIONES_EXCLUYENTES = ['1/6 + 1/6 = 2/6', '1/6 × 1/6 = 1/36', '1/6'];

/** Una pregunta por momento: caras → ¿pueden pasar juntos? → cuenta. El mapa aparece al final. */
export function EscenaDadoO({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [marcadas, setMarcadas] = useState<number[]>(acertado ? [1, 6] : []);
  const [fase, setFase] = useState<'caras' | 'juntos' | 'cuenta' | 'listo'>(acertado ? 'listo' : 'caras');

  const tocar = (n: number) => {
    if (n !== 1 && n !== 6) return onError(`Con el ${n} no ganas: la apuesta es 1 o 6.`);
    if (marcadas.includes(n)) return;
    const nuevas = [...marcadas, n];
    setMarcadas(nuevas);
    if (nuevas.length === 2) setFase('juntos');
  };

  const juntos = (i: number) => {
    if (i === 0) return onError('En cada lanzamiento el dado muestra una sola cara: o sale 1, o sale 6, nunca los dos.');
    setFase('cuenta');
  };

  const responder = (i: number) => {
    if (i === 1) return onError('Multiplicar es para «y». Aquí basta con que salga una de las dos caras.');
    if (i === 2) return onError('1/6 cuenta solo el 1. También ganas con el 6.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <View style={styles.letrero}>
        <Text style={styles.letreroTxt}>
          Ganas si sale <Text style={{ color: C_VIOLET }}>1 o 6</Text>
        </Text>
      </View>
      <View style={styles.dados}>
        {CARAS.map((n) => (
          <CaraDado
            key={n}
            n={n}
            color={marcadas.includes(n) ? C_VIOLET : undefined}
            apagada={fase !== 'caras' && !marcadas.includes(n)}
            onPress={fase === 'caras' ? () => tocar(n) : undefined}
          />
        ))}
      </View>

      {fase === 'caras' ? (
        <Text style={styles.consigna}>Toca las caras con que ganas.</Text>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.fichasCaras}>
          {[1, 6].map((n) => (
            <View key={n} style={styles.fichaCara}>
              <Text style={styles.fichaCaraTxt}>Sale {n}</Text>
              <Text style={styles.fichaCaraP}>1/6</Text>
            </View>
          ))}
        </Animated.View>
      )}

      {fase === 'juntos' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>¿Puede el dado mostrar 1 y 6 en el mismo lanzamiento?</Text>
          <Segmentado opciones={['Sí', 'No']} elegida={null} onElegir={juntos} color={C_VIOLET} />
        </Animated.View>
      )}

      {fase === 'cuenta' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>No pueden pasar juntos: ninguna cara se cuenta dos veces.</Text>
          <Text style={styles.consigna}>¿Cuánto es P(1 o 6)?</Text>
          <Segmentado opciones={OPCIONES_EXCLUYENTES} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      )}

      {fase === 'listo' && (
        <>
          <Resultado texto="P(1 o 6) = 1/6 + 1/6 = 2/6. Si dice «o» y no pueden pasar juntos, solo se suma." />
          <MapaNuevo hasta={1} />
        </>
      )}
    </Tarjeta>
  );
}

/** El mapa como premio: aparece al acertar, con la casilla recién llenada en dorado. */
function MapaNuevo({ hasta }: { hasta: number }) {
  return (
    <Animated.View entering={FadeIn.delay(200).duration(320).reduceMotion(RM)} style={styles.bloque}>
      <Text style={styles.aviso}>Casilla nueva en tu mapa</Text>
      <MapaReglas hasta={hasta} activa={hasta - 1} />
    </Animated.View>
  );
}

// ─── Paso 5: llevar cada enunciado a su casilla del mapa ─────────────────────────────────

const ENUNCIADOS: { texto: string; casilla: number; pista: string }[] = [
  {
    texto: 'Al lanzar un dado, sacar un 2 o un 5',
    casilla: 0,
    pista: 'Dice «o», y ninguna cara es 2 y 5 a la vez: no pueden pasar juntos.',
  },
  {
    texto: 'Sacar un as o un corazón de un naipe',
    casilla: 1,
    pista: 'Dice «o», y el as de corazones es las dos cosas: sí pueden pasar juntos.',
  },
  {
    texto: 'Lanzar dos monedas y que ambas salgan cara',
    casilla: 2,
    pista: '«Ambas» es una «y». La primera moneda no cambia a la segunda.',
  },
  {
    texto: 'Sacar dos bolitas rojas de una urna sin devolver la primera',
    casilla: 3,
    pista: 'Son dos rojas: una «y». Como la primera no vuelve, la urna cambia para la segunda.',
  },
  {
    texto: 'Elegir a alguien que juegue fútbol o básquetbol, si hay quienes juegan los dos',
    casilla: 1,
    pista: 'Dice «o», y hay personas que juegan los dos deportes: sí pueden pasar juntos.',
  },
];

export function EscenaMapaReglas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? ENUNCIADOS.length : 0);
  const actual = ENUNCIADOS[indice];
  const terminado = indice >= ENUNCIADOS.length;

  const elegir = (i: number) => {
    if (!actual) return;
    if (i !== actual.casilla) return onError(actual.pista);
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= ENUNCIADOS.length) onCompletado();
  };

  return (
    <Tarjeta logrado={terminado}>
      {!terminado && actual ? (
        <>
          <Text style={styles.pie}>
            Enunciado {indice + 1} de {ENUNCIADOS.length} · Toca su casilla en el mapa.
          </Text>
          <Animated.View key={indice} entering={ZoomIn.duration(200).reduceMotion(RM)} style={styles.enunciado}>
            <Text style={styles.enunciadoTxt}>{actual.texto}</Text>
          </Animated.View>
          <MapaReglas hasta={4} onElegir={elegir} />
        </>
      ) : (
        <View style={styles.bloque}>
          <MapaReglas hasta={4} ejemplos />
          <Resultado texto="Dos preguntas bastan: ¿dice «o» o «y»? Y después: ¿pueden pasar juntos? o ¿lo primero cambia lo segundo?" />
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Naipe de 12 cartas (paso 2) ─────────────────────────────────────────────────────────

const PALOS = [
  { s: '♥', nombre: 'corazones', rojo: true },
  { s: '♠', nombre: 'picas', rojo: false },
  { s: '♣', nombre: 'tréboles', rojo: false },
];
const VALORES = ['A', '2', 'J', 'Q'];
const CARTAS = PALOS.flatMap((p) => VALORES.map((v) => ({ id: `${v}${p.s}`, v, palo: p })));
type Carta = (typeof CARTAS)[number];
const esFigura = (v: string) => v === 'J' || v === 'Q';
const esCorazon = (c: Carta) => c.palo.s === '♥';
const C_CORAZON = C_VIOLET;
const C_FIGURA = C_AZUL;

function CartaNaipe({
  c,
  marcas = [],
  apagada = false,
  onPress,
}: {
  c: Carta;
  /** Colores con que se pintó la carta (una franja por color). */
  marcas?: string[];
  apagada?: boolean;
  onPress?: () => void;
}) {
  const tinta = c.palo.rojo ? '#dc2626' : '#0f172a';
  const doble = marcas.length > 1;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'checkbox' : 'image'}
      accessibilityState={onPress ? { checked: marcas.length > 0 } : undefined}
      accessibilityLabel={`${c.v} de ${c.palo.nombre}${doble ? ', pintada dos veces' : ''}`}
      style={({ pressed }) => [
        styles.carta,
        marcas.length === 1 && { borderColor: marcas[0], borderWidth: 3 },
        doble && styles.cartaDoble,
        apagada && { opacity: 0.25 },
        { transform: [{ scale: pressed ? 0.94 : 1 }] },
      ]}>
      <Text style={[styles.cartaValor, { color: tinta }]}>{c.v}</Text>
      <Text style={[styles.cartaPalo, { color: tinta }]}>{c.palo.s}</Text>
      {marcas.length > 0 && (
        <View style={styles.cartaFranjas}>
          {marcas.map((m) => (
            <View key={m} style={[styles.cartaFranja, { backgroundColor: m }]} />
          ))}
        </View>
      )}
      {doble && (
        <View style={styles.cartaX2}>
          <Text style={styles.cartaX2Txt}>×2</Text>
        </View>
      )}
    </Pressable>
  );
}

// ─── Paso 2: «o» con algo en común (se pinta con dos colores) ────────────────────────────

type FaseO = 'corazones' | 'figuras' | 'contar' | 'restar' | 'listo';
const OPCIONES_CONTAR = ['10', '8', '6'];
const OPCIONES_RESTA = ['0', '2', '4'];

export function EscenaNaipeO({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<FaseO>(acertado ? 'listo' : 'corazones');
  const [corazones, setCorazones] = useState<string[]>(acertado ? CARTAS.filter(esCorazon).map((c) => c.id) : []);
  const [figuras, setFiguras] = useState<string[]>(acertado ? CARTAS.filter((c) => esFigura(c.v)).map((c) => c.id) : []);
  const pintando = fase === 'corazones' || fase === 'figuras';

  const tocar = (id: string) => {
    const set = fase === 'corazones' ? setCorazones : setFiguras;
    set((m) => (m.includes(id) ? m.filter((v) => v !== id) : [...m, id]));
  };

  const comprobar = () => {
    const corazon = fase === 'corazones';
    const marcadas = corazon ? corazones : figuras;
    const cumple = (c: Carta) => (corazon ? esCorazon(c) : esFigura(c.v));
    const mala = CARTAS.find((c) => marcadas.includes(c.id) && !cumple(c));
    if (mala) return onError(`El ${mala.v} de ${mala.palo.nombre} no es ${corazon ? 'corazón' : 'figura'}. Tócalo para quitarle el color.`);
    const faltan = CARTAS.filter((c) => cumple(c) && !marcadas.includes(c.id));
    if (faltan.length) {
      return onError(
        corazon
          ? 'Faltan corazones: todas las cartas con ♥ cuentan, sean número o figura.'
          : faltan.some(esCorazon)
            ? 'Faltan figuras: J♥ y Q♥ también son figuras, aunque ya tengan color. Píntalas otra vez.'
            : 'Faltan figuras: la J y la Q de picas y de tréboles también cuentan.',
      );
    }
    setFase(corazon ? 'figuras' : 'contar');
  };

  const contar = (i: number) => {
    if (i === 0) return onError('Mira las cartas con dos franjas: J♥ y Q♥ las pintaste dos veces, pero cada una es una sola carta.');
    if (i === 2) return onError('Gana cualquier carta con al menos un color. Cuenta todas las pintadas, una vez cada una.');
    setFase('restar');
  };

  const restar = (i: number) => {
    if (i === 0) return onError('4 + 6 da 10, no 8. Algo se contó dos veces: las cartas con la marca ×2.');
    if (i === 2) return onError('Solo J♥ y Q♥ tienen dos franjas. Son 2.');
    setFase('listo');
    onCompletado();
  };

  const instruccion =
    fase === 'corazones'
      ? { color: C_CORAZON, texto: '1.º Pinta todos los corazones.' }
      : fase === 'figuras'
        ? { color: C_FIGURA, texto: '2.º Ahora pinta todas las figuras (J o Q).' }
        : null;

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.pie}>Ganas si sale corazón o figura. Figura = J o Q.</Text>
      {instruccion && (
        <View style={styles.leyenda}>
          <View style={[styles.leyendaColor, { backgroundColor: instruccion.color }]} />
          <Text style={styles.consigna}>{instruccion.texto}</Text>
        </View>
      )}
      <View style={styles.naipe}>
        {CARTAS.map((c) => {
          const marcas = [...(corazones.includes(c.id) ? [C_CORAZON] : []), ...(figuras.includes(c.id) ? [C_FIGURA] : [])];
          return <CartaNaipe key={c.id} c={c} marcas={marcas} onPress={pintando ? () => tocar(c.id) : undefined} />;
        })}
      </View>

      {pintando ? (
        <BotonMarca texto={fase === 'corazones' ? 'Listos los corazones' : 'Listas las figuras'} icono="brush" onPress={comprobar} />
      ) : fase === 'contar' ? (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Pintaste 4 corazones y 6 figuras: 4 + 6 = 10 colores.</Text>
          <Text style={styles.consigna}>¿Cuántas cartas distintas te hacen ganar?</Text>
          <Segmentado opciones={OPCIONES_CONTAR} elegida={null} onElegir={contar} color={C_VIOLET} />
        </Animated.View>
      ) : fase === 'restar' ? (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Ganas con 8 cartas: P = 8/12. La regla tiene que dar lo mismo.</Text>
          <View style={styles.cuenta}>
            <Text style={styles.cuentaTxt}>4/12 + 6/12 − ?/12 = 8/12</Text>
          </View>
          <Text style={styles.consigna}>¿Cuántas cartas se contaron dos veces?</Text>
          <Segmentado opciones={OPCIONES_RESTA} elegida={null} onElegir={restar} color={C_VIOLET} />
        </Animated.View>
      ) : (
        <>
          <Resultado texto="P(corazón o figura) = 4/12 + 6/12 − 2/12 = 8/12 = 2/3. J♥ y Q♥ entran en los dos grupos: se suman dos veces y por eso se restan una vez." />
          <MapaNuevo hasta={2} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: «y» sin que lo 1.º cambie lo 2.º (moneda y dado) ───────────────────────────

const LADOS = [
  { id: 'C', nombre: 'Cara' },
  { id: 'S', nombre: 'Sello' },
];
const CARAS_DADO = [1, 2, 3, 4, 5, 6];
const PAREJA_OK = (lado: string, n: number) => lado === 'S' && n < 3;
const OPCIONES_Y = ['1/2 + 2/6 = 5/6', '1/2 × 2/6 = 2/12', '2/6'];

export function EscenaMonedaDado({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [marcadas, setMarcadas] = useState<string[]>(acertado ? ['S1', 'S2'] : []);
  const [contadas, setContadas] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);

  const tocar = (id: string) => {
    if (contadas) return;
    setMarcadas((m) => (m.includes(id) ? m.filter((v) => v !== id) : [...m, id]));
  };

  const comprobar = () => {
    if (marcadas.length === 0) return onError('Toca las casillas donde sale sello y, a la vez, un número menor que 3.');
    const conCara = marcadas.find((m) => m[0] === 'C');
    if (conCara) return onError(`En ${conCara} salió cara. La apuesta pide sello y número menor que 3: las dos cosas.`);
    const grande = marcadas.find((m) => Number(m.slice(1)) >= 3);
    if (grande) return onError(`${grande} tiene sello, pero ${grande.slice(1)} no es menor que 3.`);
    if (marcadas.length < 2) return onError('Falta una: los números menores que 3 son el 1 y el 2.');
    setContadas(true);
  };

  const responder = (i: number) => {
    if (logrado) return;
    if (i === 0) return onError('Sumar da 5/6, mucho más que 2/12. Una «y» da menos que cada parte: se multiplica.');
    if (i === 2) return onError('2/6 es solo el dado. Falta la moneda: sello es 1/2.');
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.pie}>Lanzas una moneda y un dado. Cada casilla es un resultado posible.</Text>
      <View style={styles.tablaMD}>
        <View style={styles.filaMD}>
          <View style={styles.cabMD} />
          {CARAS_DADO.map((n) => (
            <Text key={n} style={styles.cabDado}>
              {n}
            </Text>
          ))}
        </View>
        {LADOS.map((l) => (
          <View key={l.id} style={styles.filaMD}>
            <Text style={[styles.cabMD, styles.cabMDTxt]}>{l.nombre}</Text>
            {CARAS_DADO.map((n) => {
              const id = `${l.id}${n}`;
              const sel = marcadas.includes(id);
              return (
                <Pressable
                  key={id}
                  onPress={() => tocar(id)}
                  disabled={contadas}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: sel }}
                  accessibilityLabel={`${l.nombre} y ${n}`}
                  style={({ pressed }) => [
                    styles.celdaMD,
                    sel && styles.celdaMDSel,
                    contadas && !PAREJA_OK(l.id, n) && { opacity: 0.35 },
                    { transform: [{ scale: pressed ? 0.92 : 1 }] },
                  ]}>
                  <Text style={[styles.celdaMDTxt, sel && { color: '#ffffff' }]}>{id}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {!contadas ? (
        <>
          <Text style={styles.consigna}>Marca las casillas de «sello y menor que 3».</Text>
          <BotonMarca texto="Comprobar casillas" icono="checkmark-done" onPress={comprobar} />
        </>
      ) : logrado ? (
        <>
          <Resultado texto="Contando: 2 de 12. Multiplicando: 1/2 × 2/6 = 2/12. Da lo mismo porque 2 lados × 6 números = 12 casillas: multiplicar es contar parejas sin dibujarlas." />
          <MapaNuevo hasta={3} />
        </>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Ganas con 2 de 12 casillas: P = 2/12. ¿Se puede calcular sin la tabla?</Text>
          <Text style={styles.consigna}>P(sello) = 1/2 y P(menor que 3) = 2/6. ¿Qué cuenta da 2/12?</Text>
          <Segmentado opciones={OPCIONES_Y} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Urna viva: muestra lo que hay al momento de la rama elegida ─────────────────────────

const nombreBolita = (l: string) => (l === 'R' ? 'roja' : 'azul');

export function Urna({ rama, conReposicion }: { rama: Rama | null; conReposicion: boolean }) {
  // En una rama del 2.º nivel, la primera letra es la bolita que ya salió
  const primera = rama && rama.length === 2 ? rama[0] : null;
  const fuera = primera && !conReposicion ? primera : null;
  const rojas = 3 - (fuera === 'R' ? 1 : 0);
  const azules = 2 - (fuera === 'A' ? 1 : 0);
  const estado = `${primera ?? '0'}${fuera ?? ''}`;
  const quedan = `${rojas} ${rojas === 1 ? 'roja' : 'rojas'} y ${azules} ${azules === 1 ? 'azul' : 'azules'} de ${rojas + azules}`;
  const texto = !primera
    ? 'Para la 1.ª bolita: 3 rojas y 2 azules, 5 en total.'
    : conReposicion
      ? `Salió ${nombreBolita(primera)} y la devolviste: quedan ${quedan}.`
      : `Salió ${nombreBolita(primera)} y quedó afuera: quedan ${quedan}.`;

  return (
    <View style={styles.urnaBloque} accessibilityLabel={texto}>
      <Text style={styles.pie}>Urna · {conReposicion ? 'con reposición' : 'sin reposición'}</Text>
      <View style={styles.urnaFila}>
        <View style={[styles.urna, styles.urnaBorde]}>
          {Array.from({ length: rojas }, (_, i) => (
            <Animated.View key={`r${i}${estado}`} entering={ZoomIn.duration(200).reduceMotion(RM)}>
              <Bolita color="rojo" lado={24} />
            </Animated.View>
          ))}
          {Array.from({ length: azules }, (_, i) => (
            <Animated.View key={`a${i}${estado}`} entering={ZoomIn.duration(200).reduceMotion(RM)}>
              <Bolita color="azul" lado={24} />
            </Animated.View>
          ))}
        </View>
        <View style={styles.afuera}>
          <Text style={styles.afueraEtq}>{conReposicion ? 'Se devuelve' : 'Afuera'}</Text>
          {primera ? (
            <Animated.View key={estado} entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.afueraBolita}>
              <View style={fuera ? undefined : { opacity: 0.45 }}>
                <Bolita color={primera === 'R' ? 'rojo' : 'azul'} lado={24} />
              </View>
              <Text style={styles.afueraTxt}>{fuera ? '✕' : '↺'}</Text>
            </Animated.View>
          ) : (
            <Text style={styles.afueraTxt}>—</Text>
          )}
        </View>
      </View>
      <Text style={styles.urnaTxt}>{texto}</Text>
    </View>
  );
}

// ─── Árbol de dos extracciones (paso 4) ──────────────────────────────────────────────────

export type Rama = 'R' | 'A' | 'RR' | 'RA' | 'AR' | 'AA';
const NIVEL1: Rama[] = ['R', 'A'];
const HOJAS: Rama[] = ['RR', 'RA', 'AR', 'AA'];
const ALTO_ARBOL = 256;

const colorDe = (letra: string) => (letra === 'R' ? C_ROJO : C_AZUL);

function NodoBolita({ x, y, letra }: { x: number; y: number; letra: string }) {
  return (
    <View style={[styles.nodo, { left: x - 13, top: y - 13 }]}>
      <Bolita color={letra === 'R' ? 'rojo' : 'azul'} lado={24} />
    </View>
  );
}

export function ArbolUrna({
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
            <Text style={styles.raizTxt}>1.ª bolita</Text>
          </View>
          {NIVEL1.map((r) => (
            <NodoBolita key={`n${r}`} x={x1[r as 'R' | 'A']} y={y1} letra={r} />
          ))}
          {HOJAS.map((h) => (
            <View key={`h${h}`} style={{ position: 'absolute', left: (x2[h] ?? 0) - 24, top: y2 - 13, width: 48, alignItems: 'center' }}>
              <Bolita color={h[1] === 'R' ? 'rojo' : 'azul'} lado={24} />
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
      return onError(pistasRama[mala] ?? 'Revisa esa rama: mira la urna de arriba y cuenta las bolitas que hay en ese momento.');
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
      <Urna rama={ramasOk ? (caminos[0] ?? null) : seleccion} conReposicion={conReposicion} />
      <ArbolUrna valores={valores} editables={ramasOk ? [] : editables} seleccion={ramasOk ? null : seleccion} onTocar={setSeleccion} caminos={caminos} />

      {!ramasOk ? (
        <>
          <Text style={styles.pie}>Toca un «?» del árbol y elige su fracción.</Text>
          <Paleta fracciones={fracciones} onElegir={poner} activa={!!seleccion} />
          <BotonMarca texto="Comprobar ramas" icono="git-branch" onPress={comprobar} />
        </>
      ) : logrado ? (
        <>
          <Resultado texto={preguntas[preguntas.length - 1]?.ok ?? ''} />
          <MapaNuevo hasta={4} />
        </>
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

// ─── Paso 4: árbol sin reposición ────────────────────────────────────────────────────────

const SIN_FIJOS: Partial<Record<Rama, string>> = { R: '3/5', A: '2/5' };
const SIN_ESPERADOS: Partial<Record<Rama, string>> = { RR: '2/4', RA: '2/4', AR: '3/4', AA: '1/4' };
const SIN_PISTAS: Partial<Record<Rama, string>> = {
  RR: 'La roja quedó afuera: en la urna quedan 4 bolitas y solo 2 rojas.',
  RA: 'La roja quedó afuera: quedan 4 bolitas, y las 2 azules siguen ahí.',
  AR: 'La azul quedó afuera: quedan 4 bolitas, y las 3 rojas siguen ahí.',
  AA: 'La azul quedó afuera: quedan 4 bolitas y solo 1 azul.',
};
const SIN_PREGUNTAS: Pregunta[] = [
  {
    texto: 'Si devolvieras la primera, sería 3/5 × 3/5. Sin devolverla, sigue el camino marcado: ¿cuánto vale P(rojo y rojo)?',
    caminos: ['RR'],
    opciones: ['3/5 × 3/5 = 9/25', '3/5 × 2/4 = 3/10', '3/5 + 2/4 = 11/10'],
    correcta: 1,
    pistas: {
      0: 'Eso sería devolviendo la bolita. Aquí la primera no vuelve: la segunda rama del camino es 2/4.',
      2: 'En un camino las ramas se multiplican. 11/10 es más que 1.',
    },
    ok: 'P(rojo y rojo) = 3/5 × 2/4 = 3/10. Sin reposición, la 2.ª rama cuenta lo que queda en la urna.',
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

// ─── Gráfico de cierre: el mapa completo ─────────────────────────────────────────────────

export function GraficoReglasProbabilidad() {
  return (
    <View style={styles.cierreWrap}>
      <MapaReglas hasta={4} ejemplos />
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: 10 },
  consigna: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  lienzo: { width: '100%', borderRadius: 16, backgroundColor: LIENZO, overflow: 'hidden' },

  urnaBloque: { gap: 6 },
  urnaFila: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 14 },
  // Boca de la urna: un borde superior grueso y más claro que los costados
  urnaBorde: { borderTopWidth: 5, borderTopColor: '#cbd5e1', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  urna: {
    width: 150,
    minHeight: 64,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#94a3b8',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    backgroundColor: 'rgba(148,163,184,0.08)',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'center',
    gap: 5,
  },
  afuera: {
    width: 84,
    minHeight: 64,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 4,
  },
  afueraEtq: { color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  afueraBolita: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  afueraTxt: { color: '#fde68a', fontSize: 15, fontWeight: '900' },
  urnaTxt: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  bolita: { borderWidth: 1.5, borderBottomWidth: 3 },
  bolitaRojo: { backgroundColor: '#ef4444', borderColor: '#fca5a5', borderBottomColor: '#991b1b' },
  bolitaAzul: { backgroundColor: '#3b82f6', borderColor: '#93c5fd', borderBottomColor: '#1e3a8a' },
  bolitaBrillo: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.6)', marginTop: 3, marginLeft: 4 },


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
  cartaDoble: { borderColor: C_ORO, borderWidth: 4 },
  cartaFranjas: { position: 'absolute', left: 4, right: 4, bottom: 4, height: 7, flexDirection: 'row', gap: 2 },
  cartaFranja: { flex: 1, borderRadius: 3 },
  cartaX2: { position: 'absolute', top: -8, right: -8, paddingHorizontal: 5, height: 20, borderRadius: 10, backgroundColor: C_ORO, alignItems: 'center', justifyContent: 'center' },
  cartaX2Txt: { color: '#0f172a', fontSize: 11, fontWeight: '900' },
  leyenda: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  leyendaColor: { width: 16, height: 16, borderRadius: 5 },

  tablaMD: { gap: 6, padding: 8, borderRadius: 14, backgroundColor: LIENZO },
  filaMD: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  cabMD: { width: 50 },
  cabMDTxt: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '900' },
  cabDado: { flex: 1, color: colors.textSecondary, fontSize: 13, fontWeight: '900', textAlign: 'center' },
  celdaMD: { flex: 1, height: 42, borderRadius: 9, borderWidth: 1.5, borderColor: '#475569', backgroundColor: '#171F33', alignItems: 'center', justifyContent: 'center' },
  celdaMDSel: { borderColor: C_VIOLET, borderWidth: 2.5, backgroundColor: '#3b2a6b' },
  celdaMDTxt: { color: '#cbd5e1', fontSize: 13, fontWeight: '900' },
  cartaValor: { fontSize: 22, fontWeight: '900' },
  cartaPalo: { fontSize: 20, fontWeight: '900', marginTop: -2 },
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
  letrero: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: `${C_VIOLET}88`,
    backgroundColor: LIENZO,
  },
  letreroTxt: { color: '#f8fafc', fontSize: 20, fontWeight: '900', textAlign: 'center' },
  fichasCaras: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  fichaCara: {
    minWidth: 92,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: `${C_VIOLET}88`,
    backgroundColor: `${C_VIOLET}14`,
    alignItems: 'center',
  },
  fichaCaraTxt: { color: '#cbd5e1', fontSize: 12, fontWeight: '800' },
  fichaCaraP: { color: C_VIOLET, fontSize: 18, fontWeight: '900' },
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

  mapa: { flexDirection: 'row', gap: 8 },
  mapaCol: { flex: 1, gap: 6 },
  mapaCab: { paddingVertical: 5, paddingHorizontal: 6, borderRadius: 10, borderWidth: 1.5, backgroundColor: LIENZO, alignItems: 'center' },
  mapaCabTxt: { fontSize: 15, fontWeight: '900' },
  mapaCabSub: { color: colors.textSecondary, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  casilla: {
    minHeight: 58,
    padding: 7,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#171F33',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  casillaActiva: { borderColor: C_ORO, borderWidth: 2.5 },
  casillaPregunta: { color: '#cbd5e1', fontSize: 11, fontWeight: '800', textAlign: 'center' },
  casillaRegla: { fontSize: 13, fontWeight: '900', textAlign: 'center' },
  casillaVacia: { color: colors.textMuted, fontSize: 15, fontWeight: '900' },
  casillaEjemplo: { color: '#f8fafc', fontSize: 12, fontWeight: '800', textAlign: 'center' },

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

  enunciado: {
    minHeight: 70,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#64748b',
    borderBottomWidth: 4,
    borderBottomColor: '#0f172a',
    justifyContent: 'center',
  },
  enunciadoTxt: { color: '#f8fafc', fontSize: 15, fontWeight: '900', textAlign: 'center', lineHeight: 21 },
});
