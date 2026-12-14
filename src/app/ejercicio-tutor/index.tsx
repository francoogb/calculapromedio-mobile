import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { AnilloProgreso } from '@/components/banco/anillo-progreso';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { CabeceraCuenta } from '@/components/cuenta/campos';
import { PaisajeZona } from '@/components/ruta/paisaje-zona';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { COLOR_EJE, COLOR_EJE_DEFECTO, ICONO_EJE, type Dificultad, type Nivel } from '@/lib/banco';
import { cargarTemasTutor, type TemasTutor } from '@/lib/ejercicio-tutor';
import { getNivelRuta } from '@/lib/storage';

const colors = Colors.dark;

type Opcion<T> = { id: T; label: string; color?: string };

const NIVELES: Opcion<Nivel>[] = [
  { id: 'M1', label: 'M1' },
  { id: 'M2', label: 'M2' },
];

const DIFICULTADES: Opcion<Dificultad>[] = [
  { id: 'facil', label: 'Fácil', color: '#16a34a' },
  { id: 'medio', label: 'Medio', color: '#d97706' },
  { id: 'dificil', label: 'Difícil', color: '#dc2626' },
];

/** Grupo de filtro (mismo diseño que el hub del banco): título arriba y control segmentado. */
function GrupoFiltro<T extends string>({
  titulo,
  opciones,
  valor,
  onCambio,
}: {
  titulo: string;
  opciones: Opcion<T>[];
  valor: T | null;
  onCambio: (id: T) => void;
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

/** Elige nivel, dificultad y un tema del temario; el Tutor arma el ejercicio. */
export default function EjercicioTutorTemas() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  const insets = useSafeAreaInsets();
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [dificultad, setDificultad] = useState<Dificultad>('facil');
  const [datos, setDatos] = useState<Partial<Record<Nivel, TemasTutor>>>({});
  const [error, setError] = useState<string | null>(null);
  const [ejeAbierto, setEjeAbierto] = useState<string | null>(null);
  // Al volver de un ejercicio se recargan los «listos» de cada tema
  const [recarga, setRecarga] = useState(0);
  useFocusEffect(useCallback(() => setRecarga((n) => n + 1), []));

  // Parte en el nivel que el estudiante eligió en la ruta de aprendizaje
  useEffect(() => {
    getNivelRuta().then((g) => setNivel(g ?? 'M1'));
  }, []);

  useEffect(() => {
    if (!usuario || !nivel) return;
    let activo = true;
    cargarTemasTutor(nivel)
      .then((r) => {
        if (!activo) return;
        setError(null);
        setDatos((d) => ({ ...d, [nivel]: r }));
      })
      .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar los temas.'));
    return () => {
      activo = false;
    };
  }, [usuario, nivel, recarga]);

  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;

  const temas = nivel ? datos[nivel] : undefined;
  const tope = temas?.tope ?? 0;
  const conocimientos = temas?.ejes.flatMap((e) => e.unidades.flatMap((u) => u.conocimientos)) ?? [];
  const listos = conocimientos.reduce((n, c) => n + Math.min(c.disponibles[dificultad], tope), 0);
  const capacidad = conocimientos.length * tope;
  const cobertura = capacidad > 0 ? Math.round((listos / capacidad) * 100) : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CabeceraCuenta titulo="Crear ejercicio con el Tutor" />

      <ScrollView
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        {/* Resumen: ejercicios listos y consultas del día (mismo diseño que el hub del banco) */}
        <LinearGradient
          colors={['#352150', '#182036', colors.surface]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.resumen}>
          <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" viewBox="0 0 360 135" preserveAspectRatio="xMaxYMax slice">
              <Circle cx={183} cy={19} r={1.2} fill="#f5d0fe" />
              <Circle cx={214} cy={36} r={0.8} fill="#e9d5ff" />
              <Circle cx={281} cy={13} r={1} fill="#f0abfc" />
              <PaisajeZona ancho={360} y={7} zona={1} espejo />
            </Svg>
            <LinearGradient
              colors={['#211a3b', 'rgba(33,26,59,0.78)', 'transparent']}
              locations={[0, 0.43, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.resumenEtiqueta}>Ejercicios del Tutor{nivel ? ` · ${nivel}` : ''}</Text>
            <Text style={styles.resumenTitulo}>{temas ? `${listos} listos` : '—'}</Text>
            <Text style={styles.resumenTexto}>
              {temas
                ? `Te ${temas.restantes === 1 ? 'queda 1 consulta' : `quedan ${temas.restantes} consultas`} hoy para crear ejercicios nuevos.`
                : 'Cargando…'}
            </Text>
          </View>
          {temas && <AnilloProgreso porcentaje={cobertura} tamano={62} grosor={5} color="#e879f9" />}
        </LinearGradient>

        {/* Filtros */}
        <View style={styles.filtros}>
          <GrupoFiltro
            titulo="Nivel PAES"
            opciones={NIVELES}
            valor={nivel}
            onCambio={(n) => {
              setNivel(n);
              setEjeAbierto(null);
            }}
          />
          <GrupoFiltro titulo="Dificultad" opciones={DIFICULTADES} valor={dificultad} onCambio={setDificultad} />
        </View>

        {error ? (
          <View style={styles.aviso}>
            <Text style={styles.avisoTexto}>{error}</Text>
            <Pressable onPress={() => setRecarga((n) => n + 1)} style={styles.reintentar}>
              <Text style={styles.reintentarTexto}>Reintentar</Text>
            </Pressable>
          </View>
        ) : !temas ? (
          <ActivityIndicator color="#e879f9" style={{ marginTop: Spacing.five }} />
        ) : (
          <View style={{ gap: 10 }}>
            <View style={{ gap: 2 }}>
              <Text style={styles.seccionTitulo}>Elige un tema</Text>
              <Text style={styles.ayuda}>
                Si el tema tiene un ejercicio listo, te llega al instante. Si no, el Tutor lo crea y lo revisa (usa 1
                consulta).
              </Text>
            </View>
            {temas.ejes.map((eje) => {
              const abierto = ejeAbierto === eje.eje;
              const color = COLOR_EJE[eje.eje] ?? COLOR_EJE_DEFECTO;
              const lista = eje.unidades.flatMap((u) => u.conocimientos);
              const listosEje = lista.reduce((n, c) => n + Math.min(c.disponibles[dificultad], tope), 0);
              const pct = lista.length > 0 && tope > 0 ? (listosEje / (lista.length * tope)) * 100 : 0;
              return (
                <View key={eje.eje} style={[styles.card, abierto && { borderColor: `${color}66` }]}>
                  <Pressable
                    onPress={() => setEjeAbierto(abierto ? null : eje.eje)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: abierto }}
                    style={({ pressed }) => [styles.cardFila, pressed && { opacity: 0.85 }]}>
                    <LinearGradient
                      colors={[`${color}47`, '#1a203a']}
                      style={[styles.cardIcono, { borderColor: `${color}80` }]}>
                      <Ionicons name={ICONO_EJE[eje.eje] ?? 'book-outline'} size={22} color={color} />
                    </LinearGradient>
                    <View style={styles.cardTexto}>
                      <Text style={styles.cardTitulo}>{eje.eje}</Text>
                      <Text style={styles.cardDesc}>
                        {lista.length} {lista.length === 1 ? 'tema' : 'temas'}
                      </Text>
                      <Text style={styles.cardDesc}>
                        {listosEje} {listosEje === 1 ? 'ejercicio listo' : 'ejercicios listos'}
                      </Text>
                      <View style={styles.barra}>
                        <View style={{ height: '100%', width: `${Math.min(100, pct)}%`, backgroundColor: color }} />
                      </View>
                    </View>
                    <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
                  </Pressable>

                  {abierto &&
                    eje.unidades.map((u) => (
                      <View key={u.id} style={{ gap: 6 }}>
                        <Text style={[styles.unidad, { color }]}>{u.nombre}</Text>
                        {u.conocimientos.map((c) => {
                          const n = c.disponibles[dificultad];
                          return (
                            <Pressable
                              key={c.id}
                              accessibilityRole="button"
                              onPress={() =>
                                router.push({
                                  pathname: '/ejercicio-tutor/practica',
                                  params: { tema: c.id, dificultad, titulo: c.texto },
                                })
                              }
                              style={({ pressed }) => [styles.tema, pressed && { opacity: 0.8 }]}>
                              <View style={{ flex: 1, gap: 6 }}>
                                <Text style={styles.temaTexto}>{c.texto}</Text>
                                <View
                                  style={[
                                    styles.pildora,
                                    { backgroundColor: n > 0 ? 'rgba(74,222,128,0.14)' : 'rgba(232,121,249,0.14)' },
                                  ]}>
                                  <Ionicons
                                    name={n > 0 ? 'checkmark-done' : 'sparkles-outline'}
                                    size={12}
                                    color={n > 0 ? '#4ade80' : '#f0abfc'}
                                  />
                                  <Text style={[styles.pildoraTexto, { color: n > 0 ? '#86efac' : '#f5d0fe' }]}>
                                    {n > 0 ? `${n} ${n === 1 ? 'listo' : 'listos'}` : 'Lo crea el Tutor'}
                                  </Text>
                                </View>
                              </View>
                              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                            </Pressable>
                          );
                        })}
                      </View>
                    ))}
                </View>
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
    minHeight: 132,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(232,121,249,0.30)',
    backgroundColor: 'rgba(168,85,247,0.10)',
  },
  resumenEtiqueta: { color: '#f5d0fe', fontSize: 13, fontWeight: '600' },
  resumenTitulo: { color: colors.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.6 },
  resumenTexto: { color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  seccionTitulo: { color: colors.text, fontSize: 18, fontWeight: '700' },
  ayuda: { color: colors.textMuted, fontSize: 12, lineHeight: 17 },
  barra: { height: 4, marginTop: 5, backgroundColor: colors.backgroundSelected, borderRadius: 2, overflow: 'hidden' },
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
  segmentado: { flexDirection: 'row', padding: 3, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)' },
  segmento: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 9 },
  segmentoTexto: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  segmentoTextoActivo: { color: '#ffffff', fontWeight: '800' },
  card: {
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardFila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardIcono: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cardTexto: { flex: 1, gap: 2 },
  cardTitulo: { color: colors.text, fontSize: 15, fontWeight: '700' },
  cardDesc: { color: colors.textMuted, fontSize: 12 },
  unidad: { fontSize: 12, fontWeight: '800', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.4 },
  tema: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  temaTexto: { color: colors.text, fontSize: 14, lineHeight: 20 },
  pildora: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pildoraTexto: { fontSize: 11, fontWeight: '700' },
  aviso: { padding: 16, borderRadius: 12, backgroundColor: colors.surface, gap: 10, alignItems: 'flex-start' },
  avisoTexto: { color: colors.textSecondary, fontSize: 14 },
  reintentar: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#4f46e5' },
  reintentarTexto: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
});
