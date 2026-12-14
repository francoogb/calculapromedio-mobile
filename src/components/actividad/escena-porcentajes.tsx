import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;
const COLOR_A = '#818cf8';
const COLOR_B = '#22d3ee';
const COLOR_ORO = '#fbbf24';
const COLOR_OK = '#4ade80';

function useProgreso(activa: boolean, duracion = 650): number {
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    if (!activa) return;
    let raf: number;
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / duracion);
      setProgreso(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activa, duracion]);

  return activa ? progreso : 0;
}

function usePulso(activo: boolean, periodo = 2100): number {
  const [fase, setFase] = useState(0);

  useEffect(() => {
    if (!activo) return;
    let raf: number;
    const t0 = Date.now();
    const tick = () => {
      const t = ((Date.now() - t0) % periodo) / periodo;
      setFase(0.5 - 0.5 * Math.cos(t * Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activo, periodo]);

  return fase;
}

function fmtPesos(n: number): string {
  return `$${Math.round(n).toLocaleString('es-CL')}`;
}

/**
 * Intro interactiva de L37 (Porcentajes): el estudiante aplica cupones de −10% paso a paso
 * sobre un producto de $20.000 hasta llegar a 30% de descuento ($14.000).
 * 100% layout nativo Flexbox (sin textos SVG que se monten o corten en Android).
 */
export function EscenaCuadriculaPorcentajeIntro({ onMeta }: { onMeta: () => void }) {
  const [cupones, setCupones] = useState(0); // 0 → 3 (0%, 10%, 20%, 30%)
  const metaAvisada = useRef(false);

  const meta = 3;
  const enMeta = cupones >= meta;
  const precioBase = 20000;
  const pctDescuento = cupones * 10;
  const pctPagas = 100 - pctDescuento;
  const ahorro = cupones * 2000;
  const precioFinal = precioBase - ahorro;

  const aplicarCupon = () => {
    if (cupones >= meta) return;
    const siguiente = cupones + 1;
    setCupones(siguiente);
    if (siguiente >= meta && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  };

  const reiniciar = () => {
    setCupones(0);
  };

  return (
    <View style={styles.contenedor}>
      {/* Cabecera de progreso */}
      <View style={styles.cabecera}>
        <View style={[styles.chip, enMeta && styles.chipOro]}>
          <Ionicons
            name={enMeta ? 'checkmark-circle' : 'pricetag-outline'}
            size={15}
            color={enMeta ? COLOR_ORO : COLOR_B}
          />
          <Text style={[styles.chipTexto, { color: enMeta ? COLOR_ORO : '#e0e7ff' }]}>
            {enMeta ? '¡30% aplicado!' : `Descuento actual: ${pctDescuento}%`}
          </Text>
        </View>
        <Text style={styles.progresoTxt}>
          {cupones} de {meta} cupones
        </Text>
      </View>

      {/* Tarjeta principal de tienda (layout nativo limpio) */}
      <View style={[styles.tiendaCard, enMeta && styles.tiendaCardMeta]}>
        {/* Producto + precio en vivo */}
        <View style={styles.productoFila}>
          <View style={styles.productoIcono}>
            <Ionicons name="headset-outline" size={26} color="#c4b5fd" />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.productoNombre}>Audífonos</Text>
            <View style={styles.precioFila}>
              {cupones > 0 && <Text style={styles.precioTachado}>{fmtPesos(precioBase)}</Text>}
              <Text style={[styles.precioActual, enMeta && { color: COLOR_OK }]}>
                {fmtPesos(precioFinal)}
              </Text>
            </View>
          </View>
          {cupones > 0 && (
            <View style={styles.badgeOff}>
              <Text style={styles.badgeOffTexto}>−{pctDescuento}%</Text>
            </View>
          )}
        </View>

        {/* Barra de 10 bloques iguales (10% = $2.000 cada uno) */}
        <View style={{ gap: 6 }}>
          <View style={styles.barraBloques}>
            {Array.from({ length: 10 }).map((_, i) => {
              const esDescuento = i < cupones;
              return (
                <View
                  key={i}
                  style={[
                    styles.bloquePct,
                    esDescuento ? styles.bloqueDescuento : styles.bloquePaga,
                  ]}
                />
              );
            })}
          </View>
          <Text style={styles.leyendaBarra}>Cada bloque vale 10% = $2.000</Text>
        </View>

        {/* Resumen Ahorras vs Pagas */}
        <View style={styles.resumenFila}>
          <View style={[styles.resumenBox, styles.resumenAhorro]}>
            <Text style={styles.resumenLabel}>Ahorras ({pctDescuento}%)</Text>
            <Text style={[styles.resumenValor, { color: COLOR_ORO }]}>−{fmtPesos(ahorro)}</Text>
          </View>
          <View style={[styles.resumenBox, styles.resumenPaga]}>
            <Text style={styles.resumenLabel}>Pagas ({pctPagas}%)</Text>
            <Text style={[styles.resumenValor, { color: COLOR_OK }]}>{fmtPesos(precioFinal)}</Text>
          </View>
        </View>
      </View>

      {/* Controles interactivos */}
      <View style={styles.filaBotones}>
        <Pressable
          onPress={aplicarCupon}
          disabled={enMeta}
          style={({ pressed }) => [
            styles.btnCupon,
            enMeta && styles.btnCuponMeta,
            { opacity: enMeta ? 0.55 : pressed ? 0.86 : 1 },
          ]}>
          <Ionicons name={enMeta ? 'checkmark-circle' : 'ticket-outline'} size={19} color={enMeta ? COLOR_OK : COLOR_ORO} />
          <Text style={[styles.btnCuponTexto, enMeta && { color: COLOR_OK }]}>
            {enMeta ? '¡Meta lograda (30% OFF)!' : 'Aplicar cupón −10% (−$2.000)'}
          </Text>
        </Pressable>

        {cupones > 0 && (
          <Pressable
            onPress={reiniciar}
            accessibilityLabel="Reiniciar cupones"
            style={({ pressed }) => [styles.btnReiniciar, { opacity: pressed ? 0.75 : 1 }]}>
            <Ionicons name="refresh" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/**
 * Paso 1: billete/tarjeta de $12.000 repartido en 10 pilas iguales (10% c/u) con pulso animado.
 * Al resolver, la primera pila sube iluminada en dorado y el contador llega a $1.200.
 */
export function VisualDiezPorCiento({ resuelto }: { resuelto: boolean }) {
  const pulso = usePulso(!resuelto, 1900);
  const anim = useProgreso(resuelto, 720);
  const xIni = 18;
  const ancho = 264;
  const paso = ancho / 10;
  const montoAnim = Math.round(anim * 1200);

  return (
    <Svg width="100%" height={134} viewBox="0 0 300 134">
      {/* Billete superior de $12.000 */}
      <Rect x={74} y={6} width={152} height={34} rx={10} fill="#1e293b" stroke={COLOR_A} strokeWidth={1.4} />
      <Circle cx={92} cy={23} r={7} fill="rgba(129,140,248,0.22)" />
      <SvgText x={92} y={27} fill={COLOR_A} fontSize={11} fontWeight="bold" textAnchor="middle">
        $
      </SvgText>
      <SvgText x={158} y={28} fill="#e0e7ff" fontSize={16} fontWeight="bold" textAnchor="middle">
        $12.000
      </SvgText>

      {/* Indicador de reparto ÷ 10 */}
      <Line x1={150} y1={40} x2={150} y2={54} stroke="#475569" strokeWidth={1.5} strokeDasharray="3 2" />
      <Rect x={108} y={44} width={84} height={17} rx={8} fill="#0f172a" stroke="#334155" strokeWidth={1} />
      <SvgText x={150} y={56} fill="#94a3b8" fontSize={10} fontWeight="bold" textAnchor="middle">
        10 partes (÷ 10)
      </SvgText>

      {/* 10 pilas iguales (cada una es 10%) */}
      {Array.from({ length: 10 }).map((_, i) => {
        const esPrimera = i === 0;
        const x = xIni + i * paso + 2;
        const elev = esPrimera ? (resuelto ? anim * 8 : pulso * 3.5) : 0;
        const yBase = 72 - elev;
        return (
          <G key={i} opacity={resuelto && !esPrimera ? 0.45 : 1}>
            <Rect
              x={x}
              y={yBase}
              width={paso - 4}
              height={26}
              rx={5}
              fill={esPrimera ? (resuelto ? 'rgba(251,191,36,0.78)' : 'rgba(34,211,238,0.52)') : '#1e293b'}
              stroke={esPrimera ? (resuelto ? COLOR_ORO : COLOR_B) : '#334155'}
              strokeWidth={esPrimera ? 1.5 : 1}
            />
            <SvgText
              x={x + (paso - 4) / 2}
              y={yBase + 16}
              fill={esPrimera ? '#0f172a' : '#64748b'}
              fontSize={8.5}
              fontWeight="bold"
              textAnchor="middle">
              10%
            </SvgText>
          </G>
        );
      })}

      {/* Resultado inferior */}
      <Rect
        x={58}
        y={104}
        width={184}
        height={24}
        rx={9}
        fill={resuelto ? 'rgba(251,191,36,0.16)' : '#1e293b'}
        stroke={resuelto ? COLOR_ORO : COLOR_B}
        strokeWidth={1.3}
      />
      <SvgText
        x={150}
        y={120}
        fill={resuelto ? COLOR_ORO : COLOR_B}
        fontSize={12.5}
        fontWeight="bold"
        textAnchor="middle">
        {resuelto ? `1 parte de 10 = ${fmtPesos(montoAnim)}` : '1 parte de 10 (10%) = $?'}
      </SvgText>
    </Svg>
  );
}

/** Paso 2: polera de $20.000 con etiqueta −25% (4 cuartos). Al resolver se despega el cuarto descontado. */
export function VisualDescuentoPolera({ resuelto }: { resuelto: boolean }) {
  const anim = useProgreso(resuelto, 680);
  const xIni = 16;
  const ancho = 268;
  const w = ancho / 4;
  const desp = anim * 10;

  return (
    <Svg width="100%" height={122} viewBox="0 0 300 122">
      {/* Encabezado precio + etiqueta de descuento */}
      <Rect x={16} y={8} width={152} height={28} rx={9} fill="#1e293b" stroke="#334155" strokeWidth={1.2} />
      <SvgText x={92} y={26} fill="#e0e7ff" fontSize={13} fontWeight="bold" textAnchor="middle">
        Polera: $20.000
      </SvgText>
      <Rect x={178} y={8} width={106} height={28} rx={9} fill="rgba(251,191,36,0.16)" stroke={COLOR_ORO} strokeWidth={1.3} />
      <SvgText x={231} y={26} fill={COLOR_ORO} fontSize={13} fontWeight="bold" textAnchor="middle">
        −25% (1/4)
      </SvgText>

      {/* 3 cuartos que se pagan */}
      {[0, 1, 2].map((i) => (
        <G key={i}>
          <Rect
            x={xIni + i * w + 1.5}
            y={50}
            width={w - 3}
            height={36}
            rx={6}
            fill="rgba(129,140,248,0.28)"
            stroke={COLOR_A}
            strokeWidth={1.2}
          />
          <SvgText x={xIni + i * w + w / 2} y={72} fill="#cbd5e1" fontSize={11} fontWeight="bold" textAnchor="middle">
            25%
          </SvgText>
        </G>
      ))}

      {/* Cuarto descontado (se despega hacia abajo al acertar) */}
      <G transform={`translate(0, ${desp})`}>
        <Rect
          x={xIni + 3 * w + 1.5}
          y={50}
          width={w - 3}
          height={36}
          rx={6}
          fill={resuelto ? 'rgba(251,191,36,0.32)' : 'rgba(34,211,238,0.22)'}
          stroke={resuelto ? COLOR_ORO : COLOR_B}
          strokeWidth={1.6}
        />
        <SvgText
          x={xIni + 3 * w + w / 2}
          y={72}
          fill={resuelto ? COLOR_ORO : COLOR_B}
          fontSize={12}
          fontWeight="bold"
          textAnchor="middle">
          {resuelto ? '−$5.000' : '−$?'}
        </SvgText>
      </G>

      <SvgText x={150} y={112} fill={resuelto ? COLOR_OK : '#94a3b8'} fontSize={11.5} fontWeight="bold" textAnchor="middle">
        {resuelto ? 'Descuento: $5.000  ·  Precio final: $15.000' : '¿Cuánto dinero corresponde a ese cuarto (−25%)?'}
      </SvgText>
    </Svg>
  );
}

/** Paso 3: mochila de $30.000 con −20% en 5 bloques visuales de 20% (ultra limpio, sin exceso de texto). */
export function VisualCazaErrorPorcentaje({ resuelto }: { resuelto: boolean }) {
  return (
    <View style={styles.cazaContenedor}>
      <View style={styles.cazaCabecera}>
        <View style={styles.mochilaFila}>
          <Ionicons name="bag-handle-outline" size={18} color="#c4b5fd" />
          <Text style={styles.mochilaPrecio}>$30.000</Text>
        </View>
        <View style={styles.badgeOff}>
          <Text style={styles.badgeOffTexto}>−20%</Text>
        </View>
      </View>

      {/* 5 bloques de 20%: 4 pagas (80%) + 1 descuento (−20%) */}
      <View style={styles.barraCinco}>
        {[0, 1, 2, 3, 4].map((i) => {
          const esDesc = i === 4;
          return (
            <View
              key={i}
              style={[
                styles.bloqueCinco,
                esDesc ? styles.bloqueCincoDesc : styles.bloqueCincoPaga,
                resuelto && !esDesc && styles.bloqueCincoOk,
              ]}>
              <Text style={[styles.bloqueCincoTxt, esDesc && { color: COLOR_ORO }]}>
                {esDesc ? '−20%' : '20%'}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.mochilaPie}>
        <Text style={styles.mochilaPieLabel}>{resuelto ? 'Descuento: −$6.000' : 'Pagas el 80%'}</Text>
        <Text style={[styles.mochilaPieTotal, resuelto && { color: COLOR_OK }]}>
          {resuelto ? 'Pagas $24.000' : 'Pagas $?'}
        </Text>
      </View>
    </View>
  );
}

/** Paso 4: 10 de 40 estudiantes usan lentes → qué porcentaje es. */
export function VisualParteTotalPorcentaje({ resuelto }: { resuelto: boolean }) {
  const anim = useProgreso(resuelto, 650);
  const anchoTotal = 248;

  return (
    <Svg width="100%" height={110} viewBox="0 0 300 110">
      <SvgText x={26} y={24} fill={COLOR_B} fontSize={12.5} fontWeight="bold">
        Usan lentes: 10
      </SvgText>
      <SvgText x={274} y={24} fill="#94a3b8" fontSize={12.5} fontWeight="bold" textAnchor="end">
        Total curso: 40
      </SvgText>

      <Rect x={26} y={36} width={anchoTotal} height={30} rx={8} fill="#1e293b" stroke="#334155" strokeWidth={1.3} />
      {/* Proporción 10/40 = 1/4 */}
      <Rect
        x={28}
        y={38}
        width={resuelto ? (anchoTotal - 4) * 0.25 * anim : (anchoTotal - 4) * 0.25}
        height={26}
        rx={6}
        fill={resuelto ? 'rgba(251,191,36,0.72)' : 'rgba(34,211,238,0.48)'}
        stroke={resuelto ? COLOR_ORO : COLOR_B}
        strokeWidth={1.2}
      />
      <SvgText x={58} y={55} fill="#0f172a" fontSize={12} fontWeight="bold" textAnchor="middle">
        {resuelto ? '25%' : '?%'}
      </SvgText>

      <SvgText x={150} y={92} fill={resuelto ? COLOR_ORO : '#cbd5e1'} fontSize={13} fontWeight="bold" textAnchor="middle">
        {resuelto ? '10 / 40 = 1/4 = 25% del curso' : '¿Qué porcentaje representa 10 de 40?'}
      </SvgText>
    </Svg>
  );
}

/** Paso 5 (Desafío 1 sin pistas): boleta de zapatillas $40.000 con −30% de descuento. */
export function VisualBoletaDescuento({ resuelto }: { resuelto: boolean }) {
  const anim = useProgreso(resuelto, 700);
  return (
    <Svg width="100%" height={124} viewBox="0 0 300 124">
      <Rect
        x={28}
        y={8}
        width={244}
        height={108}
        rx={14}
        fill="#1e293b"
        stroke={resuelto ? COLOR_OK : '#475569'}
        strokeWidth={1.6}
      />
      <SvgText x={46} y={32} fill="#94a3b8" fontSize={12} fontWeight="bold">
        Zapatillas
      </SvgText>
      <SvgText x={254} y={32} fill="#e0e7ff" fontSize={14} fontWeight="bold" textAnchor="end">
        $40.000
      </SvgText>

      <SvgText x={46} y={56} fill={COLOR_ORO} fontSize={12} fontWeight="bold">
        Descuento (−30%)
      </SvgText>
      <SvgText x={254} y={56} fill={COLOR_ORO} fontSize={13.5} fontWeight="bold" textAnchor="end">
        {resuelto ? '−$12.000' : '−30%'}
      </SvgText>

      <Line x1={44} y1={70} x2={256} y2={70} stroke="#334155" strokeWidth={1.3} strokeDasharray="4 3" />

      <SvgText x={46} y={97} fill={resuelto ? COLOR_OK : '#cbd5e1'} fontSize={13.5} fontWeight="bold">
        Total a pagar
      </SvgText>
      <SvgText
        x={254}
        y={98}
        fill={resuelto ? COLOR_OK : COLOR_B}
        fontSize={17}
        fontWeight="bold"
        textAnchor="end"
        opacity={resuelto ? 0.35 + anim * 0.65 : 1}>
        {resuelto ? '$28.000' : '$?'}
      </SvgText>
    </Svg>
  );
}

/** Gráfico animado de cierre de L37: barra de porcentajes clave y su fracción equivalente. */
export function GraficoPorcentajesAnimado() {
  const progreso = useProgreso(true, 1000);
  const px = (v: number) => 26 + v * 248;
  const xAct = 26 + progreso * 248;
  const marcas = [
    { v: 0.1, pct: '10%', frac: '1/10', col: COLOR_B },
    { v: 0.25, pct: '25%', frac: '1/4', col: COLOR_A },
    { v: 0.5, pct: '50%', frac: '1/2', col: COLOR_ORO },
    { v: 0.75, pct: '75%', frac: '3/4', col: COLOR_A },
    { v: 1, pct: '100%', frac: '1', col: COLOR_OK },
  ];

  return (
    <Svg width="100%" height={118} viewBox="0 0 300 118">
      <SvgText x={150} y={20} fill="#cbd5e1" fontSize={11.5} fontWeight="bold" textAnchor="middle">
        Porcentajes clave y su fracción equivalente
      </SvgText>

      <Line x1={26} y1={58} x2={274} y2={58} stroke="#334155" strokeWidth={3.5} strokeLinecap="round" />
      <Line x1={26} y1={58} x2={xAct} y2={58} stroke={COLOR_ORO} strokeWidth={3.5} strokeLinecap="round" />

      {marcas.map((m) => {
        const x = px(m.v);
        if (xAct < x - 2) return null;
        return (
          <G key={m.pct}>
            <Circle cx={x} cy={58} r={m.v === 0.5 ? 9.5 : 7} fill="rgba(251,191,36,0.18)" />
            <Circle cx={x} cy={58} r={m.v === 0.5 ? 5.2 : 4} fill={m.col} />
            <SvgText x={x} y={42} fill={m.col} fontSize={11} fontWeight="bold" textAnchor="middle">
              {m.pct}
            </SvgText>
            <SvgText x={x} y={84} fill="#94a3b8" fontSize={10.5} fontWeight="bold" textAnchor="middle">
              {m.frac}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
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
  chipTexto: { fontSize: 12.5, fontWeight: '800' },
  progresoTxt: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  tiendaCard: {
    borderRadius: 16,
    padding: 14,
    gap: 14,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tiendaCardMeta: {
    borderColor: 'rgba(74,222,128,0.5)',
  },
  productoFila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  productoIcono: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(129,140,248,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productoNombre: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },
  precioFila: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  precioTachado: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'line-through',
    fontVariant: ['tabular-nums'],
  },
  precioActual: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  badgeOff: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(251,191,36,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.5)',
  },
  badgeOffTexto: { color: COLOR_ORO, fontSize: 13, fontWeight: '900' },
  barraBloques: { flexDirection: 'row', gap: 4, height: 22 },
  bloquePct: { flex: 1, borderRadius: 5, borderWidth: 1 },
  bloqueDescuento: { backgroundColor: 'rgba(251,191,36,0.78)', borderColor: COLOR_ORO },
  bloquePaga: { backgroundColor: '#1e293b', borderColor: '#334155' },
  leyendaBarra: { color: colors.textMuted, fontSize: 11.5, fontWeight: '600', textAlign: 'center' },
  resumenFila: { flexDirection: 'row', gap: 8 },
  resumenBox: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 11,
    borderWidth: 1,
    gap: 2,
  },
  resumenAhorro: {
    backgroundColor: 'rgba(251,191,36,0.08)',
    borderColor: 'rgba(251,191,36,0.3)',
  },
  resumenPaga: {
    backgroundColor: 'rgba(74,222,128,0.08)',
    borderColor: 'rgba(74,222,128,0.3)',
  },
  resumenLabel: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '700' },
  resumenValor: { fontSize: 16, fontWeight: '900', fontVariant: ['tabular-nums'] },
  filaBotones: { flexDirection: 'row', gap: 8 },
  btnCupon: {
    flex: 1,
    height: 48,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLOR_ORO,
    backgroundColor: 'rgba(251,191,36,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnCuponMeta: {
    borderColor: COLOR_OK,
    backgroundColor: 'rgba(74,222,128,0.12)',
  },
  btnCuponTexto: { color: COLOR_ORO, fontSize: 14.5, fontWeight: '800' },
  btnReiniciar: {
    width: 48,
    height: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cazaContenedor: { width: '100%', gap: 11 },
  cazaCabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  mochilaFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mochilaPrecio: { color: '#ffffff', fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
  barraCinco: { flexDirection: 'row', gap: 5 },
  bloqueCinco: {
    flex: 1,
    height: 34,
    borderRadius: 8,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloqueCincoPaga: { backgroundColor: 'rgba(129,140,248,0.2)', borderColor: 'rgba(129,140,248,0.5)' },
  bloqueCincoOk: { backgroundColor: 'rgba(74,222,128,0.18)', borderColor: 'rgba(74,222,128,0.5)' },
  bloqueCincoDesc: {
    backgroundColor: 'rgba(251,191,36,0.12)',
    borderColor: COLOR_ORO,
    borderStyle: 'dashed',
  },
  bloqueCincoTxt: { color: '#e0e7ff', fontSize: 11, fontWeight: '800' },
  mochilaPie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mochilaPieLabel: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },
  mochilaPieTotal: { color: COLOR_B, fontSize: 15, fontWeight: '900', fontVariant: ['tabular-nums'] },
});
