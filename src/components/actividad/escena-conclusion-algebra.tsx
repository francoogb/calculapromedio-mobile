import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  ReduceMotion,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, EtiquetaSimulacion, Resultado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L18 · Conclusión de Álgebra: «El carro de sopaipillas». Toda la actividad es un negocio que crece:
 * el punto de equilibrio (ecuación), la fórmula de la ganancia (expresión y signo del paréntesis),
 * el precio de los insumos (sistema 2×2 por igualación), el turno con el gas (inecuación que da vuelta
 * el signo) y el precio que más conviene (vértice de una parábola). Al final el carro abre.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.77, 0, 0.175, 1);

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

/** El negocio: cada sopaipilla cuesta $200 de hacer y se vende a $500; permiso y gas, $12.000 al día. */
const PRECIO = 500;
const COSTO_U = 200;
const FIJO = 12000;

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

/** $12.000 con punto de miles; los negativos con signo. */
export function pesos(n: number): string {
  const s = Math.abs(Math.round(n))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${n < 0 ? '−' : ''}$${s}`;
}
const miles = (n: number) => pesos(n).replace('$', '');

/** Etiqueta con fondo del lienzo, centrada en (x, y) y sin salirse. */
function Etiqueta({ x, y, texto, color, ancho, alto, grande = false }: { x: number; y: number; texto: string; color: string; ancho: number; alto: number; grande?: boolean }) {
  const w = texto.length * (grande ? 7.6 : 6.6) + 8;
  const h = grande ? 19 : 16;
  const cx = Math.max(w / 2 + 2, Math.min(ancho - w / 2 - 2, x));
  const cy = Math.max(h / 2 + 2, Math.min(alto - h / 2 - 2, y));
  return (
    <G>
      <Rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={5} fill={LIENZO} opacity={0.9} />
      <SvgText x={cx} y={cy + (grande ? 4.5 : 4)} fill={color} fontSize={grande ? 13 : 11.5} fontWeight="bold" textAnchor="middle">
        {texto}
      </SvgText>
    </G>
  );
}

/** Lista vertical de opciones para la pregunta que cierra cada paso. */
function ListaOpciones({ opciones, elegida, correcta, onElegir }: { opciones: string[]; elegida: number | null; correcta: number; onElegir: (i: number) => void }) {
  return (
    <View style={styles.lista}>
      {opciones.map((o, i) => {
        const sel = elegida === i;
        const color = sel ? (i === correcta ? C_OK : C_ROJO) : '#2A3550';
        return (
          <Pressable
            key={o}
            onPress={() => onElegir(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: sel }}
            style={({ pressed }) => [styles.opcion, { borderColor: color, backgroundColor: sel ? `${color}22` : 'transparent' }, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <Text style={[styles.opcionTxt, sel && { color: '#ffffff' }]}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type Opcion = { txt: string; pista: string };

/** Pregunta de cierre de un paso: la opción sin pista es la correcta. */
function usePregunta(opciones: readonly Opcion[], acertado: boolean, onError: (m: string) => void, onCompletado: () => void) {
  const correcta = opciones.findIndex((o) => !o.pista);
  const [elegida, setElegida] = useState<number | null>(acertado ? correcta : null);
  const [logrado, setLogrado] = useState(acertado);
  const elegir = (k: number) => {
    if (logrado) return;
    const op = opciones[k];
    if (!op) return;
    setElegida(k);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    setLogrado(true);
    onCompletado();
  };
  return { correcta, elegida, logrado, elegir };
}

/** El carro dibujado de lado, con el suelo en `y`. Va dentro de un <Svg>. */
function Carro({ x, y, s = 1, abierto = false }: { x: number; y: number; s?: number; abierto?: boolean }) {
  const franjas = 5;
  return (
    <G>
      <Line x1={x + 6 * s} y1={y - 44 * s} x2={x + 6 * s} y2={y - 64 * s} stroke="#94a3b8" strokeWidth={2} />
      <Line x1={x + 64 * s} y1={y - 44 * s} x2={x + 64 * s} y2={y - 64 * s} stroke="#94a3b8" strokeWidth={2} />
      {Array.from({ length: franjas }, (_, k) => (
        <Rect key={k} x={x + k * 14 * s} y={y - 72 * s} width={14 * s} height={11 * s} fill={k % 2 === 0 ? C_ROJO : '#fef3c7'} />
      ))}
      <Rect x={x} y={y - 46 * s} width={70 * s} height={34 * s} rx={4} fill="#334155" stroke="#475569" strokeWidth={1.5} />
      <Rect x={x + 6 * s} y={y - 42 * s} width={58 * s} height={11 * s} rx={2} fill={abierto ? '#fde68a' : '#1e293b'} />
      <SvgText x={x + 35 * s} y={y - 20 * s} fill={C_B} fontSize={7.5 * s} fontWeight="bold" textAnchor="middle">
        SOPAIPILLAS
      </SvgText>
      <Circle cx={x + 15 * s} cy={y - 8 * s} r={8 * s} fill="#0f172a" stroke="#94a3b8" strokeWidth={2} />
      <Circle cx={x + 55 * s} cy={y - 8 * s} r={8 * s} fill="#0f172a" stroke="#94a3b8" strokeWidth={2} />
    </G>
  );
}

/** Un cliente de pie (cabeza y cuerpo), con los pies en `y`. */
function Cliente({ x, y, color = '#cbd5e1' }: { x: number; y: number; color?: string }) {
  return (
    <G>
      <Rect x={x - 3.5} y={y - 15} width={7} height={13} rx={3.5} fill={color} />
      <Circle cx={x} cy={y - 19} r={3.6} fill={color} />
    </G>
  );
}

// ─── Intro: el punto de equilibrio ──────────────────────────────────────────────────────

const POR_MONITO = 5;
const MONITOS = 16;
const EQUILIBRIO = 40;

/** Fase Descubrir: se arrastra el final de la fila; ingresos, costos y ganancia cambian en vivo. */
export function EscenaFilaEquilibrio({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [k, setK] = useState(0);
  const ultimo = useSharedValue(0);
  const avisado = useRef(false);
  const bloquearScroll = useBloqueoScroll();

  const n = k * POR_MONITO;
  const ingreso = PRECIO * n;
  const costo = COSTO_U * n + FIJO;
  const ganancia = ingreso - costo;
  const listo = n === EQUILIBRIO;
  useEffect(() => {
    if (listo && !avisado.current) {
      avisado.current = true;
      onMeta();
    }
  }, [listo, onMeta]);

  const alto = 132;
  const suelo = 112;
  const xIni = 96;
  const paso = Math.max(8, (ancho - xIni - 20) / MONITOS);

  const mover = (v: number) => setK(v);
  const elegir = (x: number) => {
    'worklet';
    const v = Math.max(0, Math.min(MONITOS, Math.round((x - xIni) / paso)));
    if (v !== ultimo.get()) {
      ultimo.set(v);
      scheduleOnRN(mover, v);
    }
  };
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((ev) => {
      scheduleOnRN(bloquearScroll, true);
      elegir(ev.x);
    })
    .onUpdate((ev) => {
      elegir(ev.x);
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const xFin = xIni + k * paso;
  const colorG = ganancia < 0 ? C_ROJO : ganancia === 0 ? C_OK : C_A;
  const estado = listo
    ? '¡Punto de equilibrio! Con 40 ventas, ingresos y costos son iguales: $20.000. Desde aquí, cada venta deja $300 de ganancia.'
    : n === 0
      ? 'Arrastra el final de la fila: cada monito son 5 clientes. Busca el punto de equilibrio, donde no ganas ni pierdes.'
      : ganancia < 0
        ? `Con ${n} ventas pierdes ${pesos(-ganancia)}: todavía no se pagan los $12.000 del permiso y el gas.`
        : `Con ${n} ventas ya ganas ${pesos(ganancia)}. Busca el punto justo donde la ganancia es $0.`;

  return (
    <Tarjeta logrado={listo}>
      <EtiquetaSimulacion texto="Simulación educativa · costo $200, precio $500, permiso y gas $12.000 al día" />
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout} accessibilityLabel={`Fila de ${n} clientes. Arrástrala para cambiar las ventas.`}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                <Line x1={0} y1={suelo} x2={ancho} y2={suelo} stroke="#334155" strokeWidth={2} />
                <Carro x={12} y={suelo} abierto={listo} />
                {Array.from({ length: MONITOS }, (_, i) => (
                  <Circle key={`h${i}`} cx={xIni + (i + 0.5) * paso} cy={suelo + 8} r={1.4} fill="#334155" />
                ))}
                {Array.from({ length: k }, (_, i) => (
                  <Cliente key={i} x={xIni + (i + 0.5) * paso} y={suelo} color={listo ? '#86efac' : '#cbd5e1'} />
                ))}
                <Line x1={xFin} y1={suelo - 34} x2={xFin} y2={suelo + 4} stroke={C_B} strokeWidth={2} strokeDasharray="3 3" />
                <Circle cx={xFin} cy={suelo - 40} r={17} fill={C_B} opacity={0.2} />
                <Circle cx={xFin} cy={suelo - 40} r={8.5} fill={C_B} stroke="#ffffff" strokeWidth={2} />
                <Etiqueta x={xFin} y={14} texto={`${n} ventas`} color={C_B} ancho={ancho} alto={alto} grande />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.fila}>
        <View style={styles.medida}>
          <Text style={styles.medidaEtq}>Ingresos</Text>
          <Text style={[styles.medidaNum, { color: C_A }]}>{pesos(ingreso)}</Text>
          <Text style={styles.medidaMeta}>500 · n</Text>
        </View>
        <View style={styles.medida}>
          <Text style={styles.medidaEtq}>Costos</Text>
          <Text style={[styles.medidaNum, { color: C_B }]}>{pesos(costo)}</Text>
          <Text style={styles.medidaMeta}>200 · n + 12.000</Text>
        </View>
        <View style={[styles.medida, { borderColor: listo ? C_OK : '#334155' }]}>
          <Text style={styles.medidaEtq}>Ganancia</Text>
          <Text style={[styles.medidaNum, { color: colorG }]}>{pesos(ganancia)}</Text>
          <Text style={styles.medidaMeta}>meta: $0</Text>
        </View>
      </View>
      <Text style={[styles.estado, listo && { color: '#86efac' }]}>{estado}</Text>
    </Tarjeta>
  );
}

// ─── Paso 1: la fórmula de la ganancia (expresión y signo) ──────────────────────────────

const SERVILLETAS = [
  {
    socio: 'Tomás',
    expr: '300n + 12.000',
    valor: (n: number) => 300 * n + 12000,
    pista: 'El «−» de adelante afecta a todo el paréntesis, también al 12.000: −(200n + 12.000) = −200n − 12.000.',
  },
  {
    socio: 'Javiera',
    expr: '700n − 12.000',
    valor: (n: number) => 700 * n - 12000,
    pista: 'Sumaste 500n + 200n. El costo se resta: 500n − 200n = 300n.',
  },
  {
    socio: 'Martina',
    expr: '300n − 12.000',
    valor: (n: number) => 300 * n - 12000,
    pista: '',
  },
] as const;

/** Tres socios simplificaron la ganancia en servilletas. La ficha «n = 40» se suelta sobre cada una para probarla. */
export function EscenaServilletasGanancia({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const correcta = SERVILLETAS.findIndex((s) => !s.pista);
  const [llevando, setLlevando] = useState(false);
  const [probadas, setProbadas] = useState<boolean[]>(SERVILLETAS.map(() => acertado));
  const [elegida, setElegida] = useState<number | null>(acertado ? correcta : null);
  const [aviso, setAviso] = useState('');
  const [logrado, setLogrado] = useState(acertado);

  const tocarServilleta = (i: number) => {
    if (logrado) return;
    setAviso('');
    if (llevando) {
      setProbadas((l) => l.map((v, j) => (j === i ? true : v)));
      setLlevando(false);
      return;
    }
    setElegida(i);
  };

  const escribir = () => {
    if (logrado) return;
    if (elegida === null) {
      setAviso('Primero toca la servilleta que vas a copiar en la pizarra.');
      return;
    }
    const s = SERVILLETAS[elegida];
    if (!s) return;
    if (s.pista) {
      onError(`${s.pista} Pruébala con n = 40: con 40 ventas la ganancia debe ser $0, y esta da ${pesos(s.valor(EQUILIBRIO))}.`);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.pizarra}>
        <Text style={styles.pizarraEtq}>Ganancia = ingresos − costos</Text>
        <Text style={styles.pizarraExpr}>{logrado ? '300n − 12.000' : '500n − (200n + 12.000)'}</Text>
      </View>
      {logrado ? (
        <Animated.View entering={FadeIn.duration(300).reduceMotion(RM)}>
          <Resultado texto="500n − (200n + 12.000) = 500n − 200n − 12.000 = 300n − 12.000. Con n = 40 da $0: coincide con el equilibrio" />
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <View style={styles.filaCentro}>
            <Pressable
              onPress={() => {
                setAviso('');
                setLlevando((v) => !v);
              }}
              accessibilityRole="button"
              accessibilityLabel={llevando ? 'Soltar la ficha n igual 40' : 'Tomar la ficha n igual 40 para probar una servilleta'}
              style={({ pressed }) => [styles.ficha, llevando && styles.fichaArriba, { transform: [{ scale: pressed ? 0.97 : llevando ? 1.06 : 1 }] }]}>
              <Text style={styles.fichaTxt}>n = 40</Text>
            </Pressable>
            <Text style={styles.fichaNota}>{llevando ? 'Ahora toca una servilleta para probarla' : 'Toma la ficha para probar una servilleta'}</Text>
          </View>
          {SERVILLETAS.map((s, i) => {
            const sel = elegida === i;
            const probada = probadas[i];
            const v = s.valor(EQUILIBRIO);
            return (
              <Pressable
                key={s.socio}
                onPress={() => tocarServilleta(i)}
                accessibilityRole="button"
                accessibilityState={{ selected: sel }}
                accessibilityLabel={`Servilleta de ${s.socio}: ganancia igual ${s.expr}`}
                style={({ pressed }) => [
                  styles.servilleta,
                  llevando && styles.servilletaDestino,
                  sel && !llevando && { borderColor: C_K, borderWidth: 2.5 },
                  { transform: [{ scale: pressed ? 0.98 : 1 }] },
                ]}>
                <Text style={styles.servilletaSocio}>{s.socio} escribió:</Text>
                <Text style={styles.servilletaExpr}>Ganancia = {s.expr}</Text>
                {probada && (
                  <Animated.Text entering={FadeIn.duration(250).reduceMotion(RM)} style={[styles.servilletaPrueba, { color: v === 0 ? '#15803d' : '#b91c1c' }]}>
                    Con n = 40: {pesos(v)} {v === 0 ? '✓ equilibrio' : '✗ debería ser $0'}
                  </Animated.Text>
                )}
              </Pressable>
            );
          })}
          {aviso ? <Text style={styles.aviso}>{aviso}</Text> : null}
          <BotonMarca texto="Copiar en la pizarra" icono="create-outline" onPress={escribir} />
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: los insumos (sistema por igualación) ───────────────────────────────────────

const ACEITES = [1000, 1500, 2000, 2500, 3000, 3500];
const ACEITE_OK = 2500;
const harinaLunes = (a: number) => (9900 - 3 * a) / 2;
const harinaJueves = (a: number) => (14900 - 5 * a) / 2;

const OPC_METODO: readonly Opcion[] = [
  { txt: 'Sustitución', pista: 'En sustitución despejas en una ecuación y reemplazas en la otra. Aquí despejaste la harina en las dos y buscaste que coincidieran.' },
  { txt: 'Igualación', pista: '' },
  { txt: 'Reducción (restar las boletas)', pista: 'Restar las boletas también sirve (2 L de aceite = $5.000), pero no es lo que hiciste: despejaste la harina en las dos y las igualaste.' },
];

/** Dos boletas del proveedor. Al probar un precio del aceite, cada boleta dice cuánto costaría la harina: hay que hacerlas coincidir. */
export function EscenaBoletasInsumos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [i, setI] = useState(acertado ? ACEITES.indexOf(ACEITE_OK) : 0);
  const [pregunta, setPregunta] = useState(acertado);
  const q = usePregunta(OPC_METODO, acertado, onError, onCompletado);

  const a = ACEITES[i] ?? 1000;
  const hL = harinaLunes(a);
  const hJ = harinaJueves(a);
  const igual = hL === hJ;

  const cerrar = () => {
    if (pregunta) return;
    if (igual) {
      setPregunta(true);
      return;
    }
    if (hJ < 0) {
      onError(`Con el aceite a ${pesos(a)}, el jueves la harina saldría ${pesos(hJ)}: un precio negativo es imposible. El aceite cuesta menos.`);
      return;
    }
    onError(`Con el aceite a ${pesos(a)}, el lunes la harina costaría ${pesos(hL)} y el jueves ${pesos(hJ)}. Un mismo kilo no puede tener dos precios: prueba otro valor y mira si se acercan.`);
  };

  const alto = 150;
  const base = 124;
  const maxV = 5000;
  const hBarra = (v: number) => Math.max(0, (v / maxV) * 96);
  const barra = (x: number, v: number, etq: string, color: string) => (
    <G>
      {v >= 0 ? (
        <Rect x={x - 26} y={base - hBarra(v)} width={52} height={hBarra(v)} rx={6} fill={igual ? C_OK : color} opacity={0.85} />
      ) : (
        <Rect x={x - 26} y={base - 4} width={52} height={4} fill={C_ROJO} />
      )}
      <Etiqueta x={x} y={v >= 0 ? base - hBarra(v) - 12 : base - 16} texto={v >= 0 ? pesos(v) : '¡negativo!'} color={v < 0 ? C_ROJO : igual ? C_OK : color} ancho={ancho} alto={alto} grande />
      <SvgText x={x} y={base + 16} fill={colors.textMuted} fontSize={11} fontWeight="bold" textAnchor="middle">
        {etq}
      </SvgText>
    </G>
  );

  return (
    <Tarjeta logrado={q.logrado}>
      <View style={styles.boleta}>
        <Text style={styles.boletaTitulo}>Lunes: 2 kg harina + 3 L aceite = $9.900</Text>
        <Text style={styles.boletaDetalle}>harina = (9.900 − 3 · {miles(a)}) ÷ 2</Text>
      </View>
      <View style={styles.boleta}>
        <Text style={styles.boletaTitulo}>Jueves: 2 kg harina + 5 L aceite = $14.900</Text>
        <Text style={styles.boletaDetalle}>harina = (14.900 − 5 · {miles(a)}) ÷ 2</Text>
      </View>
      <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            <Line x1={20} y1={base} x2={ancho - 20} y2={base} stroke="#334155" strokeWidth={2} />
            {barra(ancho * 0.3, hL, 'harina según el lunes', C_A)}
            {barra(ancho * 0.7, hJ, 'harina según el jueves', C_B)}
            <SvgText x={ancho / 2} y={base - 40} fill={igual ? C_OK : C_ROJO} fontSize={28} fontWeight="bold" textAnchor="middle">
              {igual ? '=' : '≠'}
            </SvgText>
          </Svg>
        )}
      </View>
      {q.logrado ? (
        <Resultado texto="Aceite $2.500 y harina $1.200: el único par de precios que cumple las dos boletas a la vez. Eso es resolver un sistema 2×2" />
      ) : pregunta ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¡Las boletas cuadran! Despejaste la harina en las dos y las hiciste coincidir. ¿Cómo se llama ese método?</Text>
          <ListaOpciones opciones={OPC_METODO.map((o) => o.txt)} elegida={q.elegida} correcta={q.correcta} onElegir={q.elegir} />
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Precio del litro de aceite"
            valor={pesos(a)}
            color={C_K}
            onMenos={() => setI((x) => Math.max(0, x - 1))}
            onMas={() => setI((x) => Math.min(ACEITES.length - 1, x + 1))}
            menosDeshabilitado={i === 0}
            masDeshabilitado={i === ACEITES.length - 1}
            accesibleMenos="Bajar el precio del aceite"
            accesibleMas="Subir el precio del aceite"
          />
          <BotonMarca texto="Cerrar el pedido" icono="receipt-outline" onPress={cerrar} />
          <Text style={styles.estado}>Un kilo de harina tiene un solo precio: busca el aceite con el que las dos boletas dicen lo mismo.</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: el turno y el gas (inecuación con negativo) ────────────────────────────────

const GAS_INICIAL = 18;
const GAS_HORA = 2;
const RESERVA = 4;
const HORAS_MAX = 10;
const HORAS_OK = 7;

const OPC_SIGNO: readonly Opcion[] = [
  { txt: 'h ≥ 7', pista: 'Al dividir por un número negativo, la desigualdad se da vuelta. Compruébalo: con h = 8 quedarían 2 kg, bajo la reserva.' },
  { txt: 'h ≤ 7', pista: '' },
  { txt: 'h ≤ −7', pista: '−14 ÷ (−2) = +7: menos dividido por menos da más. Unas horas negativas no tendrían sentido.' },
];

/** Balón de gas que se vacía mientras se alarga el turno; la línea roja es la reserva. */
export function EscenaTurnoGas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [h, setH] = useState(acertado ? HORAS_OK : 3);
  const [pregunta, setPregunta] = useState(acertado);
  const ultimo = useSharedValue(acertado ? HORAS_OK : 3);
  const bloquearScroll = useBloqueoScroll();
  const q = usePregunta(OPC_SIGNO, acertado, onError, onCompletado);

  const queda = GAS_INICIAL - GAS_HORA * h;
  const cumple = queda >= RESERVA;
  const bloqueado = pregunta || q.logrado;

  const alto = 150;
  const balon = { x: 18, y: 18, w: 56, h: 112 };
  const nivel = (kg: number) => balon.y + balon.h - (Math.max(0, kg) / GAS_INICIAL) * balon.h;
  const xIni = balon.x + balon.w + 26;
  const paso = Math.max(14, (ancho - xIni - 14) / HORAS_MAX);
  const yTurno = 70;

  const mover = (v: number) => setH(v);
  const pan = Gesture.Pan()
    .minDistance(0)
    .enabled(!bloqueado)
    .onBegin((ev) => {
      scheduleOnRN(bloquearScroll, true);
      const v = Math.max(1, Math.min(HORAS_MAX, Math.round((ev.x - xIni) / paso)));
      if (v !== ultimo.get()) {
        ultimo.set(v);
        scheduleOnRN(mover, v);
      }
    })
    .onUpdate((ev) => {
      const v = Math.max(1, Math.min(HORAS_MAX, Math.round((ev.x - xIni) / paso)));
      if (v !== ultimo.get()) {
        ultimo.set(v);
        scheduleOnRN(mover, v);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const fijar = () => {
    if (bloqueado) return;
    if (!cumple) {
      onError(`Con ${h} horas quedan 18 − 2 · ${h} = ${queda} kg: bajo la reserva de 4 kg. Acorta el turno.`);
      return;
    }
    if (h < HORAS_OK) {
      onError(`Cumple: quedan ${queda} kg. Pero el carro puede atender más horas sin bajar de la reserva: busca el turno más largo.`);
      return;
    }
    setPregunta(true);
  };

  const xFin = xIni + h * paso;
  return (
    <Tarjeta logrado={q.logrado}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout} accessibilityLabel={`Turno de ${h} horas; quedan ${queda} kilos de gas.`}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                <Rect x={balon.x} y={balon.y} width={balon.w} height={balon.h} rx={18} fill="#1e293b" stroke="#64748b" strokeWidth={2} />
                {queda > 0 && (
                  <Rect x={balon.x + 3} y={nivel(queda)} width={balon.w - 6} height={balon.y + balon.h - nivel(queda) - 3} rx={14} fill={cumple ? C_A : C_ROJO} opacity={0.8} />
                )}
                <Line x1={balon.x - 6} y1={nivel(RESERVA)} x2={balon.x + balon.w + 6} y2={nivel(RESERVA)} stroke={C_ROJO} strokeWidth={2} strokeDasharray="4 3" />
                <SvgText x={balon.x + balon.w / 2} y={nivel(RESERVA) + 13} fill="#fecaca" fontSize={9.5} fontWeight="bold" textAnchor="middle">
                  reserva 4 kg
                </SvgText>
                <SvgText x={balon.x + balon.w / 2} y={balon.y - 5} fill={colors.textMuted} fontSize={10} fontWeight="bold" textAnchor="middle">
                  balón 18 kg
                </SvgText>
                {Array.from({ length: HORAS_MAX }, (_, k) => (
                  <Rect
                    key={k}
                    x={xIni + k * paso + 1.5}
                    y={yTurno - 13}
                    width={paso - 3}
                    height={26}
                    rx={5}
                    fill={k < h ? (GAS_INICIAL - GAS_HORA * (k + 1) >= RESERVA ? `${C_B}cc` : `${C_ROJO}cc`) : '#1e293b'}
                  />
                ))}
                {Array.from({ length: HORAS_MAX + 1 }, (_, k) => (
                  <SvgText key={`t${k}`} x={xIni + k * paso} y={yTurno + 30} fill={colors.textMuted} fontSize={9.5} fontWeight="bold" textAnchor="middle">
                    {k}
                  </SvgText>
                ))}
                {!bloqueado && (
                  <>
                    <Circle cx={xFin} cy={yTurno} r={16} fill={C_B} opacity={0.2} />
                    <Circle cx={xFin} cy={yTurno} r={8} fill={C_B} stroke="#ffffff" strokeWidth={2} />
                  </>
                )}
                <Etiqueta x={xIni + (HORAS_MAX * paso) / 2} y={yTurno - 34} texto={`turno de ${h} h`} color={C_B} ancho={ancho} alto={alto} grande />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={[styles.lectura, { color: cumple ? C_A : C_ROJO }]}>Quedan 18 − 2 · {h} = {queda} kg</Text>
      {q.logrado ? (
        <Resultado texto="18 − 2h ≥ 4 → −2h ≥ −14 → h ≤ 7. Al dividir por −2 el signo se dio vuelta: el turno puede durar hasta 7 horas" />
      ) : pregunta ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>Ahora con álgebra: 18 − 2h ≥ 4 → −2h ≥ −14. ¿Qué queda al dividir por −2?</Text>
          <ListaOpciones opciones={OPC_SIGNO.map((o) => o.txt)} elegida={q.elegida} correcta={q.correcta} onElegir={q.elegir} />
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Horas de turno"
            valor={`${h} h`}
            color={C_B}
            onMenos={() => setH((x) => Math.max(1, x - 1))}
            onMas={() => setH((x) => Math.min(HORAS_MAX, x + 1))}
            menosDeshabilitado={h === 1}
            masDeshabilitado={h === HORAS_MAX}
            accesibleMenos="Acortar el turno"
            accesibleMas="Alargar el turno"
          />
          <BotonMarca texto="Fijar el turno" icono="time-outline" onPress={fijar} />
          <Text style={styles.estado}>El balón gasta 2 kg por hora y siempre deben quedar al menos 4 kg. Busca el turno más largo.</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: el precio que más conviene (vértice de la parábola) ────────────────────────

const PRECIOS = [500, 600, 700, 800, 900, 1000, 1100];
const PRECIO_OK = 900;
const ventasA = (p: number) => 110 - (10 * (p - PRECIO)) / 100;
const gananciaA = (p: number) => (p - COSTO_U) * ventasA(p) - FIJO;

const OPC_FORMA: readonly Opcion[] = [
  { txt: 'Una recta que sube', pista: 'Una recta subiría (o bajaría) siempre. Aquí la ganancia sube, llega a un máximo y después baja.' },
  { txt: 'Una curva exponencial', pista: 'La exponencial no se da vuelta: crece o decrece siempre. Esta sube y después baja.' },
  { txt: 'Una parábola que abre hacia abajo: lo mejor está en el vértice', pista: '' },
];

/** Etiqueta de precio que se arrastra por un riel; cada precio visitado deja su punto de ganancia en el gráfico. */
export function EscenaPrecioHuella({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [i, setI] = useState(acertado ? PRECIOS.indexOf(PRECIO_OK) : 0);
  const [vistos, setVistos] = useState<boolean[]>(PRECIOS.map((_, k) => acertado || k === 0));
  const [pregunta, setPregunta] = useState(acertado);
  const ultimo = useSharedValue(acertado ? PRECIOS.indexOf(PRECIO_OK) : 0);
  const bloquearScroll = useBloqueoScroll();
  const q = usePregunta(OPC_FORMA, acertado, onError, onCompletado);
  const bloqueado = pregunta || q.logrado;

  const p = PRECIOS[i] ?? PRECIO;
  const v = ventasA(p);
  const g = gananciaA(p);

  const ir = (k: number) => {
    setI(k);
    setVistos((l) => l.map((x, j) => (j === k ? true : x)));
  };

  const alto = 190;
  const izq = 44;
  const der = 18;
  const arriba = 22;
  const abajo = 150;
  const px = (k: number) => izq + (k * (ancho - izq - der)) / (PRECIOS.length - 1);
  const py = (gan: number) => abajo - (gan / 40000) * (abajo - arriba);

  const pan = Gesture.Pan()
    .minDistance(0)
    .enabled(!bloqueado)
    .onBegin((ev) => {
      scheduleOnRN(bloquearScroll, true);
      const k = Math.max(0, Math.min(PRECIOS.length - 1, Math.round(((ev.x - izq) / (ancho - izq - der)) * (PRECIOS.length - 1))));
      if (k !== ultimo.get()) {
        ultimo.set(k);
        scheduleOnRN(ir, k);
      }
    })
    .onUpdate((ev) => {
      const k = Math.max(0, Math.min(PRECIOS.length - 1, Math.round(((ev.x - izq) / (ancho - izq - der)) * (PRECIOS.length - 1))));
      if (k !== ultimo.get()) {
        ultimo.set(k);
        scheduleOnRN(ir, k);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const fijar = () => {
    if (bloqueado) return;
    if (p < PRECIO_OK) {
      onError(`Con ${pesos(p)} ganas ${pesos(g)}. Mira los puntos: ¿la ganancia sigue subiendo si pruebas precios más altos?`);
      return;
    }
    if (p > PRECIO_OK) {
      onError(`Con ${pesos(p)} ganas ${pesos(g)}: al subir tanto, pierdes demasiados clientes. Busca dónde la curva deja de subir.`);
      return;
    }
    setPregunta(true);
  };

  return (
    <Tarjeta logrado={q.logrado}>
      <EtiquetaSimulacion texto="Simulación educativa · a $500 vendes 110 al día; cada $100 más, 10 ventas menos" />
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout} accessibilityLabel={`Precio ${pesos(p)}: vendes ${v} y ganas ${pesos(g)}.`}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                {[0, 10000, 20000, 30000, 40000].map((y) => (
                  <G key={y}>
                    <Line x1={izq} y1={py(y)} x2={ancho - der} y2={py(y)} stroke="#1e293b" strokeWidth={1} />
                    <SvgText x={izq - 5} y={py(y) + 3.5} fill={colors.textMuted} fontSize={9.5} fontWeight="bold" textAnchor="end">
                      {y === 0 ? '0' : `${y / 1000}k`}
                    </SvgText>
                  </G>
                ))}
                <Line x1={px(i)} y1={arriba - 6} x2={px(i)} y2={abajo} stroke={C_A} strokeWidth={1.5} strokeDasharray="3 4" />
                {PRECIOS.map((pr, k) =>
                  vistos[k] ? <Circle key={pr} cx={px(k)} cy={py(gananciaA(pr))} r={k === i ? 7 : 5} fill={q.logrado && pr === PRECIO_OK ? C_OK : C_K} stroke="#ffffff" strokeWidth={k === i ? 2 : 1} /> : null,
                )}
                {PRECIOS.map((pr, k) => (
                  <SvgText key={`x${pr}`} x={px(k)} y={abajo + 14} fill={k === i ? C_A : colors.textMuted} fontSize={9.5} fontWeight="bold" textAnchor="middle">
                    {pr}
                  </SvgText>
                ))}
                {!bloqueado && (
                  <G>
                    <Rect x={px(i) - 24} y={abajo + 20} width={48} height={18} rx={6} fill={C_A} />
                    <SvgText x={px(i)} y={abajo + 33} fill="#0f172a" fontSize={11} fontWeight="bold" textAnchor="middle">
                      {pesos(p)}
                    </SvgText>
                  </G>
                )}
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={styles.lecturaChica}>
        Precio {pesos(p)} · vendes {v} · ganancia ({miles(p)} − 200) · {v} − 12.000 = <Text style={{ color: C_K }}>{pesos(g)}</Text>
      </Text>
      {q.logrado ? (
        <Resultado texto="Con $900 ganas $37.000, lo máximo. $800 y $1.000 dan lo mismo ($36.000): el vértice queda justo al medio, por la simetría de la parábola" />
      ) : pregunta ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¡Ese es el mejor precio! ¿Qué forma tienen los puntos de la ganancia?</Text>
          <ListaOpciones opciones={OPC_FORMA.map((o) => o.txt)} elegida={q.elegida} correcta={q.correcta} onElegir={q.elegir} />
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Precio de la sopaipilla"
            valor={pesos(p)}
            color={C_A}
            onMenos={() => ir(Math.max(0, i - 1))}
            onMas={() => ir(Math.min(PRECIOS.length - 1, i + 1))}
            menosDeshabilitado={i === 0}
            masDeshabilitado={i === PRECIOS.length - 1}
            accesibleMenos="Bajar el precio"
            accesibleMas="Subir el precio"
          />
          <BotonMarca texto="Fijar el precio" icono="pricetag-outline" onPress={fijar} />
          <Text style={styles.estado}>Arrastra la etiqueta: cada precio que pruebas deja su punto. Busca el que deja más ganancia.</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Pizarras de los pasos numéricos ────────────────────────────────────────────────────

function Marco({ onLayout, pie, resuelto, children }: { onLayout: (e: LayoutChangeEvent) => void; pie: string; resuelto: boolean; children: ReactNode }) {
  return (
    <View style={styles.contenedor} onLayout={onLayout}>
      {children}
      <Text style={[styles.pie, resuelto && { color: '#86efac' }]}>{pie}</Text>
    </View>
  );
}

function useAcierto(resuelto: boolean) {
  const r = useSharedValue(resuelto ? 1 : 0);
  useEffect(() => {
    r.set(withTiming(resuelto ? 1 : 0, { duration: 900, easing: EASE, reduceMotion: RM }));
  }, [r, resuelto]);
  return r;
}

const MESES = [30, 90, 270, 810, 2430];

/** Tu turno · seguidores: barras de los meses 0 a 3 (× 3 cada mes); la del mes 4 aparece al acertar. */
export function VisualSeguidoresMeses({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const alto = 170;
  const base = 140;
  const maxH = 110;
  const w = Math.max(28, Math.min(48, (ancho - 60) / MESES.length - 10));
  const sep = (ancho - MESES.length * w) / (MESES.length + 1);
  const x = (k: number) => sep + k * (w + sep);
  const hb = (n: number) => Math.max(3, (n / 2430) * maxH);
  const ultima = useAnimatedProps(() => ({ height: hb(2430) * r.get(), y: base - hb(2430) * r.get() }));
  const si = useAnimatedProps(() => ({ opacity: r.get() }));
  const no = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  return (
    <Marco onLayout={onLayout} resuelto={resuelto} pie={resuelto ? '30 · 3⁴ = 30 · 81 = 2.430 seguidores' : 'Cada mes los seguidores se multiplican por 3. ¿Y en el mes 4?'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Line x1={8} y1={base} x2={ancho - 8} y2={base} stroke="#334155" strokeWidth={2} />
          {MESES.slice(0, 4).map((n, k) => (
            <G key={k}>
              <Rect x={x(k)} y={base - hb(n)} width={w} height={hb(n)} rx={5} fill={C_K} opacity={0.85} />
              <Etiqueta x={x(k) + w / 2} y={base - hb(n) - 10} texto={miles(n)} color={C_K} ancho={ancho} alto={alto} />
            </G>
          ))}
          <Rect x={x(4)} y={base - maxH} width={w} height={maxH} rx={5} fill="none" stroke="#475569" strokeWidth={1.5} strokeDasharray="4 4" />
          <AnimatedRect x={x(4)} width={w} rx={5} animatedProps={ultima} fill={C_OK} opacity={0.85} />
          <AnimatedG animatedProps={no}>
            <Etiqueta x={x(4) + w / 2} y={base - maxH / 2} texto="?" color={C_B} ancho={ancho} alto={alto} grande />
          </AnimatedG>
          <AnimatedG animatedProps={si}>
            <Etiqueta x={x(4) + w / 2} y={base - maxH - 10} texto="2.430" color={C_OK} ancho={ancho} alto={alto} grande />
          </AnimatedG>
          {MESES.map((_, k) => (
            <SvgText key={`m${k}`} x={x(k) + w / 2} y={base + 16} fill={colors.textMuted} fontSize={10.5} fontWeight="bold" textAnchor="middle">
              mes {k}
            </SvgText>
          ))}
        </Svg>
      )}
    </Marco>
  );
}

/** Desafío (sobrio): la ganancia del día frente a la meta de «más de $30.000». */
export function VisualMetaGanancia({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const alto = 150;
  const suelo = 120;
  const yMeta = 50;
  const xBarra = Math.max(110, ancho * 0.55);
  const barra = useAnimatedProps(() => ({ height: (suelo - yMeta + 6) * r.get(), y: suelo - (suelo - yMeta + 6) * r.get() }));
  const si = useAnimatedProps(() => ({ opacity: r.get() }));
  const no = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '300n − 15.000 > 30.000 → n > 150 → mínimo 151 (gana $30.300)' : 'Costo $200, precio $500, permiso $15.000. ¿Cuántas para ganar más de $30.000?'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Line x1={0} y1={suelo} x2={ancho} y2={suelo} stroke="#334155" strokeWidth={2} />
          <Carro x={14} y={suelo} s={0.9} />
          <Line x1={xBarra - 50} y1={yMeta} x2={ancho - 10} y2={yMeta} stroke={C_B} strokeWidth={2} strokeDasharray="5 4" />
          <Etiqueta x={xBarra + 20} y={yMeta - 12} texto="meta: más de $30.000" color={C_B} ancho={ancho} alto={alto} />
          <Rect x={xBarra - 20} y={yMeta} width={40} height={suelo - yMeta} rx={5} fill="none" stroke="#475569" strokeWidth={1.5} strokeDasharray="4 4" />
          <AnimatedRect x={xBarra - 20} width={40} rx={5} animatedProps={barra} fill={C_OK} opacity={0.85} />
          <AnimatedG animatedProps={no}>
            <Etiqueta x={xBarra} y={suelo + 16} texto="n = ?" color={C_K} ancho={ancho} alto={alto} grande />
          </AnimatedG>
          <AnimatedG animatedProps={si}>
            <Etiqueta x={xBarra} y={suelo + 16} texto="n = 151" color={C_OK} ancho={ancho} alto={alto} grande />
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

// ─── Cierre: el carro abre ──────────────────────────────────────────────────────────────

const HERRAMIENTAS = [
  { txt: 'Ecuación', color: C_B },
  { txt: 'Expresión y signos', color: '#f472b6' },
  { txt: 'Sistema 2×2', color: C_A },
  { txt: 'Inecuación', color: C_ROJO },
  { txt: 'Parábola y vértice', color: C_K },
  { txt: 'Exponencial', color: C_OK },
];

function ClienteLlega({ destino, suelo, retraso, ancho }: { destino: number; suelo: number; retraso: number; ancho: number }) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(withDelay(retraso, withTiming(1, { duration: 900, easing: Easing.out(Easing.quad), reduceMotion: RM })));
  }, [v, retraso]);
  const cuerpo = useAnimatedProps(() => ({ x: ancho + 10 + (destino - ancho - 10) * v.get() - 3.5 }));
  const cabeza = useAnimatedProps(() => ({ cx: ancho + 10 + (destino - ancho - 10) * v.get() }));
  return (
    <G>
      <AnimatedRect y={suelo - 15} width={7} height={13} rx={3.5} animatedProps={cuerpo} fill="#cbd5e1" />
      <AnimatedCircle cy={suelo - 19} r={3.6} animatedProps={cabeza} fill="#cbd5e1" />
    </G>
  );
}

/** Gráfico de cierre de L18: el carro abre, llega la fila de clientes y aparecen las herramientas del eje. */
export function GraficoCarroAbierto() {
  const [ancho, onLayout] = useAncho();
  const alto = 140;
  const suelo = 118;
  const s = 1.25;
  return (
    <View style={styles.contenedor}>
      <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            <Line x1={0} y1={suelo} x2={ancho} y2={suelo} stroke="#334155" strokeWidth={2} />
            <Carro x={16} y={suelo} s={s} abierto />
            {Array.from({ length: 6 }, (_, k) => (
              <ClienteLlega key={k} destino={16 + 70 * s + 22 + k * 20} suelo={suelo} retraso={500 + k * 220} ancho={ancho} />
            ))}
          </Svg>
        )}
        <Animated.View entering={FadeIn.duration(400).delay(1700).reduceMotion(RM)} style={styles.sello} pointerEvents="none">
          <Text style={styles.selloTxt}>¡ABIERTO!</Text>
        </Animated.View>
      </View>
      <View style={styles.chips}>
        {HERRAMIENTAS.map((h, k) => (
          <Animated.View
            key={h.txt}
            entering={FadeInUp.duration(380)
              .delay(300 + k * 130)
              .reduceMotion(RM)}
            style={[styles.chip, { borderColor: `${h.color}88` }]}>
            <Text style={[styles.chipTxt, { color: h.color }]}>{h.txt}</Text>
          </Animated.View>
        ))}
      </View>
      <Animated.Text entering={FadeIn.duration(300).delay(1100).reduceMotion(RM)} style={styles.trampa}>
        Antes de calcular, traduce: ¿qué es la x? Y cuida los signos: −(a + b) = −a − b, y al dividir por un negativo la desigualdad se da vuelta.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 10 },
  controles: { gap: 10 },
  lienzo: { width: '100%', borderRadius: 16, backgroundColor: LIENZO, overflow: 'hidden' },
  fila: { flexDirection: 'row', gap: 6 },
  filaCentro: { alignItems: 'center', gap: 6 },
  medida: { flex: 1, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 2, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: LIENZO },
  medidaEtq: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  medidaNum: { fontSize: 17, fontWeight: '900' },
  medidaMeta: { color: colors.textMuted, fontSize: 10.5, fontWeight: '700', textAlign: 'center' },
  lectura: { fontSize: 22, fontWeight: '900', textAlign: 'center' },
  lecturaChica: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '800', textAlign: 'center' },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  pizarra: { alignItems: 'center', gap: 4, paddingVertical: 14, paddingHorizontal: 10, borderRadius: 14, backgroundColor: '#14301f', borderWidth: 3, borderColor: '#78350f' },
  pizarraEtq: { color: '#bbf7d0', fontSize: 12.5, fontWeight: '800' },
  pizarraExpr: { color: '#ffffff', fontSize: 22, fontWeight: '900', textAlign: 'center' },
  ficha: {
    minHeight: 44,
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: C_B,
    borderBottomWidth: 3,
    borderBottomColor: '#b45309',
    borderTopWidth: 1,
    borderTopColor: '#fde68a',
  },
  fichaArriba: { shadowColor: C_B, shadowOpacity: 0.6, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 8 },
  fichaTxt: { color: '#1c1917', fontSize: 17, fontWeight: '900' },
  fichaNota: { color: colors.textMuted, fontSize: 12.5, fontWeight: '700' },
  servilleta: { gap: 2, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#f8fafc', borderWidth: 1.5, borderColor: '#cbd5e1' },
  servilletaDestino: { borderColor: C_B, borderStyle: 'dashed', borderWidth: 2.5 },
  servilletaSocio: { color: '#64748b', fontSize: 12, fontWeight: '800' },
  servilletaExpr: { color: '#0f172a', fontSize: 17, fontWeight: '900' },
  servilletaPrueba: { fontSize: 13, fontWeight: '900' },
  boleta: { gap: 3, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: '#334155', backgroundColor: LIENZO },
  boletaTitulo: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '900' },
  boletaDetalle: { color: C_K, fontSize: 13, fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5, backgroundColor: LIENZO },
  chipTxt: { fontSize: 12.5, fontWeight: '900' },
  sello: {
    position: 'absolute',
    right: 12,
    top: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: C_OK,
    backgroundColor: 'rgba(11,16,32,0.85)',
    transform: [{ rotate: '-8deg' }],
  },
  selloTxt: { color: C_OK, fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  lista: { gap: 8 },
  opcion: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5 },
  opcionTxt: { color: colors.textSecondary, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
