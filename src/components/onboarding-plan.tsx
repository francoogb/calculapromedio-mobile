import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInLeft,
  Keyframe,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Destellos, EASE_OUT } from '@/components/onboarding-motion';

import type { PlanEstudio } from '@/lib/storage';

const DIAS = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'];

/** Momento en que empieza a dibujarse la línea de los ejes (tras la semana). */
const INICIO_EJES = 520;
const PASO_EJE = 170;

/** La raya entre dos ejes crece hacia abajo, como si se trazara el camino. */
const crecerRaya = new Keyframe({
  0: { transform: [{ scaleY: 0 }] },
  100: { transform: [{ scaleY: 1 }], easing: EASE_OUT },
}).duration(260);

const EJES: { nombre: string; desc: string; color: string; claro: string }[] = [
  { nombre: 'Números', desc: 'Enteros, fracciones, porcentajes y potencias', color: '#22d3ee', claro: '#a5f3fc' },
  { nombre: 'Álgebra y funciones', desc: 'Ecuaciones, sistemas y funciones', color: '#6366f1', claro: '#a5b4fc' },
  { nombre: 'Geometría', desc: 'Áreas, volúmenes y transformaciones', color: '#8b5cf6', claro: '#c4b5fd' },
  { nombre: 'Probabilidad y estadística', desc: 'Y al final de cada eje, tu Mini-PAES', color: '#db2777', claro: '#f9a8d4' },
];

/** Hoja de ruta del plan PAES: la semana con los minutos de cada día y los 4 ejes en orden. */
export function HojaDeRuta({ plan }: { plan: PlanEstudio }) {
  const minutos = plan.minutos ?? 20;
  // getDay(): 0 = domingo; la semana parte el lunes
  const hoy = (new Date().getDay() + 6) % 7;

  return (
    <View>
      <Destellos />
      <Animated.Text entering={FadeInDown.duration(360).easing(EASE_OUT)} style={styles.etiqueta}>
        TU HOJA DE RUTA
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(60).duration(400).easing(EASE_OUT)} style={styles.titulo}>
        {plan.meta ? (
          <>
            De 0 a <Text style={styles.acento}>{plan.meta} puntos</Text>
          </>
        ) : (
          <>
            Tu plan <Text style={styles.acento}>está listo</Text>
          </>
        )}
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(120).duration(400).easing(EASE_OUT)} style={styles.sub}>
        {plan.nivel === 'M2' ? 'M1 y M2' : 'M1'} · {minutos >= 30 ? '30 minutos o más' : `${minutos} minutos`} al día
      </Animated.Text>

      <View style={styles.semana}>
        {DIAS.map((d, i) => {
          // El domingo es libre, salvo que hoy sea domingo: el día en que empieza nunca aparece como libre
          const libre = i === 6 && hoy !== 6;
          const esHoy = i === hoy;
          const contenido = (
            <>
              <Text style={[styles.diaNombre, !esHoy && styles.diaApagado, libre && !esHoy && styles.diaLibre]}>{d}</Text>
              <Text style={[styles.diaMin, !esHoy && styles.diaApagado, libre && !esHoy && styles.diaLibre, libre && styles.diaMinLibre]}>
                {libre ? 'libre' : `${minutos}′`}
              </Text>
            </>
          );
          const entrada = FadeInDown.delay(180 + i * 45).duration(320).easing(EASE_OUT);
          return esHoy ? (
            <Animated.View key={d} entering={entrada} style={styles.diaHueco}>
              <Pulso />
              <LinearGradient colors={['#22d3ee', '#8b5cf6']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.dia}>
                {contenido}
              </LinearGradient>
            </Animated.View>
          ) : (
            <Animated.View key={d} entering={entrada} style={[styles.dia, styles.diaHueco, libre ? styles.diaCasillaLibre : styles.diaCasilla]}>
              {contenido}
            </Animated.View>
          );
        })}
      </View>

      <View style={styles.linea}>
        {EJES.map((eje, i) => {
          const primero = i === 0;
          const ultimo = i === EJES.length - 1;
          return (
            <View key={eje.nombre} style={styles.paso}>
              <View style={styles.pasoGuia}>
                <Animated.View
                  entering={entradaNumero.delay(INICIO_EJES + i * PASO_EJE)}
                  style={[
                    styles.pasoNumero,
                    primero ? { backgroundColor: eje.color } : { borderWidth: 2, borderColor: eje.color },
                  ]}>
                  <Text style={[styles.pasoNumeroTexto, { color: primero ? '#0a0e1a' : eje.claro }]}>{i + 1}</Text>
                </Animated.View>
                {!ultimo && (
                  <Animated.View entering={crecerRaya.delay(INICIO_EJES + i * PASO_EJE + 120)} style={styles.pasoRaya} />
                )}
              </View>
              <Animated.View
                entering={FadeInLeft.delay(INICIO_EJES + i * PASO_EJE + 40).duration(340).easing(EASE_OUT)}
                style={[styles.pasoCuerpo, !ultimo && { paddingBottom: 16 }]}>
                <View style={styles.pasoFila}>
                  <Text style={[styles.pasoNombre, !primero && { color: '#e2e8f0' }]}>{eje.nombre}</Text>
                  {primero && (
                    <View style={styles.aqui}>
                      <Text style={styles.aquiTexto}>EMPIEZAS AQUÍ</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.pasoDesc, !primero && { color: '#64748b' }]}>{eje.desc}</Text>
              </Animated.View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** El número de cada eje aparece con un pequeño rebote. */
const entradaNumero = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.6 }] },
  70: { opacity: 1, transform: [{ scale: 1.1 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
}).duration(320);

/** Aro que late alrededor del día de hoy. */
function Pulso() {
  const reducido = useReducedMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    if (reducido) return;
    t.set(
      withDelay(
        900,
        withRepeat(
          withSequence(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 0 })),
          -1,
        ),
      ),
    );
  }, [reducido, t]);

  const animado = useAnimatedStyle(() => ({
    opacity: 0.7 * (1 - t.get()),
    transform: [{ scaleX: 1 + t.get() * 0.25 }, { scaleY: 1 + t.get() * 0.15 }],
  }));

  if (reducido) return null;
  return <Animated.View pointerEvents="none" style={[styles.pulso, animado]} />;
}

const styles = StyleSheet.create({
  etiqueta: {
    color: '#a78bfa',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  titulo: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 8,
  },
  acento: {
    color: '#38bdf8',
  },
  sub: {
    color: '#94a3b8',
    fontSize: 14.5,
    marginTop: 8,
  },
  semana: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 20,
  },
  dia: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  diaHueco: {
    flex: 1,
  },
  pulso: {
    ...StyleSheet.absoluteFill,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#67e8f9',
  },
  diaCasilla: {
    backgroundColor: '#111729',
  },
  diaCasillaLibre: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.12)',
  },
  diaNombre: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  diaMin: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  diaMinLibre: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  diaApagado: {
    color: '#94a3b8',
  },
  diaLibre: {
    color: '#475569',
  },
  linea: {
    marginTop: 22,
  },
  paso: {
    flexDirection: 'row',
    gap: 14,
  },
  pasoGuia: {
    alignItems: 'center',
  },
  pasoNumero: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pasoNumeroTexto: {
    fontSize: 13,
    fontWeight: '900',
  },
  pasoRaya: {
    transformOrigin: 'top',
    width: 2,
    flex: 1,
    minHeight: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  pasoCuerpo: {
    flex: 1,
  },
  pasoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    minHeight: 30,
  },
  pasoNombre: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  aqui: {
    backgroundColor: '#67e8f9',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  aquiTexto: {
    color: '#0a0e1a',
    fontSize: 11,
    fontWeight: '800',
  },
  pasoDesc: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 1,
  },
});
