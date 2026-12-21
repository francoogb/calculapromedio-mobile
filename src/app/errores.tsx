import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as DegradadoSvg, Path, Stop } from 'react-native-svg';

import { AnilloProgreso } from '@/components/banco/anillo-progreso';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { PaisajeZona } from '@/components/ruta/paisaje-zona';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { cargarErrores, EJE_TODOS, pedirDiagnosticoIa, type DiagnosticoEje, type ErroresBanco } from '@/lib/banco';
import { estiloEje } from '@/lib/estilo-eje';

const colors = Colors.dark;
const ACENTO = '#c4b5fd';
const VERDE = '#4ade80';
const IMAGEN_TUTOR = require('../../assets/images/tutor-ia.png');
const ETIQUETA_DIFICULTAD: Record<string, string> = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' };
const COLOR_DIFICULTAD: Record<string, string> = { facil: '#22c55e', medio: '#fbbf24', dificil: '#f87171' };

export default function ErroresScreen() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;
  return <Errores />;
}

const repasar = (eje: string) => router.push({ pathname: '/banco/practica', params: { eje, modo: 'errores' } });

/** Análisis del Tutor con IA para un eje: se pide a mano porque gasta una consulta. */
type AnalisisIa = { cargando: boolean; texto: string | null; error: string | null };

/** Tarjeta de un eje: cifras, y al abrirla el diagnóstico del Tutor con lo que conviene hacer. */
function TarjetaEje({
  d,
  abierta,
  onAlternar,
  analisis,
  onAnalizar,
}: {
  d: DiagnosticoEje;
  abierta: boolean;
  onAlternar: () => void;
  analisis: AnalisisIa | undefined;
  onAnalizar: () => void;
}) {
  const { glifo, tono } = estiloEje(d.eje);
  const colorAcierto = d.acierto >= 70 ? VERDE : d.acierto >= 50 ? '#fbbf24' : '#f87171';

  return (
    <View style={[styles.eje, { borderColor: tono.base + '66' }]}>
      <LinearGradient
        colors={[tono.base + '33', tono.base + '0a']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Pressable
        onPress={onAlternar}
        accessibilityRole="button"
        accessibilityState={{ expanded: abierta }}
        accessibilityLabel={`${d.eje}, ${d.acierto} % de acierto, ${d.pendientes} por repasar`}
        style={styles.ejeCabecera}>
        <LinearGradient colors={[tono.claro, tono.base]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ejeIcono}>
          <Text style={styles.ejeGlifo} adjustsFontSizeToFit numberOfLines={1}>
            {glifo ?? '?'}
          </Text>
        </LinearGradient>
        <View style={{ flex: 1, gap: 6 }}>
          <View style={styles.ejeFila}>
            <Text style={styles.ejeNombre} numberOfLines={1}>
              {d.eje}
            </Text>
            <Text style={[styles.ejeAcierto, { color: colorAcierto }]}>{d.acierto}%</Text>
          </View>
          <View style={styles.barraFondo}>
            <LinearGradient
              colors={[tono.claro, tono.base]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.barraRelleno, { width: `${Math.max(4, d.acierto)}%` }]}
            />
          </View>
          <View style={styles.ejeFila}>
            <View style={[styles.pastilla, { backgroundColor: d.pendientes ? tono.base + '40' : 'rgba(74,222,128,0.16)' }]}>
              <Text style={[styles.pastillaTexto, { color: d.pendientes ? tono.claro : VERDE }]}>
                {d.pendientes ? `${d.pendientes} por repasar` : 'Al día'}
              </Text>
            </View>
            <Text style={styles.ejeMeta}>
              {d.falladas} de {d.respondidas} falladas
            </Text>
          </View>
        </View>
        <Ionicons name={abierta ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textSecondary} />
      </Pressable>

      {abierta && (
        <View style={styles.ejeCuerpo}>
          {/* Lo que dice el Tutor, armado con tus datos */}
          <View style={styles.burbuja}>
            <View style={styles.burbujaCabecera}>
              <View style={styles.tutorFoto}>
                <Image source={IMAGEN_TUTOR} style={styles.tutorImagen} resizeMode="contain" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.burbujaTitulo}>El Tutor revisó tus respuestas</Text>
                <Text style={styles.burbujaSub}>Diagnóstico de {d.eje}</Text>
              </View>
            </View>
            <Text style={styles.burbujaTexto}>{d.texto}</Text>
          </View>

          {/* Dónde se concentran los errores */}
          {d.subtemas.length > 0 && (
            <View style={{ gap: 8 }}>
              <Text style={styles.subtitulo}>Dónde más fallas</Text>
              {d.subtemas.map((s) => {
                const pct = s.respondidas > 0 ? (s.falladas / s.respondidas) * 100 : 0;
                return (
                  <View key={s.subtema} style={styles.subtema}>
                    <View style={styles.ejeFila}>
                      <Text style={styles.subtemaNombre} numberOfLines={1}>
                        {s.subtema}
                      </Text>
                      <Text style={styles.subtemaCifra}>
                        {s.falladas} de {s.respondidas}
                      </Text>
                    </View>
                    <View style={[styles.barraFondo, { height: 5 }]}>
                      <View style={[styles.barraRelleno, { height: 5, width: `${Math.max(6, pct)}%`, backgroundColor: '#f87171' }]} />
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Qué hacer ahora */}
          <View style={{ gap: 8 }}>
            {d.pendientes > 0 && (
              <Pressable onPress={() => repasar(d.eje)} style={styles.boton}>
                <LinearGradient colors={[tono.claro, tono.base]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.botonFondo}>
                  <Ionicons name="refresh" size={18} color="#ffffff" />
                  <Text style={styles.botonTexto}>
                    Repasar mis {d.pendientes} {d.pendientes === 1 ? 'error' : 'errores'}
                  </Text>
                </LinearGradient>
              </Pressable>
            )}
            {d.leccion && (
              <Pressable
                onPress={() => router.push({ pathname: '/ruta/leer', params: { id: String(d.leccion!.id) } })}
                style={styles.accion}>
                <Ionicons name="book-outline" size={18} color={ACENTO} />
                <Text style={styles.accionTexto} numberOfLines={1}>
                  Repasar la lección «{d.leccion.titulo}»
                </Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </Pressable>
            )}
            {d.falladas > 0 && !analisis?.texto && (
              <Pressable onPress={onAnalizar} disabled={analisis?.cargando} style={[styles.accion, styles.accionIa]}>
                {analisis?.cargando ? (
                  <ActivityIndicator color="#f0abfc" size="small" />
                ) : (
                  <Ionicons name="sparkles" size={18} color="#f0abfc" />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.accionTexto}>
                    {analisis?.cargando ? 'El Tutor está leyendo tus errores…' : 'Que el Tutor analice mis errores'}
                  </Text>
                  <Text style={styles.accionNota}>Un análisis más personal con IA · usa 1 consulta</Text>
                </View>
              </Pressable>
            )}
            {!!analisis?.error && <Text style={styles.errorTexto}>{analisis.error}</Text>}
          </View>

          {/* Respuesta de la IA */}
          {!!analisis?.texto && (
            <View style={styles.analisis}>
              <View style={styles.burbujaCabecera}>
                <Ionicons name="sparkles" size={18} color="#f0abfc" />
                <Text style={[styles.burbujaTitulo, { flex: 1 }]}>Análisis del Tutor</Text>
              </View>
              <Text style={styles.burbujaTexto}>{analisis.texto}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function Errores() {
  const insets = useSafeAreaInsets();
  const [datos, setDatos] = useState<ErroresBanco | null>(null);
  const [error, setError] = useState<string | null>(null);
  // null = ninguna abierta a propósito; undefined = aún no se elige (se abre la que más errores tiene)
  const [abierta, setAbierta] = useState<string | null | undefined>(undefined);
  const [analisis, setAnalisis] = useState<Record<string, AnalisisIa>>({});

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

  const analizar = async (eje: string) => {
    setAnalisis((a) => ({ ...a, [eje]: { cargando: true, texto: null, error: null } }));
    try {
      const r = await pedirDiagnosticoIa(eje);
      setAnalisis((a) => ({ ...a, [eje]: { cargando: false, texto: r.texto, error: null } }));
    } catch (e) {
      const mensaje = e instanceof ApiError ? e.message : 'No pudimos conectar con el Tutor.';
      setAnalisis((a) => ({ ...a, [eje]: { cargando: false, texto: null, error: mensaje } }));
    }
  };

  const m = datos?.metricas;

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
    const diagnosticos = [...(datos.diagnosticos ?? [])].sort(
      (a, b) => b.pendientes - a.pendientes || a.acierto - b.acierto
    );
    const ejeAbierto = abierta === undefined ? (diagnosticos.find((d) => d.pendientes > 0)?.eje ?? null) : abierta;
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
              <Text style={styles.heroSub}>Repasaste todo lo que habías fallado.</Text>
            </>
          ) : (
            <>
              <View style={styles.heroPastilla}>
                <Ionicons name="refresh-circle" size={13} color={ACENTO} />
                <Text style={styles.heroPastillaTexto}>Tu repaso pendiente</Text>
              </View>
              <View style={styles.heroFila}>
                <Text style={styles.heroNumero}>{datos.total}</Text>
                <View style={styles.heroTextos}>
                  <Text style={styles.heroEtiqueta}>{datos.total === 1 ? 'pregunta' : 'preguntas'}</Text>
                  <Text style={styles.heroSub}>por reforzar</Text>
                </View>
              </View>
              <Text style={styles.heroAyuda}>Al acertarlas en el repaso, salen de esta lista.</Text>
              <Pressable onPress={() => repasar(EJE_TODOS)} style={styles.boton}>
                <LinearGradient colors={['#7c3aed', '#4f46e5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.botonFondo}>
                  <Text style={styles.botonTexto}>Repasar todo ahora</Text>
                  <Ionicons name="arrow-forward" size={18} color="#ffffff" />
                </LinearGradient>
              </Pressable>
            </>
          )}
        </LinearGradient>

        {/* Tres cifras */}
        <View style={styles.datos}>
          <View style={styles.dato}>
            <Ionicons name="checkmark-circle" size={18} color={m.acierto >= 60 ? VERDE : '#fbbf24'} />
            <Text style={[styles.datoValor, { color: m.acierto >= 60 ? VERDE : '#fbbf24' }]}>{m.acierto}%</Text>
            <Text style={styles.datoEtiqueta}>Acierto</Text>
          </View>
          <View style={styles.dato}>
            <Ionicons name="create" size={18} color="#93c5fd" />
            <Text style={styles.datoValor}>{m.respondidas}</Text>
            <Text style={styles.datoEtiqueta}>Respondidas</Text>
          </View>
          <View style={styles.dato}>
            <Ionicons name="alert-circle" size={18} color="#f87171" />
            <Text style={styles.datoValor}>{m.respondidas - m.correctas}</Text>
            <Text style={styles.datoEtiqueta}>Falladas</Text>
          </View>
        </View>

        {/* Diagnóstico por eje */}
        <View style={{ gap: 2 }}>
          <Text style={styles.seccion}>Diagnóstico por eje</Text>
          <Text style={styles.seccionAyuda}>Toca un eje para ver qué te dice el Tutor y qué repasar.</Text>
        </View>
        <View style={{ gap: 12 }}>
          {diagnosticos.map((d) => (
            <TarjetaEje
              key={d.eje}
              d={d}
              abierta={ejeAbierto === d.eje}
              onAlternar={() => setAbierta(ejeAbierto === d.eje ? null : d.eje)}
              analisis={analisis[d.eje]}
              onAnalizar={() => analizar(d.eje)}
            />
          ))}
        </View>

        {/* Dificultad en anillos */}
        {dificultades.length > 0 && (
          <>
            <Text style={styles.seccion}>Acierto por dificultad</Text>
            <View style={styles.datos}>
              {dificultades.map((x) => (
                <View key={x!.dificultad} style={[styles.dato, { gap: 6 }]}>
                  <AnilloProgreso porcentaje={x!.acierto} tamano={58} grosor={5} color={COLOR_DIFICULTAD[x!.dificultad]} />
                  <Text style={[styles.datoEtiqueta, { color: COLOR_DIFICULTAD[x!.dificultad], fontWeight: '800' }]}>
                    {ETIQUETA_DIFICULTAD[x!.dificultad]}
                  </Text>
                  <Text style={styles.datoEtiqueta}>{x!.respondidas} resp.</Text>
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
    gap: 4,
    padding: 18,
    borderRadius: 18,
    backgroundColor: 'rgba(139,128,230,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(139,128,230,0.40)',
  },
  heroLimpio: { backgroundColor: 'rgba(34,197,94,0.07)', borderColor: 'rgba(34,197,94,0.30)', gap: 8, alignItems: 'center' },
  heroPastilla: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(196,181,253,0.16)',
  },
  heroPastillaTexto: { color: ACENTO, fontSize: 12, fontWeight: '700' },
  heroFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 14 },
  heroTextos: { justifyContent: 'center' },
  heroSub: { color: colors.textSecondary, fontSize: 14 },
  heroAyuda: { color: colors.textMuted, fontSize: 12.5 },
  heroNumero: { color: ACENTO, fontSize: 56, fontWeight: '800', lineHeight: 62, includeFontPadding: false },
  heroEtiqueta: { color: colors.text, fontSize: 20, fontWeight: '800', lineHeight: 24 },
  boton: { borderRadius: 14, overflow: 'hidden', alignSelf: 'stretch', marginTop: 10 },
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
    gap: 2,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  datoValor: { color: colors.text, fontSize: 22, fontWeight: '800' },
  datoEtiqueta: { color: colors.textMuted, fontSize: 12 },
  seccion: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 2 },
  seccionAyuda: { color: colors.textMuted, fontSize: 12.5 },
  eje: { borderRadius: 18, borderWidth: 1, overflow: 'hidden', backgroundColor: colors.surface },
  ejeCabecera: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  ejeIcono: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  ejeGlifo: { color: '#ffffff', fontSize: 20, fontWeight: '800', paddingHorizontal: 4 },
  ejeFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  ejeNombre: { color: '#ffffff', fontSize: 16, fontWeight: '800', flexShrink: 1 },
  ejeAcierto: { fontSize: 16, fontWeight: '800' },
  ejeMeta: { color: colors.textMuted, fontSize: 12 },
  pastilla: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  pastillaTexto: { fontSize: 12, fontWeight: '800' },
  barraFondo: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.10)', overflow: 'hidden' },
  barraRelleno: { height: 6, borderRadius: 3 },
  ejeCuerpo: { gap: 14, paddingHorizontal: 14, paddingBottom: 14 },
  burbuja: {
    gap: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(15,23,42,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(196,181,253,0.30)',
  },
  burbujaCabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tutorFoto: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124,58,237,0.35)',
    overflow: 'hidden',
  },
  tutorImagen: { width: 40, height: 40 },
  burbujaTitulo: { color: '#ffffff', fontSize: 14.5, fontWeight: '800' },
  burbujaSub: { color: colors.textMuted, fontSize: 12 },
  burbujaTexto: { color: '#e2e8f0', fontSize: 14, lineHeight: 21 },
  subtitulo: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  subtema: { gap: 6 },
  subtemaNombre: { color: colors.text, fontSize: 14, fontWeight: '700', flexShrink: 1 },
  subtemaCifra: { color: '#fca5a5', fontSize: 12.5, fontWeight: '800' },
  accion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  accionIa: { borderColor: 'rgba(240,171,252,0.40)', backgroundColor: 'rgba(192,38,211,0.10)' },
  accionTexto: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '700' },
  accionNota: { color: colors.textMuted, fontSize: 12, marginTop: 1 },
  errorTexto: { color: '#fca5a5', fontSize: 13, lineHeight: 18 },
  analisis: {
    gap: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(192,38,211,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(240,171,252,0.35)',
  },
});
