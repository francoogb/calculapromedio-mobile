import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';

const ACENTO = '#e879f9';

// Renglones de la hoja: ancho final y posición vertical (px dentro de la hoja)
const RENGLONES = [
  { ancho: 58, y: 20 },
  { ancho: 46, y: 34 },
  { ancho: 54, y: 48 },
  { ancho: 30, y: 62 },
];
const IZQUIERDA = 12;
// Cada renglón ocupa un tramo del ciclo; al final la hoja queda completa y aparece el check
const TRAMO = 0.17;
const FIN_ESCRITURA = RENGLONES.length * TRAMO;

/**
 * Todo se anima en el hilo nativo (transform y opacity), así no se traba mientras la app espera la
 * respuesta del servidor.
 *
 * Ilustración animada del Tutor escribiendo un ejercicio: un lápiz recorre la hoja, los renglones
 * aparecen uno a uno y al final un check (el ejercicio se revisa). Con «reducir movimiento» queda
 * la hoja completa sin animar.
 */
export function TutorEscribiendo() {
  const ciclo = useState(() => new Animated.Value(0))[0];
  const brillo = useState(() => new Animated.Value(0))[0];
  const [quieto, setQuieto] = useState(false);

  useEffect(() => {
    let animaciones: Animated.CompositeAnimation[] = [];
    let activo = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reducir) => {
      if (!activo) return;
      if (reducir) {
        setQuieto(true);
        ciclo.setValue(1);
        return;
      }
      animaciones = [
        Animated.loop(
          Animated.sequence([
            Animated.timing(ciclo, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true }),
            Animated.delay(300),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(brillo, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            Animated.timing(brillo, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          ]),
        ),
      ];
      animaciones.forEach((a) => a.start());
    });
    return () => {
      activo = false;
      animaciones.forEach((a) => a.stop());
    };
  }, [ciclo, brillo]);

  // Recorrido del lápiz: de izquierda a derecha en cada renglón y salto al siguiente
  const entrada: number[] = [];
  const salidaX: number[] = [];
  const salidaY: number[] = [];
  RENGLONES.forEach((r, i) => {
    entrada.push(i * TRAMO + 0.01, i * TRAMO + TRAMO - 0.02);
    salidaX.push(IZQUIERDA, IZQUIERDA + r.ancho);
    salidaY.push(r.y, r.y);
  });
  entrada.push(FIN_ESCRITURA + 0.06);
  salidaX.push(IZQUIERDA + 30);
  salidaY.push(80);

  const lapizX = ciclo.interpolate({ inputRange: entrada, outputRange: salidaX, extrapolate: 'clamp' });
  const lapizY = ciclo.interpolate({ inputRange: entrada, outputRange: salidaY, extrapolate: 'clamp' });
  const check = ciclo.interpolate({
    inputRange: [0, FIN_ESCRITURA + 0.08, FIN_ESCRITURA + 0.16, 1],
    outputRange: [0, 0, 1, 1],
  });
  const halo = brillo.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.55] });
  const escalaHalo = brillo.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.05] });

  return (
    <View style={styles.lienzo} accessible={false} importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.halo, { opacity: halo, transform: [{ scale: escalaHalo }] }]} />

      {/* Destellos alrededor */}
      {[
        { left: 6, top: 18, tam: 16, fase: [0, 1] },
        { left: 128, top: 8, tam: 20, fase: [1, 0] },
        { left: 134, top: 92, tam: 14, fase: [0, 1] },
      ].map((d) => (
        <Animated.View
          key={`${d.left}-${d.top}`}
          style={{
            position: 'absolute',
            left: d.left,
            top: d.top,
            opacity: quieto ? 0.8 : brillo.interpolate({ inputRange: [0, 1], outputRange: [0.2 + 0.7 * d.fase[0], 0.2 + 0.7 * d.fase[1]] }),
          }}>
          <Ionicons name="sparkles" size={d.tam} color={ACENTO} />
        </Animated.View>
      ))}

      {/* Hoja del ejercicio */}
      <View style={styles.hoja}>
        <View style={styles.hojaCabecera}>
          <View style={[styles.punto, { backgroundColor: '#f0abfc' }]} />
          <View style={[styles.punto, { backgroundColor: '#a5b4fc' }]} />
        </View>
        {RENGLONES.map((r, i) => (
          <Animated.View
            key={r.y}
            style={[
              styles.renglon,
              {
                top: r.y,
                width: r.ancho,
                // Crece desde la izquierda con scaleX: corre en el hilo nativo (el ancho no puede)
                transformOrigin: 'left',
                transform: [
                  {
                    scaleX: ciclo.interpolate({
                      inputRange: [i * TRAMO, i * TRAMO + TRAMO - 0.02],
                      outputRange: [0, 1],
                      extrapolate: 'clamp',
                    }),
                  },
                ],
                backgroundColor: i === 0 ? '#e9d5ff' : 'rgba(226,232,240,0.55)',
              },
            ]}
          />
        ))}
        {/* Alternativas A–D como pequeñas burbujas */}
        <View style={styles.alternativas}>
          {[0, 1, 2, 3].map((k) => (
            <Animated.View
              key={k}
              style={[
                styles.burbuja,
                {
                  opacity: ciclo.interpolate({
                    inputRange: [FIN_ESCRITURA - 0.08 + k * 0.02, FIN_ESCRITURA - 0.02 + k * 0.02],
                    outputRange: [0, 1],
                    extrapolate: 'clamp',
                  }),
                },
              ]}
            />
          ))}
        </View>

        <Animated.View style={[styles.check, { opacity: check, transform: [{ scale: check }] }]}>
          <Ionicons name="checkmark" size={14} color="#ffffff" />
        </Animated.View>
      </View>

      {/* Lápiz del Tutor */}
      {!quieto && (
        <Animated.View
          style={[
            styles.lapiz,
            { transform: [{ translateX: Animated.add(lapizX, HOJA_X - 2) }, { translateY: Animated.add(lapizY, HOJA_Y - 22) }] },
          ]}>
          <LinearGradient colors={['#f0abfc', '#7c3aed']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.lapizFondo}>
            <Ionicons name="pencil" size={15} color="#ffffff" />
          </LinearGradient>
        </Animated.View>
      )}
    </View>
  );
}

const HOJA_X = 38;
const HOJA_Y = 14;

const styles = StyleSheet.create({
  lienzo: { width: 160, height: 128 },
  halo: {
    position: 'absolute',
    left: 30,
    top: 6,
    width: 100,
    height: 116,
    borderRadius: 40,
    backgroundColor: 'rgba(168,85,247,0.35)',
  },
  hoja: {
    position: 'absolute',
    left: HOJA_X,
    top: HOJA_Y,
    width: 84,
    height: 102,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(232,121,249,0.55)',
    backgroundColor: '#1c1838',
    overflow: 'hidden',
  },
  hojaCabecera: { flexDirection: 'row', gap: 4, paddingLeft: IZQUIERDA, paddingTop: 8 },
  punto: { width: 6, height: 6, borderRadius: 3 },
  renglon: { position: 'absolute', left: IZQUIERDA, height: 5, borderRadius: 3 },
  alternativas: { position: 'absolute', left: IZQUIERDA, top: 78, flexDirection: 'row', gap: 5 },
  burbuja: { width: 9, height: 9, borderRadius: 5, borderWidth: 1.5, borderColor: '#a5b4fc' },
  check: {
    position: 'absolute',
    right: 7,
    bottom: 7,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16a34a',
  },
  lapiz: { position: 'absolute', left: 0, top: 0 },
  lapizFondo: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
