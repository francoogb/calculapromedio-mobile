import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { COLOR_EJE, COLOR_EJE_DEFECTO, ICONO_EJE } from '@/lib/banco';
import { ejeCorto } from '@/lib/signos-tema';
import { getNivelRuta, setNivelRuta } from '@/lib/storage';
import { cargarVideos, miniatura, type VideoLeccion } from '@/lib/teoria';

const c = Colors.dark;

/** Orden de los ejes, igual que en la ruta. */
const EJES = ['Números', 'Álgebra', 'Geometría', 'Probabilidad y Estadística'];

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Igual que la web: M1 o M2 muestra los de ese nivel, más los bonus. */
const visibleEn = (v: VideoLeccion, nivel: 'M1' | 'M2') => (v.nivel !== 'M1' && v.nivel !== 'M2') || v.nivel === nivel;

export default function VideosScreen() {
  const { usuario, cargando } = useSesion();
  if (!cargando && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;
  return <Videos />;
}

function Videos() {
  const insets = useSafeAreaInsets();
  const [videos, setVideos] = useState<VideoLeccion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, buscar] = useState('');
  const [nivel, setNivel] = useState<'M1' | 'M2'>('M1');
  // Ejes abiertos; null = solo el primero con videos
  const [abiertos, setAbiertos] = useState<string[] | null>(null);

  useEffect(() => {
    getNivelRuta().then((g) => g && setNivel(g));
  }, []);
  const elegirNivel = (n: 'M1' | 'M2') => {
    setNivel(n);
    setNivelRuta(n);
  };

  // Se recarga al volver, para reflejar una lección recién completada
  const cargar = useCallback((sigue: () => boolean = () => true) => {
    cargarVideos()
      .then((r) => {
        if (!sigue()) return;
        setVideos(r);
        setError(null);
      })
      .catch((e) => sigue() && setError(e instanceof ApiError ? e.message : 'No pudimos cargar los videos.'));
  }, []);
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      cargar(() => activo);
      return () => {
        activo = false;
      };
    }, [cargar])
  );

  const delNivel = (videos ?? []).filter((v) => visibleEn(v, nivel));
  const hechos = delNivel.filter((v) => v.completada).length;
  const pct = delNivel.length ? Math.round((hechos * 100) / delNivel.length) : 0;
  const consulta = normalizar(busqueda);
  const coinciden = delNivel.filter((v) => normalizar(`${v.titulo} ${v.descripcion ?? ''}`).includes(consulta));
  const grupos = EJES.map((eje) => ({ eje, lista: coinciden.filter((v) => v.eje === eje) })).filter((g) => g.lista.length);

  // Al buscar se abren todos los ejes con resultados
  const estaAbierto = (eje: string) => !!consulta || (abiertos ?? [grupos[0]?.eje]).includes(eje);
  const alternar = (eje: string) =>
    setAbiertos((a) => {
      const actual = a ?? [grupos[0]?.eje ?? ''];
      return actual.includes(eje) ? actual.filter((e) => e !== eje) : [...actual, eje];
    });

  return (
    <View style={styles.pantalla}>
      <View style={[styles.cabecera, ContenidoCentrado, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.volver, pressed && { opacity: 0.6 }]}>
          <Ionicons name="arrow-back" size={22} color="#ffffff" />
        </Pressable>
        <LinearGradient colors={['#f87171', '#b91c1c']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
          <Ionicons name="play" size={26} color="#ffffff" />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={styles.cabeceraTitulo}>Videos explicativos</Text>
          <Text style={styles.cabeceraSub} numberOfLines={1}>Una lección a la vez</Text>
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[ContenidoCentrado, styles.contenido, { paddingBottom: insets.bottom + Spacing.five }]}>
        {/* Progreso */}
        <View style={styles.progreso}>
          <View style={styles.progresoIcono}>
            <Ionicons name="play" size={20} color="#a5b4fc" />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.progresoTitulo}>
              {hechos} {hechos === 1 ? 'lección completada' : 'lecciones completadas'}
            </Text>
            <View style={styles.progresoFila}>
              <View style={styles.progresoBarra}>
                <View style={[styles.progresoRelleno, { width: `${pct}%` }]} />
              </View>
              <Text style={styles.progresoPct}>{pct}%</Text>
            </View>
            <Text style={styles.progresoSub}>
              {hechos} de {delNivel.length} videos con su lección terminada
            </Text>
          </View>
        </View>

        {/* Buscador */}
        <View style={styles.buscador}>
          <Ionicons name="search" size={20} color={c.textSecondary} />
          <TextInput
            accessibilityLabel="Buscar videos"
            placeholder="Busca un tema, ej. porcentajes…"
            placeholderTextColor={c.textMuted}
            value={busqueda}
            onChangeText={buscar}
            style={styles.buscadorTexto}
          />
          {!!busqueda && (
            <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={() => buscar('')} style={styles.limpiar}>
              <Ionicons name="close-circle" size={20} color={c.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Asignatura */}
        <View style={styles.niveles}>
          <Text style={styles.nivelesEtiqueta}>Asignatura:</Text>
          {(['M1', 'M2'] as const).map((n) => {
            const activo = nivel === n;
            return (
              <Pressable
                key={n}
                accessibilityRole="button"
                accessibilityState={{ selected: activo }}
                onPress={() => elegirNivel(n)}
                style={[styles.chip, activo && styles.chipActivo]}>
                <Text style={[styles.chipTexto, activo && { color: '#ffffff' }]}>{n}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Ejes */}
        {grupos.map(({ eje, lista }) => {
          const color = COLOR_EJE[eje] ?? COLOR_EJE_DEFECTO;
          const abierto = estaAbierto(eje);
          return (
            <View key={eje} style={[styles.eje, { borderColor: color + '40' }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: abierto }}
                accessibilityLabel={`${ejeCorto(eje)}, ${lista.length} ${lista.length === 1 ? 'video' : 'videos'}`}
                onPress={() => alternar(eje)}
                style={({ pressed }) => [styles.ejeCabecera, pressed && { opacity: 0.85 }]}>
                <View style={[styles.ejeIcono, { backgroundColor: color + '26' }]}>
                  <Ionicons name={ICONO_EJE[eje] ?? 'play-outline'} size={24} color={color} />
                </View>
                <Text style={styles.ejeNombre} numberOfLines={1}>{ejeCorto(eje)}</Text>
                <View style={styles.ejeCuenta}>
                  <Text style={styles.ejeCuentaTexto}>
                    {lista.length} {lista.length === 1 ? 'video' : 'videos'}
                  </Text>
                </View>
                <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={20} color={c.textSecondary} />
              </Pressable>

              {abierto && (
                <Animated.View entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)} style={styles.tarjetas}>
                  {lista.map((v) => (
                    <TarjetaVideo key={v.id} video={v} color={color} />
                  ))}
                </Animated.View>
              )}
            </View>
          );
        })}

        {error ? (
          <Pressable accessibilityRole="button" style={styles.chip} onPress={() => { setError(null); cargar(); }}>
            <Text style={styles.chipTexto}>{error} Reintentar</Text>
          </Pressable>
        ) : (
          !videos && <ActivityIndicator accessibilityLabel="Cargando videos" color="#a78bfa" />
        )}
        {videos && !grupos.length && (
          <Text style={styles.vacio}>{consulta ? 'No encontramos videos con esa búsqueda.' : 'Todavía no hay videos de este nivel.'}</Text>
        )}
      </ScrollView>
    </View>
  );
}

/** Tarjeta de un video: miniatura 16:9 con su estado y duración, título, descripción y nivel. */
function TarjetaVideo({ video: v, color }: { video: VideoLeccion; color: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver video: ${v.titulo}${v.completada ? ', lección completada' : ''}`}
      onPress={() => router.push({ pathname: '/videos/[id]', params: { id: String(v.id) } })}
      style={({ pressed }) => [styles.tarjeta, pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] }]}>
      <View style={styles.miniaturaCaja}>
        <Image source={{ uri: miniatura(v.youtube_id) }} style={styles.miniatura} contentFit="cover" transition={150} />
        {v.completada && (
          <View style={styles.hecha}>
            <Ionicons name="checkmark" size={12} color="#ffffff" />
            <Text style={styles.hechaTexto}>Completada</Text>
          </View>
        )}
        {!!v.duracion && (
          <View style={styles.duracion}>
            <Text style={styles.duracionTexto}>{v.duracion} min</Text>
          </View>
        )}
      </View>
      <View style={styles.tarjetaCuerpo}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={styles.tarjetaTitulo} numberOfLines={2}>{v.titulo}</Text>
          {!!v.descripcion && <Text style={styles.tarjetaDesc} numberOfLines={2}>{v.descripcion}</Text>}
          {!!v.nivel && (
            <View style={[styles.pastilla, { backgroundColor: color + '26' }]}>
              <Text style={[styles.pastillaTexto, { color }]}>{v.nivel === 'bonus' ? 'Bonus' : v.nivel}</Text>
            </View>
          )}
        </View>
        <View style={[styles.play, { backgroundColor: color + '26' }]}>
          <Ionicons name="play" size={18} color={color} style={{ marginLeft: 2 }} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: c.background },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingBottom: Spacing.two, width: '100%' },
  volver: { width: 46, height: 46, borderRadius: 23, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cabeceraTitulo: { color: '#ffffff', fontSize: 24, fontWeight: '800' },
  cabeceraSub: { color: c.textSecondary, fontSize: 14 },
  contenido: { paddingHorizontal: 16, paddingTop: 8, gap: 16 },
  progreso: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 20,
    backgroundColor: c.surface, borderWidth: 1, borderColor: c.border,
  },
  progresoIcono: {
    width: 50, height: 50, borderRadius: 25, borderWidth: 3, borderColor: 'rgba(129,140,248,0.35)',
    alignItems: 'center', justifyContent: 'center',
  },
  progresoTitulo: { color: '#ffffff', fontSize: 15.5, fontWeight: '800' },
  progresoFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progresoBarra: { flex: 1, height: 8, borderRadius: 4, backgroundColor: 'rgba(129,140,248,0.18)', overflow: 'hidden' },
  progresoRelleno: { height: '100%', borderRadius: 4, backgroundColor: '#818cf8' },
  progresoPct: { color: c.textSecondary, fontSize: 13, fontWeight: '700' },
  progresoSub: { color: c.textMuted, fontSize: 12.5 },
  buscador: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingLeft: 18, paddingRight: 6,
    borderRadius: 26, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border,
  },
  buscadorTexto: { flex: 1, color: c.text, fontSize: 16, paddingVertical: 12 },
  limpiar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  niveles: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nivelesEtiqueta: { color: c.textSecondary, fontSize: 14, fontWeight: '600', marginRight: 2 },
  chip: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 44, paddingHorizontal: 22,
    borderRadius: 22, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border,
  },
  chipActivo: { backgroundColor: '#6366f1', borderColor: '#818cf8' },
  chipTexto: { color: c.textSecondary, fontSize: 15, fontWeight: '700' },
  eje: { borderRadius: 22, borderWidth: 1, backgroundColor: c.surface, overflow: 'hidden' },
  ejeCabecera: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, minHeight: 72 },
  ejeIcono: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ejeNombre: { flex: 1, color: '#ffffff', fontSize: 17, fontWeight: '800' },
  ejeCuenta: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.07)' },
  ejeCuentaTexto: { color: c.textSecondary, fontSize: 12.5, fontWeight: '600' },
  tarjetas: { gap: 14, paddingHorizontal: 12, paddingBottom: 14 },
  tarjeta: { borderRadius: 18, padding: 8, backgroundColor: c.background, borderWidth: 1, borderColor: c.border },
  miniaturaCaja: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, overflow: 'hidden', backgroundColor: '#0b1020' },
  miniatura: { width: '100%', height: '100%' },
  hecha: {
    position: 'absolute', top: 8, left: 8, flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, backgroundColor: '#10b981',
  },
  hechaTexto: { color: '#ffffff', fontSize: 11, fontWeight: '800' },
  duracion: { position: 'absolute', bottom: 8, right: 8, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: 'rgba(15,23,42,0.85)' },
  duracionTexto: { color: '#ffffff', fontSize: 11.5, fontWeight: '700' },
  tarjetaCuerpo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingTop: 12, paddingBottom: 6 },
  tarjetaTitulo: { color: '#ffffff', fontSize: 16, fontWeight: '800', lineHeight: 21 },
  tarjetaDesc: { color: c.textSecondary, fontSize: 13, lineHeight: 18 },
  pastilla: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  pastillaTexto: { fontSize: 12, fontWeight: '800' },
  play: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  vacio: { color: c.textSecondary, fontSize: 15, textAlign: 'center' },
});
