import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  FadeInDown,
  interpolate,
  LinearTransition,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import Svg, { Line, Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L40 (Proporcionalidad). Antes de calcular hay que decidir si la relación es
 * directa (las dos cantidades cambian igual) o inversa (una sube y la otra baja). Mecánicas
 * propias de esta lección: deslizador que se arrastra, tarjetas que se lanzan a un lado y un
 * rectángulo de trabajo que se reacomoda sin cambiar su área.
 */

const colors = Colors.dark;
const C_DIR = '#22d3ee';
const C_INV = '#a78bfa';
const RM = ReduceMotion.System;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

type Relacion = 'directa' | 'inversa';

const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ─── Piezas con volumen ──────────────────────────────────────────────────────────────────

function Pera() {
  return (
    <View style={styles.peraCanto}>
      <LinearGradient colors={['#ecfccb', '#65a30d']} start={{ x: 0.2, y: 0 }} end={{ x: 0.6, y: 1 }} style={styles.pera} />
    </View>
  );
}

function Pintor() {
  return (
    <View style={styles.pintorCanto}>
      <LinearGradient colors={['#ddd6fe', '#7c3aed']} start={{ x: 0.2, y: 0 }} end={{ x: 0.6, y: 1 }} style={styles.pintor}>
        <Ionicons name="person" size={12} color="#ffffff" />
      </LinearGradient>
    </View>
  );
}

/** Barra horizontal cuyo relleno cambia de largo con una transición. */
function Barra({ fraccion, color, texto, flecha }: { fraccion: number; color: string; texto: string; flecha: number }) {
  return (
    <View style={styles.barraFila}>
      <View style={styles.barraPista}>
        <Animated.View
          style={[
            styles.barraRelleno,
            {
              width: `${Math.round(fraccion * 100)}%`,
              backgroundColor: color,
              transitionProperty: 'width',
              transitionDuration: 220,
              transitionTimingFunction: 'ease-out',
            },
          ]}
        />
      </View>
      <Text style={[styles.barraTexto, { color }]}>{texto}</Text>
      <View style={styles.flecha}>
        {flecha !== 0 && (
          <Animated.View key={flecha} entering={FadeIn.duration(160).reduceMotion(RM)}>
            <Ionicons name={flecha > 0 ? 'arrow-up' : 'arrow-down'} size={16} color={color} />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

function Constante({ texto, color }: { texto: string; color: string }) {
  return (
    <View style={[styles.constante, { borderColor: `${color}66`, backgroundColor: `${color}14` }]}>
      <Ionicons name="lock-closed" size={12} color={color} />
      <Text style={[styles.constanteTxt, { color }]}>{texto}</Text>
    </View>
  );
}

// ─── Deslizador que se arrastra con el dedo ──────────────────────────────────────────────

const PERILLA = 34;
const MARGEN = PERILLA / 2;

function Deslizador({
  total,
  indice,
  onCambiar,
  etiqueta,
  valorTexto,
}: {
  total: number;
  indice: number;
  onCambiar: (i: number) => void;
  etiqueta: string;
  valorTexto: string;
}) {
  const ancho = useSharedValue(0);
  const x = useSharedValue(0);
  const ultimo = useSharedValue(indice);
  const arrastrando = useSharedValue(false);

  // Si el valor cambia desde fuera (accesibilidad), la perilla viaja hasta su marca.
  useEffect(() => {
    ultimo.set(indice);
    if (!arrastrando.get() && ancho.get() > 0) {
      x.set(withTiming((indice / (total - 1)) * ancho.get(), { duration: 200, easing: EASE_OUT, reduceMotion: RM }));
    }
  }, [indice, total, ancho, x, ultimo, arrastrando]);

  const mover = (px: number) => {
    'worklet';
    const w = ancho.get();
    if (w <= 0) return;
    const p = Math.max(0, Math.min(w, px));
    x.set(p);
    const i = Math.round((p / w) * (total - 1));
    if (i !== ultimo.get()) {
      ultimo.set(i);
      scheduleOnRN(onCambiar, i);
    }
  };

  const encajar = () => {
    'worklet';
    x.set(withSpring((ultimo.get() / (total - 1)) * ancho.get(), { duration: 300, dampingRatio: 1, reduceMotion: RM }));
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .failOffsetY([-14, 14])
    .onStart(() => arrastrando.set(true))
    .onUpdate((e) => mover(e.x - MARGEN))
    .onFinalize(() => {
      arrastrando.set(false);
      encajar();
    });
  const tap = Gesture.Tap().onEnd((e) => {
    mover(e.x - MARGEN);
    encajar();
  });

  const estiloPerilla = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const estiloRelleno = useAnimatedStyle(() => ({ width: x.get() }));

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={etiqueta}
      accessibilityValue={{ text: valorTexto }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'increment') onCambiar(Math.min(total - 1, indice + 1));
        if (e.nativeEvent.actionName === 'decrement') onCambiar(Math.max(0, indice - 1));
      }}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={Gesture.Race(pan, tap)}>
          <View
            style={styles.deslizador}
            onLayout={(e) => {
              const w = e.nativeEvent.layout.width - PERILLA;
              ancho.set(w);
              x.set((ultimo.get() / (total - 1)) * w);
            }}>
            <View style={styles.deslizadorPista}>
              <View style={styles.deslizadorMarcas}>
                {Array.from({ length: total }, (_, i) => (
                  <View key={i} style={[styles.marca, i <= indice && styles.marcaActiva]} />
                ))}
              </View>
            </View>
            <Animated.View style={[styles.deslizadorRelleno, estiloRelleno]} />
            <Animated.View style={[styles.perilla, estiloPerilla]}>
              <LinearGradient colors={['#7c3aed', '#4f46e5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.perillaFondo}>
                <Ionicons name="code-outline" size={16} color="#ffffff" />
              </LinearGradient>
            </Animated.View>
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
    </View>
  );
}

// ─── Intro: un deslizador mueve peras y pintores a la vez ────────────────────────────────

const PRECIO_KG = 1200;
const MINUTOS_UNO = 60;
const MAX_INTRO = 6;

/** Fase Descubrir: al arrastrar, el precio crece con los kilos y los minutos bajan con más pintores. */
export function EscenaProporcionalidadIntro({ onMeta }: { onMeta: () => void }) {
  const [estado, setEstado] = useState({ indice: 1, previo: 1, visitados: [1] });
  const metaAvisada = useRef(false);
  const n = estado.indice + 1;
  const dir = Math.sign(estado.indice - estado.previo);
  const descubierto = estado.visitados.length >= 4;

  useEffect(() => {
    if (descubierto && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [descubierto, onMeta]);

  const cambiar = (i: number) =>
    setEstado((e) =>
      e.indice === i
        ? e
        : { indice: i, previo: e.indice, visitados: e.visitados.includes(i) ? e.visitados : [...e.visitados, i] }
    );

  return (
    <Tarjeta logrado={descubierto}>
      <View style={[styles.panel, { borderColor: `${C_DIR}44` }]}>
        <View style={styles.panelCabecera}>
          <Ionicons name="basket-outline" size={16} color={C_DIR} />
          <Text style={styles.panelTitulo}>
            {n} kg de peras
          </Text>
        </View>
        <View style={styles.fichas}>
          {Array.from({ length: n }, (_, i) => (
            <Animated.View
              key={i}
              entering={ZoomIn.duration(180).reduceMotion(RM)}
              exiting={ZoomOut.duration(140).reduceMotion(RM)}>
              <Pera />
            </Animated.View>
          ))}
        </View>
        <Barra fraccion={n / MAX_INTRO} color={C_DIR} texto={`$${miles(n * PRECIO_KG)}`} flecha={dir} />
        <Constante texto={`precio ÷ kilos = $${miles(PRECIO_KG)}`} color={C_DIR} />
      </View>

      <View style={[styles.panel, { borderColor: `${C_INV}44` }]}>
        <View style={styles.panelCabecera}>
          <Ionicons name="color-palette-outline" size={16} color={C_INV} />
          <Text style={styles.panelTitulo}>
            {n} {n === 1 ? 'pintor' : 'pintores'} en la misma pared
          </Text>
        </View>
        <View style={styles.fichas}>
          {Array.from({ length: n }, (_, i) => (
            <Animated.View
              key={i}
              entering={ZoomIn.duration(180).reduceMotion(RM)}
              exiting={ZoomOut.duration(140).reduceMotion(RM)}>
              <Pintor />
            </Animated.View>
          ))}
        </View>
        <Barra fraccion={1 / n} color={C_INV} texto={`${MINUTOS_UNO / n} min`} flecha={-dir} />
        <Constante texto={`pintores × minutos = ${MINUTOS_UNO}`} color={C_INV} />
      </View>

      <Deslizador
        total={MAX_INTRO}
        indice={estado.indice}
        onCambiar={cambiar}
        etiqueta="Kilos de peras y cantidad de pintores"
        valorTexto={`${n} kilos y ${n} pintores`}
      />
      <Text style={[styles.estado, descubierto && { color: '#86efac' }]}>
        {descubierto
          ? 'Las peras y el precio suben juntos. Con más pintores, los minutos bajan.'
          : 'Arrastra el círculo y mira qué número nunca cambia.'}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso: tarjetas que se lanzan a la izquierda (inversa) o a la derecha (directa) ──────

type Situacion = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  corto: string;
  relacion: Relacion;
  pista: string;
};

const SITUACIONES: Situacion[] = [
  {
    icono: 'cart-outline',
    texto: 'Los kilos de pan que compras y lo que pagas.',
    corto: 'Pan y precio',
    relacion: 'directa',
    pista: 'Haz la prueba del doble: si compras el doble de kilos, ¿pagas más o menos?',
  },
  {
    icono: 'color-palette-outline',
    texto: 'Los pintores y las horas que tardan en pintar la misma sala.',
    corto: 'Pintores y horas',
    relacion: 'inversa',
    pista: 'Haz la prueba del doble: con el doble de pintores en la misma sala, ¿tardan más o menos horas?',
  },
  {
    icono: 'bus-outline',
    texto: 'La velocidad de un bus y el tiempo que demora en hacer el mismo viaje.',
    corto: 'Velocidad y tiempo',
    relacion: 'inversa',
    pista: 'Haz la prueba del doble: si el bus va al doble de velocidad por el mismo camino, ¿demora más o menos?',
  },
  {
    icono: 'car-outline',
    texto: 'Los litros de bencina y los kilómetros que alcanza a recorrer un auto.',
    corto: 'Bencina y kilómetros',
    relacion: 'directa',
    pista: 'Haz la prueba del doble: con el doble de bencina, ¿el auto recorre más o menos kilómetros?',
  },
  {
    icono: 'gift-outline',
    texto: 'Los invitados a un cumpleaños y el trozo de la misma torta que le toca a cada uno.',
    corto: 'Invitados y trozo',
    relacion: 'inversa',
    pista: 'Haz la prueba del doble: si llegan el doble de invitados y la torta es la misma, ¿el trozo de cada uno es más grande o más chico?',
  },
  {
    icono: 'time-outline',
    texto: 'Las horas que trabajas y lo que ganas, con el mismo pago por hora.',
    corto: 'Horas y sueldo',
    relacion: 'directa',
    pista: 'Haz la prueba del doble: si trabajas el doble de horas con el mismo pago por hora, ¿ganas más o menos?',
  },
];

const LANZAR = 460;

function Carta({
  situacion,
  siguiente,
  onElegir,
  onSalio,
}: {
  situacion: Situacion;
  siguiente?: Situacion;
  onElegir: (lado: Relacion) => boolean;
  onSalio: () => void;
}) {
  const tx = useSharedValue(0);
  const [decidida, setDecidida] = useState(false);

  const lanzar = (lado: Relacion, velocidad: number) => {
    if (decidida) return;
    if (onElegir(lado)) {
      setDecidida(true);
      tx.set(
        withTiming(lado === 'directa' ? LANZAR : -LANZAR, { duration: 240, easing: EASE_OUT, reduceMotion: RM }, (fin) => {
          if (fin) scheduleOnRN(onSalio);
        })
      );
      return;
    }
    // Rebota de vuelta al centro: la decisión no fue correcta.
    tx.set(
      withSequence(
        withTiming(lado === 'directa' ? 34 : -34, { duration: 110, easing: EASE_OUT, reduceMotion: RM }),
        withSpring(0, { duration: 400, dampingRatio: 0.55, velocity: velocidad, reduceMotion: RM })
      )
    );
  };

  const pan = Gesture.Pan()
    .enabled(!decidida)
    .activeOffsetX([-10, 10])
    .failOffsetY([-16, 16])
    .onUpdate((e) => tx.set(e.translationX))
    .onEnd((e) => {
      const decide = Math.abs(e.translationX) > 90 || Math.abs(e.velocityX) > 700;
      if (!decide) {
        tx.set(withSpring(0, { duration: 400, dampingRatio: 0.8, velocity: e.velocityX, reduceMotion: RM }));
        return;
      }
      scheduleOnRN(lanzar, e.translationX + e.velocityX * 0.1 > 0 ? 'directa' : 'inversa', e.velocityX);
    });

  const estiloCarta = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { rotate: `${tx.get() / 18}deg` }],
  }));
  const estiloDirecta = useAnimatedStyle(() => ({
    opacity: interpolate(tx.get(), [0, 80], [0, 1], Extrapolation.CLAMP),
  }));
  const estiloInversa = useAnimatedStyle(() => ({
    opacity: interpolate(tx.get(), [-80, 0], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <>
      <View style={styles.mazo}>
        {siguiente && (
          <View style={[styles.carta, styles.cartaAtras]}>
            <Ionicons name={siguiente.icono} size={26} color="#64748b" />
            <Text style={styles.cartaTextoAtras} numberOfLines={3}>
              {siguiente.texto}
            </Text>
          </View>
        )}
        <GestureDetector gesture={pan}>
          <Animated.View entering={FadeIn.duration(180).reduceMotion(RM)} style={[styles.carta, estiloCarta]}>
            <LinearGradient
              colors={['#273556', '#141c33']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.4, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Animated.View style={[styles.sello, styles.selloDirecta, estiloDirecta]}>
              <Text style={[styles.selloTxt, { color: C_DIR }]}>DIRECTA</Text>
            </Animated.View>
            <Animated.View style={[styles.sello, styles.selloInversa, estiloInversa]}>
              <Text style={[styles.selloTxt, { color: C_INV }]}>INVERSA</Text>
            </Animated.View>
            <Ionicons name={situacion.icono} size={30} color="#e2e8f0" />
            <Text style={styles.cartaTexto}>{situacion.texto}</Text>
            <Text style={styles.cartaAyuda}>Si una cantidad sube, ¿la otra sube o baja?</Text>
          </Animated.View>
        </GestureDetector>
      </View>
      <View style={styles.botonesCarta}>
        <BotonLado texto="Inversa" icono="arrow-back" color={C_INV} deshabilitado={decidida} onPress={() => lanzar('inversa', 0)} />
        <BotonLado texto="Directa" icono="arrow-forward" color={C_DIR} deshabilitado={decidida} onPress={() => lanzar('directa', 0)} derecha />
      </View>
    </>
  );
}

function BotonLado({
  texto,
  icono,
  color,
  onPress,
  deshabilitado,
  derecha = false,
}: {
  texto: string;
  icono: keyof typeof Ionicons.glyphMap;
  color: string;
  onPress: () => void;
  deshabilitado: boolean;
  derecha?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Es ${texto.toLowerCase()}`}
      disabled={deshabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        styles.botonLado,
        { borderColor: `${color}88`, backgroundColor: `${color}16`, transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}>
      {!derecha && <Ionicons name={icono} size={18} color={color} />}
      <Text style={[styles.botonLadoTxt, { color }]}>{texto}</Text>
      {derecha && <Ionicons name={icono} size={18} color={color} />}
    </Pressable>
  );
}

function Pila({ titulo, color, items }: { titulo: string; color: string; items: string[] }) {
  return (
    <View style={[styles.pila, { borderColor: `${color}44` }]}>
      <Text style={[styles.pilaTitulo, { color }]}>
        {titulo} · {items.length}
      </Text>
      {items.map((t) => (
        <Animated.View key={t} entering={FadeInDown.duration(220).reduceMotion(RM)} style={[styles.pilaItem, { backgroundColor: `${color}18` }]}>
          <Text style={styles.pilaItemTxt}>{t}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

/** Seis situaciones: el alumno decide si cada relación es directa o inversa. */
export function EscenaClasificarRelacion({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? SITUACIONES.length : 0);
  const hechas = SITUACIONES.slice(0, indice);
  const logrado = indice >= SITUACIONES.length;
  // Al terminar no hay situación actual. No leer sus propiedades fuera de un manejador: el
  // compilador de React las evalúa al renderizar para memorizar las funciones.
  const situacion: Situacion | undefined = SITUACIONES[indice];

  const elegir = (lado: Relacion) => {
    const s = SITUACIONES[indice];
    if (!s) return false;
    if (s.relacion !== lado) {
      onError(s.pista);
      return false;
    }
    return true;
  };

  const salio = () => {
    const siguiente = indice + 1;
    setIndice(siguiente);
    if (siguiente === SITUACIONES.length) onCompletado();
  };

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={logrado}>
        {logrado || !situacion ? (
          <Resultado texto="Clasificaste las 6 situaciones" />
        ) : (
          <>
            <Text style={styles.estado}>
              Situación {indice + 1} de {SITUACIONES.length} · desliza la tarjeta
            </Text>
            <Carta key={indice} situacion={situacion} siguiente={SITUACIONES[indice + 1]} onElegir={elegir} onSalio={salio} />
          </>
        )}
        <View style={styles.pilas}>
          <Pila titulo="Inversa" color={C_INV} items={hechas.filter((s) => s.relacion === 'inversa').map((s) => s.corto)} />
          <Pila titulo="Directa" color={C_DIR} items={hechas.filter((s) => s.relacion === 'directa').map((s) => s.corto)} />
        </View>
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Pasos: escalera de operaciones (directa = lo mismo, inversa = lo contrario) ─────────

type Op = { signo: '×' | '÷'; n: number };
type Fila = { a: number; b: number; opA?: Op; opB?: Op };

const aplicar = (v: number, op: Op) => (op.signo === '×' ? v * op.n : v / op.n);
const contraria = (op: Op): Op => ({ signo: op.signo === '×' ? '÷' : '×', n: op.n });
const txtOp = (op: Op) => `${op.signo} ${op.n}`;

type ConfigEscalera = {
  relacion: Relacion;
  inicio: [number, number];
  meta: number;
  maxA: number;
  operaciones: Op[];
  /** Camino que se muestra cuando el paso ya estaba resuelto. */
  camino: Op[];
  nombreA: string;
  nombreB: string;
  fmtA: (v: number) => string;
  fmtB: (v: number) => string;
  colorA: string;
  colorB: string;
  preguntaA: string;
  errorB: (op: Op) => string;
  textoFinal: string;
  visual: (a: number, b: number) => ReactNode;
};

function construir(cfg: ConfigEscalera): Fila[] {
  const filas: Fila[] = [{ a: cfg.inicio[0], b: cfg.inicio[1] }];
  for (const op of cfg.camino) {
    const ult = filas[filas.length - 1];
    const opB = cfg.relacion === 'directa' ? op : contraria(op);
    filas.push({ a: aplicar(ult.a, op), b: aplicar(ult.b, opB), opA: op, opB });
  }
  return filas;
}

const MAX_FILAS = 5;

function Escalera({ acertado, onError, onCompletado, cfg }: PropsEscenaPaso & { cfg: ConfigEscalera }) {
  const [filas, setFilas] = useState<Fila[]>(() => (acertado ? construir(cfg) : [{ a: cfg.inicio[0], b: cfg.inicio[1] }]));
  const [pendiente, setPendiente] = useState<Op | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const actual = filas[filas.length - 1];
  const logrado = actual.a === cfg.meta;
  const sacudida = useSharedValue(0);
  const estiloSacudida = useAnimatedStyle(() => ({ transform: [{ translateX: sacudida.get() }] }));

  const elegirA = (op: Op) => {
    const nuevo = aplicar(actual.a, op);
    if (!Number.isInteger(nuevo) || nuevo < 1 || nuevo > cfg.maxA) {
      setAviso(`${cfg.fmtA(actual.a)} ${txtOp(op)} no da un número entero entre 1 y ${cfg.maxA}. Prueba otra operación.`);
      return;
    }
    setAviso(null);
    setPendiente(op);
  };

  const elegirB = (opB: Op) => {
    if (!pendiente) return;
    const correcta = cfg.relacion === 'directa' ? pendiente : contraria(pendiente);
    if (opB.signo !== correcta.signo) {
      sacudida.set(
        withSequence(
          withTiming(-8, { duration: 60, reduceMotion: RM }),
          withTiming(8, { duration: 60, reduceMotion: RM }),
          withTiming(-5, { duration: 60, reduceMotion: RM }),
          withTiming(0, { duration: 60, reduceMotion: RM })
        )
      );
      onError(cfg.errorB(pendiente));
      return;
    }
    const fila: Fila = { a: aplicar(actual.a, pendiente), b: aplicar(actual.b, correcta), opA: pendiente, opB: correcta };
    setFilas([...filas, fila]);
    setPendiente(null);
    if (fila.a === cfg.meta) onCompletado();
  };

  const deshacer = () => {
    setAviso(null);
    if (pendiente) {
      setPendiente(null);
      return;
    }
    setFilas(filas.slice(0, -1));
  };

  const reiniciar = () => {
    setAviso(null);
    setPendiente(null);
    setFilas([{ a: cfg.inicio[0], b: cfg.inicio[1] }]);
  };

  const opcionesB = pendiente
    ? filas.length % 2 === 0
      ? [pendiente, contraria(pendiente)]
      : [contraria(pendiente), pendiente]
    : [];
  const sinEspacio = filas.length >= MAX_FILAS && !logrado;

  return (
    <Tarjeta logrado={logrado}>
      {cfg.visual(actual.a, actual.b)}

      <View style={styles.escalera}>
        <View style={styles.fila}>
          <Text style={[styles.cabecera, { color: cfg.colorA }]}>{cfg.nombreA}</Text>
          <View style={styles.filaFlecha} />
          <Text style={[styles.cabecera, { color: cfg.colorB }]}>{cfg.nombreB}</Text>
        </View>
        {filas.map((f, i) => {
          const ultima = i === filas.length - 1;
          return (
            <Animated.View key={i} entering={FadeInDown.duration(240).reduceMotion(RM)} style={styles.filaBloque}>
              {f.opA && f.opB && (
                <View style={styles.escalon}>
                  <Text style={[styles.escalonOp, { color: cfg.colorA, borderColor: `${cfg.colorA}55` }]}>{txtOp(f.opA)}</Text>
                  <Ionicons name="arrow-down" size={14} color="#475569" />
                  <Text style={[styles.escalonOp, { color: cfg.colorB, borderColor: `${cfg.colorB}55` }]}>{txtOp(f.opB)}</Text>
                </View>
              )}
              <View style={[styles.fila, styles.filaValores, ultima && styles.filaActual, ultima && logrado && styles.filaMeta]}>
                <Text style={[styles.valor, { color: cfg.colorA }]}>{cfg.fmtA(f.a)}</Text>
                <Ionicons name="arrow-forward" size={16} color="#64748b" style={styles.filaFlecha} />
                <Text style={[styles.valor, { color: cfg.colorB }]}>{cfg.fmtB(f.b)}</Text>
              </View>
            </Animated.View>
          );
        })}
        {pendiente && (
          <Animated.View entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.filaBloque}>
            <View style={styles.escalon}>
              <Text style={[styles.escalonOp, { color: cfg.colorA, borderColor: `${cfg.colorA}55` }]}>{txtOp(pendiente)}</Text>
              <Ionicons name="arrow-down" size={14} color="#475569" />
              <Text style={[styles.escalonOp, styles.escalonVacio]}>?</Text>
            </View>
            <View style={[styles.fila, styles.filaValores, styles.filaFantasma]}>
              <Text style={[styles.valor, { color: cfg.colorA }]}>{cfg.fmtA(aplicar(actual.a, pendiente))}</Text>
              <Ionicons name="arrow-forward" size={16} color="#64748b" style={styles.filaFlecha} />
              <Text style={[styles.valor, { color: '#64748b' }]}>?</Text>
            </View>
          </Animated.View>
        )}
      </View>

      {logrado ? (
        <Resultado texto={cfg.textoFinal} />
      ) : sinEspacio ? (
        <View style={styles.controles}>
          <Text style={styles.estado}>La escalera se alargó mucho. Empieza de nuevo y busca un camino más corto.</Text>
          <BotonTexto texto="Volver a empezar" icono="refresh" onPress={reiniciar} />
        </View>
      ) : pendiente ? (
        <Animated.View key="b" entering={FadeIn.duration(180).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>
            {cfg.nombreA}: {txtOp(pendiente)}. ¿Qué le pasa a {cfg.nombreB.toLowerCase()}?
          </Text>
          <Animated.View style={[styles.opcionesB, estiloSacudida]}>
            {opcionesB.map((op) => (
              <Pressable
                key={op.signo}
                accessibilityRole="button"
                accessibilityLabel={`${cfg.nombreB} ${op.signo === '×' ? 'por' : 'dividido en'} ${op.n}`}
                onPress={() => elegirB(op)}
                style={({ pressed }) => [styles.opcionB, { borderColor: `${cfg.colorB}88`, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Text style={styles.opcionBEtiqueta}>{cfg.nombreB}</Text>
                <Text style={[styles.opcionBValor, { color: cfg.colorB }]}>{txtOp(op)}</Text>
              </Pressable>
            ))}
          </Animated.View>
          <BotonTexto texto="Cambiar operación" icono="arrow-undo" onPress={deshacer} />
        </Animated.View>
      ) : (
        <Animated.View key="a" entering={FadeIn.duration(180).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>{cfg.preguntaA}</Text>
          <View style={styles.chips}>
            {cfg.operaciones.map((op) => (
              <Pressable
                key={txtOp(op)}
                accessibilityRole="button"
                accessibilityLabel={`${cfg.nombreA} ${op.signo === '×' ? 'por' : 'dividido en'} ${op.n}`}
                onPress={() => elegirA(op)}
                style={({ pressed }) => [styles.chip, { borderColor: `${cfg.colorA}77`, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Text style={[styles.chipTxt, { color: cfg.colorA }]}>{txtOp(op)}</Text>
              </Pressable>
            ))}
          </View>
          {aviso && <Text style={styles.aviso}>{aviso}</Text>}
          {filas.length > 1 && <BotonTexto texto="Deshacer el último escalón" icono="arrow-undo" onPress={deshacer} />}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

function BotonTexto({ texto, icono, onPress }: { texto: string; icono: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.botonTexto, { opacity: pressed ? 0.6 : 1 }]}>
      <Ionicons name={icono} size={15} color={colors.textSecondary} />
      <Text style={styles.botonTextoTxt}>{texto}</Text>
    </Pressable>
  );
}

// Visual de la directa: peras que aparecen y desaparecen, y la barra del precio.
const MAX_KG = 10;

function VisualPeras({ kg, precio }: { kg: number; precio: number }) {
  return (
    <View style={[styles.panel, { borderColor: `${C_DIR}44` }]}>
      <View style={styles.fichas}>
        {Array.from({ length: kg }, (_, i) => (
          <Animated.View key={i} entering={ZoomIn.duration(180).reduceMotion(RM)} exiting={ZoomOut.duration(140).reduceMotion(RM)}>
            <Pera />
          </Animated.View>
        ))}
      </View>
      <Barra fraccion={precio / (MAX_KG * PRECIO_KG)} color={C_DIR} texto={`$${miles(precio)}`} flecha={0} />
      <Constante texto={`precio ÷ kilos = $${miles(precio / kg)}`} color={C_DIR} />
    </View>
  );
}

// Visual de la inversa: 24 cuadritos de trabajo (filas = pintores, columnas = horas).
const TRABAJO = 24;
const CELDA = 10;
const SEP = 2;

function VisualRectangulo({ pintores, horas }: { pintores: number; horas: number }) {
  return (
    <View style={[styles.panel, styles.rectPanel, { borderColor: `${C_INV}44` }]}>
      <View style={[styles.rect, { width: horas * (CELDA + SEP) }]}>
        {Array.from({ length: TRABAJO }, (_, i) => (
          <Animated.View
            key={i}
            layout={LinearTransition.springify(420).dampingRatio(0.85).reduceMotion(RM)}
            style={[styles.celda, { backgroundColor: Math.floor(i / horas) % 2 === 0 ? '#8b5cf6' : '#c4b5fd' }]}
          />
        ))}
      </View>
      <Text style={styles.rectTexto}>Cada fila es un pintor y cada cuadrito, una hora de trabajo.</Text>
      <Constante texto={`${pintores} × ${horas} = ${TRABAJO} horas de trabajo`} color={C_INV} />
    </View>
  );
}

const CFG_DIRECTA: ConfigEscalera = {
  relacion: 'directa',
  inicio: [2, 2400],
  meta: 5,
  maxA: MAX_KG,
  operaciones: [
    { signo: '÷', n: 2 },
    { signo: '×', n: 5 },
    { signo: '×', n: 2 },
    { signo: '÷', n: 5 },
  ],
  camino: [
    { signo: '÷', n: 2 },
    { signo: '×', n: 5 },
  ],
  nombreA: 'Kilos',
  nombreB: 'Precio',
  fmtA: (v) => `${v} kg`,
  fmtB: (v) => `$${miles(v)}`,
  colorA: '#a3e635',
  colorB: C_DIR,
  preguntaA: '¿Qué le haces a los kilos para acercarte a 5 kg?',
  errorB: (op) =>
    `Los kilos se ${op.signo === '÷' ? 'dividieron' : 'multiplicaron'} por ${op.n}. ¿Ahora llevas más o menos peras? Piensa si el precio sube o baja junto con los kilos.`,
  textoFinal: '5 kg cuestan $6.000: el precio cambió igual que los kilos',
  visual: (a, b) => <VisualPeras kg={a} precio={b} />,
};

const CFG_INVERSA: ConfigEscalera = {
  relacion: 'inversa',
  inicio: [3, 8],
  meta: 4,
  maxA: 12,
  operaciones: [
    { signo: '÷', n: 3 },
    { signo: '×', n: 4 },
    { signo: '×', n: 2 },
    { signo: '÷', n: 2 },
  ],
  camino: [
    { signo: '÷', n: 3 },
    { signo: '×', n: 4 },
  ],
  nombreA: 'Pintores',
  nombreB: 'Horas',
  fmtA: (v) => `${v} ${v === 1 ? 'pintor' : 'pintores'}`,
  fmtB: (v) => `${v} h`,
  colorA: '#f0abfc',
  colorB: C_INV,
  preguntaA: '¿Qué le haces a los pintores para llegar a 4?',
  errorB: (op) =>
    `Ahora hay ${op.signo === '×' ? 'más' : 'menos'} pintores para la misma sala. ¿Terminan antes o después? Mira el rectángulo: el trabajo total sigue siendo 24.`,
  textoFinal: '4 pintores tardan 6 h: 4 × 6 sigue siendo 24',
  visual: (a, b) => <VisualRectangulo pintores={a} horas={b} />,
};

/** 2 kg cuestan $2.400: ¿cuánto cuestan 5 kg? Lo que se hace a los kilos se hace al precio. */
export function EscenaEscaleraDirecta(props: PropsEscenaPaso) {
  return <Escalera {...props} cfg={CFG_DIRECTA} />;
}

/** 3 pintores tardan 8 h: ¿cuánto tardan 4? Lo que se hace a los pintores, al revés a las horas. */
export function EscenaEscaleraInversa(props: PropsEscenaPaso) {
  return <Escalera {...props} cfg={CFG_INVERSA} />;
}

// ─── Cierre: la recta y la curva se dibujan solas ────────────────────────────────────────

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ORIGEN = { x: 14, y: 96 };

function puntosHiperbola(): { d: string; largo: number } {
  const pts: [number, number][] = [];
  for (let v = 0.55; v <= 6.001; v += 0.05) pts.push([ORIGEN.x + v * 19, ORIGEN.y - (3 / v) * 15]);
  let largo = 0;
  for (let i = 1; i < pts.length; i++) largo += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return { d, largo: Math.ceil(largo) };
}

const RECTA = { d: `M ${ORIGEN.x} ${ORIGEN.y} L 128 20`, largo: Math.ceil(Math.hypot(128 - ORIGEN.x, ORIGEN.y - 20)) };
const HIPERBOLA = puntosHiperbola();

function Trazo({ d, largo, color, retraso }: { d: string; largo: number; color: string; retraso: number }) {
  const avance = useSharedValue(0);
  useEffect(() => {
    avance.set(withDelay(retraso, withTiming(1, { duration: 900, easing: EASE_IN_OUT, reduceMotion: RM })));
  }, [avance, retraso]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: largo * (1 - avance.get()) }));
  return (
    <AnimatedPath
      d={d}
      stroke={color}
      strokeWidth={3.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      strokeDasharray={`${largo} ${largo}`}
      animatedProps={props}
    />
  );
}

function Grafico({ titulo, regla, color, trazo, retraso }: { titulo: string; regla: string; color: string; trazo: { d: string; largo: number }; retraso: number }) {
  return (
    <View style={[styles.grafico, { borderColor: `${color}44` }]}>
      <Text style={[styles.graficoTitulo, { color }]}>{titulo}</Text>
      <Svg width="100%" height={110} viewBox="0 0 140 106">
        <Line x1={ORIGEN.x} y1={6} x2={ORIGEN.x} y2={ORIGEN.y} stroke="#475569" strokeWidth={1.5} />
        <Line x1={ORIGEN.x} y1={ORIGEN.y} x2={136} y2={ORIGEN.y} stroke="#475569" strokeWidth={1.5} />
        <Trazo d={trazo.d} largo={trazo.largo} color={color} retraso={retraso} />
      </Svg>
      <Text style={styles.graficoRegla}>{regla}</Text>
    </View>
  );
}

/** Gráfico animado de cierre de L40: recta por el origen (directa) y curva (inversa). */
export function GraficoProporcionalidadAnimado() {
  return (
    <View style={styles.contenedor}>
      <View style={styles.graficos}>
        <Grafico titulo="Directa" regla="y ÷ x constante. Recta que pasa por el origen." color={C_DIR} trazo={RECTA} retraso={0} />
        <Grafico titulo="Inversa" regla="x · y constante. Curva que nunca toca los ejes." color={C_INV} trazo={HIPERBOLA} retraso={500} />
      </View>
      <View style={styles.trampa}>
        <Ionicons name="alert-circle-outline" size={18} color="#fbbf24" />
        <Text style={styles.trampaTxt}>Antes de calcular, haz la prueba del doble: si una se duplica, ¿la otra se duplica o se reduce a la mitad?</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  // Piezas
  peraCanto: { width: 18, height: 21, borderRadius: 9, backgroundColor: '#365314' },
  pera: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)' },
  pintorCanto: { width: 22, height: 25, borderRadius: 11, backgroundColor: '#3b0764' },
  pintor: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Paneles
  panel: { gap: 8, padding: 10, borderRadius: 16, borderWidth: 1, backgroundColor: '#0B1020' },
  panelCabecera: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  panelTitulo: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '800' },
  fichas: { minHeight: 25, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: 4 },
  barraFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barraPista: { flex: 1, height: 12, borderRadius: 6, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraRelleno: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 6 },
  barraTexto: { minWidth: 62, fontSize: 15, fontWeight: '900', textAlign: 'right', fontVariant: ['tabular-nums'] },
  flecha: { width: 16, alignItems: 'center' },
  constante: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  constanteTxt: { fontSize: 12.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  // Deslizador
  deslizador: { height: 52, justifyContent: 'center' },
  deslizadorPista: {
    position: 'absolute',
    left: MARGEN,
    right: MARGEN,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
  },
  deslizadorMarcas: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: -3 },
  marca: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#475569' },
  marcaActiva: { backgroundColor: '#ffffff' },
  deslizadorRelleno: { position: 'absolute', left: MARGEN, height: 8, borderRadius: 4, backgroundColor: '#6d28d9' },
  perilla: {
    position: 'absolute',
    left: 0,
    width: PERILLA,
    height: PERILLA,
    borderRadius: PERILLA / 2,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  perillaFondo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // Tarjetas
  mazo: { height: 184, justifyContent: 'center' },
  carta: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.3,
    borderColor: '#3b4a6b',
    overflow: 'hidden',
  },
  cartaAtras: { backgroundColor: '#111830', opacity: 0.55, transform: [{ translateY: 10 }, { scale: 0.94 }] },
  cartaTexto: { color: '#ffffff', fontSize: 16.5, fontWeight: '800', textAlign: 'center', lineHeight: 22 },
  cartaTextoAtras: { color: '#64748b', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  cartaAyuda: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  sello: { position: 'absolute', top: 12, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, borderWidth: 2 },
  selloDirecta: { left: 12, borderColor: C_DIR, transform: [{ rotate: '-10deg' }] },
  selloInversa: { right: 12, borderColor: C_INV, transform: [{ rotate: '10deg' }] },
  selloTxt: { fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  botonesCarta: { flexDirection: 'row', gap: 10 },
  botonLado: {
    flex: 1,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  botonLadoTxt: { fontSize: 15, fontWeight: '900' },
  pilas: { flexDirection: 'row', gap: 10 },
  pila: { flex: 1, gap: 5, padding: 8, borderRadius: 14, borderWidth: 1, backgroundColor: '#0B1020' },
  pilaTitulo: { fontSize: 12.5, fontWeight: '900', textAlign: 'center' },
  pilaItem: { paddingVertical: 4, paddingHorizontal: 6, borderRadius: 8 },
  pilaItemTxt: { color: '#e2e8f0', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  // Escalera
  escalera: { gap: 2 },
  filaBloque: { gap: 2 },
  fila: { flexDirection: 'row', alignItems: 'center' },
  filaValores: { minHeight: 40, paddingHorizontal: 10, borderRadius: 12, backgroundColor: '#0B1020', borderWidth: 1, borderColor: '#1e293b' },
  filaActual: { borderColor: '#475569' },
  filaMeta: { borderColor: 'rgba(74,222,128,0.6)', backgroundColor: 'rgba(74,222,128,0.08)' },
  filaFantasma: { borderStyle: 'dashed', borderColor: '#475569' },
  filaFlecha: { width: 28, textAlign: 'center' },
  cabecera: { flex: 1, fontSize: 12, fontWeight: '900', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.5 },
  valor: { flex: 1, fontSize: 17, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  escalon: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingVertical: 2 },
  escalonOp: {
    minWidth: 52,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  escalonVacio: { color: '#64748b', borderColor: '#475569', borderStyle: 'dashed' },
  controles: { gap: 10 },
  chips: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    backgroundColor: '#0B1020',
  },
  chipTxt: { fontSize: 17, fontWeight: '900' },
  opcionesB: { flexDirection: 'row', gap: 10 },
  opcionB: {
    flex: 1,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 16,
    borderWidth: 1.5,
    backgroundColor: '#0B1020',
  },
  opcionBEtiqueta: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  opcionBValor: { fontSize: 20, fontWeight: '900' },
  botonTexto: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 8 },
  botonTextoTxt: { color: colors.textSecondary, fontSize: 13, fontWeight: '800' },
  // Rectángulo de trabajo
  rectPanel: { alignItems: 'center' },
  rect: { flexDirection: 'row', flexWrap: 'wrap', gap: SEP, minHeight: 38 },
  celda: { width: CELDA, height: CELDA, borderRadius: 2.5 },
  rectTexto: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  // Cierre
  graficos: { flexDirection: 'row', gap: 10 },
  grafico: { flex: 1, gap: 4, padding: 8, borderRadius: 16, borderWidth: 1, backgroundColor: '#0B1020' },
  graficoTitulo: { fontSize: 14, fontWeight: '900', textAlign: 'center' },
  graficoRegla: { color: '#cbd5e1', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  trampa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(251,191,36,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.35)',
  },
  trampaTxt: { flex: 1, color: '#fde68a', fontSize: 13, fontWeight: '700' },
});
