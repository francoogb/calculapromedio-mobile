import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient as SvgGradient, Path, Rect, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L11 · Sistemas de ecuaciones 2×2.
 * Intro: repartir 8 entradas entre adultos y niños hasta que la caja marque el total (la cantidad
 * sola admite muchos repartos; el dinero elige uno). Pasos: plantear desde un enunciado, restar boletas (eliminación), meter un
 * sobre en la otra ecuación (sustitución), dos estanques que llegan al mismo nivel (igualación) y
 * boletas que se contradicen o se repiten (casos especiales).
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const C_V = '#a78bfa';
const C_C = '#22d3ee';
const C_A = '#fbbf24';
const C_OK = '#4ade80';
const C_ERR = '#f87171';

const pesos = (n: number) => `$${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

type Tono = { claro: string; base: string; canto: string };
const T_V: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };
const T_C: Tono = { claro: '#67e8f9', base: '#0e7490', canto: '#164e63' };
const T_A: Tono = { claro: '#fcd34d', base: '#b45309', canto: '#78350f' };

function useAncho(): [number, (e: LayoutChangeEvent) => void] {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e) => setAncho(Math.round(e.nativeEvent.layout.width))];
}

/** Ficha con volumen: degradado, canto inferior oscuro y borde de luz. */
function Pieza({ texto, tono, apagada = false, marcada = false, chica = false }: {
  texto: string; tono: Tono; apagada?: boolean; marcada?: boolean; chica?: boolean;
}) {
  return (
    <LinearGradient
      colors={[tono.claro, tono.base]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[
        styles.pieza,
        chica && styles.piezaChica,
        { borderBottomColor: tono.canto, opacity: apagada ? 0.35 : 1 },
        marcada && styles.piezaMarcada,
      ]}>
      <Text style={[styles.piezaTxt, chica && styles.piezaTxtChica]}>{texto}</Text>
    </LinearGradient>
  );
}

function Fruta({ manzana, tamano = 30, tachada = false }: { manzana: boolean; tamano?: number; tachada?: boolean }) {
  const relleno = manzana ? 'sis-manzana' : 'sis-pera';
  return (
    <View style={{ width: tamano, height: tamano }}>
      <Svg width={tamano} height={tamano} viewBox="0 0 36 38" opacity={tachada ? 0.28 : 1}>
        <Defs>
          <SvgGradient id={relleno} x1="0%" y1="0%" x2="75%" y2="100%">
            <Stop offset="0%" stopColor={manzana ? '#fda4af' : '#ecfccb'} />
            <Stop offset="100%" stopColor={manzana ? '#be123c' : '#65a30d'} />
          </SvgGradient>
        </Defs>
        <Ellipse cx={18} cy={35} rx={11} ry={2} fill="#000" opacity={0.25} />
        <Path d="M18 13 Q17 7 20 4" stroke="#b45309" strokeWidth={2.5} strokeLinecap="round" />
        <Path d="M18 10 Q22 3 29 5 Q26 11 18 10Z" fill="#4ade80" />
        <Path
          d={manzana
            ? 'M18 13 C6 6 2 17 6 26 C9 34 14 36 18 32 C22 36 28 34 31 26 C35 16 29 7 18 13Z'
            : 'M18 11 C24 11 24 19 28 23 C35 32 26 35 18 35 C10 35 2 30 8 23 C12 19 12 11 18 11Z'}
          fill={`url(#${relleno})`}
          stroke={manzana ? '#881337' : '#365314'}
          strokeWidth={1.5}
        />
        <Path d={manzana ? 'M11 16 Q8 18 9 22' : 'M14 16 Q12 19 11 22'}
          stroke="#fff" strokeWidth={2} opacity={0.55} strokeLinecap="round" />
      </Svg>
      {tachada && (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={StyleSheet.absoluteFill}>
          <Svg width={tamano} height={tamano}>
            <Line x1={4} y1={4} x2={tamano - 4} y2={tamano - 4} stroke={C_ERR} strokeWidth={3} strokeLinecap="round" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

type Compra = { m: number; p: number; precio: number };

const ecuacionCompra = (c: Compra) => {
  const t = (n: number, l: string) => (n === 1 ? l : `${n}${l}`);
  return `${t(c.m, 'x')} + ${t(c.p, 'y')} = ${miles(c.precio)}`;
};

/** Boleta de papel con las frutas, el total y su ecuación. */
function Boleta({ titulo, compra, tachar, resaltada = false }: {
  titulo: string; compra: Compra; tachar?: { m: number; p: number }; resaltada?: boolean;
}) {
  return (
    <View style={[styles.boleta, resaltada && styles.boletaResaltada]}>
      <Text style={styles.boletaTitulo}>{titulo}</Text>
      <View style={styles.boletaFrutas}>
        {Array.from({ length: compra.m }, (_, i) => (
          <Fruta key={`m${i}`} manzana tachada={!!tachar && i < tachar.m} />
        ))}
        {Array.from({ length: compra.p }, (_, i) => (
          <Fruta key={`p${i}`} manzana={false} tachada={!!tachar && i < tachar.p} />
        ))}
      </View>
      <View style={styles.boletaPie}>
        <Text style={styles.boletaTotal}>Total {pesos(compra.precio)}</Text>
        <Text style={styles.boletaEc}>{ecuacionCompra(compra)}</Text>
      </View>
    </View>
  );
}

function Leyenda() {
  return (
    <View style={styles.leyenda}>
      <Fruta manzana tamano={20} />
      <Text style={styles.leyendaTxt}>x = precio manzana</Text>
      <Fruta manzana={false} tamano={20} />
      <Text style={styles.leyendaTxt}>y = precio pera</Text>
    </View>
  );
}

/** Pieza que se arrastra (con toque largo breve) o se toca; al soltar avisa dónde cayó. */
function Arrastrable({ children, onSoltar, onTocar, deshabilitado, accesible }: {
  children: ReactNode;
  onSoltar: (x: number, y: number, volver: () => void) => void;
  onTocar: () => void;
  deshabilitado: boolean;
  accesible: string;
}) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const alzada = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const volver = () => {
    tx.set(withSpring(0, { duration: 380, dampingRatio: 0.8, reduceMotion: RM }));
    ty.set(withSpring(0, { duration: 380, dampingRatio: 0.8, reduceMotion: RM }));
    alzada.set(withTiming(0, { duration: 140, reduceMotion: RM }));
  };
  const soltarAqui = (x: number, y: number) => onSoltar(x, y, volver);

  const pan = Gesture.Pan()
    .enabled(!deshabilitado)
    .activateAfterLongPress(120)
    .onStart(() => {
      scheduleOnRN(bloquearScroll, true);
      alzada.set(withTiming(1, { duration: 120, reduceMotion: RM }));
    })
    .onUpdate((e) => {
      tx.set(e.translationX);
      ty.set(e.translationY);
    })
    .onEnd((e) => scheduleOnRN(soltarAqui, e.absoluteX, e.absoluteY))
    .onFinalize(() => scheduleOnRN(bloquearScroll, false));
  const tap = Gesture.Tap().enabled(!deshabilitado).onEnd(() => scheduleOnRN(onTocar));

  const estilo = useAnimatedStyle(() => ({
    zIndex: alzada.get() > 0 ? 20 : 1,
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: 1 + alzada.get() * 0.05 }],
  }));

  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <Animated.View style={estilo} accessible accessibilityRole="button" accessibilityLabel={accesible}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

/** ¿El punto (x, y) de la ventana cae sobre la vista? */
function caeSobre(vista: View | null, x: number, y: number, holgura = 14): Promise<boolean> {
  return new Promise((resolver) => {
    if (!vista) {
      resolver(false);
      return;
    }
    vista.measureInWindow((cx, cy, cw, ch) => {
      resolver(x >= cx - holgura && x <= cx + cw + holgura && y >= cy - holgura && y <= cy + ch + holgura);
    });
  });
}

// ─── Intro: reparto de entradas ─────────────────────────────────────────────────────────

const ENTRADAS = 8;
const P_ADULTO = 3000;
const P_NINO = 2000;
const META_CAJA = 19000;
const REPARTO_META = 3;
const totalCaja = (k: number) => k * P_ADULTO + (ENTRADAS - k) * P_NINO;

function Entrada({ adulto, ancho }: { adulto: boolean; ancho: number }) {
  const tono = adulto ? T_V : T_C;
  return (
    <LinearGradient
      colors={[tono.claro, tono.base]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.entrada, { width: ancho, borderBottomColor: tono.canto }]}>
      <Ionicons name="person" size={adulto ? 20 : 14} color="#fff" />
      <Text style={styles.entradaTxt}>{adulto ? 'A' : 'N'}</Text>
    </LinearGradient>
  );
}

export function EscenaSistemasIntro({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [k, setK] = useState(6);
  const [probados, setProbados] = useState<number[]>([6]);
  const [logrado, setLogrado] = useState(false);
  const ultimo = useSharedValue(6);

  useEffect(() => {
    if (logrado) onMeta();
  }, [logrado, onMeta]);
  const bloquearScroll = useBloqueoScroll();

  const ranura = ancho > 0 ? ancho / ENTRADAS : 1;
  const total = totalCaja(k);

  const mover = (n: number) => {
    if (logrado) return;
    setK(n);
    setProbados((p) => (p.includes(n) ? p : [...p, n]));
    if (n === REPARTO_META) setLogrado(true);
  };

  const pan = Gesture.Pan()
    .enabled(!logrado && ancho > 0)
    .minDistance(0)
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      const n = Math.max(0, Math.min(ENTRADAS, Math.round(e.x / ranura)));
      if (n !== ultimo.get()) {
        ultimo.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onUpdate((e) => {
      const n = Math.max(0, Math.min(ENTRADAS, Math.round(e.x / ranura)));
      if (n !== ultimo.get()) {
        ultimo.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onFinalize(() => scheduleOnRN(bloquearScroll, false));

  const diferencia = total - META_CAJA;
  const estadoCaja = diferencia === 0
    ? '¡Justo $19.000!'
    : diferencia > 0
      ? `Te pasaste por ${pesos(diferencia)}`
      : `Faltan ${pesos(-diferencia)}`;

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={logrado}>
        <Text style={styles.enunciado}>
          Un grupo compró 8 entradas al cine. Adulto {pesos(P_ADULTO)}, niño {pesos(P_NINO)}. Pagaron {pesos(META_CAJA)}. ¿Cuántos adultos y cuántos niños eran?
        </Text>
        <View style={styles.repartoCifras}>
          <Text style={[styles.repartoCifra, { color: C_V }]}>Adultos: {k}</Text>
          <Text style={styles.repartoSuma}>{k} + {ENTRADAS - k} = 8</Text>
          <Text style={[styles.repartoCifra, { color: C_C }]}>Niños: {ENTRADAS - k}</Text>
        </View>
        <GestureDetector gesture={pan}>
          <View style={styles.filaEntradas} onLayout={onLayout} accessible accessibilityRole="adjustable"
            accessibilityLabel={`${k} adultos y ${ENTRADAS - k} niños`}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) => {
              if (e.nativeEvent.actionName === 'increment' && k < ENTRADAS) mover(k + 1);
              if (e.nativeEvent.actionName === 'decrement' && k > 0) mover(k - 1);
            }}>
            {ancho > 0 && (
              <>
                {Array.from({ length: ENTRADAS }, (_, i) => (
                  <View key={i} style={[styles.ranura, { left: i * ranura, width: ranura }]}>
                    <Entrada adulto={i < k} ancho={ranura - 6} />
                  </View>
                ))}
                <View style={[styles.separador, { left: k * ranura - 2 }]} pointerEvents="none">
                  <View style={styles.separadorPerilla}>
                    <Ionicons name="swap-horizontal" size={14} color="#0f172a" />
                  </View>
                </View>
              </>
            )}
          </View>
        </GestureDetector>
        <Text style={styles.ejes}>Arrastra la barra blanca: a la izquierda adultos, a la derecha niños.</Text>
        <View style={[styles.caja, diferencia === 0 && styles.cajaOk]} accessibilityLiveRegion="polite">
          <Text style={styles.cajaCuenta}>
            {k} × {pesos(P_ADULTO)} + {ENTRADAS - k} × {pesos(P_NINO)} = {pesos(total)}
          </Text>
          <Text style={[styles.cajaEstado, { color: diferencia === 0 ? C_OK : C_A }]}>{estadoCaja}</Text>
        </View>
        <View style={styles.probados}>
          <Text style={styles.rotulo}>Repartos probados (todos suman 8)</Text>
          {[...probados].sort((a, b) => a - b).map((n) => (
            <Text key={n} style={[styles.probado, n === REPARTO_META && { color: C_OK }]}>
              {n} + {ENTRADAS - n} → {pesos(totalCaja(n))}{n === REPARTO_META ? ' ✓' : ''}
            </Text>
          ))}
        </View>
        {logrado && <Resultado texto="Hay 9 repartos de 8 entradas, pero solo 3 adultos y 5 niños dan $19.000." />}
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Paso 1: plantear el sistema ────────────────────────────────────────────────────────

const FICHAS_PLANTEO = ['x', 'y', '2.000x', '1.000y', '12', '17.000'];
const FRASES = ['compró 12 colaciones en total', `pagó ${pesos(17000)}`];
const RESUELTAS = ['x + y = 12', '2.000x + 1.000y = 17.000'];

function revisarPlanteo(fila: number, s: string[]): string | null {
  const izq = [s[0], s[1]];
  const der = s[2];
  const letras = ['x', 'y'];
  const dinero = ['2.000x', '1.000y'];
  const numeros = ['12', '17.000'];
  if (izq.some((t) => numeros.includes(t))) return 'A la izquierda del = van los términos con letra. El total va a la derecha.';
  if (!numeros.includes(der)) return 'A la derecha del = va el total, que es un número sin letra.';
  if (fila === 0) {
    if (izq.some((t) => dinero.includes(t))) return 'Esta frase cuenta colaciones, no pesos. Cada sándwich cuenta como 1: usa x e y solas.';
    if (der !== '12') return `${pesos(17000)} es plata. Esta frase dice cuántas colaciones hay.`;
    if (!(izq.includes('x') && izq.includes('y'))) return 'Suma sándwiches y jugos: una letra para cada uno.';
    return null;
  }
  if (izq.every((t) => letras.includes(t))) return 'x cuenta sándwiches, no pesos. Cada sándwich aporta $2.000: usa 2.000x.';
  if (izq.some((t) => letras.includes(t))) return 'Cada sándwich y cada jugo tienen precio: los dos términos deben llevar su precio.';
  if (der !== '17.000') return '12 cuenta colaciones. En esta frase el total está en pesos.';
  if (!(izq.includes('2.000x') && izq.includes('1.000y'))) return 'Suma lo que se pagó por los sándwiches y por los jugos.';
  return null;
}

export function EscenaSistemasPlantear({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fila, setFila] = useState(acertado ? 2 : 0);
  const [huecos, setHuecos] = useState<(string | null)[]>([null, null, null]);
  const terminado = useRef(acertado);
  const listo = fila >= 2;

  const poner = (t: string) => {
    if (terminado.current || listo) return;
    const i = huecos.indexOf(null);
    if (i < 0 || huecos.includes(t)) return;
    const nuevos = [...huecos];
    nuevos[i] = t;
    if (nuevos.includes(null)) {
      setHuecos(nuevos);
      return;
    }
    const error = revisarPlanteo(fila, nuevos as string[]);
    if (error) {
      setHuecos([null, null, null]);
      onError(error);
      return;
    }
    setHuecos([null, null, null]);
    if (fila === 1) {
      terminado.current = true;
      setFila(2);
      onCompletado();
    } else {
      setFila(1);
    }
  };
  const quitar = (i: number) => {
    if (listo) return;
    const nuevos = [...huecos];
    nuevos[i] = null;
    setHuecos(nuevos);
  };

  const hueco = (i: number) => {
    const t = huecos[i];
    return (
      <Pressable onPress={() => quitar(i)} accessibilityRole="button"
        accessibilityLabel={t ? `Quitar ${t}` : 'Hueco vacío'} style={[styles.hueco, t && styles.huecoLleno]}>
        {t ? <Pieza texto={t} tono={t.includes('x') ? T_V : t.includes('y') ? T_C : T_A} chica /> : null}
      </Pressable>
    );
  };

  return (
    <Tarjeta logrado={listo}>
      <Text style={styles.enunciado}>
        Un curso compró sándwiches (x) a {pesos(2000)} y jugos (y) a {pesos(1000)}:{' '}
        <Text style={[styles.frase, fila === 0 && styles.fraseActiva]}>{FRASES[0]}</Text> y{' '}
        <Text style={[styles.frase, fila === 1 && styles.fraseActiva]}>{FRASES[1]}</Text>.
      </Text>
      <View style={styles.sistema}>
        <View style={styles.llave} />
        <View style={styles.sistemaFilas}>
          {[0, 1].map((f) => (
            f < fila ? (
              <Animated.View key={f} entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.filaHecha}>
                <Text style={styles.ecHecha}>{RESUELTAS[f]}</Text>
              </Animated.View>
            ) : f === fila ? (
              <View key={f} style={styles.filaHuecos}>
                {hueco(0)}
                <Text style={styles.op}>+</Text>
                {hueco(1)}
                <Text style={styles.op}>=</Text>
                {hueco(2)}
              </View>
            ) : (
              <Text key={f} style={styles.filaPendiente}>Ecuación 2</Text>
            )
          ))}
        </View>
      </View>
      {listo ? (
        <Resultado texto="Cada frase con un total es una ecuación." />
      ) : (
        <>
          <Text style={styles.nota}>Arma la ecuación de la frase marcada. Toca una ficha para ponerla.</Text>
          <View style={styles.bandeja}>
            {FICHAS_PLANTEO.map((t) => {
              const usada = huecos.includes(t);
              return (
                <Pressable key={t} onPress={() => poner(t)} disabled={usada} accessibilityRole="button" accessibilityLabel={`Poner ${t}`}
                  style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}>
                  <Pieza texto={t} tono={t.includes('x') ? T_V : t.includes('y') ? T_C : T_A} apagada={usada} />
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: restar boletas (eliminación) ───────────────────────────────────────────────

const RONDAS_BOLETA: { a: Compra; b: Compra; copias: number }[] = [
  { a: { m: 1, p: 1, precio: 550 }, b: { m: 2, p: 1, precio: 900 }, copias: 1 },
  { a: { m: 1, p: 1, precio: 500 }, b: { m: 3, p: 2, precio: 1300 }, copias: 2 },
];

export function EscenaSistemasBoletas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ronda, setRonda] = useState(acertado ? 1 : 0);
  const [copias, setCopias] = useState(acertado ? 2 : 1);
  const [restada, setRestada] = useState(acertado);
  const [aviso, setAviso] = useState('');
  const refB = useRef<View>(null);
  const terminado = useRef(acertado);

  const r = RONDAS_BOLETA[ronda];
  const a: Compra = { m: r.a.m * copias, p: r.a.p * copias, precio: r.a.precio * copias };
  const manzana = r.b.precio - a.precio;
  const pera = r.a.precio - manzana / (r.b.m - a.m);

  const restar = () => {
    if (restada) return;
    setAviso('');
    const rr = RONDAS_BOLETA[ronda];
    const aa = { m: rr.a.m * copias, p: rr.a.p * copias };
    if (aa.p > rr.b.p || aa.m > rr.b.m) {
      onError('La boleta A ahora tiene más peras de las que hay en la B. No se pueden sacar frutas que no están: baja las copias.');
      return;
    }
    if (aa.p < rr.b.p) {
      onError(`Sobra${rr.b.p - aa.p > 1 ? 'n' : ''} ${rr.b.p - aa.p} pera${rr.b.p - aa.p > 1 ? 's' : ''} en la boleta B: la y no se fue. Copia la boleta A hasta que las peras queden parejas.`);
      return;
    }
    setRestada(true);
    if (ronda === 1 && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };
  const soltar = async (x: number, y: number, volver: () => void) => {
    const dentro = await caeSobre(refB.current, x, y);
    volver();
    if (dentro) restar();
    else setAviso('Suelta la boleta A encima de la boleta B.');
  };
  const siguiente = () => {
    setRonda(1);
    setCopias(1);
    setRestada(false);
    setAviso('');
  };

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={restada && ronda === 1}>
        <Text style={styles.progreso}>Boletas {ronda + 1} de 2</Text>
        <Leyenda />
        <Arrastrable onSoltar={soltar} onTocar={restar} deshabilitado={restada}
          accesible={`Restar la boleta A de la boleta B${copias > 1 ? `, copiada ${copias} veces` : ''}`}>
          <Boleta titulo={copias > 1 ? `Boleta A × ${copias}` : 'Boleta A'} compra={a} resaltada={!restada} />
        </Arrastrable>
        {ronda === 1 && !restada && (
          <View style={styles.copias}>
            <Text style={styles.copiasTxt}>Copias de la boleta A</Text>
            {[1, 2, 3].map((n) => (
              <Pressable key={n} onPress={() => { setCopias(n); setAviso(''); }} accessibilityRole="button"
                accessibilityState={{ selected: copias === n }} accessibilityLabel={`${n} copias`}
                style={[styles.copia, copias === n && styles.copiaSel]}>
                <Text style={[styles.copiaTxt, copias === n && { color: '#fff' }]}>× {n}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <View ref={refB} collapsable={false}>
          <Boleta titulo="Boleta B" compra={r.b} tachar={restada ? { m: a.m, p: a.p } : undefined} />
        </View>
        {aviso ? <Text style={styles.aviso}>{aviso}</Text> : null}
        {restada ? (
          <Animated.View entering={FadeInDown.duration(240).reduceMotion(RM)} style={styles.cuenta}>
            <Text style={styles.cuentaTxt}>
              Queda {r.b.m - a.m === 1 ? '1 manzana' : `${r.b.m - a.m} manzanas`} = {pesos(r.b.precio)} − {pesos(a.precio)} = {pesos(manzana)}
            </Text>
            <Text style={styles.cuentaSub}>
              x = {miles(manzana)}. En la boleta A: y = {miles(r.a.precio)} − {miles(manzana)} = {miles(pera)}
            </Text>
          </Animated.View>
        ) : (
          <Text style={styles.nota}>
            {ronda === 0
              ? 'Mantén presionada la boleta A y arrástrala sobre la B para restarla.'
              : 'Ahora las peras no calzan. Copia la boleta A antes de restarla.'}
          </Text>
        )}
        {restada && ronda === 0 && <BotonMarca texto="Siguientes boletas" icono="arrow-forward" onPress={siguiente} />}
        {restada && ronda === 1 && <Resultado texto="Al restar, la y desaparece y queda una ecuación solo con x." />}
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Paso 3: el sobre (sustitución) ─────────────────────────────────────────────────────

type DestinoSobre = 'x' | 'y' | '13';

export function EscenaSistemasSobre({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [colocado, setColocado] = useState(acertado);
  const [juntas, setJuntas] = useState(acertado);
  const [tomado, setTomado] = useState(false);
  const [elegidas, setElegidas] = useState<string[]>([]);
  const [aviso, setAviso] = useState('');
  const refX = useRef<View>(null);
  const refY = useRef<View>(null);
  const ref13 = useRef<View>(null);
  const terminado = useRef(acertado);

  const colocar = (d: DestinoSobre) => {
    setTomado(false);
    setAviso('');
    if (d === 'x') {
      onError('El sobre dice cuánto vale y, no x. Busca la y en la otra ecuación.');
      return;
    }
    if (d === '13') {
      onError('El 13 es el total. El sobre reemplaza a la letra que vale lo mismo que él.');
      return;
    }
    setColocado(true);
  };
  const soltar = async (px: number, py: number, volver: () => void) => {
    volver();
    const destinos: [DestinoSobre, View | null][] = [['y', refY.current], ['x', refX.current], ['13', ref13.current]];
    for (const [d, vista] of destinos) {
      if (await caeSobre(vista, px, py, 6)) {
        colocar(d);
        return;
      }
    }
    setAviso('Suelta el sobre encima de una ficha de la segunda ecuación.');
  };
  const tocarDestino = (d: DestinoSobre) => {
    if (colocado) return;
    if (!tomado) {
      setAviso('Primero toca o arrastra el sobre.');
      return;
    }
    colocar(d);
  };
  const elegir = (t: string) => {
    if (juntas || terminado.current) return;
    if (t === '13') {
      onError('El 13 está al otro lado del =. Junta solo lo que está a la izquierda.');
      return;
    }
    const nuevas = elegidas.includes(t) ? elegidas.filter((e) => e !== t) : [...elegidas, t];
    if (nuevas.length < 2) {
      setElegidas(nuevas);
      return;
    }
    setElegidas([]);
    if (nuevas.includes('1')) {
      onError('El 1 no tiene letra, así que no se junta con un término con x. Junta solo los términos con x.');
      return;
    }
    setJuntas(true);
    terminado.current = true;
    onCompletado();
  };

  const destino = (d: DestinoSobre, texto: string, tono: Tono) => (
    <Pressable ref={d === 'x' ? refX : d === 'y' ? refY : ref13} collapsable={false} onPress={() => tocarDestino(d)} accessibilityRole="button"
      accessibilityLabel={`Poner el sobre en ${texto}`}>
      <Pieza texto={texto} tono={tono} marcada={tomado} />
    </Pressable>
  );
  const termino = (t: string, tono: Tono) => (
    <Pressable onPress={() => elegir(t)} accessibilityRole="button" accessibilityLabel={`Elegir ${t}`}
      accessibilityState={{ selected: elegidas.includes(t) }}>
      <Pieza texto={t} tono={tono} marcada={elegidas.includes(t)} chica />
    </Pressable>
  );

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={juntas}>
        <View style={styles.mesa}>
          <Text style={styles.rotulo}>Ecuación 1</Text>
          {colocado ? (
            <Text style={styles.ecAbierta}>y = 2x + 1</Text>
          ) : (
            <Arrastrable onSoltar={soltar} onTocar={() => { setTomado(true); setAviso(''); }} deshabilitado={colocado}
              accesible="Tomar el sobre y = 2x + 1">
              <LinearGradient colors={['#fde68a', '#d97706']} style={[styles.sobre, tomado && styles.sobreTomado]}>
                <View style={styles.sobreSolapa} />
                <Text style={styles.sobreEtiqueta}>y</Text>
                <Text style={styles.sobreContenido}>2x + 1</Text>
              </LinearGradient>
            </Arrastrable>
          )}
          <Text style={styles.rotulo}>Ecuación 2</Text>
          {!colocado ? (
            <View style={styles.filaHuecos}>
              {destino('x', 'x', T_V)}
              <Text style={styles.op}>+</Text>
              {destino('y', 'y', T_C)}
              <Text style={styles.op}>=</Text>
              {destino('13', '13', T_A)}
            </View>
          ) : !juntas ? (
            <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.filaHuecos}>
              {termino('x', T_V)}
              <Text style={styles.op}>+ (</Text>
              {termino('2x', T_V)}
              <Text style={styles.op}>+</Text>
              {termino('1', T_A)}
              <Text style={styles.op}>) =</Text>
              {termino('13', T_A)}
            </Animated.View>
          ) : (
            <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.filaHuecos}>
              <Pieza texto="3x" tono={T_V} />
              <Text style={styles.op}>+</Text>
              <Pieza texto="1" tono={T_A} />
              <Text style={styles.op}>=</Text>
              <Pieza texto="13" tono={T_A} />
            </Animated.View>
          )}
        </View>
        {aviso ? <Text style={styles.aviso}>{aviso}</Text> : null}
        {juntas ? (
          <Resultado texto="Quedó una sola letra: 3x + 1 = 13, entonces x = 4 e y = 9." />
        ) : (
          <Text style={styles.nota}>
            {colocado
              ? 'Ahora junta los términos semejantes: toca los dos que tienen x.'
              : 'El sobre vale lo mismo que una letra. Arrástralo (o tócalo y luego toca) hasta esa letra.'}
          </Text>
        )}
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Paso 4: dos estanques (igualación) ─────────────────────────────────────────────────

const MAX_MIN = 7;
const CAPACIDAD = 14;
const OPCIONES_IGUAL = [
  { texto: '(x + 2) + (14 − 2x) = 0', pista: 'Eso suma el agua de los dos estanques. «Mismo nivel» significa que A vale lo mismo que B.' },
  { texto: 'x + 2 = 14 − 2x', correcta: true },
  { texto: 'x + 2 = 14', pista: 'B no se queda en 14 litros: pierde 2 por minuto. Usa la expresión completa de B.' },
];

function Estanque({ litros, color, titulo, expresion, alto }: { litros: number; color: string; titulo: string; expresion: string; alto: number }) {
  const nivel = useSharedValue((litros / CAPACIDAD) * alto);
  useEffect(() => {
    nivel.set(withTiming((litros / CAPACIDAD) * alto, { duration: 320, easing: EASE, reduceMotion: RM }));
  }, [litros, alto, nivel]);
  const estilo = useAnimatedStyle(() => ({ height: nivel.get() }));
  return (
    <View style={styles.estanque}>
      <Text style={styles.estanqueTitulo}>{titulo}</Text>
      <Text style={[styles.estanqueExpr, { color }]}>{expresion}</Text>
      <View style={[styles.vidrio, { height: alto }]}>
        <Animated.View style={[styles.agua, estilo]}>
          <LinearGradient colors={[`${color}cc`, `${color}55`]} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </View>
      <Text style={styles.litros}>{litros} L</Text>
    </View>
  );
}

export function EscenaSistemasEstanques({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [t, setT] = useState(acertado ? 4 : 0);
  const [nivelado, setNivelado] = useState(acertado);
  const [listo, setListo] = useState(acertado);
  const ultimo = useSharedValue(acertado ? 4 : 0);
  const bloquearScroll = useBloqueoScroll();

  const a = t + 2;
  const b = 14 - 2 * t;
  const paso = ancho > 0 ? (ancho - 44) / MAX_MIN : 1;

  const mover = (n: number) => setT(n);
  const pan = Gesture.Pan()
    .enabled(!nivelado && ancho > 0)
    .minDistance(0)
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      const n = Math.max(0, Math.min(MAX_MIN, Math.round((e.x - 22) / paso)));
      if (n !== ultimo.get()) {
        ultimo.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onUpdate((e) => {
      const n = Math.max(0, Math.min(MAX_MIN, Math.round((e.x - 22) / paso)));
      if (n !== ultimo.get()) {
        ultimo.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onFinalize(() => scheduleOnRN(bloquearScroll, false));

  const marcar = () => {
    if (nivelado) return;
    if (a !== b) {
      onError(a < b
        ? 'A todavía tiene menos agua que B. Deja pasar más minutos.'
        : 'Te pasaste: A ya tiene más agua que B. Retrocede.');
      return;
    }
    setNivelado(true);
  };
  const elegir = (i: number) => {
    if (listo) return;
    const o = OPCIONES_IGUAL[i];
    if (!o.correcta) {
      onError(o.pista ?? '');
      return;
    }
    setListo(true);
    onCompletado();
  };

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={listo}>
        <Text style={styles.enunciado}>
          A tiene 2 L y recibe 1 L por minuto. B tiene 14 L y pierde 2 L por minuto. ¿Cuándo quedan al mismo nivel?
        </Text>
        <View style={styles.estanques}>
          <Estanque litros={a} color={C_V} titulo="Estanque A" expresion="x + 2" alto={130} />
          <Estanque litros={b} color={C_C} titulo="Estanque B" expresion="14 − 2x" alto={130} />
        </View>
        <GestureDetector gesture={pan}>
          <View style={styles.riel} onLayout={onLayout} accessible accessibilityRole="adjustable"
            accessibilityLabel={`Minutos: ${t}`}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) => {
              if (nivelado) return;
              if (e.nativeEvent.actionName === 'increment') setT((v) => Math.min(MAX_MIN, v + 1));
              if (e.nativeEvent.actionName === 'decrement') setT((v) => Math.max(0, v - 1));
            }}>
            <View style={styles.rielLinea} />
            {ancho > 0 && Array.from({ length: MAX_MIN + 1 }, (_, i) => (
              <Text key={i} style={[styles.rielMarca, { left: 22 + i * paso - 10 }]}>{i}</Text>
            ))}
            {ancho > 0 && (
              <View style={[styles.perilla, { left: 22 + t * paso - 18 }]}>
                <Text style={styles.perillaTxt}>{t}</Text>
              </View>
            )}
          </View>
        </GestureDetector>
        <Text style={styles.ejes}>x = minutos (arrastra la perilla)</Text>
        {!nivelado ? (
          <BotonMarca texto="Mismo nivel aquí" icono="water-outline" onPress={marcar} />
        ) : !listo ? (
          <Animated.View entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.opciones}>
            <Text style={styles.nota}>Los dos tienen 6 L. ¿Qué ecuación dice «A tiene lo mismo que B»?</Text>
            {OPCIONES_IGUAL.map((o, i) => (
              <Pressable key={o.texto} onPress={() => elegir(i)} accessibilityRole="button"
                style={({ pressed }) => [styles.opcion, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
                <Text style={styles.opcionTxt}>{o.texto}</Text>
              </Pressable>
            ))}
          </Animated.View>
        ) : (
          <Resultado texto="x + 2 = 14 − 2x → 3x = 12 → x = 4. A los 4 minutos ambos tienen 6 L." />
        )}
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Paso 5: casos especiales con boletas ───────────────────────────────────────────────

type Caso = 'una' | 'ninguna' | 'infinitas';
const OPCIONES_CASO: Caso[] = ['una', 'ninguna', 'infinitas'];
const NOMBRE_CASO = ['Una solución', 'Ninguna', 'Infinitas'];
const RONDAS_CASO: { b: Compra; caso: Caso; pistas: Partial<Record<Caso, string>>; final: string }[] = [
  {
    b: { m: 2, p: 2, precio: 1200 }, caso: 'ninguna',
    pistas: {
      una: 'Mira A × 2: tiene las mismas frutas que B. ¿Pueden las mismas frutas costar dos precios distintos?',
      infinitas: 'Para que sea la misma información, el precio también tendría que coincidir. Compara los totales.',
    },
    final: 'Se contradicen: rectas paralelas que nunca se cruzan.',
  },
  {
    b: { m: 3, p: 1, precio: 1100 }, caso: 'una',
    pistas: {
      ninguna: 'A × 2 y B no tienen las mismas frutas, así que no se contradicen. Se pueden combinar para despejar.',
      infinitas: 'B no es una copia de A × 2: lleva otras frutas. Si fuera la misma información, tendrían las mismas.',
    },
    final: 'Dicen cosas distintas: rectas que se cruzan en un solo punto.',
  },
  {
    b: { m: 2, p: 2, precio: 1000 }, caso: 'infinitas',
    pistas: {
      una: 'Compara A × 2 con B fruta por fruta y también el total. ¿B te dice algo nuevo?',
      ninguna: 'No se contradicen: mismas frutas y mismo total. Manzana $300 y pera $200 cumple las dos… ¿y $250 y $250?',
    },
    final: 'Es la misma boleta dos veces: la misma recta, infinitas soluciones.',
  },
];
const COMPRA_A: Compra = { m: 1, p: 1, precio: 500 };

export function EscenaSistemasCasos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ronda, setRonda] = useState(acertado ? RONDAS_CASO.length - 1 : 0);
  const [duplicada, setDuplicada] = useState(acertado);
  const [resuelta, setResuelta] = useState(acertado);
  const [elegida, setElegida] = useState<number | null>(acertado ? 2 : null);
  const terminado = useRef(acertado);

  const r = RONDAS_CASO[ronda];
  const ultima = ronda === RONDAS_CASO.length - 1;

  const elegir = (i: number) => {
    if (resuelta) return;
    const rr = RONDAS_CASO[ronda];
    const caso = OPCIONES_CASO[i];
    if (caso !== rr.caso) {
      setElegida(null);
      onError(rr.pistas[caso] ?? '');
      return;
    }
    setElegida(i);
    setResuelta(true);
    if (ronda === RONDAS_CASO.length - 1 && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setRonda((n) => n + 1);
    setDuplicada(false);
    setResuelta(false);
    setElegida(null);
  };

  return (
    <Tarjeta logrado={resuelta && ultima}>
      <Text style={styles.progreso}>Par {ronda + 1} de {RONDAS_CASO.length}</Text>
      <Leyenda />
      <View style={styles.parBoletas}>
        <View style={styles.flex}>
          <Boleta titulo={duplicada ? 'A × 2' : 'Boleta A'}
            compra={duplicada ? { m: 2, p: 2, precio: 1000 } : COMPRA_A} />
        </View>
        <View style={styles.flex}>
          <Boleta titulo="Boleta B" compra={r.b} />
        </View>
      </View>
      {!duplicada ? (
        <>
          <Text style={styles.nota}>Duplica la boleta A para compararla con la B.</Text>
          <BotonMarca texto="Duplicar la boleta A" icono="copy-outline" onPress={() => setDuplicada(true)} />
        </>
      ) : (
        <>
          <Text style={styles.nota}>¿Cuántos pares de precios (x, y) cumplen las dos boletas?</Text>
          <Segmentado opciones={NOMBRE_CASO} elegida={elegida} onElegir={elegir} color={C_OK} />
        </>
      )}
      {resuelta && (
        <Animated.View entering={FadeInDown.duration(220).reduceMotion(RM)}>
          <Resultado texto={r.final} />
        </Animated.View>
      )}
      {resuelta && !ultima && <BotonMarca texto="Siguiente par" icono="arrow-forward" onPress={siguiente} />}
    </Tarjeta>
  );
}

// ─── Gráfico final: los tres casos ──────────────────────────────────────────────────────

function MiniPlano({ tipo, titulo }: { tipo: Caso; titulo: string }) {
  return (
    <View style={styles.miniPlano}>
      <Svg width="100%" height={86} viewBox="0 0 90 86">
        <Rect x={0} y={0} width={90} height={86} rx={10} fill={colors.background} />
        <Line x1={10} y1={76} x2={84} y2={76} stroke="#334155" />
        <Line x1={10} y1={76} x2={10} y2={6} stroke="#334155" />
        {tipo === 'una' && (
          <>
            <Line x1={14} y1={14} x2={82} y2={70} stroke={C_V} strokeWidth={3} />
            <Line x1={14} y1={66} x2={82} y2={18} stroke={C_A} strokeWidth={3} />
            <Circle cx={48} cy={42} r={5} fill={C_OK} />
          </>
        )}
        {tipo === 'ninguna' && (
          <>
            <Line x1={14} y1={30} x2={74} y2={70} stroke={C_V} strokeWidth={3} />
            <Line x1={26} y1={12} x2={84} y2={50} stroke={C_A} strokeWidth={3} />
          </>
        )}
        {tipo === 'infinitas' && (
          <>
            <Line x1={14} y1={16} x2={82} y2={68} stroke={C_A} strokeWidth={6} opacity={0.7} />
            <Line x1={14} y1={16} x2={82} y2={68} stroke={C_V} strokeWidth={2.5} strokeDasharray="6 4" />
          </>
        )}
      </Svg>
      <Text style={styles.miniTitulo}>{titulo}</Text>
    </View>
  );
}

export function GraficoSistemas() {
  return (
    <Tarjeta logrado>
      <View style={styles.tresPlanos} accessible
        accessibilityLabel="Tres casos: rectas que se cruzan tienen una solución, rectas paralelas no tienen solución y rectas coincidentes tienen infinitas.">
        <MiniPlano tipo="una" titulo={'Se cruzan\n1 solución'} />
        <MiniPlano tipo="ninguna" titulo={'Paralelas\nninguna'} />
        <MiniPlano tipo="infinitas" titulo={'La misma\ninfinitas'} />
      </View>
      <Text style={styles.nota}>Cada ecuación es una recta. La solución es el punto donde se cruzan.</Text>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  flex: { flex: 1, minWidth: 0 },
  enunciado: { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  frase: { color: colors.text, fontWeight: '800' },
  fraseActiva: { color: '#fff', backgroundColor: 'rgba(139,92,246,0.35)' },
  nota: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  estado: { color: colors.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: C_A, fontSize: 13.5, fontWeight: '700', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  ejes: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  // Intro
  repartoCifras: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  repartoCifra: { fontSize: 15, fontWeight: '900' },
  repartoSuma: { color: colors.textSecondary, fontSize: 13, fontWeight: '800' },
  filaEntradas: { width: '100%', height: 64, backgroundColor: colors.background, borderRadius: 14, marginBottom: 10 },
  ranura: { position: 'absolute', top: 6, height: 52, alignItems: 'center', justifyContent: 'center' },
  entrada: {
    height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 1,
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  entradaTxt: { color: '#fff', fontSize: 10.5, fontWeight: '900' },
  separador: { position: 'absolute', top: -4, bottom: -4, width: 4, borderRadius: 2, backgroundColor: '#fff', alignItems: 'center' },
  separadorPerilla: {
    position: 'absolute', bottom: -14, width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: '#94a3b8',
  },
  caja: { backgroundColor: colors.background, borderRadius: 14, padding: 12, gap: 4, borderWidth: 1.5, borderColor: '#334155', marginTop: 8 },
  cajaOk: { borderColor: C_OK },
  cajaCuenta: { color: colors.text, fontSize: 15.5, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  cajaEstado: { fontSize: 14, fontWeight: '800', textAlign: 'center' },
  probados: { gap: 2 },
  probado: { color: colors.textSecondary, fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  // Piezas
  pieza: {
    minWidth: 48, minHeight: 44, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaChica: { minWidth: 40, minHeight: 40, paddingHorizontal: 9 },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2 },
  piezaTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
  piezaTxtChica: { fontSize: 15.5 },
  // Plantear
  sistema: { flexDirection: 'row', alignItems: 'stretch', gap: 8, backgroundColor: colors.background, borderRadius: 14, padding: 10 },
  llave: { width: 8, borderLeftWidth: 3, borderTopWidth: 3, borderBottomWidth: 3, borderColor: C_V, borderTopLeftRadius: 8, borderBottomLeftRadius: 8 },
  sistemaFilas: { flex: 1, gap: 8 },
  filaHecha: { minHeight: 44, justifyContent: 'center' },
  ecHecha: { color: colors.text, fontSize: 19, fontWeight: '900' },
  filaHuecos: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6 },
  filaPendiente: { color: colors.textMuted, fontSize: 14, fontStyle: 'italic', minHeight: 44, textAlignVertical: 'center' },
  hueco: {
    minWidth: 56, minHeight: 48, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: '#475569',
    alignItems: 'center', justifyContent: 'center',
  },
  huecoLleno: { borderStyle: 'solid', borderColor: 'transparent' },
  op: { color: colors.text, fontSize: 20, fontWeight: '900' },
  bandeja: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  // Boletas
  leyenda: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, flexWrap: 'wrap' },
  leyendaTxt: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', marginRight: 8 },
  boleta: {
    backgroundColor: '#f1f5f9', borderRadius: 12, padding: 10, gap: 6,
    borderBottomWidth: 4, borderBottomColor: '#94a3b8', borderWidth: 1, borderColor: '#cbd5e1',
  },
  boletaResaltada: { borderColor: C_V, borderWidth: 2 },
  boletaTitulo: { color: '#334155', fontSize: 12, fontWeight: '900', letterSpacing: 0.6, textTransform: 'uppercase' },
  boletaFrutas: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, minHeight: 30 },
  boletaPie: { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: '#94a3b8', paddingTop: 5, gap: 1 },
  boletaTotal: { color: '#0f172a', fontSize: 16, fontWeight: '900' },
  boletaEc: { color: '#6d28d9', fontSize: 13.5, fontWeight: '800' },
  copias: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  copiasTxt: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', marginRight: 2 },
  copia: {
    minWidth: 52, minHeight: 44, borderRadius: 12, borderWidth: 1.5, borderColor: '#334155',
    backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center',
  },
  copiaSel: { borderColor: C_V, backgroundColor: 'rgba(139,92,246,0.25)' },
  copiaTxt: { color: colors.textSecondary, fontSize: 15, fontWeight: '900' },
  cuenta: { backgroundColor: colors.background, borderRadius: 14, padding: 12, gap: 4 },
  cuentaTxt: { color: colors.text, fontSize: 15.5, fontWeight: '900', textAlign: 'center' },
  cuentaSub: { color: colors.textSecondary, fontSize: 13.5, textAlign: 'center' },
  parBoletas: { flexDirection: 'row', gap: 8 },
  // Sobre
  mesa: { backgroundColor: colors.background, borderRadius: 14, padding: 12, gap: 8, alignItems: 'center' },
  rotulo: { color: colors.textMuted, fontSize: 12, fontWeight: '800', alignSelf: 'flex-start' },
  ecAbierta: { color: colors.textSecondary, fontSize: 18, fontWeight: '800' },
  sobre: {
    width: 150, height: 76, borderRadius: 10, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8,
    borderBottomWidth: 4, borderBottomColor: '#78350f', overflow: 'hidden',
  },
  sobreTomado: { borderWidth: 2, borderColor: '#fff' },
  sobreSolapa: {
    position: 'absolute', top: -38, width: 106, height: 106, transform: [{ rotate: '45deg' }],
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  sobreEtiqueta: { position: 'absolute', top: 6, left: 10, color: '#78350f', fontSize: 18, fontWeight: '900' },
  sobreContenido: { color: '#451a03', fontSize: 20, fontWeight: '900' },
  // Estanques
  estanques: { flexDirection: 'row', justifyContent: 'space-around', gap: 12 },
  estanque: { alignItems: 'center', gap: 4, flex: 1 },
  estanqueTitulo: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '800' },
  estanqueExpr: { fontSize: 17, fontWeight: '900' },
  vidrio: {
    width: 84, borderWidth: 2, borderTopWidth: 0, borderColor: '#64748b', borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12, justifyContent: 'flex-end', overflow: 'hidden', backgroundColor: 'rgba(148,163,184,0.06)',
  },
  agua: { width: '100%', overflow: 'hidden' },
  litros: { color: colors.text, fontSize: 18, fontWeight: '900', fontVariant: ['tabular-nums'] },
  riel: { height: 56, justifyContent: 'center' },
  rielLinea: { position: 'absolute', left: 22, right: 22, top: 18, height: 6, borderRadius: 3, backgroundColor: '#334155' },
  rielMarca: { position: 'absolute', top: 34, width: 20, textAlign: 'center', color: colors.textMuted, fontSize: 11 },
  perilla: {
    position: 'absolute', top: 3, width: 36, height: 36, borderRadius: 18, backgroundColor: '#7c3aed',
    borderWidth: 2, borderColor: '#ddd6fe', borderBottomWidth: 4, borderBottomColor: '#3b0764',
    alignItems: 'center', justifyContent: 'center',
  },
  perillaTxt: { color: '#fff', fontSize: 14, fontWeight: '900' },
  opciones: { gap: 8 },
  opcion: {
    minHeight: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  opcionTxt: { color: colors.text, fontSize: 16, fontWeight: '800' },
  // Gráfico
  tresPlanos: { flexDirection: 'row', gap: 6 },
  miniPlano: { flex: 1, minWidth: 0, gap: 4, alignItems: 'center' },
  miniTitulo: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800', textAlign: 'center' },
});
