import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CabeceraPantalla } from '@/components/banco/cabecera-pantalla';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { Camino } from '@/components/ruta/camino';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { COLOR_EJE, COLOR_EJE_DEFECTO, ICONO_EJE } from '@/lib/banco';
import { cargarInsignias, type InsigniaEje } from '@/lib/insignias';
import { getNivelRuta, setNivelRuta } from '@/lib/storage';
import { cargarLecciones, type LeccionResumen } from '@/lib/teoria';

const colors = Colors.dark;
const EJES = [
  { eje: 'Números', corto: 'Números' },
  { eje: 'Álgebra', corto: 'Álgebra' },
  { eje: 'Geometría', corto: 'Geometría' },
  { eje: 'Probabilidad y Estadística', corto: 'Probab.' },
];
const FILTROS = [
  { valor: 'M1', etiqueta: 'M1' },
  { valor: 'M2', etiqueta: 'M2' },
] as const;
type NivelPaes = (typeof FILTROS)[number]['valor'];

/** Igual que la web: M1 = lecciones M1 + bonus; M2 = M1 + M2 + bonus (el temario M2 incluye el de M1). */
const NIVELES_VISIBLES: Record<NivelPaes, string[]> = {
  M1: ['M1', 'bonus'],
  M2: ['M1', 'M2', 'bonus'],
};

/** Lecciones base que en la app se presentan como etapa de Nivelación (sin tocar la BD). */
const IDS_NIVELACION = new Set([1, 20, 21, 29]);

/** Prioridad de orden en la app: Nivelación → M1 → M2 → Práctica mixta (bonus). */
function prioridadNivel(l: LeccionResumen): number {
  if (IDS_NIVELACION.has(l.id)) return 0;
  if (l.nivel === 'M1') return 1;
  if (l.nivel === 'M2') return 2;
  return 3;
}

/** Etiqueta de etapa visible en los carteles de madera del mapa. */
function etiquetaEtapaMovil(l: LeccionResumen): LeccionResumen['etapa'] {
  if (l.nivel === 'M2') return 'Avanzado';
  if (l.nivel === 'bonus') return 'Bonus';
  return l.etapa;
}

export default function RutaScreen() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;
  return <Ruta />;
}

function Ruta() {
  const insets = useSafeAreaInsets();
  const [lecciones, setLecciones] = useState<LeccionResumen[] | null>(null);
  // Estado de la «Prueba del eje» de cada eje (desbloqueo e insignia ganada)
  const [insignias, setInsignias] = useState<InsigniaEje[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [nivel, setNivel] = useState<NivelPaes>('M1');

  // Recupera el último nivel elegido (M1/M2) y lo guarda cada vez que cambia
  useEffect(() => {
    getNivelRuta().then((guardado) => guardado && setNivel(guardado));
  }, []);
  const elegirNivel = (n: NivelPaes) => {
    setNivel(n);
    setNivelRuta(n);
  };
  // Eje elegido; null = el primero con lecciones pendientes
  const [elegido, setElegido] = useState<string | null>(null);
  const scroll = useRef<ScrollView>(null);
  const yCamino = useRef(0);

  // Se recarga al volver de una lección para reflejar lo que acabas de completar
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      cargarInsignias()
        .then((r) => activo && setInsignias(r))
        .catch(() => undefined);
      cargarLecciones()
        .then((r) => {
          if (!activo) return;
          setLecciones(r);
          setError(null);
        })
        .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar las lecciones.'));
      return () => {
        activo = false;
      };
    }, [])
  );

  // Ordena M1 antes que M2 solo en la app móvil (sin modificar el campo `orden` de la BD)
  const ordenadas = useMemo(() => {
    return (lecciones ?? [])
      .filter((l) => NIVELES_VISIBLES[nivel].includes(l.nivel ?? ''))
      .slice()
      .sort((a, b) => prioridadNivel(a) - prioridadNivel(b) || a.orden - b.orden || a.id - b.id)
      .map((l) => ({ ...l, etapa: etiquetaEtapaMovil(l) }));
  }, [lecciones, nivel]);

  const delEje = (eje: string) => ordenadas.filter((l) => l.eje === eje);
  const primeroPendiente = EJES.find((e) => delEje(e.eje).some((l) => !l.completada))?.eje ?? EJES[0].eje;
  const ejeActual = elegido ?? primeroPendiente;
  const color = COLOR_EJE[ejeActual] ?? COLOR_EJE_DEFECTO;
  const delActual = delEje(ejeActual);
  // El progreso no cuenta las bonus (igual que la web)
  const progresoActual = delActual.filter((l) => l.nivel !== 'bonus');
  const hechasActual = progresoActual.filter((l) => l.completada).length;
  const porcentaje = progresoActual.length > 0 ? Math.round((hechasActual / progresoActual.length) * 100) : 0;
  const leccionActual = delActual.find((l) => !l.completada);

  const abrir = (id: number) => router.push({ pathname: '/ruta/leccion', params: { id: String(id) } });
  const insigniaActual = insignias.find((i) => i.nombre === ejeActual);
  const abrirPrueba = () =>
    insigniaActual && router.push({ pathname: '/ruta/prueba-eje', params: { eje: insigniaActual.eje, nombre: insigniaActual.nombre } });

  const irAActual = useCallback((y: number) => {
    setTimeout(() => {
      scroll.current?.scrollTo({ y: Math.max(0, yCamino.current + y - 220), animated: true });
    }, 250);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CabeceraPantalla titulo="Ruta de aprendizaje" icono="map" color="#a78bfa" />

      {error && !lecciones ? (
        <View style={styles.centro}>
          <Text style={styles.mensaje}>{error}</Text>
        </View>
      ) : !lecciones ? (
        <View style={styles.centro}>
          <ActivityIndicator color="#a78bfa" />
        </View>
      ) : (
        <ScrollView
          ref={scroll}
          contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
          showsVerticalScrollIndicator={false}>
          {/* Barra superior «Tu progreso» inspirada en el mockup */}
          <LinearGradient
            colors={['rgba(49,46,129,0.55)', 'rgba(15,23,42,0.92)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.progresoCard}>
            <View style={styles.progresoIcono}>
              <Ionicons name="locate" size={20} color="#c4b5fd" />
            </View>
            <View style={{ flex: 1, gap: 5 }}>
              <View style={styles.progresoTextoFila}>
                <Text style={styles.progresoTitulo}>Tu progreso</Text>
                <Text style={styles.progresoSub}>
                  {hechasActual} de {progresoActual.length} lecciones
                </Text>
              </View>
              <View style={styles.progresoBarra}>
                <LinearGradient
                  colors={['#a855f7', color]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progresoRelleno, { width: `${Math.max(4, porcentaje)}%` }]}
                />
              </View>
            </View>
            <View style={styles.trofeoPill}>
              <Ionicons name="trophy" size={14} color="#fbbf24" />
              <Text style={styles.trofeoTexto}>{porcentaje}%</Text>
            </View>
          </LinearGradient>

          <Pressable accessibilityRole="button" onPress={() => router.push('/ruta/podio' as Href)} style={styles.podioBoton}>
            <Ionicons name="trophy-outline" size={18} color="#e7c675" />
            <Text style={styles.progresoTitulo}>Podio de la ruta</Text>
            <Ionicons name="chevron-forward" size={16} color="#c4b5fd" />
          </Pressable>

          {/* Selector compacto de ejes */}
          <View style={styles.grupoControl}>
            <Text style={styles.filtroEtiqueta}>Eje de estudio</Text>
            <View style={styles.ejes}>
              {EJES.map(({ eje, corto }) => {
                const ls = delEje(eje);
                const hechas = ls.filter((l) => l.completada).length;
                const c = COLOR_EJE[eje] ?? COLOR_EJE_DEFECTO;
                const activo = eje === ejeActual;
                return (
                  <Pressable
                    key={eje}
                    disabled={ls.length === 0}
                    onPress={() => setElegido(eje)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: activo, disabled: ls.length === 0 }}
                    style={[
                      styles.eje,
                      { borderColor: activo ? c : colors.border, backgroundColor: activo ? `${c}26` : colors.surface },
                      ls.length === 0 && { opacity: 0.4 },
                    ]}>
                    <Ionicons name={ICONO_EJE[eje] ?? 'book-outline'} size={20} color={c} />
                    <Text style={[styles.ejeNombre, activo && { color: '#ffffff' }]} numberOfLines={1}>
                      {corto}
                    </Text>
                    <Text style={[styles.ejeProgreso, { color: activo ? c : colors.textMuted }]}>
                      {hechas}/{ls.length}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Filtro M1 / M2 */}
          <View style={styles.grupoControl}>
            <Text style={styles.filtroEtiqueta}>Nivel PAES</Text>
            <View style={styles.filtro}>
              {FILTROS.map((f) => {
                const activo = nivel === f.valor;
                return (
                  <Pressable
                    key={f.etiqueta}
                    onPress={() => elegirNivel(f.valor)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: activo }}
                    style={[styles.filtroOpcion, activo && styles.filtroActivo]}>
                    <Text style={[styles.filtroTexto, activo && { color: '#ffffff' }]}>{f.etiqueta}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Mapa escénico */}
          <View onLayout={(e) => (yCamino.current = e.nativeEvent.layout.y)}>
            {delActual.length === 0 ? (
              <Text style={[styles.mensaje, { marginTop: Spacing.four }]}>No hay lecciones de este nivel.</Text>
            ) : (
              <Camino
                key={`${ejeActual}-${nivel}`}
                lecciones={delActual}
                color={color}
                onAbrir={abrir}
                onActual={irAActual}
                meta={
                  insigniaActual
                    ? { eje: insigniaActual.eje, completo: insigniaActual.completo, metal: insigniaActual.metal, mejorPuntaje: insigniaActual.mejor_puntaje }
                    : undefined
                }
                onMeta={abrirPrueba}
              />
            )}
          </View>

          {/* Tarjeta inferior «Próximo logro» */}
          <Pressable
            disabled={!leccionActual}
            onPress={() => leccionActual && abrir(leccionActual.id)}
            style={({ pressed }) => [pressed && { opacity: 0.88 }]}>
            <LinearGradient
              colors={['rgba(49,46,129,0.50)', 'rgba(15,23,42,0.92)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logroCard}>
              <Ionicons name="flash" size={24} color="#fbbf24" />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.logroTitulo}>Próximo logro</Text>
                <Text style={styles.logroSub} numberOfLines={1}>
                  {leccionActual
                    ? `Completa el módulo ${leccionActual.etapa}`
                    : `¡Completaste todo ${ejeActual}!`}
                </Text>
              </View>
              <View style={styles.xpPill}>
                <Ionicons name="diamond" size={14} color="#c084fc" />
                <Text style={styles.xpTexto}>+50 XP</Text>
              </View>
            </LinearGradient>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  podioBoton: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, backgroundColor: '#1d2339' },
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three, paddingTop: Spacing.two, gap: Spacing.three },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  mensaje: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  grupoControl: { gap: 7 },
  progresoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.38)',
  },
  progresoIcono: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139,92,246,0.22)',
  },
  progresoTextoFila: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 6 },
  progresoTitulo: { color: '#ffffff', fontSize: 13.5, fontWeight: '800' },
  progresoSub: { color: colors.textMuted, fontSize: 11.5, fontWeight: '600' },
  progresoBarra: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
  },
  progresoRelleno: { height: 8, borderRadius: 4 },
  filtroEtiqueta: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  trofeoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(15,23,42,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.35)',
  },
  trofeoTexto: { color: '#ffffff', fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  ejes: { flexDirection: 'row', gap: 8 },
  eje: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 10,
    paddingHorizontal: 3,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  ejeNombre: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  ejeProgreso: { fontSize: 11.5, fontWeight: '800' },
  filtro: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filtroOpcion: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 9 },
  filtroActivo: { backgroundColor: '#6366f1' },
  filtroTexto: { color: colors.textSecondary, fontSize: 13.5, fontWeight: '700' },
  logroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.38)',
  },
  logroTitulo: { color: '#ffffff', fontSize: 14.5, fontWeight: '800' },
  logroSub: { color: colors.textSecondary, fontSize: 12.5 },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: 'rgba(139,92,246,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(192,132,252,0.45)',
  },
  xpTexto: { color: '#f3e8ff', fontSize: 12.5, fontWeight: '800' },
});
