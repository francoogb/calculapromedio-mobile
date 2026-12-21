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
import { TarjetaLista } from '@/components/tarjeta-lista';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { type Dificultad, type Nivel } from '@/lib/banco';
import { cargarTemasTutor, type TemasTutor } from '@/lib/ejercicio-tutor';
import { estiloEje } from '@/lib/estilo-eje';
import { colorTema, signoTema } from '@/lib/signos-tema';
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

const PASOS: { icono: keyof typeof Ionicons.glyphMap; color: string; titulo: string; texto: string }[] = [
  {
    icono: 'options',
    color: '#93c5fd',
    titulo: 'Elige nivel y dificultad',
    texto: 'M1 o M2, y fácil, medio o difícil. Los temas son los del temario oficial de la PAES.',
  },
  {
    icono: 'flash',
    color: '#86efac',
    titulo: 'Practica con los ejercicios listos',
    texto: 'Abre un tema y responde. Los ejercicios guardados llegan al instante y no gastan consultas.',
  },
  {
    icono: 'color-wand',
    color: '#f0abfc',
    titulo: 'Pide uno nuevo al Tutor',
    texto: 'Cuando se acaben, el Tutor crea otro, lo revisa dos veces y te explica la solución paso a paso.',
  },
];

/** Explica qué se puede hacer en la pantalla; se puede plegar. */
function ComoFunciona() {
  const [abierto, setAbierto] = useState(false);
  return (
    <View style={styles.como}>
      <Pressable
        onPress={() => setAbierto((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        style={styles.comoCabecera}>
        <Ionicons name="help-circle" size={20} color="#c4b5fd" />
        <Text style={styles.comoTitulo}>¿Cómo funciona?</Text>
        <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
      </Pressable>
      {abierto && (
        <View style={{ gap: 12 }}>
          {PASOS.map((p, i) => (
            <View key={p.titulo} style={styles.paso}>
              <View style={[styles.pasoIcono, { backgroundColor: `${p.color}22`, borderColor: `${p.color}66` }]}>
                <Ionicons name={p.icono} size={18} color={p.color} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.pasoTitulo}>
                  {i + 1}. {p.titulo}
                </Text>
                <Text style={styles.pasoTexto}>{p.texto}</Text>
              </View>
            </View>
          ))}
          <View style={styles.comoNota}>
            <Ionicons name="flag-outline" size={14} color={colors.textMuted} />
            <Text style={styles.comoNotaTexto}>¿Ves un error en un ejercicio? Avísanos desde el mismo ejercicio.</Text>
          </View>
        </View>
      )}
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
  // Al volver de un ejercicio se recargan los «listos» de cada tema
  const [recarga, setRecarga] = useState(0);
  // Los ejes parten cerrados; al tocar uno se muestran sus temas
  const [ejeAbierto, setEjeAbierto] = useState<string | null>(null);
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
          <View style={{ flex: 1, gap: 10 }}>
            <View style={styles.resumenPastilla}>
              <Ionicons name="sparkles" size={12} color="#f5d0fe" />
              <Text style={styles.resumenEtiqueta}>
                Ejercicios del Tutor{nivel ? ` · ${nivel}` : ''} · {DIFICULTADES.find((d) => d.id === dificultad)?.label}
              </Text>
            </View>
            <View style={styles.resumenCifra}>
              <Text style={styles.resumenTitulo}>{temas ? listos : '—'}</Text>
              <Text style={styles.resumenUnidad}>{listos === 1 ? 'ejercicio listo' : 'ejercicios listos'}</Text>
            </View>
            <View style={styles.resumenDatos}>
              <View style={styles.resumenDato}>
                <Ionicons name="flash" size={14} color="#86efac" />
                <Text style={styles.resumenDatoTexto}>Al instante, sin gastar consultas</Text>
              </View>
              <View style={styles.resumenDato}>
                <Ionicons name="color-wand" size={14} color="#f0abfc" />
                <Text style={styles.resumenDatoTexto}>
                  {temas
                    ? `Puedes crear ${temas.restantes} ${temas.restantes === 1 ? 'nuevo' : 'nuevos'} hoy`
                    : 'Cargando…'}
                </Text>
              </View>
            </View>
          </View>
          {temas && (
            <View style={styles.resumenAnillo}>
              <AnilloProgreso porcentaje={cobertura} tamano={64} grosor={5} color="#e879f9" />
              <Text style={styles.resumenAnilloTexto}>del temario</Text>
            </View>
          )}
        </LinearGradient>

        <ComoFunciona />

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
              <Text style={styles.seccionTitulo}>Elige un eje y un tema</Text>
              <Text style={styles.ayuda}>Toca un eje para ver sus temas. La barra muestra cuántos ejercicios hay listos.</Text>
            </View>
            {temas.ejes.map((eje) => {
              const abierto = ejeAbierto === eje.eje;
              const { glifo: glifoEje, tono: tonoEje } = estiloEje(eje.eje);
              const icono = 'book-outline' as const;
              const lista = eje.unidades.flatMap((u) => u.conocimientos);
              const listosEje = lista.reduce((n, c) => n + Math.min(c.disponibles[dificultad], tope), 0);
              const pct = lista.length > 0 && tope > 0 ? (listosEje / (lista.length * tope)) * 100 : 0;
              const unidades = eje.unidades.map((u) => u.nombre);
              return (
                <View key={eje.eje} style={{ gap: 10 }}>
                  <TarjetaLista
                    titulo={eje.eje}
                    desc={
                      unidades.slice(0, 3).join(' · ') +
                      (unidades.length > 3 ? ` y ${unidades.length - 3} más` : '')
                    }
                    icono={icono}
                    glifo={glifoEje}
                    tono={tonoEje}
                    etiqueta={
                      abierto
                        ? 'Elige un tema'
                        : `${lista.length} ${lista.length === 1 ? 'tema' : 'temas'} · ${unidades.length} ${unidades.length === 1 ? 'unidad' : 'unidades'}`
                    }
                    desplegada={abierto}
                    onPress={() => setEjeAbierto(abierto ? null : eje.eje)}>
                    <View style={styles.avanceFila}>
                      <View style={[styles.barra, styles.barraTema]}>
                        <LinearGradient
                          colors={[tonoEje.claro, tonoEje.base]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={{ height: '100%', width: `${Math.min(100, Math.max(pct, listosEje > 0 ? 4 : 0))}%` }}
                        />
                      </View>
                      <Text style={[styles.avanceTexto, styles.avanceEje, { color: tonoEje.claro }]}>
                        {listosEje} {listosEje === 1 ? 'listo' : 'listos'} · {Math.round(pct)} %
                      </Text>
                    </View>
                  </TarjetaLista>

                  {abierto && (
                    <View style={styles.temas}>
                      {eje.unidades.flatMap((u, iu) => {
                        // Cada unidad con su color y su símbolo, como en la Biblioteca y las Flashcards
                        const tono = colorTema(iu);
                        const glifo = signoTema(u.nombre) ?? signoTema(eje.eje);
                        return u.conocimientos.map((c) => {
                          const n = Math.min(c.disponibles[dificultad], tope);
                          const pctTema = tope > 0 ? (n / tope) * 100 : 0;
                          return (
                            <TarjetaLista
                              key={c.id}
                              titulo={c.texto.replace(/\.$/, '')}
                              desc={
                                n > 0
                                  ? `${n} ${n === 1 ? 'ejercicio listo' : 'ejercicios listos'} para practicar al instante.`
                                  : 'Aún no hay ejercicios: el Tutor crea el primero y lo revisa.'
                              }
                              icono={icono}
                              glifo={glifo}
                              tono={tono}
                              etiqueta={u.nombre}
                              onPress={() =>
                                router.push({
                                  pathname: '/ejercicio-tutor/practica',
                                  params: { tema: c.id, dificultad, titulo: c.texto, restantes: String(temas.restantes) },
                                })
                              }>
                              <View style={styles.avanceFila}>
                                <View style={[styles.barra, styles.barraTema]}>
                                  <LinearGradient
                                    colors={[tono.claro, tono.base]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={{ height: '100%', width: `${Math.max(pctTema, n > 0 ? 8 : 0)}%` }}
                                  />
                                </View>
                                <Text style={[styles.avanceTexto, { color: n > 0 ? tono.claro : colors.textMuted }]}>
                                  {n > 0 ? `${n}/${tope}` : 'Nuevo'}
                                </Text>
                              </View>
                            </TarjetaLista>
                          );
                        });
                      })}
                    </View>
                  )}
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
  resumenPastilla: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(232,121,249,0.16)',
  },
  resumenEtiqueta: { color: '#f5d0fe', fontSize: 12, fontWeight: '700' },
  resumenCifra: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  resumenUnidad: { color: colors.textSecondary, fontSize: 14, fontWeight: '700' },
  resumenDatos: { gap: 5 },
  resumenDato: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  resumenDatoTexto: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '600', flexShrink: 1 },
  resumenAnillo: { alignItems: 'center', gap: 4 },
  resumenAnilloTexto: { color: colors.textMuted, fontSize: 10.5, fontWeight: '700' },
  como: {
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.28)',
    backgroundColor: 'rgba(124,58,237,0.08)',
  },
  comoCabecera: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28 },
  comoTitulo: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '800' },
  paso: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  pasoIcono: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pasoTitulo: { color: colors.text, fontSize: 14, fontWeight: '800' },
  pasoTexto: { color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  comoNota: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 2 },
  comoNotaTexto: { flex: 1, color: colors.textMuted, fontSize: 12 },
  resumenTitulo: { color: colors.text, fontSize: 34, fontWeight: '800', letterSpacing: -0.8 },
  seccionTitulo: { color: colors.text, fontSize: 18, fontWeight: '700' },
  ayuda: { color: colors.textMuted, fontSize: 12, lineHeight: 17 },
  temas: { gap: 10, paddingLeft: 12 },
  avanceFila: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  barraTema: { flex: 1, marginTop: 0 },
  avanceTexto: { fontSize: 12, fontWeight: '800', minWidth: 38, textAlign: 'right' },
  avanceEje: { minWidth: 0 },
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
  aviso: { padding: 16, borderRadius: 12, backgroundColor: colors.surface, gap: 10, alignItems: 'flex-start' },
  avisoTexto: { color: colors.textSecondary, fontSize: 14 },
  reintentar: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#4f46e5' },
  reintentarTexto: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
});
