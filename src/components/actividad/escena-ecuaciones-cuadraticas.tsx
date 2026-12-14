import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L12 · Ecuaciones cuadráticas.
 * Intro: una máquina que eleva al cuadrado (3 y −3 dan 9: puede haber dos respuestas). Pasos:
 * igualar a cero y ubicar a, b y c con su signo; voltear tarjetas de pares hasta dar con los dos
 * números que multiplican c y suman b; sacar el factor que se repite (sin perder x = 0); y comparar
 * b² con 4ac para saber cuántas soluciones hay.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const cyan = '#22d3ee';
const C_V = '#a78bfa';
const C_A = '#fbbf24';
const C_OK = '#4ade80';
const formato = (n: number) => (n < 0 ? `−${Math.abs(n)}` : String(n));

type Tono = { claro: string; base: string; canto: string };
const T_V: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };
const T_A: Tono = { claro: '#fcd34d', base: '#b45309', canto: '#78350f' };
const T_S: Tono = { claro: '#475569', base: '#1e293b', canto: '#020617' };
const T_OK: Tono = { claro: '#86efac', base: '#15803d', canto: '#14532d' };

/** Ficha con volumen: degradado, canto inferior oscuro y borde de luz. */
function Pieza({ children, tono, marcada = false, ancho, apagada = false }: {
  children: ReactNode; tono: Tono; marcada?: boolean; ancho?: number; apagada?: boolean;
}) {
  return (
    <LinearGradient
      colors={[tono.claro, tono.base]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[
        styles.pieza,
        { borderBottomColor: tono.canto, opacity: apagada ? 0.4 : 1 },
        ancho ? { width: ancho } : null,
        marcada && styles.piezaMarcada,
      ]}>
      {children}
    </LinearGradient>
  );
}

// ─── Intro: la máquina del cuadrado ─────────────────────────────────────────────────────

const TARJETAS = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
const META_MAQUINA = 9;

export function EscenaMaquinaCuadrado({ onMeta }: { onMeta: () => void }) {
  const [probadas, setProbadas] = useState<number[]>([]);
  const [actual, setActual] = useState<number | null>(null);
  const logrado = probadas.includes(3) && probadas.includes(-3);

  useEffect(() => {
    if (logrado) onMeta();
  }, [logrado, onMeta]);

  const meter = (n: number) => {
    setActual(n);
    setProbadas((p) => (p.includes(n) ? p : [...p, n]));
  };
  const acierto = actual !== null && actual * actual === META_MAQUINA;
  const halladas = probadas.filter((n) => n * n === META_MAQUINA).length;

  const estado = logrado
    ? '3 y −3: los dos dan 9. Por eso x² = 9 tiene dos soluciones.'
    : halladas === 1
      ? '¡Encontraste uno! ¿Hay otro número que al cuadrado también dé 9?'
      : 'Mete tarjetas a la máquina. ¿Qué número al cuadrado da 9?';

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.enunciado}>La máquina multiplica el número por sí mismo. Busca la que encienda la luz: x² = 9.</Text>
      <LinearGradient colors={['#1e293b', '#0f172a']} style={[styles.maquina, acierto && styles.maquinaOk]}>
        <View style={styles.maquinaFila}>
          <View style={[styles.luz, acierto && styles.luzOk]} />
          <Text style={styles.maquinaRotulo}>MÁQUINA x²</Text>
        </View>
        {actual === null ? (
          <Text style={styles.maquinaVacia}>Esperando una tarjeta…</Text>
        ) : (
          <Animated.Text key={`${actual}-${probadas.length}`} entering={ZoomIn.duration(200).reduceMotion(RM)}
            style={[styles.maquinaCuenta, acierto && { color: C_OK }]}>
            ({formato(actual)})² = {actual < 0 ? `(${formato(actual)})` : actual} · {actual < 0 ? `(${formato(actual)})` : actual} = {actual * actual}
          </Animated.Text>
        )}
      </LinearGradient>
      <View style={styles.tarjetas}>
        {TARJETAS.map((n) => {
          const probada = probadas.includes(n);
          const sirve = n * n === META_MAQUINA;
          return (
            <Pressable key={n} onPress={() => meter(n)} accessibilityRole="button" accessibilityLabel={`Meter el ${formato(n)} a la máquina`}
              style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}>
              <Pieza tono={probada ? (sirve ? T_OK : T_S) : T_V} ancho={46}>
                <Text style={styles.piezaTxt}>{formato(n)}</Text>
                {probada && <Text style={styles.tarjetaResultado}>→ {n * n}</Text>}
              </Pieza>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.estado, logrado && { color: '#86efac' }]}>{estado}</Text>
      {logrado && <Resultado texto="x² = 9 → x = 3 o x = −3" />}
    </Tarjeta>
  );
}

// ─── Paso 1: igualar a cero y ubicar a, b y c ───────────────────────────────────────────

type Caja = 'a' | 'b' | 'c';
const VALORES_ABC = [2, -2, 3, -3, 5, -5];
const CORRECTO_ABC: Record<Caja, number> = { a: 2, b: -3, c: -5 };
const PISTA_ABC: Record<Caja, (v: number) => string> = {
  a: (v) => (v === -3 || v === 3
    ? 'a es el número que acompaña a x², aunque no esté primero en la ecuación.'
    : v === -2 ? 'Mira el signo que tiene adelante el término con x²: si no hay un menos, es positivo.' : 'a es el número que multiplica a x².'),
  b: (v) => (v === 3
    ? 'El signo va con el número. Mira qué signo tiene adelante el término con x.'
    : 'b es el número que multiplica a x (sin cuadrado).'),
  c: (v) => (v === 5
    ? 'El signo va con el número. Mira qué signo tiene adelante el número suelto.'
    : 'c es el número suelto, el que no tiene x.'),
};
const OPS_CERO = [
  { texto: '+ 18 a ambos lados', pista: 'Sumar 18 deja 36 a la derecha: no queda cero. Usa la operación contraria.' },
  { texto: '− 18 a ambos lados', correcta: true },
  { texto: '÷ x a ambos lados', pista: 'Dividir por x puede hacer perder una solución. Para dejar cero, quita el 18 de la derecha.' },
];

export function EscenaCuadraticaABC({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [cero, setCero] = useState(acertado);
  const [cajas, setCajas] = useState<Partial<Record<Caja, number>>>(acertado ? CORRECTO_ABC : {});
  const terminado = useRef(acertado);
  const siguiente: Caja | undefined = (['a', 'b', 'c'] as Caja[]).find((k) => cajas[k] === undefined);

  const igualar = (i: number) => {
    const o = OPS_CERO[i];
    if (!o.correcta) {
      onError(o.pista ?? '');
      return;
    }
    setCero(true);
  };
  const poner = (v: number) => {
    if (terminado.current) return;
    const k = (['a', 'b', 'c'] as Caja[]).find((x) => cajas[x] === undefined);
    if (!k) return;
    if (v !== CORRECTO_ABC[k]) {
      onError(PISTA_ABC[k](v));
      return;
    }
    const nuevas = { ...cajas, [k]: v };
    setCajas(nuevas);
    if (k === 'c') {
      terminado.current = true;
      onCompletado();
    }
  };

  return (
    <Tarjeta logrado={acertado || (cero && !siguiente)}>
      <Text style={styles.rotulo}>1 · Deja cero a un lado</Text>
      <View style={styles.tablero}>
        <Text style={[styles.dato, cero && styles.datoViejo]}>x² + 3x = 18</Text>
        {cero && <Animated.Text entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.dato}>x² + 3x − 18 = 0</Animated.Text>}
      </View>
      {!cero ? (
        <View style={styles.opciones}>
          {OPS_CERO.map((o, i) => (
            <Pressable key={o.texto} onPress={() => igualar(i)} accessibilityRole="button"
              style={({ pressed }) => [styles.opcion, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
              <Text style={styles.opcionTxt}>{o.texto}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.rotulo}>2 · Ubica a, b y c (con su signo)</Text>
          <View style={styles.tablero}>
            <Text style={styles.dato}>−3x + 2x² − 5 = 0</Text>
          </View>
          <View style={styles.cajas}>
            {(['a', 'b', 'c'] as Caja[]).map((k) => (
              <View key={k} style={[styles.caja, siguiente === k && styles.cajaActiva, cajas[k] !== undefined && styles.cajaLlena]}>
                <Text style={styles.cajaLetra}>{k}</Text>
                <Text style={styles.cajaValor}>{cajas[k] === undefined ? '?' : formato(cajas[k])}</Text>
              </View>
            ))}
          </View>
          {siguiente ? (
            <>
              <Text style={styles.nota}>
                ¿Cuánto vale {siguiente}? {siguiente === 'a' ? '(el número de x²)' : siguiente === 'b' ? '(el número de x)' : '(el número suelto)'}
              </Text>
              <View style={styles.tarjetas}>
                {VALORES_ABC.map((v) => (
                  <Pressable key={v} onPress={() => poner(v)} accessibilityRole="button" accessibilityLabel={`Poner ${formato(v)}`}
                    style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}>
                    <Pieza tono={T_A} ancho={52}><Text style={styles.piezaTxt}>{formato(v)}</Text></Pieza>
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            <Resultado texto="a = 2, b = −3, c = −5. El orden de los términos no importa; el signo sí." />
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: voltear tarjetas hasta dar con la pareja ───────────────────────────────────

const PAREJAS: [number, number][] = [[1, 6], [-1, -6], [2, 3], [-2, -3]];

export function EscenaCuadraticaPareja({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [volteadas, setVolteadas] = useState<number[]>(acertado ? [0, 1, 2, 3] : []);
  const [pareja, setPareja] = useState(acertado);
  const [raiz1, setRaiz1] = useState<number | null>(acertado ? 1 : null);
  const [raiz2, setRaiz2] = useState<number | null>(acertado ? 1 : null);
  const terminado = useRef(acertado);

  const voltear = (i: number) => {
    if (pareja) return;
    setVolteadas((v) => (v.includes(i) ? v : [...v, i]));
  };
  const usar = (i: number) => {
    if (pareja) return;
    const [p, q] = PAREJAS[i];
    if (p + q !== -5) {
      onError(`${formato(p)} y ${formato(q)} multiplican 6, pero suman ${formato(p + q)}. Busca la pareja que sume −5.`);
      return;
    }
    setPareja(true);
  };
  const elegirRaiz = (cual: 1 | 2, i: number) => {
    if (terminado.current) return;
    const valor = cual === 1 ? [-2, 2][i] : [-3, 3][i];
    if (valor < 0) {
      onError(`Reemplaza: ${formato(valor)} ${cual === 1 ? '− 2' : '− 3'} no da cero. Busca el número que, puesto en lugar de x, deja el paréntesis en cero.`);
      return;
    }
    const r1 = cual === 1 ? i : raiz1;
    const r2 = cual === 2 ? i : raiz2;
    if (cual === 1) setRaiz1(i);
    else setRaiz2(i);
    if (r1 === 1 && r2 === 1) {
      terminado.current = true;
      onCompletado();
    }
  };

  return (
    <Tarjeta logrado={raiz1 === 1 && raiz2 === 1}>
      <View style={styles.tablero}>
        <Text style={styles.dato}>x² − 5x + 6 = 0</Text>
        <Text style={styles.nota}>Busca dos números que multiplicados den 6 y sumados den −5.</Text>
      </View>
      {!pareja ? (
        <>
          <Text style={styles.nota}>Toca una tarjeta para darla vuelta. Cuando encuentres la pareja, úsala.</Text>
          <View style={styles.parejas}>
            {PAREJAS.map(([p, q], i) => {
              const vista = volteadas.includes(i);
              return (
                <View key={i} style={styles.parejaCol}>
                  <Pressable onPress={() => voltear(i)} accessibilityRole="button"
                    accessibilityLabel={vista ? `${formato(p)} y ${formato(q)}, suman ${formato(p + q)}` : 'Dar vuelta la tarjeta'}>
                    {vista ? (
                      <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.cartaFrente}>
                        <Text style={styles.cartaNumeros}>{formato(p)} y {formato(q)}</Text>
                        <Text style={styles.cartaLinea}>× → {p * q}</Text>
                        <Text style={[styles.cartaLinea, { color: '#b45309' }]}>+ → {formato(p + q)}</Text>
                      </Animated.View>
                    ) : (
                      <LinearGradient colors={['#7c3aed', '#4338ca']} style={styles.cartaDorso}>
                        <Text style={styles.cartaDorsoTxt}>? × ? = 6</Text>
                        <Ionicons name="sync-outline" size={18} color="#ddd6fe" />
                      </LinearGradient>
                    )}
                  </Pressable>
                  {vista && (
                    <Pressable onPress={() => usar(i)} accessibilityRole="button" accessibilityLabel={`Usar ${formato(p)} y ${formato(q)}`}
                      style={({ pressed }) => [styles.usar, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                      <Text style={styles.usarTxt}>Usar</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        </>
      ) : (
        <Animated.View entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.bloque}>
          <View style={styles.tablero}>
            <Text style={styles.dato}>(x − 2)(x − 3) = 0</Text>
            <Text style={styles.nota}>Si un producto da cero, uno de los paréntesis vale cero.</Text>
          </View>
          <Text style={styles.rotulo}>¿Qué x hace cero a x − 2?</Text>
          <Segmentado opciones={['x = −2', 'x = 2']} elegida={raiz1} onElegir={(i) => elegirRaiz(1, i)} color={C_OK} />
          <Text style={styles.rotulo}>¿Y a x − 3?</Text>
          <Segmentado opciones={['x = −3', 'x = 3']} elegida={raiz2} onElegir={(i) => elegirRaiz(2, i)} color={C_OK} />
          {raiz1 === 1 && raiz2 === 1 && <Resultado texto="x = 2 o x = 3. Comprueba: 4 − 10 + 6 = 0 y 9 − 15 + 6 = 0." />}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: sacar el factor que se repite ──────────────────────────────────────────────

const TERMINO_1 = ['3', 'x', 'x'];
const TERMINO_2 = ['3', '4', 'x'];
const OPC_FC = [
  { texto: 'x = 4', pista: 'Te falta una. Si 3x = 0, también hay solución: x = 0. Por eso no se divide por x.' },
  { texto: 'x = 0 o x = 4', correcta: true },
  { texto: 'x = 3 o x = 4', pista: '3x = 0 se cumple con x = 0, no con x = 3: el 3 está multiplicando.' },
];

export function EscenaCuadraticaFactorComun({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [sel, setSel] = useState<{ t: 1 | 2; i: number } | null>(null);
  const [pares, setPares] = useState<[number, number][]>(acertado ? [[0, 0], [1, 2]] : []);
  const [listo, setListo] = useState(acertado);
  const terminado = useRef(acertado);
  const sacado = pares.length === 2;

  const usado = (t: 1 | 2, i: number) => pares.some(([a, b]) => (t === 1 ? a === i : b === i));
  const tocar = (t: 1 | 2, i: number) => {
    if (sacado || usado(t, i)) return;
    if (!sel || sel.t === t) {
      setSel({ t, i });
      return;
    }
    const i1 = t === 1 ? i : sel.i;
    const i2 = t === 2 ? i : sel.i;
    setSel(null);
    if (TERMINO_1[i1] !== TERMINO_2[i2]) {
      onError(`${TERMINO_1[i1]} y ${TERMINO_2[i2]} no son el mismo factor. Busca un factor que aparezca en los dos términos.`);
      return;
    }
    setPares((p) => [...p, [i1, i2]]);
  };
  const elegir = (i: number) => {
    if (terminado.current) return;
    const o = OPC_FC[i];
    if (!o.correcta) {
      onError(o.pista ?? '');
      return;
    }
    terminado.current = true;
    setListo(true);
    onCompletado();
  };

  const fichas = (t: 1 | 2, lista: string[]) => (
    <View style={styles.termino}>
      {t === 2 && <Text style={styles.op}>−</Text>}
      {lista.map((f, i) => {
        const comun = usado(t, i);
        const marcada = sel?.t === t && sel.i === i;
        return (
          <View key={i} style={styles.factorFila}>
            {i > 0 && <Text style={styles.punto}>·</Text>}
            <Pressable onPress={() => tocar(t, i)} accessibilityRole="button" accessibilityLabel={`Factor ${f} del ${t === 1 ? 'primer' : 'segundo'} término`}>
              <Pieza tono={comun ? T_OK : f === 'x' ? T_V : T_A} marcada={marcada} ancho={40}>
                <Text style={styles.piezaTxtChica}>{f}</Text>
              </Pieza>
            </Pressable>
          </View>
        );
      })}
    </View>
  );

  return (
    <Tarjeta logrado={listo}>
      <View style={styles.tablero}>
        <Text style={styles.dato}>3x² − 12x = 0</Text>
        <Text style={styles.nota}>Cada término, separado en sus factores:</Text>
        {fichas(1, TERMINO_1)}
        {fichas(2, TERMINO_2)}
      </View>
      {!sacado ? (
        <Text style={styles.nota}>Toca un factor del primer término y el mismo factor en el segundo. Encuentra los dos que se repiten.</Text>
      ) : (
        <Animated.View entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.bloque}>
          <View style={styles.tablero}>
            <Text style={styles.dato}>3x(x − 4) = 0</Text>
            <Text style={styles.nota}>3x se repetía en los dos: queda afuera multiplicando.</Text>
          </View>
          {listo ? (
            <Resultado texto="3x = 0 → x = 0, y x − 4 = 0 → x = 4." />
          ) : (
            <>
              <Text style={styles.nota}>¿Cuáles son las soluciones?</Text>
              <View style={styles.opciones}>
                {OPC_FC.map((o, i) => (
                  <Pressable key={o.texto} onPress={() => elegir(i)} accessibilityRole="button"
                    style={({ pressed }) => [styles.opcion, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
                    <Text style={styles.opcionTxt}>{o.texto}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: ¿cuántas soluciones? b² contra 4ac ─────────────────────────────────────────

const ECUACIONES_DELTA: { texto: string; b2: number; ac4: number; altura: number }[] = [
  { texto: 'x² − 6x + 5 = 0', b2: 36, ac4: 20, altura: -1 },
  { texto: 'x² + 2x + 5 = 0', b2: 4, ac4: 20, altura: 1 },
  { texto: 'x² + 4x + 4 = 0', b2: 16, ac4: 16, altura: 0 },
];
const CUANTAS = ['2 soluciones', '1 solución', 'Ninguna'];

function ParabolaRaices({ altura, marcar }: { altura: number; marcar: boolean }) {
  const px = (x: number) => 120 + (x - 2) * 29;
  const py = (y: number) => 87 - y * 8;
  const puntos = Array.from({ length: 49 }, (_, i) => {
    const desplazamiento = (i - 24) / 8;
    return `${i === 0 ? 'M' : 'L'} ${px(2 + desplazamiento)} ${py(desplazamiento ** 2 + altura)}`;
  }).join(' ');
  const raices = altura < 0 ? [2 - Math.sqrt(-altura), 2 + Math.sqrt(-altura)] : altura === 0 ? [2] : [];

  return (
    <Svg width="100%" height={130} viewBox="0 -14 240 144" accessible
      accessibilityLabel={`Parábola con ${raices.length} ${raices.length === 1 ? 'contacto' : 'contactos'} con el eje x.`}>
      <Line x1={20} y1={py(0)} x2={218} y2={py(0)} stroke={colors.textMuted} strokeWidth={1.5} />
      <SvgText x={222} y={py(0) + 5} fill={colors.textSecondary}>x</SvgText>
      <Path d={puntos} fill="none" stroke={cyan} strokeWidth={3} />
      {marcar && raices.map((x) => <Circle key={x} cx={px(x)} cy={py(0)} r={5} fill={colors.warning} />)}
    </Svg>
  );
}

function Barra({ etiqueta, valor, max, color }: { etiqueta: string; valor: number; max: number; color: string }) {
  return (
    <View style={styles.barraFila}>
      <Text style={styles.barraEtiqueta}>{etiqueta}</Text>
      <View style={styles.barraFondo}>
        <View style={[styles.barraRelleno, { width: `${(valor / max) * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function EscenaCuadraticaDelta({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ronda, setRonda] = useState(acertado ? ECUACIONES_DELTA.length - 1 : 0);
  const [bien, setBien] = useState(acertado);
  const [elegida, setElegida] = useState<number | null>(acertado ? 1 : null);
  const terminado = useRef(acertado);

  const e = ECUACIONES_DELTA[ronda];
  const ultima = ronda === ECUACIONES_DELTA.length - 1;
  const delta = e.b2 - e.ac4;
  const correcta = delta > 0 ? 0 : delta === 0 ? 1 : 2;

  const elegir = (i: number) => {
    if (bien) return;
    const ee = ECUACIONES_DELTA[ronda];
    const d = ee.b2 - ee.ac4;
    const ok = d > 0 ? 0 : d === 0 ? 1 : 2;
    if (i !== ok) {
      setElegida(null);
      onError(d > 0
        ? `b² (${ee.b2}) es más grande que 4ac (${ee.ac4}): la resta b² − 4ac es positiva.`
        : d === 0
          ? `b² y 4ac valen lo mismo (${ee.b2}): la resta da exactamente 0.`
          : `b² (${ee.b2}) es más chico que 4ac (${ee.ac4}): la resta da negativa, y no hay raíz cuadrada real de un negativo.`);
      return;
    }
    setElegida(i);
    setBien(true);
    if (ronda === ECUACIONES_DELTA.length - 1 && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setRonda((n) => n + 1);
    setBien(false);
    setElegida(null);
  };

  return (
    <Tarjeta logrado={bien && ultima}>
      <Text style={styles.progreso}>Ecuación {ronda + 1} de {ECUACIONES_DELTA.length}</Text>
      <View style={styles.tablero}>
        <Text style={styles.dato}>{e.texto}</Text>
        <Barra etiqueta={`b² = ${e.b2}`} valor={e.b2} max={36} color={C_V} />
        <Barra etiqueta={`4ac = ${e.ac4}`} valor={e.ac4} max={36} color={C_A} />
        <Text style={styles.nota}>Δ = b² − 4ac: compara las barras.</Text>
      </View>
      <Segmentado opciones={CUANTAS} elegida={elegida} onElegir={elegir} color={C_OK} />
      {bien && (
        <Animated.View entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.bloque}>
          <View style={styles.tablero}>
            <ParabolaRaices altura={e.altura} marcar />
          </View>
          <Resultado texto={`Δ = ${e.b2} − ${e.ac4} = ${formato(delta)}: ${CUANTAS[correcta].toLowerCase()}${correcta === 2 ? ' real' : ''}.`} />
        </Animated.View>
      )}
      {bien && !ultima && <BotonMarca texto="Siguiente ecuación" icono="arrow-forward" onPress={siguiente} />}
    </Tarjeta>
  );
}

// ─── Gráfico final ──────────────────────────────────────────────────────────────────────

export function GraficoRaicesCuadraticas() {
  return (
    <Tarjeta logrado>
      <View style={styles.tresParabolas}>
        {[
          { altura: -1, titulo: 'Δ > 0\n2 soluciones' },
          { altura: 0, titulo: 'Δ = 0\n1 solución' },
          { altura: 1, titulo: 'Δ < 0\nninguna real' },
        ].map((p) => (
          <View key={p.altura} style={styles.mini}>
            <ParabolaRaices altura={p.altura} marcar />
            <Text style={styles.miniTitulo}>{p.titulo}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.nota}>Las soluciones son los puntos donde la parábola toca el eje x.</Text>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  enunciado: { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  estado: { color: colors.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  rotulo: { color: colors.textMuted, fontSize: 12.5, fontWeight: '800' },
  tablero: { backgroundColor: colors.background, borderRadius: 14, padding: 12, gap: 8 },
  bloque: { gap: 10 },
  dato: { color: colors.text, fontSize: 21, fontWeight: '900', textAlign: 'center' },
  datoViejo: { color: colors.textMuted, fontSize: 16 },
  nota: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  pieza: {
    minWidth: 44, minHeight: 46, paddingHorizontal: 8, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2.5 },
  piezaTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
  piezaTxtChica: { color: '#fff', fontSize: 16, fontWeight: '900' },
  // Máquina
  maquina: { borderRadius: 16, padding: 12, gap: 6, borderWidth: 2, borderColor: '#334155', borderBottomWidth: 5, borderBottomColor: '#020617' },
  maquinaOk: { borderColor: C_OK },
  maquinaFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  luz: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#334155', borderWidth: 2, borderColor: '#0f172a' },
  luzOk: { backgroundColor: C_OK },
  maquinaRotulo: { color: colors.textMuted, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  maquinaVacia: { color: colors.textMuted, fontSize: 15, textAlign: 'center', paddingVertical: 6 },
  maquinaCuenta: { color: colors.text, fontSize: 20, fontWeight: '900', textAlign: 'center', paddingVertical: 4 },
  tarjetas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  tarjetaResultado: { color: '#fff', fontSize: 10, fontWeight: '800', opacity: 0.85 },
  // a, b, c
  opciones: { gap: 8 },
  opcion: {
    minHeight: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  opcionTxt: { color: colors.text, fontSize: 16, fontWeight: '800' },
  cajas: { flexDirection: 'row', gap: 8 },
  caja: {
    flex: 1, minHeight: 60, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: '#475569',
    alignItems: 'center', justifyContent: 'center', gap: 2,
  },
  cajaActiva: { borderColor: C_V, backgroundColor: 'rgba(139,92,246,0.12)' },
  cajaLlena: { borderStyle: 'solid', borderColor: C_OK, backgroundColor: 'rgba(74,222,128,0.1)' },
  cajaLetra: { color: colors.textMuted, fontSize: 13, fontWeight: '900' },
  cajaValor: { color: colors.text, fontSize: 22, fontWeight: '900' },
  // Pareja
  parejas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  parejaCol: { width: '47%', gap: 6 },
  cartaDorso: {
    height: 84, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 4,
    borderBottomWidth: 4, borderBottomColor: '#1e1b4b',
  },
  cartaDorsoTxt: { color: '#fff', fontSize: 16, fontWeight: '900' },
  cartaFrente: {
    height: 84, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 1,
    backgroundColor: '#f1f5f9', borderBottomWidth: 4, borderBottomColor: '#94a3b8',
  },
  cartaNumeros: { color: '#0f172a', fontSize: 17, fontWeight: '900' },
  cartaLinea: { color: '#334155', fontSize: 14, fontWeight: '800' },
  usar: {
    minHeight: 44, borderRadius: 12, borderWidth: 1.5, borderColor: C_V, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(139,92,246,0.15)',
  },
  usarTxt: { color: '#ddd6fe', fontSize: 14.5, fontWeight: '900' },
  // Factor común
  termino: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 2 },
  factorFila: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  punto: { color: colors.textSecondary, fontSize: 20, fontWeight: '900', marginHorizontal: 2 },
  op: { color: colors.text, fontSize: 22, fontWeight: '900', marginRight: 6 },
  // Δ
  barraFila: { gap: 4 },
  barraEtiqueta: { color: colors.textSecondary, fontSize: 13.5, fontWeight: '800' },
  barraFondo: { height: 16, borderRadius: 8, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraRelleno: { height: '100%', borderRadius: 8 },
  // Gráfico
  tresParabolas: { flexDirection: 'row', gap: 4 },
  mini: { flex: 1, minWidth: 0, alignItems: 'center' },
  miniTitulo: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800', textAlign: 'center' },
});
