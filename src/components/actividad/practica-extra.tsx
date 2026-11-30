import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Animated, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TecladoNumerico } from '@/components/actividad/teclado-numerico';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { generarTandaPractica, type EjercicioExtra } from '@/lib/generador-practica';

const colors = Colors.dark;
const MASCOTA = require('../../../assets/images/tutor-ia.png');
const LETRAS = ['A', 'B', 'C', 'D'];

export function PracticaExtra({
  leccionId,
  tituloLeccion,
  onSalir,
}: {
  leccionId: number;
  tituloLeccion: string;
  onSalir: () => void;
}) {
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollView>(null);
  const [ejercicios, setEjercicios] = useState<EjercicioExtra[]>(() => generarTandaPractica(leccionId));
  const [indice, setIndice] = useState(0);
  const [texto, setTexto] = useState('');
  const [elegida, setElegida] = useState<string | null>(null);
  const [acertado, setAcertado] = useState(false);
  const [falloEnEste, setFalloEnEste] = useState(false);
  const [aciertosPrimera, setAciertosPrimera] = useState(0);
  const [verMetodo, setVerMetodo] = useState(false);
  const [mensajeError, setMensajeError] = useState<string | null>(null);
  const [terminada, setTerminada] = useState(false);
  const [sacudida] = useState(() => new Animated.Value(0));

  const actual = ejercicios[indice];
  const total = ejercicios.length;

  const animarError = () => {
    sacudida.setValue(0);
    Animated.sequence([
      Animated.timing(sacudida, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(sacudida, { toValue: 8, duration: 55, useNativeDriver: true }),
      Animated.timing(sacudida, { toValue: -5, duration: 50, useNativeDriver: true }),
      Animated.timing(sacudida, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start();
  };

  const nuevaTanda = () => {
    setEjercicios(generarTandaPractica(leccionId));
    setIndice(0);
    setTexto('');
    setElegida(null);
    setAcertado(false);
    setFalloEnEste(false);
    setAciertosPrimera(0);
    setVerMetodo(false);
    setMensajeError(null);
    setTerminada(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const comprobar = () => {
    if (!actual || acertado) return;
    if (actual.tipo === 'alternativas') {
      if (!elegida) return;
      if (elegida === actual.correcta) {
        if (!falloEnEste) setAciertosPrimera((n) => n + 1);
        setAcertado(true);
        setMensajeError(null);
        setVerMetodo(false);
      } else {
        setFalloEnEste(true);
        setMensajeError('Esa no es. Revisa tu cálculo o toca «No sé» para ver cómo pensarlo.');
        animarError();
      }
      return;
    }

    const limpio = texto.trim().replace(',', '.').replace('−', '-');
    if (limpio === '' || limpio === '-') return;
    const valor = Number(limpio);
    if (!Number.isFinite(valor)) return;

    if (valor === actual.respuesta) {
      if (!falloEnEste) setAciertosPrimera((n) => n + 1);
      setAcertado(true);
      setMensajeError(null);
      setVerMetodo(false);
    } else {
      setFalloEnEste(true);
      setMensajeError('No coincide todavía. Intenta de nuevo o toca «No sé» para ver el método.');
      animarError();
    }
  };

  const siguiente = () => {
    if (indice < total - 1) {
      setIndice((i) => i + 1);
      setTexto('');
      setElegida(null);
      setAcertado(false);
      setFalloEnEste(false);
      setVerMetodo(false);
      setMensajeError(null);
      scroll.current?.scrollTo({ y: 0, animated: false });
      return;
    }
    setTerminada(true);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  if (terminada) {
    const pct = total > 0 ? Math.round((aciertosPrimera / total) * 100) : 100;
    return (
      <ScrollView
        ref={scroll}
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={MASCOTA} style={styles.mascotaGrande} resizeMode="contain" />
          <Text style={styles.heroTitulo}>¡Tanda completada!</Text>
          <Text style={styles.heroSub}>{tituloLeccion}</Text>
        </View>

        <View style={styles.resumenCard}>
          <Text style={[styles.resumenNumero, { color: pct >= 80 ? '#4ade80' : '#fbbf24' }]}>
            {aciertosPrimera}/{total}
          </Text>
          <Text style={styles.resumenTexto}>resueltos al primer intento</Text>
        </View>

        <Pressable onPress={nuevaTanda} style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1 }]}>
          <LinearGradient
            colors={['#7c3aed', '#4f46e5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.btnPrimario}>
            <Ionicons name="sparkles-outline" size={19} color="#ffffff" />
            <Text style={styles.btnPrimarioTexto}>Otra tanda de 5 nuevos</Text>
          </LinearGradient>
        </Pressable>

        <Pressable onPress={onSalir} style={({ pressed }) => [styles.btnSecundario, { opacity: pressed ? 0.8 : 1 }]}>
          <Text style={styles.btnSecundarioTexto}>Volver al resumen</Text>
        </Pressable>
      </ScrollView>
    );
  }

  if (!actual) return null;

  const puedeComprobar =
    actual.tipo === 'alternativas' ? elegida !== null : texto.trim() !== '' && texto.trim() !== '-';

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scroll}
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.cabecera}>
          <View style={styles.chip}>
            <Ionicons name="flash-outline" size={14} color="#c4b5fd" />
            <Text style={styles.chipTexto}>{actual.etiqueta}</Text>
          </View>
          <Text style={styles.contador}>
            Ejercicio {indice + 1} de {total}
          </Text>
        </View>

        <View style={styles.barraFondo}>
          <View style={[styles.barraRelleno, { width: `${((indice + (acertado ? 1 : 0)) / total) * 100}%` }]} />
        </View>

        <Text style={styles.pregunta}>{actual.pregunta}</Text>

        {actual.tipo === 'alternativas' ? (
          <Animated.View style={[styles.opciones, { transform: [{ translateX: sacudida }] }]}>
            {actual.opciones.map((op, i) => {
              const seleccionada = elegida === op;
              const ok = acertado && op === actual.correcta;
              return (
                <Pressable
                  key={op}
                  disabled={acertado}
                  onPress={() => {
                    setElegida(op);
                    setMensajeError(null);
                  }}
                  style={[
                    styles.opcion,
                    seleccionada && !acertado && styles.opcionActiva,
                    ok && styles.opcionOk,
                  ]}>
                  <View style={[styles.letra, seleccionada && styles.letraActiva, ok && styles.letraOk]}>
                    <Text style={styles.letraTexto}>{LETRAS[i] ?? ''}</Text>
                  </View>
                  <Text style={styles.opcionTexto}>{op}</Text>
                </Pressable>
              );
            })}
          </Animated.View>
        ) : (
          <Animated.View style={{ gap: 12, transform: [{ translateX: sacudida }] }}>
            <View style={[styles.display, acertado && styles.displayOk]}>
              <Text style={[styles.displayTexto, !texto && styles.displayPlaceholder]}>
                {texto ? texto.replace('-', '−') : 'Escribe tu respuesta'}
              </Text>
            </View>
            {!acertado && (
              <TecladoNumerico
                valor={texto}
                onCambio={(nuevo) => {
                  setTexto(nuevo);
                  setMensajeError(null);
                }}
                onConfirmar={comprobar}
                puedeConfirmar={puedeComprobar}
                permitirNegativo={!!actual.permitirNegativo}
              />
            )}
          </Animated.View>
        )}

        {!acertado && !verMetodo && (
          <Pressable onPress={() => setVerMetodo(true)} style={styles.btnNoSe}>
            <Ionicons name="help-circle-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.btnNoSeTexto}>No sé cómo partir</Text>
          </Pressable>
        )}

        {verMetodo && !acertado && (
          <View style={styles.burbujaFila}>
            <Image source={MASCOTA} style={styles.mascotaMini} resizeMode="contain" />
            <View style={[styles.aviso, styles.avisoMetodo]}>
              <Text style={styles.avisoTitulo}>Cómo pensarlo</Text>
              <Text style={styles.avisoTexto}>{actual.metodo}</Text>
            </View>
          </View>
        )}

        {mensajeError && !acertado && (
          <View style={styles.burbujaFila}>
            <Image source={MASCOTA} style={styles.mascotaMini} resizeMode="contain" />
            <View style={[styles.aviso, styles.avisoError]}>
              <Text style={styles.avisoTexto}>{mensajeError}</Text>
            </View>
          </View>
        )}

        {acertado && (
          <View style={styles.burbujaFila}>
            <Image source={MASCOTA} style={styles.mascotaMini} resizeMode="contain" />
            <View style={[styles.aviso, styles.avisoOk]}>
              <Text style={styles.avisoTitulo}>¡Correcto!</Text>
              <Text style={styles.avisoTexto}>{actual.explicacion}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {(actual.tipo === 'alternativas' || acertado) && (
        <View style={[styles.pie, { paddingBottom: insets.bottom + 12 }]}>
          <Pressable
            onPress={acertado ? siguiente : comprobar}
            disabled={!acertado && !puedeComprobar}
            style={({ pressed }) => [{ opacity: !acertado && !puedeComprobar ? 0.45 : pressed ? 0.88 : 1 }]}>
            <LinearGradient
              colors={acertado ? ['#22c55e', '#16a34a'] : ['#7c3aed', '#4f46e5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnPrimario}>
              <Text style={styles.btnPrimarioTexto}>
                {acertado ? (indice < total - 1 ? 'Siguiente ejercicio' : 'Ver resultado') : 'Comprobar'}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: Spacing.four, paddingTop: Spacing.three, gap: Spacing.three },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(139,92,246,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.35)',
  },
  chipTexto: { color: '#ddd6fe', fontSize: 12, fontWeight: '700' },
  contador: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  barraFondo: { height: 6, borderRadius: 999, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraRelleno: { height: '100%', borderRadius: 999, backgroundColor: '#8b5cf6' },
  pregunta: { color: colors.text, fontSize: 18, fontWeight: '700', lineHeight: 26 },
  opciones: { gap: 10 },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  opcionActiva: { borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.14)' },
  opcionOk: { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.14)' },
  letra: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  letraActiva: { backgroundColor: '#7c3aed' },
  letraOk: { backgroundColor: '#16a34a' },
  letraTexto: { color: '#ffffff', fontSize: 13, fontWeight: '800' },
  opcionTexto: { color: colors.text, fontSize: 16, fontWeight: '700', flex: 1 },
  display: {
    height: 56,
    borderRadius: 14,
    backgroundColor: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  displayOk: { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)' },
  displayTexto: { color: colors.text, fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  displayPlaceholder: { color: colors.textMuted, fontSize: 15, fontWeight: '600' },
  btnNoSe: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  btnNoSeTexto: { color: colors.textSecondary, fontSize: 13.5, fontWeight: '600' },
  burbujaFila: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  mascotaMini: { width: 38, height: 38, marginTop: 2 },
  aviso: { flex: 1, padding: 12, borderRadius: 14, borderWidth: 1, gap: 4 },
  avisoMetodo: { backgroundColor: 'rgba(99,102,241,0.12)', borderColor: 'rgba(129,140,248,0.4)' },
  avisoError: { backgroundColor: 'rgba(248,113,113,0.12)', borderColor: 'rgba(248,113,113,0.4)' },
  avisoOk: { backgroundColor: 'rgba(34,197,94,0.12)', borderColor: 'rgba(34,197,94,0.45)' },
  avisoTitulo: { color: colors.text, fontSize: 13.5, fontWeight: '800' },
  avisoTexto: { color: colors.text, fontSize: 14, lineHeight: 20 },
  pie: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.four,
    paddingTop: 10,
    backgroundColor: 'rgba(11,15,25,0.96)',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  btnPrimario: {
    height: 52,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnPrimarioTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  btnSecundario: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  btnSecundarioTexto: { color: colors.textSecondary, fontSize: 15, fontWeight: '700' },
  hero: { alignItems: 'center', gap: 6, paddingTop: Spacing.three },
  mascotaGrande: { width: 88, height: 88 },
  heroTitulo: { color: colors.text, fontSize: 24, fontWeight: '800' },
  heroSub: { color: colors.textSecondary, fontSize: 15, fontWeight: '600' },
  resumenCard: {
    alignItems: 'center',
    padding: Spacing.four,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  resumenNumero: { fontSize: 38, fontWeight: '900', fontVariant: ['tabular-nums'] },
  resumenTexto: { color: colors.textSecondary, fontSize: 14, fontWeight: '600' },
});
