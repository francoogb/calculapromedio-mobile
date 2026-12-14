import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L13 · Inecuaciones.
 * Intro: un ascensor con límite de 400 kg (sirven varias cantidades, no una). Pasos: carteles de la
 * vida real que se traducen a un signo, dibujar la solución en la recta (borde, ○/● y lado), predecir
 * si el signo se mantiene o se da vuelta ante cada operación, y resolver 4 − 2x ≥ 10 dando vuelta
 * la ficha del signo al dividir por un negativo.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const C_V = '#a78bfa';
const C_C = '#22d3ee';
const C_OK = '#4ade80';
const C_ERR = '#f87171';

const fmt = (n: number) => (n < 0 ? `−${-n}` : String(n));

function useAncho(): [number, (e: LayoutChangeEvent) => void] {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e) => setAncho(Math.round(e.nativeEvent.layout.width))];
}

type Tono = { claro: string; base: string; canto: string };
const T_V: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };
const T_C: Tono = { claro: '#67e8f9', base: '#0e7490', canto: '#164e63' };
const T_A: Tono = { claro: '#fcd34d', base: '#b45309', canto: '#78350f' };
const T_S: Tono = { claro: '#475569', base: '#1e293b', canto: '#020617' };

/** Ficha con volumen: degradado, canto inferior oscuro y borde de luz. */
function Pieza({ children, tono, marcada = false, ancho }: { children: ReactNode; tono: Tono; marcada?: boolean; ancho?: number }) {
  return (
    <LinearGradient
      colors={[tono.claro, tono.base]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.pieza, { borderBottomColor: tono.canto }, ancho ? { width: ancho } : null, marcada && styles.piezaMarcada]}>
      {children}
    </LinearGradient>
  );
}

/** Recta numérica de `min` a `max`; `dibujar` recibe la función que pasa de número a x. */
function Recta({ ancho, min, max, alto = 64, dibujar }: {
  ancho: number; min: number; max: number; alto?: number; dibujar?: (px: (n: number) => number, y: number) => ReactNode;
}) {
  const margen = 16;
  const px = (n: number) => margen + ((n - min) / (max - min)) * (ancho - 2 * margen);
  const y = alto / 2 - 6;
  return (
    <Svg width={ancho} height={alto}>
      <Line x1={4} y1={y} x2={ancho - 4} y2={y} stroke="#475569" strokeWidth={2} />
      {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
        <Line key={`t${n}`} x1={px(n)} y1={y - 5} x2={px(n)} y2={y + 5} stroke="#64748b" strokeWidth={n === 0 ? 2.5 : 1.5} />
      ))}
      {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
        <SvgText key={`n${n}`} x={px(n)} y={y + 22} fill={n === 0 ? colors.text : colors.textMuted} fontSize={11.5}
          fontWeight={n === 0 ? '900' : '400'} textAnchor="middle">{fmt(n)}</SvgText>
      ))}
      {dibujar?.(px, y)}
    </Svg>
  );
}

// ─── Intro: el ascensor ─────────────────────────────────────────────────────────────────

const PESO = 80;
const LIMITE = 400;
const EN_FILA = 7;

function Persona({ dentro, alarma }: { dentro: boolean; alarma: boolean }) {
  return (
    <Pieza tono={alarma ? { claro: '#fca5a5', base: '#b91c1c', canto: '#450a0a' } : dentro ? T_V : T_S} ancho={38}>
      <Ionicons name="person" size={20} color="#fff" />
    </Pieza>
  );
}

export function EscenaInecuacionesIntro({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [dentro, setDentro] = useState(1);
  const [probadas, setProbadas] = useState<number[]>([1]);
  const logrado = probadas.includes(5) && probadas.includes(6);

  useEffect(() => {
    if (logrado) onMeta();
  }, [logrado, onMeta]);

  const kilos = dentro * PESO;
  const alarma = kilos > LIMITE;
  const cambiar = (n: number) => {
    if (n < 0 || n > EN_FILA) return;
    setDentro(n);
    setProbadas((p) => (p.includes(n) ? p : [...p, n]));
  };

  const estado = logrado
    ? 'Caben 0, 1, 2, 3, 4 o 5 personas: no hay una sola respuesta. Con 5 justo (400 kg) también cierra.'
    : alarma
      ? `¡Alarma! ${kilos} kg es más que ${LIMITE} kg. Toca a alguien de adentro para que salga.`
      : 'Toca a las personas de la fila para que entren. ¿Hasta cuántas cierra la puerta?';

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.enunciado}>Ascensor: carga máxima {LIMITE} kg. Cada persona pesa {PESO} kg.</Text>
      <View style={[styles.ascensor, alarma && styles.ascensorAlarma]}>
        <View style={styles.ascensorTecho}>
          <Text style={[styles.display, alarma && { color: C_ERR }]}>{kilos} kg / {LIMITE} kg</Text>
          {alarma ? <Ionicons name="warning" size={18} color={C_ERR} /> : <Ionicons name="checkmark-circle" size={18} color={C_OK} />}
        </View>
        <View style={styles.cabina}>
          {Array.from({ length: dentro }, (_, i) => (
            <Animated.View key={i} entering={ZoomIn.duration(180).reduceMotion(RM)}>
              <Pressable onPress={() => cambiar(dentro - 1)} accessibilityRole="button" accessibilityLabel="Hacer salir a una persona">
                <Persona dentro alarma={alarma} />
              </Pressable>
            </Animated.View>
          ))}
          {dentro === 0 && <Text style={styles.nota}>Vacío</Text>}
        </View>
        <Text style={[styles.puerta, { color: alarma ? C_ERR : C_OK }]}>
          {alarma ? 'La puerta no cierra' : 'La puerta cierra'}
        </Text>
      </View>
      <Text style={styles.rotulo}>Fila de espera</Text>
      <View style={styles.fila}>
        {Array.from({ length: EN_FILA - dentro }, (_, i) => (
          <Pressable key={i} onPress={() => cambiar(dentro + 1)} accessibilityRole="button" accessibilityLabel="Hacer entrar a una persona"
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}>
            <Persona dentro={false} alarma={false} />
          </Pressable>
        ))}
      </View>
      <View onLayout={onLayout}>
        {ancho > 0 && (
          <Recta ancho={ancho} min={0} max={EN_FILA} dibujar={(px, y) => (
            <>
              {logrado && <Line x1={px(0)} y1={y} x2={px(5)} y2={y} stroke={C_OK} strokeWidth={6} strokeLinecap="round" />}
              {probadas.map((n) => (
                <Circle key={n} cx={px(n)} cy={y} r={7} fill={n * PESO <= LIMITE ? C_OK : C_ERR} stroke="#0B1020" strokeWidth={2} />
              ))}
            </>
          )} />
        )}
      </View>
      <Text style={styles.ejes}>Cantidad de personas probadas: verde si cierra, rojo si suena la alarma</Text>
      <Text style={[styles.estado, logrado && { color: '#86efac' }]}>{estado}</Text>
      {logrado && <Resultado texto={`80 · n ≤ ${LIMITE}, es decir, n ≤ 5`} />}
    </Tarjeta>
  );
}

// ─── Paso 1: carteles → signo ───────────────────────────────────────────────────────────

type Signo = '<' | '>' | '≤' | '≥';
const SIGNOS: Signo[] = ['<', '≤', '>', '≥'];
const CARTELES: { texto: string; icono: keyof typeof Ionicons.glyphMap; letra: string; borde: string; signo: Signo; pistas: Partial<Record<Signo, string>> }[] = [
  {
    texto: 'Velocidad máxima 80 km/h', icono: 'speedometer-outline', letra: 'v', borde: '80', signo: '≤',
    pistas: {
      '<': 'Ir justo a 80 km/h está permitido: «máxima» incluye el borde.',
      '>': '«Máxima» pone un techo: la velocidad queda por debajo, no por encima.',
      '≥': '«Máxima» pone un techo: la velocidad queda por debajo, no por encima.',
    },
  },
  {
    texto: 'Nota mínima para aprobar: 4,0', icono: 'school-outline', letra: 'n', borde: '4,0', signo: '≥',
    pistas: {
      '>': 'Con un 4,0 justo se aprueba: «mínima» incluye el borde.',
      '<': '«Mínima» pone un piso: la nota queda por encima, no por debajo.',
      '≤': '«Mínima» pone un piso: la nota queda por encima, no por debajo.',
    },
  },
  {
    texto: 'Entrada solo para menores de 18 años', icono: 'ticket-outline', letra: 'e', borde: '18', signo: '<',
    pistas: {
      '≤': 'Quien tiene 18 justo ya no es menor de 18: el borde no cuenta.',
      '>': '«Menores» son las edades bajo 18, no sobre 18.',
      '≥': '«Menores» son las edades bajo 18, no sobre 18.',
    },
  },
  {
    texto: 'Despacho gratis en compras de más de $20.000', icono: 'cube-outline', letra: 'c', borde: '20.000', signo: '>',
    pistas: {
      '≥': 'Con $20.000 justos no alcanza: dice «más de», así que el borde no cuenta.',
      '<': '«Más de» son los montos sobre $20.000, no bajo.',
      '≤': '«Más de» son los montos sobre $20.000, no bajo.',
    },
  },
];

export function EscenaInecCarteles({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? CARTELES.length : 0);
  const terminado = useRef(acertado);
  const listo = indice >= CARTELES.length;
  const actual = CARTELES[Math.min(indice, CARTELES.length - 1)];

  const elegir = (s: Signo) => {
    if (terminado.current) return;
    const c = CARTELES[indice];
    if (!c) return;
    if (s !== c.signo) {
      onError(c.pistas[s] ?? '');
      return;
    }
    const n = indice + 1;
    setIndice(n);
    if (n === CARTELES.length) {
      terminado.current = true;
      onCompletado();
    }
  };

  return (
    <Tarjeta logrado={listo}>
      <View style={styles.traducidos}>
        {CARTELES.slice(0, indice).map((c) => (
          <Animated.View key={c.texto} entering={FadeInDown.duration(200).reduceMotion(RM)} style={styles.traducido}>
            <Ionicons name={c.icono} size={16} color={C_OK} />
            <Text style={styles.traducidoTxt}>{c.letra} {c.signo} {c.borde}</Text>
          </Animated.View>
        ))}
      </View>
      {listo ? (
        <Resultado texto="«Máximo» y «mínimo» incluyen el borde; «menos de» y «más de» no." />
      ) : (
        <>
          <Text style={styles.progreso}>Cartel {indice + 1} de {CARTELES.length}</Text>
          <Animated.View key={indice} entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.cartel}>
            <View style={styles.cartelIcono}>
              <Ionicons name={actual.icono} size={28} color="#0f172a" />
            </View>
            <Text style={styles.cartelTxt}>{actual.texto}</Text>
          </Animated.View>
          <View style={styles.filaCentro}>
            <Pieza tono={T_V}><Text style={styles.piezaTxt}>{actual.letra}</Text></Pieza>
            <View style={styles.huecoSigno}><Text style={styles.huecoTxt}>?</Text></View>
            <Pieza tono={T_A}><Text style={styles.piezaTxt}>{actual.borde}</Text></Pieza>
          </View>
          <Text style={styles.nota}>¿Qué signo va? Piensa si el borde ({actual.borde}) cumple o no.</Text>
          <View style={styles.signos}>
            {SIGNOS.map((s) => (
              <Pressable key={s} onPress={() => elegir(s)} accessibilityRole="button" accessibilityLabel={`Signo ${s}`}
                style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}>
                <Pieza tono={T_C} ancho={60}><Text style={styles.signoTxt}>{s}</Text></Pieza>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: dibujar la solución en la recta ────────────────────────────────────────────

const RONDAS_RECTA: { signo: Signo; borde: number }[] = [
  { signo: '>', borde: 2 },
  { signo: '≤', borde: -1 },
  { signo: '≥', borde: 4 },
];
const MIN_R = -5;
const MAX_R = 5;

export function EscenaInecRecta({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? RONDAS_RECTA.length - 1 : 0);
  const [borde, setBorde] = useState<number | null>(acertado ? 4 : null);
  const [cerrado, setCerrado] = useState(acertado);
  const [lado, setLado] = useState<0 | 1 | null>(acertado ? 1 : null);
  const [bien, setBien] = useState(acertado);
  const terminado = useRef(acertado);

  const r = RONDAS_RECTA[ronda];
  const ultima = ronda === RONDAS_RECTA.length - 1;
  const debeCerrado = r.signo === '≤' || r.signo === '≥';
  const debeDerecha = r.signo === '>' || r.signo === '≥';

  const tocarNumero = (n: number) => {
    if (bien) return;
    if (borde === n) setCerrado((c) => !c);
    else {
      setBorde(n);
      setCerrado(false);
    }
  };
  const comprobar = () => {
    if (bien || terminado.current) return;
    const rr = RONDAS_RECTA[ronda];
    if (borde === null || lado === null) return;
    if (borde !== rr.borde) {
      onError(`El borde es el número que aparece en la inecuación: x ${rr.signo} ${fmt(rr.borde)}.`);
      return;
    }
    const cerrar = rr.signo === '≤' || rr.signo === '≥';
    if (cerrado !== cerrar) {
      onError(cerrar
        ? `${fmt(rr.borde)} ${rr.signo} ${fmt(rr.borde)} es verdadero: el borde cumple, así que va ● (relleno). Toca el punto para rellenarlo.`
        : `${fmt(rr.borde)} ${rr.signo} ${fmt(rr.borde)} es falso: el borde no cumple, así que va ○ (vacío). Toca el punto para vaciarlo.`);
      return;
    }
    const derecha = rr.signo === '>' || rr.signo === '≥';
    if ((lado === 1) !== derecha) {
      onError(derecha
        ? `x ${rr.signo} ${fmt(rr.borde)} son los números mayores que ${fmt(rr.borde)}: en la recta están a la derecha.`
        : `x ${rr.signo} ${fmt(rr.borde)} son los números menores que ${fmt(rr.borde)}: en la recta están a la izquierda.`);
      return;
    }
    setBien(true);
    if (ronda === RONDAS_RECTA.length - 1) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setRonda((n) => n + 1);
    setBorde(null);
    setCerrado(false);
    setLado(null);
    setBien(false);
  };

  return (
    <Tarjeta logrado={bien && ultima}>
      <Text style={styles.progreso}>Recta {ronda + 1} de {RONDAS_RECTA.length}</Text>
      <Text style={styles.grande}>x {r.signo} {fmt(r.borde)}</Text>
      <View onLayout={onLayout} style={styles.lienzo}>
        {ancho > 0 && (
          <>
            <Recta ancho={ancho} min={MIN_R} max={MAX_R} alto={70} dibujar={(px, y) => (
              <>
                {borde !== null && lado !== null && (
                  <>
                    <Line x1={px(borde)} y1={y} x2={lado === 1 ? ancho - 10 : 10} y2={y}
                      stroke={bien ? C_OK : C_V} strokeWidth={6} strokeLinecap="round" />
                    <Path d={lado === 1
                      ? `M${ancho - 4} ${y} L${ancho - 14} ${y - 7} L${ancho - 14} ${y + 7} Z`
                      : `M4 ${y} L14 ${y - 7} L14 ${y + 7} Z`} fill={bien ? C_OK : C_V} />
                  </>
                )}
                {borde !== null && (
                  <Circle cx={px(borde)} cy={y} r={8} fill={cerrado ? (bien ? C_OK : C_V) : '#0B1020'}
                    stroke={bien ? C_OK : C_V} strokeWidth={3} />
                )}
              </>
            )} />
            {Array.from({ length: MAX_R - MIN_R + 1 }, (_, i) => MIN_R + i).map((n) => {
              const paso = (ancho - 32) / (MAX_R - MIN_R);
              return (
                <Pressable key={n} onPress={() => tocarNumero(n)} disabled={bien} accessibilityRole="button"
                  accessibilityLabel={borde === n ? `Cambiar el punto en ${fmt(n)} entre vacío y relleno` : `Poner el borde en ${fmt(n)}`}
                  style={[styles.zonaNumero, { left: 16 + (n - MIN_R) * paso - paso / 2, width: paso }]} />
              );
            })}
          </>
        )}
      </View>
      {bien ? (
        <Resultado texto={`${debeCerrado ? '● porque el borde cumple' : '○ porque el borde no cumple'}, y hacia la ${debeDerecha ? 'derecha (mayores)' : 'izquierda (menores)'}.`} />
      ) : (
        <>
          <Text style={styles.nota}>
            {borde === null
              ? '1. Toca el número del borde en la recta.'
              : '2. Toca el punto para cambiar entre ○ y ●. 3. Elige hacia dónde pintar.'}
          </Text>
          <Segmentado opciones={['← Pintar menores', 'Pintar mayores →']} elegida={lado} onElegir={(i) => setLado(i as 0 | 1)} color={C_V} />
          <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} deshabilitado={borde === null || lado === null} />
        </>
      )}
      {bien && !ultima && <BotonMarca texto="Siguiente recta" icono="arrow-forward" onPress={siguiente} />}
    </Tarjeta>
  );
}

// ─── Paso 3: predecir si el signo se da vuelta ──────────────────────────────────────────

const OPERACIONES: { texto: string; f: (n: number) => number; da: boolean; pista: string }[] = [
  { texto: '+ 5 a los dos', f: (n) => n + 5, da: false, pista: 'Sumar lo mismo a los dos los corre juntos hacia la derecha: el orden no cambia.' },
  { texto: '− 6 a los dos', f: (n) => n - 6, da: false, pista: 'Aunque queden negativos, restar lo mismo los corre juntos: −3 sigue a la derecha de −5. Solo multiplicar o dividir por negativo da vuelta el signo.' },
  { texto: '× 2 a los dos', f: (n) => n * 2, da: false, pista: 'Multiplicar por un positivo estira la recta, pero no cambia el orden.' },
  { texto: '× (−2) a los dos', f: (n) => n * -2, da: true, pista: 'Multiplicar por un negativo los lleva al otro lado del cero y los da vuelta: el que estaba más a la derecha queda más a la izquierda.' },
];

export function EscenaInecPredice({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? OPERACIONES.length - 1 : 0);
  const [visto, setVisto] = useState(acertado);
  const [elegida, setElegida] = useState<number | null>(acertado ? 1 : null);
  const terminado = useRef(acertado);
  const giro = useSharedValue(0);

  const op = OPERACIONES[ronda];
  const ultima = ronda === OPERACIONES.length - 1;
  const a = visto ? op.f(3) : 3;
  const b = visto ? op.f(1) : 1;
  const signo = a > b ? '>' : '<';

  const predecir = (i: number) => {
    if (visto) return;
    const o = OPERACIONES[ronda];
    setElegida(i);
    setVisto(true);
    if (o.da) giro.set(withSequence(withTiming(90, { duration: 160, reduceMotion: RM }), withTiming(0, { duration: 160, reduceMotion: RM })));
    if ((i === 1) !== o.da) onError(o.pista);
    if (ronda === OPERACIONES.length - 1 && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setRonda((n) => n + 1);
    setVisto(false);
    setElegida(null);
  };
  const estiloSigno = useAnimatedStyle(() => ({ transform: [{ perspective: 300 }, { rotateY: `${giro.get()}deg` }] }));

  return (
    <Tarjeta logrado={visto && ultima}>
      <Text style={styles.progreso}>Operación {ronda + 1} de {OPERACIONES.length} · siempre desde 3 &gt; 1</Text>
      <View style={styles.filaCentro}>
        <Pieza tono={T_V}><Text style={styles.piezaTxt}>{fmt(a)}</Text></Pieza>
        <Animated.View style={estiloSigno}>
          <Pieza tono={visto && op.da ? T_A : T_C} ancho={56}><Text style={styles.signoTxt}>{signo}</Text></Pieza>
        </Animated.View>
        <Pieza tono={T_C}><Text style={styles.piezaTxt}>{fmt(b)}</Text></Pieza>
      </View>
      <View onLayout={onLayout}>
        {ancho > 0 && (
          <Recta ancho={ancho} min={-8} max={8} dibujar={(px, y) => (
            <>
              <Circle cx={px(a)} cy={y - 12} r={9} fill={C_V} />
              <SvgText x={px(a)} y={y - 8} fill="#fff" fontSize={11} fontWeight="900" textAnchor="middle">A</SvgText>
              <Circle cx={px(b)} cy={y - 12} r={9} fill={C_C} />
              <SvgText x={px(b)} y={y - 8} fill="#0f172a" fontSize={11} fontWeight="900" textAnchor="middle">B</SvgText>
            </>
          )} />
        )}
      </View>
      <View style={styles.operacion}>
        <Text style={styles.operacionTxt}>{op.texto}</Text>
      </View>
      {!visto ? (
        <>
          <Text style={styles.nota}>Antes de hacerlo: ¿qué pasará con el signo?</Text>
          <Segmentado opciones={['Se mantiene', 'Se da vuelta']} elegida={elegida} onElegir={predecir} color={C_V} />
        </>
      ) : (
        <Animated.View entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.veredicto}>
          <Ionicons name={(elegida === 1) === op.da ? 'checkmark-circle' : 'close-circle'} size={18}
            color={(elegida === 1) === op.da ? C_OK : C_ERR} />
          <Text style={styles.veredictoTxt}>
            {fmt(op.f(3))} y {fmt(op.f(1))}: el signo {op.da ? 'se dio vuelta' : 'se mantuvo'}.
          </Text>
        </Animated.View>
      )}
      {visto && !ultima && <BotonMarca texto="Siguiente operación" icono="arrow-forward" onPress={siguiente} />}
      {visto && ultima && <Resultado texto="Solo multiplicar o dividir por un negativo da vuelta el signo." />}
    </Tarjeta>
  );
}

// ─── Paso 4: resolver 4 − 2x ≥ 10 ───────────────────────────────────────────────────────

type Accion = 'restar4' | 'sumar4' | 'dividir2' | 'dividirMenos2';
const ACCIONES: { id: Accion; texto: string }[] = [
  { id: 'sumar4', texto: '+ 4 a ambos lados' },
  { id: 'restar4', texto: '− 4 a ambos lados' },
  { id: 'dividir2', texto: '÷ 2 a ambos lados' },
  { id: 'dividirMenos2', texto: '÷ (−2) a ambos lados' },
];

export function EscenaInecResolver({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [etapa, setEtapa] = useState(acertado ? 3 : 0);
  const [volteado, setVolteado] = useState(acertado);
  const terminado = useRef(acertado);
  const temblor = useSharedValue(0);

  useEffect(() => {
    if (etapa !== 2 || volteado) return;
    temblor.set(withSequence(
      withTiming(-6, { duration: 70, reduceMotion: RM }), withTiming(6, { duration: 70, reduceMotion: RM }),
      withTiming(-4, { duration: 70, reduceMotion: RM }), withTiming(0, { duration: 70, easing: EASE, reduceMotion: RM }),
    ));
  }, [etapa, volteado, temblor]);
  const estiloTemblor = useAnimatedStyle(() => ({ transform: [{ translateX: temblor.get() }] }));

  const aplicar = (a: Accion) => {
    if (etapa === 0) {
      if (a === 'restar4') return setEtapa(1);
      if (a === 'sumar4') return onError('Sumar 4 deja 8 − 2x: el 4 no se va. Para quitar un número que suma, se resta.');
      return onError('Primero quita el 4 que está junto a la x; después divides.');
    }
    if (etapa === 1) {
      if (a === 'dividirMenos2') return setEtapa(2);
      if (a === 'dividir2') return onError('Dividir por 2 deja −x, no x. Divide por el número que acompaña a la x, con su signo: −2.');
      return onError('El 4 ya no está. Ahora falta separar la x del número que la multiplica.');
    }
  };
  const comprobar = () => {
    if (terminado.current) return;
    if (!volteado) {
      onError('Prueba con x = 0, que cumple x ≥ −3: 4 − 2 · 0 = 4, y 4 ≥ 10 es falso. Dividiste por un negativo: toca el signo para darlo vuelta.');
      return;
    }
    terminado.current = true;
    setEtapa(3);
    onCompletado();
  };

  const filas = ['4 − 2x ≥ 10', '−2x ≥ 6'];
  return (
    <Tarjeta logrado={etapa === 3}>
      <View style={styles.mesa}>
        {filas.slice(0, Math.min(etapa, 2) + 1).map((f, i) => (
          <Animated.Text key={f} entering={FadeInDown.duration(220).reduceMotion(RM)}
            style={[styles.linea, i < Math.min(etapa, 2) && styles.lineaVieja]}>{f}</Animated.Text>
        ))}
        {etapa >= 2 && (
          <Animated.View entering={FadeInDown.duration(220).reduceMotion(RM)} style={styles.filaCentro}>
            <Pieza tono={T_V}><Text style={styles.piezaTxt}>x</Text></Pieza>
            <Animated.View style={estiloTemblor}>
              <Pressable onPress={() => etapa === 2 && setVolteado((v) => !v)} accessibilityRole="button"
                accessibilityLabel={`Signo ${volteado ? 'menor o igual' : 'mayor o igual'}. Tocar para darlo vuelta`}>
                <Pieza tono={volteado ? T_A : T_C} ancho={56} marcada={etapa === 2}>
                  <Text style={styles.signoTxt}>{volteado ? '≤' : '≥'}</Text>
                </Pieza>
              </Pressable>
            </Animated.View>
            <Pieza tono={T_A}><Text style={styles.piezaTxt}>−3</Text></Pieza>
          </Animated.View>
        )}
      </View>
      {etapa < 2 && (
        <>
          <Text style={styles.nota}>{etapa === 0 ? 'Despeja la x: ¿qué haces primero a ambos lados?' : 'Ahora separa la x del número que la multiplica.'}</Text>
          <View style={styles.acciones}>
            {ACCIONES.map((a) => (
              <Pressable key={a.id} onPress={() => aplicar(a.id)} accessibilityRole="button"
                style={({ pressed }) => [styles.accion, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Text style={styles.accionTxt}>{a.texto}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
      {etapa === 2 && (
        <>
          <Text style={styles.nota}>6 ÷ (−2) = −3. ¿El signo queda igual? Si no, tócalo para darlo vuelta.</Text>
          <BotonMarca texto="Listo, comprobar" icono="checkmark" onPress={comprobar} />
        </>
      )}
      {etapa === 3 && <Resultado texto="x ≤ −3. Prueba con x = −4: 4 + 8 = 12, y 12 ≥ 10 ✓" />}
    </Tarjeta>
  );
}

// ─── Gráfico final ──────────────────────────────────────────────────────────────────────

function MiniRecta({ signo }: { signo: Signo }) {
  const der = signo === '>' || signo === '≥';
  const lleno = signo === '≤' || signo === '≥';
  return (
    <View style={styles.mini}>
      <Text style={styles.miniTitulo}>x {signo} 2</Text>
      <Svg width="100%" height={30} viewBox="0 0 120 30">
        <Rect x={0} y={0} width={120} height={30} rx={8} fill={colors.background} />
        <Line x1={6} y1={15} x2={114} y2={15} stroke="#475569" strokeWidth={2} />
        <Line x1={60} y1={15} x2={der ? 112 : 8} y2={15} stroke={der ? C_C : C_V} strokeWidth={5} strokeLinecap="round" />
        <Circle cx={60} cy={15} r={6} fill={lleno ? (der ? C_C : C_V) : colors.background} stroke={der ? C_C : C_V} strokeWidth={2.5} />
      </Svg>
      <Text style={styles.miniNota}>{lleno ? '● incluye el 2' : '○ sin el 2'}</Text>
    </View>
  );
}

export function GraficoInecuaciones() {
  return (
    <Tarjeta logrado>
      <View style={styles.miniGrilla} accessible
        accessibilityLabel="Menor y menor o igual se pintan a la izquierda; mayor y mayor o igual, a la derecha. Con igual el punto va relleno.">
        <MiniRecta signo="<" />
        <MiniRecta signo="≤" />
        <MiniRecta signo=">" />
        <MiniRecta signo="≥" />
      </View>
      <Text style={styles.nota}>Despeja como en una ecuación. Si multiplicas o divides por un negativo, da vuelta el signo.</Text>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  enunciado: { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  nota: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  estado: { color: colors.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  ejes: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  rotulo: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  grande: { color: colors.text, fontSize: 30, fontWeight: '900', textAlign: 'center' },
  pieza: {
    minWidth: 48, minHeight: 46, paddingHorizontal: 10, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2 },
  piezaTxt: { color: '#fff', fontSize: 19, fontWeight: '900' },
  signoTxt: { color: '#fff', fontSize: 24, fontWeight: '900' },
  filaCentro: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap' },
  // Ascensor
  ascensor: {
    alignSelf: 'center', width: '78%', borderRadius: 14, borderWidth: 3, borderColor: '#64748b',
    backgroundColor: colors.background, overflow: 'hidden',
  },
  ascensorAlarma: { borderColor: C_ERR },
  ascensorTecho: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 6,
    backgroundColor: '#111827', borderBottomWidth: 1, borderBottomColor: '#334155',
  },
  display: { color: C_OK, fontSize: 16, fontWeight: '900', fontVariant: ['tabular-nums'] },
  cabina: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, padding: 10, minHeight: 116, alignContent: 'center' },
  puerta: { textAlign: 'center', fontSize: 13, fontWeight: '800', paddingBottom: 8 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, minHeight: 46 },
  // Carteles
  traducidos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  traducido: {
    flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999,
    backgroundColor: 'rgba(74,222,128,0.12)', borderWidth: 1, borderColor: 'rgba(74,222,128,0.4)',
  },
  traducidoTxt: { color: '#bbf7d0', fontSize: 14, fontWeight: '900' },
  cartel: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: '#fde68a',
    borderBottomWidth: 4, borderBottomColor: '#b45309',
  },
  cartelIcono: { width: 46, height: 46, borderRadius: 23, borderWidth: 3, borderColor: '#0f172a', alignItems: 'center', justifyContent: 'center' },
  cartelTxt: { flex: 1, color: '#0f172a', fontSize: 17, fontWeight: '900' },
  huecoSigno: {
    width: 56, height: 46, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: '#64748b',
    alignItems: 'center', justifyContent: 'center',
  },
  huecoTxt: { color: colors.textMuted, fontSize: 22, fontWeight: '900' },
  signos: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  // Recta
  lienzo: { width: '100%', backgroundColor: colors.background, borderRadius: 14 },
  zonaNumero: { position: 'absolute', top: 0, height: 70 },
  // Predice
  operacion: {
    alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999,
    backgroundColor: 'rgba(139,92,246,0.18)', borderWidth: 1.5, borderColor: C_V,
  },
  operacionTxt: { color: colors.text, fontSize: 17, fontWeight: '900' },
  veredicto: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  veredictoTxt: { color: colors.text, fontSize: 15, fontWeight: '800' },
  // Resolver
  mesa: { backgroundColor: colors.background, borderRadius: 14, padding: 12, gap: 8, alignItems: 'center' },
  linea: { color: colors.text, fontSize: 24, fontWeight: '900' },
  lineaVieja: { color: colors.textMuted, fontSize: 17 },
  acciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  accion: {
    width: '47%', minHeight: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8,
  },
  accionTxt: { color: colors.text, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  // Gráfico
  miniGrilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mini: { width: '48%', gap: 3, alignItems: 'center' },
  miniTitulo: { color: colors.text, fontSize: 15, fontWeight: '900' },
  miniNota: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
});
