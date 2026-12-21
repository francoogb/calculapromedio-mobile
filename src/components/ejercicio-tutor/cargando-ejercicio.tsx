import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { TutorEscribiendo } from '@/components/ejercicio-tutor/tutor-escribiendo';
import { Colors, Spacing } from '@/constants/theme';

const colors = Colors.dark;
const ACENTO = '#e879f9';

type Modo = 'buscar' | 'crear';

/**
 * Textos de cada espera: «buscar» trae uno guardado (un par de segundos); «crear» es el Tutor
 * redactando, recalculando y resolviendo a ciegas. Los pasos avanzan por tiempo aproximado: la API
 * responde una sola vez al final.
 */
const MODOS: Record<
  Modo,
  {
    titulo: string;
    icono: keyof typeof Ionicons.glyphMap;
    duracion: number;
    nota: string;
    pasos: { texto: string; desde: number }[];
  }
> = {
  buscar: {
    titulo: 'Buscando un ejercicio guardado',
    icono: 'search',
    duracion: 2500,
    nota: 'Los ejercicios guardados ya pasaron la revisión del Tutor.',
    pasos: [
      { texto: 'Revisando los ejercicios del tema', desde: 0 },
      { texto: 'Eligiendo uno que no hayas visto', desde: 500 },
      { texto: 'Preparando el enunciado', desde: 1100 },
    ],
  },
  crear: {
    titulo: 'El Tutor está creando tu ejercicio',
    icono: 'sparkles',
    duracion: 16000,
    nota: 'Cada ejercicio nuevo se revisa dos veces antes de mostrártelo.',
    pasos: [
      { texto: 'El Tutor redacta el ejercicio', desde: 0 },
      { texto: 'Recalculando la respuesta', desde: 6500 },
      { texto: 'Otra IA lo resuelve para confirmar', desde: 9000 },
    ],
  },
};

/** Pantalla de espera mientras llega el ejercicio (de 1 a 20 segundos si el Tutor lo crea). */
export function CargandoEjercicio({ tema, modo = 'crear' }: { tema?: string; modo?: Modo }) {
  const config = MODOS[modo];
  const [transcurrido, setTranscurrido] = useState(0);
  const giro = useState(() => new Animated.Value(0))[0];
  const pulso = useState(() => new Animated.Value(0))[0];
  const avance = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const inicio = Date.now();
    const reloj = setInterval(() => setTranscurrido(Date.now() - inicio), 250);

    const animGiro = Animated.loop(
      Animated.timing(giro, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    const animPulso = Animated.loop(
      Animated.sequence([
        Animated.timing(pulso, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulso, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    // Se acerca al 92 % en el tiempo habitual y espera ahí la respuesta
    const animAvance = Animated.timing(avance, {
      toValue: 0.92,
      duration: config.duracion,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animGiro.start();
    animPulso.start();
    animAvance.start();

    return () => {
      clearInterval(reloj);
      animGiro.stop();
      animPulso.stop();
      animAvance.stop();
    };
  }, [giro, pulso, avance, config.duracion]);

  const PASOS = config.pasos;
  const actual = PASOS.reduce((i, p, k) => (transcurrido >= p.desde ? k : i), 0);
  const rotar = giro.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const escala = pulso.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1.06],
  });
  const halo = pulso.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 0.6],
  });

  return (
    <View style={styles.contenedor} accessibilityLiveRegion="polite">
      {modo === 'crear' ? (
        // El Tutor escribe la hoja del ejercicio mientras el servidor lo crea y lo revisa
        <View style={styles.escena}>
          <TutorEscribiendo />
        </View>
      ) : (
        <View style={styles.orbe}>
          <Animated.View style={[styles.halo, { opacity: halo, transform: [{ scale: escala }] }]} />
          <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: rotar }] }]}>
            <Svg width="100%" height="100%" viewBox="0 0 120 120">
              <Circle
                cx={60}
                cy={60}
                r={56}
                stroke={ACENTO}
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray="90 262"
                fill="none"
              />
              <Circle
                cx={60}
                cy={60}
                r={56}
                stroke="#818cf8"
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray="40 312"
                strokeDashoffset={-176}
                fill="none"
              />
            </Svg>
          </Animated.View>
          <Animated.View style={{ transform: [{ scale: escala }] }}>
            <LinearGradient
              colors={['#a855f7', '#4f46e5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.nucleo}>
              <Ionicons name={config.icono} size={34} color="#ffffff" />
            </LinearGradient>
          </Animated.View>
        </View>
      )}

      <View style={{ gap: 6, alignItems: 'center' }}>
        <Text style={styles.titulo}>{config.titulo}</Text>
        {tema && (
          <Text style={styles.tema} numberOfLines={2}>
            {tema}
          </Text>
        )}
      </View>

      <View style={styles.tarjeta}>
        {PASOS.map((p, k) => {
          const hecho = k < actual;
          const enCurso = k === actual;
          return (
            <View key={p.texto} style={[styles.paso, k > actual && { opacity: 0.4 }]}>
              <View
                style={[
                  styles.marca,
                  hecho && {
                    backgroundColor: 'rgba(74,222,128,0.18)',
                    borderColor: '#4ade80',
                  },
                  enCurso && { borderColor: ACENTO },
                ]}>
                {hecho ? (
                  <Ionicons name="checkmark" size={14} color="#4ade80" />
                ) : enCurso ? (
                  <Animated.View style={[styles.punto, { opacity: halo, transform: [{ scale: escala }] }]} />
                ) : null}
              </View>
              <Text style={[styles.pasoTexto, enCurso && { color: colors.text, fontWeight: '700' }]}>{p.texto}</Text>
            </View>
          );
        })}

        <View style={styles.barra}>
          {/* scaleX desde la izquierda: la barra avanza en el hilo nativo */}
          <Animated.View style={{ width: '100%', height: '100%', transformOrigin: 'left', transform: [{ scaleX: avance }] }}>
            <LinearGradient
              colors={[ACENTO, '#6366f1']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
      </View>

      <Text style={styles.nota}>
        {transcurrido > config.duracion + 9000 ? 'Está tardando un poco más de lo normal. Ya casi…' : config.nota}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
    padding: Spacing.four,
  },
  escena: { transform: [{ scale: 1.15 }], marginVertical: 8 },
  orbe: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: 'rgba(168,85,247,0.35)',
  },
  nucleo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  tema: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    maxWidth: 320,
  },
  tarjeta: {
    alignSelf: 'stretch',
    maxWidth: 420,
    width: '100%',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  paso: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  marca: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: ACENTO },
  pasoTexto: { flex: 1, color: colors.textSecondary, fontSize: 14 },
  barra: {
    height: 6,
    marginTop: 4,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: colors.backgroundSelected,
  },
  nota: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
});
