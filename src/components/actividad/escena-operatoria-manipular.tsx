import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  LightSpeedInRight,
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L49 (Operatoria combinada). Mecánicas propias: elegir qué cálculo cuenta bien los
 * lápices, tocar la operación que va primero para que la expresión se contraiga, marcar qué
 * eleva el cuadrado y poner paréntesis para llegar a un resultado.
 */

const colors = Colors.dark;
const C_PAR = '#fbbf24';
const C_POT = '#f472b6';
const C_MUL = '#a78bfa';
const C_SUM = '#22d3ee';
const RM = ReduceMotion.System;

const fmt = (n: number) => (n < 0 ? `−${Math.abs(n)}` : String(n));

// ─── Intro: 2 + 3 × 4 con lápices ────────────────────────────────────────────────────────

/** Fase Descubrir: 2 lápices sueltos y 3 cajas de 4. El cálculo que cuenta bien es el que multiplica primero. */
export function EscenaOperatoriaLapices({ onMeta }: { onMeta: () => void }) {
  const [vistos, setVistos] = useState<string[]>([]);
  const [eleccion, setEleccion] = useState<'izq' | 'prio' | null>(null);
  const metaAvisada = useRef(false);
  const logrado = eleccion === 'prio';

  const elegir = (e: 'izq' | 'prio') => {
    setEleccion(e);
    if (e === 'prio' && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.expresionGrande}>2 + 3 × 4</Text>

      <View style={styles.lapices}>
        <View style={styles.grupoLapices}>
          {[0, 1].map((i) => (
            <Ionicons key={i} name="pencil" size={22} color={C_SUM} />
          ))}
        </View>
        <Text style={styles.mas}>+</Text>
        {[0, 1, 2].map((c) => (
          <View key={c} style={styles.caja}>
            {[0, 1, 2, 3].map((i) => (
              <Ionicons key={i} name="pencil" size={15} color={C_MUL} />
            ))}
          </View>
        ))}
      </View>
      <Text style={styles.estado}>2 lápices sueltos y 3 cajas con 4 lápices cada una.</Text>

      <View style={styles.formas}>
        <FormaCalculo
          titulo="De izquierda a derecha"
          pasos={['2 + 3 = 5', '5 × 4 = 20']}
          visto={vistos.includes('izq')}
          onVer={() => setVistos([...vistos, 'izq'])}
          color={C_SUM}
        />
        <FormaCalculo
          titulo="Primero la multiplicación"
          pasos={['3 × 4 = 12', '2 + 12 = 14']}
          visto={vistos.includes('prio')}
          onVer={() => setVistos([...vistos, 'prio'])}
          color={C_MUL}
        />
      </View>

      {vistos.length === 2 && (
        <Animated.View entering={FadeIn.duration(200).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¿Qué cálculo cuenta bien los lápices?</Text>
          <View style={styles.fila}>
            <BotonColor texto="20" color={C_SUM} onPress={() => elegir('izq')} />
            <BotonColor texto="14" color={C_MUL} onPress={() => elegir('prio')} />
          </View>
          {eleccion === 'izq' && <Text style={styles.aviso}>Cuenta los lápices del dibujo: 2 sueltos más 12 en las cajas. No hay 20.</Text>}
          {logrado && (
            <Text style={[styles.estado, { color: '#86efac' }]}>
              Son 14: primero se arman las cajas (3 × 4) y después se suman los sueltos.
            </Text>
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

function FormaCalculo({ titulo, pasos, visto, onVer, color }: { titulo: string; pasos: string[]; visto: boolean; onVer: () => void; color: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Calcular ${titulo.toLowerCase()}`}
      onPress={onVer}
      disabled={visto}
      style={({ pressed }) => [styles.forma, { borderColor: `${color}66`, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <Text style={[styles.formaTitulo, { color }]}>{titulo}</Text>
      {visto ? (
        pasos.map((p, i) => (
          <Animated.Text key={p} entering={FadeInDown.duration(220).delay(i * 260).reduceMotion(RM)} style={styles.formaPaso}>
            {p}
          </Animated.Text>
        ))
      ) : (
        <Text style={styles.formaToca}>Toca para calcular</Text>
      )}
    </Pressable>
  );
}

function BotonColor({ texto, color, onPress }: { texto: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.opcion, { borderColor: `${color}88`, backgroundColor: `${color}16`, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <Text style={[styles.opcionTxt, { color }]}>{texto}</Text>
    </Pressable>
  );
}

// ─── Pasos: tocar la operación que va primero (la expresión se contrae) ──────────────────

type Op = '+' | '−' | '×' | '÷';
type Tok =
  | { id: number; k: 'num'; v: number }
  | { id: number; k: 'op'; o: Op }
  | { id: number; k: 'abre' }
  | { id: number; k: 'cierra' }
  | { id: number; k: 'pot'; b: number; e: number };

const nivel = (o: Op) => (o === '×' || o === '÷' ? 2 : 1);
const operar = (a: number, o: Op, b: number) => (o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b);

/** Región que se resuelve ahora: el paréntesis más interno (o toda la expresión). */
function region(toks: Tok[]): [number, number] {
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].k !== 'abre') continue;
    for (let j = i + 1; j < toks.length; j++) {
      if (toks[j].k === 'abre') break;
      if (toks[j].k === 'cierra') return [i + 1, j - 1];
    }
  }
  return [0, toks.length - 1];
}

/** Índice del único token que se puede resolver ahora (potencia, luego × ÷, luego + −, de izquierda a derecha). */
function siguiente(toks: Tok[]): number {
  const [a, b] = region(toks);
  for (let i = a; i <= b; i++) if (toks[i].k === 'pot') return i;
  for (const n of [2, 1]) {
    for (let i = a; i <= b; i++) {
      const t = toks[i];
      if (t.k === 'op' && nivel(t.o) === n) return i;
    }
  }
  return -1;
}

function motivo(toks: Tok[], idx: number): string {
  const [a, b] = region(toks);
  const t = toks[idx];
  const correcto = toks[siguiente(toks)];
  const hayParentesis = toks.some((x) => x.k === 'abre');
  if (hayParentesis && (idx < a || idx > b)) return 'Primero resuelve lo que está dentro del paréntesis.';
  if (correcto?.k === 'pot') return 'Dentro de este grupo hay una potencia: las potencias y raíces van antes que × ÷ + −.';
  if (t.k === 'op' && correcto?.k === 'op') {
    if (nivel(t.o) < nivel(correcto.o)) return 'La multiplicación y la división van antes que la suma y la resta.';
    return `${t.o} y ${correcto.o} tienen la misma prioridad: se resuelven de izquierda a derecha.`;
  }
  return 'Esa operación todavía no corresponde. Busca la que tiene más prioridad.';
}

function ColapsarExpresion({ inicio, acertado, onError, onCompletado }: PropsEscenaPaso & { inicio: Tok[] }) {
  const resolverTodo = (toks: Tok[]): Tok[] => {
    let actual = toks;
    let guardia = 0;
    while (actual.length > 1 && guardia++ < 20) actual = aplicar(actual, siguiente(actual), 1000 + guardia);
    return actual;
  };
  const [toks, setToks] = useState<Tok[]>(() => (acertado ? resolverTodo(inicio) : inicio));
  const [historial, setHistorial] = useState<string[]>([]);
  const siguienteId = useRef(100);
  const [sacudir, setSacudir] = useState<number | null>(null);
  const logrado = toks.length === 1;
  const sacudida = useSharedValue(0);
  const estiloSacudida = useAnimatedStyle(() => ({ transform: [{ translateX: sacudida.get() }] }));

  const tocar = (idx: number) => {
    if (logrado) return;
    const t = toks[idx];
    if (t.k !== 'op' && t.k !== 'pot') return;
    if (idx !== siguiente(toks)) {
      setSacudir(t.id);
      sacudida.set(
        withSequence(
          withTiming(-6, { duration: 60, reduceMotion: RM }),
          withTiming(6, { duration: 60, reduceMotion: RM }),
          withTiming(0, { duration: 60, reduceMotion: RM })
        )
      );
      onError(motivo(toks, idx));
      return;
    }
    siguienteId.current += 1;
    const texto = t.k === 'pot' ? `${t.b}${t.e === 2 ? '²' : '³'} = ${fmt(t.b ** t.e)}` : (() => {
      const izq = toks[idx - 1];
      const der = toks[idx + 1];
      if (izq.k !== 'num' || der.k !== 'num') return '';
      return `${fmt(izq.v)} ${t.o} ${fmt(der.v)} = ${fmt(operar(izq.v, t.o, der.v))}`;
    })();
    const nuevos = aplicar(toks, idx, siguienteId.current);
    setToks(nuevos);
    setHistorial([...historial, texto]);
    setSacudir(null);
    if (nuevos.length === 1) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.expresion}>
        {toks.map((t, i) => {
          const tocable = t.k === 'op' || t.k === 'pot';
          const color = t.k === 'pot' ? C_POT : t.k === 'op' ? (nivel(t.o) === 2 ? C_MUL : C_SUM) : t.k === 'num' ? '#ffffff' : C_PAR;
          const contenido =
            t.k === 'num' ? fmt(t.v) : t.k === 'op' ? t.o : t.k === 'abre' ? '(' : t.k === 'cierra' ? ')' : `${t.b}${t.e === 2 ? '²' : '³'}`;
          return (
            <Animated.View
              key={t.id}
              layout={LinearTransition.springify(380).dampingRatio(0.85).reduceMotion(RM)}
              entering={ZoomIn.duration(220).reduceMotion(RM)}
              exiting={ZoomOut.duration(160).reduceMotion(RM)}
              style={sacudir === t.id ? estiloSacudida : undefined}>
              {tocable ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Resolver ${contenido}`}
                  onPress={() => tocar(i)}
                  style={({ pressed }) => [styles.tokenTocable, { borderColor: `${color}99`, backgroundColor: `${color}1c`, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
                  <Text style={[styles.tokenTxt, { color }]}>{contenido}</Text>
                </Pressable>
              ) : (
                <View style={[styles.token, logrado && styles.tokenFinal]}>
                  <Text style={[styles.tokenTxt, { color: logrado ? '#86efac' : color }]}>{contenido}</Text>
                </View>
              )}
            </Animated.View>
          );
        })}
      </View>

      {historial.length > 0 && (
        <View style={styles.historial}>
          {historial.map((h, i) => (
            <Animated.Text key={i} entering={FadeInDown.duration(200).reduceMotion(RM)} style={styles.historialTxt}>
              {i + 1}. {h}
            </Animated.Text>
          ))}
        </View>
      )}

      {logrado ? (
        <Resultado texto={`Resultado: ${toks[0].k === 'num' ? fmt(toks[0].v) : ''}`} />
      ) : (
        <Text style={styles.estado}>Toca la operación que se resuelve primero.</Text>
      )}
    </Tarjeta>
  );
}

/** Reemplaza la potencia, o «a op b», por su resultado; quita paréntesis que encierran un solo número. */
function aplicar(toks: Tok[], idx: number, id: number): Tok[] {
  const t = toks[idx];
  let nuevos: Tok[];
  if (t.k === 'pot') {
    nuevos = [...toks.slice(0, idx), { id, k: 'num', v: t.b ** t.e }, ...toks.slice(idx + 1)];
  } else if (t.k === 'op') {
    const izq = toks[idx - 1];
    const der = toks[idx + 1];
    if (izq.k !== 'num' || der.k !== 'num') return toks;
    nuevos = [...toks.slice(0, idx - 1), { id, k: 'num', v: operar(izq.v, t.o, der.v) }, ...toks.slice(idx + 2)];
  } else {
    return toks;
  }
  for (let i = 0; i + 2 < nuevos.length; i++) {
    if (nuevos[i].k === 'abre' && nuevos[i + 1].k === 'num' && nuevos[i + 2].k === 'cierra') {
      nuevos = [...nuevos.slice(0, i), nuevos[i + 1], ...nuevos.slice(i + 3)];
      break;
    }
  }
  return nuevos;
}

let idBase = 0;
const n = (v: number): Tok => ({ id: ++idBase, k: 'num', v });
const o = (op: Op): Tok => ({ id: ++idBase, k: 'op', o: op });
const ab = (): Tok => ({ id: ++idBase, k: 'abre' });
const ci = (): Tok => ({ id: ++idBase, k: 'cierra' });
const pot = (b: number, e: number): Tok => ({ id: ++idBase, k: 'pot', b, e });

/** 18 − 2 × (3² − 5) = 10 */
const EXPRESION_A: Tok[] = [n(18), o('−'), n(2), o('×'), ab(), pot(3, 2), o('−'), n(5), ci()];
/** 30 ÷ 6 × 3 + 1 = 16 */
const EXPRESION_B: Tok[] = [n(30), o('÷'), n(6), o('×'), n(3), o('+'), n(1)];

export function EscenaColapsarA(props: PropsEscenaPaso) {
  return <ColapsarExpresion {...props} inicio={EXPRESION_A} />;
}

export function EscenaColapsarB(props: PropsEscenaPaso) {
  return <ColapsarExpresion {...props} inicio={EXPRESION_B} />;
}

// ─── Paso: ¿qué eleva el cuadrado? (−3² frente a (−3)²) ──────────────────────────────────

const CASOS = [
  { id: 'sin', titulo: '−3²', parentesis: false, base: ['3'], resultado: '−(3 · 3) = −9' },
  { id: 'con', titulo: '(−3)²', parentesis: true, base: ['−', '3'], resultado: '(−3) · (−3) = 9' },
];

/** Marcar la base de cada potencia: sin paréntesis el cuadrado solo alcanza al 3. */
export function EscenaBasePotencia({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [marcas, setMarcas] = useState<Record<string, string[]>>(
    acertado ? { sin: ['3'], con: ['−', '3'] } : { sin: [], con: [] }
  );
  const [logrado, setLogrado] = useState(acertado);

  const alternar = (caso: string, tok: string) => {
    if (logrado) return;
    const actual = marcas[caso];
    setMarcas({ ...marcas, [caso]: actual.includes(tok) ? actual.filter((x) => x !== tok) : [...actual, tok] });
  };

  const comprobar = () => {
    const igual = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
    const sin = CASOS[0];
    const con = CASOS[1];
    if (!igual(marcas.sin, sin.base)) {
      onError(
        marcas.sin.includes('−')
          ? 'En −3² no hay paréntesis: el cuadrado solo alcanza al número que tiene pegado. El signo menos queda afuera.'
          : 'En −3² el cuadrado alcanza al 3. Márcalo.'
      );
      return;
    }
    if (!igual(marcas.con, con.base)) {
      onError('En (−3)² el paréntesis mete el signo en la base: el cuadrado eleva todo lo que está dentro, el − y el 3.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      {CASOS.map((c) => {
        const marcados = marcas[c.id];
        return (
          <View key={c.id} style={styles.caso}>
            <View style={styles.casoFila}>
              {c.parentesis && <Text style={[styles.casoTxt, { color: C_PAR }]}>(</Text>}
              {['−', '3'].map((tok) => {
                const sel = marcados.includes(tok);
                return (
                  <Pressable
                    key={tok}
                    accessibilityRole="button"
                    accessibilityLabel={`Marcar ${tok === '−' ? 'el signo menos' : 'el 3'}`}
                    accessibilityState={{ selected: sel }}
                    onPress={() => alternar(c.id, tok)}
                    style={[styles.baseTok, sel && styles.baseTokSel]}>
                    <Text style={[styles.casoTxt, sel && { color: C_POT }]}>{tok}</Text>
                  </Pressable>
                );
              })}
              {c.parentesis && <Text style={[styles.casoTxt, { color: C_PAR }]}>)</Text>}
              <Text style={[styles.exponente, { color: C_POT }]}>2</Text>
            </View>
            {logrado && (
              <Animated.Text entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.casoResultado}>
                {c.resultado}
              </Animated.Text>
            )}
          </View>
        );
      })}
      {logrado ? (
        <Resultado texto="−3² = −9, pero (−3)² = 9" />
      ) : (
        <>
          <Text style={styles.estado}>En cada potencia, toca lo que eleva el cuadrado (su base).</Text>
          <BotonMarca texto="Comprobar" icono="checkmark-done" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: poner paréntesis para que dé 19 ───────────────────────────────────────────────

const NUMS_P = [2, 3, 4, 1];
const OPS_P: Op[] = ['+', '×', '−'];
const META_P = 19;

function evaluar(nums: number[], ops: Op[]): number {
  const ns = [...nums];
  const os = [...ops];
  for (let i = 0; i < os.length; ) {
    if (nivel(os[i]) === 2) {
      ns.splice(i, 2, operar(ns[i], os[i], ns[i + 1]));
      os.splice(i, 1);
    } else i++;
  }
  let r = ns[0];
  for (let i = 0; i < os.length; i++) r = operar(r, os[i], ns[i + 1]);
  return r;
}

function evaluarCon(desde: number, hasta: number): number {
  const dentro = evaluar(NUMS_P.slice(desde, hasta + 1), OPS_P.slice(desde, hasta));
  const nums = [...NUMS_P.slice(0, desde), dentro, ...NUMS_P.slice(hasta + 1)];
  const ops = [...OPS_P.slice(0, desde), ...OPS_P.slice(hasta)];
  return evaluar(nums, ops);
}

/** 2 + 3 × 4 − 1 da 13; con (2 + 3) × 4 − 1 da 19. */
export function EscenaPonerParentesis({ acertado, onCompletado }: PropsEscenaPaso) {
  const [desde, setDesde] = useState<number | null>(acertado ? 0 : null);
  const [hasta, setHasta] = useState<number | null>(acertado ? 1 : null);
  const [probados, setProbados] = useState<string[]>([]);
  const valor = desde !== null && hasta !== null ? evaluarCon(desde, hasta) : evaluar(NUMS_P, OPS_P);
  const logrado = valor === META_P && desde !== null && hasta !== null;

  const tocar = (i: number) => {
    if (logrado) return;
    if (desde === null || hasta !== null) {
      setDesde(i);
      setHasta(null);
      return;
    }
    if (i === desde) {
      setDesde(null);
      return;
    }
    const a = Math.min(desde, i);
    const b = Math.max(desde, i);
    setDesde(a);
    setHasta(b);
    const v = evaluarCon(a, b);
    if (!probados.includes(`${a}-${b}`)) setProbados([...probados, `${a}-${b}`]);
    if (v === META_P) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.meta}>
        Meta: <Text style={{ color: C_PAR }}>{META_P}</Text>
      </Text>
      <View style={styles.expresion}>
        {NUMS_P.map((num, i) => (
          <View key={i} style={styles.parFila}>
            {desde === i && hasta !== null && (
              <Animated.Text entering={ZoomIn.duration(200).reduceMotion(RM)} style={[styles.parentesis]}>
                (
              </Animated.Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Número ${num}`}
              onPress={() => tocar(i)}
              style={({ pressed }) => [styles.numP, desde === i && hasta === null && styles.numPSel, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
              <Text style={styles.tokenTxt}>{num}</Text>
            </Pressable>
            {hasta === i && (
              <Animated.Text entering={ZoomIn.duration(200).reduceMotion(RM)} style={styles.parentesis}>
                )
              </Animated.Text>
            )}
            {i < OPS_P.length && <Text style={[styles.tokenTxt, styles.opP]}>{OPS_P[i]}</Text>}
          </View>
        ))}
      </View>
      <Animated.Text key={valor} entering={FadeIn.duration(180).reduceMotion(RM)} style={[styles.valorVivo, { color: logrado ? '#86efac' : '#ffffff' }]}>
        = {fmt(valor)}
      </Animated.Text>
      {logrado ? (
        <Resultado texto="(2 + 3) × 4 − 1 = 5 × 4 − 1 = 19" />
      ) : (
        <Text style={styles.estado}>
          {desde !== null && hasta === null
            ? 'Ahora toca el número donde se cierra el paréntesis.'
            : 'Toca el número donde se abre el paréntesis y después donde se cierra.'}
        </Text>
      )}
    </Tarjeta>
  );
}

// ─── Cierre: pirámide de prioridades ─────────────────────────────────────────────────────

const PISOS = [
  { titulo: '1 · Paréntesis', detalle: 'Del más interno hacia afuera', color: C_PAR },
  { titulo: '2 · Potencias y raíces', detalle: 'Ojo: −3² = −9 y (−3)² = 9', color: C_POT },
  { titulo: '3 · × y ÷', detalle: 'De izquierda a derecha', color: C_MUL },
  { titulo: '4 · + y −', detalle: 'De izquierda a derecha', color: C_SUM },
];

/** Gráfico de cierre de L49: la escalera de prioridades entra escalón por escalón. */
export function GraficoOperatoriaPiramide() {
  return (
    <View style={styles.contenedor}>
      {PISOS.map((p, i) => (
        <Animated.View
          key={p.titulo}
          entering={LightSpeedInRight.duration(360).delay(i * 170).reduceMotion(RM)}
          style={[styles.piso, { marginHorizontal: i * 10, borderColor: `${p.color}66`, backgroundColor: `${p.color}14` }]}>
          <Text style={[styles.pisoTitulo, { color: p.color }]}>{p.titulo}</Text>
          <Text style={styles.pisoDetalle}>{p.detalle}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  controles: { gap: 10 },
  fila: { flexDirection: 'row', gap: 10 },
  expresionGrande: { color: '#ffffff', fontSize: 30, fontWeight: '900', textAlign: 'center' },
  // Lápices
  lapices: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 10, borderRadius: 16, backgroundColor: '#0B1020' },
  grupoLapices: { flexDirection: 'row', gap: 2 },
  mas: { color: colors.textMuted, fontSize: 20, fontWeight: '900' },
  caja: {
    width: 46,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 1,
    padding: 4,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: `${C_MUL}88`,
    backgroundColor: 'rgba(167,139,250,0.12)',
  },
  formas: { flexDirection: 'row', gap: 10 },
  forma: { flex: 1, minHeight: 96, gap: 4, padding: 10, borderRadius: 14, borderWidth: 1.5, backgroundColor: '#0B1020' },
  formaTitulo: { fontSize: 13, fontWeight: '900' },
  formaPaso: { color: '#ffffff', fontSize: 16, fontWeight: '900' },
  formaToca: { color: colors.textMuted, fontSize: 12.5, fontWeight: '700' },
  opcion: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1.5 },
  opcionTxt: { fontSize: 18, fontWeight: '900' },
  // Expresión
  expresion: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 72,
    padding: 10,
    borderRadius: 16,
    backgroundColor: '#0B1020',
  },
  token: { minHeight: 44, minWidth: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  tokenFinal: { paddingHorizontal: 14, borderRadius: 12, backgroundColor: 'rgba(74,222,128,0.12)' },
  tokenTocable: { minWidth: 44, minHeight: 44, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1.5, borderBottomWidth: 4 },
  tokenTxt: { color: '#ffffff', fontSize: 24, fontWeight: '900', fontVariant: ['tabular-nums'] },
  historial: { gap: 2, paddingHorizontal: 6 },
  historialTxt: { color: colors.textSecondary, fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  // Base de la potencia
  caso: { alignItems: 'center', gap: 6, padding: 10, borderRadius: 16, backgroundColor: '#0B1020' },
  casoFila: { flexDirection: 'row', alignItems: 'center' },
  casoTxt: { color: '#ffffff', fontSize: 34, fontWeight: '900' },
  baseTok: { minWidth: 48, minHeight: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  baseTokSel: { borderColor: C_POT, backgroundColor: 'rgba(244,114,182,0.14)' },
  exponente: { fontSize: 20, fontWeight: '900', alignSelf: 'flex-start', marginTop: 2 },
  casoResultado: { color: '#86efac', fontSize: 16, fontWeight: '900' },
  // Paréntesis
  meta: { color: colors.textSecondary, fontSize: 16, fontWeight: '900', textAlign: 'center' },
  parFila: { flexDirection: 'row', alignItems: 'center' },
  numP: { minWidth: 44, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1.5, borderColor: '#334155', borderBottomWidth: 4 },
  numPSel: { borderColor: C_PAR, backgroundColor: 'rgba(251,191,36,0.14)' },
  opP: { marginHorizontal: 6, color: colors.textSecondary },
  parentesis: { color: C_PAR, fontSize: 30, fontWeight: '900', marginHorizontal: 1 },
  valorVivo: { fontSize: 30, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  // Cierre
  piso: { gap: 2, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1 },
  pisoTitulo: { fontSize: 15, fontWeight: '900' },
  pisoDetalle: { color: '#cbd5e1', fontSize: 12.5, fontWeight: '600' },
});
