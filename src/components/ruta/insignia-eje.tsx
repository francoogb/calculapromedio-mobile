import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { COLORES_METAL, ICONO_INSIGNIA, type ClaveEje, type Metal } from '@/lib/insignias';

/**
 * Insignia de un eje: escudo hexagonal con el metal (bronce, plata u oro) y el ícono del eje.
 * Sin metal se ve gris y con candado (bloqueada).
 */
export function InsigniaEjeVista({ eje, metal, tamano = 64 }: { eje: ClaveEje; metal: Metal | null; tamano?: number }) {
  const [claro, oscuro] = metal ? COLORES_METAL[metal] : ['#475569', '#1e293b'];
  const id = `g-${eje}-${metal ?? 'no'}`;
  // Escudo: hexágono con la punta abajo un poco más larga
  const d = 'M50 4 L90 24 L90 68 L50 96 L10 68 L10 24 Z';
  return (
    <View style={{ width: tamano, height: tamano }}>
      <Svg width={tamano} height={tamano} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={claro} />
            <Stop offset="1" stopColor={oscuro} />
          </LinearGradient>
        </Defs>
        <Path d={d} fill={`url(#${id})`} stroke={metal ? '#ffffff' : '#64748b'} strokeOpacity={metal ? 0.55 : 0.6} strokeWidth={3} />
        <Path d="M50 14 L81 30 L81 64 L50 86 L19 64 L19 30 Z" fill="#0b1020" opacity={metal ? 0.28 : 0.45} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.centro]}>
        <Ionicons name={metal ? ICONO_INSIGNIA[eje] : 'lock-closed'} size={tamano * 0.34} color={metal ? '#ffffff' : '#94a3b8'} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: 'center', justifyContent: 'center', paddingBottom: '6%' },
});
