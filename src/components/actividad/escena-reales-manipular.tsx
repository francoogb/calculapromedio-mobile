import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomInEasyDown,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L5 (Números Reales). Mecánicas propias: conjuntos que se agrandan cuando una
 * operación no cabe en ellos, un diagrama anidado ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ donde se ubica cada número
 * (o se deja fuera de ℝ), y alfileres que se arrastran a su lugar en la recta.
 */

const colors = Colors.dark;
const C_N = '#22d3ee';
const C_Z = '#a78bfa';
const C_Q = '#fbbf24';
const C_I = '#f472b6';
const C_R = '#4ade80';
const RM = ReduceMotion.System;

// ─── Intro: el conjunto se agranda cuando la operación no cabe ───────────────────────────

const NIVELES = [
  { op: '3 − 5', res: '−2', nuevo: 'ℤ', nombre: 'Enteros', motivo: 'En ℕ no hay negativos.', color: C_Z },
  { op: '5 ÷ 2', res: '2,5', nuevo: 'ℚ', nombre: 'Racionales', motivo: 'En ℤ no hay números con decimales.', color: C_Q },
  { op: '√2', res: '1,414…', nuevo: 'ℝ', nombre: 'Reales (con los irracionales)', motivo: '√2 no se puede escribir como fracción.', color: C_R },
];

function Anillo({ etiqueta, color, children, entrada }: { etiqueta: string; color: string; children: ReactNode; entrada?: boolean }) {
  return (
    <Animated.View
      entering={entrada ? ZoomIn.duration(320).reduceMotion(RM) : undefined}
      style={[styles.anillo, { borderColor: color, backgroundColor: `${color}10` }]}>
      <Text style={[styles.anilloEtiqueta, { color }]}>{etiqueta}</Text>
      {children}
    </Animated.View>
  );
}

/** Fase Descubrir: cada conjunto nace porque el anterior no alcanzaba para una operación. */
export function EscenaRealesCrecer({ onMeta }: { onMeta: () => void }) {
  const [nivel, setNivel] = useState(0);
  const [calculado, setCalculado] = useState(false);
  const metaAvisada = useRef(false);
  const completo = nivel === NIVELES.length;
  const actual = NIVELES[nivel];
  const sacudida = useSharedValue(0);
  const estiloSacudida = useAnimatedStyle(() => ({ transform: [{ translateX: sacudida.get() }] }));

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const calcular = () => {
    setCalculado(true);
    sacudida.set(
      withSequence(
        withTiming(-7, { duration: 60, reduceMotion: RM }),
        withTiming(7, { duration: 60, reduceMotion: RM }),
        withTiming(-4, { duration: 60, reduceMotion: RM }),
        withTiming(0, { duration: 60, reduceMotion: RM })
      )
    );
  };

  const agrandar = () => {
    setNivel(nivel + 1);
    setCalculado(false);
  };

  const n = (
    <Anillo etiqueta="ℕ" color={C_N}>
      <Text style={styles.ejemplos}>1, 2, 3…</Text>
    </Anillo>
  );
  const z = nivel >= 1 ? (
    <Anillo etiqueta="ℤ" color={C_Z} entrada>
      {n}
      <Text style={styles.ejemplos}>−2, 0</Text>
    </Anillo>
  ) : n;
  const q = nivel >= 2 ? (
    <Anillo etiqueta="ℚ" color={C_Q} entrada>
      {z}
      <Text style={styles.ejemplos}>2,5 · 1/3</Text>
    </Anillo>
  ) : z;
  const r = nivel >= 3 ? (
    <Anillo etiqueta="ℝ" color={C_R} entrada>
      <View style={styles.filaR}>
        <View style={styles.flex}>{q}</View>
        <Animated.View entering={ZoomIn.duration(320).delay(150).reduceMotion(RM)} style={[styles.cajaI, { borderColor: C_I }]}>
          <Text style={[styles.anilloEtiqueta, { color: C_I }]}>I</Text>
          <Text style={styles.ejemplos}>√2, π</Text>
        </Animated.View>
      </View>
    </Anillo>
  ) : q;

  return (
    <Tarjeta logrado={completo}>
      <Animated.View style={estiloSacudida}>{r}</Animated.View>
      {completo ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>
          ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ. Cada conjunto contiene al anterior, y los irracionales completan la recta real.
        </Text>
      ) : (
        <>
          <Text style={styles.operacion}>
            {actual.op} {calculado ? `= ${actual.res}` : '= ?'}
          </Text>
          {calculado ? (
            <Animated.View entering={FadeIn.duration(200).reduceMotion(RM)} style={styles.controles}>
              <Text style={styles.aviso}>
                {actual.res} no cabe: {actual.motivo}
              </Text>
              <BotonMarca texto={`Agrandar: nace ${actual.nuevo} (${actual.nombre})`} icono="expand-outline" onPress={agrandar} />
            </Animated.View>
          ) : (
            <BotonMarca texto="Calcular" icono="calculator-outline" onPress={calcular} />
          )}
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: ubicar cada número en su conjunto más pequeño ─────────────────────────────────

type Destino = 'N' | 'Z' | 'Q' | 'I' | 'F';
type Ficha = { id: string; t: string; c: Destino; valor?: string; razon?: string };

const FICHAS: Ficha[] = [
  { id: 'f1', t: '7', c: 'N' },
  { id: 'f2', t: '−4', c: 'Z', razon: 'es negativo' },
  { id: 'f3', t: '0,75', c: 'Q', valor: '3/4', razon: 'no es un número entero' },
  { id: 'f4', t: '√9', c: 'N', valor: '3' },
  { id: 'f5', t: '√5', c: 'I' },
  { id: 'f6', t: '√(−4)', c: 'F', razon: 'ningún número real elevado al cuadrado da negativo' },
  { id: 'f7', t: '5/0', c: 'F', razon: 'no se puede dividir por 0' },
];
const RANGO: Record<Destino, number> = { N: 0, Z: 1, Q: 2, I: 3, F: 4 };
const NOMBRE: Record<Destino, string> = { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', I: 'I', F: 'fuera de ℝ' };

function mensaje(f: Ficha, d: Destino): string {
  if (f.c === 'F') return `${f.t} no es un número real: ${f.razon}. Déjalo fuera de ℝ.`;
  if (d === 'F') return `${f.t} sí es un número real${f.valor ? ` (${f.t} = ${f.valor})` : ''}: tiene un lugar en la recta.`;
  if (f.c === 'I') return `${f.t} no es exacta (5 no es cuadrado perfecto): sus decimales no terminan ni se repiten.`;
  if (d === 'I') return `${f.t}${f.valor ? ` = ${f.valor}` : ''} se puede escribir como fracción: no es irracional.`;
  if (RANGO[d] < RANGO[f.c]) return `${f.t} no está en ${NOMBRE[d]}: ${f.razon}.`;
  return `${f.t}${f.valor ? ` = ${f.valor}` : ''} también está en un conjunto más chico. Ubícalo en el más pequeño posible.`;
}

/** Tocar un número y después su conjunto más pequeño (o «fuera de ℝ»). */
export function EscenaConjuntosAnidados({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ubicadas, setUbicadas] = useState<string[]>(acertado ? FICHAS.map((f) => f.id) : []);
  const [elegida, setElegida] = useState<string | null>(null);
  const logrado = ubicadas.length === FICHAS.length;

  const soltar = (d: Destino) => {
    if (!elegida || logrado) return;
    const f = FICHAS.find((x) => x.id === elegida);
    if (!f) return;
    if (f.c !== d) {
      onError(mensaje(f, d));
      return;
    }
    const nuevas = [...ubicadas, f.id];
    setUbicadas(nuevas);
    setElegida(null);
    if (nuevas.length === FICHAS.length) onCompletado();
  };

  const dentro = (d: Destino) =>
    FICHAS.filter((f) => f.c === d && ubicadas.includes(f.id)).map((f) => (
      <Animated.View key={f.id} entering={ZoomInEasyDown.duration(260).reduceMotion(RM)} style={styles.fichaPuesta}>
        <Text style={styles.fichaPuestaTxt}>{f.t}</Text>
      </Animated.View>
    ));

  const zona = (d: Destino, color: string, children: ReactNode, estilo?: object) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Poner en ${NOMBRE[d]}`}
      onPress={() => soltar(d)}
      style={[styles.zona, { borderColor: elegida ? color : `${color}88`, backgroundColor: `${color}${elegida ? '18' : '0c'}` }, estilo]}>
      <Text style={[styles.anilloEtiqueta, { color }]}>{NOMBRE[d]}</Text>
      {children}
    </Pressable>
  );

  return (
    <Tarjeta logrado={logrado}>
      {!logrado && (
        <View style={styles.pozo}>
          {FICHAS.filter((f) => !ubicadas.includes(f.id)).map((f) => (
            <Pressable
              key={f.id}
              accessibilityRole="button"
              accessibilityLabel={`Número ${f.t}`}
              accessibilityState={{ selected: elegida === f.id }}
              onPress={() => setElegida(elegida === f.id ? null : f.id)}
              style={({ pressed }) => [styles.ficha, elegida === f.id && styles.fichaElegida, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
              <Text style={styles.fichaTxt}>{f.t}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={[styles.anillo, { borderColor: C_R, backgroundColor: `${C_R}0a` }]}>
        <Text style={[styles.anilloEtiqueta, { color: C_R }]}>ℝ</Text>
        <View style={styles.filaR}>
          <View style={styles.flex}>
            {zona(
              'Q',
              C_Q,
              <>
                {zona('Z', C_Z, <>{zona('N', C_N, <View style={styles.puestas}>{dentro('N')}</View>)}<View style={styles.puestas}>{dentro('Z')}</View></>)}
                <View style={styles.puestas}>{dentro('Q')}</View>
              </>
            )}
          </View>
          {zona('I', C_I, <View style={styles.puestas}>{dentro('I')}</View>, styles.zonaI)}
        </View>
      </View>
      {zona('F', '#64748b', <View style={styles.puestas}>{dentro('F')}</View>, styles.zonaFuera)}

      {logrado ? (
        <Resultado texto="Cada número en su conjunto más pequeño; √(−4) y 5/0 no son reales" />
      ) : (
        <Text style={styles.estado}>
          {elegida ? 'Ahora toca el conjunto más pequeño donde vive.' : 'Toca un número y después su conjunto más pequeño.'}
        </Text>
      )}
    </Tarjeta>
  );
}

// ─── Paso: alfileres en la recta ─────────────────────────────────────────────────────────

const R_MIN = -3;
const R_MAX = 3;
const ALFILER = 30;
const TOLERANCIA = 0.12;

const ALFILERES = [
  { id: 'a', etiqueta: '−1,5', valor: -1.5, color: C_Z },
  { id: 'b', etiqueta: '2/3', valor: 2 / 3, color: C_Q },
  { id: 'c', etiqueta: '√2', valor: Math.SQRT2, color: C_I },
];

function Alfiler({ etiqueta, color, ancho, valor, onSoltar }: { etiqueta: string; color: string; ancho: number; valor: number; onSoltar: (v: number) => void }) {
  const aPx = (v: number) => ((v - R_MIN) / (R_MAX - R_MIN)) * ancho;
  const x = useSharedValue(aPx(valor));
  const inicio = useSharedValue(0);

  useEffect(() => {
    x.set(((valor - R_MIN) / (R_MAX - R_MIN)) * ancho);
  }, [ancho, valor, x]);

  const pan = Gesture.Pan()
    .activeOffsetX([-3, 3])
    .failOffsetY([-14, 14])
    .onStart(() => inicio.set(x.get()))
    .onUpdate((e) => x.set(Math.max(0, Math.min(ancho, inicio.get() + e.translationX))))
    .onEnd(() => {
      const v = R_MIN + (x.get() / ancho) * (R_MAX - R_MIN);
      const redondo = Math.round(v * 20) / 20;
      x.set(withSpring(((redondo - R_MIN) / (R_MAX - R_MIN)) * ancho, { duration: 260, dampingRatio: 1, reduceMotion: RM }));
      scheduleOnRN(onSoltar, redondo);
    });

  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() - ALFILER / 2 }] }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.alfiler, estilo]} accessibilityLabel={`Alfiler ${etiqueta}`}>
        <View style={[styles.alfilerCabeza, { backgroundColor: color }]}>
          <Text style={styles.alfilerTxt}>{etiqueta}</Text>
        </View>
        <View style={[styles.alfilerPunta, { backgroundColor: color }]} />
      </Animated.View>
    </GestureDetector>
  );
}

/** Arrastrar −1,5, 2/3 y √2 a su lugar en la recta (con margen de una décima). */
export function EscenaAlfileres({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [valores, setValores] = useState<Record<string, number>>(() =>
    Object.fromEntries(ALFILERES.map((a) => [a.id, acertado ? a.valor : 0]))
  );
  const [logrado, setLogrado] = useState(acertado);

  const comprobar = () => {
    const malo = ALFILERES.find((a) => Math.abs(valores[a.id] - a.valor) > TOLERANCIA);
    if (!malo) {
      setLogrado(true);
      onCompletado();
      return;
    }
    const v = valores[malo.id];
    const pista =
      malo.id === 'a'
        ? '−1,5 es un entero y medio a la izquierda del 0: justo entre −2 y −1.'
        : malo.id === 'b'
          ? '2/3 es mayor que 1/2 y menor que 1 (2/3 ≈ 0,67).'
          : '√2 está entre 1 y 2, porque 1² = 1 y 2² = 4. Más precisamente, 1,4² = 1,96.';
    onError(`El alfiler ${malo.etiqueta} quedó ${v < malo.valor ? 'muy a la izquierda' : 'muy a la derecha'}. ${pista}`);
  };

  return (
    <Tarjeta logrado={logrado}>
      <GestureHandlerRootView style={styles.raiz}>
        <View style={styles.rectaMarco}>
          <View style={styles.rectaInterior} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 &&
              ALFILERES.map((a, i) => (
                <View key={a.id} style={[styles.carril, { top: i * 42 }]}>
                  <View style={[styles.guia, { borderColor: `${a.color}44` }]} />
                  {!logrado ? (
                    <Alfiler etiqueta={a.etiqueta} color={a.color} ancho={ancho} valor={valores[a.id]} onSoltar={(v) => setValores((p) => ({ ...p, [a.id]: v }))} />
                  ) : (
                    <View style={[styles.alfiler, { transform: [{ translateX: ((a.valor - R_MIN) / (R_MAX - R_MIN)) * ancho - ALFILER / 2 }] }]}>
                      <View style={[styles.alfilerCabeza, { backgroundColor: a.color }]}>
                        <Text style={styles.alfilerTxt}>{a.etiqueta}</Text>
                      </View>
                      <View style={[styles.alfilerPunta, { backgroundColor: a.color }]} />
                    </View>
                  )}
                </View>
              ))}
            <View style={styles.eje} />
            {Array.from({ length: (R_MAX - R_MIN) * 2 + 1 }, (_, i) => {
              const v = R_MIN + i / 2;
              const entero = Number.isInteger(v);
              return (
                <View key={i} style={[styles.marca, { left: `${(i / ((R_MAX - R_MIN) * 2)) * 100}%` }]}>
                  <View style={[styles.marcaLinea, entero && styles.marcaEntera]} />
                  {entero && <Text style={styles.marcaTxt}>{v < 0 ? `−${-v}` : v}</Text>}
                </View>
              );
            })}
          </View>
        </View>
      </GestureHandlerRootView>
      {logrado ? (
        <Resultado texto="−1,5 entre −2 y −1 · 2/3 ≈ 0,67 · √2 ≈ 1,41" />
      ) : (
        <>
          <Text style={styles.estado}>Arrastra cada alfiler por su carril hasta su lugar en la recta.</Text>
          <BotonMarca texto="Comprobar" icono="checkmark-done" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const CAPAS = [
  { regla: 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ', detalle: 'Cada conjunto contiene al anterior', color: C_R },
  { regla: 'ℝ = ℚ ∪ I', detalle: 'Racionales e irracionales completan la recta', color: C_I },
  { regla: 'Racional: termina o se repite', detalle: '0,75 = 3/4 · 0,333… = 1/3', color: C_Q },
  { regla: 'No son reales', detalle: 'a/0 y raíz par de un negativo', color: '#94a3b8' },
];

/** Gráfico de cierre de L5. */
export function GraficoRealesCapas() {
  return (
    <View style={styles.contenedor}>
      {CAPAS.map((c, i) => (
        <Animated.View
          key={c.regla}
          entering={ZoomInEasyDown.duration(340).delay(i * 160).reduceMotion(RM)}
          style={[styles.capa, { borderColor: `${c.color}66` }]}>
          <Text style={[styles.capaRegla, { color: c.color }]}>{c.regla}</Text>
          <Text style={styles.capaDetalle}>{c.detalle}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  flex: { flex: 1 },
  contenedor: { width: '100%', gap: 8 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  controles: { gap: 10 },
  operacion: { color: '#ffffff', fontSize: 28, fontWeight: '900', textAlign: 'center' },
  // Anillos
  anillo: { gap: 4, padding: 8, borderRadius: 16, borderWidth: 2 },
  anilloEtiqueta: { fontSize: 15, fontWeight: '900' },
  ejemplos: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '700' },
  filaR: { flexDirection: 'row', gap: 6 },
  cajaI: { width: 74, gap: 4, padding: 8, borderRadius: 14, borderWidth: 2, backgroundColor: 'rgba(244,114,182,0.08)' },
  // Diagrama
  pozo: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  ficha: {
    minWidth: 56,
    minHeight: 48,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#3b4a6b',
    borderBottomWidth: 4,
    backgroundColor: '#1b2440',
  },
  fichaElegida: { borderColor: '#ffffff', backgroundColor: 'rgba(124,58,237,0.3)' },
  fichaTxt: { color: '#ffffff', fontSize: 18, fontWeight: '900' },
  zona: { gap: 4, padding: 8, borderRadius: 14, borderWidth: 2, minHeight: 44 },
  zonaI: { width: 80 },
  zonaFuera: { borderStyle: 'dashed' },
  puestas: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  fichaPuesta: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, backgroundColor: '#1e293b' },
  fichaPuestaTxt: { color: '#ffffff', fontSize: 13, fontWeight: '900' },
  // Recta
  rectaMarco: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 28, borderRadius: 16, backgroundColor: '#0B1020' },
  rectaInterior: { height: 3 * 42 + 12 },
  carril: { position: 'absolute', left: 0, right: 0, height: 42 },
  guia: { position: 'absolute', left: 0, right: 0, top: 20, borderTopWidth: 1, borderStyle: 'dashed' },
  alfiler: { position: 'absolute', top: 0, width: ALFILER, alignItems: 'center' },
  alfilerCabeza: { minWidth: 44, height: 28, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#ffffff' },
  alfilerTxt: { color: '#0f172a', fontSize: 13, fontWeight: '900' },
  alfilerPunta: { width: 3, height: 12 },
  eje: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, borderRadius: 2, backgroundColor: '#64748b' },
  marca: { position: 'absolute', bottom: -18, width: 24, marginLeft: -12, alignItems: 'center' },
  marcaLinea: { width: 2, height: 8, backgroundColor: '#475569' },
  marcaEntera: { height: 14, backgroundColor: '#94a3b8' },
  marcaTxt: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  // Cierre
  capa: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  capaRegla: { fontSize: 17, fontWeight: '900' },
  capaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
});
