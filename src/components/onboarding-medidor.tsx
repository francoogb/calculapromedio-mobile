import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  useAnimatedProps,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { EASE_IN_OUT, vibrarSeleccion } from '@/components/onboarding-motion';

const MIN = 100;
const MAX = 1000;
const ANCHO = 300;
const ALTO = 176;
/** Centro y radio del semicírculo. */
const CX = 150;
const CY = 160;
const R = 120;
const LARGO_ARCO = Math.PI * R;
const ARCO = `M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}`;

const RAPIDAS = [500, 600, 700, 800];

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Frase corta y color de la pastilla bajo el número, según la meta. */
function rango(valor: number): { texto: string; fondo: string; color: string } {
  if (valor < 500) return { texto: 'Asegurar una buena base', fondo: 'rgba(34,211,238,0.16)', color: '#a5f3fc' };
  if (valor < 650) return { texto: 'Subir con práctica constante', fondo: 'rgba(99,102,241,0.2)', color: '#c7d2fe' };
  if (valor < 800) return { texto: 'Apuntar a carreras exigentes', fondo: 'rgba(139,92,246,0.22)', color: '#ddd6fe' };
  return { texto: 'Ir por el máximo', fondo: 'rgba(219,39,119,0.22)', color: '#fbcfe8' };
}

/** Convierte un punto tocado en el medidor a un puntaje redondeado a 10. */
function valorDesdePunto(x: number, y: number): number {
  'worklet';
  const dx = x - CX;
  const dy = CY - y;
  // Bajo la línea del centro se pega al extremo más cercano
  const angulo = dy < 0 ? (dx < 0 ? Math.PI : 0) : Math.atan2(dy, dx);
  const fraccion = 1 - angulo / Math.PI;
  return Math.round((MIN + fraccion * (MAX - MIN)) / 10) * 10;
}

/**
 * Medidor de la meta de puntaje: un semicírculo de 100 a 1000 que se arrastra con el dedo,
 * más cuatro metas rápidas. El arco y la perilla se mueven en el hilo de la interfaz; el número
 * se actualiza cada 10 puntos y el teléfono vibra al cruzar cada tramo de 50.
 * El 800 de los botones se muestra como «800+».
 */
export function MedidorMeta({
  valor,
  onCambiar,
  onArrastre,
  compacto = false,
}: {
  valor: number;
  onCambiar: (v: number) => void;
  /** Avisa cuándo empieza y termina el arrastre, para frenar el scroll de la pantalla. */
  onArrastre?: (activo: boolean) => void;
  /** Pantallas bajas: menos aire entre el medidor, la pastilla y las metas rápidas. */
  compacto?: boolean;
}) {
  const v = useSharedValue(valor);
  const arrastrando = useSharedValue(false);

  // El número visible sigue al valor animado, redondeado a 10 (no en cada cuadro)
  useAnimatedReaction(
    () => Math.round(v.get() / 10) * 10,
    (actual, previo) => {
      if (previo !== null && actual !== previo) scheduleOnRN(onCambiar, actual);
    },
  );

  // Una vibración suave por cada tramo de 50 que cruza el dedo
  useAnimatedReaction(
    () => Math.floor(v.get() / 50),
    (actual, previo) => {
      if (arrastrando.get() && previo !== null && actual !== previo) scheduleOnRN(vibrarSeleccion);
    },
  );

  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => {
      arrastrando.set(true);
      v.set(withTiming(valorDesdePunto(e.x, e.y), { duration: 140 }));
      if (onArrastre) scheduleOnRN(onArrastre, true);
    })
    .onUpdate((e) => {
      v.set(valorDesdePunto(e.x, e.y));
    })
    .onFinalize(() => {
      arrastrando.set(false);
      if (onArrastre) scheduleOnRN(onArrastre, false);
    });

  const propsArco = useAnimatedProps(() => {
    const f = (v.get() - MIN) / (MAX - MIN);
    return { strokeDashoffset: LARGO_ARCO * (1 - Math.max(0.0001, f)) };
  });

  const propsPerilla = useAnimatedProps(() => {
    const f = (v.get() - MIN) / (MAX - MIN);
    const a = Math.PI * (1 - f);
    // Al tomarla con el dedo, la perilla crece un poco
    return {
      cx: CX + R * Math.cos(a),
      cy: CY - R * Math.sin(a),
      r: withTiming(arrastrando.get() ? 19 : 15, { duration: 140 }),
    };
  });

  function elegirRapida(meta: number) {
    vibrarSeleccion();
    v.set(withTiming(meta, { duration: 420, easing: EASE_IN_OUT }));
  }

  function ajustar(delta: number) {
    v.set(Math.max(MIN, Math.min(MAX, Math.round(v.get() / 10) * 10 + delta)));
  }

  // Si el valor llega de afuera (no desde el medidor), el arco va hasta él
  useEffect(() => {
    if (Math.round(v.get() / 10) * 10 !== valor && !arrastrando.get()) {
      v.set(withTiming(valor, { duration: 300, easing: EASE_IN_OUT }));
    }
    // Solo cuando cambia el valor recibido
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);

  const r = rango(valor);

  return (
    <View style={styles.contenedor}>
      <GestureHandlerRootView style={[styles.medidor, compacto && { marginTop: 6 }]}>
        <GestureDetector gesture={pan}>
          <View
            style={styles.area}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={`Meta: ${valor} puntos`}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) => ajustar(e.nativeEvent.actionName === 'increment' ? 50 : -50)}>
            {/* pointerEvents none: así el toque siempre lo recibe el área y x/y son relativos a ella */}
            <View pointerEvents="none">
              <Svg width={ANCHO} height={ALTO} viewBox={`0 0 ${ANCHO} ${ALTO}`}>
                <Defs>
                  <SvgGradient id="medidorGrad" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#22d3ee" />
                    <Stop offset="1" stopColor="#8b5cf6" />
                  </SvgGradient>
                </Defs>
                <Path d={ARCO} stroke="rgba(255,255,255,0.1)" strokeWidth={22} strokeLinecap="round" fill="none" />
                <AnimatedPath
                  d={ARCO}
                  stroke="url(#medidorGrad)"
                  strokeWidth={22}
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={`${LARGO_ARCO} ${LARGO_ARCO}`}
                  animatedProps={propsArco}
                />
                <AnimatedCircle fill="#ffffff" stroke="#8b5cf6" strokeWidth={5} animatedProps={propsPerilla} />
              </Svg>
              <View style={styles.centro}>
                <Text style={styles.numero}>{valor}</Text>
                <Text style={styles.puntos}>puntos</Text>
              </View>
            </View>
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <View style={styles.escala}>
        <Text style={styles.escalaTexto}>{MIN}</Text>
        <Text style={styles.escalaTexto}>{MAX}</Text>
      </View>
      <View style={[styles.pastilla, { backgroundColor: r.fondo }, compacto && { marginTop: 8 }]}>
        <Animated.Text key={r.texto} entering={FadeIn.duration(180)} style={[styles.desc, { color: r.color }]}>
          {r.texto}
        </Animated.Text>
      </View>

      <View style={[styles.rapidas, compacto && { marginTop: 14 }]}>
        {RAPIDAS.map((meta) => {
          const activa = valor === meta;
          return (
            <Pressable
              key={meta}
              onPress={() => elegirRapida(meta)}
              accessibilityRole="button"
              accessibilityState={{ selected: activa }}
              style={({ pressed }) => [
                styles.rapida,
                activa && styles.rapidaActiva,
                pressed && { transform: [{ scale: 0.96 }] },
              ]}>
              <Text style={[styles.rapidaTexto, activa && styles.rapidaTextoActiva]}>{meta === 800 ? '800+' : meta}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
  },
  medidor: {
    width: ANCHO,
    height: ALTO,
    marginTop: 26,
  },
  area: {
    width: ANCHO,
    height: ALTO,
  },
  centro: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 74,
    alignItems: 'center',
  },
  numero: {
    color: '#ffffff',
    fontSize: 58,
    fontWeight: '900',
    letterSpacing: -2,
    lineHeight: 62,
    fontVariant: ['tabular-nums'],
  },
  puntos: {
    color: '#c4b5fd',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  pastilla: {
    marginTop: 14,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  desc: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  escala: {
    width: ANCHO,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  escalaTexto: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  rapidas: {
    flexDirection: 'row',
    gap: 8,
    alignSelf: 'stretch',
    marginTop: 24,
  },
  rapida: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#111729',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rapidaActiva: {
    backgroundColor: 'rgba(139,92,246,0.22)',
    borderColor: '#a78bfa',
  },
  rapidaTexto: {
    color: '#cbd5e1',
    fontSize: 15,
    fontWeight: '700',
  },
  rapidaTextoActiva: {
    color: '#ffffff',
    fontWeight: '800',
  },
});
