import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  Keyframe,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

/** Curvas de la encuesta: salida fuerte para lo que entra y suave para lo que se mueve en pantalla. */
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

/** Vibraciones de la encuesta. Nunca son la única señal y si el teléfono no las tiene no pasa nada. */
export function vibrarSeleccion() {
  try {
    Haptics.selectionAsync().catch(() => {});
  } catch {}
}

export function vibrarLogro() {
  try {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } catch {}
}

/** Entrada de la ilustración: aparece y crece un poco, nunca desde cero. */
export const entradaImagen = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.92 }, { translateY: 12 }] },
  100: { opacity: 1, transform: [{ scale: 1 }, { translateY: 0 }], easing: EASE_OUT },
}).duration(520);

/** El check de una opción: un pequeño rebote al marcarla. */
export const entradaCheck = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.5 }] },
  60: { opacity: 1, transform: [{ scale: 1.15 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
}).duration(260);

/**
 * Ícono o texto decorativo que flota despacio arriba y abajo. Cada uno con su propio ritmo
 * para que no se muevan al unísono. Con «reducir movimiento» queda quieto.
 */
export function Flotante({
  children,
  style,
  amplitud = 8,
  duracion = 2600,
  retraso = 0,
  giro = 0,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  amplitud?: number;
  duracion?: number;
  retraso?: number;
  /** Rotación base en grados. */
  giro?: number;
}) {
  const reducido = useReducedMotion();
  const y = useSharedValue(0);
  const opacidad = useSharedValue(0);

  useEffect(() => {
    opacidad.set(withDelay(retraso, withTiming(1, { duration: 600, easing: EASE_OUT })));
    if (reducido) return;
    y.set(
      withDelay(
        retraso,
        withRepeat(
          withSequence(
            withTiming(-amplitud, { duration: duracion, easing: Easing.inOut(Easing.sin) }),
            withTiming(0, { duration: duracion, easing: Easing.inOut(Easing.sin) }),
          ),
          -1,
        ),
      ),
    );
  }, [reducido, amplitud, duracion, retraso, y, opacidad]);

  const animado = useAnimatedStyle(() => ({
    opacity: opacidad.get(),
    transform: [{ translateY: y.get() }, { rotate: `${giro}deg` }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[styles.flotante, style, animado]}>
      {children}
    </Animated.View>
  );
}

/** Halo de color que respira detrás de la ilustración. */
export function Halo({ tamano }: { tamano: number }) {
  const reducido = useReducedMotion();
  const s = useSharedValue(1);

  useEffect(() => {
    if (reducido) return;
    s.set(
      withRepeat(
        withSequence(
          withTiming(1.08, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      ),
    );
  }, [reducido, s]);

  const animado = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.halo,
        { width: tamano, height: tamano, borderRadius: tamano / 2, marginLeft: -tamano / 2, marginTop: -tamano / 2 },
        animado,
      ]}
    />
  );
}

/**
 * Botón principal con degradado cyan → violeta. Se encoge al presionar y, con `brillo`,
 * un reflejo lo recorre cada pocos segundos para invitar a tocarlo.
 */
export function BotonDegradado({
  texto,
  onPress,
  brillo = false,
}: {
  texto: string;
  onPress: () => void;
  brillo?: boolean;
}) {
  const reducido = useReducedMotion();
  const [ancho, setAncho] = useState(0);
  const presion = useSharedValue(1);
  const x = useSharedValue(-1);

  useEffect(() => {
    if (!brillo || reducido || !ancho) return;
    x.set(-1);
    x.set(withDelay(900, withRepeat(withSequence(withTiming(1, { duration: 1100, easing: EASE_IN_OUT }), withDelay(2400, withTiming(-1, { duration: 0 }))), -1)));
  }, [brillo, reducido, ancho, x]);

  const escala = useAnimatedStyle(() => ({ transform: [{ scale: presion.get() }] }));
  const reflejo = useAnimatedStyle(() => ({
    transform: [{ translateX: ((x.get() + 1) / 2) * (ancho + 120) - 120 }, { skewX: '-20deg' }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => presion.set(withTiming(0.97, { duration: 110, easing: EASE_OUT }))}
      onPressOut={() => presion.set(withTiming(1, { duration: 160, easing: EASE_OUT }))}
      pressRetentionOffset={20}
      accessibilityRole="button">
      <Animated.View style={escala}>
        <LinearGradient
          colors={['#22d3ee', '#8b5cf6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.boton}
          onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
          {brillo && !reducido && (
            <View pointerEvents="none" style={styles.botonRecorte}>
              <Animated.View style={[styles.reflejo, reflejo]}>
                <LinearGradient
                  colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </View>
          )}
          <Text style={styles.botonTexto}>{texto}</Text>
          <Ionicons name="arrow-forward" size={18} color="#ffffff" />
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

/** Barra de avance de la encuesta: se llena con suavidad al pasar de pregunta. */
export function BarraAvance({ fraccion }: { fraccion: number }) {
  const [ancho, setAncho] = useState(0);
  const f = useSharedValue(fraccion);

  useEffect(() => {
    f.set(withTiming(fraccion, { duration: 380, easing: EASE_IN_OUT }));
  }, [fraccion, f]);

  // Relleno absoluto y sin hijos: animar su ancho no mueve nada más y conserva las puntas redondas
  const relleno = useAnimatedStyle(() => ({ width: Math.max(8, f.get() * ancho) }));

  return (
    <View style={styles.barra} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <Animated.View style={[styles.barraRelleno, relleno]}>
        <LinearGradient colors={['#22d3ee', '#8b5cf6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

const DESTELLOS = [
  { dx: -120, dy: -50, color: '#22d3ee', icono: 'sparkles' },
  { dx: -70, dy: -80, color: '#a78bfa', icono: 'star' },
  { dx: 0, dy: -95, color: '#67e8f9', icono: 'sparkles' },
  { dx: 70, dy: -80, color: '#f9a8d4', icono: 'star' },
  { dx: 120, dy: -50, color: '#c4b5fd', icono: 'sparkles' },
  { dx: -100, dy: 10, color: '#fcd34d', icono: 'star' },
  { dx: 100, dy: 10, color: '#22d3ee', icono: 'star' },
] as const;

/** Festejo breve al llegar al plan: unas chispas salen del centro y se desvanecen. Solo una vez. */
export function Destellos() {
  const reducido = useReducedMotion();
  if (reducido) return null;
  return (
    <View pointerEvents="none" style={styles.destellos}>
      {DESTELLOS.map((d, i) => (
        <Destello key={i} {...d} retraso={i * 40} />
      ))}
    </View>
  );
}

function Destello({ dx, dy, color, icono, retraso }: { dx: number; dy: number; color: string; icono: 'sparkles' | 'star'; retraso: number }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.set(withDelay(150 + retraso, withTiming(1, { duration: 1100, easing: EASE_OUT })));
  }, [retraso, t]);

  const animado = useAnimatedStyle(() => {
    const v = t.get();
    return {
      opacity: v < 0.15 ? v / 0.15 : 1 - (v - 0.15) / 0.85,
      transform: [{ translateX: dx * v }, { translateY: dy * v }, { scale: 0.6 + v * 0.5 }, { rotate: `${v * 90}deg` }],
    };
  });

  return (
    <Animated.View style={[styles.destello, animado]}>
      <Ionicons name={icono} size={icono === 'star' ? 12 : 16} color={color} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flotante: {
    position: 'absolute',
  },
  halo: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    backgroundColor: 'rgba(99,102,241,0.28)',
    shadowColor: '#8b5cf6',
    shadowOpacity: 0.9,
    shadowRadius: 60,
    shadowOffset: { width: 0, height: 0 },
  },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 18,
    height: 56,
    shadowColor: '#22d3ee',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  botonRecorte: {
    ...StyleSheet.absoluteFill,
    borderRadius: 18,
    overflow: 'hidden',
  },
  reflejo: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    width: 90,
  },
  botonTexto: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  barra: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  barraRelleno: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 3,
    overflow: 'hidden',
  },
  destellos: {
    position: 'absolute',
    left: '50%',
    top: 40,
  },
  destello: {
    position: 'absolute',
  },
});

const SATELITES = [
  { x: -0.95, y: -0.55, retraso: 300, duracion: 2300 },
  { x: 0.9, y: 0.35, retraso: 500, duracion: 2700 },
] as const;

/**
 * Insignia ilustrada de cada pregunta: un ícono sobre un cuadro con degradado, con un halo de color
 * y dos íconos pequeños que flotan a los lados. El tamaño lo decide quien la usa según el alto de
 * la pantalla; sin `satelites` queda solo la insignia (pantallas bajas).
 */
export function Insignia({
  icono,
  colores,
  tamano,
  satelites,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  colores: readonly [string, string];
  tamano: number;
  satelites?: readonly [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap];
}) {
  const reducido = useReducedMotion();
  const y = useSharedValue(0);

  useEffect(() => {
    if (reducido) return;
    y.set(
      withRepeat(
        withSequence(
          withTiming(-5, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      ),
    );
  }, [reducido, y]);

  const flota = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }, { rotate: '-6deg' }] }));
  const mini = Math.round(tamano * 0.4);

  return (
    <Animated.View entering={entradaImagen} style={[estilosInsignia.insignia, { width: tamano * 2.4, height: tamano * 1.5 }]}>
      <View
        style={[
          estilosInsignia.insigniaHalo,
          { width: tamano * 1.7, height: tamano * 1.7, borderRadius: tamano, backgroundColor: `${colores[1]}2e` },
        ]}
      />
      {satelites?.map((s, i) => (
        <Flotante
          key={s}
          retraso={SATELITES[i].retraso}
          duracion={SATELITES[i].duracion}
          amplitud={6}
          style={{
            left: tamano * 1.2 + SATELITES[i].x * tamano * 1.05 - mini / 2,
            top: tamano * 0.75 + SATELITES[i].y * tamano * 0.8 - mini / 2,
          }}>
          <View style={[estilosInsignia.satelite, { width: mini, height: mini, borderRadius: mini * 0.32 }]}>
            <Ionicons name={s} size={mini * 0.5} color={i === 0 ? '#a5f3fc' : '#c4b5fd'} />
          </View>
        </Flotante>
      ))}
      <Animated.View style={flota}>
        <LinearGradient
          colors={colores}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[estilosInsignia.insigniaCuadro, { width: tamano, height: tamano, borderRadius: tamano * 0.3 }]}>
          <Ionicons name={icono} size={tamano * 0.48} color="#ffffff" />
        </LinearGradient>
      </Animated.View>
    </Animated.View>
  );
}

const estilosInsignia = StyleSheet.create({
  insignia: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  insigniaHalo: {
    position: 'absolute',
  },
  insigniaCuadro: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 10,
  },
  satelite: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#161c33',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
});
