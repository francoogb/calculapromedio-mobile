import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';

/**
 * Pizarras animadas de los pasos numéricos de Geometría (L22, L24, L26, L41 y L27). Cada una
 * muestra la situación con una animación que explica la idea (sin dar el número) y, al acertar,
 * completa el dibujo con el resultado. Animaciones: cable que se tiende, sombras que crecen bajo
 * rayos paralelos, figura que crece a través del centro, centímetro que se estira a escala, agua
 * que llena una pecera, caras de un cubo que se encienden, rampa que se levanta y escalera que se
 * desliza por la pared.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.77, 0, 0.175, 1);
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_C = '#f472b6';
const C_K = '#a78bfa';
const C_OK = '#4ade80';
const C_AGUA = '#38bdf8';
const C_TXT = colors.textSecondary;

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

type Punto = { x: number; y: number };

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

/** Avance de la animación de entrada (0 → 1). */
function useEntrada(retraso = 250, duracion = 1000) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(retraso, withTiming(1, { duration: duracion, easing: EASE, reduceMotion: RM })));
  }, [p, retraso, duracion]);
  return p;
}

/** 0 → 1 al acertar (con un retraso opcional para escalonar). */
function useResuelto(resuelto: boolean, retraso = 0) {
  const r = useSharedValue(resuelto ? 1 : 0);
  useEffect(() => {
    r.set(withDelay(resuelto ? retraso : 0, withTiming(resuelto ? 1 : 0, { duration: 600, easing: EASE, reduceMotion: RM })));
  }, [r, resuelto, retraso]);
  return r;
}

function Marco({
  onLayout,
  pie,
  resuelto,
  children,
}: {
  onLayout: (e: LayoutChangeEvent) => void;
  pie: string;
  resuelto: boolean;
  children: ReactNode;
}) {
  return (
    <View style={styles.caja} onLayout={onLayout}>
      {children}
      <Text style={[styles.pie, resuelto && styles.pieOk]}>{pie}</Text>
    </View>
  );
}

function Etq({
  x,
  y,
  children,
  color = C_TXT,
  anchor = 'middle',
  size = 12,
  halo = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
  /** Contorno oscuro para que la letra se lea aunque pase una línea cerca. */
  halo?: boolean;
}) {
  return (
    <>
      {halo && (
        <SvgText
          x={x}
          y={y}
          fill="#111827"
          stroke="#111827"
          strokeWidth={4}
          strokeLinejoin="round"
          fontSize={size}
          fontWeight="bold"
          textAnchor={anchor}>
          {children}
        </SvgText>
      )}
      <SvgText x={x} y={y} fill={color} fontSize={size} fontWeight="bold" textAnchor={anchor}>
        {children}
      </SvgText>
    </>
  );
}

// ─── L22 · Paso 4: el cable del poste ───────────────────────────────────────────────────

/** Poste de 12 m y punto a 5 m: el cable se tiende desde la punta (hipotenusa). */
export function VisualPosteCable({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 1100);
  const s = Math.max(8, Math.min((ancho - 130) / 5, 13));
  const xb = ancho / 2 - 2.5 * s;
  const yb = 12 * s + 18;
  const T = { x: xb, y: yb - 12 * s };
  const B = { x: xb + 5 * s, y: yb };
  const cable = useAnimatedProps(() => ({ x2: T.x + (B.x - T.x) * p.get(), y2: T.y + (B.y - T.y) * p.get() }));

  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '12² + 5² = 144 + 25 = 169 → el cable mide 13 m' : 'El cable es la hipotenusa: el poste y el suelo son los catetos'}>
      {ancho > 0 && (
        <Svg width={ancho} height={yb + 24}>
          <Line x1={xb - 30} y1={yb} x2={B.x + 30} y2={yb} stroke="#64748b" strokeWidth={2} />
          <Rect x={xb - 4} y={T.y} width={8} height={12 * s} rx={2} fill="#94a3b8" />
          <Path d={`M ${xb + 4} ${yb - 11} L ${xb + 15} ${yb - 11} L ${xb + 15} ${yb}`} fill="none" stroke={C_TXT} strokeWidth={1.5} />
          <AnimatedLine x1={T.x} y1={T.y} animatedProps={cable} stroke={C_K} strokeWidth={3} strokeLinecap="round" />
          <Circle cx={B.x} cy={B.y} r={4.5} fill={C_K} />
          <Etq x={xb - 12} y={(T.y + yb) / 2 + 4} color={C_A} anchor="end">
            12 m
          </Etq>
          <Etq x={(xb + B.x) / 2} y={yb + 17} color={C_B}>
            5 m
          </Etq>
          <Etq x={(T.x + B.x) / 2 + 14} y={(T.y + B.y) / 2 - 4} color={resuelto ? C_OK : C_K} anchor="start" size={13}>
            {resuelto ? '13 m' : '?'}
          </Etq>
        </Svg>
      )}
    </Marco>
  );
}

// ─── L24 · Paso 4: sombras a la misma hora ──────────────────────────────────────────────

/** Poste de 2 m con sombra de 3 m y edificio con sombra de 15 m: rayos de sol paralelos. */
export function VisualSombras({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 1200);
  const s = Math.max(6, Math.min((ancho - 40) / 20, 15));
  const x0 = 20;
  const yb = 10 * s + 26;
  const xe = x0 + 5 * s;
  const sombraPoste = useAnimatedProps(() => ({ x2: x0 + 3 * s * p.get() }));
  const sombraEdificio = useAnimatedProps(() => ({ x2: xe + 15 * s * p.get() }));
  const rayoPoste = useAnimatedProps(() => ({ x2: x0 + 3 * s * p.get(), y2: yb - 2 * s + 2 * s * p.get() }));
  const rayoEdificio = useAnimatedProps(() => ({ x2: xe + 15 * s * p.get(), y2: yb - 10 * s + 10 * s * p.get() }));

  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={
        resuelto
          ? '2 / 3 = h / 15 → h = 10 m: la sombra es 5 veces más larga y la altura también'
          : 'Mismo sol: altura ÷ sombra da lo mismo para el poste y para el edificio'
      }>
      {ancho > 0 && (
        <Svg width={ancho} height={yb + 24}>
          <Circle cx={16} cy={14} r={9} fill={C_B} />
          <Line x1={8} y1={yb} x2={ancho - 8} y2={yb} stroke="#64748b" strokeWidth={2} />
          <AnimatedLine x1={x0} y1={yb} y2={yb} animatedProps={sombraPoste} stroke="#0f172a" strokeWidth={7} />
          <AnimatedLine x1={xe} y1={yb} y2={yb} animatedProps={sombraEdificio} stroke="#0f172a" strokeWidth={7} />
          <AnimatedLine x1={x0} y1={yb - 2 * s} animatedProps={rayoPoste} stroke={C_B} strokeWidth={1.5} strokeDasharray="5 4" />
          <AnimatedLine x1={xe} y1={yb - 10 * s} animatedProps={rayoEdificio} stroke={C_B} strokeWidth={1.5} strokeDasharray="5 4" />
          <Line x1={x0} y1={yb} x2={x0} y2={yb - 2 * s} stroke={C_A} strokeWidth={5} strokeLinecap="round" />
          <Rect x={xe - 1.8 * s} y={yb - 10 * s} width={1.8 * s} height={10 * s} fill="#334155" stroke="#64748b" strokeWidth={1.5} />
          {[0.22, 0.42, 0.62, 0.82].map((f) => (
            <Rect key={f} x={xe - 1.35 * s} y={yb - 10 * s + f * 10 * s - 4} width={0.9 * s} height={5} fill="#475569" />
          ))}
          <Etq x={x0 + 6} y={yb - 2 * s - 6} color={C_A} anchor="start">
            2 m
          </Etq>
          <Etq x={x0 + 1.5 * s} y={yb + 17}>
            3 m
          </Etq>
          <Etq x={xe + 7.5 * s} y={yb + 17}>
            15 m
          </Etq>
          <Etq x={xe - 1.8 * s - 6} y={yb - 5 * s + 4} color={resuelto ? C_OK : C_B} anchor="end" size={13}>
            {resuelto ? '10 m' : '?'}
          </Etq>
        </Svg>
      )}
    </Marco>
  );
}

// ─── L26 · Paso 3: el área con k = −3 ───────────────────────────────────────────────────

const FIG_K: Punto[] = [
  { x: 0.8, y: 0.3 },
  { x: 2.2, y: 0.3 },
  { x: 0.8, y: 1.4 },
]; // relativa a O, con y hacia arriba
const K_AREA = -3;

/** El triángulo viaja por los rayos, cruza O y queda 3 veces más grande. Al acertar se ve teselado en 9 copias. */
export function VisualAreaK({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const k = useSharedValue(1);
  const r = useResuelto(resuelto);
  const u = Math.max(10, Math.min((ancho - 30) / 8.8, 26));
  const O = { x: 15 + 6.6 * u, y: 28 + 1.4 * u };
  const alto = O.y + 4.2 * u + 14;
  const a = (q: Punto, kk: number) => ({ x: O.x + kk * q.x * u, y: O.y - kk * q.y * u });

  useEffect(() => {
    k.set(withDelay(400, withTiming(K_AREA, { duration: 1500, easing: EASE, reduceMotion: RM })));
  }, [k]);

  const imagen = useAnimatedProps(() => {
    const kk = k.get();
    const p = FIG_K.map((q) => `${O.x + kk * q.x * u} ${O.y - kk * q.y * u}`);
    return { d: `M ${p[0]} L ${p[1]} L ${p[2]} Z` };
  });
  const teselado = useAnimatedProps(() => ({ opacity: r.get() }));

  const [A, B, C] = FIG_K.map((q) => a(q, K_AREA));
  const mezcla = (p: Punto, q: Punto, t: number) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  const cortes: [Punto, Punto][] = [];
  for (const t of [1 / 3, 2 / 3]) {
    cortes.push([mezcla(A, B, t), mezcla(A, C, t)], [mezcla(B, A, t), mezcla(B, C, t)], [mezcla(C, A, t), mezcla(C, B, t)]);
  }
  const original = FIG_K.map((q) => a(q, 1));

  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'Lados × 3 → caben 3² = 9 copias del original: 9 · 8 = 72 cm²' : 'Mira cómo crece: cada lado de la imagen mide 3 veces más'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          {FIG_K.map((q, i) => {
            const de = a(q, 1.2);
            const hasta = a(q, -3.25);
            return <Line key={i} x1={de.x} y1={de.y} x2={hasta.x} y2={hasta.y} stroke={C_C} strokeWidth={1.2} strokeDasharray="4 4" />;
          })}
          <AnimatedPath animatedProps={imagen} fill={`${C_B}44`} stroke={C_B} strokeWidth={2.5} strokeLinejoin="round" />
          <AnimatedG animatedProps={teselado}>
            {cortes.map(([p, q], i) => (
              <Line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={C_B} strokeWidth={1.5} />
            ))}
          </AnimatedG>
          <Polygon points={original.map((q) => `${q.x},${q.y}`).join(' ')} fill={`${C_A}55`} stroke={C_A} strokeWidth={2.5} />
          <Circle cx={O.x} cy={O.y} r={6} fill={C_C} stroke="#ffffff" strokeWidth={2} />
          <Etq x={O.x + 4} y={O.y + 18} color={C_C} anchor="start">
            O
          </Etq>
          <Etq x={O.x + 1.5 * u} y={O.y - 1.4 * u - 7} color={C_A}>
            8 cm²
          </Etq>
          <Etq x={(A.x + B.x) / 2} y={A.y - 7} color={resuelto ? C_OK : C_B} size={13}>
            {resuelto ? '72 cm²' : '? cm²'}
          </Etq>
        </Svg>
      )}
    </Marco>
  );
}

// ─── L26 · Paso 4: escala 1:50 ──────────────────────────────────────────────────────────

/** Un centímetro del plano se estira hasta 50 cm reales; al acertar aparecen los 6 tramos de la pared. */
export function VisualPlanoEscala({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(400, 1100);
  const r = useResuelto(resuelto);
  const x0 = 16;
  const b = Math.max(30, (ancho - 2 * x0) / 6);
  const c = Math.max(8, Math.min(b / 4, 14));
  const yPlano = 30;
  const yReal = 84;
  const bloque = useAnimatedProps(() => ({ width: c + (b - c) * p.get(), y: yPlano + (yReal - yPlano) * p.get() }));
  const etiqueta = useAnimatedProps(() => ({ opacity: Math.max(0, (p.get() - 0.75) / 0.25) }));
  const resto = useAnimatedProps(() => ({ opacity: r.get() }));

  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '6 · 50 = 300 cm = 3 m' : 'Escala 1:50: cada centímetro del plano son 50 cm de pared real'}>
      {ancho > 0 && (
        <Svg width={ancho} height={yReal + 52}>
          <Etq x={x0} y={18} anchor="start">
            En el plano: 6 cm
          </Etq>
          {Array.from({ length: 6 }, (_, i) => (
            <Rect key={i} x={x0 + i * c} y={yPlano} width={c} height={12} fill={i === 0 ? `${C_K}66` : '#1e293b'} stroke={C_A} strokeWidth={1.2} />
          ))}
          <Etq x={x0} y={yReal - 12} anchor="start">
            En la realidad
          </Etq>
          <AnimatedG animatedProps={resto}>
            {Array.from({ length: 5 }, (_, i) => (
              <G key={i}>
                <Rect x={x0 + (i + 1) * b} y={yReal} width={b} height={22} fill={`${C_K}33`} stroke={C_K} strokeWidth={1.5} />
                <Etq x={x0 + (i + 1.5) * b} y={yReal + 15} color="#ddd6fe" size={10}>
                  50 cm
                </Etq>
              </G>
            ))}
            <Line x1={x0} y1={yReal + 32} x2={x0 + 6 * b} y2={yReal + 32} stroke={C_OK} strokeWidth={1.5} />
            <Etq x={x0 + 3 * b} y={yReal + 47} color={C_OK} size={13}>
              300 cm = 3 m
            </Etq>
          </AnimatedG>
          <AnimatedRect x={x0} height={22} animatedProps={bloque} fill={`${C_K}66`} stroke={C_K} strokeWidth={1.5} />
          <AnimatedG animatedProps={etiqueta}>
            <Etq x={x0 + b / 2} y={yReal + 15} color="#ffffff" size={10}>
              50 cm
            </Etq>
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

// ─── L41 · Paso 3: la pecera en litros ──────────────────────────────────────────────────

const PEC = { L: 50, D: 30, H: 20 };

/** Pecera isométrica de 50 × 30 × 20 que se llena de agua. */
export function VisualPecera({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 1600);
  const s = Math.max(1.5, Math.min((ancho - 50) / 69.3, 3.4));
  const cx = (ancho - 69.3 * s) / 2 + 26 * s;
  const cy = PEC.H * s + 12;
  const alto = cy + 40 * s + 24;
  const iso = (x: number, y: number, z: number) => ({ x: cx + (x - y) * 0.866 * s, y: cy + (x + y) * 0.5 * s - z * s });
  const cara = (pts: [number, number, number][]) =>
    pts
      .map(([x, y, z], i) => {
        const q = iso(x, y, z);
        return `${i ? 'L' : 'M'} ${q.x} ${q.y}`;
      })
      .join(' ') + ' Z';

  const { L, D, H } = PEC;
  const aguaIzq = useAnimatedProps(() => {
    const h = H * p.get();
    const q = (x: number, y: number, z: number) => `${cx + (x - y) * 0.866 * s} ${cy + (x + y) * 0.5 * s - z * s}`;
    return { d: `M ${q(0, D, 0)} L ${q(L, D, 0)} L ${q(L, D, h)} L ${q(0, D, h)} Z` };
  });
  const aguaDer = useAnimatedProps(() => {
    const h = H * p.get();
    const q = (x: number, y: number, z: number) => `${cx + (x - y) * 0.866 * s} ${cy + (x + y) * 0.5 * s - z * s}`;
    return { d: `M ${q(L, 0, 0)} L ${q(L, D, 0)} L ${q(L, D, h)} L ${q(L, 0, h)} Z` };
  });
  const aguaArriba = useAnimatedProps(() => {
    const h = H * p.get();
    const q = (x: number, y: number, z: number) => `${cx + (x - y) * 0.866 * s} ${cy + (x + y) * 0.5 * s - z * s}`;
    return { d: `M ${q(0, 0, h)} L ${q(L, 0, h)} L ${q(L, D, h)} L ${q(0, D, h)} Z` };
  });

  const arista = (a: [number, number, number], b: [number, number, number], oculta = false) => {
    const p1 = iso(...a);
    const p2 = iso(...b);
    return (
      <Line
        key={`${a.join()}-${b.join()}`}
        x1={p1.x}
        y1={p1.y}
        x2={p2.x}
        y2={p2.y}
        stroke={oculta ? '#475569' : '#cbd5e1'}
        strokeWidth={oculta ? 1 : 1.8}
        strokeDasharray={oculta ? '4 4' : undefined}
      />
    );
  };
  const m50 = iso(L / 2, D, 0);
  const m30 = iso(L, D / 2, 0);
  const m20 = iso(L, 0, H / 2);

  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '50 · 30 · 20 = 30 000 cm³ = 30 litros' : '1 litro = 1000 cm³: lo que cabe en un cubo de 10 cm de lado'}>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          {arista([0, 0, 0], [L, 0, 0], true)}
          {arista([0, 0, 0], [0, D, 0], true)}
          {arista([0, 0, 0], [0, 0, H], true)}
          <AnimatedPath animatedProps={aguaArriba} fill={C_AGUA} fillOpacity={0.45} />
          <AnimatedPath animatedProps={aguaIzq} fill={C_AGUA} fillOpacity={0.35} />
          <AnimatedPath animatedProps={aguaDer} fill={C_AGUA} fillOpacity={0.22} />
          <Path
            d={cara([
              [0, 0, H],
              [L, 0, H],
              [L, D, H],
              [0, D, H],
            ])}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth={1.8}
          />
          {arista([0, D, 0], [L, D, 0])}
          {arista([L, 0, 0], [L, D, 0])}
          {arista([0, D, 0], [0, D, H])}
          {arista([L, D, 0], [L, D, H])}
          {arista([L, 0, 0], [L, 0, H])}
          <Etq x={m50.x - 8} y={m50.y + 18} color={C_A} anchor="end">
            50 cm
          </Etq>
          <Etq x={m30.x + 8} y={m30.y + 18} color={C_B} anchor="start">
            30 cm
          </Etq>
          <Etq x={m20.x + 8} y={m20.y + 4} color={C_C} anchor="start">
            20 cm
          </Etq>
          {resuelto && (
            <Etq x={iso(L / 2, D / 2, H).x} y={iso(L / 2, D / 2, H).y + 5} color="#ffffff" size={14}>
              30 L
            </Etq>
          )}
        </Svg>
      )}
    </Marco>
  );
}

// ─── L41 · Paso 4: cubo de 64 cm³ ───────────────────────────────────────────────────────

const ARISTA = 4;

/** Cubo de 64 cm³: al acertar se cuadricula en 4 × 4 y sus caras se encienden una tras otra. */
export function VisualCubo64({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(200, 700);
  const r1 = useResuelto(resuelto, 0);
  const r2 = useResuelto(resuelto, 250);
  const r3 = useResuelto(resuelto, 500);
  const s = Math.max(10, Math.min((ancho - 90) / 6.93, 24));
  const cx = ancho / 2;
  const cy = ARISTA * s + 14;
  const alto = cy + 4 * s + 26;
  const iso = (x: number, y: number, z: number) => ({ x: cx + (x - y) * 0.866 * s, y: cy + (x + y) * 0.5 * s - z * s });
  const cara = (pts: [number, number, number][]) =>
    pts
      .map(([x, y, z], i) => {
        const q = iso(x, y, z);
        return `${i ? 'L' : 'M'} ${q.x} ${q.y}`;
      })
      .join(' ') + ' Z';
  const a = ARISTA;
  const entrada = useAnimatedProps(() => ({ opacity: p.get() }));
  const luz1 = useAnimatedProps(() => ({ fillOpacity: 0.18 + 0.4 * r1.get() }));
  const luz2 = useAnimatedProps(() => ({ fillOpacity: 0.12 + 0.4 * r2.get() }));
  const luz3 = useAnimatedProps(() => ({ fillOpacity: 0.08 + 0.4 * r3.get() }));
  const grilla = useAnimatedProps(() => ({ opacity: r1.get() }));

  const lineas: [Punto, Punto][] = [];
  for (let i = 1; i < a; i++) {
    lineas.push([iso(i, 0, a), iso(i, a, a)], [iso(0, i, a), iso(a, i, a)]); // arriba
    lineas.push([iso(i, a, 0), iso(i, a, a)], [iso(0, a, i), iso(a, a, i)]); // izquierda
    lineas.push([iso(a, i, 0), iso(a, i, a)], [iso(a, 0, i), iso(a, a, i)]); // derecha
  }
  const base = iso(a / 2, a, 0);

  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={
        resuelto
          ? 'a = 4 (4 · 4 · 4 = 64). Cada cara: 4 · 4 = 16 cm². Son 6 caras: 6 · 16 = 96 cm²'
          : 'Primero la arista: ¿qué número multiplicado 3 veces por sí mismo da 64?'
      }>
      {ancho > 0 && (
        <Svg width={ancho} height={alto}>
          <AnimatedG animatedProps={entrada}>
            <AnimatedPath
              d={cara([
                [0, 0, a],
                [a, 0, a],
                [a, a, a],
                [0, a, a],
              ])}
              animatedProps={luz1}
              fill={C_K}
              stroke={C_K}
              strokeWidth={2}
            />
            <AnimatedPath
              d={cara([
                [0, a, 0],
                [a, a, 0],
                [a, a, a],
                [0, a, a],
              ])}
              animatedProps={luz2}
              fill={C_K}
              stroke={C_K}
              strokeWidth={2}
            />
            <AnimatedPath
              d={cara([
                [a, 0, 0],
                [a, a, 0],
                [a, a, a],
                [a, 0, a],
              ])}
              animatedProps={luz3}
              fill={C_K}
              stroke={C_K}
              strokeWidth={2}
            />
            <AnimatedG animatedProps={grilla}>
              {lineas.map(([q1, q2], i) => (
                <Line key={i} x1={q1.x} y1={q1.y} x2={q2.x} y2={q2.y} stroke="#ddd6fe" strokeOpacity={0.6} strokeWidth={1} />
              ))}
            </AnimatedG>
            <Etq x={iso(a / 2, a / 2, a).x} y={iso(a / 2, a / 2, a).y + 5} color="#ffffff" size={13}>
              V = 64 cm³
            </Etq>
            <Etq x={base.x - 10} y={base.y + 18} color={resuelto ? C_OK : C_B} anchor="end" size={13}>
              {resuelto ? 'a = 4 cm' : 'a = ?'}
            </Etq>
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

// ─── L27 · Paso 3: rampa de 8 m a 30° ───────────────────────────────────────────────────

/** La rampa se levanta desde el suelo hasta 30°; la altura (cateto opuesto) crece con ella. */
export function VisualRampa30({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 1200);
  const s = Math.max(12, Math.min((ancho - 70) / 6.93, 30));
  const A = { x: (ancho - 6.93 * s) / 2, y: 4 * s + 26 };
  const ANG = Math.PI / 6;
  const RA = 30;
  const rampa = useAnimatedProps(() => {
    const t = ANG * p.get();
    return { x2: A.x + 8 * s * Math.cos(t), y2: A.y - 8 * s * Math.sin(t) };
  });
  const altura = useAnimatedProps(() => {
    const t = ANG * p.get();
    const x = A.x + 8 * s * Math.cos(t);
    return { x1: x, x2: x, y2: A.y - 8 * s * Math.sin(t) };
  });
  const arco = useAnimatedProps(() => {
    const t = ANG * p.get();
    return { d: `M ${A.x + RA} ${A.y} A ${RA} ${RA} 0 0 0 ${A.x + RA * Math.cos(t)} ${A.y - RA * Math.sin(t)}` };
  });
  const textos = useAnimatedProps(() => ({ opacity: Math.max(0, (p.get() - 0.7) / 0.3) }));
  const E = { x: A.x + 8 * s * Math.cos(ANG), y: A.y - 8 * s * Math.sin(ANG) };

  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'sen 30° = h / 8 = ½ → h = 4 m' : 'La altura es el cateto opuesto al ángulo de 30°; la rampa es la hipotenusa'}>
      {ancho > 0 && (
        <Svg width={ancho} height={A.y + 22}>
          <Line x1={A.x - 14} y1={A.y} x2={E.x + 20} y2={A.y} stroke="#64748b" strokeWidth={2} />
          <AnimatedLine y1={A.y} animatedProps={altura} stroke={C_C} strokeWidth={2.5} strokeDasharray="6 4" />
          <AnimatedPath animatedProps={arco} fill="none" stroke={C_B} strokeWidth={2} />
          <AnimatedLine x1={A.x} y1={A.y} animatedProps={rampa} stroke={C_K} strokeWidth={6} strokeLinecap="round" />
          <AnimatedG animatedProps={textos}>
            <Etq x={(A.x + E.x) / 2 - 6} y={(A.y + E.y) / 2 - 10} color={C_K} anchor="end">
              8 m
            </Etq>
            <Etq x={A.x + RA + 8} y={A.y - 6} color={C_B} anchor="start">
              30°
            </Etq>
            <Etq x={E.x + 8} y={(A.y + E.y) / 2 + 4} color={resuelto ? C_OK : C_C} anchor="start" size={13}>
              {resuelto ? 'h = 4 m' : 'h = ?'}
            </Etq>
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

// ─── L27 · Paso 4: escalera de 6 m a 60° ────────────────────────────────────────────────

/** La escalera resbala desde la pared hasta formar 60° con el suelo; la distancia al muro es el cateto adyacente. */
export function VisualEscalera60({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 1300);
  const s = Math.max(12, Math.min((ancho - 80) / 6, 27));
  const W = ancho / 2 + 1.6 * s;
  const yb = 6 * s + 18;
  const ANG0 = (86 * Math.PI) / 180;
  const ANG = Math.PI / 3;
  const RA = 26;
  const escalera = useAnimatedProps(() => {
    const t = ANG0 + (ANG - ANG0) * p.get();
    return { x1: W - 6 * s * Math.cos(t), y2: yb - 6 * s * Math.sin(t) };
  });
  const distancia = useAnimatedProps(() => {
    const t = ANG0 + (ANG - ANG0) * p.get();
    return { x1: W - 6 * s * Math.cos(t) };
  });
  const arco = useAnimatedProps(() => {
    const t = ANG0 + (ANG - ANG0) * p.get();
    const x = W - 6 * s * Math.cos(t);
    return { d: `M ${x + RA} ${yb} A ${RA} ${RA} 0 0 0 ${x + RA * Math.cos(t)} ${yb - RA * Math.sin(t)}` };
  });
  const textos = useAnimatedProps(() => ({ opacity: Math.max(0, (p.get() - 0.7) / 0.3) }));
  const pie = W - 6 * s * Math.cos(ANG);

  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? 'cos 60° = d / 6 = ½ → d = 3 m' : 'La distancia a la pared es el cateto adyacente al ángulo de 60°'}>
      {ancho > 0 && (
        <Svg width={ancho} height={yb + 26}>
          <Rect x={W} y={yb - 6 * s - 8} width={12} height={6 * s + 8} fill="#475569" />
          <Line x1={pie - 40} y1={yb} x2={W + 12} y2={yb} stroke="#64748b" strokeWidth={2} />
          <AnimatedLine y1={yb} x2={W} y2={yb} animatedProps={distancia} stroke={C_A} strokeWidth={3} strokeDasharray="6 4" />
          <AnimatedPath animatedProps={arco} fill="none" stroke={C_B} strokeWidth={2} />
          <AnimatedLine y1={yb} x2={W} animatedProps={escalera} stroke={C_K} strokeWidth={7} strokeLinecap="round" />
          <AnimatedLine y1={yb} x2={W} animatedProps={escalera} stroke="#0B1020" strokeWidth={7} strokeDasharray="2 9" />
          <AnimatedG animatedProps={textos}>
            <Etq x={(pie + W) / 2 - 12} y={(yb + yb - 6 * s * Math.sin(ANG)) / 2} color={C_K} anchor="end">
              6 m
            </Etq>
            <Etq x={pie + RA + 6} y={yb - 10} color={C_B} anchor="start">
              60°
            </Etq>
            <Etq x={(pie + W) / 2} y={yb + 18} color={resuelto ? C_OK : C_A} size={13}>
              {resuelto ? 'd = 3 m' : 'd = ?'}
            </Etq>
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

// ─── Desafíos: dibujos sobrios (la situación, sin el número) ────────────────────────────

/** Recorre el borde de un rectángulo al acertar (el perímetro se «camina»). */
function BordeRecorrido({ x, y, w, h, r }: { x: number; y: number; w: number; h: number; r: { get: () => number } }) {
  const total = 2 * (w + h);
  const trazo = useAnimatedProps(() => ({ strokeDashoffset: total * (1 - r.get()) }));
  return (
    <AnimatedRect
      x={x}
      y={y}
      width={w}
      height={h}
      fill="none"
      stroke={C_OK}
      strokeWidth={4}
      strokeDasharray={`${total} ${total}`}
      animatedProps={trazo}
    />
  );
}

/** L22 · Desafío: rectángulo con diagonal 26 y un lado 10. */
export function VisualDiagonalRect({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 900);
  const r = useResuelto(resuelto, 150);
  const u = Math.max(6, Math.min((ancho - 80) / 24, 11));
  const w = 24 * u;
  const h = 10 * u;
  const x = (ancho - w) / 2;
  const y = 14;
  const diagonal = useAnimatedProps(() => ({ x2: x + w * p.get(), y2: y + h * p.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={
        resuelto
          ? '26² − 10² = 576 → el otro lado mide 24. Perímetro: 2 · 10 + 2 · 24 = 68 cm'
          : 'La diagonal parte el rectángulo en dos triángulos rectángulos'
      }>
      {ancho > 0 && (
        <Svg width={ancho} height={y + h + 26}>
          <Rect x={x} y={y} width={w} height={h} fill={`${C_A}14`} stroke={C_A} strokeWidth={2} />
          <BordeRecorrido x={x} y={y} w={w} h={h} r={r} />
          <AnimatedLine x1={x} y1={y} animatedProps={diagonal} stroke={C_K} strokeWidth={2.5} />
          <Etq x={x + w / 2 + 8} y={y + h / 2 - 6} color={C_K} anchor="start">
            26 cm
          </Etq>
          <Etq x={x - 8} y={y + h / 2 + 4} color={C_A} anchor="end">
            10 cm
          </Etq>
          <Etq x={x + w / 2} y={y + h + 18} color={resuelto ? C_OK : C_B} size={13}>
            {resuelto ? '24 cm' : '?'}
          </Etq>
        </Svg>
      )}
    </Marco>
  );
}

/** L24 · Desafío: dos rectas se cruzan en O entre dos paralelas (AO = 4, OC = 6, BO = 6, OD = ?). */
export function VisualCruceParalelas({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 1000);
  const H = 150;
  const y1 = 24;
  const y2 = y1 + H;
  const O = { x: ancho / 2, y: y1 + 0.4 * H };
  const A = { x: ancho / 2 - 0.12 * ancho, y: y1 };
  const B = { x: ancho / 2 + 0.26 * ancho, y: y1 };
  const prolongar = (q: Punto) => ({ x: O.x + (O.x - q.x) * 1.5, y: O.y + (O.y - q.y) * 1.5 });
  const C = prolongar(A);
  const D = prolongar(B);
  const recta1 = useAnimatedProps(() => ({
    x1: O.x + (A.x - O.x) * p.get(),
    y1: O.y + (A.y - O.y) * p.get(),
    x2: O.x + (C.x - O.x) * p.get(),
    y2: O.y + (C.y - O.y) * p.get(),
  }));
  const recta2 = useAnimatedProps(() => ({
    x1: O.x + (B.x - O.x) * p.get(),
    y1: O.y + (B.y - O.y) * p.get(),
    x2: O.x + (D.x - O.x) * p.get(),
    y2: O.y + (D.y - O.y) * p.get(),
  }));
  const medio = (a: Punto, b: Punto) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const mAO = medio(A, O);
  const mOC = medio(O, C);
  const mBO = medio(B, O);
  const mOD = medio(O, D);
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={resuelto ? '4 / 6 = 6 / OD → 4 · OD = 36 → OD = 9' : 'Las paralelas forman dos triángulos semejantes con vértice en O'}>
      {ancho > 0 && (
        <Svg width={ancho} height={y2 + 24}>
          <Line x1={12} y1={y1} x2={ancho - 12} y2={y1} stroke={C_TXT} strokeWidth={2} />
          <Line x1={12} y1={y2} x2={ancho - 12} y2={y2} stroke={C_TXT} strokeWidth={2} />
          <AnimatedLine animatedProps={recta1} stroke={C_A} strokeWidth={2.5} />
          <AnimatedLine animatedProps={recta2} stroke={C_B} strokeWidth={2.5} />
          <Circle cx={O.x} cy={O.y} r={4} fill={C_C} />
          <Etq x={O.x - 12} y={O.y + 5} color={C_C} anchor="end" size={13} halo>
            O
          </Etq>
          <Etq x={A.x} y={A.y - 8} color={C_A} size={13} halo>
            A
          </Etq>
          <Etq x={C.x} y={C.y + 17} color={C_A} size={13} halo>
            C
          </Etq>
          <Etq x={B.x} y={B.y - 8} color={C_B} size={13} halo>
            B
          </Etq>
          <Etq x={D.x} y={D.y + 17} color={C_B} size={13} halo>
            D
          </Etq>
          <Etq x={mAO.x - 8} y={mAO.y + 4} color={C_A} anchor="end">
            4
          </Etq>
          <Etq x={mOC.x - 8} y={mOC.y + 4} color={C_A} anchor="end">
            6
          </Etq>
          <Etq x={mBO.x + 8} y={mBO.y + 4} color={C_B} anchor="start">
            6
          </Etq>
          <Etq x={mOD.x + 8} y={mOD.y + 4} color={resuelto ? C_OK : C_B} anchor="start" size={13}>
            {resuelto ? '9' : '?'}
          </Etq>
        </Svg>
      )}
    </Marco>
  );
}

/** L25 · Desafío: terreno de 48 m² con un lado de 6 m. */
export function VisualTerreno({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(200, 700);
  const r = useResuelto(resuelto, 150);
  const u = Math.max(8, Math.min((ancho - 80) / 8, 22));
  const w = 8 * u;
  const h = 6 * u;
  const x = (ancho - w) / 2;
  const y = 10;
  const relleno = useAnimatedProps(() => ({ fillOpacity: 0.25 * p.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={
        resuelto ? 'Otro lado: 48 / 6 = 8 m. Perímetro: 6 + 8 + 6 + 8 = 28 m' : 'Del área sale el lado que falta; el perímetro suma los cuatro lados'
      }>
      {ancho > 0 && (
        <Svg width={ancho} height={y + h + 26}>
          <AnimatedRect x={x} y={y} width={w} height={h} fill={C_OK} animatedProps={relleno} stroke="#64748b" strokeWidth={2} />
          <BordeRecorrido x={x} y={y} w={w} h={h} r={r} />
          <Etq x={x + w / 2} y={y + h / 2 + 5} color="#dcfce7" size={14}>
            Área = 48 m²
          </Etq>
          <Etq x={x - 8} y={y + h / 2 + 4} color={C_A} anchor="end">
            6 m
          </Etq>
          <Etq x={x + w / 2} y={y + h + 18} color={resuelto ? C_OK : C_B} size={13}>
            {resuelto ? '8 m' : '?'}
          </Etq>
        </Svg>
      )}
    </Marco>
  );
}

/** L26 · Desafío: O = (2, 1), k = 3, P = (4, 2). El rayo desde O pasa por P. */
export function VisualRayoHomotecia({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 1000);
  const r = useResuelto(resuelto);
  const GX = 10;
  const GY = 5;
  const u = Math.max(14, Math.min((ancho - 40) / GX, 30));
  const x0 = 24;
  const yb = 10 + GY * u;
  const px = (q: Punto) => ({ x: x0 + q.x * u, y: yb - q.y * u });
  const O = px({ x: 2, y: 1 });
  const P = px({ x: 4, y: 2 });
  const F = px({ x: 10, y: 5 });
  const Pi = px({ x: 8, y: 4 });
  const rayo = useAnimatedProps(() => ({ x2: O.x + (F.x - O.x) * p.get(), y2: O.y + (F.y - O.y) * p.get() }));
  const imagen = useAnimatedProps(() => ({ opacity: r.get() }));
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={
        resuelto
          ? 'P′ = O + 3 · (P − O) = (2 + 3 · 2, 1 + 3 · 1) = (8, 4)'
          : 'P′ está en la recta que sale de O y pasa por P, a 3 veces la distancia de O a P'
      }>
      {ancho > 0 && (
        <Svg width={ancho} height={yb + 22}>
          {Array.from({ length: GX + 1 }, (_, i) => (
            <Line key={`v${i}`} x1={x0 + i * u} y1={yb} x2={x0 + i * u} y2={yb - GY * u} stroke="#1e293b" strokeWidth={1} />
          ))}
          {Array.from({ length: GY + 1 }, (_, j) => (
            <Line key={`h${j}`} x1={x0} y1={yb - j * u} x2={x0 + GX * u} y2={yb - j * u} stroke="#1e293b" strokeWidth={1} />
          ))}
          {Array.from({ length: GX + 1 }, (_, i) => (
            <Etq key={`n${i}`} x={x0 + i * u} y={yb + 15} size={10}>
              {i}
            </Etq>
          ))}
          <AnimatedLine x1={O.x} y1={O.y} animatedProps={rayo} stroke={C_C} strokeWidth={1.8} strokeDasharray="5 4" />
          <AnimatedG animatedProps={imagen}>
            <Circle cx={Pi.x} cy={Pi.y} r={6} fill={C_B} stroke="#ffffff" strokeWidth={2} />
            <Etq x={Pi.x - 8} y={Pi.y - 10} color={C_OK} anchor="end" size={13}>
              P′ (8, 4)
            </Etq>
          </AnimatedG>
          <Circle cx={P.x} cy={P.y} r={5} fill={C_A} />
          <Etq x={P.x + 2} y={P.y - 10} color={C_A}>
            P (4, 2)
          </Etq>
          <Circle cx={O.x} cy={O.y} r={5} fill={C_C} />
          <Etq x={O.x} y={O.y + 18} color={C_C}>
            O (2, 1)
          </Etq>
        </Svg>
      )}
    </Marco>
  );
}

/** L41 · Desafío: estanque cilíndrico de diámetro 6 y alto 4 que se levanta desde su base. */
export function VisualEstanque({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(300, 1000);
  const r = useResuelto(resuelto);
  const u = Math.max(10, Math.min((ancho - 120) / 6, 26));
  const rx = 3 * u;
  const ry = 0.35 * rx;
  const cx = ancho / 2;
  const yBase = 4 * u + ry + 22;
  const cuerpo = useAnimatedProps(() => {
    const yt = yBase - 4 * u * p.get();
    return { d: `M ${cx - rx} ${yt} L ${cx - rx} ${yBase} A ${rx} ${ry} 0 0 0 ${cx + rx} ${yBase} L ${cx + rx} ${yt} Z` };
  });
  const tapa = useAnimatedProps(() => ({ cy: yBase - 4 * u * p.get() }));
  const radio = useAnimatedProps(() => ({ opacity: r.get() }));
  const yTop = yBase - 4 * u;
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={
        resuelto ? 'r = 6 / 2 = 3 → V = π · 3² · 4 = 36π m³, así que k = 36' : 'V = área de la base × altura. Ojo: el área de la base usa el radio'
      }>
      {ancho > 0 && (
        <Svg width={ancho} height={yBase + ry + 14}>
          <AnimatedPath animatedProps={cuerpo} fill={`${C_AGUA}33`} stroke={C_AGUA} strokeWidth={2} />
          <AnimatedEllipse cx={cx} rx={rx} ry={ry} animatedProps={tapa} fill={`${C_AGUA}55`} stroke={C_AGUA} strokeWidth={2} />
          <Line x1={cx - rx} y1={yTop} x2={cx + rx} y2={yTop} stroke={C_A} strokeWidth={2} strokeDasharray="4 3" />
          <Etq x={cx} y={yTop - ry - 6} color={C_A}>
            6 m
          </Etq>
          <Etq x={cx + rx + 8} y={(yTop + yBase) / 2 + 4} color={C_B} anchor="start">
            4 m
          </Etq>
          <AnimatedG animatedProps={radio}>
            <Line x1={cx} y1={yTop} x2={cx + rx} y2={yTop} stroke={C_OK} strokeWidth={3} />
            <Etq x={cx + rx / 2} y={yTop + 16} color={C_OK} size={13}>
              r = 3
            </Etq>
            <Etq x={cx} y={(yTop + yBase) / 2 + 14} color="#ffffff" size={14}>
              36π m³
            </Etq>
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

/** L27 · Desafío: triángulo rectángulo con tan α = 3/4 e hipotenusa 20. */
export function VisualTanTriangulo({ resuelto }: { resuelto: boolean }) {
  const [ancho, onLayout] = useAncho();
  const p = useEntrada(200, 800);
  const u = Math.max(8, Math.min((ancho - 110) / 16, 16));
  const A = { x: (ancho - 16 * u) / 2, y: 12 * u + 24 };
  const B = { x: A.x + 16 * u, y: A.y };
  const C = { x: B.x, y: A.y - 12 * u };
  const entrada = useAnimatedProps(() => ({ opacity: p.get() }));
  const ang = Math.atan2(3, 4);
  return (
    <Marco
      onLayout={onLayout}
      resuelto={resuelto}
      pie={
        resuelto
          ? 'Lados 3k, 4k y 5k: 5k = 20 → k = 4 → opuesto = 12 cm, adyacente = 16 cm'
          : 'tan α = opuesto / adyacente = 3/4: los lados van como 3, 4 y 5'
      }>
      {ancho > 0 && (
        <Svg width={ancho} height={A.y + 24}>
          <AnimatedG animatedProps={entrada}>
            <Polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} fill={`${C_K}14`} stroke={C_K} strokeWidth={2.5} strokeLinejoin="round" />
            <Path d={`M ${B.x - 12} ${B.y} L ${B.x - 12} ${B.y - 12} L ${B.x} ${B.y - 12}`} fill="none" stroke={C_TXT} strokeWidth={1.5} />
            <Path
              d={`M ${A.x + 30} ${A.y} A 30 30 0 0 0 ${A.x + 30 * Math.cos(ang)} ${A.y - 30 * Math.sin(ang)}`}
              fill="none"
              stroke={C_B}
              strokeWidth={2}
            />
            <Etq x={A.x + 38} y={A.y - 6} color={C_B} anchor="start">
              α
            </Etq>
            <Etq x={(A.x + C.x) / 2 - 10} y={(A.y + C.y) / 2 - 6} color={C_K} anchor="end">
              20 cm
            </Etq>
            <Etq x={B.x + 8} y={(B.y + C.y) / 2 + 4} color={resuelto ? C_OK : C_C} anchor="start" size={13}>
              {resuelto ? '12 cm' : '?'}
            </Etq>
            <Etq x={(A.x + B.x) / 2} y={A.y + 18} color={resuelto ? C_OK : C_TXT}>
              {resuelto ? '16 cm' : 'adyacente'}
            </Etq>
            <Etq x={A.x + 6 * u} y={A.y - 2 * u} color={C_B} size={13}>
              tan α = 3/4
            </Etq>
          </AnimatedG>
        </Svg>
      )}
    </Marco>
  );
}

const styles = StyleSheet.create({
  caja: { width: '100%', gap: 6 },
  pie: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  pieOk: { color: '#86efac' },
});
