import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CabeceraPantalla } from '@/components/banco/cabecera-pantalla';
import { HtmlWebView } from '@/components/banco/html-webview';
import { TutorLeccion } from '@/components/biblioteca/tutor-leccion';
import { Colors, ContenidoCentrado } from '@/constants/theme';
import { apiFetch } from '@/lib/api';

const IMAGEN_TUTOR = require('../../../assets/images/tutor-ia.png');

type Apartado = { titulo: string; html: string };
type Lectura = { id?: number; titulo: string; apartados: Apartado[]; ejemplos: Apartado[] };
type Grupo = 'apartados' | 'ejemplos';
const c = Colors.dark;

export default function PantallaLectura() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <Lector key={slug} slug={slug} />;
}

function Lector({ slug }: { slug: string }) {
  const insets = useSafeAreaInsets();
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [error, setError] = useState('');
  const [intento, reintentar] = useState(0);
  const [grupo, setGrupo] = useState<Grupo>('apartados');
  const [indice, setIndice] = useState<number | null>(null);
  const [tutorAbierto, setTutorAbierto] = useState(false);
  useEffect(() => {
    let activo = true;
    apiFetch<Lectura>('/biblioteca/' + encodeURIComponent(slug))
      .then(datos => { if (activo) setLectura(datos); })
      .catch(() => { if (activo) setError('No pudimos cargar la lectura.'); });
    return () => { activo = false; };
  }, [intento, slug]);

  const lista = lectura?.[grupo] ?? [];
  const actual = indice === null ? null : lista[indice];
  return <View style={styles.pantalla}>
    <CabeceraPantalla titulo={lectura?.titulo ?? 'Lectura'} icono="book-outline" color="#67e8f9"
      accion={lectura?.id ? <Pressable accessibilityRole="button" accessibilityLabel="Abrir tutor de lectura"
        onPress={() => setTutorAbierto(true)} style={({ pressed }) => [styles.tutor, pressed && { opacity: 0.78 }]}>
        <Image source={IMAGEN_TUTOR} style={styles.tutorImagen} resizeMode="contain" />
        <Text style={styles.tutorTexto}>Tutor</Text>
      </Pressable> : undefined}
      onVolver={actual ? () => setIndice(null) : undefined} />
    <ScrollView key={grupo + String(indice)} contentContainerStyle={[ContenidoCentrado, styles.contenido, { paddingBottom: insets.bottom + 24 }]}>
      {error ? <Pressable accessibilityRole="button" style={styles.fila} onPress={() => { setError(''); reintentar(i => i + 1); }}>
        <Text style={styles.texto}>{error} Reintentar</Text>
      </Pressable> : !lectura ? <ActivityIndicator accessibilityLabel="Cargando lectura" color="#a78bfa" /> : <>
        <View style={styles.tabs}>
          {(['apartados', 'ejemplos'] as const).map(g => <Pressable key={g} accessibilityRole="tab"
            accessibilityState={{ selected: grupo === g }} style={[styles.tab, grupo === g && styles.activo]}
            onPress={() => { setGrupo(g); setIndice(null); }}>
            <Text style={styles.texto}>{g === 'apartados' ? 'Contenido' : 'Ejemplos resueltos'}</Text>
          </Pressable>)}
        </View>
        {actual && indice !== null ? <>
          <Pressable accessibilityRole="button" onPress={() => setIndice(null)} style={styles.enlace}>
            <Ionicons name="list-outline" size={17} color="#a5f3fc" /><Text style={styles.acento}>Volver al índice</Text>
          </Pressable>
          <Text accessibilityRole="header" style={styles.titulo}>{actual.titulo}</Text>
          <View style={styles.pagina}><HtmlWebView html={actual.html} tema="oscuro" /></View>
          {indice + 1 < lista.length && <Pressable accessibilityRole="button" style={styles.fila} onPress={() => setIndice(indice + 1)}>
            <View style={{ flex: 1, gap: 4 }}><Text style={styles.acento}>Siguiente</Text><Text style={styles.texto}>{lista[indice + 1].titulo}</Text></View>
            <Ionicons name="arrow-forward" size={20} color="#c4b5fd" />
          </Pressable>}
        </> : <>
          <Text accessibilityRole="header" style={styles.titulo}>{grupo === 'apartados' ? 'Índice del tema' : 'Elige un ejemplo'}</Text>
          {lista.map((a, i) => <Pressable key={i} accessibilityRole="button" onPress={() => setIndice(i)} style={styles.fila}>
            <Text style={[styles.texto, { flex: 1 }]}>{a.titulo}</Text><Ionicons name="chevron-forward" size={18} color={c.textMuted} />
          </Pressable>)}
          {lista.length === 0 && <Text style={styles.texto}>Aún no hay contenido en esta sección.</Text>}
        </>}
      </>}
    </ScrollView>
    {lectura?.id ? <TutorLeccion visible={tutorAbierto} onCerrar={() => setTutorAbierto(false)}
      leccionId={lectura.id} titulo={lectura.titulo} apartado={actual?.titulo ?? null}
      ejemploHtml={grupo === 'ejemplos' ? actual?.html : undefined} /> : null}
  </View>;
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: c.background },
  contenido: { padding: 18, gap: 12 },
  titulo: { color: c.text, fontSize: 23, fontWeight: '800', marginVertical: 4 },
  texto: { color: c.text, fontSize: 15, lineHeight: 22 },
  tabs: { flexDirection: 'row', backgroundColor: c.surface, borderRadius: 14, padding: 3 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: 12 },
  activo: { backgroundColor: '#383462' },
  pagina: { padding: 16, backgroundColor: c.surface, borderRadius: 16 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: c.surface, borderRadius: 12 },
  enlace: { minHeight: 44, alignItems: 'center', flexDirection: 'row', gap: 8 },
  acento: { color: '#a5f3fc', fontWeight: '600' },
  tutor: { minHeight: 44, minWidth: 44, paddingHorizontal: 9, flexDirection: 'row', gap: 5,
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#171c34', borderRadius: 16,
    borderWidth: 1, borderColor: '#514773' },
  tutorImagen: { width: 29, height: 29 },
  tutorTexto: { color: '#e9e4ff', fontSize: 14, fontWeight: '700' },
});
