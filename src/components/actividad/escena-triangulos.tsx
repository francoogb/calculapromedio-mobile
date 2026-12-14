import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomInRotate,
} from 'react-native-reanimated';
import Svg, { Line, Path, Polygon, Text as SvgText } from 'react-native-svg';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L21 (Triángulos). Mecánicas propias: arrancar las tres esquinas y juntarlas en una
 * línea recta (suman 180°), palitos con bisagra que intentan cerrar un triángulo (desigualdad
 * triangular) y un triángulo que se duplica girando para formar un paralelogramo (área).
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_C = '#f472b6';
const C_OK = '#4ade80';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
const RAD = Math.PI / 180;

function cuna(r: number, desde: number, hasta: number): string {
  const x1 = r + r * Math.cos(desde * RAD);
  const y1 = r - r * Math.sin(desde * RAD);
  const x2 = r + r * Math.cos(hasta * RAD);
  const y2 = r - r * Math.sin(hasta * RAD);
  return `M ${r} ${r} L ${x1} ${y1} A ${r} ${r} 0 0 0 ${x2} ${y2} Z`;
}

// ─── Intro: arrancar las esquinas ────────────────────────────────────────────────────────

const ANG_A = 50;
const ANG_B = 70;
const ANG_C = 180 - ANG_A - ANG_B;
const R_CUNA = 30;
const ALTO_INTRO = 280;
const Y_BASE = 178;
const Y_LINEA = 238;

type Esquina = { id: 'A' | 'B' | 'C'; ang: number; color: string; inicio: number; final: number };
const ESQUINAS: Esquina[] = [
  { id: 'A', ang: ANG_A, color: C_A, inicio: 0, final: 0 },
  { id: 'C', ang: ANG_C, color: C_C, inicio: 180 + ANG_A, final: ANG_A },
  { id: 'B', ang: ANG_B, color: C_B, inicio: 180 - ANG_B, final: ANG_A + ANG_C },
];

function Cuna({ e, desde, hasta, arrancada }: { e: Esquina; desde: { x: number; y: number }; hasta: { x: number; y: number }; arrancada: boolean }) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (arrancada) p.set(withTiming(1, { duration: 700, easing: EASE_IN_OUT, reduceMotion: RM }));
  }, [arrancada, p]);
  const estilo = useAnimatedStyle(() => {
    const t = p.get();
    // Gira por el camino corto entre la orientación inicial y la final.
    let giro = e.final - e.inicio;
    if (giro > 180) giro -= 360;
    if (giro < -180) giro += 360;
    return {
      opacity: arrancada ? 1 : 0,
      transform: [
        { translateX: (hasta.x - desde.x) * t },
        { translateY: (hasta.y - desde.y) * t - Math.sin(t * Math.PI) * 30 },
        { rotate: `${-(e.inicio + giro * t)}deg` },
      ],
    };
  });
  return (
    <Animated.View style={[styles.cuna, { left: desde.x - R_CUNA, top: desde.y - R_CUNA }, estilo]} pointerEvents="none">
      <Svg width={R_CUNA * 2} height={R_CUNA * 2}>
        <Path d={cuna(R_CUNA, 0, e.ang)} fill={`${e.color}aa`} stroke={e.color} strokeWidth={2} />
      </Svg>
    </Animated.View>
  );
}

/** Fase Descubrir: las tres esquinas juntas forman una línea recta: 50° + 60° + 70° = 180°. */
export function EscenaEsquinas({ onMeta }: { onMeta: () => void }) {
  const [ancho, setAncho] = useState(0);
  const [arrancadas, setArrancadas] = useState<string[]>([]);
  const metaAvisada = useRef(false);
  const completo = arrancadas.length === 3;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const tA = Math.tan(ANG_A * RAD);
  const tB = Math.tan((180 - ANG_B) * RAD);
  // La altura del triángulo es base · k: la base se achica para que el vértice de arriba quepa.
  const k = (tA * tB) / (tB - tA);
  const base = Math.max(60, Math.min(ancho - 60, (Y_BASE - 18) / k));
  const A = { x: (ancho - base) / 2 - base * 0.1, y: Y_BASE };
  const B = { x: A.x + base, y: Y_BASE };
  // C: intersección de las rectas que salen de A (50°) y de B (180° − 70°).
  const cx = (B.x * tB - A.x * tA) / (tB - tA);
  const C = { x: cx, y: A.y - tA * (cx - A.x) };
  const P = { x: ancho / 2, y: Y_LINEA };
  const pos = { A, B, C };

  return (
    <Tarjeta logrado={completo}>
      <View style={styles.lienzo} onLayout={(ev) => setAncho(ev.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <>
            <Svg width={ancho} height={ALTO_INTRO}>
              <Polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} fill="rgba(148,163,184,0.10)" stroke="#e2e8f0" strokeWidth={2.5} />
              <Line x1={20} y1={P.y} x2={ancho - 20} y2={P.y} stroke="#475569" strokeWidth={2} strokeDasharray="6 5" />
              {ESQUINAS.map((e) =>
                arrancadas.includes(e.id) ? null : (
                  <Path
                    key={e.id}
                    d={cuna(R_CUNA, e.inicio, e.inicio + e.ang)}
                    transform={`translate(${pos[e.id].x - R_CUNA} ${pos[e.id].y - R_CUNA})`}
                    fill={`${e.color}aa`}
                    stroke={e.color}
                    strokeWidth={2}
                    onPress={() => setArrancadas((a) => (a.includes(e.id) ? a : [...a, e.id]))}
                  />
                )
              )}
              {completo && (
                <SvgText x={P.x} y={P.y + 26} fill={C_OK} fontSize={14} fontWeight="bold" textAnchor="middle">
                  50° + 60° + 70° = 180°
                </SvgText>
              )}
            </Svg>
            {ESQUINAS.map((e) => (
              <Cuna key={e.id} e={e} desde={pos[e.id]} hasta={P} arrancada={arrancadas.includes(e.id)} />
            ))}
          </>
        )}
      </View>
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'Las tres esquinas juntas forman una línea recta: los ángulos de un triángulo siempre suman 180°.'
          : `Toca cada esquina coloreada para arrancarla (${arrancadas.length} de 3).`}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso: palitos con bisagra (desigualdad triangular) ──────────────────────────────────

const FIJOS = [3, 5];
const CANDIDATOS = [
  { largo: 2, cierra: false, motivo: '3 + 2 = 5: justo igual al otro lado. Los palitos quedan acostados y no se levanta un triángulo.' },
  { largo: 4, cierra: true, motivo: '3 + 4 = 7 > 5: sí cierra.' },
  { largo: 7, cierra: true, motivo: '3 + 5 = 8 > 7: sí cierra.' },
  { largo: 9, cierra: false, motivo: '3 + 5 = 8 < 9: los dos palitos cortos no alcanzan a juntarse.' },
];
const AnimatedLine = Animated.createAnimatedComponent(Line);

/** Con palitos de 3 y 5: ¿qué tercer palito cierra un triángulo? Se predice y luego se prueba. */
export function EscenaPalitos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [indice, setIndice] = useState(acertado ? CANDIDATOS.length : 0);
  const [probado, setProbado] = useState(false);
  const p = useSharedValue(0);
  const logrado = indice >= CANDIDATOS.length;
  const c = CANDIDATOS[Math.min(indice, CANDIDATOS.length - 1)];
  const lados = [...FIJOS, c.largo].sort((x, y) => x - y);
  const [l1, l2, base] = lados;
  const u = Math.min((ancho - 40) / 9, 30);
  const O = { x: (ancho - base * u) / 2, y: 150 };
  const B = { x: O.x + base * u, y: 150 };
  // Ángulos finales: si cierra, por el teorema del coseno; si no, quedan acostados.
  const cierra = l1 + l2 > base;
  const angO = cierra ? Math.acos((l1 * l1 + base * base - l2 * l2) / (2 * l1 * base)) : 0;
  const angB = cierra ? Math.acos((l2 * l2 + base * base - l1 * l1) / (2 * l2 * base)) : 0;

  const probar = (prediccion: boolean) => {
    if (probado || logrado) return;
    setProbado(true);
    p.set(0);
    p.set(withTiming(1, { duration: 900, easing: EASE_IN_OUT, reduceMotion: RM }));
    if (prediccion !== c.cierra) {
      onError(`Predijiste mal. ${c.motivo} La suma de los dos lados menores tiene que ser mayor que el lado mayor.`);
    }
  };

  const siguiente = () => {
    setProbado(false);
    p.set(0);
    const n = indice + 1;
    setIndice(n);
    if (n === CANDIDATOS.length) onCompletado();
  };

  const izq = useAnimatedProps(() => {
    const a = Math.PI / 2 + (angO - Math.PI / 2) * p.get();
    return { x2: O.x + l1 * u * Math.cos(a), y2: O.y - l1 * u * Math.sin(a) };
  });
  const der = useAnimatedProps(() => {
    const a = Math.PI / 2 + (angB - Math.PI / 2) * p.get();
    return { x2: B.x - l2 * u * Math.cos(a), y2: B.y - l2 * u * Math.sin(a) };
  });

  return (
    <Tarjeta logrado={logrado}>
      {logrado ? (
        <Resultado texto="Cierran 4 y 7; no cierran 2 ni 9. Los dos lados menores tienen que sumar más que el mayor" />
      ) : (
        <>
          <Text style={styles.consigna}>
            Palitos de 3 y 5. ¿Un palito de <Text style={{ color: C_B }}>{c.largo}</Text> cierra un triángulo?
          </Text>
          <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
            {ancho > 0 && (
              <Svg width={ancho} height={180}>
                <Line x1={O.x} y1={O.y} x2={B.x} y2={B.y} stroke={C_B} strokeWidth={7} strokeLinecap="round" />
                <AnimatedLine x1={O.x} y1={O.y} animatedProps={izq} stroke={C_A} strokeWidth={7} strokeLinecap="round" />
                <AnimatedLine x1={B.x} y1={B.y} animatedProps={der} stroke={C_C} strokeWidth={7} strokeLinecap="round" />
                <SvgText x={(O.x + B.x) / 2} y={O.y + 24} fill={C_B} fontSize={13} fontWeight="bold" textAnchor="middle">
                  {base}
                </SvgText>
                <SvgText x={O.x - 12} y={O.y - 10} fill={C_A} fontSize={13} fontWeight="bold" textAnchor="end">
                  {l1}
                </SvgText>
                <SvgText x={B.x + 12} y={B.y - 10} fill={C_C} fontSize={13} fontWeight="bold">
                  {l2}
                </SvgText>
              </Svg>
            )}
          </View>
          {probado ? (
            <Animated.View entering={FadeIn.duration(220).delay(700).reduceMotion(RM)} style={styles.controles}>
              <Text style={[styles.motivo, { color: c.cierra ? '#86efac' : '#fca5a5' }]}>{c.motivo}</Text>
              <BotonMarca texto={indice === CANDIDATOS.length - 1 ? 'Terminar' : 'Siguiente palito'} icono="arrow-forward" onPress={siguiente} />
            </Animated.View>
          ) : (
            <Segmentado opciones={['Sí cierra', 'No cierra']} elegida={null} onElegir={(i) => probar(i === 0)} color={C_A} />
          )}
          <Text style={styles.progreso}>
            Palito {indice + 1} de {CANDIDATOS.length}
          </Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: duplicar el triángulo (área) ──────────────────────────────────────────────────

const BASE_T = 8;
const ALTURA_T = 5;
const DESPLAZ = 2.5; // dónde cae el vértice de arriba sobre la base

/** Un triángulo y su copia girada forman un paralelogramo de 8 × 5: el triángulo es la mitad. */
export function EscenaDuplicarTriangulo({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [duplicado, setDuplicado] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);
  const giro = useSharedValue(acertado ? 1 : 0);
  const u = Math.min((ancho - 30) / (BASE_T + DESPLAZ + 1), 26);
  const A = { x: 14, y: 30 + ALTURA_T * u };
  const B = { x: A.x + BASE_T * u, y: A.y };
  const C = { x: A.x + DESPLAZ * u, y: A.y - ALTURA_T * u };
  // La copia gira 180° alrededor del punto medio del lado BC.
  const M = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };

  const duplicar = () => {
    setDuplicado(true);
    giro.set(withTiming(1, { duration: 900, easing: EASE_IN_OUT, reduceMotion: RM }));
  };

  const elegir = (i: number) => {
    if (logrado) return;
    if (i === 2) {
      onError('40 es el área del paralelogramo completo (8 × 5). El triángulo es solo una de las dos mitades.');
      return;
    }
    if (i === 0) {
      onError('13 es 8 + 5. El área multiplica la base por la altura, y el triángulo es la mitad.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const estiloCopia = useAnimatedStyle(() => ({
    opacity: giro.get() > 0 ? 1 : 0,
    transform: [{ rotate: `${180 * giro.get()}deg` }],
  }));

  const puntos = `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`;
  const alto = A.y + 40;

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.lienzo} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <View style={{ height: alto }}>
            <Svg width={ancho} height={alto} style={StyleSheet.absoluteFill}>
              <Polygon points={puntos} fill={`${C_A}44`} stroke={C_A} strokeWidth={2.5} />
              <Line x1={C.x} y1={C.y} x2={C.x} y2={A.y} stroke={C_B} strokeWidth={2} strokeDasharray="5 4" />
              <SvgText x={C.x + 6} y={(C.y + A.y) / 2} fill={C_B} fontSize={13} fontWeight="bold">
                h = 5
              </SvgText>
              <SvgText x={(A.x + B.x) / 2} y={A.y + 20} fill="#e2e8f0" fontSize={13} fontWeight="bold" textAnchor="middle">
                base = 8
              </SvgText>
            </Svg>
            {duplicado && (
              <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: [M.x, M.y, 0] }, estiloCopia]} pointerEvents="none">
                <Svg width={ancho} height={alto}>
                  <Polygon points={puntos} fill={`${C_C}44`} stroke={C_C} strokeWidth={2.5} strokeDasharray="6 4" />
                </Svg>
              </Animated.View>
            )}
          </View>
        )}
      </View>

      {!duplicado ? (
        <>
          <Text style={styles.estado}>¿Cuánto mide el área del triángulo? Primero duplícalo: la copia gira y se pega a un lado.</Text>
          <BotonMarca texto="Duplicar y girar" icono="copy-outline" onPress={duplicar} />
        </>
      ) : logrado ? (
        <Resultado texto="Triángulo = (base × altura) / 2 = (8 × 5) / 2 = 20" />
      ) : (
        <Animated.View entering={FadeIn.duration(220).delay(800).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>Los dos triángulos forman un paralelogramo de base 8 y altura 5. ¿Cuál es el área de un triángulo?</Text>
          <Segmentado opciones={['13', '20', '40']} elegida={null} onElegir={elegir} color={C_C} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { regla: 'α + β + γ = 180°', detalle: 'Las tres esquinas forman una línea recta', color: C_A },
  { regla: 'a + b > c', detalle: 'Los dos lados menores suman más que el mayor', color: C_B },
  { regla: 'Área = (base × altura) / 2', detalle: 'La mitad del paralelogramo; la altura es perpendicular', color: C_C },
  { regla: 'Isósceles: ángulos basales iguales', detalle: 'Equilátero: tres ángulos de 60°', color: C_OK },
];

/** Gráfico de cierre de L21. */
export function GraficoTriangulosReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={ZoomInRotate.duration(420).delay(i * 160).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.reglaTxt, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.reglaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  controles: { gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  motivo: { fontSize: 14, fontWeight: '800', textAlign: 'center' },
  lienzo: { minHeight: 180, borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  cuna: { position: 'absolute', width: R_CUNA * 2, height: R_CUNA * 2 },
  regla: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTxt: { fontSize: 16.5, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
});

