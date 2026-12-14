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
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L16 · Función Exponencial. Mecánicas propias (distintas de las torres de la L7, el árbol de la L38,
 * la fotocopiadora de la L51 y la prensa de la L6):
 * Intro: dos frascos de bacterias; en uno cada célula se divide en dos (las hijas se separan de la
 * madre) y en el otro entran 2 por hora. Pasos: probar una regla sobre una cadena de valores y verla
 * recorrer los eslabones (el primero que no calza se pone rojo); calcar una curva eligiendo a y b
 * con la curva propia encima; y un duplicador que «disfraza» cada número como potencia de 2 contando
 * los toques de ×2, para igualar bases.
 * Colores fijos: a (valor inicial) = ámbar, b (base) = violeta, x = cyan, lineal = slate.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.23, 1, 0.32, 1);
const C_A = '#fbbf24';
const C_B = '#a78bfa';
const C_X = '#22d3ee';
const C_LIN = '#94a3b8';
const C_OK = '#4ade80';
const C_ERR = '#f87171';
const LIENZO = '#0B1020';

const fmt = (n: number) => (n < 0 ? `−${-n}` : String(n));
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (n: number) => String(n).split('').map((d) => SUP[d] ?? d).join('');

function useAncho(): [number, (e: LayoutChangeEvent) => void] {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e) => setAncho(Math.round(e.nativeEvent.layout.width))];
}

type Tono = { claro: string; base: string; canto: string };
const T_A: Tono = { claro: '#fcd34d', base: '#b45309', canto: '#78350f' };
const T_B: Tono = { claro: '#a78bfa', base: '#6d28d9', canto: '#3b0764' };
const T_S: Tono = { claro: '#475569', base: '#1e293b', canto: '#020617' };
const T_OK: Tono = { claro: '#86efac', base: '#15803d', canto: '#14532d' };
const T_ERR: Tono = { claro: '#fca5a5', base: '#b91c1c', canto: '#450a0a' };

/** Ficha con volumen: degradado, canto inferior oscuro y borde de luz. */
function Pieza({ children, tono, ancho, marcada = false }: { children: ReactNode; tono: Tono; ancho?: number; marcada?: boolean }) {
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

// ─── Plano ──────────────────────────────────────────────────────────────────────────────

type Plano = { ux: number; uy: number; ox: number; oy: number; alto: number; xmin: number; xmax: number; ymin: number; ymax: number };

function crearPlano(ancho: number, xmin: number, xmax: number, ymin: number, ymax: number, alto: number, izq = 30): Plano {
  const der = 12;
  const arr = 12;
  const aba = 22;
  const ux = (ancho - izq - der) / (xmax - xmin);
  const uy = (alto - arr - aba) / (ymax - ymin);
  return { ux, uy, ox: izq - xmin * ux, oy: arr + ymax * uy, alto, xmin, xmax, ymin, ymax };
}
const sx = (pl: Plano, x: number) => pl.ox + x * pl.ux;
const sy = (pl: Plano, y: number) => pl.oy - y * pl.uy;

function trazo(pl: Plano, f: (x: number) => number, desde = pl.xmin, hasta = pl.xmax) {
  let d = '';
  let dentro = false;
  for (let i = 0; i <= 120; i++) {
    const x = desde + ((hasta - desde) * i) / 120;
    const y = f(x);
    if (y >= pl.ymin && y <= pl.ymax) {
      d += `${dentro ? 'L' : 'M'}${sx(pl, x).toFixed(1)} ${sy(pl, y).toFixed(1)} `;
      dentro = true;
    } else dentro = false;
  }
  return d;
}

function Ejes({ pl, ancho, pasoY, cadaY }: { pl: Plano; ancho: number; pasoY: number; cadaY: number }) {
  const xs: number[] = [];
  for (let x = Math.ceil(pl.xmin); x <= pl.xmax; x++) xs.push(x);
  const ys: number[] = [];
  for (let y = Math.ceil(pl.ymin / pasoY) * pasoY; y <= pl.ymax; y += pasoY) ys.push(y);
  return (
    <>
      <Rect x={0} y={0} width={ancho} height={pl.alto} fill={LIENZO} rx={14} />
      {xs.map((x) => (
        <Line key={`gx${x}`} x1={sx(pl, x)} y1={sy(pl, pl.ymax)} x2={sx(pl, x)} y2={sy(pl, pl.ymin)} stroke="#1e293b" strokeWidth={1} />
      ))}
      {ys.map((y) => (
        <Line key={`gy${y}`} x1={sx(pl, pl.xmin)} y1={sy(pl, y)} x2={sx(pl, pl.xmax)} y2={sy(pl, y)} stroke="#1e293b" strokeWidth={1} />
      ))}
      <Line x1={sx(pl, pl.xmin)} y1={sy(pl, 0)} x2={sx(pl, pl.xmax)} y2={sy(pl, 0)} stroke="#64748b" strokeWidth={1.8} />
      <Line x1={sx(pl, 0)} y1={sy(pl, pl.ymax)} x2={sx(pl, 0)} y2={sy(pl, pl.ymin)} stroke="#64748b" strokeWidth={1.8} />
      {xs.map((x) => (
        <SvgText key={`ex${x}`} x={sx(pl, x)} y={sy(pl, pl.ymin) + 15} fill={colors.textMuted} fontSize={10.5} textAnchor="middle">{fmt(x)}</SvgText>
      ))}
      {ys
        .filter((y) => Math.round(y / pasoY) % Math.round(cadaY / pasoY) === 0)
        .map((y) => (
          <SvgText key={`ey${y}`} x={sx(pl, pl.xmin) - 5} y={sy(pl, y) + 4} fill={colors.textMuted} fontSize={10.5} textAnchor="end">{fmt(y)}</SvgText>
        ))}
    </>
  );
}

// ─── Intro: dos frascos de bacterias ────────────────────────────────────────────────────

const HORAS = 6;
const CUPO = 64;
/** Casillas de una grilla 8 × 8 ordenadas desde el centro hacia afuera: la colonia crece como mancha. */
const CASILLAS = Array.from({ length: CUPO }, (_, i) => ({ c: i % 8, f: Math.floor(i / 8) }))
  .map((p) => ({ ...p, d: Math.hypot(p.c - 3.5, p.f - 3.5), ang: Math.atan2(p.f - 3.5, p.c - 3.5) }))
  .sort((p, q) => p.d - q.d || p.ang - q.ang);

function Celula({ x, y, dx, dy, r, color }: { x: number; y: number; dx: number; dy: number; r: number; color: string }) {
  const t = useSharedValue(dx === 0 && dy === 0 ? 1 : 0);
  useEffect(() => {
    t.set(withTiming(1, { duration: 520, easing: EASE, reduceMotion: RM }));
  }, [t]);
  const estilo = useAnimatedStyle(() => ({
    transform: [{ translateX: dx * (1 - t.get()) }, { translateY: dy * (1 - t.get()) }, { scale: 0.55 + 0.45 * t.get() }],
  }));
  return (
    <Animated.View
      style={[{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, backgroundColor: color, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.45)' }, estilo]}
    />
  );
}

function Frasco({ titulo, regla, cantidad, color, ancho, dividir }: {
  titulo: string; regla: string; cantidad: number; color: string; ancho: number; dividir: boolean;
}) {
  const lado = ancho - 16;
  const paso = lado / 8;
  const r = Math.max(4, paso * 0.36);
  const pos = (i: number) => ({ x: 8 + (CASILLAS[i].c + 0.5) * paso, y: 8 + (CASILLAS[i].f + 0.5) * paso });
  return (
    <View style={[styles.frasco, { width: ancho }]}>
      <Text style={[styles.frascoTitulo, { color }]}>{titulo}</Text>
      <Text style={styles.frascoRegla}>{regla}</Text>
      <View style={[styles.placa, { width: lado + 16, height: lado + 16 }]}>
        {Array.from({ length: Math.min(cantidad, CUPO) }, (_, i) => {
          const p = pos(i);
          // Al dividirse, la hija i nace de la madre i − (mitad de la colonia); en el frasco que suma, entran desde arriba.
          const potencia = 2 ** Math.floor(Math.log2(Math.max(1, i)));
          const madre = i === 0 ? p : dividir ? pos(i - potencia) : { x: p.x, y: -12 };
          return <Celula key={i} x={p.x} y={p.y} dx={madre.x - p.x} dy={madre.y - p.y} r={r} color={color} />;
        })}
      </View>
      <Text style={[styles.frascoCuenta, { color }]}>{cantidad}</Text>
    </View>
  );
}

export function EscenaExponencialFrascos({ onMeta }: { onMeta: () => void }) {
  const [ancho, onLayout] = useAncho();
  const [hora, setHora] = useState(0);
  const logrado = hora >= HORAS;

  useEffect(() => {
    if (logrado) onMeta();
  }, [logrado, onMeta]);

  const a = 2 ** hora;
  const b = 1 + 2 * hora;
  const anchoFrasco = ancho > 0 ? (ancho - 10) / 2 : 0;
  const estado = logrado
    ? '64 contra 13: el frasco que se duplica se llenó. Multiplicar le gana a sumar, aunque parta más lento.'
    : hora === 0
      ? 'Los dos frascos parten con 1 bacteria. Haz pasar las horas.'
      : hora < 3
        ? `Por ahora el frasco B va ${b > a ? 'adelante' : 'igual'}: ${b} contra ${a}.`
        : hora === 3
          ? '¡El frasco A pasó al B! 8 contra 7.'
          : 'La diferencia crece cada hora. ¿Qué pasará en la hora 6?';

  return (
    <Tarjeta logrado={logrado}>
      <View onLayout={onLayout} style={styles.frascos}>
        {anchoFrasco > 0 && (
          <>
            <Frasco titulo="Frasco A" regla="cada una se divide en 2" cantidad={a} color={C_B} ancho={anchoFrasco} dividir />
            <Frasco titulo="Frasco B" regla="entran 2 por hora" cantidad={b} color={C_LIN} ancho={anchoFrasco} dividir={false} />
          </>
        )}
      </View>
      <View style={styles.tablaHoras}>
        <View style={styles.tablaFila}>
          <Text style={[styles.tablaRotulo, { color: C_X }]}>hora</Text>
          {Array.from({ length: HORAS + 1 }, (_, h) => (
            <Text key={h} style={[styles.tablaCelda, { color: C_X }]}>{h}</Text>
          ))}
        </View>
        <View style={styles.tablaFila}>
          <Text style={[styles.tablaRotulo, { color: C_B }]}>A</Text>
          {Array.from({ length: HORAS + 1 }, (_, h) => (
            <Text key={h} style={[styles.tablaCelda, { color: h <= hora ? colors.text : 'transparent' }]}>{2 ** h}</Text>
          ))}
        </View>
        <View style={styles.tablaFila}>
          <Text style={[styles.tablaRotulo, { color: C_LIN }]}>B</Text>
          {Array.from({ length: HORAS + 1 }, (_, h) => (
            <Text key={h} style={[styles.tablaCelda, { color: h <= hora ? colors.text : 'transparent' }]}>{1 + 2 * h}</Text>
          ))}
        </View>
      </View>
      <Text style={[styles.estado, logrado && { color: '#86efac' }]}>{estado}</Text>
      {logrado && <Resultado texto="A: 1 · 2ˣ (multiplica por 2) · B: 1 + 2x (suma 2)" />}
      <BotonMarca texto={logrado ? 'Pasaron 6 horas' : 'Pasa 1 hora'} icono="time-outline" onPress={() => setHora((h) => Math.min(HORAS, h + 1))} deshabilitado={logrado} />
    </Tarjeta>
  );
}

// ─── Paso 1: la cadena ──────────────────────────────────────────────────────────────────

type Regla = { txt: string; f: (n: number) => number };
const CADENAS: { valores: number[]; reglas: Regla[]; correcta: string; resultado: string }[] = [
  {
    valores: [5, 15, 45, 135],
    reglas: [
      { txt: '+ 10', f: (n) => n + 10 },
      { txt: '× 3', f: (n) => n * 3 },
      { txt: '+ 30', f: (n) => n + 30 },
      { txt: '× 5', f: (n) => n * 5 },
    ],
    correcta: '× 3',
    resultado: 'Exponencial que crece: cada eslabón se multiplica por b = 15 ÷ 5 = 3.',
  },
  {
    valores: [3, 7, 11, 15],
    reglas: [
      { txt: '× 2', f: (n) => n * 2 },
      { txt: '+ 4', f: (n) => n + 4 },
      { txt: '× 3', f: (n) => n * 3 },
      { txt: '+ 5', f: (n) => n + 5 },
    ],
    correcta: '+ 4',
    resultado: 'Esta es lineal, no exponencial: se suma 4 cada vez. 7 ÷ 3 y 11 ÷ 7 no dan lo mismo.',
  },
  {
    valores: [80, 40, 20, 10],
    reglas: [
      { txt: '− 40', f: (n) => n - 40 },
      { txt: '× 2', f: (n) => n * 2 },
      { txt: '× ½', f: (n) => n / 2 },
      { txt: '− 20', f: (n) => n - 20 },
    ],
    correcta: '× ½',
    resultado: 'Exponencial que decrece: b = 40 ÷ 80 = ½. Con 0 < b < 1, cada eslabón es la mitad del anterior.',
  },
];

export function EscenaExponencialCadena({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = CADENAS.length - 1;
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [probada, setProbada] = useState<string | null>(acertado ? CADENAS[ultima].correcta : null);
  const [intento, setIntento] = useState(0);
  const terminado = useRef(acertado);

  const cad = CADENAS[ronda] ?? CADENAS[0];
  const regla = cad.reglas.find((r) => r.txt === probada);
  // Hasta qué eslabón calza la regla probada (−1: ninguno probado).
  const falla = regla ? cad.valores.slice(0, -1).findIndex((v, i) => regla.f(v) !== cad.valores[i + 1]) : -1;
  const bien = !!regla && falla === -1;

  const probar = (txt: string) => {
    const c = CADENAS[ronda];
    const r = c?.reglas.find((x) => x.txt === txt);
    if (!c || !r || terminado.current || (probada === c.correcta)) return;
    setProbada(txt);
    setIntento((n) => n + 1);
    const k = c.valores.slice(0, -1).findIndex((v, i) => r.f(v) !== c.valores[i + 1]);
    if (k !== -1) {
      const v = c.valores[k];
      const obtenido = r.f(v);
      onError(k === 0
        ? `${v} ${r.txt} = ${obtenido}, no ${c.valores[1]}. La regla tiene que llevar de cada eslabón al siguiente.`
        : `${r.txt} funciona ${k === 1 ? 'en el primer salto' : `en los primeros ${k} saltos`}, pero ${v} ${r.txt} = ${obtenido}, no ${c.valores[k + 1]}. Tiene que servir en todos.`);
      return;
    }
    if (ronda === ultima) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setRonda(ronda + 1);
    setProbada(null);
  };

  return (
    <Tarjeta logrado={bien && ronda === ultima}>
      <Text style={styles.progreso}>Cadena {ronda + 1} de {CADENAS.length}</Text>
      <View style={styles.cadena}>
        {cad.valores.map((v, i) => {
          const estado = !regla ? 'neutro' : falla === -1 || i <= falla ? 'ok' : i === falla + 1 ? 'mal' : 'neutro';
          return (
            <View key={`${ronda}-${i}`} style={styles.eslabonGrupo}>
              {i > 0 && (
                <View style={styles.enlace}>
                  {regla && (i - 1 < falla || falla === -1) ? (
                    <Animated.View key={`${intento}-${i}`} entering={ZoomIn.delay((i - 1) * 180).duration(200).reduceMotion(RM)}>
                      <Ionicons name="checkmark-circle" size={18} color={C_OK} />
                    </Animated.View>
                  ) : regla && i - 1 === falla ? (
                    <Animated.View key={`${intento}-${i}`} entering={ZoomIn.delay((i - 1) * 180).duration(200).reduceMotion(RM)}>
                      <Ionicons name="close-circle" size={18} color={C_ERR} />
                    </Animated.View>
                  ) : (
                    <View style={styles.enlaceLinea} />
                  )}
                </View>
              )}
              <Pieza tono={estado === 'ok' ? T_OK : estado === 'mal' ? T_ERR : T_S} ancho={58}>
                <Text style={styles.piezaTxt}>{v}</Text>
              </Pieza>
            </View>
          );
        })}
      </View>
      {regla && <Text style={styles.reglaProbada}>Regla probada: {regla.txt}</Text>}
      {bien ? (
        <>
          <Resultado texto={cad.resultado} />
          {ronda < ultima && <BotonMarca texto="Siguiente cadena" icono="arrow-forward" onPress={siguiente} />}
        </>
      ) : (
        <>
          <Text style={styles.nota}>¿Qué regla lleva de cada eslabón al siguiente? Pruébala y mira si recorre toda la cadena.</Text>
          <View style={styles.reglas}>
            {cad.reglas.map((r) => (
              <Pressable key={r.txt} onPress={() => probar(r.txt)} accessibilityRole="button" accessibilityLabel={`Probar la regla ${r.txt}`}
                style={({ pressed }) => [styles.regla, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                <Pieza tono={r.txt.startsWith('×') ? T_B : T_S}>
                  <Text style={styles.piezaTxt}>{r.txt}</Text>
                </Pieza>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: calcar la curva ────────────────────────────────────────────────────────────

type Opcion = { valor: number; txt: string; pista: string };
const RONDAS_CALCO: { a: number; b: number; ymax: number; pasoY: number; opcionesA: Opcion[]; opcionesB: Opcion[]; resultado: string }[] = [
  {
    a: 3, b: 2, ymax: 26, pasoY: 2,
    opcionesA: [
      { valor: 6, txt: '6', pista: '6 es f(1), el valor después de 1 paso. a es el valor en x = 0: donde la curva corta el eje y.' },
      { valor: 3, txt: '3', pista: '' },
      { valor: 1, txt: '1', pista: 'Con a = 1 la curva partiría en (0, 1). Mira dónde corta el eje y.' },
    ],
    opcionesB: [
      { valor: 3, txt: '3', pista: 'b no es el valor inicial: es por cuánto se multiplica en cada paso. Divide dos valores seguidos: 6 ÷ 3.' },
      { valor: 0.5, txt: '½', pista: 'Con b = ½ la curva bajaría. Esta sube: b tiene que ser mayor que 1.' },
      { valor: 2, txt: '2', pista: '' },
    ],
    resultado: 'f(x) = 3 · 2ˣ: corta el eje y en (0, 3) y se duplica en cada paso.',
  },
  {
    a: 16, b: 0.5, ymax: 18, pasoY: 2,
    opcionesA: [
      { valor: 8, txt: '8', pista: '8 es f(1). El valor inicial es el de x = 0.' },
      { valor: 2, txt: '2', pista: '2 es f(3). El valor inicial es el de x = 0, donde la curva corta el eje y.' },
      { valor: 16, txt: '16', pista: '' },
    ],
    opcionesB: [
      { valor: 0.5, txt: '½', pista: '' },
      { valor: 2, txt: '2', pista: 'Con b = 2 la curva subiría. Esta baja a la mitad en cada paso: 8 ÷ 16 = ½.' },
      { valor: -8, txt: '−8', pista: 'Restar 8 sería lineal, y la base no puede ser negativa. Divide dos valores seguidos: 8 ÷ 16.' },
    ],
    resultado: 'f(x) = 16 · (½)ˣ: parte en 16 y en cada paso queda la mitad.',
  },
];

export function EscenaExponencialCalco({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_CALCO.length - 1;
  const inicial = RONDAS_CALCO[acertado ? ultima : 0];
  const [ancho, onLayout] = useAncho();
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [a, setA] = useState<number | null>(acertado ? inicial.a : null);
  const [b, setB] = useState<number | null>(acertado ? inicial.b : null);
  const [fase, setFase] = useState<'calcar' | 'bien' | 'asintota' | 'listo'>(acertado ? 'listo' : 'calcar');
  const [respuesta, setRespuesta] = useState<number | null>(acertado ? 1 : null);
  const terminado = useRef(acertado);

  const r = RONDAS_CALCO[ronda] ?? RONDAS_CALCO[0];
  const pl = crearPlano(ancho, 0, 5, 0, r.ymax, 200, 30);
  const objetivo = (x: number) => r.a * r.b ** x;

  const comprobar = () => {
    const rr = RONDAS_CALCO[ronda];
    if (!rr || a === null || b === null) return;
    const oa = rr.opcionesA.find((o) => o.valor === a);
    const ob = rr.opcionesB.find((o) => o.valor === b);
    if (oa?.pista) return onError(oa.pista);
    if (ob?.pista) return onError(ob.pista);
    setFase(ronda === ultima ? 'asintota' : 'bien');
  };
  const siguiente = () => {
    setRonda(ronda + 1);
    setA(null);
    setB(null);
    setFase('calcar');
  };
  const responder = (i: number) => {
    if (terminado.current) return;
    setRespuesta(i);
    if (i !== 1) {
      onError('Cada paso multiplica por ½: 2, 1, 0,5, 0,25… siempre queda la mitad de algo positivo. Se acerca a 0, pero nunca llega.');
      return;
    }
    terminado.current = true;
    setFase('listo');
    onCompletado();
  };

  const calcado = fase !== 'calcar';
  const extender = fase === 'asintota' || fase === 'listo';

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.progreso}>Curva {ronda + 1} de {RONDAS_CALCO.length}</Text>
      <View style={styles.formula}>
        <Text style={styles.formulaTxt}>f(x) =</Text>
        <Pieza tono={a === null ? T_S : T_A}><Text style={styles.piezaTxt}>{a === null ? 'a' : fmt(a)}</Text></Pieza>
        <Text style={styles.formulaTxt}>·</Text>
        <Pieza tono={b === null ? T_S : T_B}><Text style={styles.piezaTxt}>{b === null ? 'b' : b === 0.5 ? '(½)' : b < 0 ? `(${fmt(b)})` : fmt(b)}</Text></Pieza>
        <Text style={styles.exponente}>x</Text>
      </View>
      <View onLayout={onLayout} style={{ height: 200 }}>
        {ancho > 0 && (
          <Svg width={ancho} height={pl.alto}>
            <Ejes pl={pl} ancho={ancho} pasoY={r.pasoY} cadaY={r.pasoY * 2} />
            <Path d={trazo(pl, objetivo, 0, extender ? 5 : 3)} stroke={calcado ? C_OK : '#475569'} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.65} />
            {[0, 1, 2, 3].map((x) => (
              <Circle key={x} cx={sx(pl, x)} cy={sy(pl, objetivo(x))} r={5.5} fill={calcado ? C_OK : '#cbd5e1'} />
            ))}
            {[0, 1, 2, 3].map((x) => (
              <SvgText key={`t${x}`} x={sx(pl, x) + 8} y={sy(pl, objetivo(x)) - 7} fill={colors.text} fontSize={11} fontWeight="900">
                {`${objetivo(x)}`}
              </SvgText>
            ))}
            {a !== null && b !== null && b > 0 && !calcado && (
              <Path d={trazo(pl, (x) => a * b ** x, 0, 5)} stroke={C_A} strokeWidth={2.5} strokeDasharray="6 5" fill="none" />
            )}
            {extender && (
              <SvgText x={sx(pl, 5) - 4} y={sy(pl, r.ymax * 0.35)} fill={C_X} fontSize={12} fontWeight="900" textAnchor="end">¿llega a 0?</SvgText>
            )}
          </Svg>
        )}
      </View>
      {fase === 'calcar' && (
        <>
          <Text style={styles.nota}>Elige a y b. Tu curva (punteada) aparece encima: haz que calce con la gris.</Text>
          <View style={styles.filaOpciones}>
            <Text style={[styles.rotuloOpcion, { color: C_A }]}>a =</Text>
            {r.opcionesA.map((o) => (
              <Pressable key={o.txt} onPress={() => setA(o.valor)} accessibilityRole="button" accessibilityLabel={`a igual ${o.txt}`} style={styles.flex1}>
                <Pieza tono={a === o.valor ? T_A : T_S}><Text style={styles.piezaTxt}>{o.txt}</Text></Pieza>
              </Pressable>
            ))}
          </View>
          <View style={styles.filaOpciones}>
            <Text style={[styles.rotuloOpcion, { color: C_B }]}>b =</Text>
            {r.opcionesB.map((o) => (
              <Pressable key={o.txt} onPress={() => setB(o.valor)} accessibilityRole="button" accessibilityLabel={`b igual ${o.txt}`} style={styles.flex1}>
                <Pieza tono={b === o.valor ? T_B : T_S}><Text style={styles.piezaTxt}>{o.txt}</Text></Pieza>
              </Pressable>
            ))}
          </View>
          <BotonMarca texto="Comprobar" icono="checkmark" onPress={comprobar} deshabilitado={a === null || b === null} />
        </>
      )}
      {fase === 'bien' && (
        <>
          <Resultado texto={r.resultado} />
          <BotonMarca texto="Siguiente curva" icono="arrow-forward" onPress={siguiente} />
        </>
      )}
      {(fase === 'asintota' || fase === 'listo') && (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.pregunta}>
          {fase === 'asintota' && <Resultado texto={r.resultado} />}
          <Text style={styles.nota}>Si sigues hacia la derecha, ¿la curva llega a tocar el eje x?</Text>
          <Segmentado opciones={['Sí, llega a 0', 'No, nunca lo toca']} elegida={respuesta} onElegir={responder} color={C_B} />
        </Animated.View>
      )}
      {fase === 'listo' && <Resultado texto="Nunca toca el eje x: y = 0 es una asíntota. Con a > 0, la función siempre es positiva." />}
    </Tarjeta>
  );
}

// ─── Paso 3: el duplicador (igualar bases) ──────────────────────────────────────────────

const RONDAS_DUP: {
  ecuacion: string;
  numeros: number[];
  reescrita: string;
  instruccion: string;
  opciones: { txt: string; pista: string }[];
  resultado: string;
}[] = [
  {
    ecuacion: '2ˣ = 8',
    numeros: [8],
    reescrita: '2ˣ = 2³',
    instruccion: 'Las bases son iguales. ¿Qué dice eso de los exponentes?',
    opciones: [
      { txt: 'x = 8', pista: '8 es el resultado, no el exponente: 2⁸ = 256.' },
      { txt: 'x = 4', pista: '8 ÷ 2 = 4, pero 2⁴ = 16. Cuenta las veces que duplicaste.' },
      { txt: 'x = 3', pista: '' },
    ],
    resultado: '2ˣ = 2³ → x = 3. Comprueba: 2 · 2 · 2 = 8.',
  },
  {
    ecuacion: '4ˣ = 32',
    numeros: [4, 32],
    reescrita: '(2²)ˣ = 2⁵',
    instruccion: 'Potencia de una potencia: (2²)ˣ = 2²ˣ. ¿Qué ecuación queda con los exponentes?',
    opciones: [
      { txt: '2 + x = 5', pista: 'En (2²)ˣ los exponentes se multiplican, no se suman: queda 2 · x.' },
      { txt: '2x = 5', pista: '' },
      { txt: 'x = 5', pista: 'La base de la izquierda es 2², no 2: el exponente es 2 · x, no x.' },
    ],
    resultado: '2x = 5 → x = 5/2 = 2,5. Comprueba: con x = 5/2, el exponente 2x vale 5 y 2⁵ = 32.',
  },
];

export function EscenaExponencialDuplicador({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const ultima = RONDAS_DUP.length - 1;
  const [ronda, setRonda] = useState(acertado ? ultima : 0);
  const [indice, setIndice] = useState(acertado ? RONDAS_DUP[ultima].numeros.length : 0);
  const [toques, setToques] = useState(0);
  const [disfrazados, setDisfrazados] = useState<number[]>(acertado ? [2, 5] : []);
  const [listo, setListo] = useState(acertado);
  const [elegida, setElegida] = useState<number | null>(null);
  const terminado = useRef(acertado);

  const r = RONDAS_DUP[ronda] ?? RONDAS_DUP[0];
  const disfrazando = indice < r.numeros.length;
  const objetivo = r.numeros[Math.min(indice, r.numeros.length - 1)];
  const valor = 2 ** toques;

  const duplicar = () => {
    if (!disfrazando) return;
    setToques((t) => t + 1);
  };
  const reiniciar = () => setToques(0);
  const confirmar = () => {
    const rr = RONDAS_DUP[ronda];
    const meta = rr?.numeros[indice];
    if (!rr || meta === undefined) return;
    if (valor < meta) {
      onError(`Todavía vas en ${valor}. Sigue duplicando hasta llegar justo a ${meta}.`);
      return;
    }
    if (valor > meta) {
      onError(`Te pasaste: ${valor} es más que ${meta}. Vuelve a 1 y detente justo en ${meta}.`);
      return;
    }
    setDisfrazados((d) => [...d, toques]);
    setIndice(indice + 1);
    setToques(0);
  };
  const elegir = (i: number) => {
    const rr = RONDAS_DUP[ronda];
    const op = rr?.opciones[i];
    if (!rr || !op || listo) return;
    setElegida(i);
    if (op.pista) {
      onError(op.pista);
      return;
    }
    setListo(true);
    if (ronda === ultima && !terminado.current) {
      terminado.current = true;
      onCompletado();
    }
  };
  const siguiente = () => {
    setRonda(ronda + 1);
    setIndice(0);
    setToques(0);
    setDisfrazados([]);
    setListo(false);
    setElegida(null);
  };

  return (
    <Tarjeta logrado={listo && ronda === ultima}>
      <Text style={styles.progreso}>Ecuación {ronda + 1} de {RONDAS_DUP.length}</Text>
      <Text style={styles.grande}>{r.ecuacion}</Text>
      <View style={styles.disfraces}>
        {r.numeros.map((n, i) => (
          <View key={n} style={[styles.disfraz, i === indice && disfrazando && styles.disfrazActivo]}>
            <Text style={styles.disfrazNum}>{n}</Text>
            <Text style={styles.disfrazIgual}>=</Text>
            <Text style={[styles.disfrazPot, { color: disfrazados[i] !== undefined ? C_B : colors.textMuted }]}>
              {disfrazados[i] !== undefined ? `2${sup(disfrazados[i])}` : '2?'}
            </Text>
          </View>
        ))}
      </View>
      {disfrazando ? (
        <View style={styles.duplicador}>
          <Text style={styles.nota}>Disfraza {objetivo} como potencia de 2: parte en 1 y duplica hasta llegar justo a {objetivo}.</Text>
          <Animated.View key={toques} entering={ZoomIn.duration(200).reduceMotion(RM)}>
            <Pieza tono={valor > objetivo ? T_ERR : valor === objetivo ? T_OK : T_A} ancho={96}>
              <Text style={styles.valorGrande}>{valor}</Text>
            </Pieza>
          </Animated.View>
          <View style={styles.marcas}>
            {toques === 0 ? (
              <Text style={styles.nota}>1 = 2⁰</Text>
            ) : (
              Array.from({ length: toques }, (_, i) => (
                <Animated.View key={i} entering={FadeInDown.duration(180).reduceMotion(RM)} style={styles.marca}>
                  <Text style={styles.marcaTxt}>×2</Text>
                </Animated.View>
              ))
            )}
          </View>
          {toques > 0 && <Text style={styles.cuenta}>Duplicaste {toques} {toques === 1 ? 'vez' : 'veces'}: {valor} = 2{sup(toques)}</Text>}
          <View style={styles.filaBotones}>
            <View style={styles.flex1}>
              <BotonMarca texto="× 2" onPress={duplicar} accesible="Duplicar" />
            </View>
            <BotonMarca texto="" icono="refresh" compacto onPress={reiniciar} accesible="Volver a 1" />
            <View style={styles.flex1}>
              <BotonMarca texto="Listo" icono="checkmark" onPress={confirmar} />
            </View>
          </View>
        </View>
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.pregunta}>
          <Text style={[styles.grande, { color: C_B }]}>{r.reescrita}</Text>
          {listo ? (
            <>
              <Resultado texto={r.resultado} />
              {ronda < ultima && <BotonMarca texto="Siguiente ecuación" icono="arrow-forward" onPress={siguiente} />}
            </>
          ) : (
            <>
              <Text style={styles.nota}>{r.instruccion}</Text>
              <View style={styles.opciones}>
                {r.opciones.map((o, i) => (
                  <Pressable key={o.txt} onPress={() => elegir(i)} accessibilityRole="button" accessibilityLabel={o.txt}
                    style={({ pressed }) => [styles.opcion, elegida === i && o.pista ? styles.opcionMal : null, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
                    <Text style={styles.opcionTxt}>{o.txt}</Text>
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

// ─── Gráfico final ──────────────────────────────────────────────────────────────────────

function MiniCurva({ titulo, nota, crece, color }: { titulo: string; nota: string; crece: boolean; color: string }) {
  const f = (x: number) => (crece ? 2 * 1.6 ** x : 2 * 0.62 ** x);
  // La curva sale por arriba del recuadro en vez de aplanarse: una exponencial no tiene techo.
  let d = '';
  let primero = true;
  for (let i = 0; i <= 40; i++) {
    const x = -2 + (6 * i) / 40;
    const y = f(x);
    if (y > 12.5) break;
    d += `${primero ? 'M' : 'L'}${(12 + ((x + 2) / 6) * 120).toFixed(1)} ${(64 - y * 5).toFixed(1)} `;
    primero = false;
  }
  return (
    <View style={styles.mini}>
      <Text style={[styles.miniTitulo, { color }]}>{titulo}</Text>
      <Svg width="100%" height={76} viewBox="0 0 140 76">
        <Rect x={0} y={0} width={140} height={76} rx={8} fill={LIENZO} />
        <Line x1={52} y1={6} x2={52} y2={70} stroke="#475569" strokeWidth={1.5} />
        <Line x1={6} y1={64} x2={134} y2={64} stroke={C_X} strokeWidth={1.5} strokeDasharray="4 3" />
        <Path d={d} stroke={color} strokeWidth={3} fill="none" />
        <Circle cx={52} cy={54} r={4.5} fill={C_A} />
        <SvgText x={58} y={50} fill={C_A} fontSize={10} fontWeight="900">(0, a)</SvgText>
      </Svg>
      <Text style={styles.miniNota}>{nota}</Text>
    </View>
  );
}

export function GraficoExponencial() {
  return (
    <Tarjeta logrado>
      <Text style={styles.grande}>f(x) = <Text style={{ color: C_A }}>a</Text> · <Text style={{ color: C_B }}>b</Text><Text style={{ color: C_X }}>ˣ</Text></Text>
      <View style={styles.miniGrilla} accessible
        accessibilityLabel="Con b mayor que 1 la curva crece; con b entre 0 y 1 decrece. Ambas cortan el eje y en (0, a) y nunca tocan el eje x.">
        <MiniCurva titulo="b > 1" nota="crece" crece color={C_B} />
        <MiniCurva titulo="0 < b < 1" nota="decrece" crece={false} color={C_X} />
      </View>
      <View style={styles.leyenda}>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_A, fontWeight: '900' }}>a</Text>: valor inicial, el corte (0, a), porque b⁰ = 1</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_B, fontWeight: '900' }}>b</Text>: por cuánto se multiplica en cada paso, f(x+1) ÷ f(x)</Text>
        <Text style={styles.leyendaTxt}><Text style={{ color: C_X, fontWeight: '900' }}>y = 0</Text>: asíntota, la curva nunca la toca</Text>
      </View>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  nota: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  estado: { color: colors.text, fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  grande: { color: colors.text, fontSize: 26, fontWeight: '900', textAlign: 'center' },
  pieza: {
    minWidth: 44, minHeight: 46, paddingHorizontal: 10, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  piezaMarcada: { borderColor: '#fff', borderWidth: 2 },
  piezaTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
  // Frascos
  frascos: { flexDirection: 'row', gap: 10, minHeight: 60 },
  frasco: { alignItems: 'center', gap: 2 },
  frascoTitulo: { fontSize: 15, fontWeight: '900' },
  frascoRegla: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  placa: {
    marginTop: 4, borderRadius: 22, backgroundColor: LIENZO, borderWidth: 2, borderColor: '#334155', overflow: 'hidden',
  },
  frascoCuenta: { fontSize: 28, fontWeight: '900', fontVariant: ['tabular-nums'] },
  tablaHoras: { backgroundColor: LIENZO, borderRadius: 14, padding: 10, gap: 4 },
  tablaFila: { flexDirection: 'row', alignItems: 'center' },
  tablaRotulo: { width: 42, fontSize: 13, fontWeight: '900' },
  tablaCelda: { flex: 1, textAlign: 'center', fontSize: 14.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  // Cadena
  cadena: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'nowrap' },
  eslabonGrupo: { flexDirection: 'row', alignItems: 'center' },
  enlace: { width: 26, alignItems: 'center', justifyContent: 'center' },
  enlaceLinea: { width: 18, height: 4, borderRadius: 2, backgroundColor: '#475569' },
  reglaProbada: { color: colors.textSecondary, fontSize: 13.5, fontWeight: '800', textAlign: 'center' },
  reglas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  regla: { width: '47%' },
  // Calco
  formula: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  formulaTxt: { color: colors.text, fontSize: 22, fontWeight: '900' },
  exponente: { color: C_X, fontSize: 19, fontWeight: '900', alignSelf: 'flex-start', marginLeft: -3, marginTop: -2 },
  filaOpciones: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rotuloOpcion: { width: 34, fontSize: 17, fontWeight: '900' },
  pregunta: { gap: 10 },
  // Duplicador
  disfraces: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  disfraz: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12,
    backgroundColor: LIENZO, borderWidth: 1.5, borderColor: '#334155',
  },
  disfrazActivo: { borderColor: C_A },
  disfrazNum: { color: colors.text, fontSize: 18, fontWeight: '900' },
  disfrazIgual: { color: colors.textMuted, fontSize: 16, fontWeight: '900' },
  disfrazPot: { fontSize: 18, fontWeight: '900' },
  duplicador: { alignItems: 'center', gap: 10 },
  valorGrande: { color: '#fff', fontSize: 30, fontWeight: '900', fontVariant: ['tabular-nums'] },
  marcas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5, minHeight: 28 },
  marca: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: 'rgba(167,139,250,0.2)', borderWidth: 1, borderColor: C_B },
  marcaTxt: { color: '#ddd6fe', fontSize: 12.5, fontWeight: '900' },
  cuenta: { color: C_B, fontSize: 14.5, fontWeight: '900', textAlign: 'center' },
  filaBotones: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  opciones: { gap: 8 },
  opcion: {
    minHeight: 48, borderRadius: 14, borderWidth: 1.5, borderColor: '#334155', backgroundColor: LIENZO,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  opcionMal: { borderColor: C_ERR },
  opcionTxt: { color: colors.text, fontSize: 17, fontWeight: '800' },
  // Gráfico
  miniGrilla: { flexDirection: 'row', gap: 8 },
  mini: { flex: 1, gap: 3, alignItems: 'center' },
  miniTitulo: { fontSize: 14, fontWeight: '900' },
  miniNota: { color: colors.textMuted, fontSize: 11.5, fontWeight: '700' },
  leyenda: { gap: 3, alignItems: 'center' },
  leyendaTxt: { color: colors.textSecondary, fontSize: 13.5, textAlign: 'center' },
});
