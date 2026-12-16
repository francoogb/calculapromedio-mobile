import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { ReproductorYoutube } from '@/components/videos/reproductor-youtube';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { COLOR_EJE, COLOR_EJE_DEFECTO } from '@/lib/banco';
import { ejeCorto } from '@/lib/signos-tema';
import { cargarVideos, miniatura, type VideoLeccion } from '@/lib/teoria';

const c = Colors.dark;

export default function VideoScreen() {
  const { usuario, cargando } = useSesion();
  if (!cargando && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;
  return <Video />;
}

function Video() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [videos, setVideos] = useState<VideoLeccion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    cargarVideos()
      .then((r) => activo && setVideos(r))
      .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar el video.'));
    return () => {
      activo = false;
    };
  }, []);

  const video = videos?.find((v) => String(v.id) === id);
  const color = video ? (COLOR_EJE[video.eje] ?? COLOR_EJE_DEFECTO) : COLOR_EJE_DEFECTO;
  // Más videos: mismo eje y mismo nivel, como la lista lateral de la web
  const otros = video ? (videos ?? []).filter((v) => v.eje === video.eje && v.nivel === video.nivel && v.id !== video.id) : [];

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
        <Text style={styles.cabeceraTitulo} numberOfLines={1}>
          {video ? ejeCorto(video.eje) : 'Video'}
        </Text>
      </View>

      {!video ? (
        <View style={styles.centro}>
          {error || (videos && !video) ? (
            <Text style={styles.mensaje}>{error ?? 'Este video ya no está disponible.'}</Text>
          ) : (
            <ActivityIndicator accessibilityLabel="Cargando video" color="#a78bfa" />
          )}
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[ContenidoCentrado, styles.contenido, { paddingBottom: insets.bottom + Spacing.five }]}>
          <ReproductorYoutube key={video.youtube_id} youtubeId={video.youtube_id} />

          <View style={{ gap: 8 }}>
            <Text accessibilityRole="header" style={styles.titulo}>{video.titulo}</Text>
            <View style={styles.meta}>
              {!!video.nivel && (
                <View style={[styles.pastilla, { backgroundColor: color + '26' }]}>
                  <Text style={[styles.pastillaTexto, { color }]}>{video.nivel === 'bonus' ? 'Bonus' : video.nivel}</Text>
                </View>
              )}
              {!!video.duracion && (
                <View style={styles.tiempo}>
                  <Ionicons name="time-outline" size={15} color={c.textSecondary} />
                  <Text style={styles.tiempoTexto}>{video.duracion} min de estudio</Text>
                </View>
              )}
              {video.completada && (
                <View style={styles.tiempo}>
                  <Ionicons name="checkmark-circle" size={15} color="#34d399" />
                  <Text style={[styles.tiempoTexto, { color: '#6ee7b7' }]}>Lección completada</Text>
                </View>
              )}
            </View>
            {!!video.descripcion && <Text style={styles.desc}>{video.descripcion}</Text>}
          </View>

          {video.completada && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/ruta/leccion', params: { id: String(video.id) } })}
              style={({ pressed }) => [styles.boton, { borderColor: color + '80', backgroundColor: color + '1f' }, pressed && { opacity: 0.85 }]}>
              <Ionicons name="school-outline" size={20} color={color} />
              <Text style={[styles.botonTexto, { color }]}>Repasar la lección</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={() => Linking.openURL(`https://youtu.be/${video.youtube_id}`)}
            style={({ pressed }) => [styles.boton, pressed && { opacity: 0.85 }]}>
            <Ionicons name="logo-youtube" size={20} color="#f87171" />
            <Text style={styles.botonTexto}>Abrir en YouTube</Text>
          </Pressable>

          {otros.length > 0 && (
            <View style={{ gap: 10 }}>
              <Text style={styles.seccion}>Más videos de {ejeCorto(video.eje)}</Text>
              {otros.map((v) => (
                <Pressable
                  key={v.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver video: ${v.titulo}`}
                  onPress={() => router.replace({ pathname: '/videos/[id]', params: { id: String(v.id) } })}
                  style={({ pressed }) => [styles.fila, pressed && { opacity: 0.85 }]}>
                  <View style={styles.filaMiniatura}>
                    <Image source={{ uri: miniatura(v.youtube_id) }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    {v.completada && (
                      <View style={styles.filaHecha}>
                        <Ionicons name="checkmark" size={11} color="#ffffff" />
                      </View>
                    )}
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={styles.filaTitulo} numberOfLines={2}>{v.titulo}</Text>
                    {!!v.duracion && <Text style={styles.filaSub}>{v.duracion} min</Text>}
                  </View>
                  <Ionicons name="play-circle" size={28} color={color} />
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: c.background },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingBottom: Spacing.two, width: '100%' },
  volver: { width: 46, height: 46, borderRadius: 23, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  cabeceraTitulo: { flex: 1, color: '#ffffff', fontSize: 20, fontWeight: '800' },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  mensaje: { color: c.textSecondary, fontSize: 15, textAlign: 'center' },
  contenido: { paddingHorizontal: 16, paddingTop: 8, gap: 16 },
  titulo: { color: '#ffffff', fontSize: 21, fontWeight: '800', lineHeight: 27 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  pastilla: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  pastillaTexto: { fontSize: 12, fontWeight: '800' },
  tiempo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tiempoTexto: { color: c.textSecondary, fontSize: 13 },
  desc: { color: c.textSecondary, fontSize: 14.5, lineHeight: 21 },
  boton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, borderRadius: 16,
    borderWidth: 1, borderColor: c.border, backgroundColor: c.surface,
  },
  botonTexto: { color: '#ffffff', fontSize: 15.5, fontWeight: '700' },
  seccion: { color: '#ffffff', fontSize: 18, fontWeight: '800', marginTop: 6 },
  fila: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, paddingRight: 12, borderRadius: 16,
    backgroundColor: c.surface, borderWidth: 1, borderColor: c.border,
  },
  filaMiniatura: { width: 112, aspectRatio: 16 / 9, borderRadius: 10, overflow: 'hidden', backgroundColor: '#0b1020' },
  filaHecha: {
    position: 'absolute', top: 5, left: 5, width: 18, height: 18, borderRadius: 9, backgroundColor: '#10b981',
    alignItems: 'center', justifyContent: 'center',
  },
  filaTitulo: { color: '#ffffff', fontSize: 14.5, fontWeight: '700', lineHeight: 19 },
  filaSub: { color: c.textSecondary, fontSize: 12.5 },
});
