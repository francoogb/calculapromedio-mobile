import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useNavigation, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Polygon, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { CampanaNotificaciones } from '@/components/notificaciones/campana';
import { Onboarding } from '@/components/onboarding';
import { TarjetaLista, type Tono } from '@/components/tarjeta-lista';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { cargarDesafio, type EstadoDesafio } from '@/lib/desafio';
import { getModoHome, getOnboardingVisto, setModoHome } from '@/lib/storage';
import { cargarLecciones, type LeccionResumen } from '@/lib/teoria';

const LOGO = require('../../assets/images/icon1.png');

type ModoHome = 'calculadoras' | 'paes';

type Banner = {
  id: string;
  gradient: [string, string, string];
  titulo: string;
  tituloAcento: string;
  subtitulo: string;
  boton: string;
  ruta: Href;
  ilustracion: 'paes' | 'calculadoras' | 'favoritos';
};

const BANNERS: Banner[] = [
  {
    id: 'paes',
    gradient: ['#141738', '#27205c', '#4c1d95'],
    titulo: 'Simula tu puntaje',
    tituloAcento: 'PAES y tu postulación',
    subtitulo: 'Estima tu NEM, tu puntaje ponderado y tu ranking de postulación.',
    boton: 'Simular ahora',
    ruta: '/calculadoras/nem',
    ilustracion: 'paes',
  },
  {
    id: 'catalogo',
    gradient: ['#111c3a', '#1e2959', '#3730a3'],
    titulo: '43 calculadoras',
    tituloAcento: 'en un solo lugar',
    subtitulo: 'Notas, porcentajes, finanzas, física y más. Rápido y sin conexión.',
    boton: 'Explorar',
    ruta: '/calculadoras',
    ilustracion: 'calculadoras',
  },
  {
    id: 'favoritos',
    gradient: ['#2a1045', '#4a1268', '#701a75'],
    titulo: 'Tus favoritas',
    tituloAcento: 'siempre a mano',
    subtitulo: 'Guarda las herramientas que más usas y ábrelas al instante.',
    boton: 'Ver favoritas',
    ruta: '/favoritos',
    ilustracion: 'favoritos',
  },
];

type TarjetaGrid = {
  id: string;
  titulo: string;
  desc: string;
  icono: keyof typeof Ionicons.glyphMap;
  tono: Tono;
  etiqueta: string;
  ruta: Href;
};

const TARJETAS_CALC: TarjetaGrid[] = [
  {
    id: 'promedio-ponderado',
    titulo: 'Promedio Ponderado',
    desc: 'Calcula tu nota final con los pesos.',
    icono: 'calculator',
    tono: { claro: '#fda4af', base: '#e11d48' },
    etiqueta: 'Notas',
    ruta: '/calculadoras/promedio-ponderado',
  },
  {
    id: 'nem',
    titulo: 'NEM y Puntaje PAES',
    desc: 'Estima tu NEM y tu puntaje ponderado.',
    icono: 'school',
    tono: { claro: '#c4b5fd', base: '#7c3aed' },
    etiqueta: 'Postulación',
    ruta: '/calculadoras/nem',
  },
  {
    id: 'resolver-foto',
    titulo: 'Resolver con foto',
    desc: 'Fotografía tu ejercicio y pide una pista para empezar.',
    icono: 'camera',
    tono: { claro: '#7dd3fc', base: '#0284c7' },
    etiqueta: 'Tutor IA',
    ruta: '/resolver-foto',
  },
  {
    id: 'nota-minima',
    titulo: 'Nota Necesaria',
    desc: 'Averigua la nota que necesitas para tu meta.',
    icono: 'flash',
    tono: { claro: '#a5f3fc', base: '#0891b2' },
    etiqueta: 'Notas',
    ruta: '/calculadoras/nota-minima',
  },
];

const IDS_NIVELACION = new Set([1, 20, 21, 29]);

function prioridadNivel(l: LeccionResumen): number {
  if (IDS_NIVELACION.has(l.id)) return 0;
  if (l.nivel === 'M1') return 1;
  if (l.nivel === 'M2') return 2;
  return 3;
}

/** Ilustración vectorial para el carrusel de banners. */
function IlustracionBanner({ tipo }: { tipo: Banner['ilustracion'] }) {
  if (tipo === 'paes') {
    return (
      <Svg width={104} height={106} viewBox="0 0 110 110">
        <Defs>
          <SvgGradient id="clipBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#ddd6fe" />
            <Stop offset="1" stopColor="#8b5cf6" />
          </SvgGradient>
          <SvgGradient id="hatBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#a78bfa" />
            <Stop offset="1" stopColor="#4c1d95" />
          </SvgGradient>
        </Defs>
        {/* Tablero PAES */}
        <Rect x={14} y={24} width={58} height={74} rx={11} fill="url(#clipBg)" opacity={0.92} />
        <Rect x={31} y={18} width={24} height={11} rx={5} fill="#6d28d9" />
        <Rect x={24} y={38} width={38} height={10} rx={4} fill="#5b21b6" opacity={0.85} />
        <SvgText x={43} y={46} fill="#ffffff" fontSize={7.5} fontWeight="bold" textAnchor="middle">
          PAES
        </SvgText>
        <Rect x={24} y={55} width={10} height={8} rx={2.5} fill="#6d28d9" />
        <Rect x={38} y={57} width={22} height={4} rx={2} fill="#4c1d95" opacity={0.65} />
        <Rect x={24} y={69} width={10} height={8} rx={2.5} fill="#6d28d9" />
        <Rect x={38} y={71} width={18} height={4} rx={2} fill="#4c1d95" opacity={0.65} />
        <Rect x={24} y={83} width={10} height={8} rx={2.5} fill="#6d28d9" />
        <Rect x={38} y={85} width={20} height={4} rx={2} fill="#4c1d95" opacity={0.65} />
        {/* Birrete */}
        <Polygon points="76,12 106,24 76,36 46,24" fill="url(#hatBg)" />
        <Rect x={62} y={30} width={28} height={11} rx={4} fill="#5b21b6" />
        {/* Mini gráfico de barras */}
        <Rect x={58} y={60} width={44} height={38} rx={9} fill="#1e1b4b" stroke="#a78bfa" strokeWidth={1.3} />
        <Rect x={66} y={79} width={7} height={12} rx={2} fill="#818cf8" />
        <Rect x={77} y={73} width={7} height={18} rx={2} fill="#a78bfa" />
        <Rect x={88} y={66} width={7} height={25} rx={2} fill="#e9d5ff" />
      </Svg>
    );
  }

  if (tipo === 'calculadoras') {
    return (
      <Svg width={96} height={96} viewBox="0 0 100 100">
        <Rect x={20} y={12} width={60} height={76} rx={12} fill="#312e81" stroke="#818cf8" strokeWidth={1.8} />
        <Rect x={28} y={20} width={44} height={16} rx={5} fill="#0f172a" />
        <SvgText x={66} y={32} fill="#38bdf8" fontSize={11} fontWeight="bold" textAnchor="end">
          6.8
        </SvgText>
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <Rect
              key={`${r}-${c}`}
              x={28 + c * 16}
              y={44 + r * 13}
              width={12}
              height={9}
              rx={3}
              fill={r === 2 && c === 2 ? '#8b5cf6' : 'rgba(255,255,255,0.18)'}
            />
          ))
        )}
      </Svg>
    );
  }

  return (
    <Svg width={96} height={96} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={34} fill="rgba(244,114,182,0.18)" />
      <Circle cx={50} cy={50} r={24} fill="rgba(244,114,182,0.28)" />
      <Polygon
        points="50,30 56,43 70,45 60,55 62,69 50,62 38,69 40,55 30,45 44,43"
        fill="#fbbf24"
      />
    </Svg>
  );
}

/** Mini ilustración de montaña con sendero luminoso (tarjeta Academia PAES). */
function IlustracionAcademia() {
  return (
    <Svg width={92} height={86} viewBox="0 0 96 90">
      <Defs>
        <SvgGradient id="mtn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#a78bfa" />
          <Stop offset="1" stopColor="#312e81" />
        </SvgGradient>
      </Defs>
      <Polygon points="4,86 30,44 56,86" fill="#312e81" opacity={0.75} />
      <Polygon points="22,86 56,22 92,86" fill="url(#mtn)" />
      {/* Banderín en la cima */}
      <Rect x={55} y={8} width={2} height={16} fill="#e9d5ff" />
      <Polygon points="57,8 71,13 57,18" fill="#c084fc" />
      {/* Sendero con nodos */}
      <Path
        d="M 24 84 C 34 72, 68 74, 58 60 C 48 48, 42 42, 56 26"
        stroke="#f5f3ff"
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx={30} cy={78} r={4} fill="#e9d5ff" />
      <Circle cx={56} cy={62} r={4.5} fill="#c084fc" stroke="#ffffff" strokeWidth={1.2} />
      <Circle cx={49} cy={43} r={3.5} fill="#e9d5ff" />
    </Svg>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colors = Colors.dark;
  const { width } = useWindowDimensions();
  const [modo, setModoEstado] = useState<ModoHome>('calculadoras');
  const [bannerActivo, setBannerActivo] = useState(0);
  const [mostrarOnboarding, setMostrarOnboarding] = useState(false);
  const { usuario } = useSesion();
  const [desafio, setDesafio] = useState<EstadoDesafio | null>(null);
  const [lecciones, setLecciones] = useState<LeccionResumen[] | null>(null);
  const navigation = useNavigation();

  // Recupera la última pestaña elegida (Calculadoras / PAES) y la guarda cada vez que cambia
  useEffect(() => {
    getModoHome().then((guardado) => guardado && setModoEstado(guardado));
  }, []);
  const setModo = (m: ModoHome) => {
    setModoEstado(m);
    setModoHome(m);
  };

  useFocusEffect(
    useCallback(() => {
      if (!usuario) return;
      let activo = true;
      cargarDesafio()
        .then((r) => activo && setDesafio(r))
        .catch(() => {});
      cargarLecciones()
        .then((r) => activo && setLecciones(r))
        .catch(() => {});
      return () => {
        activo = false;
      };
    }, [usuario])
  );

  const desafioVisible = usuario ? desafio : null;
  const leccionesVisibles = usuario ? lecciones : null;

  const resumenRuta = useMemo(() => {
    if (!leccionesVisibles || leccionesVisibles.length === 0) return null;
    const ordenadas = leccionesVisibles
      .slice()
      .sort((a, b) => prioridadNivel(a) - prioridadNivel(b) || a.orden - b.orden || a.id - b.id);
    const hechas = ordenadas.filter((l) => l.completada).length;
    const porcentaje = Math.round((hechas / ordenadas.length) * 100);
    const actual = ordenadas.find((l) => !l.completada) ?? null;
    return { hechas, total: ordenadas.length, porcentaje, actual };
  }, [leccionesVisibles]);

  useEffect(() => {
    getOnboardingVisto().then((visto) => setMostrarOnboarding(__DEV__ || !visto));
  }, []);

  // Mantener exactamente la tab bar actual (y ocultarla durante el onboarding)
  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: mostrarOnboarding
        ? { display: 'none' }
        : {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 60 + insets.bottom,
            paddingTop: 6,
            paddingBottom: Math.max(insets.bottom, 8),
          },
    });
  }, [mostrarOnboarding, navigation, insets.bottom, colors]);

  const bannerWidth = Math.min(width, 600) - (Spacing.three + 4) * 2;

  const alCambiarBanner = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / bannerWidth);
    setBannerActivo(Math.max(0, Math.min(BANNERS.length - 1, index)));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          ContenidoCentrado,
          { paddingTop: insets.top + Spacing.two, paddingBottom: Spacing.six },
        ]}
        showsVerticalScrollIndicator={false}>
        {/* Header limpio */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <Image source={LOGO} style={styles.logo} />
            <Text style={styles.brandText}>CalculaPromedio</Text>
          </View>
          <CampanaNotificaciones />
        </View>

        {/* Selector superior: Calculadoras | PAES Matemática */}
        <View style={styles.segmentado}>
          <Pressable
            onPress={() => setModo('calculadoras')}
            style={[styles.segBtn, modo === 'calculadoras' && styles.segBtnActivo]}>
            <Ionicons
              name="calculator-outline"
              size={18}
              color={modo === 'calculadoras' ? '#ffffff' : colors.textSecondary}
            />
            <Text style={[styles.segTexto, modo === 'calculadoras' && styles.segTextoActivo]}>
              Calculadoras
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setModo('paes')}
            style={[styles.segBtn, modo === 'paes' && styles.segBtnActivo]}>
            <Ionicons
              name="school-outline"
              size={18}
              color={modo === 'paes' ? '#ffffff' : colors.textSecondary}
            />
            <Text style={[styles.segTexto, modo === 'paes' && styles.segTextoActivo]}>
              PAES Matemática
            </Text>
          </Pressable>
        </View>

        {modo === 'calculadoras' ? (
          <>
            {/* Carrusel de banners */}
            <View style={{ gap: 10 }}>
              <FlatList
                data={BANNERS}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={alCambiarBanner}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => router.push(item.ruta)}
                    style={({ pressed }) => [{ width: bannerWidth, opacity: pressed ? 0.92 : 1 }]}>
                    <LinearGradient
                      colors={item.gradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.banner}>
                      <View style={styles.bannerIzq}>
                        <Text style={styles.bannerTitulo}>
                          {item.titulo}
                          {'\n'}
                          <Text style={styles.bannerAcento}>{item.tituloAcento}</Text>
                        </Text>
                        <Text style={styles.bannerSub} numberOfLines={2}>
                          {item.subtitulo}
                        </Text>
                        <View style={styles.bannerCta}>
                          <Text style={styles.bannerCtaTexto}>{item.boton}</Text>
                          <Ionicons name="arrow-forward" size={14} color="#ffffff" />
                        </View>
                      </View>
                      <IlustracionBanner tipo={item.ilustracion} />
                    </LinearGradient>
                  </Pressable>
                )}
              />
              <View style={styles.puntos}>
                {BANNERS.map((b, i) => (
                  <View
                    key={b.id}
                    style={[styles.punto, i === bannerActivo ? styles.puntoActivo : styles.puntoInactivo]}
                  />
                ))}
              </View>
            </View>

            {/* Buscador que abre el catálogo */}
            <Pressable
              onPress={() => router.push('/calculadoras')}
              style={({ pressed }) => [styles.buscador, pressed && { opacity: 0.85 }]}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <Text style={styles.buscadorPlaceholder}>Buscar calculadora, tema o herramienta…</Text>
            </Pressable>

            {/* Calculadoras principales en grilla 2x2 */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Calculadoras principales</Text>
              <Pressable
                onPress={() => router.push('/calculadoras')}
                hitSlop={8}
                style={({ pressed }) => [styles.verTodas, pressed && { opacity: 0.7 }]}>
                <Text style={styles.verTodasTexto}>Ver todas</Text>
                <Ionicons name="arrow-forward" size={14} color="#a78bfa" />
              </Pressable>
            </View>

            <View style={styles.listaCalc}>
              {TARJETAS_CALC.map((t) => (
                <TarjetaLista
                  key={t.id}
                  titulo={t.titulo}
                  desc={t.desc}
                  icono={t.icono}
                  tono={t.tono}
                  etiqueta={t.etiqueta}
                  onPress={() => router.push(t.ruta)}
                />
              ))}
            </View>

            {/* Prepárate para la PAES — Academia PAES */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Prepárate para la PAES</Text>
              <Pressable
                onPress={() => setModo('paes')}
                hitSlop={8}
                style={({ pressed }) => [styles.verTodas, pressed && { opacity: 0.7 }]}>
                <Text style={styles.verTodasTexto}>Ir a la Academia</Text>
                <Ionicons name="arrow-forward" size={14} color="#a78bfa" />
              </Pressable>
            </View>

            <Pressable
              onPress={() => router.push('/ruta')}
              style={({ pressed }) => [pressed && { opacity: 0.9 }]}>
              <LinearGradient
                colors={['#1e1b4b', '#171936', '#11152c']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.academiaCard}>
                <IlustracionAcademia />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.academiaTitulo}>Academia PAES</Text>
                  <Text style={styles.academiaDesc} numberOfLines={2}>
                    Lecciones interactivas, ejercicios y práctica para M1 y M2.
                  </Text>
                  <View style={styles.academiaProgreso}>
                    <View style={styles.academiaBarra}>
                      <View
                        style={[
                          styles.academiaRelleno,
                          { width: `${Math.max(4, resumenRuta?.porcentaje ?? 0)}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.academiaPct}>{resumenRuta?.porcentaje ?? 0}%</Text>
                  </View>
                </View>
                <View style={styles.academiaFlecha}>
                  <Ionicons name="arrow-forward" size={18} color="#e9d5ff" />
                </View>
              </LinearGradient>
            </Pressable>
          </>
        ) : (
          <>
            {/* Vista PAES Matemática */}
            <Pressable
              onPress={() => router.push('/ruta')}
              style={({ pressed }) => [pressed && { opacity: 0.9 }]}>
              <LinearGradient
                colors={['#251b5a', '#1b1a42', '#131630']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.academiaHero}>
                <IlustracionAcademia />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.paesBadge}>RUTA DE APRENDIZAJE</Text>
                  <Text style={styles.academiaTitulo} numberOfLines={2}>
                    {resumenRuta?.actual ? resumenRuta.actual.titulo : 'Explora la Ruta PAES'}
                  </Text>
                  <Text style={styles.academiaDesc} numberOfLines={2}>
                    {resumenRuta?.actual
                      ? `${resumenRuta.actual.eje} · ${resumenRuta.hechas}/${resumenRuta.total} lecciones`
                      : 'Más de 50 lecciones M1 y M2 paso a paso.'}
                  </Text>
                  <View style={styles.academiaProgreso}>
                    <View style={styles.academiaBarra}>
                      <View
                        style={[
                          styles.academiaRelleno,
                          { width: `${Math.max(4, resumenRuta?.porcentaje ?? 0)}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.academiaPct}>{resumenRuta?.porcentaje ?? 0}%</Text>
                  </View>
                </View>
                <View style={styles.academiaFlecha}>
                  <Ionicons name="arrow-forward" size={18} color="#e9d5ff" />
                </View>
              </LinearGradient>
            </Pressable>

            {/* Desafío diario */}
            <TarjetaLista
              titulo="Desafío diario"
              desc={
                desafioVisible?.completado
                  ? `Hecho hoy: ${desafioVisible.resultado?.correctas}/${desafioVisible.resultado?.total} · racha de ${desafioVisible.racha} ${desafioVisible.racha === 1 ? 'día' : 'días'}`
                  : desafioVisible && desafioVisible.racha > 0
                    ? `Racha de ${desafioVisible.racha} ${desafioVisible.racha === 1 ? 'día' : 'días'}: no la pierdas`
                    : '5 preguntas nuevas cada día. Suma días seguidos.'
              }
              icono="flame"
              tono={{ claro: '#fdba74', base: '#ea580c' }}
              etiqueta="Cada día"
              hecho={!!desafioVisible?.completado}
              onPress={() => router.push('/desafio')}
            />

            {/* Banco PAES + Mis errores + Simulador + Puntaje PAES (1 por fila) */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Entrenamiento PAES</Text>
            </View>

            <View style={styles.listaCalc}>
              {[
                {
                  id: 'banco',
                  titulo: 'Banco PAES',
                  desc: '+800 preguntas por eje, con solución paso a paso y Tutor IA.',
                  icono: 'library' as const,
                  tono: { claro: '#c4b5fd', base: '#7c3aed' },
                  etiqueta: 'Práctica',
                  ruta: '/banco' as Href,
                },
                {
                  id: 'ejercicio-tutor',
                  titulo: 'Crear ejercicio con el Tutor',
                  desc: 'Elige un tema del temario y el Tutor te arma un ejercicio verificado.',
                  icono: 'sparkles' as const,
                  tono: { claro: '#f0abfc', base: '#c026d3' },
                  etiqueta: 'Tutor IA',
                  ruta: '/ejercicio-tutor' as Href,
                },
                {
                  id: 'biblioteca',
                  titulo: 'Biblioteca',
                  desc: 'Consulta conceptos, fórmulas y ejemplos por tema.',
                  icono: 'book-outline' as const,
                  tono: { claro: '#a5f3fc', base: '#0891b2' },
                  etiqueta: 'Teoría',
                  ruta: '/biblioteca' as Href,
                },
                {
                  id: 'videos',
                  titulo: 'Videos explicativos',
                  desc: 'El video de cada lección, por eje y nivel, para aprender a tu ritmo.',
                  icono: 'play-circle' as const,
                  tono: { claro: '#f9a8d4', base: '#db2777' },
                  etiqueta: 'Video',
                  ruta: '/videos' as Href,
                },
                {
                  id: 'tarjetas',
                  titulo: 'Tarjetas de estudio',
                  desc: 'Conceptos, fórmulas y errores frecuentes por lección, con repaso espaciado.',
                  icono: 'albums' as const,
                  tono: { claro: '#a5b4fc', base: '#4f46e5' },
                  etiqueta: 'Repaso',
                  ruta: '/tarjetas' as Href,
                },
                {
                  id: 'errores',
                  titulo: 'Mis errores',
                  desc: 'Repasa lo que fallaste y mira tus métricas por eje y subtema.',
                  icono: 'refresh-circle' as const,
                  tono: { claro: '#fca5a5', base: '#dc2626' },
                  etiqueta: 'Repaso',
                  ruta: '/errores' as Href,
                },
                {
                  id: 'podio-ruta',
                  titulo: 'Podio de la ruta',
                  desc: 'Conoce a quienes han completado más lecciones entre todos los ejes.',
                  icono: 'trophy-outline' as const,
                  tono: { claro: '#fde68a', base: '#b45309' },
                  etiqueta: 'Comunidad',
                  ruta: '/ruta/podio' as Href,
                },
                {
                  id: 'simulador',
                  titulo: 'Simulador de postulación',
                  desc: 'Calcula tu puntaje ponderado para tus carreras objetivo.',
                  icono: 'analytics' as const,
                  tono: { claro: '#7dd3fc', base: '#0369a1' },
                  etiqueta: 'Postulación',
                  ruta: '/calculadoras/simulador-postulacion' as Href,
                },
                {
                  id: 'puntaje-paes',
                  titulo: 'Puntaje PAES',
                  desc: 'Convierte tus respuestas correctas a puntaje oficial PAES.',
                  icono: 'stats-chart' as const,
                  tono: { claro: '#6ee7b7', base: '#047857' },
                  etiqueta: 'Calculadora',
                  ruta: '/calculadoras/puntaje-paes' as Href,
                },
              ].map((item) => (
                <TarjetaLista
                  key={item.id}
                  titulo={item.titulo}
                  desc={item.desc}
                  icono={item.icono}
                  tono={item.tono}
                  etiqueta={item.etiqueta}
                  onPress={() => router.push(item.ruta)}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {mostrarOnboarding && (
        <Onboarding
          onListo={(plan) => {
            setMostrarOnboarding(false);
            // La encuesta ya guardó el modo; aquí solo se refleja sin esperar a releerlo
            if (plan) setModoEstado(plan.objetivo === 'calculadoras' ? 'calculadoras' : 'paes');
          }}
        />
      )}
    </View>
  );
}

const colors = Colors.dark;

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three + 4, gap: Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 11 },
  brandText: { color: '#ffffff', fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  segmentado: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    borderRadius: 999,
  },
  segBtnActivo: { backgroundColor: '#7c5ce6' },
  segTexto: { color: colors.textSecondary, fontSize: 13.5, fontWeight: '700' },
  segTextoActivo: { color: '#ffffff', fontWeight: '800' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.35)',
    gap: 8,
  },
  bannerIzq: { flex: 1, gap: 8 },
  bannerTitulo: { color: '#ffffff', fontSize: 19, fontWeight: '800', lineHeight: 24, letterSpacing: -0.3 },
  bannerAcento: { color: '#c4b5fd' },
  bannerSub: { color: '#cbd5e1', fontSize: 12.5, lineHeight: 17 },
  bannerCta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#7c5ce6',
  },
  bannerCtaTexto: { color: '#ffffff', fontSize: 13, fontWeight: '800' },
  puntos: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  punto: { height: 6, borderRadius: 3 },
  puntoActivo: { width: 18, backgroundColor: '#8b5cf6' },
  puntoInactivo: { width: 6, backgroundColor: 'rgba(148,163,184,0.35)' },
  buscador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buscadorPlaceholder: { color: colors.textMuted, fontSize: 13.5 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: { color: '#ffffff', fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  verTodas: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verTodasTexto: { color: '#a78bfa', fontSize: 13, fontWeight: '700' },
  listaCalc: { gap: 10 },
  academiaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.35)',
  },
  academiaHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.42)',
  },
  paesBadge: { color: '#c4b5fd', fontSize: 10.5, fontWeight: '800', letterSpacing: 0.7 },
  academiaTitulo: { color: '#ffffff', fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  academiaDesc: { color: colors.textSecondary, fontSize: 12.5, lineHeight: 17 },
  academiaProgreso: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  academiaBarra: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  academiaRelleno: { height: 7, borderRadius: 4, backgroundColor: '#a78bfa' },
  academiaPct: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  academiaFlecha: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139,92,246,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.40)',
  },
});
