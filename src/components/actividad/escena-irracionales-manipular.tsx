import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOutUp,
  ReduceMotion,
  RollInLeft,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L4 (Números Irracionales). Mecánicas propias: una lupa que se acerca a la recta
 * buscando √2, interruptores racional/irracional, un árbol de factores cuyas parejas escapan de
 * la raíz, dos caminos en un triángulo (√a + √b ≠ √(a + b)) y coeficientes que entran a la raíz.
 */

const colors = Colors.dark;
const C_R = '#22d3ee';
const C_I = '#f472b6';
const C_AMB = '#fbbf24';
const C_V = '#a78bfa';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

const coma = (n: number, dec: number) => n.toFixed(dec).replace('.', ',');

// ─── Intro: lupa sobre la recta buscando √2 ──────────────────────────────────────────────

const NIVELES_LUPA = 3;
const RAIZ2 = Math.SQRT2;

/** Fase Descubrir: cada acercamiento ubica √2 en un tramo 10 veces más chico, y nunca cae en una marca. */
export function EscenaIrracionalesLupa({ onMeta }: { onMeta: () => void }) {
  const [nivel, setNivel] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ancho, setAncho] = useState(0);
  const metaAvisada = useRef(false);
  const completo = nivel >= NIVELES_LUPA;
  const paso = 1 / 10 ** (nivel + 1);
  const inicio = Math.floor(RAIZ2 * 10 ** nivel) / 10 ** nivel;
  const dec = nivel + 1;
  const sx = useSharedValue(1);
  const tx = useSharedValue(0);
  const sacudida = useSharedValue(0);

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const tocar = (i: number) => {
    if (completo) return;
    const a = inicio + i * paso;
    const b = a + paso;
    if (a <= RAIZ2 && RAIZ2 < b) {
      setAviso(`${coma(a, dec)}² = ${coma(a * a, dec * 2)} y ${coma(b, dec)}² = ${coma(b * b, dec * 2)}: el 2 queda entre ellos.`);
      // El tramo elegido se agranda hasta ocupar toda la recta.
      sx.set(0.1);
      tx.set((i / 10) * ancho);
      sx.set(withTiming(1, { duration: 420, easing: EASE_IN_OUT, reduceMotion: RM }));
      tx.set(withTiming(0, { duration: 420, easing: EASE_IN_OUT, reduceMotion: RM }));
      setNivel(nivel + 1);
      return;
    }
    const bajo = b * b <= 2;
    setAviso(
      `${coma(a, dec)}² = ${coma(a * a, dec * 2)} y ${coma(b, dec)}² = ${coma(b * b, dec * 2)}: ${bajo ? 'los dos quedan bajo 2, busca más a la derecha' : 'los dos pasan de 2, busca más a la izquierda'}.`
    );
    sacudida.set(
      withSequence(
        withTiming(-6, { duration: 60, reduceMotion: RM }),
        withTiming(6, { duration: 60, reduceMotion: RM }),
        withTiming(0, { duration: 60, reduceMotion: RM })
      )
    );
  };

  const estiloRecta = useAnimatedStyle(() => ({
    transformOrigin: 'left',
    transform: [{ translateX: tx.get() + sacudida.get() }, { scaleX: sx.get() }],
  }));

  return (
    <Tarjeta logrado={completo}>
      <Text style={styles.decimal}>
        √2 = <Text style={{ color: C_I }}>{completo ? '1,4142135623…' : `${coma(Math.floor(RAIZ2 * 10 ** nivel) / 10 ** nivel, nivel)}…`}</Text>
      </Text>
      {!completo && (
        <View style={styles.lupaMarco} onLayout={(e) => setAncho(e.nativeEvent.layout.width - 24)}>
          <Animated.View style={[styles.lupaRecta, estiloRecta]}>
            <View style={styles.lupaLinea} />
            <View style={styles.tramos}>
              {Array.from({ length: 10 }, (_, i) => (
                <Pressable
                  key={`${nivel}-${i}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Entre ${coma(inicio + i * paso, dec)} y ${coma(inicio + (i + 1) * paso, dec)}`}
                  onPress={() => tocar(i)}
                  style={({ pressed }) => [styles.tramo, pressed && styles.tramoPresionado]}
                />
              ))}
            </View>
            {[0, 5, 10].map((i) => (
              <Text key={i} style={[styles.lupaMarca, { left: `${i * 10}%` }]}>
                {coma(inicio + i * paso, i === 0 || i === 10 ? nivel : dec)}
              </Text>
            ))}
          </Animated.View>
        </View>
      )}
      {aviso && <Text style={styles.aviso}>{aviso}</Text>}
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'Tres acercamientos y √2 nunca cayó justo en una marca: sus decimales no terminan ni se repiten.'
          : `Toca el tramo donde está √2 (acercamiento ${nivel + 1} de ${NIVELES_LUPA}).`}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso: interruptores racional / irracional ───────────────────────────────────────────

type Tipo = 'R' | 'I';
type Numero = { id: string; texto: string; tipo: Tipo; pista: string };

const NUMEROS: Numero[] = [
  { id: 'n1', texto: '√49', tipo: 'R', pista: 'Calcula la raíz: √49 = 7, un entero. Si la raíz es exacta, el número es racional.' },
  { id: 'n2', texto: '√50', tipo: 'I', pista: '50 no es cuadrado perfecto (7² = 49 y 8² = 64): √50 no es exacta y sus decimales no terminan.' },
  { id: 'n3', texto: '0,666…', tipo: 'R', pista: 'El 6 se repite siempre igual: 0,666… = 2/3. Un decimal con patrón es racional.' },
  { id: 'n4', texto: 'π', tipo: 'I', pista: 'π = 3,14159… no termina ni se repite. El 3,14 es solo una aproximación.' },
  { id: 'n5', texto: '√2 + 1', tipo: 'I', pista: 'Un irracional más un racional sigue siendo irracional: √2 + 1 = 2,41421… sin patrón.' },
  { id: 'n6', texto: '0,25', tipo: 'R', pista: 'Sus decimales terminan: 0,25 = 1/4. Es racional.' },
];

function Interruptor({ valor, onCambiar, error }: { valor: Tipo | null; onCambiar: (t: Tipo) => void; error: boolean }) {
  const pos = valor === 'R' ? 0 : valor === 'I' ? 1 : 0.5;
  const color = valor === 'R' ? C_R : valor === 'I' ? C_I : '#64748b';
  return (
    <View style={[styles.interruptor, error && styles.interruptorError]}>
      <Animated.View
        style={[
          styles.perilla,
          {
            left: `${pos * 50}%`,
            backgroundColor: valor ? `${color}33` : 'transparent',
            borderColor: valor ? color : 'transparent',
            transitionProperty: ['left', 'backgroundColor', 'borderColor'],
            transitionDuration: 200,
            transitionTimingFunction: 'ease-out',
          },
        ]}
      />
      <Pressable accessibilityRole="button" accessibilityLabel="Racional" accessibilityState={{ selected: valor === 'R' }} onPress={() => onCambiar('R')} style={styles.mitad}>
        <Text style={[styles.mitadTxt, valor === 'R' && { color: C_R }]}>Racional</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Irracional" accessibilityState={{ selected: valor === 'I' }} onPress={() => onCambiar('I')} style={styles.mitad}>
        <Text style={[styles.mitadTxt, valor === 'I' && { color: C_I }]}>Irracional</Text>
      </Pressable>
    </View>
  );
}

/** Seis interruptores: se revisan todos juntos al comprobar. */
export function EscenaInterruptores({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [valores, setValores] = useState<Record<string, Tipo | null>>(() =>
    Object.fromEntries(NUMEROS.map((n) => [n.id, acertado ? n.tipo : null]))
  );
  const [errores, setErrores] = useState<string[]>([]);
  const [logrado, setLogrado] = useState(acertado);
  const completos = NUMEROS.every((n) => valores[n.id] !== null);

  const cambiar = (id: string, t: Tipo) => {
    if (logrado) return;
    setValores({ ...valores, [id]: t });
    setErrores(errores.filter((e) => e !== id));
  };

  const comprobar = () => {
    const malos = NUMEROS.filter((n) => valores[n.id] !== n.tipo);
    if (malos.length === 0) {
      setLogrado(true);
      onCompletado();
      return;
    }
    setErrores(malos.map((m) => m.id));
    onError(`${malos.length === 1 ? 'Hay 1 interruptor mal puesto' : `Hay ${malos.length} interruptores mal puestos`}. ${malos[0].texto}: ${malos[0].pista}`);
  };

  return (
    <Tarjeta logrado={logrado}>
      {NUMEROS.map((n) => (
        <View key={n.id} style={styles.filaNumero}>
          <Text style={styles.numeroTxt}>{n.texto}</Text>
          <Interruptor valor={valores[n.id]} error={errores.includes(n.id)} onCambiar={(t) => cambiar(n.id, t)} />
        </View>
      ))}
      {logrado ? (
        <Resultado texto="Racional si termina, se repite o es raíz exacta" />
      ) : (
        <BotonMarca texto="Comprobar" icono="checkmark-done" deshabilitado={!completos} onPress={comprobar} />
      )}
    </Tarjeta>
  );
}

// ─── Paso: √72 — descomponer y sacar las parejas de la raíz ──────────────────────────────

const RADICANDO = 72;

const menorPrimo = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
};
const esPrimo = (n: number) => n > 1 && menorPrimo(n) === n;

type Factor = { id: number; v: number };

/** √72: el árbol se descompone en primos y cada pareja sale de la raíz como un solo factor. */
export function EscenaParejasRaiz({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [dentro, setDentro] = useState<Factor[]>(acertado ? [{ id: 1, v: 2 }] : [{ id: 1, v: RADICANDO }]);
  const [fuera, setFuera] = useState<Factor[]>(acertado ? [{ id: 2, v: 2 }, { id: 3, v: 3 }] : []);
  const [aviso, setAviso] = useState<string | null>(null);
  const siguienteId = useRef(10);
  const todosPrimos = dentro.every((f) => esPrimo(f.v));
  const hayPareja = dentro.some((f) => dentro.filter((g) => g.v === f.v).length >= 2);
  const logrado = todosPrimos && !hayPareja && fuera.length > 0;
  const coef = fuera.reduce((p, f) => p * f.v, 1);
  const resto = dentro.reduce((p, f) => p * f.v, 1);

  const nuevoId = () => {
    siguienteId.current += 1;
    return siguienteId.current;
  };

  const tocar = (f: Factor) => {
    if (logrado) return;
    if (!esPrimo(f.v)) {
      const p = menorPrimo(f.v);
      setDentro(dentro.flatMap((g) => (g.id === f.id ? [{ id: nuevoId(), v: p }, { id: nuevoId(), v: f.v / p }] : [g])));
      setAviso(`${f.v} = ${p} · ${f.v / p}`);
      return;
    }
    if (!todosPrimos) {
      onError('Primero termina de descomponer: toca los números que todavía no son primos.');
      return;
    }
    const iguales = dentro.filter((g) => g.v === f.v);
    if (iguales.length < 2) {
      onError(`El ${f.v} no tiene pareja: lo que no forma pareja se queda dentro de la raíz. Busca un número que se repita.`);
      return;
    }
    const sale = iguales.slice(0, 2).map((g) => g.id);
    const nuevosDentro = dentro.filter((g) => !sale.includes(g.id));
    const nuevosFuera = [...fuera, { id: nuevoId(), v: f.v }];
    setDentro(nuevosDentro);
    setFuera(nuevosFuera);
    setAviso(`√(${f.v} · ${f.v}) = ${f.v}: la pareja sale como un solo ${f.v}.`);
    const quedaPareja = nuevosDentro.some((x) => nuevosDentro.filter((y) => y.v === x.v).length >= 2);
    if (!quedaPareja) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.raizFila}>
        <View style={styles.coefZona}>
          {fuera.map((f, i) => (
            <Animated.View key={f.id} entering={ZoomIn.duration(240).reduceMotion(RM)} style={styles.coefFila}>
              {i > 0 && <Text style={styles.por}>·</Text>}
              <Text style={[styles.factorTxt, { color: C_AMB }]}>{f.v}</Text>
            </Animated.View>
          ))}
        </View>
        <Text style={styles.signoRaiz}>√</Text>
        <View style={styles.techo}>
          {dentro.map((f) => {
            const primo = esPrimo(f.v);
            return (
              <Animated.View key={f.id} entering={ZoomIn.duration(200).reduceMotion(RM)} exiting={FadeOutUp.duration(260).reduceMotion(RM)}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${f.v}${primo ? ', primo' : ''}`}
                  onPress={() => tocar(f)}
                  style={({ pressed }) => [styles.factor, primo ? styles.factorPrimo : styles.factorCompuesto, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                  <Text style={[styles.factorTxt, { color: primo ? '#ffffff' : C_V }]}>{f.v}</Text>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </View>
      {aviso && !logrado && <Text style={styles.aviso}>{aviso}</Text>}
      {logrado ? (
        <Resultado texto={`√72 = ${coef}√${resto}`} />
      ) : (
        <Text style={styles.estado}>
          {todosPrimos ? 'Toca un número que se repita: la pareja sale de la raíz.' : 'Toca los números morados para descomponerlos en primos.'}
        </Text>
      )}
    </Tarjeta>
  );
}

// ─── Paso: dos caminos (√9 + √16 frente a √(9 + 16)) ─────────────────────────────────────

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const PA = { x: 28, y: 168 };
const PB = { x: 136, y: 168 };
const PC = { x: 136, y: 24 };

/** Por los catetos se camina 3 + 4 = 7; por la diagonal, 5 = √25. La raíz no se reparte en la suma. */
export function EscenaDosCaminos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [recorridos, setRecorridos] = useState<{ lados: boolean; diagonal: boolean }>({ lados: acertado, diagonal: acertado });
  const [logrado, setLogrado] = useState(acertado);
  const avance = useSharedValue(0);
  const modo = useSharedValue(0);

  const caminar = (m: 'lados' | 'diagonal') => {
    modo.set(m === 'lados' ? 0 : 1);
    avance.set(0);
    avance.set(withTiming(1, { duration: m === 'lados' ? 1100 : 800, easing: EASE_IN_OUT, reduceMotion: RM }));
    setRecorridos({ ...recorridos, [m]: true });
  };

  const props = useAnimatedProps(() => {
    const p = avance.get();
    if (modo.get() === 1) return { cx: PA.x + (PC.x - PA.x) * p, cy: PA.y + (PC.y - PA.y) * p };
    // Por los lados: 3 unidades horizontales y luego 4 verticales (7 en total).
    const t = p * 7;
    if (t <= 3) return { cx: PA.x + (PB.x - PA.x) * (t / 3), cy: PA.y };
    return { cx: PB.x, cy: PB.y + (PC.y - PB.y) * ((t - 3) / 4) };
  });

  const responder = (i: number) => {
    if (logrado) return;
    if (i === 0) {
      onError('Compara los dos caminos que recorriste: por los lados fueron 7 y por la diagonal 5. Si fueran iguales, medirían lo mismo.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.trianguloMarco}>
        <Svg width="100%" height={196} viewBox="0 0 200 196">
          <Line x1={PA.x} y1={PA.y} x2={PB.x} y2={PB.y} stroke={C_R} strokeWidth={5} strokeLinecap="round" />
          <Line x1={PB.x} y1={PB.y} x2={PC.x} y2={PC.y} stroke={C_V} strokeWidth={5} strokeLinecap="round" />
          <Line x1={PA.x} y1={PA.y} x2={PC.x} y2={PC.y} stroke={C_AMB} strokeWidth={4} strokeDasharray="8 6" strokeLinecap="round" />
          <SvgText x={(PA.x + PB.x) / 2} y={PA.y + 20} fill={C_R} fontSize={14} fontWeight="bold" textAnchor="middle">
            √9 = 3
          </SvgText>
          <SvgText x={PB.x + 8} y={(PB.y + PC.y) / 2} fill={C_V} fontSize={14} fontWeight="bold">
            √16 = 4
          </SvgText>
          <SvgText x={(PA.x + PC.x) / 2 - 14} y={(PA.y + PC.y) / 2 - 6} fill={C_AMB} fontSize={13} fontWeight="bold" textAnchor="end">
            √25 = 5
          </SvgText>
          <AnimatedCircle r={9} fill="#ffffff" stroke="#0f172a" strokeWidth={2} animatedProps={props} />
        </Svg>
      </View>

      <View style={styles.fila}>
        <BotonCamino texto={recorridos.lados ? 'Lados: 3 + 4 = 7' : 'Caminar por los lados'} color={C_R} onPress={() => caminar('lados')} />
        <BotonCamino texto={recorridos.diagonal ? 'Diagonal: 5' : 'Ir por la diagonal'} color={C_AMB} onPress={() => caminar('diagonal')} />
      </View>

      {logrado ? (
        <Resultado texto="√9 + √16 = 7, pero √(9 + 16) = 5: la raíz no se reparte en la suma" />
      ) : recorridos.lados && recorridos.diagonal ? (
        <Animated.View entering={FadeIn.duration(200).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¿√9 + √16 es igual a √(9 + 16)?</Text>
          <Segmentado opciones={['Sí, son iguales', 'No, son distintos']} elegida={null} onElegir={responder} color={C_AMB} />
        </Animated.View>
      ) : (
        <Text style={styles.estado}>Recorre los dos caminos y compara cuánto mide cada uno.</Text>
      )}
    </Tarjeta>
  );
}

function BotonCamino({ texto, color, onPress }: { texto: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.opcion, { borderColor: `${color}88`, backgroundColor: `${color}16`, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <Text style={[styles.opcionTxt, { color }]}>{texto}</Text>
    </Pressable>
  );
}

// ─── Paso: comparar 3√2 y 2√3 metiendo el coeficiente a la raíz ──────────────────────────

const EXPRESIONES = [
  { id: 'a', coef: 3, rad: 2, color: C_R },
  { id: 'b', coef: 2, rad: 3, color: C_V },
];

/** El coeficiente entra a la raíz al cuadrado: 3√2 = √18 y 2√3 = √12, así que 3√2 es mayor. */
export function EscenaMeterRaiz({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [adentro, setAdentro] = useState<string[]>(acertado ? ['a', 'b'] : []);
  const [logrado, setLogrado] = useState(acertado);
  const ambos = adentro.length === EXPRESIONES.length;

  const elegir = (i: number) => {
    if (logrado) return;
    if (i !== 0) {
      onError(i === 1 ? 'Compara lo que quedó dentro de cada raíz: la raíz más grande es la del número más grande.' : 'Dentro de las raíces quedaron números distintos, así que no son iguales.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.fila}>
        {EXPRESIONES.map((e) => {
          const dentro = adentro.includes(e.id);
          return (
            <View key={e.id} style={[styles.expresion, { borderColor: `${e.color}55` }]}>
              <View style={styles.expresionFila}>
                {!dentro && (
                  <Animated.View exiting={ZoomOut.duration(200).reduceMotion(RM)}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Meter el ${e.coef} a la raíz`}
                      onPress={() => !logrado && setAdentro([...adentro, e.id])}
                      style={({ pressed }) => [styles.coefBoton, { borderColor: e.color, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                      <Text style={[styles.coefTxt, { color: e.color }]}>{e.coef}</Text>
                    </Pressable>
                  </Animated.View>
                )}
                <Text style={styles.signoRaizChico}>√</Text>
                <View style={styles.techoChico}>
                  {dentro && (
                    <Animated.Text entering={ZoomIn.duration(240).delay(120).reduceMotion(RM)} style={[styles.dentroTxt, { color: e.color }]}>
                      {e.coef}·{e.coef}·
                    </Animated.Text>
                  )}
                  <Text style={styles.dentroTxt}>{e.rad}</Text>
                </View>
              </View>
              <Text style={[styles.expresionValor, { color: e.color }]}>
                {dentro ? `= √${e.coef * e.coef * e.rad}` : `${e.coef}√${e.rad}`}
              </Text>
            </View>
          );
        })}
      </View>

      {logrado ? (
        <Resultado texto="√18 > √12, así que 3√2 > 2√3" />
      ) : ambos ? (
        <Animated.View entering={FadeIn.duration(200).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¿Cuál es mayor?</Text>
          <Segmentado opciones={['3√2', '2√3', 'Iguales']} elegida={null} onElegir={elegir} color={C_AMB} />
        </Animated.View>
      ) : (
        <Text style={styles.estado}>Toca cada número de afuera para meterlo a la raíz. Entra multiplicado por sí mismo.</Text>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { titulo: 'Irracional', regla: 'Decimales que no terminan ni se repiten: no es fracción.', ejemplo: '√2, √50, π', color: C_I },
  { titulo: 'Simplificar', regla: 'Cada pareja de factores sale de la raíz como uno solo.', ejemplo: '√72 = √(2·2·2·3·3) = 6√2', color: C_AMB },
  { titulo: 'Sumar raíces', regla: 'La raíz no se reparte en la suma. Solo se suman raíces iguales.', ejemplo: '√9 + √16 ≠ √25 · 5√2 + 2√2 = 7√2', color: C_R },
  { titulo: 'Comparar', regla: 'Mete el número a la raíz (al cuadrado) y compara lo de adentro.', ejemplo: '3√2 = √18 > √12 = 2√3', color: C_V },
];

/** Gráfico de cierre de L4: cuatro reglas que entran rodando. */
export function GraficoIrracionalesReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.titulo}
          entering={RollInLeft.duration(380).delay(i * 160).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}55` }]}>
          <View style={styles.reglaCabecera}>
            <Ionicons name="ellipse" size={9} color={r.color} />
            <Text style={[styles.reglaTitulo, { color: r.color }]}>{r.titulo}</Text>
          </View>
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
  aviso: { color: '#fde68a', fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  controles: { gap: 10 },
  fila: { flexDirection: 'row', gap: 10 },
  // Lupa
  decimal: { color: '#ffffff', fontSize: 26, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  lupaMarco: { height: 96, paddingHorizontal: 12, borderRadius: 16, backgroundColor: '#0B1020', justifyContent: 'center', overflow: 'hidden' },
  lupaRecta: { height: 70 },
  lupaLinea: { position: 'absolute', left: 0, right: 0, top: 24, height: 3, backgroundColor: '#475569' },
  tramos: { flexDirection: 'row', height: 48 },
  tramo: { flex: 1, borderLeftWidth: 1.5, borderRightWidth: 0.5, borderColor: '#64748b', backgroundColor: 'rgba(244,114,182,0.06)' },
  tramoPresionado: { backgroundColor: 'rgba(244,114,182,0.35)' },
  lupaMarca: { position: 'absolute', top: 52, width: 60, marginLeft: -30, textAlign: 'center', color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  // Interruptores
  filaNumero: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  numeroTxt: { width: 76, color: '#ffffff', fontSize: 19, fontWeight: '900' },
  interruptor: { flex: 1, height: 46, flexDirection: 'row', borderRadius: 23, backgroundColor: '#0B1020', borderWidth: 1.5, borderColor: '#334155' },
  interruptorError: { borderColor: 'rgba(248,113,113,0.8)' },
  perilla: { position: 'absolute', top: 3, bottom: 3, width: '50%', borderRadius: 20, borderWidth: 1.5 },
  mitad: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mitadTxt: { color: colors.textMuted, fontSize: 13, fontWeight: '900' },
  // Raíz
  raizFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 110, padding: 10, borderRadius: 16, backgroundColor: '#0B1020' },
  coefZona: { flexDirection: 'row', alignItems: 'center', minWidth: 20 },
  coefFila: { flexDirection: 'row', alignItems: 'center' },
  por: { color: colors.textMuted, fontSize: 22, fontWeight: '900', marginHorizontal: 2 },
  signoRaiz: { color: '#e2e8f0', fontSize: 52, fontWeight: '300', marginLeft: 4, marginRight: -2 },
  techo: {
    flexShrink: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingTop: 10,
    paddingHorizontal: 6,
    borderTopWidth: 3,
    borderTopColor: '#e2e8f0',
    minWidth: 60,
  },
  factor: { minWidth: 44, minHeight: 44, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1.5, borderBottomWidth: 4 },
  factorPrimo: { borderColor: '#475569', backgroundColor: '#1e293b' },
  factorCompuesto: { borderColor: C_V, backgroundColor: 'rgba(167,139,250,0.14)' },
  factorTxt: { fontSize: 22, fontWeight: '900' },
  // Triángulo
  trianguloMarco: { borderRadius: 16, backgroundColor: '#0B1020', paddingVertical: 4 },
  opcion: { flex: 1, minHeight: 50, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1.5 },
  opcionTxt: { fontSize: 14, fontWeight: '900', textAlign: 'center' },
  // Meter a la raíz
  expresion: { flex: 1, alignItems: 'center', gap: 6, padding: 10, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  expresionFila: { flexDirection: 'row', alignItems: 'center', minHeight: 56 },
  coefBoton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 2, borderBottomWidth: 4 },
  coefTxt: { fontSize: 22, fontWeight: '900' },
  signoRaizChico: { color: '#e2e8f0', fontSize: 34, fontWeight: '300', marginLeft: 2 },
  techoChico: { flexDirection: 'row', alignItems: 'center', paddingTop: 4, paddingHorizontal: 4, borderTopWidth: 2.5, borderTopColor: '#e2e8f0' },
  dentroTxt: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  expresionValor: { fontSize: 17, fontWeight: '900' },
  // Cierre
  regla: { gap: 3, padding: 12, borderRadius: 16, borderWidth: 1, backgroundColor: '#0B1020' },
  reglaCabecera: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reglaTitulo: { fontSize: 15, fontWeight: '900' },
  reglaTexto: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  reglaEjemplo: { fontSize: 14, fontWeight: '900' },
});
