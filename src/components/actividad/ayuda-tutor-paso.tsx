import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { Colors } from '@/constants/theme';
import { ApiError } from '@/lib/api';
import { preguntarTutorLeccion, type MensajeTutor } from '@/lib/tutor';
import { textoAyuda } from '@/lib/tutor-paso';

/**
 * Ayuda del Tutor IA en un paso de la ruta. Usa el tutor de lecciones (mismo cupo diario) con una
 * consulta armada por la app (`consulta`, ver `tutor-paso.ts`). Cuando el tutor no debe dar la
 * respuesta, esa regla va en la consulta y no en las instrucciones del servidor, así que la app
 * además pasa `tapar` para ocultar el resultado si el tutor lo escribe.
 */

const colors = Colors.dark;
const MASCOTA = require('../../../assets/images/tutor-ia.png');
const MAX_CONSULTAS = 2;

export function AyudaTutorPaso({
  leccionId,
  consulta,
  tapar = (t) => t,
  seguimiento = 'Sigo sin verlo. Dame una pista un poco más concreta, pero todavía sin decirme el resultado final.',
  titulo = 'Pregúntale al Tutor IA',
  subtitulo = 'Te guía sin darte el resultado',
  nota = 'El Tutor te guía, pero no te da el resultado: la cuenta final la haces tú.',
  otraVez = 'Sigo sin verlo, otra pista',
}: {
  leccionId: number;
  /** Primera consulta (se arma en el momento de pedir ayuda, con lo que el alumno lleva). */
  consulta: string;
  /** Limpia la respuesta del tutor antes de mostrarla (p. ej. tapa el resultado). */
  tapar?: (texto: string) => string;
  /** Segunda consulta, si la primera no bastó. */
  seguimiento?: string;
  titulo?: string;
  subtitulo?: string;
  nota?: string;
  otraVez?: string;
}) {
  const [mensajes, setMensajes] = useState<MensajeTutor[]>([]);
  const [respuestas, setRespuestas] = useState<string[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [restantes, setRestantes] = useState<number | null>(null);

  const pedir = async () => {
    if (cargando || respuestas.length >= MAX_CONSULTAS) return;
    const primera = respuestas.length === 0;
    const texto = primera ? consulta : seguimiento;
    setCargando(true);
    setError('');
    try {
      const r = primera
        ? await preguntarTutorLeccion({ leccionId, pregunta: texto })
        : await preguntarTutorLeccion({ leccionId, mensajes: [...mensajes, { role: 'user', content: texto }] });
      setMensajes((m) => [...m, { role: 'user', content: texto }, { role: 'assistant', content: r.explanation }]);
      setRespuestas((lista) => [...lista, tapar(textoAyuda(r.explanation))]);
      setRestantes(r.remaining);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos conectar con el Tutor. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  if (respuestas.length === 0 && !cargando && !error) {
    return (
      <Pressable
        onPress={pedir}
        style={({ pressed }) => [styles.boton, { opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
        accessibilityRole="button"
        accessibilityLabel={titulo}
        hitSlop={6}>
        <View style={styles.botonMascota}>
          <Image source={MASCOTA} style={styles.mascotaBoton} resizeMode="contain" />
        </View>
        <View style={styles.botonTextos}>
          <Text style={styles.botonTitulo}>{titulo}</Text>
          <Text style={styles.botonSub}>{subtitulo}</Text>
        </View>
        <Ionicons name="sparkles" size={16} color="#c4b5fd" />
      </Pressable>
    );
  }

  return (
    <Animated.View entering={FadeIn.duration(250).reduceMotion(ReduceMotion.System)} style={styles.tarjeta}>
      <View style={styles.cabecera}>
        <View style={styles.botonMascota}>
          <Image source={MASCOTA} style={styles.mascotaBoton} resizeMode="contain" />
        </View>
        <Text style={styles.titulo}>Tutor IA</Text>
      </View>
      {respuestas.map((t, i) => (
        <Text key={i} style={[styles.texto, i > 0 && styles.separado]}>
          {t}
        </Text>
      ))}
      {cargando && (
        <View style={styles.fila}>
          <ActivityIndicator color="#a78bfa" size="small" />
          <Text style={styles.nota}>El Tutor está pensando…</Text>
        </View>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!cargando && (respuestas.length < MAX_CONSULTAS || error) && (
        <Pressable onPress={pedir} hitSlop={8} style={styles.otra} accessibilityRole="button" accessibilityLabel={error ? 'Intentar de nuevo' : otraVez}>
          <Ionicons name="sparkles-outline" size={15} color="#c4b5fd" />
          <Text style={styles.enlace}>{error ? 'Intentar de nuevo' : otraVez}</Text>
        </Pressable>
      )}
      <Text style={styles.nota}>
        {nota}
        {restantes !== null ? ` Te quedan ${restantes} consultas hoy.` : ''}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  boton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(167,139,250,0.5)',
    backgroundColor: 'rgba(124,58,237,0.16)',
  },
  botonMascota: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(167,139,250,0.18)',
  },
  mascotaBoton: { width: 28, height: 28 },
  botonTextos: { gap: 1 },
  botonTitulo: { color: '#ede9fe', fontSize: 14.5, fontWeight: '900' },
  botonSub: { color: '#a5b4fc', fontSize: 12, fontWeight: '700' },
  tarjeta: {
    gap: 10,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(167,139,250,0.45)',
    backgroundColor: 'rgba(76,29,149,0.22)',
  },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titulo: { color: '#ddd6fe', fontSize: 15, fontWeight: '900' },
  texto: { color: colors.text, fontSize: 14.5, lineHeight: 22, fontWeight: '600' },
  separado: { paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(167,139,250,0.25)' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  otra: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.4)',
  },
  enlace: { color: '#c4b5fd', fontSize: 13.5, fontWeight: '800' },
  nota: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  error: { color: '#fca5a5', fontSize: 13, fontWeight: '700' },
});
