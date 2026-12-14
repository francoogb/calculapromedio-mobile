import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';
import type { LecturaBreve, PuntoLectura } from '@/lib/actividades';

const colors = Colors.dark;
const MASCOTA = require('../../../assets/images/tutor-ia.png');

/** Ilustración temática compacta para dar identidad visual al encabezado «Comprende». */
function HeroIlustracion({ tipo }: { tipo: NonNullable<LecturaBreve['ilustracion']> }) {
  if (tipo === 'raices') {
    return (
      <Svg width={88} height={76} viewBox="0 0 88 76">
        <Rect x={9} y={8} width={54} height={54} rx={3} fill="#253956" stroke="#67e8f9" strokeWidth={1.5} />
        <Path d="M27 8v54 M45 8v54 M9 26h54 M9 44h54" stroke="#4d7c94" strokeWidth={1.5} />
        <Path d="M9 66v3h54v-3" stroke="#c4b5fd" strokeWidth={2} fill="none" />
        <Circle cx={68} cy={43} r={14} fill="#3b3265" stroke="#a78bfa" />
        <Path d="M59 44l3-2 4 7 4-13h7" stroke="#ede9fe" strokeWidth={2.3} fill="none" strokeLinejoin="round" />
      </Svg>
    );
  }
  if (tipo === 'porcentajes') {
    const r = 24;
    const circ = 2 * Math.PI * r;
    const dash = circ * 0.25;
    return (
      <Svg width={92} height={84} viewBox="0 0 92 84">
        {/* Anillo 25% brillante */}
        <Circle cx={40} cy={42} r={r} fill="rgba(15,23,42,0.75)" stroke="#1e293b" strokeWidth={7} />
        <Circle
          cx={40}
          cy={42}
          r={r}
          fill="none"
          stroke="#fbbf24"
          strokeWidth={7}
          strokeDasharray={`${dash.toFixed(1)} ${circ.toFixed(1)}`}
          strokeLinecap="round"
          transform="rotate(-90 40 42)"
        />
        <SvgText x={40} y={46} fill="#fbbf24" fontSize={14} fontWeight="bold" textAnchor="middle">
          25%
        </SvgText>
        {/* Etiqueta flotante de oferta */}
        <G transform="translate(54, 48)">
          <Rect x={0} y={0} width={36} height={22} rx={7} fill="#7c3aed" stroke="#c4b5fd" strokeWidth={1.2} />
          <Circle cx={7} cy={11} r={2} fill="#0f172a" />
          <SvgText x={22} y={14.5} fill="#ffffff" fontSize={10} fontWeight="bold" textAnchor="middle">
            %
          </SvgText>
        </G>
      </Svg>
    );
  }

  if (tipo === 'racionales') {
    return (
      <Svg width={86} height={74} viewBox="0 0 86 74">
        <Rect x={6} y={10} width={74} height={24} rx={7} fill="#1e293b" stroke="#475569" strokeWidth={1.2} />
        <Rect x={8} y={12} width={35} height={20} rx={5} fill="rgba(129,140,248,0.72)" />
        <Line x1={43} y1={10} x2={43} y2={34} stroke="#0f172a" strokeWidth={2} />
        <Rect x={6} y={42} width={74} height={24} rx={7} fill="#1e293b" stroke="#475569" strokeWidth={1.2} />
        <Rect x={8} y={44} width={17} height={20} rx={4} fill="rgba(34,211,238,0.68)" />
        <Rect x={26} y={44} width={17} height={20} rx={4} fill="rgba(34,211,238,0.68)" />
        {[1, 2, 3].map((k) => (
          <Line key={k} x1={6 + (k * 74) / 4} y1={42} x2={6 + (k * 74) / 4} y2={66} stroke="#0f172a" strokeWidth={1.8} />
        ))}
      </Svg>
    );
  }

  if (tipo === 'enteros') {
    return (
      <Svg width={86} height={74} viewBox="0 0 86 74">
        <Rect x={4} y={14} width={39} height={46} rx={8} fill="rgba(34,211,238,0.12)" />
        <Rect x={43} y={14} width={39} height={46} rx={8} fill="rgba(129,140,248,0.12)" />
        <Line x1={10} y1={40} x2={76} y2={40} stroke="#64748b" strokeWidth={2.2} strokeLinecap="round" />
        <Circle cx={22} cy={40} r={4.5} fill="#22d3ee" />
        <Circle cx={43} cy={40} r={5.5} fill="#fbbf24" />
        <Circle cx={64} cy={40} r={4.5} fill="#818cf8" />
        <SvgText x={22} y={29} fill="#22d3ee" fontSize={10.5} fontWeight="bold" textAnchor="middle">−3</SvgText>
        <SvgText x={43} y={29} fill="#fbbf24" fontSize={10.5} fontWeight="bold" textAnchor="middle">0</SvgText>
        <SvgText x={64} y={29} fill="#818cf8" fontSize={10.5} fontWeight="bold" textAnchor="middle">+3</SvgText>
      </Svg>
    );
  }

  if (tipo === 'operatoria') {
    return (
      <Svg width={86} height={74} viewBox="0 0 86 74">
        <Rect x={8} y={8} width={70} height={17} rx={6} fill="rgba(251,191,36,0.2)" stroke="#fbbf24" strokeWidth={1.2} />
        <SvgText x={43} y={20} fill="#fbbf24" fontSize={10.5} fontWeight="bold" textAnchor="middle">( ) primero</SvgText>
        <Rect x={14} y={30} width={58} height={16} rx={6} fill="rgba(129,140,248,0.2)" stroke="#818cf8" strokeWidth={1.2} />
        <SvgText x={43} y={41.5} fill="#c7d2fe" fontSize={10} fontWeight="bold" textAnchor="middle">x² · × ÷</SvgText>
        <Rect x={20} y={51} width={46} height={15} rx={6} fill="rgba(34,211,238,0.18)" stroke="#22d3ee" strokeWidth={1.2} />
        <SvgText x={43} y={62} fill="#bae6fd" fontSize={10} fontWeight="bold" textAnchor="middle">+  −</SvgText>
      </Svg>
    );
  }

  if (tipo === 'sucesivos') {
    return (
      <Svg width={88} height={74} viewBox="0 0 88 74">
        <Rect x={4} y={10} width={34} height={22} rx={6} fill="rgba(34,211,238,0.18)" stroke="#22d3ee" strokeWidth={1.2} />
        <SvgText x={21} y={25} fill="#bae6fd" fontSize={10.5} fontWeight="bold" textAnchor="middle">−20%</SvgText>
        <Path d="M 42 21 L 49 21 M 46 18 L 49 21 L 46 24" stroke="#94a3b8" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        <Rect x={52} y={10} width={32} height={22} rx={6} fill="rgba(251,191,36,0.18)" stroke="#fbbf24" strokeWidth={1.2} />
        <SvgText x={68} y={25} fill="#fde68a" fontSize={10.5} fontWeight="bold" textAnchor="middle">−10%</SvgText>
        <Rect x={10} y={42} width={68} height={22} rx={7} fill="rgba(74,222,128,0.16)" stroke="#4ade80" strokeWidth={1.2} />
        <SvgText x={44} y={56.5} fill="#86efac" fontSize={10.5} fontWeight="bold" textAnchor="middle">= −28%</SvgText>
      </Svg>
    );
  }

  if (tipo === 'potencias') {
    return (
      <Svg width={88} height={74} viewBox="0 0 88 74">
        <Rect x={8} y={8} width={72} height={26} rx={8} fill="rgba(129,140,248,0.18)" stroke="#818cf8" strokeWidth={1.3} />
        <SvgText x={44} y={26} fill="#e0e7ff" fontSize={14} fontWeight="bold" textAnchor="middle">2³ = 8</SvgText>
        <Rect x={6} y={42} width={22} height={22} rx={6} fill="rgba(34,211,238,0.22)" stroke="#22d3ee" strokeWidth={1.1} />
        <SvgText x={17} y={57} fill="#bae6fd" fontSize={11} fontWeight="bold" textAnchor="middle">2</SvgText>
        <Rect x={33} y={42} width={22} height={22} rx={6} fill="rgba(34,211,238,0.22)" stroke="#22d3ee" strokeWidth={1.1} />
        <SvgText x={44} y={57} fill="#bae6fd" fontSize={11} fontWeight="bold" textAnchor="middle">2</SvgText>
        <Rect x={60} y={42} width={22} height={22} rx={6} fill="rgba(34,211,238,0.22)" stroke="#22d3ee" strokeWidth={1.1} />
        <SvgText x={71} y={57} fill="#bae6fd" fontSize={11} fontWeight="bold" textAnchor="middle">2</SvgText>
      </Svg>
    );
  }

  if (tipo === 'reales') {
    return (
      <Svg width={92} height={74} viewBox="0 0 92 74">
        <Circle cx={46} cy={37} r={34} fill="rgba(129,140,248,0.14)" stroke="#818cf8" strokeWidth={1.4} />
        <Circle cx={38} cy={40} r={23} fill="rgba(34,211,238,0.14)" stroke="#22d3ee" strokeWidth={1.3} />
        <Circle cx={33} cy={44} r={13} fill="rgba(74,222,128,0.2)" stroke="#4ade80" strokeWidth={1.2} />
        <SvgText x={33} y={48} fill="#86efac" fontSize={9.5} fontWeight="bold" textAnchor="middle">ℕ</SvgText>
        <SvgText x={50} y={30} fill="#bae6fd" fontSize={9.5} fontWeight="bold" textAnchor="middle">ℤ</SvgText>
        <SvgText x={64} y={24} fill="#c4b5fd" fontSize={10} fontWeight="bold" textAnchor="middle">ℝ</SvgText>
        <Circle cx={66} cy={46} r={10} fill="rgba(251,191,36,0.2)" stroke="#fbbf24" strokeWidth={1.2} />
        <SvgText x={66} y={50} fill="#fde68a" fontSize={9.5} fontWeight="bold" textAnchor="middle">I</SvgText>
      </Svg>
    );
  }

  if (tipo === 'logaritmos') {
    return (
      <Svg width={92} height={74} viewBox="0 0 92 74">
        <Rect x={6} y={8} width={80} height={24} rx={7} fill="rgba(139,92,246,0.2)" stroke="#a78bfa" strokeWidth={1.3} />
        <SvgText x={46} y={24} fill="#e9d5ff" fontSize={12.5} fontWeight="bold" textAnchor="middle">2³ = 8</SvgText>
        <SvgText x={46} y={41} fill="#fbbf24" fontSize={11} fontWeight="bold" textAnchor="middle">⇅</SvgText>
        <Rect x={6} y={44} width={80} height={24} rx={7} fill="rgba(34,211,238,0.16)" stroke="#22d3ee" strokeWidth={1.3} />
        <SvgText x={46} y={60} fill="#bae6fd" fontSize={12} fontWeight="bold" textAnchor="middle">log₂(8) = 3</SvgText>
      </Svg>
    );
  }

  if (tipo === 'algebra') {
    return (
      <Svg width={92} height={74} viewBox="0 0 92 74">
        <Rect x={6} y={8} width={36} height={24} rx={7} fill="rgba(139,92,246,0.22)" stroke="#a78bfa" strokeWidth={1.3} />
        <SvgText x={24} y={25} fill="#e9d5ff" fontSize={13} fontWeight="bold" textAnchor="middle">3x</SvgText>
        <SvgText x={46} y={25} fill="#fbbf24" fontSize={13} fontWeight="bold" textAnchor="middle">+</SvgText>
        <Rect x={50} y={8} width={36} height={24} rx={7} fill="rgba(139,92,246,0.22)" stroke="#a78bfa" strokeWidth={1.3} />
        <SvgText x={68} y={25} fill="#e9d5ff" fontSize={13} fontWeight="bold" textAnchor="middle">2x</SvgText>
        <SvgText x={46} y={43} fill="#fbbf24" fontSize={11} fontWeight="bold" textAnchor="middle">↓</SvgText>
        <Rect x={22} y={46} width={48} height={24} rx={7} fill="rgba(34,211,238,0.16)" stroke="#22d3ee" strokeWidth={1.3} />
        <SvgText x={46} y={63} fill="#bae6fd" fontSize={13} fontWeight="bold" textAnchor="middle">5x</SvgText>
      </Svg>
    );
  }

  if (tipo === 'financiera') {
    return (
      <Svg width={92} height={74} viewBox="0 0 92 74">
        <Rect x={6} y={10} width={80} height={18} rx={6} fill="rgba(99,102,241,0.24)" stroke="#818cf8" strokeWidth={1.2} />
        <SvgText x={46} y={23} fill="#e0e7ff" fontSize={10.5} fontWeight="bold" textAnchor="middle">Capital + %</SvgText>
        <Rect x={10} y={44} width={16} height={22} rx={4} fill="#22d3ee" />
        <Rect x={38} y={36} width={16} height={30} rx={4} fill="#8b5cf6" />
        <Rect x={66} y={32} width={16} height={34} rx={4} fill="#fbbf24" />
      </Svg>
    );
  }

  if (tipo === 'notacion') {
    return (
      <Svg width={92} height={74} viewBox="0 0 92 74">
        <Rect x={6} y={10} width={80} height={22} rx={7} fill="rgba(34,211,238,0.16)" stroke="#22d3ee" strokeWidth={1.2} />
        <SvgText x={46} y={25} fill="#bae6fd" fontSize={11.5} fontWeight="bold" textAnchor="middle">380.000</SvgText>
        <SvgText x={46} y={42} fill="#fbbf24" fontSize={11} fontWeight="bold" textAnchor="middle">↓</SvgText>
        <Rect x={6} y={45} width={80} height={23} rx={7} fill="rgba(139,92,246,0.2)" stroke="#a78bfa" strokeWidth={1.3} />
        <SvgText x={46} y={61} fill="#e9d5ff" fontSize={12} fontWeight="bold" textAnchor="middle">3,8 · 10⁵</SvgText>
      </Svg>
    );
  }

  if (tipo === 'probabilidad') {
    return (
      <Svg width={92} height={74} viewBox="0 0 92 74">
        <Rect x={10} y={12} width={32} height={32} rx={7} fill="rgba(139,92,246,0.22)" stroke="#a78bfa" strokeWidth={1.3} />
        <Circle cx={20} cy={22} r={3} fill="#e9d5ff" />
        <Circle cx={26} cy={28} r={3} fill="#e9d5ff" />
        <Circle cx={32} cy={34} r={3} fill="#e9d5ff" />
        <Circle cx={65} cy={28} r={15} fill="rgba(251,191,36,0.2)" stroke="#fbbf24" strokeWidth={1.4} />
        <SvgText x={65} y={33} fill="#fde68a" fontSize={13} fontWeight="bold" textAnchor="middle">C</SvgText>
        <SvgText x={46} y={63} fill="#bae6fd" fontSize={11} fontWeight="bold" textAnchor="middle">|A| / |Ω|</SvgText>
      </Svg>
    );
  }

  // naturales
  return (
    <Svg width={86} height={74} viewBox="0 0 86 74">
      <Path d="M 14 48 Q 28 20 43 48" stroke="#818cf8" strokeWidth={2} fill="none" />
      <Path d="M 43 48 Q 58 20 72 48" stroke="#22d3ee" strokeWidth={2} fill="none" />
      <Line x1={8} y1={48} x2={78} y2={48} stroke="#475569" strokeWidth={2} />
      <Circle cx={14} cy={48} r={4} fill="#818cf8" />
      <Circle cx={43} cy={48} r={4.5} fill="#fbbf24" />
      <Circle cx={72} cy={48} r={4} fill="#22d3ee" />
      <SvgText x={14} y={63} fill="#c7d2fe" fontSize={10} fontWeight="bold" textAnchor="middle">3</SvgText>
      <SvgText x={43} y={63} fill="#fbbf24" fontSize={10} fontWeight="bold" textAnchor="middle">6</SvgText>
      <SvgText x={72} y={63} fill="#bae6fd" fontSize={10} fontWeight="bold" textAnchor="middle">9</SvgText>
    </Svg>
  );
}

/** Mini diagrama visual dentro de cada tarjeta de concepto para evitar tarjetas puramente de texto. */
function MiniDiagramaPunto({ visual }: { visual: NonNullable<PuntoLectura['visual']> }) {
  if (visual === 'pct-cuarto') {
    return (
      <View style={styles.diagramaCaja}>
        <Svg width="100%" height={42} viewBox="0 0 260 42">
          {[0, 1, 2, 3].map((i) => (
            <G key={i}>
              <Rect
                x={4 + i * 64}
                y={6}
                width={60}
                height={30}
                rx={7}
                fill={i === 0 ? 'rgba(129,140,248,0.68)' : '#0f172a'}
                stroke={i === 0 ? '#818cf8' : '#334155'}
                strokeWidth={1.2}
              />
              <SvgText
                x={34 + i * 64}
                y={25}
                fill={i === 0 ? '#ffffff' : '#64748b'}
                fontSize={11.5}
                fontWeight="bold"
                textAnchor="middle">
                25%
              </SvgText>
            </G>
          ))}
        </Svg>
      </View>
    );
  }

  if (visual === 'pct-diez') {
    return (
      <View style={styles.diagramaCaja}>
        <Svg width="100%" height={44} viewBox="0 0 260 44">
          <Rect x={6} y={7} width={96} height={30} rx={8} fill="#0f172a" stroke="#334155" strokeWidth={1.2} />
          <SvgText x={44} y={27} fill="#e2e8f0" fontSize={15} fontWeight="bold" textAnchor="middle">
            8.00
          </SvgText>
          <SvgText x={76} y={27} fill="#f87171" fontSize={15} fontWeight="bold" textAnchor="middle">
            0
          </SvgText>
          <Line x1={69} y1={28} x2={83} y2={15} stroke="#f87171" strokeWidth={2} strokeLinecap="round" />

          <Line x1={110} y1={22} x2={148} y2={22} stroke="#22d3ee" strokeWidth={2} />
          <Path d="M 152 22 L 145 17.5 L 145 26.5 Z" fill="#22d3ee" />
          <SvgText x={129} y={15} fill="#22d3ee" fontSize={9.5} fontWeight="bold" textAnchor="middle">
            ÷ 10
          </SvgText>

          <Rect x={160} y={7} width={92} height={30} rx={8} fill="rgba(34,211,238,0.16)" stroke="#22d3ee" strokeWidth={1.4} />
          <SvgText x={206} y={27} fill="#22d3ee" fontSize={15} fontWeight="bold" textAnchor="middle">
            $800
          </SvgText>
        </Svg>
      </View>
    );
  }

  if (visual === 'suc-cadena') {
    return (
      <View style={styles.diagramaCaja}>
        <Svg width="100%" height={42} viewBox="0 0 260 42">
          <Rect x={4} y={7} width={54} height={28} rx={7} fill="#0f172a" stroke="#475569" strokeWidth={1.1} />
          <SvgText x={31} y={25} fill="#e2e8f0" fontSize={12} fontWeight="bold" textAnchor="middle">100</SvgText>
          <SvgText x={80} y={24} fill="#22d3ee" fontSize={10} fontWeight="bold" textAnchor="middle">−20% →</SvgText>
          <Rect x={104} y={7} width={54} height={28} rx={7} fill="rgba(34,211,238,0.14)" stroke="#22d3ee" strokeWidth={1.1} />
          <SvgText x={131} y={25} fill="#bae6fd" fontSize={12} fontWeight="bold" textAnchor="middle">80</SvgText>
          <SvgText x={180} y={24} fill="#fbbf24" fontSize={10} fontWeight="bold" textAnchor="middle">−10% →</SvgText>
          <Rect x={202} y={7} width={54} height={28} rx={7} fill="rgba(74,222,128,0.16)" stroke="#4ade80" strokeWidth={1.2} />
          <SvgText x={229} y={25} fill="#86efac" fontSize={12} fontWeight="bold" textAnchor="middle">72</SvgText>
        </Svg>
      </View>
    );
  }

  if (visual === 'suc-subebaja') {
    return (
      <View style={styles.diagramaCaja}>
        <Svg width="100%" height={42} viewBox="0 0 260 42">
          <Rect x={4} y={7} width={54} height={28} rx={7} fill="#0f172a" stroke="#475569" strokeWidth={1.1} />
          <SvgText x={31} y={25} fill="#e2e8f0" fontSize={12} fontWeight="bold" textAnchor="middle">100</SvgText>
          <SvgText x={80} y={24} fill="#4ade80" fontSize={10} fontWeight="bold" textAnchor="middle">+10% →</SvgText>
          <Rect x={104} y={7} width={54} height={28} rx={7} fill="rgba(74,222,128,0.14)" stroke="#4ade80" strokeWidth={1.1} />
          <SvgText x={131} y={25} fill="#bbf7d0" fontSize={12} fontWeight="bold" textAnchor="middle">110</SvgText>
          <SvgText x={180} y={24} fill="#fbbf24" fontSize={10} fontWeight="bold" textAnchor="middle">−10% →</SvgText>
          <Rect x={202} y={7} width={54} height={28} rx={7} fill="rgba(251,191,36,0.16)" stroke="#fbbf24" strokeWidth={1.2} />
          <SvgText x={229} y={25} fill="#fde68a" fontSize={12} fontWeight="bold" textAnchor="middle">99</SvgText>
        </Svg>
      </View>
    );
  }

  // pct-descuento
  return (
    <View style={styles.diagramaCaja}>
      <Svg width="100%" height={44} viewBox="0 0 260 44">
        <Rect x={6} y={8} width={196} height={28} rx={7} fill="rgba(74,222,128,0.2)" stroke="#4ade80" strokeWidth={1.2} />
        <SvgText x={104} y={26} fill="#86efac" fontSize={11.5} fontWeight="bold" textAnchor="middle">
          Pagas 80%
        </SvgText>
        <Rect x={206} y={8} width={48} height={28} rx={7} fill="rgba(251,191,36,0.22)" stroke="#fbbf24" strokeWidth={1.2} />
        <SvgText x={230} y={26} fill="#fbbf24" fontSize={11} fontWeight="bold" textAnchor="middle">
          −20%
        </SvgText>
      </Svg>
    </View>
  );
}

/**
 * Tarjeta introductoria nativa (tema oscuro) con ilustración temática, mini diagramas visuales,
 * fichas numéricas y consejo de Tutor IA antes de pasar a la actividad interactiva.
 */
export function VistaLecturaBreve({ lectura }: { lectura: LecturaBreve }) {
  return (
    <View style={styles.contenedor}>
      {/* Hero con degradado, ilustración temática y notación */}
      <Animated.View entering={FadeInDown.duration(300).reduceMotion(ReduceMotion.System)}>
        <LinearGradient
          colors={['rgba(79,70,229,0.34)', 'rgba(15,23,42,0.96)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}>
          <View style={styles.heroFila}>
            <View style={styles.etiqueta}>
              <Ionicons name="sparkles" size={12} color="#fde68a" />
              <Text style={styles.etiquetaTexto}>Comprende</Text>
            </View>
            <View style={styles.tiempo}>
              <Ionicons name="time-outline" size={13} color={colors.textMuted} />
              <Text style={styles.tiempoTexto}>20 seg</Text>
            </View>
          </View>

          <View style={styles.heroCuerpo}>
            <View style={{ flex: 1, gap: 10 }}>
              <Text style={styles.titulo}>{lectura.titulo}</Text>
              <View style={styles.notacionCaja}>
                <Text style={styles.notacionTexto}>{lectura.notacion}</Text>
              </View>
            </View>
            {lectura.ilustracion && <HeroIlustracion tipo={lectura.ilustracion} />}
          </View>

          <Text style={styles.resumen}>{lectura.resumen}</Text>
        </LinearGradient>
      </Animated.View>

      {/* Tarjetas de conceptos con mini diagramas y fichas */}
      <View style={styles.lista}>
        {lectura.puntos.map((pt, idx) => (
          <Animated.View
            key={pt.titulo}
            entering={FadeInDown.delay(90 + idx * 80).duration(300).reduceMotion(ReduceMotion.System)}
            style={[styles.card, { borderLeftColor: pt.color }]}>
            <View style={styles.cardCabecera}>
              <View style={[styles.iconoCaja, { backgroundColor: `${pt.color}22`, borderColor: `${pt.color}55` }]}>
                <Ionicons name={pt.icono} size={18} color={pt.color} />
              </View>
              <Text style={styles.puntoTitulo}>{pt.titulo}</Text>
            </View>
            <Text style={styles.puntoTexto}>{pt.texto}</Text>
            {pt.visual && <MiniDiagramaPunto visual={pt.visual} />}
            {pt.fichas && pt.fichas.length > 0 && (
              <View style={styles.fichasFila}>
                {pt.fichas.map((f, i) => (
                  <View
                    key={`${pt.titulo}-${i}`}
                    style={[
                      styles.ficha,
                      { backgroundColor: `${pt.color}18`, borderColor: `${pt.color}48` },
                    ]}>
                    <Text style={[styles.fichaTexto, { color: pt.color }]}>{f}</Text>
                  </View>
                ))}
              </View>
            )}
          </Animated.View>
        ))}
      </View>

      {/* Dato clave PAES con mascota Tutor IA */}
      {lectura.ojoPaes && (
        <Animated.View
          entering={FadeInDown.delay(340).duration(300).reduceMotion(ReduceMotion.System)}
          style={styles.ojoPaes}>
          <Image source={MASCOTA} style={styles.mascota} resizeMode="contain" />
          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Ionicons name="bulb" size={14} color="#fbbf24" />
              <Text style={styles.ojoTitulo}>Ojo para la PAES</Text>
            </View>
            <Text style={styles.ojoTexto}>{lectura.ojoPaes}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 14 },
  hero: {
    padding: 18,
    borderRadius: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
  },
  heroFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroCuerpo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  etiqueta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#7c3aed',
  },
  etiquetaTexto: { color: '#ffffff', fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
  tiempo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tiempoTexto: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  titulo: { color: '#ffffff', fontSize: 23, fontWeight: '800', letterSpacing: -0.4 },
  notacionCaja: {
    alignSelf: 'flex-start',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: 'rgba(15,23,42,0.8)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.4)',
  },
  notacionTexto: {
    color: '#e0e7ff',
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    fontVariant: ['tabular-nums'],
  },
  resumen: { color: colors.textSecondary, fontSize: 14.5, lineHeight: 21 },
  lista: { gap: 11 },
  card: {
    padding: 14,
    borderRadius: 16,
    gap: 9,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
  },
  cardCabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconoCaja: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  puntoTitulo: { color: colors.text, fontSize: 15.5, fontWeight: '800' },
  puntoTexto: { color: colors.textSecondary, fontSize: 13.5, lineHeight: 19 },
  diagramaCaja: {
    borderRadius: 12,
    backgroundColor: 'rgba(15,23,42,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(51,65,85,0.8)',
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  fichasFila: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  ficha: {
    minWidth: 34,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  fichaTexto: { fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  ojoPaes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(251,191,36,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.38)',
  },
  mascota: { width: 44, height: 44 },
  ojoTitulo: { color: '#fde68a', fontSize: 12.5, fontWeight: '800', letterSpacing: 0.3 },
  ojoTexto: { color: colors.text, fontSize: 13.5, lineHeight: 19 },
});
