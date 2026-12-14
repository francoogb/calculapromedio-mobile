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
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L47 (Relaciones métricas en la circunferencia). Mecánicas propias: un vértice que
 * recorre el borde sin que cambie el ángulo, una linterna que sube por un riel desde el centro y
 * achica su haz a la mitad al tocar el borde, el cruce de dos rectas que entra y sale del círculo
 * (los arcos cambian y el ángulo no) y rectángulos de cuadritos que se estiran hasta igualar el
 * producto de los trozos de cuerdas y secantes.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_C = '#f472b6';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const C_BORDE = '#475569';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.77, 0, 0.175, 1);

const AnimatedG = Animated.createAnimatedComponent(G);

type Punto = { x: number; y: number };

const rad = (g: number) => (g * Math.PI) / 180;
const dir = (g: number): Punto => ({ x: Math.cos(rad(g)), y: Math.sin(rad(g)) });
const mas = (a: Punto, b: Punto, k = 1): Punto => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const medio = (a: Punto, b: Punto): Punto => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const espejoX = (p: Punto): Punto => ({ x: -p.x, y: p.y });

/** Ángulo en V entre las direcciones hacia A y hacia B, en grados. */
function anguloEn(v: Punto, a: Punto, b: Punto) {
  const ax = a.x - v.x;
  const ay = a.y - v.y;
  const bx = b.x - v.x;
  const by = b.y - v.y;
  const c = (ax * bx + ay * by) / ((Math.hypot(ax, ay) || 1) * (Math.hypot(bx, by) || 1));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

/** Arco de g1 a g2 en sentido antihorario, en pantalla (centro c, radio r en px). Sin el «M» inicial si `continuar`. */
function arcoPath(c: Punto, r: number, g1: number, g2: number, continuar = false) {
  const barrido = (((g2 - g1) % 360) + 360) % 360;
  const s = { x: c.x + r * Math.cos(rad(g1)), y: c.y - r * Math.sin(rad(g1)) };
  const e = { x: c.x + r * Math.cos(rad(g2)), y: c.y - r * Math.sin(rad(g2)) };
  return `${continuar ? 'L' : 'M'} ${s.x} ${s.y} A ${r} ${r} 0 ${barrido > 180 ? 1 : 0} 0 ${e.x} ${e.y}`;
}

/** Cuña del ángulo en el vértice v (todo en pantalla) entre las direcciones hacia a y hacia b. */
function cunaPath(v: Punto, a: Punto, b: Punto, r: number) {
  const la = Math.hypot(a.x - v.x, a.y - v.y) || 1;
  const lb = Math.hypot(b.x - v.x, b.y - v.y) || 1;
  const s = { x: v.x + ((a.x - v.x) / la) * r, y: v.y + ((a.y - v.y) / la) * r };
  const e = { x: v.x + ((b.x - v.x) / lb) * r, y: v.y + ((b.y - v.y) / lb) * r };
  const cruz = (a.x - v.x) * (b.y - v.y) - (a.y - v.y) * (b.x - v.x);
  return `M ${v.x} ${v.y} L ${s.x} ${s.y} A ${r} ${r} 0 0 ${cruz > 0 ? 1 : 0} ${e.x} ${e.y} Z`;
}

/** Punto sobre la bisectriz de la cuña, a `r` px del vértice (para poner la medida del ángulo). */
function enBisectriz(v: Punto, a: Punto, b: Punto, r: number): Punto {
  const la = Math.hypot(a.x - v.x, a.y - v.y) || 1;
  const lb = Math.hypot(b.x - v.x, b.y - v.y) || 1;
  const sx = (a.x - v.x) / la + (b.x - v.x) / lb;
  const sy = (a.y - v.y) / la + (b.y - v.y) / lb;
  const n = Math.hypot(sx, sy);
  if (n < 1e-6) return { x: v.x, y: v.y + r };
  return { x: v.x + (sx / n) * r, y: v.y + (sy / n) * r };
}

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

/** Etiqueta con fondo del lienzo (para que ninguna línea cruce el texto), centrada en (x, y) y sin salirse. */
function Etiqueta({
  x,
  y,
  texto,
  color,
  ancho,
  alto,
  grande = false,
}: {
  x: number;
  y: number;
  texto: string;
  color: string;
  ancho: number;
  alto: number;
  grande?: boolean;
}) {
  const w = texto.length * (grande ? 7.6 : 6.6) + 8;
  const h = grande ? 19 : 16;
  const cx = Math.max(w / 2 + 2, Math.min(ancho - w / 2 - 2, x));
  const cy = Math.max(h / 2 + 2, Math.min(alto - h / 2 - 2, y));
  return (
    <G>
      <Rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={5} fill={LIENZO} opacity={0.92} />
      <SvgText x={cx} y={cy + (grande ? 4.5 : 4)} fill={color} fontSize={grande ? 13 : 11.5} fontWeight="bold" textAnchor="middle">
        {texto}
      </SvgText>
    </G>
  );
}

/** Lista vertical de opciones (las fórmulas no caben lado a lado en un teléfono). */
function ListaOpciones({
  opciones,
  elegida,
  correcta,
  onElegir,
}: {
  opciones: string[];
  elegida: number | null;
  correcta: number;
  onElegir: (i: number) => void;
}) {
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
            style={({ pressed }) => [
              styles.opcion,
              { borderColor: color, backgroundColor: sel ? `${color}22` : 'transparent' },
              { transform: [{ scale: pressed ? 0.98 : 1 }] },
            ]}>
            <Text style={[styles.opcionTxt, sel && { color: '#ffffff' }]}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Intro: el vértice recorre el borde ─────────────────────────────────────────────────

const INTRO_A = 210;
const INTRO_B = 330;
const ZONAS_INTRO = [
  { nombre: 'Izquierda', min: 130, max: 190 },
  { nombre: 'Arriba', min: 65, max: 115 },
  { nombre: 'Derecha', min: -10, max: 50 },
];
const zonaIntro = (g: number) => ZONAS_INTRO.findIndex((z) => g >= z.min && g <= z.max);

/** Fase Descubrir: P recorre el borde y el ángulo sobre el arco AB no cambia; en el centro, se duplica. */
export function EscenaVerticeBorde({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [g, setG] = useState(90);
  const [visitadas, setVisitadas] = useState<number[]>([1]);
  const [centro, setCentro] = useState(false);
  const inicio = useSharedValue(0);
  const ultimo = useSharedValue(90);
  const bloquearScroll = useBloqueoScroll();

  const listo = visitadas.length === ZONAS_INTRO.length;
  const R = Math.max(60, Math.min(ancho * 0.36, 122));
  const c = { x: ancho / 2, y: R + 30 };
  const alto = 2 * R + 62;
  const scr = (p: Punto) => ({ x: c.x + p.x * R, y: c.y - p.y * R });

  const mover = (nuevo: number) => {
    setG(nuevo);
    const z = zonaIntro(nuevo);
    if (z >= 0) setVisitadas((v) => (v.includes(z) ? v : [...v, z]));
  };
  const pan = Gesture.Pan()
    .minDistance(0)
    .enabled(!centro)
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set(0);
      let a = (Math.atan2(c.y - e.y, e.x - c.x) * 180) / Math.PI;
      if (a < -90) a += 360;
      const k = Math.max(-10, Math.min(190, Math.round(a / 5) * 5));
      if (k !== ultimo.get()) {
        ultimo.set(k);
        scheduleOnRN(mover, k);
      }
    })
    .onUpdate((e) => {
      let a = (Math.atan2(c.y - e.y, e.x - c.x) * 180) / Math.PI;
      if (a < -90) a += 360;
      const k = Math.max(-10, Math.min(190, Math.round(a / 5) * 5));
      if (k !== ultimo.get()) {
        ultimo.set(k);
        scheduleOnRN(mover, k);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
    });

  const irAlCentro = () => {
    setCentro(true);
    onMeta();
  };

  const A = dir(INTRO_A);
  const B = dir(INTRO_B);
  const P = dir(g);
  const sA = scr(A);
  const sB = scr(B);
  const sP = scr(P);
  const sO = scr({ x: 0, y: 0 });
  const angP = Math.round(anguloEn(P, A, B));
  const angO = Math.round(anguloEn({ x: 0, y: 0 }, A, B));
  const etiP = enBisectriz(sP, sA, sB, 36);
  const etiO = enBisectriz(sO, sA, sB, 30);

  return (
    <Tarjeta logrado={centro}>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                <Circle cx={c.x} cy={c.y} r={R} fill="none" stroke={C_BORDE} strokeWidth={2} />
                <Path d={arcoPath(c, R, INTRO_A, INTRO_B)} fill="none" stroke={C_A} strokeWidth={6} strokeLinecap="round" />
                <G opacity={centro ? 0.35 : 1}>
                  <Path d={cunaPath(sP, sA, sB, 24)} fill={`${C_B}44`} stroke={C_B} strokeWidth={1.5} />
                  <Line x1={sP.x} y1={sP.y} x2={sA.x} y2={sA.y} stroke={C_B} strokeWidth={2.5} />
                  <Line x1={sP.x} y1={sP.y} x2={sB.x} y2={sB.y} stroke={C_B} strokeWidth={2.5} />
                </G>
                {centro && (
                  <>
                    <Path d={cunaPath(sO, sA, sB, 20)} fill={`${C_C}44`} stroke={C_C} strokeWidth={1.5} />
                    <Line x1={sO.x} y1={sO.y} x2={sA.x} y2={sA.y} stroke={C_C} strokeWidth={2.5} />
                    <Line x1={sO.x} y1={sO.y} x2={sB.x} y2={sB.y} stroke={C_C} strokeWidth={2.5} />
                    <Etiqueta {...etiO} texto={`${angO}°`} color={C_C} ancho={ancho} alto={alto} grande />
                  </>
                )}
                <Circle cx={sO.x} cy={sO.y} r={3.5} fill={centro ? C_C : C_BORDE} />
                {!centro && <Etiqueta {...etiP} texto={`${angP}°`} color={C_B} ancho={ancho} alto={alto} grande />}
                <Circle cx={sA.x} cy={sA.y} r={4.5} fill="#ffffff" />
                <Circle cx={sB.x} cy={sB.y} r={4.5} fill="#ffffff" />
                <Etiqueta {...scr(mas({ x: 0, y: 0 }, A, 1.14))} texto="A" color="#e2e8f0" ancho={ancho} alto={alto} />
                <Etiqueta {...scr(mas({ x: 0, y: 0 }, B, 1.14))} texto="B" color="#e2e8f0" ancho={ancho} alto={alto} />
                <Etiqueta x={c.x} y={c.y + R + 18} texto="arco AB = 120°" color={C_A} ancho={ancho} alto={alto} />
                <Circle cx={sP.x} cy={sP.y} r={18} fill={C_B} opacity={0.18} />
                <Circle cx={sP.x} cy={sP.y} r={9} fill={C_B} stroke="#ffffff" strokeWidth={2} />
                <Etiqueta {...scr(mas({ x: 0, y: 0 }, P, 1.2))} texto="P" color={C_B} ancho={ancho} alto={alto} />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={[styles.lectura, { color: centro ? C_C : C_B }]}>{centro ? `∠AOB = ${angO}°` : `∠APB = ${angP}°`}</Text>
      {!centro && (
        <View style={styles.chips}>
          {ZONAS_INTRO.map((z, i) => {
            const ok = visitadas.includes(i);
            return (
              <View key={z.nombre} style={[styles.chip, { borderColor: ok ? C_OK : '#334155' }]}>
                <Text style={[styles.chipTxt, { color: ok ? C_OK : colors.textMuted }]}>{ok ? `${z.nombre}: 60° ✓` : z.nombre}</Text>
              </View>
            );
          })}
        </View>
      )}
      {centro ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>
          En el centro mide 120°, igual que el arco. Sobre la circunferencia medía 60°: justo la mitad.
        </Text>
      ) : listo ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.estado}>En los tres lugares mide 60°. ¿Y si el vértice estuviera en el centro?</Text>
          <BotonMarca texto="Pon el vértice en el centro" icono="locate-outline" onPress={irAlCentro} />
        </Animated.View>
      ) : (
        <Text style={styles.estado}>Arrastra P por la circunferencia: llévalo a la izquierda y a la derecha. ¿Cambia el ángulo?</Text>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: la linterna (central vs inscrito) ──────────────────────────────────────────

const RONDAS_LINTERNA = [
  { a: 220, b: 320, arco: 100, meta: 100, txt: 'Ilumina el arco AB con un ángulo de 100°' },
  { a: 220, b: 320, arco: 100, meta: 50, txt: 'Ahora ilumina el mismo arco con un ángulo de 50°' },
  { a: 180, b: 360, arco: 180, meta: 90, txt: 'AB es un diámetro: el arco mide 180°. Ilumínalo con 90°' },
];
/** La linterna sube por un riel: parada k está a k/10 del radio sobre el centro (10 = el borde). */
const TOPE_RIEL = 14;
const BORDE_RIEL = 10;
const zonaRiel = (k: number) => (k === 0 ? 'Centro' : k < BORDE_RIEL ? 'Dentro' : k === BORDE_RIEL ? 'Borde' : 'Fuera');

function pistaLinterna(r: (typeof RONDAS_LINTERNA)[number], k: number, ang: number) {
  if (k === 0)
    return `En el centro el ángulo mide lo mismo que el arco (${r.arco}°). ${r.meta}° es la mitad: el vértice tiene que estar sobre la circunferencia.`;
  if (k < BORDE_RIEL)
    return `Ahí, dentro del círculo pero fuera del centro, mide ${ang}°: no es el arco ni su mitad. Prueba en el centro o justo en el borde.`;
  if (k === BORDE_RIEL)
    return `Sobre la circunferencia el ángulo mide la mitad del arco (${r.arco / 2}°). Para que mida lo mismo que el arco, el vértice va en el centro.`;
  return `Afuera de la circunferencia el haz se cierra todavía más (${ang}°). Vuelve hacia adentro.`;
}

/** Una linterna sube por un riel desde el centro: su haz ilumina el arco y el ángulo se mide en vivo. */
export function EscenaLinterna({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const ultima = RONDAS_LINTERNA.length - 1;
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [k, setK] = useState(acertado ? BORDE_RIEL : 5);
  const [aviso, setAviso] = useState('');
  const [logrado, setLogrado] = useState(acertado);
  const inicio = useSharedValue(0);
  const toque = useSharedValue(0);
  const ultimo = useSharedValue(-1);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (reloj.current) clearTimeout(reloj.current);
    },
    [],
  );
  const bloquearScroll = useBloqueoScroll();

  const r = RONDAS_LINTERNA[ronda] ?? RONDAS_LINTERNA[0];
  const R = Math.max(60, Math.min(ancho * 0.33, 112));
  const c = { x: ancho / 2, y: 1.4 * R + 26 };
  const alto = c.y + R + 34;
  const scr = (p: Punto) => ({ x: c.x + p.x * R, y: c.y - p.y * R });
  const paso = R / 10;
  const bloqueado = logrado || !!aviso;

  const mover = (nuevo: number) => setK(nuevo);
  const pan = Gesture.Pan()
    .activeOffsetY([-3, 3])
    .enabled(!bloqueado)
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set(k);
      toque.set(e.y);
    })
    .onUpdate((e) => {
      const n = Math.max(0, Math.min(TOPE_RIEL, Math.round(inicio.get() - (e.y - toque.get()) / paso)));
      if (n !== ultimo.get()) {
        ultimo.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onFinalize(() => {
      ultimo.set(-1);
      scheduleOnRN(bloquearScroll, false);
    });

  const V = { x: 0, y: k / 10 };
  const A = dir(r.a);
  const B = dir(r.b);
  const ang = Math.round(anguloEn(V, A, B));

  const fijar = () => {
    if (bloqueado) return;
    if (ang !== r.meta) {
      onError(pistaLinterna(r, k, ang));
      return;
    }
    if (ronda < ultima) {
      setAviso(
        ronda === 0
          ? '¡Eso! En el centro, el ángulo central mide lo mismo que el arco: 100°.'
          : '¡Eso! Sobre la circunferencia, el ángulo inscrito mide la mitad del arco: 50°.',
      );
      reloj.current = setTimeout(() => {
        setRonda((x) => x + 1);
        setK(5);
        setAviso('');
      }, 1900);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const sV = scr(V);
  const sA = scr(A);
  const sB = scr(B);
  const haz = `M ${sV.x} ${sV.y} ${arcoPath(c, R, r.a, r.b, true)} Z`;
  const tope = scr({ x: 0, y: TOPE_RIEL / 10 });

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>
        Ronda {ronda + 1} de {RONDAS_LINTERNA.length}: <Text style={{ color: C_B }}>{r.txt}</Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                <Path d={haz} fill={`${C_B}2E`} />
                <Circle cx={c.x} cy={c.y} r={R} fill="none" stroke={C_BORDE} strokeWidth={2} />
                <Path d={arcoPath(c, R, r.a, r.b)} fill="none" stroke={C_A} strokeWidth={6} strokeLinecap="round" />
                <Line x1={c.x} y1={c.y} x2={tope.x} y2={tope.y} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
                {Array.from({ length: TOPE_RIEL + 1 }, (_, i) => {
                  const q = scr({ x: 0, y: i / 10 });
                  const marca = i === 0 || i === BORDE_RIEL;
                  return <Line key={i} x1={q.x - (marca ? 9 : 4)} y1={q.y} x2={q.x + (marca ? 9 : 4)} y2={q.y} stroke={marca ? '#94a3b8' : '#334155'} strokeWidth={marca ? 2 : 1.5} />;
                })}
                <Line x1={sV.x} y1={sV.y} x2={sA.x} y2={sA.y} stroke={C_B} strokeWidth={2.5} />
                <Line x1={sV.x} y1={sV.y} x2={sB.x} y2={sB.y} stroke={C_B} strokeWidth={2.5} />
                {ang < 179 && <Path d={cunaPath(sV, sA, sB, 20)} fill={`${C_B}55`} stroke={C_B} strokeWidth={1.2} />}
                <Circle cx={sA.x} cy={sA.y} r={4.5} fill="#ffffff" />
                <Circle cx={sB.x} cy={sB.y} r={4.5} fill="#ffffff" />
                <Etiqueta {...scr(mas({ x: 0, y: 0 }, A, 1.14))} texto="A" color="#e2e8f0" ancho={ancho} alto={alto} />
                <Etiqueta {...scr(mas({ x: 0, y: 0 }, B, 1.14))} texto="B" color="#e2e8f0" ancho={ancho} alto={alto} />
                <Etiqueta x={c.x} y={c.y + R + 18} texto={`arco AB = ${r.arco}°`} color={C_A} ancho={ancho} alto={alto} />
                <Circle cx={sV.x} cy={sV.y} r={19} fill={C_B} opacity={0.2} />
                <Circle cx={sV.x} cy={sV.y} r={10} fill={C_B} stroke="#ffffff" strokeWidth={2} />
                <Etiqueta x={sV.x + 46} y={sV.y - 16} texto={`${ang}°`} color={C_B} ancho={ancho} alto={alto} grande />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={styles.consigna}>
        Ángulo de la linterna: <Text style={{ color: C_B }}>{ang}°</Text> · meta: {r.meta}°
      </Text>
      {logrado ? (
        <Resultado texto="Central = arco · Inscrito = arco ÷ 2 · Sobre un diámetro, el inscrito mide 90° (Tales)" />
      ) : aviso ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>{aviso}</Text>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Linterna"
            valor={zonaRiel(k)}
            color={C_B}
            onMenos={() => setK((x) => Math.max(0, x - 1))}
            onMas={() => setK((x) => Math.min(TOPE_RIEL, x + 1))}
            menosDeshabilitado={k === 0}
            masDeshabilitado={k === TOPE_RIEL}
            accesibleMenos="Bajar la linterna"
            accesibleMas="Subir la linterna"
          />
          <BotonMarca texto="Fijar la linterna aquí" icono="flashlight-outline" onPress={fijar} />
          <Text style={styles.estado}>Arrastra la linterna por el riel, desde el centro hasta fuera del círculo.</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: el cruce entra y sale del círculo ──────────────────────────────────────────

type Zona = 'centro' | 'dentro' | 'borde' | 'fuera';
/** Paradas del cruce V sobre el eje: el ángulo siempre mide 60°; los arcos a (abajo) y b (arriba) cambian. */
const PARADAS_CRUCE: { a: number; b: number; zona: Zona }[] = [
  { a: 60, b: 60, zona: 'centro' },
  { a: 80, b: 40, zona: 'dentro' },
  { a: 100, b: 20, zona: 'dentro' },
  { a: 120, b: 0, zona: 'borde' },
  { a: 140, b: 20, zona: 'fuera' },
  { a: 160, b: 40, zona: 'fuera' },
  { a: 180, b: 60, zona: 'fuera' },
];
const META_CRUCE: Zona[] = ['dentro', 'fuera'];
const ANGULO_CRUCE = 60;

/**
 * Dos rectas simétricas que se cruzan en V (sobre el eje vertical). Dentro: cuerdas de q1 (arriba,
 * derecha) a q2 (abajo, izquierda). Fuera: secantes que pasan por q1 (cerca) y q2 (lejos, derecha).
 */
function geometriaCruce(a: number, b: number, fuera: boolean) {
  const q1 = dir(90 - b / 2);
  const q2 = fuera ? dir(270 + a / 2) : dir(270 - a / 2);
  const s = Math.abs(q2.x - q1.x) < 1e-9 ? 0 : -q1.x / (q2.x - q1.x);
  const v = { x: 0, y: q1.y + s * (q2.y - q1.y) };
  return { v, q1, q2 };
}

function opcionesCruce(ronda: number, a: number, b: number) {
  return ronda === 0
    ? [
        { txt: `(${a} − ${b}) ÷ 2`, pista: `(${a} − ${b}) ÷ 2 = ${(a - b) / 2}°, no 60°. Con el vértice dentro, los dos arcos se suman.` },
        { txt: `(${a} + ${b}) ÷ 2`, pista: '' },
        { txt: `${a} + ${b}`, pista: `${a} + ${b} = ${a + b}°: es el doble del ángulo. Falta dividir por 2.` },
      ]
    : [
        { txt: `(${a} − ${b}) ÷ 2`, pista: '' },
        {
          txt: `(${a} + ${b}) ÷ 2`,
          pista: `(${a} + ${b}) ÷ 2 = ${(a + b) / 2}°, no 60°. Con el vértice afuera, los arcos se restan: el mayor menos el menor.`,
        },
        { txt: `${a} − ${b}`, pista: `${a} − ${b} = ${a - b}°: es el doble del ángulo. Falta dividir por 2.` },
      ];
}

/** El cruce de dos rectas se arrastra dentro y fuera del círculo: el ángulo no cambia, los arcos sí. */
export function EscenaCruceArcos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? 1 : 0);
  const [idx, setIdx] = useState(acertado ? 5 : 0);
  const [pregunta, setPregunta] = useState(acertado);
  const [elegida, setElegida] = useState<number | null>(acertado ? 0 : null);
  const [aviso, setAviso] = useState('');
  const [logrado, setLogrado] = useState(acertado);
  const inicio = useSharedValue(0);
  const toque = useSharedValue(0);
  const actual = useSharedValue(acertado ? 5 : 0);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (reloj.current) clearTimeout(reloj.current);
    },
    [],
  );
  const bloquearScroll = useBloqueoScroll();

  const R = Math.max(60, Math.min(ancho * 0.29, 100));
  const c = { x: ancho / 2, y: 1.75 * R + 26 };
  const alto = c.y + R + 34;
  const scr = (p: Punto) => ({ x: c.x + p.x * R, y: c.y - p.y * R });
  const paso = 0.3 * R;
  const parada = PARADAS_CRUCE[idx] ?? PARADAS_CRUCE[0];
  const meta = META_CRUCE[ronda] ?? 'dentro';

  const mover = (n: number) => setIdx(n);
  const soltar = (n: number) => {
    const p = PARADAS_CRUCE[n];
    if (p && p.zona === meta) setPregunta(true);
  };
  const pan = Gesture.Pan()
    .activeOffsetY([-3, 3])
    .enabled(!pregunta && !logrado)
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set(actual.get());
      toque.set(e.y);
    })
    .onUpdate((e) => {
      const n = Math.max(0, Math.min(PARADAS_CRUCE.length - 1, Math.round(inicio.get() - (e.y - toque.get()) / paso)));
      if (n !== actual.get()) {
        actual.set(n);
        scheduleOnRN(mover, n);
      }
    })
    .onFinalize(() => {
      scheduleOnRN(bloquearScroll, false);
      scheduleOnRN(soltar, actual.get());
    });

  const moverBoton = (n: number) => {
    if (pregunta || logrado) return;
    const m = Math.max(0, Math.min(PARADAS_CRUCE.length - 1, n));
    actual.set(m);
    setIdx(m);
    soltar(m);
  };

  const opciones = opcionesCruce(ronda, parada.a, parada.b);
  const correcta = opciones.findIndex((o) => !o.pista);
  const elegir = (i: number) => {
    if (logrado || aviso) return;
    const op = opciones[i];
    if (!op) return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    if (ronda === 0) {
      setAviso(`¡Correcto! Vértice dentro: (a + b) ÷ 2 = (${parada.a} + ${parada.b}) ÷ 2 = 60°.`);
      reloj.current = setTimeout(() => {
        setRonda(1);
        setPregunta(false);
        setElegida(null);
        setAviso('');
      }, 1900);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const fuera = parada.zona === 'fuera';
  const { v, q1, q2 } = geometriaCruce(parada.a, parada.b, fuera);
  const sV = scr(v);
  const s1 = scr(q1);
  const s2 = scr(q2);
  const m1 = scr(espejoX(q1));
  const m2 = scr(espejoX(q2));
  const etiAng = enBisectriz(sV, s2, m2, 30);
  const etiB = scr(mas({ x: 0, y: 0 }, dir(90 + parada.b / 2 + 26), 1.17));

  const estado =
    parada.zona === 'centro'
      ? 'V está en el centro: es un ángulo central y mide lo mismo que su arco (60°).'
      : parada.zona === 'borde'
        ? `V está sobre la circunferencia: es un ángulo inscrito, mide la mitad del arco (${parada.a} ÷ 2).`
        : parada.zona === meta
          ? ''
          : meta === 'dentro'
            ? 'Esta ronda es con V dentro del círculo, sin ser el centro.'
            : 'Ahora saca V fuera del círculo.';

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>
        Ronda {ronda + 1} de 2: <Text style={{ color: C_K }}>{meta === 'dentro' ? 'deja el cruce V dentro del círculo' : 'saca el cruce V fuera del círculo'}</Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                <Line x1={c.x} y1={c.y} x2={c.x} y2={scr({ x: 0, y: 1.85 }).y} stroke="#1e293b" strokeWidth={4} strokeLinecap="round" />
                <Circle cx={c.x} cy={c.y} r={R} fill="none" stroke={C_BORDE} strokeWidth={2} />
                <Path d={arcoPath(c, R, 270 - parada.a / 2, 270 + parada.a / 2)} fill="none" stroke={C_A} strokeWidth={6} strokeLinecap="round" />
                {parada.b > 0 && (
                  <Path d={arcoPath(c, R, 90 - parada.b / 2, 90 + parada.b / 2)} fill="none" stroke={C_B} strokeWidth={6} strokeLinecap="round" />
                )}
                {fuera ? (
                  <>
                    <Line x1={sV.x} y1={sV.y} x2={s2.x} y2={s2.y} stroke={C_K} strokeWidth={2.5} />
                    <Line x1={sV.x} y1={sV.y} x2={m2.x} y2={m2.y} stroke={C_K} strokeWidth={2.5} />
                  </>
                ) : (
                  <>
                    <Line x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y} stroke={C_K} strokeWidth={2.5} />
                    <Line x1={m1.x} y1={m1.y} x2={m2.x} y2={m2.y} stroke={C_K} strokeWidth={2.5} />
                  </>
                )}
                <Path d={cunaPath(sV, s2, m2, 22)} fill={`${C_K}55`} stroke={C_K} strokeWidth={1.2} />
                {!fuera && parada.b > 0 && <Path d={cunaPath(sV, s1, m1, 22)} fill={`${C_K}2A`} stroke={C_K} strokeWidth={1} />}
                {[s1, s2, m1, m2].map((q, i) => (
                  <Circle key={i} cx={q.x} cy={q.y} r={4} fill="#ffffff" />
                ))}
                <Etiqueta x={c.x} y={c.y + R + 18} texto={`a = ${parada.a}°`} color={C_A} ancho={ancho} alto={alto} />
                {parada.b > 0 && <Etiqueta {...etiB} texto={`b = ${parada.b}°`} color={C_B} ancho={ancho} alto={alto} />}
                <Etiqueta {...etiAng} texto={`${ANGULO_CRUCE}°`} color={C_K} ancho={ancho} alto={alto} />
                <Circle cx={sV.x} cy={sV.y} r={18} fill={C_K} opacity={0.2} />
                <Circle cx={sV.x} cy={sV.y} r={9} fill={C_K} stroke="#ffffff" strokeWidth={2} />
                <Etiqueta x={sV.x - 26} y={sV.y} texto="V" color={C_K} ancho={ancho} alto={alto} />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={styles.consigna}>
        Ángulo en V: <Text style={{ color: C_K }}>60°</Text> · <Text style={{ color: C_A }}>a = {parada.a}°</Text> ·{' '}
        <Text style={{ color: C_B }}>b = {parada.b}°</Text>
      </Text>
      {logrado ? (
        <Resultado texto="Vértice dentro: (a + b) ÷ 2 · vértice afuera: (arco mayor − arco menor) ÷ 2" />
      ) : pregunta ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>
            V está {fuera ? 'afuera' : 'dentro'} y el ángulo sigue en 60°. ¿Qué cuenta con los arcos da 60°?
          </Text>
          <ListaOpciones opciones={opciones.map((o) => o.txt)} elegida={elegida} correcta={correcta} onElegir={elegir} />
          {aviso ? <Text style={[styles.estado, { color: '#86efac' }]}>{aviso}</Text> : null}
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta="Cruce V"
            valor={parada.zona === 'centro' ? 'Centro' : parada.zona === 'dentro' ? 'Dentro' : parada.zona === 'borde' ? 'Borde' : 'Fuera'}
            color={C_K}
            onMenos={() => moverBoton(idx - 1)}
            onMas={() => moverBoton(idx + 1)}
            menosDeshabilitado={idx === 0}
            masDeshabilitado={idx === PARADAS_CRUCE.length - 1}
            accesibleMenos="Bajar el cruce"
            accesibleMas="Subir el cruce"
          />
          <Text style={styles.estado}>{estado || 'Arrastra V hacia arriba o hacia abajo. Fíjate: el ángulo no cambia, los arcos sí.'}</Text>
        </View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: rectángulos iguales (cuerdas y secantes) ───────────────────────────────────

/** Dirección (grados) de una recta por P que cumple P·u = k, a uno u otro lado de la recta OP. */
function direccionPor(P: Punto, k: number, lado: 1 | -1) {
  const d = Math.hypot(P.x, P.y);
  const angP = (Math.atan2(P.y, P.x) * 180) / Math.PI;
  return angP + (lado * Math.acos(k / d) * 180) / Math.PI;
}

// Cuerdas: radio 6 y P a √12 del centro (potencia 24). AB: AP = 6, PB = 4. CD: CP = 3, PD = 8.
const CU_R = 6;
const CU_P = mas({ x: 0, y: 0 }, dir(235), Math.sqrt(12));
const CU_U1 = dir(direccionPor(CU_P, -1, 1));
const CU_U2 = dir(direccionPor(CU_P, -2.5, -1));
const CU = { A: mas(CU_P, CU_U1, 6), B: mas(CU_P, CU_U1, -4), C: mas(CU_P, CU_U2, -3), D: mas(CU_P, CU_U2, 8) };

// Secantes: radio 7 y P a √109 del centro (potencia 60). PA = 4, PB = 15. PC = 6, PD = 10.
const SE_R = 7;
const SE_P = mas({ x: 0, y: 0 }, dir(180), Math.sqrt(109));
const SE_U1 = dir(direccionPor(SE_P, -9.5, -1));
const SE_U2 = dir(direccionPor(SE_P, -8, 1));
const SE = { A: mas(SE_P, SE_U1, 4), B: mas(SE_P, SE_U1, 15), C: mas(SE_P, SE_U2, 6), D: mas(SE_P, SE_U2, 10) };

const OPC_CUERDAS = [
  {
    txt: 'AP + PB = CP + PD',
    pista: '6 + 4 = 10 y 3 + 8 = 11: las sumas no son iguales. Lo que se mantuvo fue la cantidad de cuadritos, es decir, los productos.',
  },
  { txt: 'AP × PB = CP × PD', pista: '' },
  { txt: 'AP × CP = PB × PD', pista: '6 × 3 = 18 y 4 × 8 = 32: no calzan. Se multiplican los dos trozos de una misma cuerda.' },
];

/** Rectángulo de cuadritos (filas × columnas) dibujado desde (x, y). */
function Cuadritos({ x, y, filas, cols, lado, color }: { x: number; y: number; filas: number; cols: number; lado: number; color: string }) {
  const celdas: ReactNode[] = [];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < filas; j++)
      celdas.push(
        <Rect
          key={`${i}-${j}`}
          x={x + i * lado + 1}
          y={y + j * lado + 1}
          width={lado - 2}
          height={lado - 2}
          rx={2}
          fill={`${color}88`}
          stroke={color}
          strokeWidth={0.8}
        />,
      );
  return <G>{celdas}</G>;
}

/**
 * Ronda 1 (cuerdas): se estira PD hasta que el rectángulo CP × PD tenga tantos cuadritos como AP × PB;
 * entonces D cae en la circunferencia. Ronda 2 (secantes): una cinta sale de P y se estira hasta que
 * PA × cinta iguale PC × PD; la cinta termina en B (la secante completa), no en el largo de la cuerda.
 */
export function EscenaRectangulosCuerdas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? 1 : 0);
  const [n, setN] = useState(acertado ? 15 : 3);
  const [pregunta, setPregunta] = useState(false);
  const [elegida, setElegida] = useState<number | null>(null);
  const [aviso, setAviso] = useState('');
  const [logrado, setLogrado] = useState(acertado);
  const inicio = useSharedValue(0);
  const toque = useSharedValue(0);
  const ultimo = useSharedValue(-1);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (reloj.current) clearTimeout(reloj.current);
    },
    [],
  );
  const bloquearScroll = useBloqueoScroll();

  const secantes = ronda === 1;
  const maxN = secantes ? 17 : 12;
  const meta = secantes ? 15 : 8;
  const bloqueado = logrado || pregunta || !!aviso;

  const mover = (x: number) => setN(x);
  const pan = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .enabled(!bloqueado)
    .onBegin((e) => {
      scheduleOnRN(bloquearScroll, true);
      inicio.set(n);
      toque.set(e.x);
    })
    .onUpdate((e) => {
      const x = Math.max(1, Math.min(maxN, Math.round(inicio.get() + (e.x - toque.get()) / 14)));
      if (x !== ultimo.get()) {
        ultimo.set(x);
        scheduleOnRN(mover, x);
      }
    })
    .onFinalize(() => {
      ultimo.set(-1);
      scheduleOnRN(bloquearScroll, false);
    });

  const comprobar = () => {
    if (bloqueado) return;
    if (n !== meta) {
      if (!secantes) {
        onError(
          n < 8
            ? `3 × ${n} = ${3 * n} cuadritos: todavía faltan para llegar a los 24 de AP × PB. Y D aún no toca la circunferencia.`
            : `3 × ${n} = ${3 * n} cuadritos: te pasaste de 24. D quedó fuera de la circunferencia.`,
        );
      } else if (n === 11) {
        onError('La cinta mide 11, lo mismo que la cuerda AB, pero parte en P: no alcanza a llegar a B. 4 × 11 = 44, no 60. La secante completa es PB = PA + AB.');
      } else if (n === 4) {
        onError('La cinta llegó solo hasta A: 4 × 4 = 16. Sigue estirándola por la secante.');
      } else {
        onError(
          n < 15
            ? `4 × ${n} = ${4 * n} cuadritos: faltan para llegar a los 60 de PC × PD.`
            : `4 × ${n} = ${4 * n} cuadritos: te pasaste. La cinta salió de la circunferencia después de B.`,
        );
      }
      return;
    }
    if (!secantes) {
      setPregunta(true);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const elegir = (i: number) => {
    if (logrado || aviso) return;
    const op = OPC_CUERDAS[i];
    if (!op) return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    setAviso('¡Eso! 6 × 4 = 3 × 8 = 24. Ahora, desde un punto de afuera.');
    reloj.current = setTimeout(() => {
      setRonda(1);
      setN(2);
      setPregunta(false);
      setElegida(null);
      setAviso('');
    }, 1900);
  };

  // Escala: el dibujo del círculo cabe en el ancho y en ~230 px de alto.
  const radio = secantes ? SE_R : CU_R;
  const xmin = secantes ? SE_P.x - 0.8 : -radio - 0.8;
  const xmax = radio + 0.8;
  const ymin = -radio - 0.8;
  const ymax = radio + 0.8;
  const s = Math.max(8, Math.min((ancho - 16) / (xmax - xmin), 230 / (ymax - ymin)));
  const ox = (ancho - (xmax - xmin) * s) / 2 - xmin * s;
  const oy = 10 + ymax * s;
  const scr = (p: Punto) => ({ x: ox + p.x * s, y: oy - p.y * s });
  const centro = scr({ x: 0, y: 0 });

  const cols1 = secantes ? n : 6;
  const filas1 = 4;
  const cols2 = secantes ? 10 : n;
  const filas2 = secantes ? 6 : 3;
  const lado = Math.max(7, Math.min(13, (ancho - 40) / ((secantes ? 17 : 6) + (secantes ? 10 : 12))));
  const yRect = oy + (radio + 0.8) * s + 12;
  const xRect1 = 12;
  const xRect2 = xRect1 + (secantes ? 17 : 6) * lado + 16;
  const alto = yRect + Math.max(filas1, filas2) * lado + 8;
  const total1 = cols1 * filas1;
  const total2 = cols2 * filas2;
  const iguales = total1 === total2;

  let dibujo: ReactNode = null;
  if (ancho > 0 && !secantes) {
    const P = scr(CU_P);
    const A = scr(CU.A);
    const B = scr(CU.B);
    const C = scr(CU.C);
    const Dn = scr(mas(CU_P, CU_U2, n));
    const guia = scr(mas(CU_P, CU_U2, 12));
    const normal = (a: Punto, b: Punto, k: number) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const l = Math.hypot(dx, dy) || 1;
      const m = medio(a, b);
      return { x: m.x - (dy / l) * k, y: m.y + (dx / l) * k };
    };
    dibujo = (
      <>
        <Circle cx={centro.x} cy={centro.y} r={radio * s} fill="none" stroke={C_BORDE} strokeWidth={2} />
        <Line x1={P.x} y1={P.y} x2={guia.x} y2={guia.y} stroke="#334155" strokeWidth={1.5} strokeDasharray="4 4" />
        <Line x1={A.x} y1={A.y} x2={P.x} y2={P.y} stroke={C_A} strokeWidth={3} />
        <Line x1={P.x} y1={P.y} x2={B.x} y2={B.y} stroke={C_A} strokeWidth={3} strokeOpacity={0.6} />
        <Line x1={C.x} y1={C.y} x2={P.x} y2={P.y} stroke={C_B} strokeWidth={3} strokeOpacity={0.6} />
        <Line x1={P.x} y1={P.y} x2={Dn.x} y2={Dn.y} stroke={C_B} strokeWidth={3} />
        {[A, B, C].map((q, i) => (
          <Circle key={i} cx={q.x} cy={q.y} r={4.5} fill="#ffffff" />
        ))}
        <Circle cx={P.x} cy={P.y} r={4.5} fill={C_K} />
        <Circle cx={Dn.x} cy={Dn.y} r={8} fill={n === 8 ? C_OK : C_B} stroke="#ffffff" strokeWidth={2} />
        <Etiqueta {...normal(A, P, 12)} texto="6" color={C_A} ancho={ancho} alto={alto} />
        <Etiqueta {...normal(P, B, 12)} texto="4" color={C_A} ancho={ancho} alto={alto} />
        <Etiqueta {...normal(C, P, 12)} texto="3" color={C_B} ancho={ancho} alto={alto} />
        <Etiqueta {...normal(P, Dn, 12)} texto={`${n}`} color={C_B} ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(CU.A, CU_U1, 0.9))} texto="A" color="#e2e8f0" ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(CU.B, CU_U1, -0.9))} texto="B" color="#e2e8f0" ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(CU.C, CU_U2, -0.9))} texto="C" color="#e2e8f0" ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(mas(CU_P, CU_U2, n), CU_U2, 0.9))} texto="D" color={C_B} ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(CU_P, mas(CU_U1, CU_U2), 0.55))} texto="P" color={C_K} ancho={ancho} alto={alto} />
      </>
    );
  } else if (ancho > 0) {
    const P = scr(SE_P);
    const A = scr(SE.A);
    const B = scr(SE.B);
    const C = scr(SE.C);
    const D = scr(SE.D);
    const T = scr(mas(SE_P, SE_U1, n));
    const fin = scr(mas(SE_P, SE_U1, 17));
    const sobre = (a: Punto, b: Punto, k: number) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const l = Math.hypot(dx, dy) || 1;
      const m = medio(a, b);
      return { x: m.x + (dy / l) * k, y: m.y - (dx / l) * k };
    };
    dibujo = (
      <>
        <Circle cx={centro.x} cy={centro.y} r={radio * s} fill="none" stroke={C_BORDE} strokeWidth={2} />
        <Line x1={P.x} y1={P.y} x2={fin.x} y2={fin.y} stroke={C_A} strokeWidth={2} strokeOpacity={0.45} />
        <Line x1={P.x} y1={P.y} x2={D.x} y2={D.y} stroke={C_B} strokeWidth={3} />
        <Line x1={P.x} y1={P.y} x2={T.x} y2={T.y} stroke={C_C} strokeWidth={5} strokeLinecap="round" />
        {[A, B, C, D].map((q, i) => (
          <Circle key={i} cx={q.x} cy={q.y} r={4.5} fill="#ffffff" />
        ))}
        <Circle cx={P.x} cy={P.y} r={5} fill={C_K} />
        <Circle cx={T.x} cy={T.y} r={8} fill={n === 15 ? C_OK : C_C} stroke="#ffffff" strokeWidth={2} />
        <Etiqueta {...sobre(P, A, 13)} texto="PA = 4" color={C_A} ancho={ancho} alto={alto} />
        <Etiqueta {...sobre(A, B, 13)} texto="AB = 11" color={C_A} ancho={ancho} alto={alto} />
        <Etiqueta {...sobre(P, C, -13)} texto="PC = 6" color={C_B} ancho={ancho} alto={alto} />
        <Etiqueta {...sobre(C, D, -13)} texto="CD = 4" color={C_B} ancho={ancho} alto={alto} />
        <Etiqueta x={P.x} y={P.y + 16} texto="P" color={C_K} ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(SE.A, { x: 0.2, y: -0.9 }))} texto="A" color="#e2e8f0" ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(SE.B, SE_U1, 0.9))} texto="B" color="#e2e8f0" ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(SE.C, { x: -0.2, y: 0.9 }))} texto="C" color="#e2e8f0" ancho={ancho} alto={alto} />
        <Etiqueta {...scr(mas(SE.D, SE_U2, 0.9))} texto="D" color="#e2e8f0" ancho={ancho} alto={alto} />
      </>
    );
  }

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>
        Ronda {ronda + 1} de 2:{' '}
        <Text style={{ color: secantes ? C_C : C_B }}>
          {secantes ? 'estira la cinta desde P hasta que los rectángulos tengan los mismos cuadritos' : 'estira PD hasta que los dos rectángulos tengan los mismos cuadritos'}
        </Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={pan}>
          <View style={[styles.lienzo, { height: alto }]} onLayout={onLayout}>
            {ancho > 0 && (
              <Svg width={ancho} height={alto}>
                {dibujo}
                <Cuadritos x={xRect1} y={yRect} filas={filas1} cols={cols1} lado={lado} color={secantes ? C_C : C_A} />
                <Cuadritos x={xRect2} y={yRect} filas={filas2} cols={cols2} lado={lado} color={C_B} />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.fila}>
        <Text style={[styles.cuenta, { color: secantes ? C_C : C_A }]}>
          {secantes ? `PA × cinta = 4 × ${n} = ${total1}` : `AP × PB = 6 × 4 = ${total1}`}
        </Text>
        <Text style={[styles.cuenta, { color: iguales ? C_OK : C_B }]}>
          {secantes ? `PC × PD = 6 × 10 = ${total2}` : `CP × PD = 3 × ${n} = ${total2}`}
        </Text>
      </View>
      {logrado ? (
        <Resultado texto="Cuerdas: AP × PB = CP × PD · Secantes: PA × PB = PC × PD, con PB = PA + AB (desde P)" />
      ) : pregunta ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>¡Calzó! D cayó en la circunferencia. ¿Qué se cumple con los trozos de las cuerdas?</Text>
          <ListaOpciones opciones={OPC_CUERDAS.map((o) => o.txt)} elegida={elegida} correcta={1} onElegir={elegir} />
          {aviso ? <Text style={[styles.estado, { color: '#86efac' }]}>{aviso}</Text> : null}
        </Animated.View>
      ) : (
        <View style={styles.controles}>
          <Stepper
            etiqueta={secantes ? 'Cinta' : 'PD'}
            valor={`${n}`}
            color={secantes ? C_C : C_B}
            onMenos={() => setN((x) => Math.max(1, x - 1))}
            onMas={() => setN((x) => Math.min(maxN, x + 1))}
            menosDeshabilitado={n === 1}
            masDeshabilitado={n === maxN}
            accesibleMenos={secantes ? 'Acortar la cinta' : 'Acortar PD'}
            accesibleMas={secantes ? 'Alargar la cinta' : 'Alargar PD'}
          />
          <BotonMarca texto="Comprobar" icono="checkmark-outline" onPress={comprobar} />
          <Text style={styles.estado}>Arrastra hacia los lados sobre el dibujo, o usa − y +.</Text>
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

function useAvance(retraso: number, duracion: number) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(retraso, withTiming(1, { duration: duracion, easing: EASE, reduceMotion: RM })));
  }, [p, retraso, duracion]);
  return p;
}
function useAcierto(resuelto: boolean) {
  const r = useSharedValue(resuelto ? 1 : 0);
  useEffect(() => {
    r.set(withTiming(resuelto ? 1 : 0, { duration: 900, easing: EASE, reduceMotion: RM }));
  }, [r, resuelto]);
  return r;
}

/** Tu turno · cuerdas: arcos de 130° y 70°; el ángulo entre las cuerdas aparece al acertar (100°). */
export function VisualCuerdasAngulo({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useAvance(250, 700);
  const r = useAcierto(resuelto);
  const R = Math.max(60, Math.min(ancho * 0.3, 100));
  const c = { x: ancho / 2, y: R + 26 };
  const alto = 2 * R + 56;
  const scr = (q: Punto) => ({ x: c.x + q.x * R, y: c.y - q.y * R });
  const { v, q1, q2 } = geometriaCruce(130, 70, false);
  const sV = scr(v);
  const s1 = scr(q1);
  const s2 = scr(q2);
  const m1 = scr(espejoX(q1));
  const m2 = scr(espejoX(q2));
  const eti = enBisectriz(sV, s2, m2, 28);
  const cuerdas = useAnimatedProps(() => ({ opacity: p.get() }));
  const respuesta = useAnimatedProps(() => ({ opacity: r.get() }));
  const incognita = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '(130° + 70°) ÷ 2 = 100°' : 'El vértice está dentro: el ángulo abarca un arco y su opuesto abarca el otro'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Circle cx={c.x} cy={c.y} r={R} fill="none" stroke={C_BORDE} strokeWidth={2} />
          <Path d={arcoPath(c, R, 270 - 65, 270 + 65)} fill="none" stroke={C_A} strokeWidth={6} strokeLinecap="round" />
          <Path d={arcoPath(c, R, 90 - 35, 90 + 35)} fill="none" stroke={C_B} strokeWidth={6} strokeLinecap="round" />
          <AnimatedG animatedProps={cuerdas}>
            <Line x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y} stroke={C_K} strokeWidth={2.5} />
            <Line x1={m1.x} y1={m1.y} x2={m2.x} y2={m2.y} stroke={C_K} strokeWidth={2.5} />
            <Path d={cunaPath(sV, s2, m2, 20)} fill={`${C_K}55`} stroke={C_K} strokeWidth={1.2} />
          </AnimatedG>
          <Etiqueta x={c.x} y={c.y + R + 18} texto="130°" color={C_A} ancho={ancho} alto={alto} grande />
          <Etiqueta x={c.x} y={c.y - R - 16} texto="70°" color={C_B} ancho={ancho} alto={alto} grande />
          <AnimatedG animatedProps={incognita}>
            <Etiqueta {...eti} texto="?" color={C_K} ancho={ancho} alto={alto} grande />
          </AnimatedG>
          <AnimatedG animatedProps={respuesta}>
            <Etiqueta {...eti} texto="100°" color={C_OK} ancho={ancho} alto={alto} grande />
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

// Tu turno · secantes: radio 5 y P a 7 del centro (potencia 24). PA = 2, PB = 12 (pasa por el centro); PC = 4, PD = 6.
const VS_P = { x: -7, y: 0 };
const VS_U2 = dir(direccionPor(VS_P, -5, 1));

/** Tu turno · secantes: PA = 2, AB = 10, PC = 4 y PD con «?»; al acertar se marca PB = 12 y PD = 6. */
export function VisualSecantesTramos({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const s = Math.max(10, Math.min((ancho - 24) / 13.6, 22));
  const ox = (ancho - 13.6 * s) / 2 + 7.8 * s;
  const oy = 5.8 * s + 8;
  const alto = 11.6 * s + 20;
  const scr = (q: Punto) => ({ x: ox + q.x * s, y: oy - q.y * s });
  const P = scr(VS_P);
  const A = scr({ x: -5, y: 0 });
  const B = scr({ x: 5, y: 0 });
  const C = scr(mas(VS_P, VS_U2, 4));
  const D = scr(mas(VS_P, VS_U2, 6));
  const completo = useAnimatedProps(() => ({ opacity: r.get() }));
  const incognita = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  const bajo = (a: Punto, b: Punto) => ({ x: (a.x + b.x) / 2 + 10, y: (a.y + b.y) / 2 + 14 });
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'PB = 2 + 10 = 12 · 2 × 12 = 4 × PD → PD = 24 ÷ 4 = 6' : 'Cada secante: tramo de afuera × secante completa, siempre medida desde P'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Circle cx={ox} cy={oy} r={5 * s} fill="none" stroke={C_BORDE} strokeWidth={2} />
          <Line x1={P.x} y1={P.y} x2={B.x} y2={B.y} stroke={C_A} strokeWidth={2.5} />
          <Line x1={P.x} y1={P.y} x2={D.x} y2={D.y} stroke={C_B} strokeWidth={2.5} />
          <AnimatedG animatedProps={completo}>
            <Line x1={P.x} y1={P.y - 7} x2={B.x} y2={B.y - 7} stroke={C_OK} strokeWidth={2} strokeDasharray="5 4" />
            <Etiqueta x={(P.x + B.x) / 2} y={A.y - 22} texto="PB = 12" color={C_OK} ancho={ancho} alto={alto} />
          </AnimatedG>
          {[A, B, C, D].map((q, i) => (
            <Circle key={i} cx={q.x} cy={q.y} r={4.5} fill="#ffffff" />
          ))}
          <Circle cx={P.x} cy={P.y} r={5} fill={C_K} />
          <Etiqueta x={P.x} y={P.y - 15} texto="P" color={C_K} ancho={ancho} alto={alto} />
          <Etiqueta x={(P.x + A.x) / 2} y={P.y - 15} texto="2" color={C_A} ancho={ancho} alto={alto} />
          <Etiqueta x={(A.x + B.x) / 2 + 14} y={A.y + 16} texto="AB = 10" color={C_A} ancho={ancho} alto={alto} />
          <Etiqueta {...bajo(P, C)} texto="4" color={C_B} ancho={ancho} alto={alto} />
          <AnimatedG animatedProps={incognita}>
            <Etiqueta x={D.x + 22} y={D.y + 10} texto="PD = ?" color={C_B} ancho={ancho} alto={alto} />
          </AnimatedG>
          <AnimatedG animatedProps={completo}>
            <Etiqueta x={D.x + 22} y={D.y + 10} texto="PD = 6" color={C_OK} ancho={ancho} alto={alto} />
          </AnimatedG>
          <Etiqueta x={A.x + 2} y={A.y + 15} texto="A" color="#e2e8f0" ancho={ancho} alto={alto} />
          <Etiqueta x={B.x + 12} y={B.y + 2} texto="B" color="#e2e8f0" ancho={ancho} alto={alto} />
          <Etiqueta x={C.x - 4} y={C.y + 16} texto="C" color="#e2e8f0" ancho={ancho} alto={alto} />
          <Etiqueta x={D.x - 12} y={D.y + 10} texto="D" color="#e2e8f0" ancho={ancho} alto={alto} />
        </Svg>
      )}
    </Marco>
  );
}

// Desafío: arcos de 60° (150°–210°), 100° (210°–310°), ? = 120° (310°–70°) y 80° (70°–150°).
function corteRectas(p1: Punto, p2: Punto, p3: Punto, p4: Punto): Punto {
  const d1 = { x: p2.x - p1.x, y: p2.y - p1.y };
  const d2 = { x: p4.x - p3.x, y: p4.y - p3.y };
  const den = d1.x * d2.y - d1.y * d2.x;
  const t = ((p3.x - p1.x) * d2.y - (p3.y - p1.y) * d2.x) / den;
  return mas(p1, d1, t);
}
const DES_PUNTOS = { k150: dir(150), k210: dir(210), k310: dir(310), k70: dir(70) };
const DES_P = corteRectas(DES_PUNTOS.k150, DES_PUNTOS.k70, DES_PUNTOS.k210, DES_PUNTOS.k310);

/** Desafío (sobrio): tres arcos conocidos, el cuarto con «?» y el ángulo exterior en P con «?». */
export function VisualDesafioArcos({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const r = useAcierto(resuelto);
  const spanIzq = -DES_P.x + 0.25;
  const R = Math.max(50, Math.min((ancho - 30) / (spanIzq + 1.3), 92));
  const c = { x: 12 + spanIzq * R, y: R + 24 };
  const alto = 2 * R + 48;
  const scr = (q: Punto) => ({ x: c.x + q.x * R, y: c.y - q.y * R });
  const P = scr(DES_P);
  const f1 = scr(DES_PUNTOS.k70);
  const f2 = scr(DES_PUNTOS.k310);
  const eti = enBisectriz(P, f1, f2, 36);
  const resp = useAnimatedProps(() => ({ opacity: r.get() }));
  const inc = useAnimatedProps(() => ({ opacity: 1 - r.get() }));
  const fuera = (g: number) => scr(mas({ x: 0, y: 0 }, dir(g), 1.2));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '? = 360° − 100° − 80° − 60° = 120° · (120° − 60°) ÷ 2 = 30°' : 'Dos secantes desde P. ¿Cuánto mide el ángulo en P?'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <Circle cx={c.x} cy={c.y} r={R} fill="none" stroke={C_BORDE} strokeWidth={2} />
          <Path d={arcoPath(c, R, 150, 210)} fill="none" stroke={C_B} strokeWidth={5} />
          <Path d={arcoPath(c, R, 310, 70)} fill="none" stroke={C_A} strokeWidth={5} />
          <Line x1={P.x} y1={P.y} x2={f1.x} y2={f1.y} stroke={C_K} strokeWidth={2.2} />
          <Line x1={P.x} y1={P.y} x2={f2.x} y2={f2.y} stroke={C_K} strokeWidth={2.2} />
          <Path d={cunaPath(P, f1, f2, 22)} fill={`${C_K}55`} stroke={C_K} strokeWidth={1.2} />
          {[150, 210, 310, 70].map((g) => {
            const q = scr(dir(g));
            return <Circle key={g} cx={q.x} cy={q.y} r={4} fill="#ffffff" />;
          })}
          <Etiqueta {...scr(mas({ x: 0, y: 0 }, dir(180), 0.78))} texto="60°" color={C_B} ancho={ancho} alto={alto} />
          <Etiqueta {...fuera(260)} texto="100°" color="#cbd5e1" ancho={ancho} alto={alto} />
          <Etiqueta {...fuera(110)} texto="80°" color="#cbd5e1" ancho={ancho} alto={alto} />
          <AnimatedG animatedProps={inc}>
            <Etiqueta {...fuera(10)} texto="?" color={C_A} ancho={ancho} alto={alto} grande />
            <Etiqueta {...eti} texto="?" color={C_K} ancho={ancho} alto={alto} grande />
          </AnimatedG>
          <AnimatedG animatedProps={resp}>
            <Etiqueta {...fuera(10)} texto="120°" color={C_OK} ancho={ancho} alto={alto} grande />
            <Etiqueta {...eti} texto="30°" color={C_OK} ancho={ancho} alto={alto} grande />
          </AnimatedG>
          <Etiqueta x={P.x} y={P.y + 16} texto="P" color={C_K} ancho={ancho} alto={alto} />
        </Svg>
      )}
    </Marco>
  );
}

// ─── Cierre ─────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'Central = arco · Inscrito = arco ÷ 2', detalle: 'Inscrito sobre un diámetro: 90° (Tales)', color: C_B },
  { regla: 'Vértice dentro: (a + b) ÷ 2', detalle: 'Dos cuerdas que se cortan: se suman los arcos', color: C_K },
  { regla: 'Vértice afuera: (mayor − menor) ÷ 2', detalle: 'Dos secantes desde un punto exterior: se restan', color: C_C },
  { regla: 'AP × PB = CP × PD', detalle: 'En secantes, PB es la secante completa: PA + AB', color: C_A },
];

/** Gráfico de cierre de L47. */
export function GraficoCircunferenciaReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={FadeInUp.duration(420)
            .delay(i * 150)
            .reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(720).reduceMotion(RM)} style={styles.trampa}>
        Primero mira dónde está el vértice: centro, borde, dentro o fuera. Los arcos suman 360°.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  lienzo: { width: '100%', borderRadius: 16, backgroundColor: LIENZO, overflow: 'hidden' },
  fila: { flexDirection: 'row', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5 },
  chipTxt: { fontSize: 12, fontWeight: '900' },
  lectura: { fontSize: 26, fontWeight: '900', textAlign: 'center' },
  cuenta: { flex: 1, fontSize: 13, fontWeight: '900', textAlign: 'center' },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: LIENZO },
  reglaTxt: { fontSize: 15, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  lista: { gap: 8 },
  opcion: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5 },
  opcionTxt: { color: colors.textSecondary, fontSize: 15, fontWeight: '800', textAlign: 'center' },
});
