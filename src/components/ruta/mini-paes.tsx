import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { InsigniaEjeVista } from '@/components/ruta/insignia-eje';
import { Colors } from '@/constants/theme';
import { COLORES_METAL, NOMBRE_METAL, PUNTAJE_METAL, metalDePuntaje, type ClaveEje, type Metal } from '@/lib/insignias';

/**
 * Piezas visuales de la «Mini-PAES del eje»: la escala de puntaje con las medallas, el gráfico de
 * avance entre intentos y el reloj del ensayo.
 */

const colors = Colors.dark;
const RM = ReduceMotion.System;
const METALES: Metal[] = ['bronce', 'plata', 'oro'];

/** Posición (0–1) de un puntaje en la escala 100–1000. */
const fraccion = (p: number) => Math.min(1, Math.max(0, (p - 100) / 900));

export function colorPuntaje(p: number | null | undefined): string {
  const m = p == null ? null : metalDePuntaje(p);
  return m ? COLORES_METAL[m][2] : '#a5b4fc';
}

/**
 * Escala 100–1000 dividida en los tramos de cada medalla, con el puntaje («Tú») y, si viene, su rango.
 * El marcador entra deslizándose desde 100.
 */
export function EscalaPuntaje({
  eje,
  puntaje,
  rango,
  etiqueta = 'Tú',
}: {
  eje: ClaveEje;
  puntaje: number | null | undefined;
  rango?: [number, number];
  etiqueta?: string;
}) {
  const [ancho, setAncho] = useState(0);
  const avance = useSharedValue(0);
  useEffect(() => {
    if (puntaje != null) avance.set(withDelay(250, withTiming(fraccion(puntaje), { duration: 1100, easing: Easing.out(Easing.cubic), reduceMotion: RM })));
  }, [puntaje, avance]);
  const estiloMarcador = useAnimatedStyle(() => ({ transform: [{ translateX: avance.get() * ancho }] }));

  const tramos: { desde: number; hasta: number; color: string }[] = [
    { desde: 100, hasta: PUNTAJE_METAL.bronce, color: '#334155' },
    { desde: PUNTAJE_METAL.bronce, hasta: PUNTAJE_METAL.plata, color: COLORES_METAL.bronce[1] },
    { desde: PUNTAJE_METAL.plata, hasta: PUNTAJE_METAL.oro, color: COLORES_METAL.plata[1] },
    { desde: PUNTAJE_METAL.oro, hasta: 1000, color: COLORES_METAL.oro[1] },
  ];

  return (
    <View style={styles.escala} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <View style={styles.escalaPista}>
        {tramos.map((t) => (
          <View key={t.desde} style={{ flex: t.hasta - t.desde, backgroundColor: t.color, opacity: 0.85 }} />
        ))}
        {rango && ancho > 0 && (
          <View
            style={[
              styles.escalaRango,
              { left: fraccion(rango[0]) * ancho, width: Math.max(4, (fraccion(rango[1]) - fraccion(rango[0])) * ancho) },
            ]}
          />
        )}
      </View>

      {/* Bajo la barra: los extremos y cada medalla en su punto de corte */}
      <View style={styles.escalaMarcas}>
        {ancho > 0 &&
          [100, ...METALES.map((m) => PUNTAJE_METAL[m]), 1000].map((n, i) => {
            const m = i >= 1 && i <= 3 ? METALES[i - 1] : null;
            const izquierda = i === 0 ? 0 : i === 4 ? ancho - 32 : fraccion(n) * ancho - 16;
            return (
              <View key={n} style={[styles.escalaMarca, { left: izquierda }, i === 0 && { alignItems: 'flex-start' }, i === 4 && { alignItems: 'flex-end' }]}>
                <View style={[styles.escalaTic, i === 0 || i === 4 ? { opacity: 0 } : null]} />
                {m ? <InsigniaEjeVista eje={eje} metal={m} tamano={24} /> : <View style={{ height: 24 }} />}
                <Text style={[styles.escalaNumero, m && { color: COLORES_METAL[m][2] }]}>{n}</Text>
              </View>
            );
          })}
      </View>

      {puntaje != null && ancho > 0 && (
        <Animated.View style={[styles.marcador, estiloMarcador]} pointerEvents="none">
          <View style={[styles.marcadorBurbuja, { borderColor: colorPuntaje(puntaje) }]}>
            <Text style={[styles.marcadorTxt, { color: colorPuntaje(puntaje) }]}>
              {etiqueta} · {puntaje}
            </Text>
          </View>
          <View style={[styles.marcadorPunta, { borderTopColor: colorPuntaje(puntaje) }]} />
        </Animated.View>
      )}
    </View>
  );
}

/** Barras con los últimos puntajes (el último resaltado) y las líneas de corte de cada medalla. */
export function GraficoAvance({ historial }: { historial: number[] }) {
  const ALTO = 92;
  if (historial.length === 0) return null;
  const ultimo = historial.length - 1;
  return (
    <View style={{ gap: 6 }}>
      <View style={[styles.avance, { height: ALTO }]}>
        {METALES.map((m) => (
          <View key={m} style={[styles.avanceLinea, { bottom: fraccion(PUNTAJE_METAL[m]) * ALTO, borderColor: `${COLORES_METAL[m][2]}55` }]} />
        ))}
        {historial.map((p, i) => (
          <View key={i} style={styles.avanceColumna}>
            {i === ultimo && <Text style={[styles.avanceValor, { color: colorPuntaje(p) }]}>{p}</Text>}
            <View
              style={[
                styles.avanceBarra,
                { height: Math.max(6, fraccion(p) * (ALTO - 18)), backgroundColor: colorPuntaje(p), opacity: i === ultimo ? 1 : 0.45 },
              ]}
            />
          </View>
        ))}
      </View>
      <Text style={styles.avancePie}>
        {historial.length === 1 ? 'Tu primer intento' : `Tus últimos ${historial.length} intentos`}
      </Text>
    </View>
  );
}

export function formatoTiempo(segundos: number): string {
  const s = Math.max(0, Math.round(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Reloj del ensayo: anillo que se vacía; ámbar bajo 5 min y rojo bajo 1 min. */
export function Reloj({ restante, total }: { restante: number; total: number }) {
  const color = restante <= 60 ? '#f87171' : restante <= 300 ? '#fbbf24' : '#a5b4fc';
  const R = 9;
  const C = 2 * Math.PI * R;
  return (
    <View
      style={[styles.reloj, { borderColor: `${color}66` }]}
      accessibilityRole="timer"
      accessibilityLabel={`Quedan ${Math.floor(restante / 60)} minutos y ${restante % 60} segundos`}>
      <Svg width={22} height={22} viewBox="0 0 22 22">
        <Circle cx={11} cy={11} r={R} stroke="#ffffff22" strokeWidth={3} fill="none" />
        <Circle
          cx={11}
          cy={11}
          r={R}
          stroke={color}
          strokeWidth={3}
          fill="none"
          strokeDasharray={`${C}`}
          strokeDashoffset={C * (1 - Math.max(0, restante) / total)}
          strokeLinecap="round"
          transform="rotate(-90 11 11)"
        />
      </Svg>
      <Text style={[styles.relojTxt, { color }]}>{formatoTiempo(restante)}</Text>
    </View>
  );
}

/** Fila «ícono · texto» de las reglas del ensayo. */
export function Regla({ icono, texto }: { icono: keyof typeof Ionicons.glyphMap; texto: string }) {
  return (
    <View style={styles.regla}>
      <View style={styles.reglaIcono}>
        <Ionicons name={icono} size={17} color="#c4b5fd" />
      </View>
      <Text style={styles.reglaTxt}>{texto}</Text>
    </View>
  );
}

/** Leyenda corta de los cortes: «Bronce 550 · Plata 730 · Oro 865». */
export function LeyendaMetales() {
  return (
    <View style={styles.leyenda}>
      {METALES.map((m) => (
        <View key={m} style={styles.leyendaItem}>
          <View style={[styles.leyendaPunto, { backgroundColor: COLORES_METAL[m][1] }]} />
          <Text style={styles.leyendaTxt}>
            {NOMBRE_METAL[m]} <Text style={{ color: COLORES_METAL[m][2] }}>{PUNTAJE_METAL[m]}</Text>
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  escala: { paddingTop: 36, paddingBottom: 4 },
  escalaMarcas: { height: 50, marginTop: 2 },
  escalaMarca: { position: 'absolute', top: 0, width: 32, alignItems: 'center' },
  escalaTic: { width: 2, height: 5, borderRadius: 1, backgroundColor: '#64748b', marginBottom: 1 },
  escalaPista: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: colors.surface },
  escalaRango: { position: 'absolute', top: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.35)', borderRadius: 6 },
  escalaNumero: { color: colors.textMuted, fontSize: 11, fontWeight: '800' },
  marcador: { position: 'absolute', top: 0, left: -48, width: 96, alignItems: 'center' },
  marcadorBurbuja: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 1.5, backgroundColor: '#0f172a' },
  marcadorTxt: { fontSize: 12.5, fontWeight: '900' },
  marcadorPunta: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  avance: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 4 },
  avanceLinea: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed' },
  avanceColumna: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 3, maxWidth: 34 },
  avanceBarra: { width: '100%', borderRadius: 6 },
  avanceValor: { fontSize: 12, fontWeight: '900' },
  avancePie: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  reloj: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, borderWidth: 1.5, backgroundColor: '#0f172a' },
  relojTxt: { fontSize: 15, fontWeight: '900', fontVariant: ['tabular-nums'] },
  regla: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reglaIcono: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(139,92,246,0.16)' },
  reglaTxt: { flex: 1, color: colors.textSecondary, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  leyenda: { flexDirection: 'row', justifyContent: 'center', gap: 14, flexWrap: 'wrap' },
  leyendaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  leyendaPunto: { width: 9, height: 9, borderRadius: 5 },
  leyendaTxt: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '800' },
});
