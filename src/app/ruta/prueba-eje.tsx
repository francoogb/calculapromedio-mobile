import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CabeceraPantalla } from '@/components/banco/cabecera-pantalla';
import { HtmlWebView } from '@/components/banco/html-webview';
import { RequiereSesion } from '@/components/resolver/requiere-sesion';
import { InsigniaEjeVista } from '@/components/ruta/insignia-eje';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { cargarPractica, type PreguntaBanco } from '@/lib/banco';
import {
  COLORES_METAL,
  enviarPrueba,
  MINIMO_METAL,
  NOMBRE_METAL,
  PREGUNTAS_PRUEBA,
  TITULO_INSIGNIA,
  type ClaveEje,
  type Metal,
  type ResultadoPrueba,
} from '@/lib/insignias';

/**
 * «Prueba del eje»: se desbloquea al completar un eje de la ruta. 12 preguntas del banco de ese eje,
 * sin ver la corrección hasta el final (como en un ensayo). El servidor corrige y guarda la mejor
 * insignia; aquí se muestra el resultado, se reclama la insignia y se revisan las falladas.
 */

const colors = Colors.dark;
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const RM = ReduceMotion.System;
const ORO = '#fbbf24';

type Fase = 'inicio' | 'cargando' | 'preguntas' | 'enviando' | 'resultado';

/** HTML a texto plano, para la lista de revisión. */
function textoCorto(html: string): string {
  const limpio = html
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return limpio.length > 110 ? `${limpio.slice(0, 110)}…` : limpio;
}

export default function PantallaPruebaEje() {
  const { usuario, cargando } = useSesion();
  const { eje, nombre } = useLocalSearchParams<{ eje: ClaveEje; nombre: string }>();
  const [intento, setIntento] = useState(0);
  if (cargando) return <ActivityIndicator color="#c4b5fd" />;
  if (!usuario)
    return (
      <RequiereSesion
        mensaje="Inicia sesión para rendir la prueba del eje y ganar tu insignia."
        onIniciarSesion={() => router.push('/login')}
        onVolver={() => router.back()}
      />
    );
  return <Prueba key={intento} eje={eje} nombre={nombre} onOtraVez={() => setIntento((n) => n + 1)} />;
}

function Prueba({ eje, nombre, onOtraVez }: { eje: ClaveEje; nombre: string; onOtraVez: () => void }) {
  const insets = useSafeAreaInsets();
  const [fase, setFase] = useState<Fase>('inicio');
  const [preguntas, setPreguntas] = useState<PreguntaBanco[]>([]);
  const [indice, setIndice] = useState(0);
  const [elegidas, setElegidas] = useState<Record<number, number>>({});
  const [resultado, setResultado] = useState<ResultadoPrueba | null>(null);
  const [error, setError] = useState('');
  const scroll = useRef<ScrollView>(null);

  const titulo = TITULO_INSIGNIA[eje] ?? 'Insignia del eje';

  const comenzar = async () => {
    setFase('cargando');
    setError('');
    try {
      const lista = await cargarPractica(nombre, { nivel: 'M1' }, PREGUNTAS_PRUEBA);
      if (lista.length < PREGUNTAS_PRUEBA) throw new Error('pocas');
      setPreguntas(lista.slice(0, PREGUNTAS_PRUEBA));
      setIndice(0);
      setFase('preguntas');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos cargar las preguntas. Revisa tu conexión e intenta de nuevo.');
      setFase('inicio');
    }
  };

  const irA = (i: number) => {
    setIndice(i);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const respondidas = Object.keys(elegidas).length;
  const entregar = async () => {
    if (respondidas < preguntas.length) {
      const falta = preguntas.findIndex((p) => elegidas[p.id] === undefined);
      setError(`Te falta responder la pregunta ${falta + 1}.`);
      irA(falta);
      return;
    }
    setFase('enviando');
    setError('');
    try {
      const r = await enviarPrueba(
        eje,
        preguntas.map((p) => ({ question_id: p.id, option_id: elegidas[p.id] })),
      );
      setResultado(r);
      setFase('resultado');
      scroll.current?.scrollTo({ y: 0, animated: false });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo entregar la prueba. Intenta de nuevo: tus respuestas siguen aquí.');
      setFase('preguntas');
    }
  };

  const pregunta = preguntas[indice];

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />
      <CabeceraPantalla titulo={`Prueba · ${nombre}`} icono="trophy-outline" color={ORO} />
      <ScrollView ref={scroll} contentContainerStyle={[ContenidoCentrado, styles.contenido, { paddingBottom: insets.bottom + Spacing.five }]}>
        {fase === 'inicio' || fase === 'cargando' ? (
          <Animated.View entering={FadeIn.duration(300).reduceMotion(RM)} style={styles.inicio}>
            <InsigniaEjeVista eje={eje} metal="oro" tamano={110} />
            <Text style={styles.inicioTitulo}>{titulo}</Text>
            <Text style={styles.inicioTexto}>
              Completaste el eje de {nombre}. Demuestra lo que aprendiste: {PREGUNTAS_PRUEBA} preguntas tipo PAES, sin ver la corrección hasta el final.
            </Text>
            <View style={styles.metales}>
              {(Object.keys(MINIMO_METAL) as Metal[]).map((m) => (
                <View key={m} style={[styles.metal, { borderColor: `${COLORES_METAL[m][2]}88` }]}>
                  <InsigniaEjeVista eje={eje} metal={m} tamano={40} />
                  <Text style={[styles.metalNombre, { color: COLORES_METAL[m][2] }]}>{NOMBRE_METAL[m]}</Text>
                  <Text style={styles.metalMin}>desde {MINIMO_METAL[m]} %</Text>
                </View>
              ))}
            </View>
            <Text style={styles.nota}>Puedes repetirla cuando quieras: siempre se guarda tu mejor insignia.</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <BotonPrincipal texto={fase === 'cargando' ? 'Preparando la prueba…' : 'Comenzar la prueba'} icono="play" onPress={comenzar} deshabilitado={fase === 'cargando'} />
          </Animated.View>
        ) : fase === 'resultado' && resultado ? (
          <Resultado eje={eje} titulo={titulo} resultado={resultado} preguntas={preguntas} onOtraVez={onOtraVez} />
        ) : pregunta ? (
          <View style={{ gap: 14 }}>
            <View style={styles.progresoFila}>
              <Text style={styles.progresoTxt}>
                Pregunta {indice + 1} de {preguntas.length}
              </Text>
              <Text style={styles.progresoTxt}>{respondidas} respondidas</Text>
            </View>
            <View style={styles.barra}>
              <View style={[styles.relleno, { width: `${(respondidas / preguntas.length) * 100}%` }]} />
            </View>

            <View style={styles.tarjetaPregunta}>
              <HtmlWebView key={`p-${pregunta.id}`} tema="pregunta" html={pregunta.enunciado_html} svg={pregunta.imagen_svg} imagenUrl={pregunta.imagen_url} />
            </View>

            <View style={{ gap: 10 }}>
              {pregunta.alternativas.map((a, i) => {
                const sel = elegidas[pregunta.id] === a.id;
                return (
                  <Pressable
                    key={a.id}
                    disabled={fase === 'enviando'}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: sel }}
                    accessibilityLabel={`${LETRAS[i] ?? i + 1}. ${a.texto}`}
                    onPress={() => {
                      setElegidas((e) => ({ ...e, [pregunta.id]: a.id }));
                      setError('');
                    }}
                    style={({ pressed }) => [styles.alternativa, sel && styles.altElegida, pressed && { opacity: 0.85 }]}>
                    <View style={[styles.letra, sel && { backgroundColor: '#6366f1' }]}>
                      <Text style={styles.letraTexto}>{LETRAS[i] ?? i + 1}</Text>
                    </View>
                    <Text style={styles.altTexto}>{a.texto}</Text>
                    <Ionicons name={sel ? 'radio-button-on' : 'radio-button-off'} size={24} color={sel ? '#a78bfa' : colors.textMuted} />
                  </Pressable>
                );
              })}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.navegador}>
              {preguntas.map((p, i) => (
                <Pressable
                  key={p.id}
                  onPress={() => irA(i)}
                  accessibilityLabel={`Pregunta ${i + 1}${elegidas[p.id] !== undefined ? ', respondida' : ', sin responder'}`}
                  style={[styles.numero, elegidas[p.id] !== undefined && styles.numeroHecho, i === indice && styles.numeroActual]}>
                  <Text style={[styles.numeroTexto, (elegidas[p.id] !== undefined || i === indice) && { color: '#ffffff' }]}>{i + 1}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <View style={styles.fila}>
              <Pressable
                onPress={() => irA(Math.max(0, indice - 1))}
                disabled={indice === 0}
                accessibilityRole="button"
                accessibilityLabel="Pregunta anterior"
                style={[styles.botonSecundario, indice === 0 && { opacity: 0.4 }]}>
                <Ionicons name="chevron-back" size={20} color="#ffffff" />
              </Pressable>
              <View style={{ flex: 1 }}>
                {indice < preguntas.length - 1 ? (
                  <BotonPrincipal texto="Siguiente" icono="chevron-forward" onPress={() => irA(indice + 1)} />
                ) : (
                  <BotonPrincipal
                    texto={fase === 'enviando' ? 'Corrigiendo…' : 'Entregar la prueba'}
                    icono="checkmark-done"
                    onPress={entregar}
                    deshabilitado={fase === 'enviando'}
                  />
                )}
              </View>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function BotonPrincipal({
  texto,
  icono,
  onPress,
  deshabilitado = false,
}: {
  texto: string;
  icono: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  deshabilitado?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={deshabilitado} accessibilityRole="button" accessibilityLabel={texto} style={({ pressed }) => [{ opacity: deshabilitado ? 0.6 : pressed ? 0.85 : 1 }]}>
      <LinearGradient colors={['#7c3aed', '#4f46e5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.botonPrincipal}>
        <Text style={styles.botonPrincipalTxt}>{texto}</Text>
        <Ionicons name={icono} size={18} color="#ffffff" />
      </LinearGradient>
    </Pressable>
  );
}

function Resultado({
  eje,
  titulo,
  resultado,
  preguntas,
  onOtraVez,
}: {
  eje: ClaveEje;
  titulo: string;
  resultado: ResultadoPrueba;
  preguntas: PreguntaBanco[];
  onOtraVez: () => void;
}) {
  const [reclamada, setReclamada] = useState(false);
  const [verRevision, setVerRevision] = useState(false);
  const vuelo = useSharedValue(0);
  const estiloVuelo = useAnimatedStyle(() => ({
    transform: [{ translateY: -160 * vuelo.get() }, { scale: 1 - 0.55 * vuelo.get() }],
    opacity: 1 - vuelo.get(),
  }));
  const relojRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (relojRef.current) clearTimeout(relojRef.current);
    },
    [],
  );

  const { metal, mejor, mejora, porcentaje, correctas, total } = resultado;
  const conservada = !mejora && mejor && mejor.metal !== metal;
  const falladas = resultado.detalle.filter((d) => !d.correcta);
  const paraBronce = Math.max(0, Math.ceil((MINIMO_METAL.bronce * total) / 100) - correctas);

  const reclamar = () => {
    vuelo.set(withSequence(withTiming(0.08, { duration: 160 }), withTiming(1, { duration: 650, easing: Easing.in(Easing.cubic), reduceMotion: RM })));
    relojRef.current = setTimeout(() => setReclamada(true), 820);
  };

  return (
    <View style={{ gap: 16 }}>
      <Animated.View entering={FadeInDown.duration(350).reduceMotion(RM)} style={styles.resultadoCaja}>
        <Text style={styles.porcentaje}>{porcentaje} %</Text>
        <Text style={styles.resultadoSub}>
          {correctas} de {total} correctas
        </Text>

        {metal && !reclamada ? (
          <Animated.View entering={ZoomIn.duration(500).delay(250).reduceMotion(RM)} style={[styles.insigniaGrande, estiloVuelo]}>
            <InsigniaEjeVista eje={eje} metal={metal} tamano={130} />
          </Animated.View>
        ) : null}

        {metal ? (
          reclamada || (!mejora && !conservada) ? (
            <Animated.View entering={FadeIn.duration(300).reduceMotion(RM)} style={styles.guardada}>
              <Ionicons name="checkmark-circle" size={22} color="#4ade80" />
              <Text style={styles.guardadaTxt}>
                {reclamada ? `¡${titulo} · ${NOMBRE_METAL[metal]} quedó en tu perfil!` : `Ya tenías ${titulo} · ${NOMBRE_METAL[metal]} en tu perfil.`}
              </Text>
            </Animated.View>
          ) : (
            <>
              <Text style={[styles.metalGanado, { color: COLORES_METAL[metal][2] }]}>
                {titulo} · {NOMBRE_METAL[metal]}
              </Text>
              {conservada && mejor ? (
                <Text style={styles.resultadoSub}>
                  Tu mejor insignia sigue siendo {NOMBRE_METAL[mejor.metal].toLowerCase()} ({mejor.porcentaje} %).
                </Text>
              ) : (
                <BotonPrincipal texto="Reclamar insignia" icono="ribbon" onPress={reclamar} />
              )}
            </>
          )
        ) : (
          <View style={{ gap: 6, alignItems: 'center' }}>
            <InsigniaEjeVista eje={eje} metal={null} tamano={90} />
            <Text style={styles.metalGanado}>¡Casi!</Text>
            <Text style={styles.resultadoSub}>
              Te {paraBronce === 1 ? 'faltó 1 respuesta correcta' : `faltaron ${paraBronce} respuestas correctas`} para el bronce (50 %). Revisa las preguntas falladas, repasa y vuelve a intentarlo.
            </Text>
          </View>
        )}
      </Animated.View>

      {falladas.length > 0 && (
        <View style={styles.revision}>
          <Pressable onPress={() => setVerRevision((v) => !v)} style={styles.revisionCabecera} accessibilityRole="button">
            <Text style={styles.revisionTitulo}>Preguntas falladas ({falladas.length})</Text>
            <Ionicons name={verRevision ? 'chevron-up' : 'chevron-down'} size={20} color="#c4b5fd" />
          </Pressable>
          {verRevision &&
            falladas.map((d) => {
              const p = preguntas.find((q) => q.id === d.question_id);
              if (!p) return null;
              const tuya = p.alternativas.find((a) => a.id === d.option_id)?.texto;
              const buena = p.alternativas.find((a) => a.id === d.correct_option_id)?.texto;
              return (
                <View key={d.question_id} style={styles.fallada}>
                  <Text style={styles.falladaEnunciado}>
                    {preguntas.indexOf(p) + 1}. {textoCorto(p.enunciado_html) || 'Pregunta con figura'}
                  </Text>
                  <Text style={styles.falladaMal}>✕ Tu respuesta: {tuya}</Text>
                  <Text style={styles.falladaBien}>✓ Correcta: {buena}</Text>
                </View>
              );
            })}
          {verRevision && <Text style={styles.nota}>Puedes ver la solución paso a paso de estas preguntas en «Mis errores» del banco.</Text>}
        </View>
      )}

      <View style={{ gap: 10 }}>
        {reclamada && (
          <BotonPrincipal texto="Ver mis insignias" icono="person-circle" onPress={() => router.replace('/perfil' as Href)} />
        )}
        <Pressable onPress={onOtraVez} accessibilityRole="button" style={styles.botonTexto}>
          <Ionicons name="refresh" size={18} color="#c4b5fd" />
          <Text style={styles.botonTextoTxt}>{metal === 'oro' ? 'Rendirla otra vez' : 'Intentar de nuevo para subir de nivel'}</Text>
        </Pressable>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.botonTexto}>
          <Ionicons name="map-outline" size={18} color="#c4b5fd" />
          <Text style={styles.botonTextoTxt}>Volver a la ruta</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { padding: Spacing.three, gap: 14 },
  inicio: { alignItems: 'center', gap: 14, paddingTop: 8 },
  inicioTitulo: { color: '#fde68a', fontSize: 24, fontWeight: '900', textAlign: 'center' },
  inicioTexto: { color: colors.textSecondary, fontSize: 15, lineHeight: 22, textAlign: 'center', fontWeight: '600' },
  metales: { flexDirection: 'row', gap: 8, alignSelf: 'stretch' },
  metal: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, borderRadius: 14, borderWidth: 1.5, backgroundColor: colors.surface },
  metalNombre: { fontSize: 14, fontWeight: '900' },
  metalMin: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  nota: { color: colors.textMuted, fontSize: 12.5, fontWeight: '600', textAlign: 'center' },
  error: { color: '#fca5a5', fontSize: 13.5, fontWeight: '700', textAlign: 'center' },
  botonPrincipal: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 15, paddingHorizontal: 22, borderRadius: 16, alignSelf: 'stretch' },
  botonPrincipalTxt: { color: '#ffffff', fontSize: 16, fontWeight: '900' },
  botonSecundario: { width: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  botonTexto: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10 },
  botonTextoTxt: { color: '#c4b5fd', fontSize: 14.5, fontWeight: '800' },
  fila: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  progresoFila: { flexDirection: 'row', justifyContent: 'space-between' },
  progresoTxt: { color: colors.textSecondary, fontSize: 13, fontWeight: '800' },
  barra: { height: 8, borderRadius: 4, backgroundColor: colors.surface, overflow: 'hidden' },
  relleno: { height: '100%', borderRadius: 4, backgroundColor: ORO },
  tarjetaPregunta: { backgroundColor: '#1b2135', padding: 18, borderRadius: 16 },
  alternativa: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface },
  altElegida: { borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.18)' },
  letra: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.10)' },
  letraTexto: { color: '#f8fafc', fontSize: 13, fontWeight: '800' },
  altTexto: { flex: 1, color: colors.text, fontSize: 16, lineHeight: 23 },
  navegador: { gap: 8, paddingVertical: 2 },
  numero: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
  numeroHecho: { backgroundColor: 'rgba(99,102,241,0.35)', borderColor: '#6366f1' },
  numeroActual: { borderColor: ORO, borderWidth: 2.5 },
  numeroTexto: { color: colors.textMuted, fontSize: 14, fontWeight: '800' },
  resultadoCaja: { alignItems: 'center', gap: 10, padding: 20, borderRadius: 20, borderWidth: 1.5, borderColor: 'rgba(251,191,36,0.35)', backgroundColor: '#141a2e' },
  porcentaje: { color: '#ffffff', fontSize: 44, fontWeight: '900' },
  resultadoSub: { color: colors.textSecondary, fontSize: 14, fontWeight: '700', textAlign: 'center', lineHeight: 20 },
  insigniaGrande: { marginVertical: 6 },
  metalGanado: { color: '#fde68a', fontSize: 19, fontWeight: '900', textAlign: 'center' },
  guardada: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14, backgroundColor: 'rgba(34,197,94,0.12)', borderWidth: 1, borderColor: 'rgba(74,222,128,0.4)' },
  guardadaTxt: { flexShrink: 1, color: '#bbf7d0', fontSize: 14, fontWeight: '800' },
  revision: { gap: 10, padding: 14, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  revisionCabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  revisionTitulo: { color: '#e2e8f0', fontSize: 15, fontWeight: '900' },
  fallada: { gap: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  falladaEnunciado: { color: colors.text, fontSize: 14, fontWeight: '700', lineHeight: 20 },
  falladaMal: { color: '#fca5a5', fontSize: 13.5, fontWeight: '700' },
  falladaBien: { color: '#86efac', fontSize: 13.5, fontWeight: '700' },
});
