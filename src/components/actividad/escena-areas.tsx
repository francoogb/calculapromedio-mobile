import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  RotateInUpLeft,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { BotonMarca, Resultado, Segmentado, Stepper, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L25 (Áreas y perímetros). Mecánicas propias: rectángulo elástico con una cerca de
 * largo fijo (mismo perímetro, distinta área), recortar el paralelogramo por su altura y arrastrar
 * la pieza para formar un rectángulo, ajustar un rectángulo equivalente sobre un trapecio hasta que
 * lo que sobra iguale a lo que falta, y una rueda que rueda una vuelta sobre una regla (π).
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_C = '#f472b6';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const C_ROJO = '#f87171';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

const fmt1 = (n: number) => (Math.abs(n - Math.round(n)) < 0.05 ? `${Math.round(n)}` : n.toFixed(1).replace('.', ','));

// ─── Intro: la cerca de 20 metros ────────────────────────────────────────────────────────

const CERCA = 20;
const ALTO_CERCA = 232;

/** Fase Descubrir: con la misma cerca (perímetro 20) caben áreas muy distintas; la mayor es 5 × 5. */
export function EscenaCercaElastica({ onMeta }: { onMeta: () => void }) {
  const [ancho, setAncho] = useState(0);
  const [w, setW] = useState(8);
  const [vistos, setVistos] = useState<number[]>([8]);
  const metaAvisada = useRef(false);
  const ultimo = useSharedValue(8);
  const h = CERCA / 2 - w;
  const area = w * h;
  const mejor = Math.max(...vistos.map((v) => v * (CERCA / 2 - v)));
  const completo = vistos.includes(5) && vistos.length >= 4;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const u = Math.max(10, Math.min((ancho - 40) / 10, 22));
  const x0 = 20;
  const y0 = ALTO_CERCA - 16;

  const fijar = (v: number) => {
    const n = Math.max(1, Math.min(9, v));
    setW(n);
    setVistos((p) => (p.includes(n) ? p : [...p, n]));
  };

  const arrastre = Gesture.Pan()
    .minDistance(1)
    .onUpdate((e) => {
      const v = Math.max(1, Math.min(9, Math.round((e.x - x0) / u)));
      if (v !== ultimo.get()) {
        ultimo.set(v);
        scheduleOnRN(fijar, v);
      }
    });

  // Postes de la cerca: uno por metro a lo largo del borde.
  const postes: { x: number; y: number }[] = [];
  for (let i = 0; i < w; i++) postes.push({ x: x0 + i * u, y: y0 }, { x: x0 + (i + 1) * u, y: y0 - h * u });
  for (let j = 0; j < h; j++) postes.push({ x: x0 + w * u, y: y0 - j * u }, { x: x0, y: y0 - (j + 1) * u });

  return (
    <Tarjeta logrado={completo}>
      <Text style={styles.grande}>
        <Text style={{ color: C_B }}>Cerca {CERCA} m</Text> · <Text style={{ color: C_OK }}>Pasto {area} m²</Text>
      </Text>
      <GestureHandlerRootView style={styles.raiz}>
        <GestureDetector gesture={arrastre}>
          <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Svg width={ancho} height={ALTO_CERCA}>
                {Array.from({ length: area }, (_, k) => (
                  <Rect
                    key={k}
                    x={x0 + (k % w) * u + 1.5}
                    y={y0 - (Math.floor(k / w) + 1) * u + 1.5}
                    width={u - 3}
                    height={u - 3}
                    rx={3}
                    fill="rgba(74,222,128,0.30)"
                  />
                ))}
                <Rect x={x0} y={y0 - h * u} width={w * u} height={h * u} fill="none" stroke={C_B} strokeWidth={3} />
                {postes.map((p, i) => (
                  <Circle key={i} cx={p.x} cy={p.y} r={3.5} fill={C_B} />
                ))}
                <SvgText x={x0 + (w * u) / 2} y={y0 - h * u - 6} fill="#e2e8f0" fontSize={12} fontWeight="bold" textAnchor="middle">
                  {w} m
                </SvgText>
                <SvgText x={x0 + w * u + 18} y={y0 - (h * u) / 2 + 4} fill="#e2e8f0" fontSize={12} fontWeight="bold">
                  {h} m
                </SvgText>
                <Circle cx={x0 + w * u} cy={y0 - (h * u) / 2} r={11} fill={C_K} stroke="#ffffff" strokeWidth={2.5} />
              </Svg>
            )}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Stepper
        etiqueta="Arrastra el lado o usa los botones"
        valor={`${w} × ${h}`}
        color={C_K}
        nota={`Mayor pasto encontrado: ${mejor} m²`}
        onMenos={() => fijar(w - 1)}
        onMas={() => fijar(w + 1)}
        menosDeshabilitado={w <= 1}
        masDeshabilitado={w >= 9}
        accesibleMenos="Lado más angosto"
        accesibleMas="Lado más ancho"
      />
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'La cerca (perímetro) siempre mide 20 m, pero el pasto (área) cambia: 9 m² en 9 × 1 y 25 m² en 5 × 5. Perímetro y área son cosas distintas.'
          : 'Con los mismos 20 m de cerca, prueba varias formas y busca la que encierra más pasto.'}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso: recortar el paralelogramo y arrastrar la pieza ────────────────────────────────

const PB = 8; // base
const PH = 4; // altura
const PD = 3; // desplazamiento del lado de arriba (lado oblicuo = 5)

/** Paralelogramo de base 8, lado oblicuo 5 y altura 4: se recorta y se convierte en un rectángulo 8 × 4. */
export function EscenaRecortarParalelogramo({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [cortado, setCortado] = useState(acertado);
  const [encajado, setEncajado] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);
  const u = Math.max(10, Math.min((ancho - 40) / (PB + PD), 28));
  const x0 = (ancho - (PB + PD) * u) / 2;
  const y0 = 34 + PH * u;
  const alto = y0 + 34;
  const destino = PB * u;
  const tx = useSharedValue(acertado ? PB * u : 0);
  const inicio = useSharedValue(0);

  useEffect(() => {
    if (encajado) tx.set(destino);
  }, [encajado, destino, tx]);

  const encajar = () => setEncajado(true);

  const arrastre = Gesture.Pan()
    .enabled(cortado && !encajado)
    .onStart(() => {
      inicio.set(tx.get());
    })
    .onUpdate((e) => {
      tx.set(Math.max(0, Math.min(destino, inicio.get() + e.translationX)));
    })
    .onEnd(() => {
      if (Math.abs(tx.get() - destino) < destino * 0.25) {
        tx.set(withTiming(destino, { duration: 200, reduceMotion: RM }));
        scheduleOnRN(encajar);
      } else {
        tx.set(withTiming(0, { duration: 320, easing: EASE_IN_OUT, reduceMotion: RM }));
      }
    });

  const estiloPieza = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { translateY: cortado && tx.get() === 0 && !encajado ? -6 : 0 }],
  }));

  const elegir = (i: number) => {
    if (logrado) return;
    if (i === 0) {
      onError('8 × 5 usa el lado inclinado. Mira el rectángulo que armaste: su alto es la altura (4), no el lado oblicuo.');
      return;
    }
    if (i === 2) {
      onError('Dividiste por 2, pero no es un triángulo: el paralelogramo se transformó en un rectángulo completo de 8 × 4.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const P = (x: number, y: number) => `${x0 + x * u},${y0 - y * u}`;
  const cuerpo = `${P(PD, 0)} ${P(PB, 0)} ${P(PB + PD, PH)} ${P(PD, PH)}`;
  const pieza = `${P(0, 0)} ${P(PD, 0)} ${P(PD, PH)}`;

  return (
    <Tarjeta logrado={logrado}>
      <GestureHandlerRootView style={styles.raiz}>
        <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
          {ancho > 0 && (
            <View style={{ height: alto }}>
              <Svg width={ancho} height={alto} style={StyleSheet.absoluteFill}>
                <Polygon
                  points={`${P(PB, 0)} ${P(PB + PD, 0)} ${P(PB + PD, PH)}`}
                  fill="none"
                  stroke="#475569"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
                <Polygon points={cuerpo} fill={`${C_K}55`} stroke={C_K} strokeWidth={2.5} />
                {!cortado && <Polygon points={pieza} fill={`${C_K}55`} stroke={C_K} strokeWidth={2.5} />}
                <Line x1={x0 + PD * u} y1={y0} x2={x0 + PD * u} y2={y0 - PH * u} stroke={C_B} strokeWidth={2.5} strokeDasharray="6 4" />
                <SvgText x={x0 + PD * u + 6} y={y0 - (PH * u) / 2} fill={C_B} fontSize={13} fontWeight="bold">
                  h = 4
                </SvgText>
                <SvgText
                  x={x0 + (encajado ? PD + PB / 2 : PB / 2) * u}
                  y={y0 + 20}
                  fill="#e2e8f0"
                  fontSize={13}
                  fontWeight="bold"
                  textAnchor="middle">
                  base 8
                </SvgText>
                {!cortado && (
                  <SvgText x={x0 + (PD * u) / 2 - 8} y={y0 - (PH * u) / 2} fill={C_C} fontSize={13} fontWeight="bold" textAnchor="end">
                    5
                  </SvgText>
                )}
              </Svg>
              {cortado && (
                <GestureDetector gesture={arrastre}>
                  <Animated.View style={[StyleSheet.absoluteFill, estiloPieza]}>
                    <Svg width={ancho} height={alto}>
                      <Polygon points={pieza} fill={`${C_C}77`} stroke={C_C} strokeWidth={2.5} />
                    </Svg>
                  </Animated.View>
                </GestureDetector>
              )}
            </View>
          )}
        </View>
      </GestureHandlerRootView>
      {!cortado ? (
        <>
          <Text style={styles.estado}>Corta por la altura (la línea punteada): la esquina se separa como una pieza.</Text>
          <BotonMarca texto="Recortar por la altura" icono="cut-outline" onPress={() => setCortado(true)} />
        </>
      ) : !encajado ? (
        <Text style={styles.estado}>Arrastra la pieza rosada hacia la derecha hasta el hueco punteado.</Text>
      ) : logrado ? (
        <Resultado texto="Paralelogramo = base × altura = 8 × 4 = 32. El lado de 5 no se usa para el área" />
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>Se formó un rectángulo. ¿Cuál es el área del paralelogramo?</Text>
          <Segmentado opciones={['40', '32', '16']} elegida={null} onElegir={elegir} color={C_K} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso: rectángulo equivalente sobre el trapecio ──────────────────────────────────────

const TB = 10;
const Tb = 4;
const TH = 5;
const T_IZQ = 2; // la base menor parte en x = 2
const CENTRO_T = 4.5; // centro de la línea media (de x = 1 a x = 8)
const AREA_T = ((TB + Tb) * TH) / 2;

/** Área del rectángulo [l, r] × [0, TH] que queda dentro del trapecio (integración numérica). */
function interseccion(l: number, r: number): number {
  const pasos = 400;
  let s = 0;
  for (let i = 0; i < pasos; i++) {
    const y = ((i + 0.5) / pasos) * TH;
    const izq = (T_IZQ / TH) * y;
    const der = TB - ((TB - T_IZQ - Tb) / TH) * y;
    s += Math.max(0, Math.min(r, der) - Math.max(l, izq));
  }
  return (s * TH) / pasos;
}

/** Trapecio B = 10, b = 4, h = 5: el rectángulo equivalente tiene ancho (10 + 4) / 2 = 7. */
export function EscenaTrapecioEquivalente({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [w, setW] = useState(acertado ? 7 : 10);
  const [logrado, setLogrado] = useState(acertado);
  const u = Math.max(10, Math.min((ancho - 30) / TB, 30));
  const x0 = (ancho - TB * u) / 2;
  const y0 = 22 + TH * u;
  const alto = y0 + 30;
  const l = CENTRO_T - w / 2;
  const r = CENTRO_T + w / 2;
  const dentro = interseccion(l, r);
  const sobra = AREA_T - dentro;
  const falta = w * TH - dentro;

  const P = (x: number, y: number) => `${x0 + x * u},${y0 - y * u}`;
  const trapecio = `${P(0, 0)} ${P(TB, 0)} ${P(T_IZQ + Tb, TH)} ${P(T_IZQ, TH)}`;

  const comprobar = () => {
    if (logrado) return;
    if (w === TB) {
      onError(
        'Usaste la base mayor: el rectángulo se sale del trapecio (lo rojo). Busca el ancho donde lo que sobra (ámbar) iguale a lo que falta (rojo).',
      );
      return;
    }
    if (w === Tb) {
      onError('Usaste la base menor: queda mucho trapecio afuera (lo ámbar). El ancho correcto está entre las dos bases.');
      return;
    }
    if (Math.abs(sobra - falta) > 0.05) {
      onError(`Sobran ${fmt1(sobra)} y faltan ${fmt1(falta)}: todavía no son iguales. ${sobra > falta ? 'Ensancha' : 'Angosta'} el rectángulo.`);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            <Defs>
              <ClipPath id="trapecio-l25">
                <Polygon points={trapecio} />
              </ClipPath>
            </Defs>
            <Rect x={x0 + l * u} y={y0 - TH * u} width={w * u} height={TH * u} fill={`${C_ROJO}66`} stroke={C_ROJO} strokeWidth={1.5} />
            <Polygon points={trapecio} fill={`${C_B}88`} />
            <Rect x={x0 + l * u} y={y0 - TH * u} width={w * u} height={TH * u} fill={`${C_K}aa`} clipPath="url(#trapecio-l25)" />
            <Polygon points={trapecio} fill="none" stroke="#e2e8f0" strokeWidth={2.5} />
            <Rect x={x0 + l * u} y={y0 - TH * u} width={w * u} height={TH * u} fill="none" stroke={C_K} strokeWidth={2} strokeDasharray="6 4" />
            <SvgText x={x0 + (T_IZQ + Tb / 2) * u} y={y0 - TH * u - 6} fill="#e2e8f0" fontSize={12} fontWeight="bold" textAnchor="middle">
              b = 4
            </SvgText>
            <SvgText x={x0 + (TB / 2) * u} y={y0 + 18} fill="#e2e8f0" fontSize={12} fontWeight="bold" textAnchor="middle">
              B = 10
            </SvgText>
            <SvgText x={x0 + (TB / 2) * u} y={y0 - (TH / 2) * u + 4} fill="#ffffff" fontSize={13} fontWeight="bold" textAnchor="middle">
              h = 5
            </SvgText>
          </Svg>
        )}
      </View>
      <View style={styles.leyenda}>
        <View style={[styles.leyendaItem, { borderColor: C_B }]}>
          <Text style={[styles.leyendaTxt, { color: C_B }]}>Sobra {fmt1(sobra)}</Text>
        </View>
        <View style={[styles.leyendaItem, { borderColor: C_ROJO }]}>
          <Text style={[styles.leyendaTxt, { color: C_ROJO }]}>Falta {fmt1(falta)}</Text>
        </View>
      </View>
      {logrado ? (
        <Resultado texto="Ancho = (10 + 4) / 2 = 7 → área = 7 × 5 = 35. El trapecio promedia sus bases" />
      ) : (
        <>
          <Stepper
            etiqueta="Ancho del rectángulo"
            valor={`${w}`}
            color={C_K}
            onMenos={() => setW((v) => Math.max(3, v - 1))}
            onMas={() => setW((v) => Math.min(TB, v + 1))}
            menosDeshabilitado={w <= 3}
            masDeshabilitado={w >= TB}
            accesibleMenos="Rectángulo más angosto"
            accesibleMas="Rectángulo más ancho"
          />
          <BotonMarca texto="Comprobar" icono="checkmark-done" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: la rueda que rueda una vuelta ─────────────────────────────────────────────────

const MARCAS = 8;
const OPCIONES_RUEDA = ['En el 2', 'En el 4', 'Pasado el 6'];

/** Rueda de diámetro 2: una vuelta recorre π · 2 ≈ 6,28. Después, su área usa el radio. */
export function EscenaRueda({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [etapa, setEtapa] = useState<'rodar' | 'area' | 'hecho'>(acertado ? 'hecho' : 'rodar');
  const p = useSharedValue(acertado ? 1 : 0);
  // La rueda parte centrada en el 0: se deja un radio de margen a la izquierda.
  const u = Math.max(10, Math.min((ancho - 24) / (MARCAS + 1), 36));
  const x0 = u + 8;
  const suelo = 120;

  const rodar = () => {
    p.set(0);
    p.set(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad), reduceMotion: RM }));
  };

  const predecir = (i: number) => {
    if (etapa !== 'rodar') return;
    rodar();
    if (i === 0) {
      onError('El 2 es solo el diámetro, el ancho de la rueda. En una vuelta recorre todo su borde, que es bastante más largo.');
      return;
    }
    if (i === 1) {
      onError('4 serían 2 diámetros. El borde de un círculo mide un poco más de 3 diámetros: π ≈ 3,14.');
      return;
    }
    setTimeout(() => setEtapa('area'), 1500);
  };

  const elegirArea = (i: number) => {
    if (etapa !== 'area') return;
    if (i === 1) {
      onError('Elevaste el diámetro. El área usa el radio, que es la mitad del diámetro: r = 2 / 2 = 1.');
      return;
    }
    setEtapa('hecho');
    onCompletado();
  };

  const estiloRueda = useAnimatedStyle(() => ({
    transform: [{ translateX: p.get() * Math.PI * 2 * u }, { rotate: `${p.get() * 360}deg` }],
  }));

  return (
    <Tarjeta logrado={etapa === 'hecho'}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <View style={{ height: suelo + 40 }}>
            <Svg width={ancho} height={suelo + 40} style={StyleSheet.absoluteFill}>
              <Line x1={x0 - 6} y1={suelo} x2={x0 + MARCAS * u + 6} y2={suelo} stroke="#e2e8f0" strokeWidth={3} />
              {Array.from({ length: MARCAS + 1 }, (_, i) => (
                <Line key={`m${i}`} x1={x0 + i * u} y1={suelo} x2={x0 + i * u} y2={suelo + (i % 2 === 0 ? 12 : 7)} stroke="#94a3b8" strokeWidth={2} />
              ))}
              {Array.from({ length: MARCAS / 2 + 1 }, (_, i) => (
                <SvgText key={`n${i}`} x={x0 + 2 * i * u} y={suelo + 28} fill={colors.textMuted} fontSize={12} fontWeight="bold" textAnchor="middle">
                  {2 * i}
                </SvgText>
              ))}
              {etapa !== 'rodar' && (
                <Line x1={x0 + Math.PI * 2 * u} y1={suelo - 6} x2={x0 + Math.PI * 2 * u} y2={suelo + 14} stroke={C_OK} strokeWidth={3} />
              )}
            </Svg>
            <Animated.View
              style={[styles.rueda, { left: x0 - u, top: suelo - 2 * u, width: 2 * u, height: 2 * u }, estiloRueda]}
              pointerEvents="none">
              <Svg width={2 * u} height={2 * u}>
                <Circle cx={u} cy={u} r={u - 2} fill={`${C_A}33`} stroke={C_A} strokeWidth={3} />
                <Line x1={u} y1={2} x2={u} y2={2 * u - 2} stroke={C_A} strokeWidth={1.5} />
                <Line x1={2} y1={u} x2={2 * u - 2} y2={u} stroke={C_A} strokeWidth={1.5} />
                <Circle cx={u} cy={2 * u - 5} r={5} fill={C_C} />
                <Circle cx={u} cy={u} r={3} fill="#ffffff" />
              </Svg>
            </Animated.View>
          </View>
        )}
      </View>
      {etapa === 'rodar' ? (
        <>
          <Text style={styles.consigna}>La rueda mide 2 de diámetro. Después de una vuelta completa, ¿dónde queda el punto rosado?</Text>
          <Segmentado opciones={OPCIONES_RUEDA} elegida={null} onElegir={predecir} color={C_A} />
        </>
      ) : etapa === 'area' ? (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>Una vuelta = π · 2 ≈ 6,28. Ahora el área de la rueda: ¿qué va al cuadrado?</Text>
          <Segmentado opciones={['π · 1²', 'π · 2²']} elegida={null} onElegir={elegirArea} color={C_A} />
        </Animated.View>
      ) : (
        <Resultado texto="Perímetro = π · d = 2π ≈ 6,28. Área = π · r² = π · 1² = π (el radio es la mitad del diámetro)" />
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: el patio con piscina (zona sombreada) ───────────────────────────────────────

const PATIO = 10;
const PISCINA = { x: 2, y: 3, w: 6, h: 4 };
const AnimatedRect = Animated.createAnimatedComponent(Rect);

/** Pizarra del paso 4: la piscina cae dentro del patio y tapa pasto; al acertar, el pasto que queda se ilumina. */
export function VisualPatioPiscina({ resuelto }: { resuelto: boolean }) {
  const [ancho, setAncho] = useState(0);
  const caida = useSharedValue(resuelto ? 1 : 0);
  const brillo = useSharedValue(resuelto ? 1 : 0);
  const lado = Math.max(120, Math.min(ancho - 70, 220));
  const u = lado / PATIO;
  const x0 = (ancho - lado) / 2;
  const y0 = 22;
  const alto = y0 + lado + 8;

  useEffect(() => {
    caida.set(withDelay(250, withTiming(1, { duration: 700, easing: Easing.out(Easing.back(1.6)), reduceMotion: RM })));
  }, [caida]);
  useEffect(() => {
    brillo.set(withTiming(resuelto ? 1 : 0, { duration: 600, easing: EASE_IN_OUT, reduceMotion: RM }));
  }, [brillo, resuelto]);

  const pasto = useAnimatedProps(() => ({ fillOpacity: 0.22 + 0.4 * brillo.get() }));
  const estiloPiscina = useAnimatedStyle(() => ({
    opacity: caida.get() > 0.05 ? 1 : 0,
    transform: [{ translateY: (caida.get() - 1) * (y0 + (PISCINA.y + PISCINA.h) * u) }],
  }));

  return (
    <View style={stylesPatio.caja} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      {ancho > 0 && (
        <View style={{ width: ancho, height: alto }}>
          <Svg width={ancho} height={alto}>
            <AnimatedRect x={x0} y={y0} width={lado} height={lado} fill={C_OK} animatedProps={pasto} />
            {Array.from({ length: PATIO - 1 }, (_, i) => (
              <Line
                key={`v${i}`}
                x1={x0 + (i + 1) * u}
                y1={y0}
                x2={x0 + (i + 1) * u}
                y2={y0 + lado}
                stroke="#0B1020"
                strokeOpacity={0.35}
                strokeWidth={1}
              />
            ))}
            {Array.from({ length: PATIO - 1 }, (_, j) => (
              <Line
                key={`h${j}`}
                x1={x0}
                y1={y0 + (j + 1) * u}
                x2={x0 + lado}
                y2={y0 + (j + 1) * u}
                stroke="#0B1020"
                strokeOpacity={0.35}
                strokeWidth={1}
              />
            ))}
            <Rect x={x0} y={y0} width={lado} height={lado} fill="none" stroke={C_OK} strokeWidth={2.5} />
            <SvgText x={x0 + lado / 2} y={y0 - 7} fill={colors.textSecondary} fontSize={12} fontWeight="bold" textAnchor="middle">
              10 m
            </SvgText>
            <SvgText x={x0 - 8} y={y0 + lado / 2 + 4} fill={colors.textSecondary} fontSize={12} fontWeight="bold" textAnchor="end">
              10 m
            </SvgText>
            {resuelto && (
              <SvgText x={x0 + lado / 2} y={y0 + 1.5 * u + 5} fill="#dcfce7" fontSize={14} fontWeight="bold" textAnchor="middle">
                Pasto: 76 m²
              </SvgText>
            )}
          </Svg>
          <Animated.View
            style={[
              stylesPatio.piscina,
              { left: x0 + PISCINA.x * u, top: y0 + PISCINA.y * u, width: PISCINA.w * u, height: PISCINA.h * u },
              estiloPiscina,
            ]}>
            <Text style={stylesPatio.piscinaTxt}>{resuelto ? '− 24 m²' : 'Piscina'}</Text>
            <Text style={[stylesPatio.medida, stylesPatio.medidaArriba]}>6 m</Text>
            <Text style={[stylesPatio.medida, stylesPatio.medidaLado]}>4 m</Text>
          </Animated.View>
        </View>
      )}
      <Text style={[stylesPatio.pie, resuelto && { color: '#86efac' }]}>
        {resuelto ? '100 − 24 = 76 m² de pasto' : 'Pasto = todo el patio − lo que tapa la piscina'}
      </Text>
    </View>
  );
}

const stylesPatio = StyleSheet.create({
  caja: { width: '100%', gap: 6 },
  piscina: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: '#7dd3fc',
    backgroundColor: '#0369a1',
  },
  piscinaTxt: { color: '#e0f2fe', fontSize: 14, fontWeight: '900' },
  medida: { position: 'absolute', color: '#e0f2fe', fontSize: 11, fontWeight: '800' },
  medidaArriba: { top: 3, alignSelf: 'center' },
  medidaLado: { right: 5 },
  pie: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
});

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'Perímetro ≠ área', detalle: 'El borde se mide en m; lo de adentro en m²', color: C_B },
  { regla: 'Paralelogramo = b × h', detalle: 'h es la perpendicular, nunca el lado inclinado', color: C_K },
  { regla: 'Trapecio = (B + b) × h / 2', detalle: 'Promedia las bases y multiplica por la altura', color: C_C },
  { regla: 'Círculo: A = π r² · P = 2π r', detalle: 'Si te dan el diámetro, divídelo por 2', color: C_A },
];

/** Gráfico de cierre de L25. */
export function GraficoAreasReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={RotateInUpLeft.duration(440)
            .delay(i * 160)
            .reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
      <Animated.Text entering={FadeIn.duration(300).delay(780).reduceMotion(RM)} style={styles.trampa}>
        Zona sombreada = figura grande − figura de adentro.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  grande: { color: '#e2e8f0', fontSize: 20, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  lienzo: { borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  rueda: { position: 'absolute' },
  leyenda: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  leyendaItem: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1.5 },
  leyendaTxt: { fontSize: 13, fontWeight: '900', fontVariant: ['tabular-nums'] },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 16, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  trampa: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
});
