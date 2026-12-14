import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;
const COLOR_N = '#4ade80';
const COLOR_Z = '#22d3ee';
const COLOR_Q = '#818cf8';
const COLOR_I = '#fbbf24';

type ConjuntoId = 'N' | 'Z' | 'Q' | 'I';

const FICHAS_INTRO: {
  id: ConjuntoId;
  valor: string;
  numRecta: number;
  etiqueta: string;
  color: string;
  cadena: string;
}[] = [
  { id: 'N', valor: '5', numRecta: 5, etiqueta: 'Natural (ℕ)', color: COLOR_N, cadena: '5 ∈ ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ' },
  { id: 'Z', valor: '−3', numRecta: -3, etiqueta: 'Entero (ℤ)', color: COLOR_Z, cadena: '−3 ∈ ℤ ⊂ ℚ ⊂ ℝ (no es ℕ)' },
  { id: 'Q', valor: '1/2', numRecta: 0.5, etiqueta: 'Racional (ℚ)', color: COLOR_Q, cadena: '1/2 = 0,5 ∈ ℚ ⊂ ℝ (no es ℤ)' },
  { id: 'I', valor: '√2', numRecta: 1.414, etiqueta: 'Irracional (I)', color: COLOR_I, cadena: '√2 ≈ 1,41 ∈ I ⊂ ℝ (fuera de ℚ)' },
];

/**
 * Intro interactiva de L5 (Números Reales): mapa visual de conjuntos anidados (ℕ ⊂ ℤ ⊂ ℚ y I dentro de ℝ)
 * sincronizado con la recta real. El estudiante toca 4 números (5, −3, 1/2, √2) y ve en qué capa cae cada uno.
 */
export function EscenaRealesIntro({ onMeta }: { onMeta: () => void }) {
  const [activa, setActiva] = useState<ConjuntoId>('N');
  const [probadas, setProbadas] = useState<ConjuntoId[]>(['N']);
  const avisada = useRef(false);

  const actual = FICHAS_INTRO.find((f) => f.id === activa) ?? FICHAS_INTRO[0];
  const enMeta = probadas.length >= FICHAS_INTRO.length;

  const elegir = (id: ConjuntoId) => {
    setActiva(id);
    const next = probadas.includes(id) ? probadas : [...probadas, id];
    setProbadas(next);
    if (next.length >= FICHAS_INTRO.length && !avisada.current) {
      avisada.current = true;
      onMeta();
    }
  };

  const enN = activa === 'N';
  const enZ = activa === 'N' || activa === 'Z';
  const enQ = activa !== 'I';
  const enI = activa === 'I';
  const pxRecta = (n: number) => 22 + ((n + 4) / 9) * 256; // -4 a +5
  const xPunto = pxRecta(actual.numRecta);

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.chip, enMeta && styles.chipOk]}>
          <Ionicons
            name={enMeta ? 'checkmark-circle' : 'compass-outline'}
            size={15}
            color={enMeta ? COLOR_N : actual.color}
          />
          <Text style={[styles.chipTexto, { color: enMeta ? '#86efac' : '#e0e7ff' }]}>
            {enMeta ? '¡Mapa real completo!' : actual.etiqueta}
          </Text>
        </View>
        <Text style={styles.contador}>{probadas.length}/4 probados</Text>
      </View>

      {/* Propuesta A: Gran círculo ℝ con anillos concéntricos luminosos + recta −4 a 5 */}
      <View style={[styles.mapaCard, enMeta && styles.cardOk]}>
        <Svg width="100%" height={304} viewBox="0 0 300 304">
          {/* Gran círculo exterior ℝ (Reales) */}
          <Circle cx={150} cy={132} r={122} fill="#161b36" stroke="#818cf8" strokeWidth={2} />
          <SvgText x={150} y={40} fill="#e2e8f0" fontSize={14} fontWeight="bold" textAnchor="middle">
            ℝ (Reales)
          </SvgText>

          {/* Círculo ℚ (Racionales) */}
          {activa === 'Q' && (
            <Circle cx={116} cy={146} r={76} fill="none" stroke={COLOR_Q} strokeWidth={8} opacity={0.24} />
          )}
          <Circle
            cx={116}
            cy={146}
            r={76}
            fill={enQ ? 'rgba(99,102,241,0.22)' : 'rgba(30,41,59,0.55)'}
            stroke={enQ ? COLOR_Q : '#475569'}
            strokeWidth={activa === 'Q' ? 2.4 : 1.5}
          />
          <SvgText
            x={116}
            y={89}
            fill={activa === 'Q' ? '#ffffff' : enQ ? '#e0e7ff' : '#94a3b8'}
            fontSize={12.5}
            fontWeight="bold"
            textAnchor="middle">
            ℚ (1/2)
          </SvgText>

          {/* Círculo ℤ (Enteros) */}
          {activa === 'Z' && (
            <Circle cx={116} cy={156} r={53} fill="none" stroke={COLOR_Z} strokeWidth={8} opacity={0.26} />
          )}
          <Circle
            cx={116}
            cy={156}
            r={53}
            fill={enZ ? 'rgba(34,211,238,0.2)' : 'rgba(15,23,42,0.72)'}
            stroke={enZ ? COLOR_Z : '#475569'}
            strokeWidth={activa === 'Z' ? 2.5 : 1.5}
          />
          <SvgText
            x={116}
            y={122}
            fill={activa === 'Z' ? '#ffffff' : enZ ? '#cffafe' : '#94a3b8'}
            fontSize={12.5}
            fontWeight="bold"
            textAnchor="middle">
            ℤ (−3)
          </SvgText>

          {/* Círculo interior ℕ (Naturales) */}
          {enN && (
            <Circle cx={116} cy={166} r={29} fill="none" stroke={COLOR_N} strokeWidth={8} opacity={0.28} />
          )}
          <Circle
            cx={116}
            cy={166}
            r={29}
            fill={enN ? 'rgba(34,197,94,0.34)' : 'rgba(22,163,74,0.18)'}
            stroke={enN ? COLOR_N : '#22c55e'}
            strokeWidth={enN ? 2.5 : 1.4}
          />
          <SvgText x={116} y={171} fill="#ffffff" fontSize={13} fontWeight="bold" textAnchor="middle">
            ℕ (5)
          </SvgText>

          {/* Círculo I (Irracionales, separado a la derecha dentro de ℝ) */}
          {enI && (
            <Circle cx={231} cy={146} r={34} fill="none" stroke={COLOR_I} strokeWidth={8} opacity={0.28} />
          )}
          <Circle
            cx={231}
            cy={146}
            r={34}
            fill={enI ? 'rgba(245,158,11,0.44)' : 'rgba(217,119,6,0.28)'}
            stroke={enI ? COLOR_I : '#d97706'}
            strokeWidth={enI ? 2.5 : 1.5}
          />
          <SvgText x={231} y={151} fill="#ffffff" fontSize={13.5} fontWeight="bold" textAnchor="middle">
            I (√2)
          </SvgText>

          {/* Recta real completa −4 a 5 con flechas y marcador con etiqueta */}
          <Line x1={14} y1={276} x2={286} y2={276} stroke="#475569" strokeWidth={2} strokeLinecap="round" />
          <Polygon points="8,276 15,272 15,280" fill="#64748b" />
          <Polygon points="292,276 285,272 285,280" fill="#64748b" />
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((n) => {
            const x = pxRecta(n);
            const esExacto = Math.abs(actual.numRecta - n) < 0.01;
            return (
              <G key={n}>
                <Line x1={x} y1={271} x2={x} y2={281} stroke={esExacto ? actual.color : '#64748b'} strokeWidth={1.5} />
                <SvgText
                  x={x}
                  y={296}
                  fill={esExacto ? actual.color : n === 0 ? '#cbd5e1' : '#94a3b8'}
                  fontSize={10.5}
                  fontWeight="bold"
                  textAnchor="middle">
                  {n < 0 ? `−${Math.abs(n)}` : n}
                </SvgText>
              </G>
            );
          })}

          {/* Etiqueta y punto luminoso sobre la recta real */}
          <Rect
            x={Math.min(Math.max(xPunto - 18, 8), 256)}
            y={246}
            width={36}
            height={17}
            rx={6}
            fill="#0f172a"
            stroke={actual.color}
            strokeWidth={1.3}
          />
          <SvgText
            x={Math.min(Math.max(xPunto, 26), 274)}
            y={258}
            fill={actual.color}
            fontSize={10.5}
            fontWeight="bold"
            textAnchor="middle">
            {actual.valor}
          </SvgText>
          <Circle cx={xPunto} cy={276} r={10} fill={actual.color} opacity={0.25} />
          <Circle cx={xPunto} cy={276} r={5} fill={actual.color} />
        </Svg>

        <Text style={[styles.cadenaTxt, { color: actual.color }]}>{actual.cadena}</Text>
      </View>

      {/* 4 botones de números para explorar */}
      <View style={styles.filaBtns}>
        {FICHAS_INTRO.map((f) => {
          const sel = activa === f.id;
          const vista = probadas.includes(f.id);
          return (
            <Pressable
              key={f.id}
              onPress={() => elegir(f.id)}
              style={({ pressed }) => [
                styles.btnFicha,
                sel && { borderColor: f.color, backgroundColor: `${f.color}20` },
                pressed && { opacity: 0.85 },
              ]}>
              <Text style={[styles.btnFichaTxt, sel && { color: f.color }]}>{f.valor}</Text>
              {vista && <Ionicons name="checkmark-circle" size={13} color={f.color} />}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Paso 4 (V/F): tarjeta visual de alerta para 7 ÷ 0 (prohibido dividir por cero en ℝ). */
export function VisualDivisionCero({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={[styles.alertaCard, resuelto && styles.alertaCardOk]}>
      <View style={styles.alertaIcono}>
        <Ionicons name={resuelto ? 'ban' : 'help-circle'} size={28} color={resuelto ? '#f87171' : '#fbbf24'} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.alertaExpr}>7 ÷ 0 = ?</Text>
        <Text style={styles.alertaSub}>
          {resuelto
            ? 'Ningún número multiplicado por 0 da 7: NO está definido en ℝ.'
            : 'Piensa: ¿existe algún número real x tal que x · 0 = 7?'}
        </Text>
      </View>
    </View>
  );
}

/** Paso 6 (Desafío PAES): recta real limpia entre −2,5 y 3,5 sin spoilear los enteros intermedios antes de responder. */
export function VisualDensidadRecta({ resuelto }: { resuelto: boolean }) {
  const px = (n: number) => 24 + ((n + 3) / 7) * 252; // -3 a +4
  const xIzq = px(-2.5);
  const xDer = px(3.5);
  const colorRango = resuelto ? COLOR_N : '#a78bfa';

  return (
    <View style={styles.contenedor}>
      <Svg width="100%" height={106} viewBox="0 0 300 106">
        {/* Badges superiores para las cotas −2,5 y 3,5 */}
        <Rect x={xIzq - 21} y={6} width={42} height={22} rx={7} fill="rgba(251,191,36,0.14)" stroke={COLOR_I} strokeWidth={1.3} />
        <SvgText x={xIzq} y={21} fill={COLOR_I} fontSize={11.5} fontWeight="bold" textAnchor="middle">
          −2,5
        </SvgText>
        <Line x1={xIzq} y1={28} x2={xIzq} y2={49} stroke={COLOR_I} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.7} />

        <Rect x={xDer - 19} y={6} width={38} height={22} rx={7} fill="rgba(251,191,36,0.14)" stroke={COLOR_I} strokeWidth={1.3} />
        <SvgText x={xDer} y={21} fill={COLOR_I} fontSize={11.5} fontWeight="bold" textAnchor="middle">
          3,5
        </SvgText>
        <Line x1={xDer} y1={28} x2={xDer} y2={49} stroke={COLOR_I} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.7} />

        {/* Etiqueta central de estado */}
        <SvgText
          x={150}
          y={21}
          fill={resuelto ? COLOR_N : '#c4b5fd'}
          fontSize={11}
          fontWeight="bold"
          textAnchor="middle">
          {resuelto ? '6 enteros dentro del tramo' : 'Tramo abierto'}
        </SvgText>

        {/* Eje principal de la recta real */}
        <Line x1={14} y1={56} x2={286} y2={56} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
        <Polygon points="8,56 15,52 15,60" fill="#64748b" />
        <Polygon points="292,56 285,52 285,60" fill="#64748b" />

        {/* Franja luminosa directamente sobre el eje (sin caja punteada que tape números) */}
        <Rect
          x={xIzq}
          y={50}
          width={xDer - xIzq}
          height={12}
          rx={6}
          fill={resuelto ? 'rgba(74,222,128,0.22)' : 'rgba(139,92,246,0.26)'}
        />
        <Line x1={xIzq} y1={56} x2={xDer} y2={56} stroke={colorRango} strokeWidth={3.5} />

        {/* Marcas exteriores de referencia (−3 y 4) */}
        {[-3, 4].map((n) => (
          <G key={n}>
            <Line x1={px(n)} y1={51} x2={px(n)} y2={61} stroke="#475569" strokeWidth={1.5} />
            <SvgText x={px(n)} y={84} fill="#64748b" fontSize={11} fontWeight="bold" textAnchor="middle">
              {n < 0 ? `−${Math.abs(n)}` : n}
            </SvgText>
          </G>
        ))}

        {/* Referencia del 0 bien separada debajo del eje (solo antes de resolver) */}
        {!resuelto && (
          <G>
            <Line x1={px(0)} y1={49} x2={px(0)} y2={63} stroke="#38bdf8" strokeWidth={1.8} />
            <SvgText x={px(0)} y={84} fill="#38bdf8" fontSize={12} fontWeight="bold" textAnchor="middle">
              0
            </SvgText>
          </G>
        )}

        {/* Enteros revelados solo al acertar */}
        {resuelto &&
          [-2, -1, 0, 1, 2, 3].map((n) => (
            <G key={n}>
              <Circle cx={px(n)} cy={56} r={5} fill={COLOR_N} />
              <SvgText x={px(n)} y={84} fill={COLOR_N} fontSize={12} fontWeight="bold" textAnchor="middle">
                {n < 0 ? `−${Math.abs(n)}` : n}
              </SvgText>
            </G>
          ))}

        {/* Puntos abiertos en los extremos −2,5 y 3,5 */}
        <Circle cx={xIzq} cy={56} r={5.5} fill="#0f172a" stroke={COLOR_I} strokeWidth={2.4} />
        <Circle cx={xDer} cy={56} r={5.5} fill="#0f172a" stroke={COLOR_I} strokeWidth={2.4} />
      </Svg>
    </View>
  );
}

/** Gráfico animado de cierre de L5: gran círculo ℝ con anillos concéntricos (Propuesta A). */
export function GraficoRealesAnimado() {
  const [nivel, setNivel] = useState(1);

  useEffect(() => {
    const t1 = setTimeout(() => setNivel(2), 260);
    const t2 = setTimeout(() => setNivel(3), 520);
    const t3 = setTimeout(() => setNivel(4), 780);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <View style={styles.contenedor}>
      <Svg width="100%" height={248} viewBox="0 0 300 248">
        <Circle cx={150} cy={124} r={116} fill="#161b36" stroke="#818cf8" strokeWidth={2} />
        <SvgText x={150} y={36} fill="#e2e8f0" fontSize={13.5} fontWeight="bold" textAnchor="middle">
          ℝ (Reales)
        </SvgText>

        <G opacity={nivel >= 3 ? 1 : 0.2}>
          <Circle cx={116} cy={138} r={73} fill="rgba(99,102,241,0.22)" stroke={COLOR_Q} strokeWidth={1.8} />
          <SvgText x={116} y={84} fill="#e0e7ff" fontSize={12} fontWeight="bold" textAnchor="middle">ℚ (1/2)</SvgText>
        </G>
        <G opacity={nivel >= 2 ? 1 : 0.2}>
          <Circle cx={116} cy={148} r={51} fill="rgba(34,211,238,0.2)" stroke={COLOR_Z} strokeWidth={1.8} />
          <SvgText x={116} y={115} fill="#cffafe" fontSize={12} fontWeight="bold" textAnchor="middle">ℤ (−3)</SvgText>
        </G>
        <G opacity={nivel >= 1 ? 1 : 0.2}>
          <Circle cx={116} cy={158} r={28} fill="rgba(34,197,94,0.32)" stroke={COLOR_N} strokeWidth={1.8} />
          <SvgText x={116} y={163} fill="#ffffff" fontSize={12.5} fontWeight="bold" textAnchor="middle">ℕ (5)</SvgText>
        </G>
        <G opacity={nivel >= 4 ? 1 : 0.2}>
          <Circle cx={227} cy={138} r={33} fill="rgba(245,158,11,0.38)" stroke={COLOR_I} strokeWidth={1.8} />
          <SvgText x={227} y={143} fill="#ffffff" fontSize={13} fontWeight="bold" textAnchor="middle">I (√2)</SvgText>
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(129,140,248,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
  },
  chipOk: { backgroundColor: 'rgba(74,222,128,0.14)', borderColor: 'rgba(74,222,128,0.45)' },
  chipTexto: { fontSize: 12.5, fontWeight: '800' },
  contador: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  mapaCard: {
    borderRadius: 16,
    padding: 10,
    gap: 6,
    backgroundColor: '#0f172a',
    borderWidth: 1.3,
    borderColor: '#334155',
    alignItems: 'center',
  },
  cardOk: { borderColor: 'rgba(74,222,128,0.5)' },
  cadenaTxt: { fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
  filaBtns: { flexDirection: 'row', gap: 7 },
  btnFicha: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1.6,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  btnFichaTxt: { color: colors.text, fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  alertaCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(251,191,36,0.09)',
    borderWidth: 1.3,
    borderColor: 'rgba(251,191,36,0.38)',
  },
  alertaCardOk: {
    backgroundColor: 'rgba(248,113,113,0.1)',
    borderColor: 'rgba(248,113,113,0.45)',
  },
  alertaIcono: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: 'rgba(15,23,42,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertaExpr: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  alertaSub: { color: colors.textSecondary, fontSize: 12.5, lineHeight: 17 },
});
