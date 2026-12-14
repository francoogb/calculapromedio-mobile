import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';

const colors = Colors.dark;

type Props = {
  titulo: string;
  icono: keyof typeof Ionicons.glyphMap;
  color: string;
  accion?: React.ReactNode;
  onVolver?: () => void;
};

/** Cabecera de las pantallas propias sin tab bar: volver, ícono de color y título. */
export function CabeceraPantalla({ titulo, icono, color, onVolver, accion }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.cabecera, { paddingTop: insets.top + Spacing.two }]}>
      <Pressable
        onPress={onVolver ?? (() => router.back())}
        hitSlop={10}
        accessibilityLabel="Volver"
        style={({ pressed }) => [styles.boton, { opacity: pressed ? 0.6 : 1 }]}>
        <Ionicons name="chevron-back" size={24} color="#ffffff" />
      </Pressable>
      <View style={styles.titulo}>
        <View style={[styles.icono, { backgroundColor: `${color}2e`, borderColor: `${color}59` }]}>
          <Ionicons name={icono} size={18} color={color} />
        </View>
        <Text style={styles.texto} numberOfLines={1}>
          {titulo}
        </Text>
      </View>
      {accion ?? <View style={styles.boton} />}
    </View>
  );
}

const styles = StyleSheet.create({
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    gap: 8,
  },
  boton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  titulo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  icono: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  texto: { color: colors.text, fontSize: 17, fontWeight: '800', flexShrink: 1 },
});
