import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { ApiError } from '@/lib/api';
import { preguntarTutor, valorarRespuestaTutor, type MensajeTutor, type RespuestaTutor } from '@/lib/tutor';

const colors = Colors.dark;
const IMAGEN_TUTOR = require('../../../assets/images/tutor-ia.png');

type Props = {
  visible: boolean;
  onCerrar: () => void;
  preguntaId: number;
  /** Texto de la alternativa que marcó el estudiante (solo si ya respondió). */
  respuestaUsuario: string | null;
  respondida: boolean;
  /** Si ya respondió, indica si falló: cambia los atajos que se ofrecen. */
  fallo: boolean;
  /** Otra fuente de respuestas (por ejemplo, un ejercicio creado por el Tutor); por defecto, el banco. */
  consultar?: (mensajes: MensajeTutor[]) => Promise<RespuestaTutor>;
};

type Valoracion = 'util' | 'reportada';

/**
 * Panel del Tutor IA para una pregunta del banco. Antes de responder, el servidor lo pone en
 * modo guía (pistas, sin revelar la respuesta); después explica la solución. Las consultas
 * cuentan para el cupo diario.
 */
export function TutorPanel({ visible, onCerrar, preguntaId, respuestaUsuario, respondida, fallo, consultar }: Props) {
  const insets = useSafeAreaInsets();
  const [mensajes, setMensajes] = useState<MensajeTutor[]>([]);
  // Id de registro y valoración de cada respuesta del tutor, por posición del mensaje
  const [registros, setRegistros] = useState<Record<number, number>>({});
  const [valoraciones, setValoraciones] = useState<Record<number, Valoracion>>({});
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restantes, setRestantes] = useState<number | null>(null);
  const [iniciado, setIniciado] = useState(false);
  const [texto, setTexto] = useState('');
  const scroll = useRef<ScrollView>(null);
  const inicioUltimaRespuesta = useRef(0);

  /** Pide una respuesta al tutor con el historial dado y la agrega a la conversación. */
  const pedir = async (historial: MensajeTutor[]) => {
    setCargando(true);
    setError(null);
    try {
      const r = consultar
        ? await consultar(historial)
        : await preguntarTutor({ preguntaId, respuestaUsuario, mensajes: historial });
      setMensajes([...historial, { role: 'assistant', content: r.explanation }]);
      if (r.log_id) setRegistros((m) => ({ ...m, [historial.length]: r.log_id as number }));
      setRestantes(r.remaining);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos conectar con el tutor. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  // Al abrir por primera vez, el tutor da la explicación inicial (o la guía)
  const alMostrar = () => {
    if (iniciado) return;
    setIniciado(true);
    pedir([]);
  };

  const enviar = (contenido: string) => {
    const limpio = contenido.trim();
    if (!limpio || cargando) return;
    const historial: MensajeTutor[] = [...mensajes, { role: 'user', content: limpio }];
    setMensajes(historial);
    setTexto('');
    pedir(historial);
  };

  const reintentar = () => pedir(mensajes);

  const valorar = async (indice: number, util: boolean) => {
    const logId = registros[indice];
    if (!logId || valoraciones[indice]) return;
    setValoraciones((v) => ({ ...v, [indice]: util ? 'util' : 'reportada' }));
    try {
      await valorarRespuestaTutor(logId, util);
    } catch {
      // La valoración no es crítica: si falla, el estudiante no necesita saberlo
    }
  };

  const atajos = respondida
    ? [
        { etiqueta: 'No entendí', mensaje: 'No entendí. ¿Me lo explicas de otra forma?' },
        { etiqueta: 'Con un ejemplo', mensaje: 'Explícamelo con un ejemplo de la vida cotidiana.' },
        ...(fallo ? [{ etiqueta: '¿Dónde me equivoqué?', mensaje: '¿Dónde me equivoqué? ¿Cuál fue mi error?' }] : []),
      ]
    : [
        { etiqueta: 'Dame una pista', mensaje: 'Dame una pista sin decirme la respuesta.' },
        { etiqueta: 'No entiendo el enunciado', mensaje: 'No entiendo qué me pide el enunciado. ¿Me lo explicas?' },
      ];

  const agotado = restantes === 0;
  const ultimaEsDelUsuario = mensajes.length > 0 && mensajes[mensajes.length - 1].role === 'user';

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCerrar} onShow={alMostrar}>
      <View style={styles.fondo}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View
            style={[
              styles.hoja,
              {
                paddingTop: Platform.OS === 'ios' ? insets.top + Spacing.two : Spacing.three,
                paddingBottom: (Platform.OS === 'ios' ? insets.bottom : 0) + Spacing.two,
              },
            ]}>
            <View style={styles.cabecera}>
              <View style={styles.cabeceraIcono}>
                <Image source={IMAGEN_TUTOR} style={styles.cabeceraImagen} resizeMode="contain" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.titulo}>Tutor IA</Text>
                {restantes !== null && (
                  <Text style={styles.subtitulo}>
                    {restantes} {restantes === 1 ? 'consulta restante' : 'consultas restantes'} hoy
                  </Text>
                )}
              </View>
              <Pressable onPress={onCerrar} hitSlop={10} accessibilityLabel="Cerrar">
                <Ionicons name="close" size={26} color={colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView
              ref={scroll}
              style={styles.chat}
              contentContainerStyle={{ gap: 12, paddingBottom: 8 }}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() => {
                const ultimo = mensajes[mensajes.length - 1];
                if (ultimo?.role === 'assistant' && !cargando) {
                  scroll.current?.scrollTo({ y: Math.max(0, inicioUltimaRespuesta.current - 8), animated: true });
                } else {
                  scroll.current?.scrollToEnd({ animated: true });
                }
              }}>
              {mensajes.map((m, i) =>
                m.role === 'user' ? (
                  <View key={i} style={styles.burbujaUsuario}>
                    <Text style={styles.textoUsuario}>{m.content}</Text>
                  </View>
                ) : (
                  <View
                    key={i}
                    style={{ gap: 6 }}
                    onLayout={(e) => {
                      if (i === mensajes.length - 1) inicioUltimaRespuesta.current = e.nativeEvent.layout.y;
                    }}>
                    <View style={styles.filaTutor}>
                      <Image source={IMAGEN_TUTOR} style={styles.avatar} resizeMode="contain" />
                      <View style={styles.burbujaTutor}>
                        <Text style={styles.textoTutor}>{m.content}</Text>
                      </View>
                    </View>
                    {registros[i] !== undefined &&
                      (valoraciones[i] ? (
                        <Text style={styles.gracias}>
                          {valoraciones[i] === 'util'
                            ? 'Gracias por tu opinión.'
                            : 'Gracias, revisaremos esta respuesta.'}
                        </Text>
                      ) : (
                        <View style={styles.valoracion}>
                          <Pressable onPress={() => valorar(i, true)} style={styles.valoracionBtn} hitSlop={6}>
                            <Ionicons name="thumbs-up-outline" size={15} color={colors.textMuted} />
                            <Text style={styles.valoracionTexto}>Me sirvió</Text>
                          </Pressable>
                          <Pressable onPress={() => valorar(i, false)} style={styles.valoracionBtn} hitSlop={6}>
                            <Ionicons name="flag-outline" size={15} color={colors.textMuted} />
                            <Text style={styles.valoracionTexto}>Reportar</Text>
                          </Pressable>
                        </View>
                      ))}
                  </View>
                )
              )}

              {cargando && (
                <View style={styles.filaTutor}>
                  <Image source={IMAGEN_TUTOR} style={styles.avatar} resizeMode="contain" />
                  <View style={[styles.burbujaTutor, styles.pensando]}>
                    <ActivityIndicator size="small" color="#a78bfa" />
                    <Text style={styles.textoTutor}>Pensando…</Text>
                  </View>
                </View>
              )}

              {error && (
                <View style={styles.error}>
                  <Text style={styles.errorTexto}>{error}</Text>
                  {!agotado && (mensajes.length === 0 || ultimaEsDelUsuario) && (
                    <Pressable onPress={mensajes.length === 0 ? () => pedir([]) : reintentar}>
                      <Text style={styles.errorReintentar}>Reintentar</Text>
                    </Pressable>
                  )}
                </View>
              )}
            </ScrollView>

            <Text style={styles.aviso}>Las respuestas las genera una IA y pueden tener errores.</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={styles.atajosScroll}
              contentContainerStyle={styles.atajos}>
              {atajos.map((a) => (
                <Pressable
                  key={a.etiqueta}
                  disabled={cargando || agotado}
                  onPress={() => enviar(a.mensaje)}
                  style={[styles.atajo, (cargando || agotado) && { opacity: 0.4 }]}>
                  <Text style={styles.atajoTexto}>{a.etiqueta}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.entrada}>
              <TextInput
                value={texto}
                onChangeText={setTexto}
                placeholder={agotado ? 'Alcanzaste el límite de hoy' : 'Escribe tu duda…'}
                placeholderTextColor={colors.textMuted}
                editable={!agotado}
                multiline
                maxLength={500}
                style={styles.input}
              />
              <Pressable
                onPress={() => enviar(texto)}
                disabled={!texto.trim() || cargando || agotado}
                accessibilityLabel="Enviar"
                style={[styles.enviar, (!texto.trim() || cargando || agotado) && { opacity: 0.4 }]}>
                <Ionicons name="arrow-up" size={20} color="#ffffff" />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.background },
  hoja: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: Spacing.three,
    gap: 10,
  },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cabeceraIcono: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(167,139,250,0.18)',
  },
  cabeceraImagen: { width: 38, height: 38 },
  filaTutor: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  avatar: { width: 30, height: 30, marginTop: 2 },
  titulo: { color: colors.text, fontSize: 17, fontWeight: '800' },
  subtitulo: { color: colors.textMuted, fontSize: 12 },
  chat: { flex: 1 },
  burbujaTutor: {
    flexShrink: 1,
    padding: 12,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pensando: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  textoTutor: { color: colors.text, fontSize: 15, lineHeight: 22 },
  burbujaUsuario: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    padding: 12,
    borderRadius: 16,
    borderTopRightRadius: 4,
    backgroundColor: '#4f46e5',
  },
  textoUsuario: { color: '#ffffff', fontSize: 15, lineHeight: 21 },
  valoracion: { flexDirection: 'row', gap: 14, paddingLeft: 38 },
  valoracionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  valoracionTexto: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  gracias: { color: colors.textMuted, fontSize: 12, paddingLeft: 38 },
  error: { padding: 12, borderRadius: 12, backgroundColor: 'rgba(239,68,68,0.15)', gap: 6 },
  errorTexto: { color: '#fca5a5', fontSize: 14, lineHeight: 20 },
  errorReintentar: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  aviso: { color: colors.textMuted, fontSize: 11, textAlign: 'center' },
  atajosScroll: { flexGrow: 0, flexShrink: 0 },
  atajos: { gap: 8, paddingVertical: 2, alignItems: 'center' },
  atajo: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.45)',
    backgroundColor: 'rgba(167,139,250,0.10)',
  },
  atajoTexto: { color: '#ddd6fe', fontSize: 13, fontWeight: '600' },
  entrada: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  input: {
    flex: 1,
    maxHeight: 100,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingTop: 11,
    paddingBottom: 11,
    borderRadius: 22,
    color: colors.text,
    fontSize: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  enviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
  },
});
