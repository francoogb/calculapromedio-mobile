import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient as SvgGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

import { InsigniaEjeVista } from './insignia-eje';
import { PaisajeZona, PinoSvg } from './paisaje-zona';
import { Colors } from '@/constants/theme';
import { NOMBRE_METAL, type ClaveEje, type Metal } from '@/lib/insignias';
import type { LeccionResumen } from '@/lib/teoria';

const colors = Colors.dark;
const MASCOTA = require('../../../assets/images/tutor-ia.png');

const ORBE = 68;
const TAMANO_TUTOR = 76;
const ALTO_LECCION = 176;
const ALTO_ETAPA = 54;
const ALTO_META = 190;
const PADDING_TOP = 84;

/** Banda de polvo estelar detrás de la última cumbre, en coordenadas del mapa. */
function GalaxiaFinal({ ancho, alto }: { ancho: number; alto: number }) {
  const profundidad = Math.min(540, alto * 0.32);
  const estrellas = useMemo(() => {
    const muestra = (indice: number) => {
      const valor = Math.sin(indice * 12.9898 + 731) * 43758.5453;
      return valor - Math.floor(valor);
    };
    return Array.from({ length: 95 }, (_, i) => {
      const base = i * 5;
      const x = muestra(base);
      const y = 0.72 - 0.48 * x + (muestra(base + 1) + muestra(base + 2) - 1) * 0.25;
      return { x, y, radio: 0.45 + muestra(base + 3) ** 3 * 1.05, luz: 0.22 + muestra(base + 4) * 0.58 };
    });
  }, []);
  return (
    <G transform={`translate(0,${alto - profundidad})`}>
      <Defs>
        <RadialGradient id="polvoEstelar" cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#c0aeff" stopOpacity={0.48} />
          <Stop offset="0.34" stopColor="#9072d8" stopOpacity={0.28} />
          <Stop offset="1" stopColor="#6951c5" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {[0.08, 0.32, 0.57, 0.82, 1].map((x, i) => (
        <Ellipse key={x} cx={ancho * x} cy={profundidad * (0.72 - 0.48 * x)}
          rx={ancho * 0.33} ry={profundidad * (i % 2 ? 0.12 : 0.18)} fill="url(#polvoEstelar)" />
      ))}
      {estrellas.map((e, i) => (
        <Circle key={i} cx={e.x * ancho} cy={e.y * profundidad} r={e.radio}
          fill={i % 4 === 0 ? '#ffe7c8' : '#e3eaff'} opacity={e.luz} />
      ))}
    </G>
  );
}

function useMovimientoReducido() {
  const [reducido, setReducido] = useState(true);
  useEffect(() => {
    let activo = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => activo && setReducido(v));
    const evento = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducido);
    return () => { activo = false; evento.remove(); };
  }, []);
  return reducido;
}

/** Una sola capa animada con driver nativo para la bruma y los destellos. */
function Atmosfera({ ancho }: { ancho: number }) {
  const [valor] = useState(() => new Animated.Value(0));
  const reducido = useMovimientoReducido();
  useEffect(() => {
    if (reducido) return;
    const animacion = Animated.loop(Animated.sequence([
      Animated.timing(valor, { toValue: 1, duration: 6000, useNativeDriver: true, isInteraction: false }),
      Animated.timing(valor, { toValue: 0, duration: 6000, useNativeDriver: true, isInteraction: false }),
    ]));
    animacion.start();
    return () => animacion.stop();
  }, [reducido, valor]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: -12,
      opacity: valor.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.8] }),
      transform: [{ translateX: valor.interpolate({ inputRange: [0, 1], outputRange: [0, 18] }) }] }}>
      <Svg width={ancho + 24} height={430}>
        <Defs><SvgGradient id="bruma" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#a5b4fc" stopOpacity="0" />
          <Stop offset="0.5" stopColor="#a5b4fc" stopOpacity="0.12" />
          <Stop offset="1" stopColor="#a5b4fc" stopOpacity="0" />
        </SvgGradient></Defs>
        <Ellipse cx={ancho * .5} cy={122} rx={ancho * .7} ry={35} fill="url(#bruma)" />
        {[0, 1, 2, 3, 4, 5].map((i) => <Circle key={i} cx={24 + ((i * 61) % Math.max(1, ancho - 30))} cy={28 + i * 61} r={1.3} fill="#c7d2fe" />)}
      </Svg>
    </Animated.View>
  );
}

type Fila =
  | { tipo: 'etapa'; etapa: string; y: number; lado: 'izq' | 'der' }
  | { tipo: 'leccion'; leccion: LeccionResumen; k: number; y: number }
  | { tipo: 'meta'; y: number };

type Props = {
  lecciones: LeccionResumen[];
  color: string;
  onAbrir: (id: number) => void;
  /** Avisa la posición vertical de la lección actual, para llevar el scroll hasta ella. */
  onActual?: (y: number) => void;
  /** Estado de la «Mini-PAES del eje» en la meta (si no viene, la meta es solo decorativa). */
  meta?: { eje: ClaveEje; completo: boolean; metal: Metal | null; mejorPuntaje?: number | null };
  onMeta?: () => void;
};

/** Aro luminoso que late alrededor del nodo actual. */
function Pulso({ color }: { color: string }) {
  const [valor] = useState(() => new Animated.Value(0));
  const reducido = useMovimientoReducido();
  useEffect(() => {
    if (reducido) return;
    const bucle = Animated.loop(
      Animated.timing(valor, { toValue: 1, duration: 1700, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    bucle.start();
    return () => bucle.stop();
  }, [valor, reducido]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.aro,
        {
          borderColor: color,
          opacity: valor.interpolate({ inputRange: [0, 1], outputRange: [0.85, 0] }),
          transform: [{ scale: valor.interpolate({ inputRange: [0, 1], outputRange: [1, 1.42] }) }],
        },
      ]}
    />
  );
}

/** Mascota Tutor IA flotando suavemente sobre una roca al costado del camino. */
function MascotaFlotante({ top, left, aLaIzquierda }: { top: number; left: number; aLaIzquierda: boolean }) {
  const [valor] = useState(() => new Animated.Value(0));
  const [destello] = useState(() => new Animated.Value(0));
  const reducido = useMovimientoReducido();
  useEffect(() => {
    if (reducido) return;
    const brillo = Animated.sequence([
      Animated.delay(650),
      Animated.timing(destello, { toValue: 1, duration: 60, useNativeDriver: true, isInteraction: false }),
      Animated.timing(destello, { toValue: 0, duration: 120, useNativeDriver: true, isInteraction: false }),
    ]);
    brillo.start();
    return () => { brillo.stop(); destello.setValue(0); };
  }, [destello, reducido]);
  useEffect(() => {
    if (reducido) return;
    const bucle = Animated.loop(
      Animated.sequence([
        Animated.timing(valor, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(valor, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    bucle.start();
    return () => bucle.stop();
  }, [valor, reducido]);

  return (
    <View pointerEvents="none" style={[styles.mascotaCaja, { top, left }]}>
      <Animated.View
        style={{
          transform: [
            { translateY: valor.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) },
            { rotate: aLaIzquierda ? '5deg' : '-5deg' },
          ],
        }}>
        <Image source={MASCOTA} style={styles.mascotaImg} resizeMode="contain" />
        <Animated.View style={{ position: 'absolute', top: 12, right: 9, opacity: destello }}>
          <Svg width={12} height={12} viewBox="0 0 12 12">
            <Path d="M6 0 Q6.5 5.5 12 6 Q6.5 6.5 6 12 Q5.5 6.5 0 6 Q5.5 5.5 6 0Z" fill="#d9faff" />
          </Svg>
        </Animated.View>
      </Animated.View>
      <Animated.View style={{ marginTop: -9,
        opacity: valor.interpolate({ inputRange: [0, 1], outputRange: [1, 0.65] }),
        transform: [{ scaleX: valor.interpolate({ inputRange: [0, 1], outputRange: [1, 0.8] }) }],
      }}>
      <Svg width={46} height={9}>
        <Ellipse cx={23} cy={5} rx={21} ry={4} fill="#080c20" opacity={0.45} />
        <Ellipse cx={23} cy={4} rx={12} ry={2} fill="#a5b4fc" opacity={0.18} />
      </Svg>
      </Animated.View>
    </View>
  );
}

/** Cartel de madera de etapa («Básico», «Medio», «Avanzado», «M2»). */
function CartelMadera({ texto, top, lado }: { texto: string; top: number; lado: 'izq' | 'der' }) {
  const rotacion = lado === 'izq' ? '-2deg' : '2deg';
  return (
    <View
      pointerEvents="none"
      style={[
        styles.cartelWrap,
        { top },
        lado === 'izq' ? { left: 12 } : { right: 12 },
      ]}>
      <View style={[styles.cartelTabla, { transform: [{ rotate: rotacion }] }]}>
        <Ionicons name="flag" size={14} color="#fbbf24" />
        <Text style={styles.cartelTexto}>{texto}</Text>
      </View>
      <View style={styles.cartelPoste} />
    </View>
  );
}

/**
 * Camino escénico nocturno de lecciones: montañas y estrellas de fondo, sendero curvo luminoso
 * con línea segmentada, carteles de madera por etapa, mascota Tutor IA y nodos circulares sobre
 * pedestal 3D (dorado al completar, violeta pulsante en la lección actual). Todas las lecciones
 * se pueden abrir; el camino guía el orden.
 */
export function Camino({ lecciones, color, onAbrir, onActual, meta, onMeta }: Props) {
  const [ancho, setAncho] = useState(0);

  const { filas, alto, centros, indiceActual } = useMemo(() => {
    const filas: Fila[] = [];
    let y = PADDING_TOP;
    let k = 0;
    let etapa = '';
    let etapaCount = 0;
    for (const l of lecciones) {
      if (l.etapa !== etapa) {
        etapa = l.etapa;
        filas.push({ tipo: 'etapa', etapa, y, lado: etapaCount % 2 === 0 ? 'izq' : 'der' });
        etapaCount++;
        y += ALTO_ETAPA;
      }
      filas.push({ tipo: 'leccion', leccion: l, k, y });
      y += ALTO_LECCION;
      k++;
    }
    filas.push({ tipo: 'meta', y });

    const centros = filas
      .filter((f) => f.tipo !== 'etapa')
      .map((f) => ({ meta: f.tipo === 'meta', y: f.y + ORBE / 2 + 8 }));

    return {
      filas,
      alto: y + ALTO_META,
      centros,
      indiceActual: lecciones.findIndex((l) => !l.completada),
    };
  }, [lecciones]);

  // Posición horizontal serpenteante en S suave
  const amplitud = Math.min(ancho * 0.24, Math.max(0, (ancho - 200) / 2));
  const equis = (k: number) => {
    const patrones = [0, 0.85, -0.85, -0.55, 0.75, 0];
    return ancho / 2 + amplitud * patrones[k % patrones.length];
  };

  const yActual = indiceActual >= 0 ? (centros[indiceActual]?.y ?? 0) : null;
  useEffect(() => {
    if (yActual !== null && ancho > 0) onActual?.(yActual);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yActual, ancho]);

  // Curva Bézier orgánica entre cada par de nodos
  const trazoCurvo = (i: number): string => {
    const a = centros[i];
    const b = centros[i + 1];
    const xa = equis(i);
    const xb = b.meta ? ancho / 2 : equis(i + 1);
    const midY = (a.y + b.y) / 2;
    return `M ${xa.toFixed(1)} ${a.y.toFixed(1)} C ${xa.toFixed(1)} ${midY.toFixed(1)} ${xb.toFixed(1)} ${midY.toFixed(1)} ${xb.toFixed(1)} ${b.y.toFixed(1)}`;
  };

  const completa = lecciones.length > 0 && lecciones.every((l) => l.completada);

  // Ubicación de la mascota: al lado opuesto de la lección actual (o del 2.º nodo si existe)
  const kMascota = indiceActual >= 0 ? indiceActual : Math.min(1, Math.max(0, lecciones.length - 1));
  const centroMascota = centros[kMascota];
  const xNodoMascota = equis(kMascota);
  const mascotaALaIzq = xNodoMascota >= ancho / 2;
  const distanciaTutor = ORBE / 2 + 16;
  const lateralTutor = mascotaALaIzq ? xNodoMascota - distanciaTutor - TAMANO_TUTOR : xNodoMascota + distanciaTutor;
  const mascotaLeft = Math.max(4, Math.min(lateralTutor, ancho - TAMANO_TUTOR - 4));
  const mascotaTop = (centroMascota?.y ?? PADDING_TOP) - TAMANO_TUTOR / 2 - 6;

  // Estrellas deterministas para el cielo nocturno
  const estrellas = useMemo(() => {
    const list: { x: number; y: number; r: number; o: number }[] = [];
    for (let i = 0; i < 32; i++) {
      const sx = ((i * 73 + 19) % 94) + 3;
      const sy = ((i * 137 + 31) % 100) / 100;
      list.push({ x: sx, y: sy, r: i % 3 === 0 ? 1.8 : 1.1, o: i % 2 === 0 ? 0.55 : 0.28 });
    }
    return list;
  }, []);

  // Pinos decorativos alternados en los costados
  const pinos = useMemo(() => {
    const out: { izq: boolean; y: number; escala: number }[] = [];
    for (let py = 140; py < alto * 0.65; py += 260) {
      out.push({ izq: out.length % 2 === 1, y: py, escala: 0.85 + (out.length % 3) * 0.12 });
    }
    return out;
  }, [alto]);

  const paisajes = useMemo(() => {
    const cantidad = Math.max(3, Math.ceil(alto / 480));
    return Array.from({ length: cantidad }, (_, i) => ({
      y: 240 + (i / cantidad) * Math.max(0, alto - 520),
      zona: Math.min(2, Math.floor((i / cantidad) * 3)),
      espejo: i % 2 === 1,
    }));
  }, [alto]);

  return (
    <View style={[styles.raiz, { height: alto }]} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <LinearGradient
        colors={['#0b1427', '#102839', '#1b203d', '#202b48', '#211d42', '#100f29']}
        locations={[0, 0.24, 0.48, 0.70, 0.85, 1]}
        style={StyleSheet.absoluteFill}
      />

      {ancho > 0 && (
        <>
          <Svg width={ancho} height={alto} style={StyleSheet.absoluteFill}>
            <Defs>
              <SvgGradient id="montana" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#312e81" stopOpacity="0.85" />
                <Stop offset="1" stopColor="#0f172a" stopOpacity="0.2" />
              </SvgGradient>
              <SvgGradient id="caminoActivo" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#a855f7" />
                <Stop offset="1" stopColor={color} />
              </SvgGradient>
            </Defs>

            <GalaxiaFinal ancho={ancho} alto={alto} />
            {/* Estrellas */}
            {estrellas.map((st, idx) => (
              <Circle
                key={`st-${idx}`}
                cx={(st.x / 100) * ancho}
                cy={16 + st.y * (alto - 40)}
                r={st.r}
                fill="#e0e7ff"
                opacity={st.o}
              />
            ))}

            {/* Cordillera distante, laderas iluminadas y crestas de roca. */}
            <Path d={`M 0,110 L ${ancho*.08},75 L ${ancho*.16},84 L ${ancho*.30},23 L ${ancho*.40},66 L ${ancho*.48},53 L ${ancho*.62},100 L ${ancho*.76},39 L ${ancho*.88},57 L ${ancho},25 L ${ancho},165 L 0,165 Z`} fill="#262b58" opacity={0.65} />
            <Path d={`M -20,160 L ${ancho*.12},85 L ${ancho*.23},39 L ${ancho*.28},51 L ${ancho*.40},130 L ${ancho*.56},168 Z`} fill="url(#montana)" />
            <Path d={`M ${ancho*.23},39 L ${ancho*.20},86 L ${ancho*.29},119 L ${ancho*.36},158 L ${ancho*.56},168 L ${ancho*.40},130 L ${ancho*.28},51 Z`} fill="#151a39" />
            <Path d={`M ${ancho*.42},167 L ${ancho*.64},85 L ${ancho*.73},67 L ${ancho*.84},28 L ${ancho*.91},64 L ${ancho},95 L ${ancho},185 Z`} fill="#343b69" />
            <Path d={`M ${ancho*.84},28 L ${ancho*.80},81 L ${ancho*.87},115 L ${ancho*.89},151 L ${ancho},185 L ${ancho},95 L ${ancho*.91},64 Z`} fill="#1b2146" />
            <Path d={`M ${ancho*.73},67 L ${ancho*.84},28 L ${ancho*.91},64 L ${ancho*.86},54 L ${ancho*.84},61 L ${ancho*.81},52 L ${ancho*.78},63 Z`} fill="#c1cde8" />
            <Path d={`M ${ancho*.84},28 L ${ancho*.84},61 L ${ancho*.86},54 L ${ancho*.91},64 Z`} fill="#8998c3" />
            <Path d={`M ${ancho*.23},39 L ${ancho*.18},60 L ${ancho*.22},54 L ${ancho*.24},59 L ${ancho*.28},51 Z`} fill="#94a3cb" opacity={0.7} />
            <Path d={`M 0,151 Q ${ancho*.18},119 ${ancho*.41},164 T ${ancho},154 L ${ancho},202 L 0,202 Z`} fill="#111d36" opacity={0.9} />
            {/* Banderín en la cima */}
            <Rect x={ancho * 0.84 - 1} y={10} width={2} height={20} fill="#c4b5fd" />
            <Polygon
              points={`${ancho * 0.84 + 1},11 ${ancho * 0.84 + 18},15 ${ancho * 0.84 + 1},20`}
              fill="#8b5cf6"
            />

            {/* Pinos laterales */}
            {paisajes.map((p, i) => <PaisajeZona key={`paisaje-${i}`} ancho={ancho} {...p} />)}
            {pinos.map((p, idx) => (
              <PinoSvg
                key={`pino-${idx}`}
                x={p.izq ? 24 : ancho - 24}
                y={p.y}
                escala={p.escala}
              />
            ))}

            {/* Camino serpenteante (3 capas: brillo exterior, calzada y línea punteada) */}
            {centros.slice(0, -1).map((_, i) => {
              const recorrido = lecciones[i]?.completada ?? false;
              const d = trazoCurvo(i);
              return (
                <G key={`tramo-${i}`}>
                  <Path d={d} transform="translate(3,5)" stroke="#050917" strokeWidth={27} strokeLinecap="round" fill="none" opacity={0.7} />
                  {recorrido && (
                    <Path
                      d={d}
                      stroke="#8b5cf6"
                      strokeWidth={30}
                      strokeLinecap="round"
                      opacity={0.22}
                      fill="none"
                    />
                  )}
                  <Path
                    d={d}
                    stroke={recorrido ? 'url(#caminoActivo)' : '#303955'}
                    strokeWidth={20}
                    strokeLinecap="round"
                    fill="none"
                  />
                  <Path d={d} stroke={recorrido ? '#ddd6fe' : '#64708d'} strokeWidth={23} strokeLinecap="round" fill="none" opacity={0.12} />
                  <Path
                    d={d}
                    stroke={recorrido ? 'rgba(255,255,255,0.65)' : 'rgba(148,163,184,0.28)'}
                    strokeWidth={2}
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    fill="none"
                  />
                </G>
              );
            })}

            {/* Pedestales 3D bajo cada nodo */}
            {centros.map((c, i) => {
              const x = c.meta ? ancho / 2 : equis(i);
              const l = lecciones[i];
              const esActual = i === indiceActual;
              const esHecha = !c.meta && l?.completada;
              return (
                <G key={`ped-${i}`}>
                  <Ellipse
                    cx={x}
                    cy={c.y + 22}
                    rx={44}
                    ry={14}
                    fill={esHecha ? 'rgba(251,191,36,0.20)' : esActual ? 'rgba(139,92,246,0.28)' : 'rgba(15,23,42,0.75)'}
                  />
                  <Ellipse
                    cx={x}
                    cy={c.y + 18}
                    rx={36}
                    ry={11}
                    fill="#26244f"
                    stroke={esHecha ? '#fbbf24' : esActual ? '#a855f7' : '#475569'}
                    strokeWidth={1.6}
                  />
                </G>
              );
            })}
          </Svg>

          <Atmosfera ancho={ancho} />

          {/* Mascota flotando al costado de la lección actual */}
          {lecciones.length > 0 && <MascotaFlotante top={mascotaTop} left={mascotaLeft} aLaIzquierda={mascotaALaIzq} />}

          {/* Etapas (carteles de madera), nodos y meta */}
          {filas.map((f) => {
            if (f.tipo === 'etapa') {
              return <CartelMadera key={`e-${f.etapa}-${f.y}`} texto={f.etapa} top={f.y + 4} lado={f.lado} />;
            }

            if (f.tipo === 'meta') {
              // Con la Mini-PAES: bloqueada hasta completar el eje, desbloqueada (brilla) o con la insignia ganada
              const abierta = !!meta?.completo;
              const ganada = meta?.metal ?? null;
              const titulo = !meta
                ? completa
                  ? '¡Eje completado!'
                  : 'Meta del eje'
                : ganada
                  ? `Insignia de ${NOMBRE_METAL[ganada].toLowerCase()}`
                  : abierta
                    ? '¡Mini-PAES del eje!'
                    : 'Meta del eje';
              const sub = !meta
                ? null
                : ganada
                  ? ganada === 'oro'
                    ? `${meta.mejorPuntaje ? `Mejor: ${meta.mejorPuntaje} pts · ` : ''}toca para rendirla otra vez`
                    : `${meta.mejorPuntaje ? `Mejor: ${meta.mejorPuntaje} pts · ` : ''}toca para subir de nivel`
                  : abierta
                    ? 'Toca para ganar tu medalla'
                    : 'Completa el eje para desbloquear la Mini-PAES';
              const contenido = (
                <>
                  <View style={styles.orbeCaja}>
                    {abierta && !ganada && <Pulso color="#fbbf24" />}
                    {ganada && meta ? (
                      <InsigniaEjeVista eje={meta.eje} metal={ganada} tamano={ORBE + 6} />
                    ) : (
                      <LinearGradient
                        colors={(meta ? abierta : completa) ? ['#fde047', '#f59e0b'] : ['#334155', '#1e293b']}
                        start={{ x: 0.2, y: 0 }}
                        end={{ x: 0.8, y: 1 }}
                        style={[styles.orbe, (meta ? abierta : completa) ? styles.orbeOro : styles.orbePendiente]}>
                        <Ionicons
                          name={meta && !abierta ? 'lock-closed' : 'trophy'}
                          size={meta && !abierta ? 26 : 30}
                          color={(meta ? abierta : completa) ? '#ffffff' : colors.textMuted}
                        />
                      </LinearGradient>
                    )}
                  </View>
                  <View style={[styles.tarjeta, meta && abierta && styles.tarjetaMeta]}>
                    <Text style={[styles.tarjetaTitulo, (meta ? abierta : completa) && { color: '#fde68a' }]}>{titulo}</Text>
                    {sub && <Text style={[styles.tarjetaMetaSub, !abierta && !ganada && { color: colors.textMuted }]}>{sub}</Text>}
                  </View>
                </>
              );
              return meta && abierta && onMeta ? (
                <Pressable
                  key="meta"
                  onPress={onMeta}
                  accessibilityRole="button"
                  accessibilityLabel={`${titulo}. ${sub ?? ''}`}
                  style={({ pressed }) => [styles.nodoFila, { top: f.y, left: ancho / 2 - 96, width: 192, opacity: pressed ? 0.85 : 1 }]}>
                  {contenido}
                </Pressable>
              ) : (
                <View key="meta" style={[styles.nodoFila, { top: f.y, left: ancho / 2 - 96, width: 192 }]}>
                  {contenido}
                </View>
              );
            }

            const l = f.leccion;
            const actual = f.k === indiceActual;
            const bloqueada = !l.completada && !actual;
            const xCentro = equis(f.k);
            // Mantener la tarjeta dentro de los bordes horizontales de la pantalla
            const cardLeft = Math.min(Math.max(10, xCentro - 96), Math.max(10, ancho - 202));

            return (
              <View key={l.id} style={[styles.nodoFila, { top: f.y, left: cardLeft, width: 192 }]}>
                <View style={[styles.orbeCaja, { transform: [{ translateX: xCentro - (cardLeft + 96) }] }]}>
                  {actual && <Pulso color="#a855f7" />}
                  {l.completada && <View style={styles.haloOro} />}
                  <Pressable
                    disabled={bloqueada}
                    onPress={() => onAbrir(l.id)}
                    accessibilityLabel={`${l.titulo}${l.completada ? ', completada' : bloqueada ? ', bloqueada' : ''}`}
                    style={({ pressed }) => [pressed && !bloqueada && { transform: [{ scale: 0.94 }] }]}>
                    <LinearGradient
                      colors={
                        l.completada
                          ? ['#fde047', '#f59e0b']
                          : actual
                            ? ['#c084fc', '#6366f1']
                            : ['#52577a', '#2b2f52']
                      }
                      start={{ x: 0.2, y: 0 }}
                      end={{ x: 0.85, y: 1 }}
                      style={[
                        styles.orbe,
                        l.completada
                          ? styles.orbeOro
                          : actual
                            ? styles.orbeActual
                            : styles.orbePendiente,
                      ]}>
                      {l.completada ? (
                        <Ionicons name="checkmark" size={34} color="#ffffff" />
                      ) : actual ? (
                        <Ionicons name="play" size={30} color="#ffffff" style={{ marginLeft: 3 }} />
                      ) : (
                        <Ionicons name="lock-closed" size={26} color="#e2e8f0" />
                      )}
                    </LinearGradient>
                  </Pressable>
                </View>

                <Pressable
                  disabled={bloqueada}
                  onPress={() => onAbrir(l.id)}
                  style={({ pressed }) => [
                    styles.tarjeta,
                    actual && styles.tarjetaActual,
                    bloqueada && { opacity: 0.88 },
                    pressed && !bloqueada && { opacity: 0.88 },
                  ]}>
                  <Text style={styles.tarjetaTitulo} numberOfLines={2}>
                    {f.k + 1}. {l.titulo}
                  </Text>
                  {l.completada ? (
                    <View style={styles.pillOk}>
                      <Ionicons name="checkmark-circle" size={13} color="#ffffff" />
                      <Text style={styles.pillTextoOk}>Completada</Text>
                    </View>
                  ) : actual ? (
                    <LinearGradient
                      colors={['#8b5cf6', '#6366f1']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.pillCta}>
                      <Text style={styles.pillTextoCta}>{f.k === 0 ? 'Empezar' : 'Continuar'}</Text>
                      <Ionicons name="chevron-forward" size={13} color="#ffffff" />
                    </LinearGradient>
                  ) : (
                    <View style={styles.pillBloqueada}>
                      <Ionicons name="lock-closed" size={11} color="#cbd5e1" />
                      <Text style={styles.pillTextoPendiente}>Bloqueada</Text>
                    </View>
                  )}
                </Pressable>
              </View>
            );
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(139,92,246,0.25)' },
  nodoFila: { position: 'absolute', alignItems: 'center', gap: 12 },
  orbeCaja: { width: ORBE + 16, height: ORBE + 16, alignItems: 'center', justifyContent: 'center' },
  orbe: {
    width: ORBE,
    height: ORBE,
    borderRadius: ORBE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  orbeOro: {
    borderColor: '#fef08a',
    shadowColor: '#fbbf24',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  orbeActual: {
    borderColor: '#e9d5ff',
    shadowColor: '#a855f7',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  orbePendiente: { borderColor: 'rgba(148,163,184,0.45)' },
  orbeNumero: { color: '#e2e8f0', fontSize: 22, fontWeight: '800' },
  aro: {
    position: 'absolute',
    width: ORBE + 16,
    height: ORBE + 16,
    borderRadius: (ORBE + 16) / 2,
    borderWidth: 3,
  },
  haloOro: {
    position: 'absolute',
    width: ORBE + 18,
    height: ORBE + 18,
    borderRadius: (ORBE + 18) / 2,
    backgroundColor: 'rgba(251,191,36,0.08)',
  },
  tarjeta: {
    alignItems: 'center',
    gap: 6,
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: '#141b35',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.20)',
  },
  tarjetaActual: {
    borderColor: '#818cf8',
    backgroundColor: '#25204b',
  },
  tarjetaMeta: { borderColor: 'rgba(251,191,36,0.55)', backgroundColor: 'rgba(120,53,15,0.35)' },
  tarjetaMetaSub: { color: '#fcd34d', fontSize: 11.5, fontWeight: '700', textAlign: 'center' },
  tarjetaTitulo: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 17,
  },
  pillOk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(34,197,94,0.14)',
  },
  pillTextoOk: { color: '#86efac', fontSize: 11, fontWeight: '700' },
  pillCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  pillTextoCta: { color: '#ffffff', fontSize: 11.5, fontWeight: '800' },
  pillBloqueada: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(148,163,184,0.18)',
  },
  pillTextoPendiente: { color: '#cbd5e1', fontSize: 10.5, fontWeight: '700' },
  cartelWrap: { position: 'absolute', alignItems: 'center', zIndex: 2 },
  cartelTabla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: '#27234d',
    borderWidth: 1,
    borderColor: '#575080',
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  cartelTexto: { color: '#e0e7ff', fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
  cartelPoste: { width: 4, height: 10, backgroundColor: '#575080', borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  mascotaCaja: { position: 'absolute', alignItems: 'center', zIndex: 2 },
  mascotaImg: { width: TAMANO_TUTOR, height: TAMANO_TUTOR },
});
