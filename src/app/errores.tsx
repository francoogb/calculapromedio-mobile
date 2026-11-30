import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Svg, { Defs, LinearGradient as DegradadoSvg, Path, Stop } from 'react-native-svg';
import { PaisajeZona } from '@/components/ruta/paisaje-zona';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { cargarErrores, COLOR_EJE, COLOR_EJE_DEFECTO, EJE_TODOS, ICONO_EJE, type ErroresBanco } from '@/lib/banco';

const colors = Colors.dark;
const ACENTO = '#c4b5fd';
const VERDE = '#4ade80';
const ETIQUETA_DIFICULTAD: Record<string, string> = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' };
const COLOR_DIFICULTAD: Record<string, string> = { facil: '#22c55e', medio: '#fbbf24', dificil: '#f87171' };

export default function ErroresScreen() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;
  return <Errores />;
}

/** Barra de porcentaje (0-100). */
function Barra({ valor, color }: { valor: number; color: string }) {
  return (
    <View style={styles.barraFondo}>
      <View style={[styles.barraRelleno, { width: `${Math.max(0, Math.min(100, valor))}%`, backgroundColor: color }]} />
    </View>
  );
}

function Errores() {
  const insets = useSafeAreaInsets();
  const [datos, setDatos] = useState<ErroresBanco | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Se recarga al volver de repasar para reflejar lo que ya acertaste
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      cargarErrores()
        .then((r) => {
          if (!activo) return;
          setDatos(r);
          setError(null);
        })
        .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar tus errores.'));
      return () => {
        activo = false;
      };
    }, [])
  );

  const repasar = (eje: string) =>
    router.push({ pathname: '/banco/practica', params: { eje, modo: 'errores' } });

  const m = datos?.metricas;
  const pendientesDe = (eje: string) => datos?.por_eje.find((e) => e.eje === eje)?.total ?? 0;

  let cuerpo;
  if (error && !datos) {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>{error}</Text>
      </View>
    );
  } else if (!datos || !m) {
    cuerpo = (
      <View style={styles.centro}>
        <ActivityIndicator color="#a78bfa" />
      </View>
    );
  } else if (m.respondidas === 0) {
    cuerpo = (
      <View style={styles.centro}>
        <Ionicons name="school-outline" size={48} color="#a78bfa" />
        <Text style={styles.mensaje}>Aún no has respondido ejercicios.</Text>
        <Pressable onPress={() => router.replace('/banco')} style={styles.botonSecundario}>
          <Text style={styles.botonSecundarioTexto}>Ir al banco</Text>
        </Pressable>
      </View>
    );
  } else {
    const limpio = datos.total === 0;
    const dificultades = ['facil', 'medio', 'dificil']
      .map((d) => m.por_dificultad.find((x) => x.dificultad === d))
      .filter((x) => !!x);
    cuerpo = (
      <ScrollView
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        {/* Lo principal: cuántas y a repasar */}
        <LinearGradient colors={['#242347', '#182438']} style={[styles.hero, limpio && styles.heroLimpio]}>
          <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" viewBox="0 0 360 160" preserveAspectRatio="xMaxYMax meet">
              <Defs>
                <DegradadoSvg id="sierraLejana" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0" stopColor="#817da7" stopOpacity={0.52} />
                  <Stop offset="1" stopColor="#25334c" stopOpacity={0.12} />
                </DegradadoSvg>
              </Defs>
              <Path d="M128 149 L169 115 L182 108 L204 78 L213 83 L233 54 L243 65 L251 63 L271 91 L304 75 L328 53 L344 61 L365 40 V160 H128 Z"
                fill="url(#sierraLejana)" />
              <PaisajeZona ancho={360} y={15} zona={2} espejo />
              <Path d="M290 33 L285 54 L281 61 L278 74 L274 77 L277 64 Z M301 67 L305 81 L313 95 L310 82 Z"
                fill="#e0e7ff" opacity={0.58} />
              <Path d="M360 103 Q343 108 327 120 T285 138 Q267 141 247 160 H360 Z" fill="#17273d" opacity={0.86} />
            </Svg>
          </View>
          {limpio ? (
            <>
              <Ionicons name="checkmark-done-circle" size={44} color={VERDE} />
              <Text style={styles.heroEtiqueta}>Sin errores pendientes</Text>
            </>
          ) : (
            <>
              <View style={styles.heroFila}>
                <Text style={styles.heroNumero}>{datos.total}</Text>
                <View style={styles.heroTextos}>
                  <Text style={styles.heroEtiqueta}>{datos.total === 1 ? 'pregunta' : 'preguntas'}</Text>
                  <Text style={styles.heroSub}>por reforzar</Text>
                </View>
              </View>
              <Pressable onPress={() => repasar(EJE_TODOS)} style={styles.boton}>
                <LinearGradient
                  colors={['#7c3aed', '#4f46e5']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.botonFondo}>
                  <Text style={styles.botonTexto}>Repasar ahora</Text>
                  <Ionicons name="arrow-forward" size={18} color="#ffffff" />
                </LinearGradient>
              </Pressable>
            </>
          )}
        </LinearGradient>

        {/* Dos cifras */}
        <View style={styles.datos}>
          <View style={styles.dato}>
            <Text style={[styles.datoValor, { color: m.acierto >= 60 ? VERDE : '#fbbf24' }]}>{m.acierto}%</Text>
            <Text style={styles.datoEtiqueta}>Acierto</Text>
          </View>
          <View style={styles.dato}>
            <Text style={styles.datoValor}>{m.respondidas}</Text>
            <Text style={styles.datoEtiqueta}>Respondidas</Text>
          </View>
        </View>

        {/* Por eje: solo nombre, barra, % y errores */}
        <Text style={styles.seccion}>Repaso por eje</Text>
        <View style={styles.tarjeta}>
          {[...m.por_eje]
            .sort((a, b) => pendientesDe(b.eje) - pendientesDe(a.eje) || a.acierto - b.acierto)
            .map((e, i) => {
              const color = COLOR_EJE[e.eje] ?? COLOR_EJE_DEFECTO;
              const pendientes = pendientesDe(e.eje);
              return (
                <Pressable
                  key={e.eje}
                  accessibilityRole="button" accessibilityState={{ disabled: pendientes === 0 }} disabled={pendientes === 0}
                  onPress={() => repasar(e.eje)}
                  style={[styles.filaEje, i > 0 && styles.filaBorde]}>
                  <Ionicons name={ICONO_EJE[e.eje] ?? 'book-outline'} size={20} color={color} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <View style={styles.filaTitulo}>
                      <Text style={styles.nombre} numberOfLines={1}>
                        {e.eje}
                      </Text>
                      <Text style={[styles.porcentaje, { color }]}>{e.acierto}% acierto</Text>
                    </View>
                    <Text style={styles.datoEtiqueta}>{pendientes ? `${pendientes} por repasar` : 'Al día'}</Text>
                    <Barra valor={e.acierto} color={color} />
                  </View>
                  {pendientes > 0 ? (
                    <View style={styles.insignia}>
                      <Ionicons name="chevron-forward" size={16} color={ACENTO} />
                    </View>
                  ) : (
                    <View style={styles.insigniaHueco} />
                  )}
                </Pressable>
              );
            })}
        </View>

        {/* Dificultad en una sola fila */}
        {dificultades.length > 0 && (
          <><Text style={styles.seccion}>Acierto por dificultad</Text><View style={styles.datos}>
            {dificultades.map((x) => (
              <View key={x!.dificultad} style={styles.dato}>
                <Text style={[styles.datoValor, { color: COLOR_DIFICULTAD[x!.dificultad], fontSize: 20 }]}>
                  {x!.acierto}%
                </Text>
                <Text style={styles.datoEtiqueta}>{ETIQUETA_DIFICULTAD[x!.dificultad]}</Text>
              </View>
            ))}
          </View></>
        )}

        {/* Temas más flojos: solo nombre y cuántas */}
        {m.subtemas_debiles.length > 0 && (
          <>
            <Text style={styles.seccion}>Temas para reforzar</Text>
            <View style={styles.tarjeta}>
              {m.subtemas_debiles.slice(0, 3).map((s, i) => (
                <View key={`${s.eje}-${s.subtema}`} style={[styles.filaEje, i > 0 && styles.filaBorde]}>
                  <Text style={[styles.nombre, { flex: 1 }]} numberOfLines={1}>
                    {s.subtema}
                  </Text>
                  <View style={styles.insignia}>
                    <Text style={styles.insigniaTexto}>{s.falladas} {s.falladas === 1 ? 'error' : 'errores'}</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.cabecera, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.cabeceraBtn, { opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name="chevron-back" size={24} color="#ffffff" />
        </Pressable>
        <View style={styles.cabeceraTitulo}>
          <View style={styles.cabeceraIcono}>
            <Ionicons name="refresh-circle" size={20} color={ACENTO} />
          </View>
          <Text style={styles.cabeceraTexto}>Mis errores</Text>
        </View>
        <View style={styles.cabeceraBtn} />
      </View>
      {cuerpo}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three, paddingTop: Spacing.three, gap: Spacing.three },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
  mensaje: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    gap: 8,
  },
  cabeceraBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  cabeceraTitulo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  cabeceraIcono: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139,128,230,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(139,128,230,0.35)',
  },
  cabeceraTexto: { color: colors.text, fontSize: 17, fontWeight: '800' },
  hero: {
    overflow: 'hidden',
    alignItems: 'stretch',
    gap: 2,
    padding: 18,
    borderRadius: 18,
    backgroundColor: 'rgba(139,128,230,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(139,128,230,0.40)',
  },
  heroLimpio: { backgroundColor: 'rgba(34,197,94,0.07)', borderColor: 'rgba(34,197,94,0.30)', gap: 8, alignItems: 'center' },
  heroFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 14 },
  heroTextos: { justifyContent: 'center' },
  heroSub: { color: colors.textSecondary, fontSize: 14 },
  heroNumero: { color: ACENTO, fontSize: 56, fontWeight: '800', lineHeight: 62, includeFontPadding: false },
  heroEtiqueta: { color: colors.text, fontSize: 20, fontWeight: '800', lineHeight: 24 },
  boton: { borderRadius: 14, overflow: 'hidden', alignSelf: 'stretch', marginTop: 14 },
  botonFondo: { height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  botonTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  botonSecundario: {
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  botonSecundarioTexto: { color: colors.text, fontSize: 15, fontWeight: '700' },
  datos: { flexDirection: 'row', gap: 10 },
  dato: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  datoValor: { color: colors.text, fontSize: 24, fontWeight: '800' },
  datoEtiqueta: { color: colors.textMuted, fontSize: 12, marginTop: 1 },
  seccion: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 2 },
  tarjeta: {
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filaEje: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  filaBorde: { borderTopWidth: 1, borderTopColor: colors.border },
  filaTitulo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nombre: { color: colors.text, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  porcentaje: { fontSize: 15, fontWeight: '800' },
  barraFondo: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.10)', overflow: 'hidden' },
  barraRelleno: { height: 6, borderRadius: 3 },
  insignia: {
    minWidth: 28,
    height: 28,
    paddingHorizontal: 8,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139,128,230,0.20)',
  },
  insigniaHueco: { width: 28 },
  insigniaTexto: { color: '#ddd6fe', fontSize: 13, fontWeight: '800' },
});
