import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;
const COLOR_A = '#818cf8';
const COLOR_B = '#22d3ee';
const COLOR_ORO = '#fbbf24';
const COLOR_OK = '#4ade80';

/**
 * Intro interactiva de L49 (Operatoria Combinada): compara visualmente `2 + 3 × 4` vs `(2 + 3) × 4`
 * mostrando en bloques de color qué operación se agrupa y colapsa primero.
 */
export function EscenaOperatoriaIntro({ onMeta }: { onMeta: () => void }) {
  const [agrupada, setAgrupada] = useState(false);
  const metaAvisada = useRef(false);

  const alternar = () => {
    setAgrupada((prev) => !prev);
    if (!metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.chip, agrupada && styles.chipOro]}>
          <Ionicons
            name={agrupada ? 'code-working-outline' : 'layers-outline'}
            size={15}
            color={agrupada ? COLOR_ORO : '#c7d2fe'}
          />
          <Text style={[styles.chipTexto, agrupada && { color: COLOR_ORO }]}>
            {agrupada ? 'Con paréntesis: suma primero' : 'Sin paréntesis: multiplica primero'}
          </Text>
        </View>
      </View>

      <View style={styles.escenaCaja}>
        <Svg width="100%" height={172} viewBox="0 0 300 172">
          {/* Fila 1: Expresión original con bloque destacado */}
          {agrupada ? (
            <G>
              {/* Bloque (2 + 3) destacado en dorado */}
              <Rect
                x={56}
                y={16}
                width={106}
                height={38}
                rx={10}
                fill="rgba(251,191,36,0.16)"
                stroke={COLOR_ORO}
                strokeWidth={1.8}
              />
              <SvgText x={109} y={41} fill={COLOR_ORO} fontSize={20} fontWeight="bold" textAnchor="middle">
                (2 + 3)
              </SvgText>
              <SvgText x={198} y={41} fill="#e0e7ff" fontSize={20} fontWeight="bold" textAnchor="middle">
                × 4
              </SvgText>

              {/* Flecha de colapso desde (2 + 3) */}
              <Line x1={109} y1={56} x2={109} y2={78} stroke={COLOR_ORO} strokeWidth={2} strokeDasharray="3 3" />
              <Path d="M 109 82 L 104.5 74 L 113.5 74 Z" fill={COLOR_ORO} />

              {/* Fila 2: Resultado intermedio 5 × 4 */}
              <Rect
                x={82}
                y={86}
                width={54}
                height={34}
                rx={9}
                fill="rgba(251,191,36,0.14)"
                stroke="rgba(251,191,36,0.5)"
                strokeWidth={1.2}
              />
              <SvgText x={109} y={109} fill={COLOR_ORO} fontSize={19} fontWeight="bold" textAnchor="middle">
                5
              </SvgText>
              <SvgText x={166} y={109} fill="#e0e7ff" fontSize={19} fontWeight="bold" textAnchor="middle">
                × 4
              </SvgText>
              <SvgText x={208} y={109} fill="#94a3b8" fontSize={19} fontWeight="bold" textAnchor="middle">
                =
              </SvgText>
              <Rect
                x={222}
                y={86}
                width={54}
                height={34}
                rx={9}
                fill="rgba(74,222,128,0.16)"
                stroke={COLOR_OK}
                strokeWidth={1.5}
              />
              <SvgText x={249} y={109} fill={COLOR_OK} fontSize={19} fontWeight="bold" textAnchor="middle">
                20
              </SvgText>
            </G>
          ) : (
            <G>
              <SvgText x={78} y={41} fill="#e0e7ff" fontSize={20} fontWeight="bold" textAnchor="middle">
                2 +
              </SvgText>
              {/* Bloque 3 × 4 destacado en índigo */}
              <Rect
                x={112}
                y={16}
                width={94}
                height={38}
                rx={10}
                fill="rgba(129,140,248,0.18)"
                stroke={COLOR_A}
                strokeWidth={1.8}
              />
              <SvgText x={159} y={41} fill="#c7d2fe" fontSize={20} fontWeight="bold" textAnchor="middle">
                3 × 4
              </SvgText>

              {/* Flecha de colapso desde 3 × 4 */}
              <Line x1={159} y1={56} x2={159} y2={78} stroke={COLOR_A} strokeWidth={2} strokeDasharray="3 3" />
              <Path d="M 159 82 L 154.5 74 L 163.5 74 Z" fill={COLOR_A} />

              {/* Fila 2: Resultado intermedio 2 + 12 = 14 */}
              <SvgText x={84} y={109} fill="#e0e7ff" fontSize={19} fontWeight="bold" textAnchor="middle">
                2 +
              </SvgText>
              <Rect
                x={124}
                y={86}
                width={58}
                height={34}
                rx={9}
                fill="rgba(129,140,248,0.16)"
                stroke="rgba(129,140,248,0.5)"
                strokeWidth={1.2}
              />
              <SvgText x={153} y={109} fill="#c7d2fe" fontSize={19} fontWeight="bold" textAnchor="middle">
                12
              </SvgText>
              <SvgText x={202} y={109} fill="#94a3b8" fontSize={19} fontWeight="bold" textAnchor="middle">
                =
              </SvgText>
              <Rect
                x={218}
                y={86}
                width={56}
                height={34}
                rx={9}
                fill="rgba(34,211,238,0.15)"
                stroke={COLOR_B}
                strokeWidth={1.5}
              />
              <SvgText x={246} y={109} fill={COLOR_B} fontSize={19} fontWeight="bold" textAnchor="middle">
                14
              </SvgText>
            </G>
          )}

          {/* Pie explicativo */}
          <Rect x={16} y={134} width={268} height={26} rx={8} fill="#1e293b" />
          <SvgText x={150} y={151} fill="#cbd5e1" fontSize={11.5} fontWeight="bold" textAnchor="middle">
            {agrupada
              ? 'El paréntesis agrupa (2 + 3) antes de multiplicar'
              : 'Sin paréntesis, × tiene prioridad sobre +'}
          </SvgText>
        </Svg>
      </View>

      <Pressable
        onPress={alternar}
        style={({ pressed }) => [styles.btnAccion, agrupada && styles.btnAccionOro, { opacity: pressed ? 0.85 : 1 }]}>
        <Ionicons
          name={agrupada ? 'remove-circle-outline' : 'add-circle-outline'}
          size={19}
          color={agrupada ? COLOR_ORO : '#c7d2fe'}
        />
        <Text style={[styles.btnAccionTexto, agrupada && { color: COLOR_ORO }]}>
          {agrupada ? 'Quitar paréntesis' : 'Agrupar la suma con ( )'}
        </Text>
      </Pressable>
    </View>
  );
}

/** Gráfico animado de cierre de L49: escalera de prioridad de operaciones. */
export function GraficoOperatoriaAnimado() {
  const [visibles, setVisibles] = useState(1);

  useEffect(() => {
    const timers = [
      setTimeout(() => setVisibles(2), 240),
      setTimeout(() => setVisibles(3), 480),
      setTimeout(() => setVisibles(4), 720),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const niveles = [
    { num: '1', nombre: 'Paréntesis', simbolo: '(  )', color: COLOR_ORO },
    { num: '2', nombre: 'Potencias y raíces', simbolo: 'x²  √', color: COLOR_A },
    { num: '3', nombre: 'Multiplicación y división', simbolo: '×  ÷  (→)', color: COLOR_B },
    { num: '4', nombre: 'Suma y resta', simbolo: '+  −  (→)', color: COLOR_OK },
  ];

  return (
    <Svg width="100%" height={184} viewBox="0 0 300 184">
      <SvgText x={150} y={18} fill="#cbd5e1" fontSize={11.5} fontWeight="bold" textAnchor="middle">
        Orden de prioridad (de arriba hacia abajo)
      </SvgText>

      {niveles.map((n, i) => {
        const y = 28 + i * 32;
        const activo = i < visibles;
        return (
          <G key={n.num} opacity={activo ? 1 : 0.22}>
            <Rect
              x={14}
              y={y}
              width={272}
              height={26}
              rx={8}
              fill="#1e293b"
              stroke={activo ? n.color : '#334155'}
              strokeWidth={1.2}
            />
            <Circle cx={30} cy={y + 13} r={9} fill="rgba(15,23,42,0.8)" stroke={n.color} strokeWidth={1.3} />
            <SvgText x={30} y={y + 17} fill={n.color} fontSize={11} fontWeight="bold" textAnchor="middle">
              {n.num}
            </SvgText>
            <SvgText x={47} y={y + 17} fill="#e2e8f0" fontSize={11.5} fontWeight="bold">
              {n.nombre}
            </SvgText>
            <SvgText x={274} y={y + 17} fill={n.color} fontSize={11.5} fontWeight="bold" textAnchor="end">
              {n.simbolo}
            </SvgText>
          </G>
        );
      })}

      {/* Ejemplo resumen inferior */}
      <Rect x={14} y={156} width={272} height={22} rx={7} fill="rgba(129,140,248,0.12)" />
      <SvgText x={150} y={171} fill="#e0e7ff" fontSize={11} fontWeight="bold" textAnchor="middle">
        2 + 3 × (5 − 1)²  =  2 + 3 × 16  =  50
      </SvgText>
    </Svg>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(129,140,248,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
  },
  chipOro: {
    backgroundColor: 'rgba(251,191,36,0.14)',
    borderColor: 'rgba(251,191,36,0.45)',
  },
  chipTexto: { color: '#e0e7ff', fontSize: 12.5, fontWeight: '800' },
  escenaCaja: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnAccion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLOR_A,
    backgroundColor: 'rgba(129,140,248,0.14)',
  },
  btnAccionOro: {
    borderColor: COLOR_ORO,
    backgroundColor: 'rgba(251,191,36,0.12)',
  },
  btnAccionTexto: { color: '#e0e7ff', fontSize: 14.5, fontWeight: '800' },
});
