import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnilloProgreso } from '@/components/banco/anillo-progreso';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { CabeceraCuenta } from '@/components/cuenta/campos';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import {
  cargarEjes,
  COLOR_EJE,
  COLOR_EJE_DEFECTO,
  ICONO_EJE,
  type Dificultad,
  type EjeBanco,
  type Nivel,
} from '@/lib/banco';

const colors = Colors.dark;

type Opcion<T> = { id: T | null; label: string; color?: string };

const NIVELES: Opcion<Nivel>[] = [
  { id: null, label: 'Todos' },
  { id: 'M1', label: 'M1' },
  { id: 'M2', label: 'M2' },
];

const DIFICULTADES: Opcion<Dificultad>[] = [
  { id: null, label: 'Todas' },
  { id: 'facil', label: 'Fácil', color: '#16a34a' },
  { id: 'medio', label: 'Medio', color: '#d97706' },
  { id: 'dificil', label: 'Difícil', color: '#dc2626' },
];

/** Grupo de filtro: título arriba y un control segmentado de ancho completo. */
function GrupoFiltro<T extends string>({
  titulo,
  opciones,
  valor,
  onCambio,
}: {
  titulo: string;
  opciones: Opcion<T>[];
  valor: T | null;
  onCambio: (id: T | null) => void;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.filtroEtiqueta}>{titulo}</Text>
      <View style={styles.segmentado}>
        {opciones.map((o) => {
          const activo = o.id === valor;
          return (
            <Pressable
              key={o.label}
              onPress={() => onCambio(o.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: activo }}
              style={[styles.segmento, activo && { backgroundColor: o.color ?? '#4f46e5' }]}>
              <Text style={[styles.segmentoTexto, activo && styles.segmentoTextoActivo]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Hub del banco: tu avance y los ejes; al tocar uno empieza una tanda de práctica. */
export default function BancoScreen() {
  const insets = useSafeAreaInsets();
  const { usuario, cargando: cargandoSesion } = useSesion();
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [dificultad, setDificultad] = useState<Dificultad | null>(null);
  // Se guarda con su nivel: al cambiar el filtro, los datos viejos dejan de mostrarse solos
  const [cargados, setCargados] = useState<{ nivel: Nivel | null; datos: EjeBanco[] } | null>(null);
  const ejes = cargados && cargados.nivel === nivel ? cargados.datos : null;
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(() => {
    let activo = true;
    setError(null);
    cargarEjes(nivel)
      .then((r) => activo && setCargados({ nivel, datos: r }))
      .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar el banco.'));
    return () => {
      activo = false;
    };
  }, [nivel]);

  // Se recarga al volver de una práctica para reflejar el progreso nuevo
  useFocusEffect(
    useCallback(() => {
      if (!usuario) return;
      return cargar();
    }, [usuario, cargar])
  );

  if (!cargandoSesion && !usuario) return <RequiereCuenta />;

  const empezar = (eje: string) =>
    router.push({
      pathname: '/banco/practica',
      params: { eje, ...(nivel ? { nivel } : {}), ...(dificultad ? { dificultad } : {}) },
    });

  // Con el filtro de dificultad, cada eje cuenta solo sus preguntas de esa dificultad
  const cantidad = (e: EjeBanco) => (dificultad ? e.dificultad[dificultad] : e.total);

  const totalPreguntas = ejes?.reduce((s, e) => s + e.total, 0) ?? 0;
  const resueltas = ejes?.reduce((s, e) => s + e.respondidas, 0) ?? 0;
  const correctas = ejes?.reduce((s, e) => s + e.correctas, 0) ?? 0;
  const avance = totalPreguntas > 0 ? Math.round((resueltas / totalPreguntas) * 100) : 0;
  const aciertos = resueltas > 0 ? Math.round((correctas / resueltas) * 100) : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CabeceraCuenta titulo="Banco de ejercicios" />

      <ScrollView
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        {/* Resumen de avance */}
        <View style={styles.resumen}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.resumenTitulo}>
              {ejes ? `${resueltas} de ${totalPreguntas} resueltas` : 'Tu avance'}
            </Text>
            <Text style={styles.resumenTexto}>
              {!ejes
                ? 'Cargando…'
                : resueltas > 0
                  ? `${aciertos}% de aciertos`
                  : 'Elige un eje para empezar tu primera tanda.'}
            </Text>
          </View>
          <AnilloProgreso porcentaje={avance} tamano={56} grosor={5} />
        </View>

        {/* Filtros */}
        <View style={styles.filtros}>
          <GrupoFiltro titulo="Nivel PAES" opciones={NIVELES} valor={nivel} onCambio={setNivel} />
          <GrupoFiltro titulo="Dificultad" opciones={DIFICULTADES} valor={dificultad} onCambio={setDificultad} />
        </View>

        {error ? (
          <View style={styles.aviso}>
            <Text style={styles.avisoTexto}>{error}</Text>
            <Pressable onPress={cargar} style={styles.reintentar}>
              <Text style={styles.reintentarTexto}>Reintentar</Text>
            </Pressable>
          </View>
        ) : !ejes ? (
          <ActivityIndicator color="#a78bfa" style={{ marginTop: Spacing.five }} />
        ) : (
          <View style={{ gap: 10 }}>
            {ejes.map((e) => {
              const n = cantidad(e);
              const pct = e.total > 0 ? (e.respondidas / e.total) * 100 : 0;
              const color = COLOR_EJE[e.eje] ?? COLOR_EJE_DEFECTO;
              return (
                <Pressable
                  key={e.eje}
                  disabled={n === 0}
                  onPress={() => empezar(e.eje)}
                  style={({ pressed }) => [
                    styles.card,
                    { borderColor: `${color}59`, opacity: n === 0 ? 0.5 : pressed ? 0.85 : 1 },
                  ]}>
                  <View style={[styles.cardIcono, { backgroundColor: `${color}2e`, borderColor: `${color}59` }]}>
                    <Ionicons name={ICONO_EJE[e.eje] ?? 'book-outline'} size={22} color={color} />
                  </View>
                  <View style={styles.cardTexto}>
                    <Text style={styles.cardTitulo}>{e.eje}</Text>
                    <Text style={styles.cardDesc}>
                      {n} {n === 1 ? 'pregunta' : 'preguntas'}
                    </Text>
                    <Text style={styles.cardDesc}>
                      {e.respondidas} resueltas
                      {e.respondidas > 0 ? ` · ${e.correctas} correctas` : ''}
                    </Text>
                  </View>
                  <AnilloProgreso porcentaje={pct} color={color} />
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.four, paddingTop: Spacing.three, gap: Spacing.three },
  resumen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.30)',
    backgroundColor: 'rgba(99,102,241,0.10)',
  },
  resumenTitulo: { color: colors.text, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  resumenTexto: { color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  filtros: {
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filtroEtiqueta: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  segmentado: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  segmento: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 9 },
  segmentoTexto: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  segmentoTextoActivo: { color: '#ffffff', fontWeight: '800' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardIcono: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cardTexto: { flex: 1, gap: 2 },
  cardTitulo: { color: colors.text, fontSize: 15, fontWeight: '700' },
  cardDesc: { color: colors.textMuted, fontSize: 12 },
  aviso: { padding: 16, borderRadius: 12, backgroundColor: colors.surface, gap: 10, alignItems: 'flex-start' },
  avisoTexto: { color: colors.textSecondary, fontSize: 14 },
  reintentar: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#4f46e5' },
  reintentarTexto: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
});
