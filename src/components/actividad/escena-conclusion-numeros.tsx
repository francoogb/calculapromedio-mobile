import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FlipInXUp,
  ReduceMotion,
  SlideInRight,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L8 (Conclusión del eje Números). No enseña nada nuevo: conecta los temas.
 * Mecánicas propias: unir estrellas de una constelación, arrastrar una herramienta a cada
 * problema, cazar la línea equivocada en un cuaderno y un relevo donde el resultado viaja.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_V = '#a78bfa';
const C_AMB = '#fbbf24';
const C_ROSA = '#f472b6';
const C_OK = '#4ade80';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

// ─── Intro y cierre: la constelación del eje ─────────────────────────────────────────────

type Estrella = { id: string; nombre: string; x: number; y: number };
const ESTRELLAS: Estrella[] = [
  { id: 'nat', nombre: 'Naturales', x: 0.12, y: 0.18 },
  { id: 'rac', nombre: 'Racionales', x: 0.42, y: 0.12 },
  { id: 'por', nombre: 'Porcentajes', x: 0.8, y: 0.2 },
  { id: 'pot', nombre: 'Potencias', x: 0.2, y: 0.62 },
  { id: 'rai', nombre: 'Raíces', x: 0.5, y: 0.86 },
  { id: 'log', nombre: 'Logaritmos', x: 0.1, y: 0.9 },
  { id: 'fin', nombre: 'Financiera', x: 0.82, y: 0.66 },
];
const PUENTES = [
  { a: 'nat', b: 'rac', texto: 'El MCM y el MCD sirven para sumar y simplificar fracciones.' },
  { a: 'rac', b: 'por', texto: 'Un porcentaje es una fracción con denominador 100.' },
  { a: 'pot', b: 'rai', texto: 'La raíz deshace la potencia: si 2³ = 8, entonces ∛8 = 2.' },
  { a: 'pot', b: 'log', texto: 'El logaritmo busca el exponente de una potencia.' },
  { a: 'por', b: 'fin', texto: 'La tasa de interés es un porcentaje que se aplica cada período.' },
  { a: 'pot', b: 'fin', texto: 'En el interés compuesto, el plazo es un exponente: C · (1 + r)ⁿ.' },
];
const META_PUENTES = 4;
const ALTO_CIELO = 240;

const clave = (a: string, b: string) => [a, b].sort().join('-');
const AnimatedLine = Animated.createAnimatedComponent(Line);

function Rayo({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const largo = Math.hypot(x2 - x1, y2 - y1);
  const avance = useSharedValue(0);
  useEffect(() => {
    avance.set(withTiming(1, { duration: 520, easing: EASE_IN_OUT, reduceMotion: RM }));
  }, [avance]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: largo * (1 - avance.get()) }));
  return (
    <AnimatedLine
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={C_AMB}
      strokeWidth={3}
      strokeLinecap="round"
      strokeDasharray={`${largo} ${largo}`}
      animatedProps={props}
    />
  );
}

function Constelacion({
  unidos,
  elegida,
  onTocar,
}: {
  unidos: string[];
  elegida: string | null;
  onTocar?: (id: string) => void;
}) {
  const [ancho, setAncho] = useState(0);
  const pos = (e: Estrella) => ({ x: e.x * (ancho - 60) + 30, y: e.y * (ALTO_CIELO - 50) + 20 });
  return (
    <View style={styles.cielo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      {ancho > 0 && (
        <>
          <Svg style={StyleSheet.absoluteFill} width={ancho} height={ALTO_CIELO}>
            {PUENTES.filter((p) => unidos.includes(clave(p.a, p.b))).map((p) => {
              const a = pos(ESTRELLAS.find((e) => e.id === p.a) as Estrella);
              const b = pos(ESTRELLAS.find((e) => e.id === p.b) as Estrella);
              return <Rayo key={clave(p.a, p.b)} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
            })}
          </Svg>
          {ESTRELLAS.map((e) => {
            const p = pos(e);
            const sel = elegida === e.id;
            const conectada = unidos.some((u) => u.split('-').includes(e.id));
            return (
              <Pressable
                key={e.id}
                accessibilityRole="button"
                accessibilityLabel={e.nombre}
                accessibilityState={{ selected: sel }}
                disabled={!onTocar}
                onPress={() => onTocar?.(e.id)}
                style={[styles.estrella, { left: p.x - 30, top: p.y - 22 }]}>
                <View style={[styles.estrellaPunto, conectada && styles.estrellaConectada, sel && styles.estrellaSel]}>
                  <Ionicons name="star" size={16} color={sel ? '#0f172a' : conectada ? C_AMB : '#e2e8f0'} />
                </View>
                <Text style={styles.estrellaNombre}>{e.nombre}</Text>
              </Pressable>
            );
          })}
        </>
      )}
    </View>
  );
}

/** Fase Descubrir: unir pares de temas y leer el puente que los conecta. */
export function EscenaConstelacionNumeros({ onMeta }: { onMeta: () => void }) {
  const [unidos, setUnidos] = useState<string[]>([]);
  const [elegida, setElegida] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const metaAvisada = useRef(false);
  const completo = unidos.length >= META_PUENTES;
  const ultimo = PUENTES.find((p) => clave(p.a, p.b) === unidos[unidos.length - 1]);

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const tocar = (id: string) => {
    if (!elegida || elegida === id) {
      setElegida(elegida === id ? null : id);
      return;
    }
    const k = clave(elegida, id);
    setElegida(null);
    if (!PUENTES.some((p) => clave(p.a, p.b) === k)) {
      setAviso('Esos dos temas no tienen un puente directo en este mapa. Prueba con otro par.');
      return;
    }
    setAviso(null);
    if (!unidos.includes(k)) setUnidos([...unidos, k]);
  };

  return (
    <Tarjeta logrado={completo}>
      <Constelacion unidos={unidos} elegida={elegida} onTocar={tocar} />
      {ultimo && (
        <Animated.View key={unidos.length} entering={FadeInDown.duration(240).reduceMotion(RM)} style={styles.puente}>
          <Ionicons name="git-merge-outline" size={16} color={C_AMB} />
          <Text style={styles.puenteTxt}>{ultimo.texto}</Text>
        </Animated.View>
      )}
      {aviso && <Text style={styles.aviso}>{aviso}</Text>}
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'Los temas del eje no son islas: cada uno se apoya en otro.'
          : `Toca dos estrellas para unirlas. Puentes encontrados: ${unidos.length} de ${META_PUENTES}.`}
      </Text>
    </Tarjeta>
  );
}

/** Gráfico de cierre de L8: la constelación completa se dibuja sola. */
export function GraficoConstelacionNumeros() {
  return (
    <View style={styles.contenedor}>
      <Constelacion unidos={PUENTES.map((p) => clave(p.a, p.b))} elegida={null} />
      <Text style={styles.cierreTxt}>Seis puentes unen el eje: dominar uno ayuda con el siguiente.</Text>
    </View>
  );
}

// ─── Paso: la caja de herramientas ───────────────────────────────────────────────────────

type Herramienta = { id: string; nombre: string; icono: keyof typeof Ionicons.glyphMap };
const HERRAMIENTAS: Herramienta[] = [
  { id: 'mcm', nombre: 'MCM', icono: 'repeat-outline' },
  { id: 'mcd', nombre: 'MCD', icono: 'cut-outline' },
  { id: 'fac', nombre: 'Multiplicar factores', icono: 'link-outline' },
  { id: 'jer', nombre: 'Jerarquía', icono: 'layers-outline' },
  { id: 'log', nombre: 'Logaritmo', icono: 'trending-up-outline' },
  { id: 'cla', nombre: 'Clasificar', icono: 'albums-outline' },
];
const SITUACIONES = [
  { texto: 'Dos buses salen juntos: uno pasa cada 12 min y otro cada 18. ¿Cuándo vuelven a coincidir?', h: 'mcm', pista: 'Algo se repite cada cierto tiempo hasta coincidir.' },
  { texto: 'Un 20 % de descuento y después otro 10 % sobre el precio rebajado. ¿Cuánto bajó en total?', h: 'fac', pista: 'Son variaciones encadenadas: cada una se aplica sobre lo que queda.' },
  { texto: '¿En cuántos años se duplica una inversión al 7 % anual compuesto?', h: 'log', pista: 'Lo que no se conoce es el exponente (los años) de una potencia.' },
  { texto: 'Repartir 24 lápices y 36 gomas en la mayor cantidad de estuches iguales.', h: 'mcd', pista: 'Se reparte en partes iguales sin que sobre.' },
  { texto: 'Calcular 18 − 2 · (3 + 4)².', h: 'jer', pista: 'Hay paréntesis, potencia, multiplicación y resta: importa el orden.' },
  { texto: '¿√50 es un número racional o irracional?', h: 'cla', pista: 'La pregunta es a qué conjunto pertenece el número.' },
];

type Caja = { x: number; y: number; w: number; h: number };

function HerramientaArrastrable({ h, onSoltar, onTocar }: { h: Herramienta; onSoltar: (id: string, x: number, y: number, volver: () => void) => void; onTocar: (id: string) => void }) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const alzada = useSharedValue(0);

  const volver = () => {
    tx.set(withSpring(0, { duration: 380, dampingRatio: 0.8, reduceMotion: RM }));
    ty.set(withSpring(0, { duration: 380, dampingRatio: 0.8, reduceMotion: RM }));
    alzada.set(withTiming(0, { duration: 140, reduceMotion: RM }));
  };
  const soltarAqui = (x: number, y: number) => onSoltar(h.id, x, y, volver);
  const tocarAqui = () => onTocar(h.id);

  const pan = Gesture.Pan()
    .activateAfterLongPress(140)
    .onStart(() => alzada.set(withTiming(1, { duration: 120, reduceMotion: RM })))
    .onUpdate((e) => {
      tx.set(e.translationX);
      ty.set(e.translationY);
    })
    .onEnd((e) => scheduleOnRN(soltarAqui, e.absoluteX, e.absoluteY));
  const tap = Gesture.Tap().onEnd(() => scheduleOnRN(tocarAqui));

  const estilo = useAnimatedStyle(() => ({
    zIndex: alzada.get() > 0 ? 20 : 1,
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: 1 + alzada.get() * 0.08 }],
  }));

  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <Animated.View style={[styles.herramienta, estilo]} accessible accessibilityRole="button" accessibilityLabel={`Usar ${h.nombre}`}>
        <Ionicons name={h.icono} size={18} color={C_V} />
        <Text style={styles.herramientaTxt}>{h.nombre}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

/** Arrastrar (o tocar) la herramienta que resuelve cada situación. */
export function EscenaCajaHerramientas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? SITUACIONES.length : 0);
  const refTarjeta = useRef<View>(null);
  const logrado = indice >= SITUACIONES.length;
  const sit = SITUACIONES[Math.min(indice, SITUACIONES.length - 1)];

  const usar = (id: string): boolean => {
    if (logrado) return false;
    if (id !== sit.h) {
      onError(`${HERRAMIENTAS.find((h) => h.id === id)?.nombre} no es la herramienta para esto. ${sit.pista}`);
      return false;
    }
    const n = indice + 1;
    setIndice(n);
    if (n === SITUACIONES.length) onCompletado();
    return true;
  };

  const soltar = (id: string, x: number, y: number, volver: () => void) => {
    const t = refTarjeta.current;
    if (!t) {
      volver();
      return;
    }
    t.measureInWindow((cx, cy, cw, ch) => {
      const c: Caja = { x: cx, y: cy, w: cw, h: ch };
      const dentro = x >= c.x - 12 && x <= c.x + c.w + 12 && y >= c.y - 12 && y <= c.y + c.h + 12;
      if (dentro) usar(id);
      volver();
    });
  };

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={logrado}>
        {logrado ? (
          <Resultado texto="Antes de calcular, elige la herramienta: es la mitad del problema" />
        ) : (
          <>
            <Text style={styles.progreso}>
              Situación {indice + 1} de {SITUACIONES.length}
            </Text>
            <View ref={refTarjeta} collapsable={false}>
              <Animated.View key={indice} entering={SlideInRight.duration(280).reduceMotion(RM)} style={styles.situacion}>
                <LinearGradient colors={['#273556', '#141c33']} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }} style={StyleSheet.absoluteFill} />
                <Ionicons name="help-circle-outline" size={22} color={C_AMB} />
                <Text style={styles.situacionTxt}>{sit.texto}</Text>
              </Animated.View>
            </View>
            <Text style={styles.estado}>Mantén presionada una herramienta y arrástrala a la tarjeta (o tócala).</Text>
            <View style={styles.caja}>
              {HERRAMIENTAS.map((h) => (
                <HerramientaArrastrable key={h.id} h={h} onSoltar={soltar} onTocar={(id) => usar(id)} />
              ))}
            </View>
          </>
        )}
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Paso: caza el error ─────────────────────────────────────────────────────────────────

const CUADERNOS = [
  {
    titulo: 'Polera de $20.000 con 20 % y luego 10 % de descuento',
    lineas: ['Descuento total: 20 % + 10 % = 30 %', '30 % de $20.000 = $6.000', 'Pago: $20.000 − $6.000 = $14.000'],
    malo: 0,
    correccion: 'Los descuentos se encadenan: 0,8 · 0,9 = 0,72. Pagas $14.400 (bajó 28 %).',
  },
  {
    titulo: 'Clasificar √9 y 0,333…',
    lineas: ['√9 = 3, así que es un número natural', '0,333… tiene infinitos decimales', 'Entonces 0,333… es irracional'],
    malo: 2,
    correccion: '0,333… repite el 3: es periódico y vale 1/3. Es racional.',
  },
  {
    titulo: 'Calcular log₂(8 · 4)',
    lineas: ['log₂(8 · 4) = log₂ 8 · log₂ 4', '= 3 · 2', '= 6'],
    malo: 0,
    correccion: 'El logaritmo de un producto es una suma: log₂ 8 + log₂ 4 = 3 + 2 = 5 (2⁵ = 32).',
  },
];

/** Tocar la línea equivocada del cuaderno de un compañero. */
export function EscenaCazaError({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? CUADERNOS.length : 0);
  const [encontrado, setEncontrado] = useState(false);
  const logrado = indice >= CUADERNOS.length;
  const c = CUADERNOS[Math.min(indice, CUADERNOS.length - 1)];

  useEffect(() => {
    if (!encontrado) return;
    const t = setTimeout(() => {
      const n = indice + 1;
      setEncontrado(false);
      setIndice(n);
      if (n === CUADERNOS.length) onCompletado();
    }, 1800);
    return () => clearTimeout(t);
  }, [encontrado, indice, onCompletado]);

  const tocar = (i: number) => {
    if (encontrado || logrado) return;
    if (i !== c.malo) {
      onError(`La línea ${i + 1} está bien. Revisa con cuidado las otras: ahí está la trampa típica de la PAES.`);
      return;
    }
    setEncontrado(true);
  };

  return (
    <Tarjeta logrado={logrado}>
      {logrado ? (
        <Resultado texto="Encontraste las 3 trampas típicas del eje" />
      ) : (
        <Animated.View key={indice} entering={FlipInXUp.duration(380).reduceMotion(RM)} style={styles.cuaderno}>
          <Text style={styles.cuadernoTitulo}>{c.titulo}</Text>
          {c.lineas.map((l, i) => {
            const mala = encontrado && i === c.malo;
            return (
              <Pressable
                key={l}
                accessibilityRole="button"
                accessibilityLabel={`Línea ${i + 1}: ${l}`}
                onPress={() => tocar(i)}
                style={({ pressed }) => [styles.linea, mala && styles.lineaMala, { opacity: pressed ? 0.7 : 1 }]}>
                <Text style={styles.lineaNum}>{i + 1}</Text>
                <Text style={[styles.lineaTxt, mala && styles.lineaTachada]}>{l}</Text>
              </Pressable>
            );
          })}
          {encontrado && (
            <Animated.View entering={FadeInDown.duration(240).reduceMotion(RM)} style={styles.correccion}>
              <Ionicons name="create-outline" size={16} color={C_OK} />
              <Text style={styles.correccionTxt}>{c.correccion}</Text>
            </Animated.View>
          )}
        </Animated.View>
      )}
      {!logrado && (
        <Text style={styles.estado}>
          Cuaderno {indice + 1} de {CUADERNOS.length}: toca la línea donde está el error.
        </Text>
      )}
    </Tarjeta>
  );
}

// ─── Paso: relevo (el resultado viaja a la siguiente etapa) ──────────────────────────────

const ETAPAS = [
  {
    pregunta: 'Un depósito de $100.000 gana 10 % el primer año. ¿Cuánto hay al final del año 1?',
    opciones: ['$100.010', '$110.000', '$1.100.000'],
    correcta: 1,
    pista: 'Ganar 10 % es multiplicar por 1,1, no sumar 10 pesos.',
    sale: '$110.000',
  },
  {
    pregunta: 'El año 2 gana otra vez 10 %, ahora sobre $110.000. ¿Cuánto hay?',
    opciones: ['$120.000', '$121.000', '$220.000'],
    correcta: 1,
    pista: 'El 10 % del año 2 se calcula sobre lo acumulado ($110.000), no sobre los $100.000 del comienzo.',
    sale: '$121.000',
  },
  {
    pregunta: 'Escrito como potencia: 100.000 · 1,1ⁿ = 121.000. ¿Cuánto vale n?',
    opciones: ['2', '10', '21'],
    correcta: 0,
    pista: 'n cuenta cuántas veces se multiplicó por 1,1: una vez por año.',
    sale: 'n = 2',
  },
];

/** Porcentaje → potencia → exponente: cada resultado pasa a la etapa siguiente. */
export function EscenaRelevo({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [etapa, setEtapa] = useState(acertado ? ETAPAS.length : 0);
  const logrado = etapa >= ETAPAS.length;
  const e = ETAPAS[Math.min(etapa, ETAPAS.length - 1)];

  const elegir = (i: number) => {
    if (logrado) return;
    if (i !== e.correcta) {
      onError(e.pista);
      return;
    }
    const n = etapa + 1;
    setEtapa(n);
    if (n === ETAPAS.length) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.testigos}>
        {ETAPAS.map((x, i) => (
          <View key={i} style={styles.testigoFila}>
            <View style={[styles.testigo, i < etapa && styles.testigoListo, i === etapa && styles.testigoActual]}>
              <Text style={styles.testigoNum}>{i + 1}</Text>
            </View>
            {i < etapa && (
              <Animated.Text entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.testigoValor}>
                {x.sale}
              </Animated.Text>
            )}
            {i < ETAPAS.length - 1 && <Ionicons name="arrow-forward" size={14} color={i < etapa ? C_OK : '#475569'} />}
          </View>
        ))}
      </View>
      {logrado ? (
        <Resultado texto="100.000 · 1,1² = 121.000: porcentaje, potencia y exponente en un solo problema" />
      ) : (
        <Animated.View key={etapa} entering={FlipInXUp.duration(360).reduceMotion(RM)} style={styles.controles}>
          {etapa > 0 && (
            <Animated.View entering={FadeIn.duration(200).delay(200).reduceMotion(RM)} style={styles.recibido}>
              <Ionicons name="return-down-forward" size={15} color={C_A} />
              <Text style={styles.recibidoTxt}>Viene de la etapa anterior: {ETAPAS[etapa - 1].sale}</Text>
            </Animated.View>
          )}
          <Text style={styles.consigna}>{e.pregunta}</Text>
          <View style={styles.opciones}>
            {e.opciones.map((o, i) => (
              <Pressable
                key={o}
                accessibilityRole="button"
                onPress={() => elegir(i)}
                style={({ pressed }) => [styles.opcion, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                <Text style={styles.opcionTxt}>{o}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      )}
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cierreTxt: { color: '#cbd5e1', fontSize: 13, fontWeight: '700', textAlign: 'center' },
  // Constelación
  cielo: { height: ALTO_CIELO, borderRadius: 16, backgroundColor: '#070b18', overflow: 'hidden' },
  estrella: { position: 'absolute', width: 60, alignItems: 'center', gap: 2 },
  estrellaPunto: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1e293b', borderWidth: 1.5, borderColor: '#475569' },
  estrellaConectada: { borderColor: C_AMB, backgroundColor: 'rgba(251,191,36,0.15)' },
  estrellaSel: { backgroundColor: C_AMB, borderColor: '#ffffff' },
  estrellaNombre: { color: '#e2e8f0', fontSize: 10.5, fontWeight: '800', textAlign: 'center' },
  puente: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 14, backgroundColor: 'rgba(251,191,36,0.10)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.4)' },
  puenteTxt: { flex: 1, color: '#fde68a', fontSize: 13.5, fontWeight: '800' },
  // Caja de herramientas
  situacion: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: C_AMB, overflow: 'hidden' },
  situacionTxt: { color: '#ffffff', fontSize: 15.5, fontWeight: '800', textAlign: 'center', lineHeight: 21 },
  caja: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: 10, borderRadius: 16, backgroundColor: '#0B1020', zIndex: 2 },
  herramienta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: `${C_V}99`,
    borderBottomWidth: 4,
    backgroundColor: '#1b2440',
  },
  herramientaTxt: { color: '#ffffff', fontSize: 13.5, fontWeight: '900' },
  // Cuaderno
  cuaderno: { gap: 6, padding: 12, borderRadius: 14, backgroundColor: '#f8fafc' },
  cuadernoTitulo: { color: '#0f172a', fontSize: 14, fontWeight: '900', marginBottom: 4 },
  linea: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 8, borderRadius: 10, borderBottomWidth: 1, borderBottomColor: '#cbd5e1' },
  lineaMala: { backgroundColor: 'rgba(248,113,113,0.18)', borderBottomColor: '#f87171' },
  lineaNum: { width: 20, color: '#64748b', fontSize: 13, fontWeight: '900' },
  lineaTxt: { flex: 1, color: '#1e293b', fontSize: 15, fontWeight: '700' },
  lineaTachada: { color: '#b91c1c', textDecorationLine: 'line-through' },
  correccion: { flexDirection: 'row', gap: 8, padding: 10, borderRadius: 10, backgroundColor: '#dcfce7' },
  correccionTxt: { flex: 1, color: '#166534', fontSize: 13.5, fontWeight: '800' },
  // Relevo
  testigos: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  testigoFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  testigo: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1e293b', borderWidth: 1.5, borderColor: '#475569' },
  testigoListo: { backgroundColor: 'rgba(74,222,128,0.18)', borderColor: C_OK },
  testigoActual: { borderColor: C_ROSA },
  testigoNum: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
  testigoValor: { color: '#86efac', fontSize: 13, fontWeight: '900' },
  recibido: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(34,211,238,0.12)' },
  recibidoTxt: { color: '#a5f3fc', fontSize: 12.5, fontWeight: '800' },
  opciones: { gap: 8 },
  opcion: { minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1.5, borderColor: '#3b4a6b', borderBottomWidth: 4, backgroundColor: '#1b2440' },
  opcionTxt: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
});
