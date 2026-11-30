import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';
import type { IntroParabola } from '@/lib/actividades';

const colors = Colors.dark;
const COLOR_CURVA = '#818cf8';
const COLOR_ORO = '#fbbf24';

function evaluar(a: number, b: number, c: number, x: number): number {
  return a * x * x + b * x + c;
}

function fmtNumero(n: number): string {
  const redondeado = Math.round(n * 100) / 100;
  return redondeado < 0 ? `−${Math.abs(redondeado)}` : String(redondeado);
}

/**
 * Escena interactiva para explorar una parábola moviendo una esfera luminosa a lo largo de la
 * curva. Al llegar al vértice se ilumina el eje de simetría y aparece la etiqueta de mínimo.
 */
export function EscenaParabolaIntro({
  intro,
  onDescubrirVertice,
}: {
  intro: IntroParabola;
  onDescubrirVertice: () => void;
}) {
  const [indiceX, setIndiceX] = useState(0);
  const [xAnim, setXAnim] = useState(intro.valoresX[0] ?? 0);
  const [visitados, setVisitados] = useState<number[]>([intro.valoresX[0] ?? 0]);
  const [pulso, setPulso] = useState(0);

  const xRef = useRef(intro.valoresX[0] ?? 0);
  const descubiertoRef = useRef(false);

  const xActual = intro.valoresX[indiceX] ?? 0;
  const enVertice = Math.abs(xActual - intro.verticeX) < 1e-6;

  // Animación suave de la esfera rodando sobre la parábola
  useEffect(() => {
    const desde = xRef.current;
    const hasta = xActual;
    if (Math.abs(hasta - desde) < 0.001) return;

    let raf: number;
    const inicio = Date.now();
    const duracion = 360;
    const tick = () => {
      const p = Math.min(1, (Date.now() - inicio) / duracion);
      const eased = 1 - Math.pow(1 - p, 3);
      const valor = desde + (hasta - desde) * eased;
      xRef.current = valor;
      setXAnim(valor);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        xRef.current = hasta;
        setXAnim(hasta);
        if (Math.abs(hasta - intro.verticeX) < 1e-6 && !descubiertoRef.current) {
          descubiertoRef.current = true;
          onDescubrirVertice();
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [xActual, intro.verticeX, onDescubrirVertice]);

  // Pulso suave cuando está sobre el vértice
  useEffect(() => {
    if (!enVertice) return;
    let raf: number;
    const inicio = Date.now();
    const loop = () => {
      setPulso((Math.sin((Date.now() - inicio) / 260) + 1) / 2);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [enVertice]);

  const irA = (i: number) => {
    if (i < 0 || i >= intro.valoresX.length) return;
    setIndiceX(i);
    const val = intro.valoresX[i];
    setVisitados((prev) => (prev.includes(val) ? prev : [...prev, val]));
  };

  // Mapeo de coordenadas matemáticas a SVG
  const px = (x: number) => 40 + (x + 0.5) * 52;
  const py = (y: number) => 176 - (y + 1.6) * 24;

  const rutaCurva = useMemo(() => {
    const pts: string[] = [];
    for (let x = -0.35; x <= 4.3501; x += 0.08) {
      const y = evaluar(intro.a, intro.b, intro.c, x);
      pts.push(`${pts.length === 0 ? 'M' : 'L'}${px(x).toFixed(1)},${py(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [intro.a, intro.b, intro.c]);

  const yAnim = evaluar(intro.a, intro.b, intro.c, xAnim);
  const yActual = evaluar(intro.a, intro.b, intro.c, xActual);
  const cx = px(xAnim);
  const cy = py(yAnim);

  return (
    <View style={styles.contenedor}>
      {/* Lectura en vivo del punto sobre la curva */}
      <View style={styles.lectura}>
        <View style={[styles.coordBadge, enVertice && styles.coordBadgeOro]}>
          <Text style={[styles.coordTexto, enVertice && { color: COLOR_ORO }]}>
            ({fmtNumero(xActual)}, {fmtNumero(yActual)})
          </Text>
        </View>
        <Text style={styles.formulaVivo}>
          f({fmtNumero(xActual)}) = {fmtNumero(xActual)}² − 4·{fmtNumero(xActual)} + 3 ={' '}
          <Text style={{ color: enVertice ? COLOR_ORO : '#c7d2fe', fontWeight: '800' }}>{fmtNumero(yActual)}</Text>
        </Text>
      </View>

      {/* Plano cartesiano animado */}
      <View style={styles.planoCaja}>
        <Svg width="100%" height={206} viewBox="0 0 320 206">
          {/* Grilla suave */}
          {[0, 1, 2, 3, 4].map((gx) => (
            <Line key={`gx-${gx}`} x1={px(gx)} y1={12} x2={px(gx)} y2={192} stroke="rgba(148,163,184,0.12)" strokeWidth={1} />
          ))}
          {[-1, 0, 1, 2, 3, 4].map((gy) => (
            <Line key={`gy-${gy}`} x1={18} y1={py(gy)} x2={302} y2={py(gy)} stroke="rgba(148,163,184,0.12)" strokeWidth={1} />
          ))}

          {/* Ejes x e y */}
          <Line x1={18} y1={py(0)} x2={302} y2={py(0)} stroke="#64748b" strokeWidth={1.6} />
          <Line x1={px(0)} y1={12} x2={px(0)} y2={192} stroke="#64748b" strokeWidth={1.6} />
          <SvgText x={296} y={py(0) - 6} fill="#94a3b8" fontSize={11} fontWeight="bold">
            x
          </SvgText>
          <SvgText x={px(0) + 8} y={22} fill="#94a3b8" fontSize={11} fontWeight="bold">
            y
          </SvgText>

          {/* Marcas numéricas eje x */}
          {intro.valoresX.map((vx) => (
            <SvgText
              key={`tx-${vx}`}
              x={px(vx)}
              y={py(0) + 14}
              fill={vx === xActual ? (enVertice ? COLOR_ORO : '#e0e7ff') : '#64748b'}
              fontSize={10.5}
              fontWeight="bold"
              textAnchor="middle">
              {vx}
            </SvgText>
          ))}

          {/* Eje de simetría si se descubrió el vértice */}
          {enVertice && (
            <Line
              x1={px(intro.verticeX)}
              y1={16}
              x2={px(intro.verticeX)}
              y2={190}
              stroke="rgba(251,191,36,0.55)"
              strokeWidth={1.8}
              strokeDasharray="5 4"
            />
          )}

          {/* Resplandor y trazo principal de la parábola */}
          <Path d={rutaCurva} stroke="rgba(129,140,248,0.22)" strokeWidth={8} fill="none" strokeLinecap="round" />
          <Path d={rutaCurva} stroke={COLOR_CURVA} strokeWidth={3} fill="none" strokeLinecap="round" />

          {/* Proyecciones punteadas desde el punto a los ejes */}
          <Line x1={cx} y1={cy} x2={cx} y2={py(0)} stroke={enVertice ? COLOR_ORO : '#a78bfa'} strokeWidth={1.4} strokeDasharray="3 3" />
          <Line x1={cx} y1={cy} x2={px(0)} y2={cy} stroke={enVertice ? COLOR_ORO : '#a78bfa'} strokeWidth={1.4} strokeDasharray="3 3" />

          {/* Halo y esfera luminosa */}
          <Circle
            cx={cx}
            cy={cy}
            r={enVertice ? 13 + pulso * 5 : 12}
            fill={enVertice ? 'rgba(251,191,36,0.24)' : 'rgba(129,140,248,0.28)'}
          />
          <Circle
            cx={cx}
            cy={cy}
            r={7}
            fill={enVertice ? COLOR_ORO : '#a78bfa'}
            stroke="#ffffff"
            strokeWidth={2}
          />

          {/* Etiqueta flotante del vértice */}
          {enVertice && (
            <G transform={`translate(${(cx + 12).toFixed(1)}, ${(cy - 12).toFixed(1)})`}>
              <Rect x={0} y={0} width={96} height={22} rx={11} fill={COLOR_ORO} />
              <SvgText x={48} y={14.5} fill="#0f172a" fontSize={10.5} fontWeight="bold" textAnchor="middle">
                Mínimo (2, −1)
              </SvgText>
            </G>
          )}
        </Svg>
      </View>

      {/* Selector táctil de x: botones ← / valores / → */}
      <View style={styles.selectorFila}>
        <Pressable
          onPress={() => irA(indiceX - 1)}
          disabled={indiceX === 0}
          accessibilityLabel="Mover a la izquierda"
          style={({ pressed }) => [styles.flechaBtn, { opacity: indiceX === 0 ? 0.35 : pressed ? 0.8 : 1 }]}>
          <Ionicons name="chevron-back" size={20} color="#ffffff" />
        </Pressable>

        <View style={styles.valoresFila}>
          {intro.valoresX.map((vx, i) => {
            const activo = i === indiceX;
            const esV = vx === intro.verticeX && visitados.includes(vx);
            return (
              <Pressable
                key={vx}
                onPress={() => irA(i)}
                style={[
                  styles.valorChip,
                  activo && (esV ? styles.valorChipOro : styles.valorChipActivo),
                ]}>
                <Text
                  style={[
                    styles.valorChipTexto,
                    activo && { color: esV ? '#0f172a' : '#ffffff' },
                  ]}>
                  x={vx}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => irA(indiceX + 1)}
          disabled={indiceX === intro.valoresX.length - 1}
          accessibilityLabel="Mover a la derecha"
          style={({ pressed }) => [
            styles.flechaBtn,
            { opacity: indiceX === intro.valoresX.length - 1 ? 0.35 : pressed ? 0.8 : 1 },
          ]}>
          <Ionicons name="chevron-forward" size={20} color="#ffffff" />
        </Pressable>
      </View>
    </View>
  );
}

/** Parábola de cierre que se dibuja suavemente y resalta el vértice (2, −1) con pulso. */
export function GraficoParabolaAnimado() {
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    let raf: number;
    const inicio = Date.now();
    const duracion = 1100;
    const tick = () => {
      const p = Math.min(1, (Date.now() - inicio) / duracion);
      setProgreso(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const px = (x: number) => 24 + (x + 0.5) * 52;
  const py = (y: number) => 170 - (y + 1.5) * 21;

  const maxX = -0.5 + progreso * 5;
  const puntos: string[] = [];
  for (let x = -0.5; x <= maxX + 0.001; x += 0.1) {
    const cx = Math.min(x, 4.5);
    puntos.push(`${puntos.length === 0 ? 'M' : 'L'}${px(cx).toFixed(1)},${py(cx * cx - 4 * cx + 3).toFixed(1)}`);
  }
  const pasoVertice = maxX >= 2;

  return (
    <Svg width="100%" height={192} viewBox="0 0 300 192">
      <Line x1={12} y1={py(0)} x2={288} y2={py(0)} stroke="#475569" strokeWidth={1.5} />
      <Line x1={px(0)} y1={8} x2={px(0)} y2={182} stroke="#475569" strokeWidth={1.5} />
      {pasoVertice && (
        <Line
          x1={px(2)}
          y1={16}
          x2={px(2)}
          y2={182}
          stroke="rgba(251,191,36,0.55)"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
      )}
      {puntos.length > 1 && (
        <>
          <Path d={puntos.join(' ')} stroke="rgba(129,140,248,0.22)" strokeWidth={8} fill="none" strokeLinecap="round" />
          <Path d={puntos.join(' ')} stroke={COLOR_CURVA} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      )}
      {pasoVertice && (
        <>
          <Circle cx={px(2)} cy={py(-1)} r={12} fill="rgba(251,191,36,0.24)" />
          <Circle cx={px(2)} cy={py(-1)} r={6.5} fill={COLOR_ORO} stroke="#ffffff" strokeWidth={1.8} />
          <SvgText x={px(2) + 12} y={py(-1) + 4} fill={COLOR_ORO} fontSize={13} fontWeight="bold">
            Vértice (2, −1)
          </SvgText>
        </>
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  lectura: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  coordBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: 'rgba(99,102,241,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.4)',
  },
  coordBadgeOro: {
    backgroundColor: 'rgba(251,191,36,0.18)',
    borderColor: 'rgba(251,191,36,0.55)',
  },
  coordTexto: { color: '#e0e7ff', fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  formulaVivo: { flex: 1, color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'right' },
  planoCaja: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectorFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  flechaBtn: {
    width: 40,
    height: 42,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  valoresFila: { flex: 1, flexDirection: 'row', gap: 5 },
  valorChip: {
    flex: 1,
    height: 42,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  valorChipActivo: { backgroundColor: '#4f46e5', borderColor: '#818cf8' },
  valorChipOro: { backgroundColor: COLOR_ORO, borderColor: '#fef08a' },
  valorChipTexto: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '800' },
});
