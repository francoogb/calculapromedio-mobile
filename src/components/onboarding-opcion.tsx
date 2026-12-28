import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { EASE_OUT, entradaCheck } from '@/components/onboarding-motion';

import type { Tono } from '@/components/tarjeta-lista';

/**
 * Opción de la encuesta de bienvenida: tarjeta oscura con el ícono en un cuadro con degradado y un
 * círculo de selección a la derecha. Al elegirla, el borde pasa a degradado cyan → violeta y el fondo
 * se tiñe con el color de la opción. Es distinta de
 * TarjetaLista a propósito: la encuesta tiene su propio estilo, el del medidor de la meta.
 */
export function OpcionEncuesta({
  titulo,
  desc,
  icono,
  tono,
  elegida,
  onPress,
}: {
  titulo: string;
  desc: string;
  icono: keyof typeof Ionicons.glyphMap;
  tono: Tono;
  elegida: boolean;
  onPress: () => void;
}) {
  const presion = useSharedValue(1);
  const escala = useAnimatedStyle(() => ({ transform: [{ scale: presion.get() }] }));

  const contenido = (
    <View style={styles.tarjeta}>
      {/* Al elegirla, la tarjeta se tiñe con el color de la opción */}
      {elegida && <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.tinte, { backgroundColor: `${tono.base}2b` }]} />}
      <LinearGradient
        colors={[tono.claro, tono.base]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.icono, !elegida && styles.iconoApagado]}>
        <Ionicons name={icono} size={22} color="#ffffff" />
      </LinearGradient>
      <View style={styles.textos}>
        <Text style={styles.titulo}>{titulo}</Text>
        <Text style={styles.desc}>{desc}</Text>
      </View>
      {elegida ? (
        <Animated.View entering={entradaCheck}>
          <LinearGradient colors={['#22d3ee', '#8b5cf6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.radio}>
            <Ionicons name="checkmark" size={15} color="#ffffff" />
          </LinearGradient>
        </Animated.View>
      ) : (
        <View style={[styles.radio, styles.radioVacio]} />
      )}
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      // Respuesta al apoyar el dedo, no al soltarlo
      onPressIn={() => presion.set(withTiming(0.97, { duration: 110, easing: EASE_OUT }))}
      onPressOut={() => presion.set(withTiming(1, { duration: 180, easing: EASE_OUT }))}
      pressRetentionOffset={20}
      accessibilityRole="radio"
      accessibilityState={{ checked: elegida }}>
      <Animated.View style={escala}>
        {elegida ? (
          <LinearGradient colors={['#22d3ee', '#8b5cf6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.borde}>
            {contenido}
          </LinearGradient>
        ) : (
          <View style={[styles.borde, styles.bordeNormal]}>{contenido}</View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  borde: {
    borderRadius: 20,
    padding: 1.5,
  },
  bordeNormal: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 18.5,
    paddingVertical: 13,
    paddingHorizontal: 14,
    backgroundColor: '#111729',
    overflow: 'hidden',
  },
  tinte: {
    borderRadius: 18.5,
  },
  icono: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoApagado: {
    opacity: 0.85,
  },
  textos: {
    flex: 1,
  },
  titulo: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  desc: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioVacio: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.22)',
  },
});
