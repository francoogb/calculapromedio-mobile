import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

type Props = {
  /** Porcentaje de 0 a 100. */
  porcentaje: number;
  tamano?: number;
  grosor?: number;
  color?: string;
};

/** Anillo de progreso con el porcentaje al centro. */
export function AnilloProgreso({ porcentaje, tamano = 46, grosor = 4, color = '#818cf8' }: Props) {
  const radio = (tamano - grosor) / 2;
  const circunferencia = 2 * Math.PI * radio;
  const valor = Math.max(0, Math.min(100, porcentaje));

  return (
    <View style={{ width: tamano, height: tamano }}>
      <Svg width={tamano} height={tamano} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={grosor}
          fill="none"
        />
        <Circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          stroke={color}
          strokeWidth={grosor}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circunferencia} ${circunferencia}`}
          strokeDashoffset={circunferencia * (1 - valor / 100)}
        />
      </Svg>
      <View style={styles.centro} pointerEvents="none">
        <Text style={styles.texto}>{Math.round(valor)}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  texto: { color: '#e2e8f0', fontSize: 11, fontWeight: '800' },
});
