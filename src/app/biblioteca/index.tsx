import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { apiFetch } from '@/lib/api';
import { ICONO_EJE } from '@/lib/banco';
import { colorTema, ejeCorto, signoTema } from '@/lib/signos-tema';
import { getLecturasGuardadas, toggleLecturaGuardada } from '@/lib/storage';

const c = Colors.dark;
type Tema = { slug: string; titulo: string; eje: string; descripcion: string | null; minutos: number | null };

/** Lecturas que se muestran antes de «Ver todas». */
const VISIBLES = 6;
const TODO = 'Todo';
const GUARDADAS = 'Guardadas';

const corto = ejeCorto;
const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export default function Biblioteca() {
  const insets = useSafeAreaInsets();
  const [busqueda, buscar] = useState('');
  const [filtro, filtrar] = useState(TODO);
  const [temas, setTemas] = useState<Tema[] | null>(null);
  const [guardadas, setGuardadas] = useState<string[]>([]);
  const [verTodas, setVerTodas] = useState(false);
  const [error, setError] = useState(false);
  const [intento, reintentar] = useState(0);

  useEffect(() => {
    let activo = true;
    apiFetch<{ temas: Tema[] }>('/biblioteca')
      .then((datos) => { if (activo) setTemas(datos.temas); })
      .catch(() => { if (activo) setError(true); });
    return () => { activo = false; };
  }, [intento]);

  useEffect(() => {
    getLecturasGuardadas().then(setGuardadas);
  }, []);

  const marcar = (slug: string) => toggleLecturaGuardada(slug).then(setGuardadas);

  const todos = temas ?? [];
  const ejes = [...new Set(todos.map((t) => t.eje))];
  const filtros = [TODO, ...(guardadas.length ? [GUARDADAS] : []), ...ejes];
  const filtroActivo = filtros.includes(filtro) ? filtro : TODO;
  const consulta = normalizar(busqueda);
  const portada = filtroActivo === TODO && !consulta;

  const coinciden = todos.filter((t) =>
    (filtroActivo === TODO || (filtroActivo === GUARDADAS ? guardadas.includes(t.slug) : t.eje === filtroActivo)) &&
    normalizar(`${t.titulo} ${t.descripcion ?? ''} ${t.eje}`).includes(consulta));
  // En la portada, las guardadas van primero; el resto sigue el orden de la ruta
  const ordenadas = portada
    ? [...coinciden.filter((t) => guardadas.includes(t.slug)), ...coinciden.filter((t) => !guardadas.includes(t.slug))]
    : coinciden;
  const lista = portada && !verTodas ? ordenadas.slice(0, VISIBLES) : ordenadas;

  const tituloSeccion = consulta
    ? 'Resultados'
    : filtroActivo === TODO ? 'Lecturas recomendadas'
    : filtroActivo === GUARDADAS ? 'Tus lecturas guardadas' : corto(filtroActivo);

  return (
    <View style={styles.pantalla}>
      {/* Cabecera */}
      <View style={[styles.cabecera, ContenidoCentrado, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.volver, pressed && { opacity: 0.6 }]}>
          <Ionicons name="arrow-back" size={22} color="#ffffff" />
        </Pressable>
        <LinearGradient colors={['#8b5cf6', '#5b21b6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
          <Ionicons name="book-outline" size={26} color="#ffffff" />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={styles.cabeceraTitulo}>Biblioteca</Text>
          <Text style={styles.cabeceraSub} numberOfLines={1}>Teoría, fórmulas y ejemplos por tema</Text>
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[ContenidoCentrado, styles.contenido, { paddingBottom: insets.bottom + Spacing.five }]}>
        {/* Buscador */}
        <View style={styles.buscador}>
          <Ionicons name="search" size={20} color={c.textSecondary} />
          <TextInput
            accessibilityLabel="Buscar en la biblioteca"
            placeholder="Buscar en la biblioteca…"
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

        {/* Portada */}
        <LinearGradient colors={['#2a2370', '#211c58', '#1a1747']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroTexto}>
            <Text style={styles.heroTitulo}>Profundiza tus conocimientos</Text>
            <Text style={styles.heroSub}>Lecturas completas, fórmulas y ejemplos resueltos de cada tema.</Text>
          </View>
          <LibrosIlustrados />
        </LinearGradient>

        {/* Filtros */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros} style={styles.filtrosCaja}>
          {filtros.map((f) => {
            const activo = filtroActivo === f;
            const icono = f === TODO ? 'grid-outline' : f === GUARDADAS ? 'bookmark-outline' : ICONO_EJE[f] ?? 'book-outline';
            return (
              <Pressable
                key={f}
                accessibilityRole="button"
                accessibilityState={{ selected: activo }}
                onPress={() => { filtrar(f); setVerTodas(false); }}
                style={[styles.chip, activo && styles.chipActivo]}>
                <Ionicons name={icono} size={18} color={activo ? '#ffffff' : c.textSecondary} />
                <Text style={[styles.chipTexto, activo && { color: '#ffffff' }]}>{corto(f)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Lista */}
        {temas && (
          <View style={styles.seccionFila}>
            <Text style={styles.seccion}>{tituloSeccion}</Text>
            {portada && ordenadas.length > VISIBLES ? (
              <Pressable accessibilityRole="button" onPress={() => setVerTodas((v) => !v)} hitSlop={8} style={styles.verTodas}>
                <Text style={styles.verTodasTexto}>{verTodas ? 'Ver menos' : 'Ver todas'}</Text>
                <Ionicons name={verTodas ? 'chevron-up' : 'arrow-forward'} size={16} color="#c4b5fd" />
              </Pressable>
            ) : (
              <Text style={styles.cuenta}>{ordenadas.length} {ordenadas.length === 1 ? 'lectura' : 'lecturas'}</Text>
            )}
          </View>
        )}

        <View style={styles.lista}>
          {lista.map((t) => {
            const color = colorTema(todos.indexOf(t));
            const guardada = guardadas.includes(t.slug);
            return (
              <Pressable
                key={t.slug}
                accessibilityRole="button"
                accessibilityLabel={`${t.titulo}, ${t.eje}${t.minutos ? `, ${t.minutos} minutos` : ''}`}
                onPress={() => router.push(('/biblioteca/' + encodeURIComponent(t.slug)) as Href)}
                style={({ pressed }) => [styles.tarjeta, { borderColor: color.base + '55' }, pressed && { opacity: 0.85 }]}>
                <LinearGradient
                  colors={[color.base + '30', color.base + '0d']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
                <LinearGradient colors={[color.claro, color.base]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.icono}>
                  {signoTema(t.titulo) ? (
                    <Text style={styles.glifo} adjustsFontSizeToFit numberOfLines={1}>{signoTema(t.titulo)}</Text>
                  ) : (
                    <Ionicons name={ICONO_EJE[t.eje] ?? 'book-outline'} size={28} color="#ffffff" />
                  )}
                </LinearGradient>
                <View style={styles.cuerpo}>
                  <Text style={styles.nombre} numberOfLines={2}>{t.titulo}</Text>
                  {!!t.descripcion && <Text style={styles.desc} numberOfLines={2}>{t.descripcion}</Text>}
                  <View style={styles.meta}>
                    <View style={[styles.pastilla, { backgroundColor: color.base + '40' }]}>
                      <Text style={[styles.pastillaTexto, { color: color.claro }]}>{corto(t.eje)}</Text>
                    </View>
                    {!!t.minutos && (
                      <View style={styles.tiempo}>
                        <Ionicons name="time-outline" size={16} color={c.textSecondary} />
                        <Text style={styles.tiempoTexto}>{t.minutos} min</Text>
                      </View>
                    )}
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={guardada ? `Quitar ${t.titulo} de guardadas` : `Guardar ${t.titulo}`}
                  accessibilityState={{ selected: guardada }}
                  onPress={() => marcar(t.slug)}
                  style={styles.marcador}>
                  <Ionicons name={guardada ? 'bookmark' : 'bookmark-outline'} size={24} color={guardada ? color.claro : '#ffffff'} />
                </Pressable>
              </Pressable>
            );
          })}
        </View>

        {error ? (
          <Pressable accessibilityRole="button" style={styles.chip} onPress={() => { setError(false); reintentar((i) => i + 1); }}>
            <Text style={styles.chipTexto}>No pudimos cargar la biblioteca. Reintentar</Text>
          </Pressable>
        ) : (
          !temas && <ActivityIndicator accessibilityLabel="Cargando biblioteca" color="#a78bfa" />
        )}
        {temas && !lista.length && <Text style={styles.vacio}>No encontramos lecturas con esa búsqueda.</Text>}
      </ScrollView>
    </View>
  );
}

/** Ilustración de la portada: libro abierto, dos libros apilados y una ampolleta. */
function LibrosIlustrados() {
  return (
    <View pointerEvents="none" style={styles.ilustracion}>
      <Svg width="100%" height="100%" viewBox="0 0 150 110">
        {/* Libros apilados */}
        <Rect x={70} y={70} width={72} height={20} rx={4} fill="#4f46e5" />
        <Rect x={74} y={74} width={64} height={12} rx={2} fill="#e0e7ff" />
        <Rect x={66} y={50} width={72} height={20} rx={4} fill="#7c3aed" />
        <Rect x={70} y={54} width={64} height={12} rx={2} fill="#ede9fe" />
        <Rect x={92} y={56} width={22} height={4} rx={2} fill="#5b21b6" />
        {/* Libro abierto */}
        <Path d="M10 66 L42 58 L42 96 L10 102 Z" fill="#a78bfa" />
        <Path d="M74 66 L42 58 L42 96 L74 102 Z" fill="#8b5cf6" />
        <Path d="M14 63 L42 56 L42 92 L14 98 Z" fill="#f5f3ff" />
        <Path d="M70 63 L42 56 L42 92 L70 98 Z" fill="#ede9fe" />
        <Line x1={20} y1={70} x2={36} y2={66} stroke="#c4b5fd" strokeWidth={2} strokeLinecap="round" />
        <Line x1={20} y1={77} x2={36} y2={73} stroke="#c4b5fd" strokeWidth={2} strokeLinecap="round" />
        <Line x1={20} y1={84} x2={32} y2={81} stroke="#c4b5fd" strokeWidth={2} strokeLinecap="round" />
        <Line x1={48} y1={66} x2={64} y2={70} stroke="#c4b5fd" strokeWidth={2} strokeLinecap="round" />
        <Line x1={48} y1={73} x2={64} y2={77} stroke="#c4b5fd" strokeWidth={2} strokeLinecap="round" />
        <Path d="M52 58 L60 60 L60 74 L56 70 L52 72 Z" fill="#7c3aed" />
        {/* Ampolleta */}
        <Circle cx={38} cy={26} r={11} fill="none" stroke="#fbbf24" strokeWidth={3} />
        <Rect x={33} y={37} width={10} height={6} rx={2} fill="#fbbf24" />
        <Line x1={38} y1={6} x2={38} y2={1} stroke="#fbbf24" strokeWidth={2.5} strokeLinecap="round" />
        <Line x1={22} y1={14} x2={18} y2={10} stroke="#fbbf24" strokeWidth={2.5} strokeLinecap="round" />
        <Line x1={54} y1={14} x2={58} y2={10} stroke="#fbbf24" strokeWidth={2.5} strokeLinecap="round" />
        <Line x1={18} y1={28} x2={13} y2={28} stroke="#fbbf24" strokeWidth={2.5} strokeLinecap="round" />
        <Line x1={58} y1={28} x2={63} y2={28} stroke="#fbbf24" strokeWidth={2.5} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: c.background },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingBottom: Spacing.two, width: '100%' },
  volver: { width: 46, height: 46, borderRadius: 23, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cabeceraTitulo: { color: '#ffffff', fontSize: 24, fontWeight: '800' },
  cabeceraSub: { color: c.textSecondary, fontSize: 14 },
  contenido: { paddingHorizontal: 18, paddingTop: 8, gap: 16 },
  buscador: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingLeft: 18, paddingRight: 6,
    borderRadius: 26, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border,
  },
  buscadorTexto: { flex: 1, color: c.text, fontSize: 16, paddingVertical: 12 },
  limpiar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  hero: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 22, padding: 18, minHeight: 140, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(167,139,250,0.28)',
  },
  heroTexto: { flex: 1, gap: 8, zIndex: 1 },
  heroTitulo: { color: '#ffffff', fontSize: 21, fontWeight: '800', lineHeight: 26 },
  heroSub: { color: '#cbd5e1', fontSize: 13.5, lineHeight: 19 },
  ilustracion: { width: 128, height: 100, marginRight: -6 },
  filtrosCaja: { marginHorizontal: -18, flexGrow: 0 },
  filtros: { gap: 10, paddingHorizontal: 18 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 16, borderRadius: 22,
    backgroundColor: c.surface, borderWidth: 1, borderColor: c.border,
  },
  chipActivo: { backgroundColor: '#7c3aed', borderColor: '#8b5cf6' },
  chipTexto: { color: c.textSecondary, fontSize: 15, fontWeight: '600' },
  seccionFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  seccion: { color: '#ffffff', fontSize: 19, fontWeight: '800', flexShrink: 1 },
  verTodas: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  verTodasTexto: { color: '#c4b5fd', fontSize: 15, fontWeight: '700' },
  cuenta: { color: c.textSecondary, fontSize: 14 },
  lista: { gap: 12 },
  tarjeta: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 14, padding: 14, paddingRight: 4,
    borderRadius: 18, borderWidth: 1, backgroundColor: c.surface, overflow: 'hidden',
  },
  icono: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  glifo: { color: '#ffffff', fontSize: 24, fontWeight: '800' },
  cuerpo: { flex: 1, gap: 4 },
  nombre: { color: '#ffffff', fontSize: 17, fontWeight: '800' },
  desc: { color: c.textSecondary, fontSize: 13.5, lineHeight: 19 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4, flexWrap: 'wrap' },
  pastilla: { paddingHorizontal: 12, paddingVertical: 3, borderRadius: 12 },
  pastillaTexto: { fontSize: 13, fontWeight: '700' },
  tiempo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tiempoTexto: { color: c.textSecondary, fontSize: 13.5 },
  marcador: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  vacio: { color: c.textSecondary, fontSize: 15, textAlign: 'center' },
});
