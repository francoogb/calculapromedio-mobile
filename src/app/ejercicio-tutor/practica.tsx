import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CabeceraPantalla } from '@/components/banco/cabecera-pantalla';
import { HtmlWebView } from '@/components/banco/html-webview';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { CargandoEjercicio } from '@/components/ejercicio-tutor/cargando-ejercicio';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import type { Dificultad } from '@/lib/banco';
import {
  MOTIVOS_REPORTE,
  pedirEjercicio,
  reportarEjercicio,
  responderEjercicio,
  type EntregaEjercicio,
  type MotivoReporte,
  type RespuestaTutor,
} from '@/lib/ejercicio-tutor';

const colors = Colors.dark;
const ACENTO = '#e879f9';
const LETRAS = ['A', 'B', 'C', 'D'];
const ETIQUETA_DIFICULTAD: Record<string, string> = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' };
const COLOR_DIFICULTAD: Record<string, string> = { facil: '#22c55e', medio: '#fbbf24', dificil: '#f87171' };

/** Un ejercicio del Tutor a la vez; «Otro ejercicio» pide el siguiente del mismo tema. */
export default function EjercicioTutorPractica() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  const { tema, dificultad, titulo } = useLocalSearchParams<{ tema: string; dificultad: Dificultad; titulo?: string }>();
  // Cambiar la key pide un ejercicio nuevo
  const [ronda, setRonda] = useState(0);
  const [marcador, setMarcador] = useState({ correctas: 0, total: 0 });

  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CabeceraPantalla
        titulo="Ejercicio del Tutor"
        icono="sparkles"
        color={ACENTO}
        accion={
          marcador.total > 0 ? (
            <Text style={styles.marcador}>
              {marcador.correctas}/{marcador.total}
            </Text>
          ) : undefined
        }
      />
      <Ejercicio
        key={ronda}
        tema={tema}
        dificultad={dificultad}
        titulo={titulo}
        onRespondida={(ok) => setMarcador((m) => ({ correctas: m.correctas + (ok ? 1 : 0), total: m.total + 1 }))}
        onOtro={() => setRonda((n) => n + 1)}
      />
    </View>
  );
}

function Ejercicio({
  tema,
  dificultad,
  titulo,
  onRespondida,
  onOtro,
}: {
  tema: string;
  dificultad: Dificultad;
  titulo?: string;
  onRespondida: (ok: boolean) => void;
  onOtro: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [entrega, setEntrega] = useState<EntregaEjercicio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elegida, setElegida] = useState<number | null>(null);
  const [resultado, setResultado] = useState<RespuestaTutor | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [verSolucion, setVerSolucion] = useState(true);
  const [reporteAbierto, setReporteAbierto] = useState(false);
  const [reportado, setReportado] = useState(false);
  const scroll = useRef<ScrollView>(null);

  useEffect(() => {
    let activo = true;
    pedirEjercicio(tema, dificultad)
      .then((r) => activo && setEntrega(r))
      .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos traer el ejercicio.'));
    return () => {
      activo = false;
    };
  }, [tema, dificultad]);

  const confirmar = async () => {
    if (!entrega || elegida === null || resultado || enviando) return;
    setEnviando(true);
    setError(null);
    try {
      const r = await responderEjercicio(entrega.ejercicio.id, elegida);
      setResultado(r);
      onRespondida(r.is_correct);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos guardar tu respuesta.');
    } finally {
      setEnviando(false);
    }
  };

  if (!entrega && !error) return <CargandoEjercicio tema={titulo} />;

  if (!entrega) {
    return (
      <View style={styles.centro}>
        <Ionicons name="alert-circle-outline" size={40} color="#fca5a5" />
        <Text style={styles.mensaje}>{error}</Text>
        <Pressable onPress={onOtro} style={styles.botonPrimario}>
          <Text style={styles.botonPrimarioTexto}>Intentar de nuevo</Text>
        </Pressable>
      </View>
    );
  }

  const ej = entrega.ejercicio;
  const ok = !!resultado?.is_correct;
  const indiceCorrecta = resultado ? ej.alternativas.findIndex((a) => a.id === resultado.correct_option_id) : -1;

  const estiloAlternativa = (id: number) => {
    if (!resultado) return id === elegida ? styles.altElegida : null;
    if (id === resultado.correct_option_id) return styles.altCorrecta;
    if (id === elegida) return styles.altIncorrecta;
    return null;
  };

  return (
    <>
      <ScrollView
        ref={scroll}
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + 110 }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hoja}>
          <LinearGradient colors={['#3b1f4e', '#19243b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hojaCabecera}>
            <Text style={styles.hojaTema} numberOfLines={2}>
              {ej.tema ?? titulo}
            </Text>
            <View style={styles.filaEtiquetas}>
              <Text
                style={[
                  styles.etiqueta,
                  { color: COLOR_DIFICULTAD[ej.dificultad], backgroundColor: `${COLOR_DIFICULTAD[ej.dificultad]}26` },
                ]}>
                {ETIQUETA_DIFICULTAD[ej.dificultad]}
              </Text>
              {entrega.nuevo && (
                <Text style={[styles.etiqueta, { color: ACENTO, backgroundColor: `${ACENTO}26` }]}>Recién creado</Text>
              )}
              {entrega.repetido && (
                <Text style={[styles.etiqueta, { color: '#93c5fd', backgroundColor: 'rgba(147,197,253,0.15)' }]}>
                  Repaso
                </Text>
              )}
            </View>
          </LinearGradient>
          <View style={styles.cuerpo}>
            <HtmlWebView key={`p-${ej.id}`} tema="pregunta" html={ej.enunciado_html} />
          </View>
        </View>

        {entrega.repetido && !resultado && (
          <Text style={styles.nota}>
            Ya respondiste todos los ejercicios de este tema y dificultad. Este es un repaso de uno que viste antes.
          </Text>
        )}

        <View style={{ gap: 10 }}>
          {ej.alternativas.map((a, i) => (
            <Pressable
              key={a.id}
              disabled={!!resultado || enviando}
              accessibilityRole="radio"
              accessibilityState={{ checked: elegida === a.id, disabled: !!resultado || enviando }}
              accessibilityLabel={`${LETRAS[i]}. ${a.texto}${resultado && a.id === resultado.correct_option_id ? ', respuesta correcta' : ''}`}
              onPress={() => setElegida(a.id)}
              style={({ pressed }) => [styles.alternativa, estiloAlternativa(a.id), pressed && { opacity: 0.85 }]}>
              <View
                style={[
                  styles.letra,
                  !resultado && a.id === elegida && { backgroundColor: '#6366f1' },
                  resultado && a.id === resultado.correct_option_id && { backgroundColor: '#16a34a' },
                  resultado && a.id === elegida && !resultado.is_correct && { backgroundColor: '#dc2626' },
                ]}>
                <Text style={styles.letraTexto}>{LETRAS[i]}</Text>
              </View>
              <Text style={styles.altTexto}>{a.texto}</Text>
              {resultado && a.id === resultado.correct_option_id ? (
                <Ionicons name="checkmark-circle" size={28} color="#22c55e" />
              ) : resultado && a.id === elegida ? (
                <Ionicons name="close-circle" size={28} color="#ef4444" />
              ) : (
                <Ionicons
                  name={!resultado && a.id === elegida ? 'radio-button-on' : 'radio-button-off'}
                  size={24}
                  color={!resultado && a.id === elegida ? '#a78bfa' : colors.textMuted}
                />
              )}
            </Pressable>
          ))}
        </View>

        {error && <Text style={[styles.mensaje, { color: '#fca5a5' }]}>{error}</Text>}

        {resultado && (
          <View style={{ gap: 12 }}>
            <View style={[styles.feedback, ok ? styles.feedbackOk : styles.feedbackError]}>
              <View style={[styles.feedbackIcono, { backgroundColor: ok ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)' }]}>
                <Ionicons name={ok ? 'checkmark' : 'close'} size={26} color={ok ? '#4ade80' : '#f87171'} />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.feedbackTitulo}>{ok ? '¡Correcto!' : 'Incorrecta'}</Text>
                {!ok && resultado.error_elegida && (
                  <Text style={styles.feedbackTexto}>Error frecuente: {resultado.error_elegida}</Text>
                )}
                {indiceCorrecta >= 0 && (
                  <View style={[styles.pildora, ok ? styles.pildoraOk : styles.pildoraError]}>
                    <Text style={styles.pildoraTexto}>
                      Respuesta correcta: {LETRAS[indiceCorrecta]} · {ej.alternativas[indiceCorrecta].texto}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {resultado.idea_clave && (
              <View style={styles.ideaClave}>
                <Ionicons name="bulb-outline" size={20} color="#fbbf24" />
                <Text style={styles.ideaClaveTexto}>{resultado.idea_clave}</Text>
              </View>
            )}

            {!!resultado.solucion_html && (
              <View style={styles.explicacion}>
                <Pressable onPress={() => setVerSolucion((v) => !v)} style={styles.explicacionCabecera}>
                  <Ionicons name="book-outline" size={20} color="#c4b5fd" />
                  <Text style={styles.explicacionTitulo}>Explicación paso a paso</Text>
                  <Ionicons name={verSolucion ? 'chevron-up' : 'chevron-down'} size={20} color="#c4b5fd" />
                </Pressable>
                {verSolucion && (
                  <View style={styles.explicacionCuerpo}>
                    <HtmlWebView key={`e-${ej.id}`} html={resultado.solucion_html} tema="oscuro" />
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        {reportado ? (
          <Text style={styles.nota}>Gracias por avisar. Revisaremos este ejercicio.</Text>
        ) : (
          <Pressable onPress={() => setReporteAbierto(true)} style={styles.enlaceReporte} hitSlop={8}>
            <Ionicons name="flag-outline" size={16} color={colors.textMuted} />
            <Text style={styles.enlaceReporteTexto}>¿Ves un error en este ejercicio? Avísanos</Text>
          </Pressable>
        )}
      </ScrollView>

      <View style={[styles.barraInferior, { paddingBottom: insets.bottom + 10 }]}>
        <BotonDegradado
          etiqueta={resultado ? 'Otro ejercicio' : 'Confirmar respuesta'}
          onPress={resultado ? onOtro : confirmar}
          deshabilitado={!resultado && elegida === null}
          cargando={enviando}
          ayuda="Selecciona una alternativa"
        />
      </View>

      <Reporte
        visible={reporteAbierto}
        onCerrar={() => setReporteAbierto(false)}
        onEnviar={async (motivo, comentario) => {
          await reportarEjercicio(ej.id, motivo, comentario);
          setReportado(true);
          setReporteAbierto(false);
        }}
      />
    </>
  );
}

function Reporte({
  visible,
  onCerrar,
  onEnviar,
}: {
  visible: boolean;
  onCerrar: () => void;
  onEnviar: (motivo: MotivoReporte, comentario: string) => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const [motivo, setMotivo] = useState<MotivoReporte | null>(null);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enviar = async () => {
    if (!motivo || enviando) return;
    setEnviando(true);
    setError(null);
    try {
      await onEnviar(motivo, comentario.trim());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos enviar el reporte.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <Pressable style={styles.velo} onPress={onCerrar} />
      <View style={[styles.hojaReporte, { paddingBottom: insets.bottom + Spacing.three }]}>
        <Text style={styles.reporteTitulo}>¿Qué problema tiene?</Text>
        {MOTIVOS_REPORTE.map((m) => (
          <Pressable
            key={m.valor}
            onPress={() => setMotivo(m.valor)}
            accessibilityRole="radio"
            accessibilityState={{ checked: motivo === m.valor }}
            style={[styles.opcionReporte, motivo === m.valor && styles.altElegida]}>
            <Ionicons
              name={motivo === m.valor ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={motivo === m.valor ? '#a78bfa' : colors.textMuted}
            />
            <Text style={styles.altTexto}>{m.etiqueta}</Text>
          </Pressable>
        ))}
        <TextInput
          value={comentario}
          onChangeText={setComentario}
          placeholder="Cuéntanos más (opcional)"
          placeholderTextColor={colors.textMuted}
          maxLength={500}
          multiline
          style={styles.comentario}
        />
        {error && <Text style={[styles.mensaje, { color: '#fca5a5' }]}>{error}</Text>}
        <BotonDegradado
          etiqueta="Enviar reporte"
          onPress={enviar}
          deshabilitado={!motivo}
          cargando={enviando}
          ayuda="Elige un motivo"
        />
      </View>
    </Modal>
  );
}

function BotonDegradado({
  etiqueta,
  onPress,
  deshabilitado = false,
  cargando = false,
  ayuda,
}: {
  etiqueta: string;
  onPress: () => void;
  deshabilitado?: boolean;
  cargando?: boolean;
  ayuda?: string;
}) {
  return (
    <Pressable
      disabled={deshabilitado || cargando}
      onPress={onPress}
      style={({ pressed }) => [styles.botonGrande, { opacity: pressed ? 0.9 : 1 }]}>
      <LinearGradient
        colors={deshabilitado ? ['rgba(124,58,237,0.16)', 'rgba(79,70,229,0.16)'] : ['#7c3aed', '#4f46e5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.botonGrandeFondo}>
        {cargando ? (
          <ActivityIndicator color="#ffffff" />
        ) : deshabilitado && ayuda ? (
          <>
            <Ionicons name="information-circle-outline" size={18} color="#c4b5fd" />
            <Text style={[styles.botonPrimarioTexto, { color: '#c4b5fd' }]}>{ayuda}</Text>
          </>
        ) : (
          <>
            <Text style={styles.botonPrimarioTexto}>{etiqueta}</Text>
            <Ionicons name="arrow-forward" size={18} color="#ffffff" />
          </>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three, paddingTop: Spacing.two, gap: Spacing.three },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
  mensaje: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  nota: { color: colors.textMuted, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  marcador: { minWidth: 40, textAlign: 'right', color: '#c4b5fd', fontSize: 14, fontWeight: '800' },
  hoja: { borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: '#4a3a65' },
  hojaCabecera: { paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  hojaTema: { color: colors.text, fontSize: 14, fontWeight: '600', lineHeight: 19 },
  filaEtiquetas: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  etiqueta: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  cuerpo: { backgroundColor: '#1b2135', padding: 18 },
  alternativa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  altElegida: { borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.18)' },
  altCorrecta: { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.16)' },
  altIncorrecta: { borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.15)' },
  letra: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  letraTexto: { color: '#f8fafc', fontSize: 13, fontWeight: '800' },
  altTexto: { flex: 1, color: colors.text, fontSize: 16, lineHeight: 23 },
  feedback: { flexDirection: 'row', gap: 14, padding: 16, borderRadius: 16, borderWidth: 1.5 },
  feedbackOk: { borderColor: '#22c55e', backgroundColor: 'rgba(20,83,45,0.55)' },
  feedbackError: { borderColor: '#ef4444', backgroundColor: 'rgba(127,29,29,0.5)' },
  feedbackIcono: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  feedbackTitulo: { color: '#ffffff', fontSize: 20, fontWeight: '800' },
  feedbackTexto: { color: '#e2e8f0', fontSize: 14, lineHeight: 20 },
  pildora: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 },
  pildoraOk: { backgroundColor: 'rgba(34,197,94,0.25)' },
  pildoraError: { backgroundColor: 'rgba(239,68,68,0.25)' },
  pildoraTexto: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
  ideaClave: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(251,191,36,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.35)',
  },
  ideaClaveTexto: { flex: 1, color: '#fde68a', fontSize: 14, lineHeight: 20, fontWeight: '600' },
  explicacion: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  explicacionCabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  explicacionTitulo: { flex: 1, color: '#e9d5ff', fontSize: 16, fontWeight: '700' },
  explicacionCuerpo: { borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.28)', padding: 14, gap: 10 },
  enlaceReporte: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 6 },
  enlaceReporteTexto: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  botonPrimario: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 999,
    backgroundColor: '#4f46e5',
  },
  botonPrimarioTexto: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
  botonGrande: { alignSelf: 'stretch', borderRadius: 999, overflow: 'hidden' },
  botonGrandeFondo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  barraInferior: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.three,
    paddingTop: 10,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  velo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  hojaReporte: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: Spacing.three,
    gap: 10,
  },
  reporteTitulo: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 4 },
  opcionReporte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  comentario: {
    minHeight: 70,
    color: colors.text,
    fontSize: 14,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    textAlignVertical: 'top',
  },
});
