import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HtmlWebView } from '@/components/banco/html-webview';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { cargarDesafio, enviarDesafio, type EstadoDesafio } from '@/lib/desafio';

const colors = Colors.dark;
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const FUEGO = '#fb923c';

export default function DesafioScreen() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;
  return <Desafio />;
}

/** Botón principal con degradado. */
function BotonPrincipal({
  etiqueta,
  onPress,
  deshabilitado = false,
  cargando = false,
}: {
  etiqueta: string;
  onPress: () => void;
  deshabilitado?: boolean;
  cargando?: boolean;
}) {
  return (
    <Pressable
      disabled={deshabilitado || cargando}
      onPress={onPress}
      style={({ pressed }) => [styles.boton, { opacity: pressed ? 0.9 : deshabilitado ? 0.45 : 1 }]}>
      <LinearGradient
        colors={['#7c3aed', '#4f46e5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.botonFondo}>
        {cargando ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <Text style={styles.botonTexto}>{etiqueta}</Text>
            <Ionicons name="arrow-forward" size={18} color="#ffffff" />
          </>
        )}
      </LinearGradient>
    </Pressable>
  );
}

function Desafio() {
  const insets = useSafeAreaInsets();
  const [estado, setEstado] = useState<EstadoDesafio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [indice, setIndice] = useState(0);
  // Respuestas elegidas (pregunta → alternativa). Se envían todas juntas al final
  const [elegidas, setElegidas] = useState<Record<number, number>>({});
  const [enviando, setEnviando] = useState(false);
  const [abierta, setAbierta] = useState<number | null>(null);
  const scroll = useRef<ScrollView>(null);

  useEffect(() => {
    let activo = true;
    cargarDesafio()
      .then((r) => activo && setEstado(r))
      .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar el desafío.'));
    return () => {
      activo = false;
    };
  }, []);

  const preguntas = estado?.preguntas ?? [];
  const total = preguntas.length;
  const pregunta = preguntas[indice];
  const marcadas = Object.keys(elegidas).length;
  const ultima = indice === total - 1;

  const irA = (i: number) => {
    if (i < 0 || i >= total) return;
    setIndice(i);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const enviar = async () => {
    if (marcadas < total || enviando) return;
    setEnviando(true);
    setError(null);
    try {
      const r = await enviarDesafio(preguntas.map((p) => ({ questionId: p.id, optionId: elegidas[p.id] })));
      setEstado(r);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos guardar tu desafío. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  let cuerpo;
  if (error && !estado) {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>{error}</Text>
        <Pressable onPress={() => router.back()} style={styles.botonSecundario}>
          <Text style={styles.botonSecundarioTexto}>Volver</Text>
        </Pressable>
      </View>
    );
  } else if (!estado) {
    cuerpo = (
      <View style={styles.centro}>
        <ActivityIndicator color="#a78bfa" />
      </View>
    );
  } else if (estado.completado && estado.resultado) {
    const { correctas, total: n, porcentaje } = estado.resultado;
    const mensaje =
      porcentaje >= 80
        ? '¡Excelente! Mantén el ritmo.'
        : porcentaje >= 50
          ? 'Vas bien. Revisa las que fallaste.'
          : 'Hoy costó, pero cada día cuenta. Revisa las soluciones.';
    cuerpo = (
      <ScrollView
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#29264e', '#19243b']} style={styles.hero}>
          <Ionicons name={porcentaje >= 60 ? 'trophy' : 'ribbon-outline'} size={52} color="#fbbf24" />
          <Text style={styles.heroTitulo}>
            {correctas} de {n} correctas
          </Text>
          <Text style={styles.mensaje}>{mensaje}</Text>
        </LinearGradient>

        <View style={styles.rachaCard}>
          <Ionicons name="flame" size={34} color={FUEGO} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rachaNumero}>
              {estado.racha} {estado.racha === 1 ? 'día' : 'días'} de racha
            </Text>
            <Text style={styles.rachaTexto}>
              Tu mejor racha: {estado.mejor_racha} {estado.mejor_racha === 1 ? 'día' : 'días'}. Vuelve mañana para
              seguir sumando.
            </Text>
          </View>
        </View>

        <Text style={styles.listaTitulo}>Revisión</Text>
        <View style={{ gap: 8 }}>
          {(estado.detalle ?? []).map((d, i) => {
            const abiertaAhora = abierta === d.pregunta.id;
            const cuerpoSol = d.solucion_html ?? d.pista_html;
            const correctaIdx = d.pregunta.alternativas.findIndex((a) => a.id === d.correct_option_id);
            const elegidaIdx = d.pregunta.alternativas.findIndex((a) => a.id === d.elegida_id);
            return (
              <View key={d.pregunta.id} style={styles.fila}>
                <Pressable onPress={() => setAbierta(abiertaAhora ? null : d.pregunta.id)} style={styles.filaCabecera}>
                  <View style={[styles.marca, { backgroundColor: d.is_correct ? '#16a34a' : '#dc2626' }]}>
                    <Ionicons name={d.is_correct ? 'checkmark' : 'close'} size={16} color="#ffffff" />
                  </View>
                  <Text style={styles.filaTexto} numberOfLines={2}>
                    {i + 1}. {d.pregunta.eje}
                    {d.pregunta.subtema ? ` · ${d.pregunta.subtema}` : ''}
                  </Text>
                  <Ionicons name={abiertaAhora ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
                </Pressable>
                {abiertaAhora && (
                  <View style={{ gap: 10, marginTop: 10 }}>
                    <View style={styles.cuerpoPregunta}>
                      <HtmlWebView
                        tema="pregunta"
                        html={d.pregunta.enunciado_html}
                        svg={d.pregunta.imagen_svg}
                        imagenUrl={d.pregunta.imagen_url}
                      />
                    </View>
                    <Text style={styles.detalleLinea}>
                      Tu respuesta:{' '}
                      <Text style={{ color: d.is_correct ? '#4ade80' : '#f87171', fontWeight: '700' }}>
                        {elegidaIdx >= 0
                          ? `${LETRAS[elegidaIdx] ?? elegidaIdx + 1} · ${d.pregunta.alternativas[elegidaIdx].texto}`
                          : 'sin responder'}
                      </Text>
                    </Text>
                    {!d.is_correct && correctaIdx >= 0 && (
                      <Text style={styles.detalleLinea}>
                        Correcta:{' '}
                        <Text style={{ color: '#4ade80', fontWeight: '700' }}>
                          {LETRAS[correctaIdx] ?? correctaIdx + 1} · {d.pregunta.alternativas[correctaIdx].texto}
                        </Text>
                      </Text>
                    )}
                    {cuerpoSol && (
                      <View style={styles.explicacion}>
                        <Text style={styles.explicacionTitulo}>Explicación paso a paso</Text>
                        <HtmlWebView html={cuerpoSol} tema="oscuro" />
                      </View>
                    )}
                    {d.video_url && (
                      <Pressable onPress={() => Linking.openURL(d.video_url!)} style={styles.botonSecundario}>
                        <Ionicons name="logo-youtube" size={18} color="#f87171" />
                        <Text style={styles.botonSecundarioTexto}>Ver resolución en video</Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <Pressable onPress={() => router.back()} style={styles.botonSecundario}>
          <Text style={styles.botonSecundarioTexto}>Volver al banco</Text>
        </Pressable>
      </ScrollView>
    );
  } else if (pregunta) {
    cuerpo = (
      <>
        <ScrollView
          ref={scroll}
          contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + 110 }]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.navegador}>
            {preguntas.map((p, i) => {
              const lista = elegidas[p.id] !== undefined;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => irA(i)}
                  accessibilityLabel={`Pregunta ${i + 1}${lista ? ', respondida' : ', sin responder'}`}
                  style={[styles.numero, lista && styles.numeroListo, i === indice && styles.numeroActual]}>
                  <Text style={[styles.numeroTexto, (lista || i === indice) && { color: '#ffffff' }]}>{i + 1}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.hojaPregunta}>
            <LinearGradient colors={['#29264e', '#19243b']} style={styles.progresoFila}>
              <Ionicons name="flame" size={20} color={FUEGO} />
              <Text style={styles.progresoTexto}>
                Pregunta {indice + 1} de {total}
              </Text>
              <Text style={styles.progresoRacha}>
                Racha: {estado.racha} {estado.racha === 1 ? 'día' : 'días'}
              </Text>
            </LinearGradient>
            <View style={styles.cuerpoPregunta}>
              <HtmlWebView
                key={`p-${pregunta.id}`}
                tema="pregunta"
                html={pregunta.enunciado_html}
                svg={pregunta.imagen_svg}
                imagenUrl={pregunta.imagen_url}
              />
            </View>
          </View>

          <View style={{ gap: 10 }}>
            {pregunta.alternativas.map((a, i) => {
              const marcada = elegidas[pregunta.id] === a.id;
              return (
                <Pressable
                  key={a.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: marcada }}
                  onPress={() => setElegidas((m) => ({ ...m, [pregunta.id]: a.id }))}
                  style={({ pressed }) => [styles.alternativa, marcada && styles.altElegida, pressed && { opacity: 0.85 }]}>
                  <View style={[styles.letra, marcada && { backgroundColor: '#6366f1' }]}>
                    <Text style={styles.letraTexto}>{LETRAS[i] ?? i + 1}</Text>
                  </View>
                  <Text style={styles.altTexto}>{a.texto}</Text>
                  <Ionicons
                    name={marcada ? 'radio-button-on' : 'radio-button-off'}
                    size={24}
                    color={marcada ? '#a78bfa' : colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.nota}>
            Las soluciones se muestran al enviar el desafío. Puedes cambiar tus respuestas hasta entonces.
          </Text>
          {error && <Text style={[styles.mensaje, { color: '#fca5a5' }]}>{error}</Text>}
        </ScrollView>

        <View style={[styles.barraInferior, { paddingBottom: insets.bottom + 10 }]}>
          <View style={styles.barraFila}>
            <Pressable
              onPress={() => irA(indice - 1)}
              disabled={indice === 0}
              accessibilityLabel="Pregunta anterior"
              style={[styles.botonFlecha, indice === 0 && { opacity: 0.3 }]}>
              <Ionicons name="chevron-back" size={22} color="#ffffff" />
            </Pressable>
            <View style={{ flex: 1 }}>
              {marcadas === total ? (
                <BotonPrincipal etiqueta="Enviar desafío" onPress={enviar} cargando={enviando} />
              ) : ultima ? (
                <BotonPrincipal etiqueta={`Faltan ${total - marcadas} por responder`} onPress={() => {}} deshabilitado />
              ) : (
                <BotonPrincipal etiqueta="Siguiente pregunta" onPress={() => irA(indice + 1)} />
              )}
            </View>
            <Pressable
              onPress={() => irA(indice + 1)}
              disabled={ultima}
              accessibilityLabel="Pregunta siguiente"
              style={[styles.botonFlecha, ultima && { opacity: 0.3 }]}>
              <Ionicons name="chevron-forward" size={22} color="#ffffff" />
            </Pressable>
          </View>
        </View>
      </>
    );
  } else {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>Hoy no hay preguntas disponibles. Vuelve más tarde.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.cabecera, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.cabeceraBtn, { opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name="chevron-back" size={24} color="#ffffff" />
        </Pressable>
        <View style={styles.cabeceraTitulo}>
          <View style={styles.cabeceraIcono}>
            <Ionicons name="flame" size={18} color={FUEGO} />
          </View>
          <Text style={styles.cabeceraTexto}>Desafío diario</Text>
        </View>
        <View style={styles.cabeceraBtn} />
      </View>
      {cuerpo}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three, paddingTop: Spacing.three, gap: Spacing.three },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
  mensaje: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    gap: 8,
  },
  cabeceraBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  cabeceraTitulo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  cabeceraIcono: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(251,146,60,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(251,146,60,0.35)',
  },
  cabeceraTexto: { color: colors.text, fontSize: 17, fontWeight: '800' },
  progresoFila: { paddingHorizontal: 18, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  progresoTexto: { color: colors.text, fontSize: 15, fontWeight: '700', flex: 1 },
  progresoRacha: { color: FUEGO, fontSize: 13, fontWeight: '700' },
  navegador: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  numero: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  numeroListo: { backgroundColor: '#4f46e5', borderColor: '#6366f1' },
  numeroActual: { borderColor: '#c4b5fd', borderWidth: 2 },
  numeroTexto: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  hojaPregunta: { borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: '#3a4065' },
  cuerpoPregunta: { backgroundColor: '#1b2135', padding: 18, borderRadius: 12 },
  alternativa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  altElegida: { borderColor: '#a78bfa', backgroundColor: 'rgba(99,102,241,0.14)' },
  letra: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  letraTexto: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
  altTexto: { flex: 1, color: colors.text, fontSize: 15, lineHeight: 21 },
  nota: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  barraInferior: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 10,
    paddingHorizontal: Spacing.three,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  barraFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  botonFlecha: {
    width: 48,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  boton: { borderRadius: 14, overflow: 'hidden' },
  botonFondo: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  botonTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  botonSecundario: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  botonSecundarioTexto: { color: colors.text, fontSize: 15, fontWeight: '700' },
  hero: { alignItems: 'center', padding: 24, gap: 8, borderRadius: 18, borderWidth: 1, borderColor: '#3a4065' },
  heroTitulo: { color: colors.text, fontSize: 26, fontWeight: '800' },
  rachaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(251,146,60,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(251,146,60,0.40)',
  },
  rachaNumero: { color: colors.text, fontSize: 18, fontWeight: '800' },
  rachaTexto: { color: colors.textSecondary, fontSize: 13, lineHeight: 18, marginTop: 2 },
  listaTitulo: { color: colors.text, fontSize: 17, fontWeight: '800' },
  fila: { padding: 12, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  filaCabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  filaTexto: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 19 },
  marca: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  detalleLinea: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  explicacion: {
    padding: 12,
    borderRadius: 14,
    gap: 8,
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.35)',
  },
  explicacionTitulo: { color: '#c4b5fd', fontSize: 14, fontWeight: '800' },
});
