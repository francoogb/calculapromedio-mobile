import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;

/** Par de colores de una tarjeta: `claro` para el texto de la pastilla y el inicio del degradado, `base` para el resto. */
export type Tono = { claro: string; base: string };

/** Mezcla un color hex con blanco (t > 0) o negro (t < 0). */
function mezclar(hex: string, t: number): string {
  const n = parseInt(hex.slice(1, 7), 16);
  const destino = t > 0 ? 255 : 0;
  const k = Math.abs(t);
  const canal = (v: number) => Math.round(v + (destino - v) * k).toString(16).padStart(2, '0');
  return `#${canal((n >> 16) & 255)}${canal((n >> 8) & 255)}${canal(n & 255)}`;
}

/** Tono a partir de un solo color (para listas que ya tienen un color por ítem). */
export function tonoDesde(color: string): Tono {
  return { claro: mezclar(color, 0.38), base: mezclar(color, -0.22) };
}

/**
 * Tarjeta de lista estándar de la app (diseño de la Biblioteca): ícono con degradado, fondo y borde
 * teñidos del color del ítem, título, descripción y una pastilla de categoría. `children` va bajo la
 * descripción (por ejemplo, una barra de progreso).
 */
export function TarjetaLista({
  titulo,
  desc,
  icono,
  glifo,
  tono,
  etiqueta,
  hecho,
  deshabilitada,
  insignia,
  desplegada,
  children,
  onPress,
}: {
  titulo: string;
  desc?: string;
  icono: keyof typeof Ionicons.glyphMap;
  /** Símbolo del tema (ℤ, %, x²…) en lugar del ícono, como en la Biblioteca y las Flashcards. */
  glifo?: string | null;
  tono: Tono;
  etiqueta?: string;
  /** Muestra un check verde en lugar de la flecha. */
  hecho?: boolean;
  deshabilitada?: boolean;
  /** Texto corto junto al título (por ejemplo «Pronto»). */
  insignia?: string;
  /** Tarjeta que despliega contenido debajo: flecha hacia abajo (cerrada) o hacia arriba (abierta). */
  desplegada?: boolean;
  children?: ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitada}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!deshabilitada, ...(desplegada !== undefined && { expanded: desplegada }) }}
      accessibilityLabel={desc ? `${titulo}. ${desc}` : titulo}
      style={({ pressed }) => [
        styles.tarjeta,
        { borderColor: tono.base + '55', opacity: deshabilitada ? 0.55 : pressed ? 0.85 : 1 },
      ]}>
      <LinearGradient
        colors={[tono.base + '30', tono.base + '0d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient colors={[tono.claro, tono.base]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.icono}>
        {glifo ? (
          <Text style={styles.glifo} adjustsFontSizeToFit numberOfLines={1}>
            {glifo}
          </Text>
        ) : (
          <Ionicons name={icono} size={26} color="#ffffff" />
        )}
      </LinearGradient>
      <View style={styles.cuerpo}>
        <View style={styles.filaTitulo}>
          <Text style={styles.titulo} numberOfLines={2}>
            {titulo}
          </Text>
          {!!insignia && (
            <View style={styles.insignia}>
              <Text style={styles.insigniaTexto}>{insignia}</Text>
            </View>
          )}
        </View>
        {!!desc && (
          <Text style={styles.desc} numberOfLines={2}>
            {desc}
          </Text>
        )}
        {children}
        {!!etiqueta && (
          <View style={[styles.pastilla, { backgroundColor: tono.base + '40' }]}>
            <Text style={[styles.pastillaTexto, { color: tono.claro }]}>{etiqueta}</Text>
          </View>
        )}
      </View>
      <Ionicons
        name={hecho ? 'checkmark-circle' : desplegada === undefined ? 'chevron-forward' : desplegada ? 'chevron-up' : 'chevron-down'}
        size={hecho ? 24 : 20}
        color={hecho ? '#4ade80' : colors.textSecondary}
        style={styles.flecha}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 14,
    paddingRight: 8,
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  icono: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  glifo: { color: '#ffffff', fontSize: 22, fontWeight: '800', paddingHorizontal: 4 },
  cuerpo: { flex: 1, gap: 4 },
  filaTitulo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titulo: { color: '#ffffff', fontSize: 16, fontWeight: '800', flexShrink: 1 },
  insignia: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)' },
  insigniaTexto: { color: colors.textSecondary, fontSize: 9.5, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  desc: { color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  pastilla: { alignSelf: 'flex-start', marginTop: 4, paddingHorizontal: 11, paddingVertical: 3, borderRadius: 12 },
  pastillaTexto: { fontSize: 12, fontWeight: '700' },
  flecha: { alignSelf: 'center' },
});
