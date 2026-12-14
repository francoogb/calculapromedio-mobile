import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FlipInEasyX,
  ReduceMotion,
  RotateOutUpRight,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L2 (Números Enteros): el signo indica sentido (subir o bajar, tener o deber).
 * Mecánicas propias: un ascensor que se arrastra entre pisos, ordenar tocando de menor a mayor,
 * una billetera de la que se botan deudas y una flecha que se da vuelta al multiplicar por −1.
 */

const colors = Colors.dark;
const C_POS = '#22d3ee';
const C_NEG = '#f87171';
const C_CERO = '#fbbf24';
const C_V = '#a78bfa';
const RM = ReduceMotion.System;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/** «−3», «0» o «5» con el signo menos tipográfico. */
const fmt = (n: number) => (n < 0 ? `−${Math.abs(n)}` : String(n));
/** Entre paréntesis si es negativo: «(−3)». */
const par = (n: number) => (n < 0 ? `(${fmt(n)})` : fmt(n));

// ─── Intro: ascensor que se arrastra entre pisos ─────────────────────────────────────────

const PISO_MAX = 5;
const PISO_MIN = -4;
const ALTO_PISO = 30;
const PISOS = Array.from({ length: PISO_MAX - PISO_MIN + 1 }, (_, i) => PISO_MAX - i);
const PISO_INICIO = 2;
const BAJAR = 5;
const PISO_META = PISO_INICIO - BAJAR;

/** Fase Descubrir: desde el piso 2 se bajan 5 pisos, pasando por la calle (0), hasta el −3. */
export function EscenaEnterosIntro({ onMeta }: { onMeta: () => void }) {
  const [piso, setPiso] = useState(PISO_INICIO);
  const metaAvisada = useRef(false);
  const logrado = piso === PISO_META;
  const y = useSharedValue((PISO_MAX - PISO_INICIO) * ALTO_PISO);
  const inicioY = useSharedValue(0);
  const ultimo = useSharedValue(PISO_INICIO);
  const arrastrando = useSharedValue(false);

  useEffect(() => {
    if (logrado && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [logrado, onMeta]);

  // Con los botones (o accesibilidad) la cabina viaja hasta el piso elegido.
  useEffect(() => {
    ultimo.set(piso);
    if (!arrastrando.get()) {
      y.set(withTiming((PISO_MAX - piso) * ALTO_PISO, { duration: 240, easing: EASE_OUT, reduceMotion: RM }));
    }
  }, [piso, ultimo, arrastrando, y]);

  const pan = Gesture.Pan()
    .activeOffsetY([-3, 3])
    .failOffsetX([-16, 16])
    .onStart(() => {
      arrastrando.set(true);
      inicioY.set(y.get());
    })
    .onUpdate((e) => {
      const nuevo = Math.max(0, Math.min((PISO_MAX - PISO_MIN) * ALTO_PISO, inicioY.get() + e.translationY));
      y.set(nuevo);
      const p = PISO_MAX - Math.round(nuevo / ALTO_PISO);
      if (p !== ultimo.get()) {
        ultimo.set(p);
        scheduleOnRN(setPiso, p);
      }
    })
    .onFinalize(() => {
      arrastrando.set(false);
      y.set(withSpring((PISO_MAX - ultimo.get()) * ALTO_PISO, { duration: 300, dampingRatio: 1, reduceMotion: RM }));
    });

  const estiloCabina = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const cambio = piso - PISO_INICIO;
  const mover = (d: number) => setPiso((p) => Math.max(PISO_MIN, Math.min(PISO_MAX, p + d)));

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.ecuacion}>
        <Text style={{ color: '#ffffff' }}>{fmt(PISO_INICIO)}</Text>
        <Text style={{ color: cambio < 0 ? C_NEG : C_POS }}> {cambio < 0 ? '−' : '+'} {Math.abs(cambio)}</Text>
        <Text style={{ color: colors.textMuted }}> = </Text>
        <Text style={{ color: piso < 0 ? C_NEG : piso === 0 ? C_CERO : C_POS }}>{fmt(piso)}</Text>
      </Text>

      <View style={styles.edificio}>
        <View style={styles.pisos}>
          {PISOS.map((p) => (
            <View key={p} style={[styles.piso, p < 0 && styles.pisoSub, p === 0 && styles.pisoCalle]}>
              <Text style={[styles.pisoTxt, { color: p < 0 ? '#fca5a5' : p === 0 ? C_CERO : '#a5f3fc' }]}>{fmt(p)}</Text>
              <Text style={styles.pisoNombre}>{p === 0 ? 'Calle' : p < 0 ? 'Subterráneo' : ''}</Text>
            </View>
          ))}
        </View>
        <GestureHandlerRootView style={styles.ductoRaiz}>
          <GestureDetector gesture={pan}>
            <View
              style={styles.ducto}
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel="Ascensor"
              accessibilityValue={{ text: `Piso ${fmt(piso)}` }}
              accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
              onAccessibilityAction={(e) => mover(e.nativeEvent.actionName === 'increment' ? 1 : -1)}>
              <View style={styles.cable} />
              <Animated.View style={[styles.cabina, estiloCabina]}>
                <LinearGradient colors={['#c4b5fd', '#6d28d9']} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }} style={styles.cabinaFondo}>
                  <Ionicons name="swap-vertical" size={16} color="#ffffff" />
                </LinearGradient>
              </Animated.View>
            </View>
          </GestureDetector>
        </GestureHandlerRootView>
      </View>

      <View style={styles.botonesPiso}>
        <BotonPiso icono="arrow-up" texto="Subir 1" color={C_POS} onPress={() => mover(1)} />
        <BotonPiso icono="arrow-down" texto="Bajar 1" color={C_NEG} onPress={() => mover(-1)} />
      </View>
      <Text style={[styles.estado, logrado && { color: '#86efac' }]}>
        {logrado
          ? 'Bajaste 5 pisos: pasaste por la calle (0) y llegaste al subterráneo −3.'
          : 'Arrastra el ascensor o usa los botones. Estás en el piso 2: baja 5 pisos.'}
      </Text>
    </Tarjeta>
  );
}

function BotonPiso({ icono, texto, color, onPress }: { icono: keyof typeof Ionicons.glyphMap; texto: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.botonPiso, { borderColor: `${color}88`, backgroundColor: `${color}14`, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <Ionicons name={icono} size={17} color={color} />
      <Text style={[styles.botonPisoTxt, { color }]}>{texto}</Text>
    </Pressable>
  );
}

// ─── Paso: ordenar de menor a mayor ──────────────────────────────────────────────────────

const PARA_ORDENAR = [3, -1, -8, 0, -5];
const ORDENADOS = [...PARA_ORDENAR].sort((a, b) => a - b);
const RECTA_MIN = -10;
const RECTA_MAX = 5;

/** Toca los números de menor a mayor; cada uno aparece en su lugar de la recta. */
export function EscenaOrdenarEnteros({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [colocados, setColocados] = useState<number[]>(acertado ? ORDENADOS : []);
  const logrado = colocados.length === ORDENADOS.length;

  const tocar = (n: number) => {
    if (logrado || colocados.includes(n)) return;
    const esperado = ORDENADOS[colocados.length];
    if (n !== esperado) {
      onError(
        n < 0
          ? `Todavía queda un número más a la izquierda de ${fmt(n)} en la recta. En los negativos, el que está más lejos del 0 es el menor.`
          : `Todavía quedan números menores que ${fmt(n)}. Los negativos van antes que el 0 y los positivos.`
      );
      return;
    }
    const nuevos = [...colocados, n];
    setColocados(nuevos);
    if (nuevos.length === ORDENADOS.length) onCompletado();
  };

  const pct = (n: number) => `${((n - RECTA_MIN) / (RECTA_MAX - RECTA_MIN)) * 100}%` as const;

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.casillas}>
        {ORDENADOS.map((_, i) => {
          const n = colocados[i];
          return (
            <View key={i} style={[styles.casilla, n === undefined && styles.casillaVacia]}>
              {n !== undefined && (
                <Animated.Text entering={ZoomIn.duration(200).reduceMotion(RM)} style={[styles.casillaTxt, { color: n < 0 ? C_NEG : n === 0 ? C_CERO : C_POS }]}>
                  {fmt(n)}
                </Animated.Text>
              )}
              {i < ORDENADOS.length - 1 && <Text style={styles.menorQue}>{'<'}</Text>}
            </View>
          );
        })}
      </View>

      <View style={styles.rectaOrden}>
        <View style={styles.rectaOrdenLinea} />
        {[-10, -5, 0, 5].map((m) => (
          <Text key={m} style={[styles.rectaMarca, { left: pct(m) }]}>
            {fmt(m)}
          </Text>
        ))}
        {colocados.map((n) => (
          <Animated.View key={n} entering={ZoomIn.duration(240).reduceMotion(RM)} style={[styles.rectaPunto, { left: pct(n), backgroundColor: n < 0 ? C_NEG : n === 0 ? C_CERO : C_POS }]} />
        ))}
      </View>

      {logrado ? (
        <Resultado texto="−8 < −5 < −1 < 0 < 3: de izquierda a derecha en la recta" />
      ) : (
        <>
          <Text style={styles.estado}>Toca los números de menor a mayor.</Text>
          <View style={styles.pozoNumeros}>
            {PARA_ORDENAR.filter((n) => !colocados.includes(n)).map((n) => (
              <Animated.View key={n} exiting={ZoomOut.duration(160).reduceMotion(RM)}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={fmt(n)}
                  onPress={() => tocar(n)}
                  style={({ pressed }) => [styles.numero, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                  <Text style={[styles.numeroTxt, { color: n < 0 ? C_NEG : n === 0 ? C_CERO : C_POS }]}>{fmt(n)}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: billetera — restar un negativo es quitar una deuda ────────────────────────────

const MONEDAS = 7;
const DEUDAS = 3;

function Ficha({ positiva }: { positiva: boolean }) {
  return (
    <View style={[styles.fichaCanto, { backgroundColor: positiva ? '#155e75' : '#7f1d1d' }]}>
      <LinearGradient
        colors={positiva ? ['#a5f3fc', '#0891b2'] : ['#fecaca', '#dc2626']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.6, y: 1 }}
        style={styles.ficha}>
        <Text style={styles.fichaTxt}>{positiva ? '+1' : '−1'}</Text>
      </LinearGradient>
    </View>
  );
}

/** 4 − (−3): la billetera tiene 7 monedas y 3 deudas; al botar 3 deudas el saldo sube a 7. */
export function EscenaBilletera({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [prediccion, setPrediccion] = useState<number | null>(acertado ? 0 : null);
  const [quitadas, setQuitadas] = useState<number[]>(acertado ? [0, 1, 2] : []);
  const saldo = MONEDAS - DEUDAS + quitadas.length;
  const logrado = quitadas.length === DEUDAS;

  const predecir = (i: number) => {
    if (i !== 0) {
      onError('Piensa en una deuda: si alguien te la perdona, ¿tienes más o menos plata que antes?');
      return;
    }
    setPrediccion(0);
  };

  const quitar = (id: number) => {
    if (logrado || quitadas.includes(id)) return;
    const nuevas = [...quitadas, id];
    setQuitadas(nuevas);
    if (nuevas.length === DEUDAS) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.saldoFila}>
        <Text style={styles.saldoEtiqueta}>Saldo</Text>
        <Animated.Text key={saldo} entering={FadeIn.duration(180).reduceMotion(RM)} style={[styles.saldo, { color: C_POS }]}>
          {fmt(saldo)}
        </Animated.Text>
      </View>
      <Text style={styles.operacion}>
        4 − <Text style={{ color: C_NEG }}>(−3)</Text>
        {logrado ? <Text style={{ color: '#86efac' }}> = 7</Text> : null}
      </Text>

      <View style={styles.billetera}>
        <View style={styles.billeteraFila}>
          {Array.from({ length: MONEDAS }, (_, i) => (
            <Pressable
              key={`m${i}`}
              accessibilityRole="button"
              accessibilityLabel="Moneda más uno"
              onPress={() =>
                prediccion !== null && !logrado && onError('Esa es una moneda (+1): si la quitas, el saldo baja. La operación pide restar −3, es decir, quitar deudas.')
              }>
              <Ficha positiva />
            </Pressable>
          ))}
        </View>
        <View style={styles.billeteraFila}>
          {Array.from({ length: DEUDAS }, (_, i) =>
            quitadas.includes(i) ? null : (
              <Animated.View key={`d${i}`} exiting={RotateOutUpRight.duration(300).reduceMotion(RM)}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Deuda menos uno"
                  disabled={prediccion === null}
                  onPress={() => quitar(i)}>
                  <Ficha positiva={false} />
                </Pressable>
              </Animated.View>
            )
          )}
        </View>
        <Text style={styles.billeteraNota}>7 monedas y 3 deudas: 7 − 3 = 4</Text>
      </View>

      {prediccion === null ? (
        <View style={styles.controles}>
          <Text style={styles.consigna}>Restar −3 es quitar 3 deudas. Antes de hacerlo: ¿qué le pasará al saldo?</Text>
          <Segmentado opciones={['Sube', 'Baja', 'No cambia']} elegida={null} onElegir={predecir} color={C_POS} />
        </View>
      ) : logrado ? (
        <Resultado texto="Quitar 3 deudas subió el saldo: 4 − (−3) = 4 + 3 = 7" />
      ) : (
        <Text style={styles.estado}>Toca las deudas (−1) para botarlas de la billetera.</Text>
      )}
    </Tarjeta>
  );
}

// ─── Paso: la flecha que se da vuelta (multiplicar por un negativo) ──────────────────────

const LIM_FLECHA = 8;
const BASE = -2;
const VECES = 3;

/** (−2) · (−3): repetir 3 veces la flecha de −2 y darla vuelta (× −1) deja una flecha de +6. */
export function EscenaFlechaSignos({ acertado, onCompletado }: PropsEscenaPaso) {
  const [repetida, setRepetida] = useState(acertado);
  const [vueltas, setVueltas] = useState(acertado ? 1 : 0);
  const [ancho, setAncho] = useState(0);
  const valor = BASE * (repetida ? VECES : 1) * (vueltas % 2 === 0 ? 1 : -1);
  const logrado = repetida && vueltas % 2 === 1;
  const unidad = ancho / (LIM_FLECHA * 2);

  const actualizar = (nuevaRepetida: boolean, nuevasVueltas: number) => {
    setRepetida(nuevaRepetida);
    setVueltas(nuevasVueltas);
    if (nuevaRepetida && nuevasVueltas % 2 === 1) onCompletado();
  };

  const expresion = [par(BASE), repetida ? `× ${VECES}` : '', ...Array.from({ length: vueltas }, () => '× (−1)')].filter(Boolean).join(' ');

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.expresion}>
        {expresion} = <Text style={{ color: valor < 0 ? C_NEG : C_POS }}>{fmt(valor)}</Text>
      </Text>

      <View style={styles.rectaFlecha} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        <View style={styles.rectaFlechaLinea} />
        {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((m) => (
          <View key={m} style={[styles.tick, { left: (m + LIM_FLECHA) * unidad }]}>
            <View style={[styles.tickLinea, m === 0 && { height: 14, backgroundColor: C_CERO }]} />
            <Text style={[styles.tickTxt, m === 0 && { color: C_CERO }]}>{fmt(m)}</Text>
          </View>
        ))}
        {ancho > 0 && (
          <Animated.View
            style={[
              styles.flechaEje,
              {
                left: LIM_FLECHA * unidad,
                width: LIM_FLECHA * unidad,
                transformOrigin: 'left',
                transform: [{ scaleX: valor < 0 ? -1 : 1 }],
                transitionProperty: 'transform',
                transitionDuration: 420,
                transitionTimingFunction: 'ease-in-out',
              },
            ]}>
            <Animated.View
              style={[
                styles.flecha,
                {
                  width: Math.abs(valor) * unidad,
                  backgroundColor: valor < 0 ? C_NEG : C_POS,
                  transitionProperty: ['width', 'backgroundColor'],
                  transitionDuration: 320,
                  transitionTimingFunction: 'ease-out',
                },
              ]}>
              <View style={[styles.punta, { borderLeftColor: valor < 0 ? C_NEG : C_POS }]} />
            </Animated.View>
          </Animated.View>
        )}
      </View>

      {logrado ? (
        <Resultado texto="(−2) · (−3) = 6: dos signos menos son dos vueltas y la flecha vuelve a mirar a la derecha" />
      ) : (
        <>
          <Text style={styles.estado}>
            Arma (−2) · (−3). Multiplicar por −3 es repetir 3 veces y dar vuelta la flecha.
          </Text>
          <View style={styles.botonesPiso}>
            <BotonPiso icono="copy-outline" texto={repetida ? 'Ya se repitió' : 'Repetir × 3'} color={C_V} onPress={() => !repetida && actualizar(true, vueltas)} />
            <BotonPiso icono="swap-horizontal" texto="Dar vuelta × (−1)" color={C_CERO} onPress={() => actualizar(repetida, vueltas + 1)} />
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { titulo: 'Sumar y restar', regla: 'Sumar sube en la recta; restar baja. Al cruzar el 0 cambia el signo.', ejemplo: '2 − 5 = −3', color: C_POS },
  { titulo: 'Restar un negativo', regla: 'Quitar una deuda sube el saldo: restar un negativo es sumar.', ejemplo: '4 − (−3) = 4 + 3 = 7', color: C_NEG },
  { titulo: 'Multiplicar', regla: 'Cada signo menos da vuelta la flecha. Signos iguales → +; distintos → −.', ejemplo: '(−2) · (−3) = 6', color: C_CERO },
];

/** Gráfico de cierre de L2: tres reglas que entran girando como fichas. */
export function GraficoEnterosReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.titulo}
          entering={FlipInEasyX.duration(420).delay(i * 200).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}55` }]}>
          <Text style={[styles.reglaTitulo, { color: r.color }]}>{r.titulo}</Text>
          <Text style={styles.reglaTexto}>{r.regla}</Text>
          <Text style={[styles.reglaEjemplo, { color: r.color }]}>{r.ejemplo}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  controles: { gap: 10 },
  ecuacion: { fontSize: 30, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  // Edificio
  edificio: { flexDirection: 'row', gap: 10, padding: 10, borderRadius: 16, backgroundColor: '#0B1020' },
  pisos: { flex: 1 },
  piso: {
    height: ALTO_PISO,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  pisoSub: { backgroundColor: 'rgba(248,113,113,0.06)' },
  pisoCalle: { backgroundColor: 'rgba(251,191,36,0.12)', borderBottomColor: 'rgba(251,191,36,0.6)' },
  pisoTxt: { width: 30, fontSize: 15, fontWeight: '900', textAlign: 'right', fontVariant: ['tabular-nums'] },
  pisoNombre: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
  ductoRaiz: { width: 64 },
  ducto: { width: 64, height: ALTO_PISO * PISOS.length, borderRadius: 12, backgroundColor: '#111830', alignItems: 'center' },
  cable: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: '#334155' },
  cabina: { position: 'absolute', top: 0, width: 52, height: ALTO_PISO, borderRadius: 8, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)' },
  cabinaFondo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  botonesPiso: { flexDirection: 'row', gap: 10 },
  botonPiso: {
    flex: 1,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  botonPisoTxt: { fontSize: 14, fontWeight: '900' },
  // Ordenar
  casillas: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  casilla: {
    width: 54,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B1020',
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  casillaVacia: { borderStyle: 'dashed' },
  casillaTxt: { fontSize: 19, fontWeight: '900', fontVariant: ['tabular-nums'] },
  menorQue: { position: 'absolute', right: -9, color: colors.textMuted, fontSize: 14, fontWeight: '900' },
  rectaOrden: { height: 44, marginHorizontal: 14 },
  rectaOrdenLinea: { position: 'absolute', left: 0, right: 0, top: 10, height: 3, borderRadius: 2, backgroundColor: '#334155' },
  rectaMarca: { position: 'absolute', top: 20, width: 30, marginLeft: -15, textAlign: 'center', color: colors.textMuted, fontSize: 11, fontWeight: '800' },
  rectaPunto: { position: 'absolute', top: 4, width: 15, height: 15, marginLeft: -7.5, borderRadius: 8, borderWidth: 2, borderColor: '#ffffff' },
  pozoNumeros: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  numero: {
    minWidth: 58,
    minHeight: 52,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#3b4a6b',
    backgroundColor: '#1b2440',
    borderBottomWidth: 4,
  },
  numeroTxt: { fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
  // Billetera
  saldoFila: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 10 },
  saldoEtiqueta: { color: colors.textSecondary, fontSize: 14, fontWeight: '800' },
  saldo: { fontSize: 38, fontWeight: '900', fontVariant: ['tabular-nums'] },
  operacion: { color: '#ffffff', fontSize: 22, fontWeight: '900', textAlign: 'center' },
  billetera: { gap: 8, padding: 12, borderRadius: 16, backgroundColor: '#0B1020', borderWidth: 1, borderColor: '#2A3550' },
  billeteraFila: { minHeight: 44, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5 },
  billeteraNota: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  fichaCanto: { width: 38, height: 42, borderRadius: 10 },
  ficha: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)' },
  fichaTxt: { color: '#ffffff', fontSize: 13, fontWeight: '900' },
  // Flecha
  expresion: { color: '#ffffff', fontSize: 21, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  rectaFlecha: { height: 80, marginHorizontal: 6 },
  rectaFlechaLinea: { position: 'absolute', left: 0, right: 0, top: 50, height: 2, backgroundColor: '#334155' },
  tick: { position: 'absolute', top: 44, width: 28, marginLeft: -14, alignItems: 'center' },
  tickLinea: { width: 2, height: 10, backgroundColor: '#475569' },
  tickTxt: { color: colors.textMuted, fontSize: 10.5, fontWeight: '800', marginTop: 2 },
  flechaEje: { position: 'absolute', top: 18, height: 18 },
  flecha: { height: 10, marginTop: 4, borderRadius: 5, justifyContent: 'center' },
  punta: {
    position: 'absolute',
    right: -10,
    width: 0,
    height: 0,
    borderTopWidth: 9,
    borderBottomWidth: 9,
    borderLeftWidth: 12,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  // Cierre
  regla: { gap: 3, padding: 12, borderRadius: 16, borderWidth: 1, backgroundColor: '#0B1020' },
  reglaTitulo: { fontSize: 15, fontWeight: '900' },
  reglaTexto: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  reglaEjemplo: { fontSize: 15, fontWeight: '900' },
});
