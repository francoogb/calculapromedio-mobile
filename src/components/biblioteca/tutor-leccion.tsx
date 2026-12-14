import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Image as ImagenRN,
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

import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { ApiError } from '@/lib/api';
import { partesTutor, preguntarTutorLeccion, valorarRespuestaTutor, type MensajeTutor } from '@/lib/tutor';

const c = Colors.dark;
const IMAGEN_TUTOR = require('../../../assets/images/tutor-ia.png');
const MARCA: [string, string] = ['#7c3aed', '#4f46e5'];

type Props = {
  visible: boolean;
  onCerrar: () => void;
  leccionId: number;
  titulo: string;
  /** Apartado que el estudiante está leyendo (se le pasa al tutor como contexto). */
  apartado: string | null;
  ejemploHtml?: string;
};

type Figura = { src: string; alt: string };
type Inicio = { texto: string; icono: keyof typeof Ionicons.glyphMap; base: string; claro: string };

/** Cajas de la respuesta: mismo código de color que las tarjetas de la biblioteca. */
const CAJAS = {
  idea: { titulo: 'Idea clave', icono: 'bulb' as const, color: '#c4b5fd', fondo: 'rgba(124,58,237,0.16)' },
  ejemplo: { titulo: 'Ejemplo', icono: 'flask' as const, color: '#5eead4', fondo: 'rgba(13,148,136,0.16)' },
  consejo: { titulo: 'Consejo PAES', icono: 'school' as const, color: '#fde047', fondo: 'rgba(202,138,4,0.16)' },
};

/**
 * Chat del Tutor IA sobre una lección de la biblioteca. Abrirlo no gasta cupo: la primera
 * consulta sale cuando el estudiante escribe su duda o toca una opción.
 */
export function TutorLeccion({ visible, onCerrar, leccionId, titulo, apartado, ejemploHtml }: Props) {
  const insets = useSafeAreaInsets();
  const [mensajes, setMensajes] = useState<MensajeTutor[]>([]);
  const [registros, setRegistros] = useState<Record<number, number>>({});
  const [figuras, setFiguras] = useState<Record<number, Figura[]>>({});
  const [valoradas, setValoradas] = useState<Record<number, 'util' | 'reportada'>>({});
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restantes, setRestantes] = useState<number | null>(null);
  const [texto, setTexto] = useState('');
  const scroll = useRef<ScrollView>(null);

  const pedir = async (historial: MensajeTutor[]) => {
    setCargando(true);
    setError(null);
    try {
      const ultima = historial[historial.length - 1];
      const extracto = ejemploHtml?.replace(/<sup[^>]*>/gi, '^').replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
        .replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim().slice(0, 1600);
      const referencia = apartado
        ? `Estoy leyendo el ${ejemploHtml ? 'ejemplo' : 'apartado'} «${apartado.slice(0, 200)}».`
        : '';
      const consulta = [ultima.content, referencia, extracto].filter(Boolean).join('\n');
      const r = await preguntarTutorLeccion(historial.length === 1
        ? { leccionId, pregunta: consulta }
        : { leccionId, mensajes: [...historial.slice(0, -1), { ...ultima, content: consulta }] });
      const indice = historial.length;
      setMensajes([...historial, { role: 'assistant', content: r.explanation }]);
      if (r.log_id) setRegistros((m) => ({ ...m, [indice]: r.log_id as number }));
      if (r.figuras?.length) setFiguras((m) => ({ ...m, [indice]: r.figuras as Figura[] }));
      setRestantes(r.remaining);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos conectar con el tutor. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  const enviar = (contenido: string) => {
    const limpio = contenido.trim();
    if (!limpio || cargando || restantes === 0) return;
    const historial: MensajeTutor[] = [...mensajes, { role: 'user', content: limpio }];
    setMensajes(historial);
    setTexto('');
    pedir(historial);
  };

  const valorar = async (indice: number, util: boolean) => {
    const logId = registros[indice];
    if (!logId || valoradas[indice]) return;
    setValoradas((v) => ({ ...v, [indice]: util ? 'util' : 'reportada' }));
    try {
      await valorarRespuestaTutor(logId, util);
    } catch {
      // La valoración no es crítica
    }
  };

  const inicios: Inicio[] = [
    ...(apartado ? [{ texto: `No entendí «${apartado}»`, icono: 'help-circle' as const, base: '#db2777', claro: '#f9a8d4' }] : []),
    { texto: 'Explícame lo más importante', icono: 'bulb', base: '#7c3aed', claro: '#c4b5fd' },
    { texto: 'Dame un ejemplo resuelto', icono: 'flask', base: '#0d9488', claro: '#5eead4' },
    { texto: '¿Qué preguntan en la PAES?', icono: 'school', base: '#ca8a04', claro: '#fde047' },
  ];

  const ultima = mensajes[mensajes.length - 1];
  const sugerencias = ultima?.role === 'assistant' && !cargando ? partesTutor(ultima.content).chips : [];
  const agotado = restantes === 0;
  const bloqueado = cargando || agotado;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCerrar}>
      <View style={styles.pantalla}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Cabecera */}
          <View style={[styles.cabecera, ContenidoCentrado, { paddingTop: (Platform.OS === 'ios' ? insets.top : 0) + Spacing.three }]}>
            <LinearGradient colors={['#8b5cf6', '#5b21b6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
              <ImagenRN source={IMAGEN_TUTOR} style={styles.logoImagen} resizeMode="contain" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text accessibilityRole="header" style={styles.cabeceraTitulo}>Tutor IA</Text>
              <Text style={styles.cabeceraSub} numberOfLines={2}>{apartado ? (ejemploHtml ? 'Ejemplo · ' : 'Apartado · ') + apartado : titulo}</Text>
            </View>
            <Pressable
              onPress={onCerrar}
              accessibilityRole="button"
              accessibilityLabel="Cerrar tutor"
              style={({ pressed }) => [styles.cerrar, pressed && { opacity: 0.6 }]}>
              <Ionicons name="close" size={22} color="#ffffff" />
            </Pressable>
          </View>

          <ScrollView
            ref={scroll}
            style={{ flex: 1 }}
            contentContainerStyle={[ContenidoCentrado, styles.chat]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => mensajes.length && scroll.current?.scrollToEnd({ animated: true })}>
            {/* Portada: saludo local, no gasta cupo */}
            <LinearGradient colors={['#2a2370', '#211c58', '#1a1747']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.heroTitulo}>¿Tienes alguna duda?</Text>
                <Text style={styles.heroSub}>Pregúntame lo que no entendiste de {titulo}. Te explico paso a paso.</Text>
                {restantes !== null && (
                  <View style={styles.cupo}>
                    <Ionicons name="flash" size={13} color="#fbbf24" />
                    <Text style={styles.cupoTexto}>
                      {restantes} {restantes === 1 ? 'consulta' : 'consultas'} hoy
                    </Text>
                  </View>
                )}
              </View>
              <ImagenRN source={IMAGEN_TUTOR} style={styles.heroMascota} resizeMode="contain" />
            </LinearGradient>

            {/* Opciones para empezar */}
            {mensajes.length === 0 && (
              <View style={{ gap: 10 }}>
                <Text style={styles.seccion}>Puedes empezar con…</Text>
                {inicios.map((o) => (
                  <Pressable
                    key={o.texto}
                    accessibilityRole="button"
                    disabled={bloqueado}
                    onPress={() => enviar(o.texto)}
                    style={({ pressed }) => [styles.opcion, { borderColor: o.base + '55' }, pressed && { opacity: 0.85 }]}>
                    <LinearGradient colors={[o.base + '30', o.base + '0d']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
                    <LinearGradient colors={[o.claro, o.base]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.opcionIcono}>
                      <Ionicons name={o.icono} size={20} color="#ffffff" />
                    </LinearGradient>
                    <Text style={styles.opcionTexto} numberOfLines={2}>{o.texto}</Text>
                    <Ionicons name="arrow-forward" size={18} color={o.claro} />
                  </Pressable>
                ))}
              </View>
            )}

            {mensajes.map((m, i) => {
              if (m.role === 'user') {
                return (
                  <LinearGradient key={i} colors={MARCA} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.burbujaUsuario}>
                    <Text style={styles.textoUsuario}>{m.content}</Text>
                  </LinearGradient>
                );
              }
              const p = partesTutor(m.content);
              const cajas = [
                p.ideaClave && { ...CAJAS.idea, texto: p.ideaClave },
                p.ejemplo && { ...CAJAS.ejemplo, texto: p.ejemplo },
                p.consejo && { ...CAJAS.consejo, texto: p.consejo },
              ].filter((x): x is (typeof CAJAS)['idea'] & { texto: string } => !!x);
              return (
                <View key={i} style={styles.respuesta}>
                  <View style={styles.autor}>
                    <ImagenRN source={IMAGEN_TUTOR} style={styles.autorImagen} resizeMode="contain" />
                    <Text style={styles.autorTexto}>Tutor IA</Text>
                  </View>
                  <View style={styles.burbujaTutor}>
                    {!!p.explicacion && <Text style={styles.textoTutor}>{p.explicacion}</Text>}
                    {cajas.map((k) => (
                      <View key={k.titulo} style={[styles.caja, { backgroundColor: k.fondo }]}>
                        <View style={styles.cajaCabeza}>
                          <Ionicons name={k.icono} size={15} color={k.color} />
                          <Text style={[styles.cajaTitulo, { color: k.color }]}>{k.titulo}</Text>
                        </View>
                        <Text style={styles.textoTutor}>{k.texto}</Text>
                      </View>
                    ))}
                    {figuras[i]?.map((f) => (
                      <Image key={f.src} source={{ uri: f.src }} accessibilityLabel={f.alt} style={styles.figura} contentFit="contain" />
                    ))}
                  </View>
                  {registros[i] !== undefined &&
                    (valoradas[i] ? (
                      <Text style={styles.gracias}>
                        {valoradas[i] === 'util' ? 'Gracias por tu opinión.' : 'Gracias, revisaremos esta respuesta.'}
                      </Text>
                    ) : (
                      <View style={styles.valoracion}>
                        <Pressable accessibilityRole="button" onPress={() => valorar(i, true)} style={styles.valoracionBtn}>
                          <Ionicons name="thumbs-up-outline" size={15} color={c.textSecondary} />
                          <Text style={styles.valoracionTexto}>Me sirvió</Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" onPress={() => valorar(i, false)} style={styles.valoracionBtn}>
                          <Ionicons name="flag-outline" size={15} color={c.textSecondary} />
                          <Text style={styles.valoracionTexto}>Reportar</Text>
                        </Pressable>
                      </View>
                    ))}
                </View>
              );
            })}

            {cargando && (
              <View style={[styles.burbujaTutor, styles.pensando]}>
                <ActivityIndicator size="small" color="#a78bfa" />
                <Text style={styles.textoTutor}>Pensando…</Text>
              </View>
            )}

            {error && (
              <View style={styles.error}>
                <Ionicons name="alert-circle" size={18} color="#fca5a5" />
                <Text style={[styles.errorTexto, { flex: 1 }]}>{error}</Text>
                {!agotado && ultima?.role === 'user' && (
                  <Pressable accessibilityRole="button" onPress={() => pedir(mensajes)} style={styles.reintentar}>
                    <Text style={styles.reintentarTexto}>Reintentar</Text>
                  </Pressable>
                )}
              </View>
            )}
          </ScrollView>

          {/* Pie: sugerencias del tutor + barra para escribir */}
          <View style={[styles.pie, ContenidoCentrado, { paddingBottom: (Platform.OS === 'ios' ? insets.bottom : 0) + Spacing.two }]}>
            {sugerencias.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.sugerenciasCaja}
                contentContainerStyle={styles.sugerencias}>
                {sugerencias.map((s) => (
                  <Pressable
                    key={s}
                    accessibilityRole="button"
                    disabled={bloqueado}
                    onPress={() => enviar(s)}
                    style={[styles.chip, bloqueado && { opacity: 0.45 }]}>
                    <Text style={styles.chipTexto} numberOfLines={1}>{s}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <View style={styles.entrada}>
              <TextInput
                value={texto}
                onChangeText={setTexto}
                accessibilityLabel="Escribe tu duda"
                placeholder={agotado ? 'Alcanzaste el límite de hoy' : 'Escribe tu duda…'}
                placeholderTextColor={c.textMuted}
                editable={!agotado}
                multiline
                maxLength={500}
                style={styles.input}
              />
              <Pressable
                onPress={() => enviar(texto)}
                disabled={!texto.trim() || bloqueado}
                accessibilityRole="button"
                accessibilityLabel="Enviar"
                style={(!texto.trim() || bloqueado) && { opacity: 0.4 }}>
                <LinearGradient colors={MARCA} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.enviar}>
                  <Ionicons name="arrow-up" size={20} color="#ffffff" />
                </LinearGradient>
              </Pressable>
            </View>
            <Text style={styles.aviso}>Las respuestas las genera una IA y pueden tener errores.</Text>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: c.background },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingBottom: Spacing.two, width: '100%' },
  logo: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  logoImagen: { width: 42, height: 42 },
  cabeceraTitulo: { color: '#ffffff', fontSize: 24, fontWeight: '800' },
  cabeceraSub: { color: c.textSecondary, fontSize: 14 },
  cerrar: { width: 46, height: 46, borderRadius: 23, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  chat: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 12, gap: 14 },
  hero: {
    flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 22, padding: 18, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(167,139,250,0.28)',
  },
  heroTitulo: { color: '#ffffff', fontSize: 20, fontWeight: '800' },
  heroSub: { color: '#cbd5e1', fontSize: 14, lineHeight: 20 },
  heroMascota: { width: 92, height: 92 },
  cupo: {
    flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginTop: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(251,191,36,0.14)',
  },
  cupoTexto: { color: '#fde68a', fontSize: 12.5, fontWeight: '700' },
  seccion: { color: '#ffffff', fontSize: 17, fontWeight: '800', marginTop: 2 },
  opcion: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, padding: 10, paddingRight: 16,
    borderRadius: 18, borderWidth: 1, backgroundColor: c.surface, overflow: 'hidden',
  },
  opcionIcono: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  opcionTexto: { flex: 1, color: '#ffffff', fontSize: 15.5, fontWeight: '700' },
  burbujaUsuario: { alignSelf: 'flex-end', maxWidth: '85%', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 20, borderBottomRightRadius: 6 },
  textoUsuario: { color: '#ffffff', fontSize: 15, lineHeight: 21, fontWeight: '600' },
  respuesta: { gap: 6 },
  autor: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  autorImagen: { width: 26, height: 26 },
  autorTexto: { color: '#c4b5fd', fontSize: 13, fontWeight: '800' },
  burbujaTutor: {
    gap: 10, padding: 14, borderRadius: 20, borderTopLeftRadius: 6,
    backgroundColor: c.surface, borderWidth: 1, borderColor: 'rgba(167,139,250,0.28)',
  },
  pensando: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start' },
  textoTutor: { color: c.text, fontSize: 15, lineHeight: 22 },
  caja: { padding: 12, borderRadius: 14, gap: 4 },
  cajaCabeza: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cajaTitulo: { fontSize: 13, fontWeight: '800' },
  figura: { width: '100%', height: 170, borderRadius: 12, backgroundColor: '#ffffff' },
  valoracion: { flexDirection: 'row', gap: 8 },
  valoracionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 34, paddingHorizontal: 12, borderRadius: 17,
    backgroundColor: c.surface, borderWidth: 1, borderColor: c.border,
  },
  valoracionTexto: { color: c.textSecondary, fontSize: 12.5, fontWeight: '600' },
  gracias: { color: c.textSecondary, fontSize: 12.5 },
  error: {
    flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 16,
    backgroundColor: 'rgba(239,68,68,0.12)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.35)',
  },
  errorTexto: { color: '#fca5a5', fontSize: 14, lineHeight: 20 },
  reintentar: { minHeight: 36, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)' },
  reintentarTexto: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
  pie: { paddingHorizontal: 18, paddingTop: 8, gap: 8, width: '100%', borderTopWidth: 1, borderTopColor: c.border },
  sugerenciasCaja: { flexGrow: 0, marginHorizontal: -18 },
  sugerencias: { gap: 8, paddingHorizontal: 18 },
  chip: {
    maxWidth: 260, minHeight: 40, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 20,
    backgroundColor: 'rgba(124,58,237,0.16)', borderWidth: 1, borderColor: 'rgba(167,139,250,0.45)',
  },
  chipTexto: { color: '#ddd6fe', fontSize: 14, fontWeight: '700' },
  entrada: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8, minHeight: 52, paddingLeft: 18, padding: 4,
    borderRadius: 26, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border,
  },
  input: { flex: 1, maxHeight: 100, color: c.text, fontSize: 15.5, paddingTop: 11, paddingBottom: 11 },
  enviar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  aviso: { color: c.textMuted, fontSize: 11, textAlign: 'center' },
});
