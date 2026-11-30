import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HtmlWebView } from '@/components/banco/html-webview';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { TutorPanel } from '@/components/banco/tutor-panel';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import {
  cargarPractica,
  COLOR_EJE,
  EJE_TODOS,
  COLOR_EJE_DEFECTO,
  ICONO_EJE,
  responderPregunta,
  type Dificultad,
  type Nivel,
  type PreguntaBanco,
  type RespuestaBanco,
} from '@/lib/banco';

const colors = Colors.dark;
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const ETIQUETA_DIFICULTAD: Record<string, string> = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' };
const COLOR_DIFICULTAD: Record<string, string> = { facil: '#22c55e', medio: '#fbbf24', dificil: '#f87171' };

/** Lo que ya se respondió de una pregunta (se guarda en el servidor al confirmar). */
type Registro = { elegida: number; correcta: boolean; respuesta: RespuestaBanco };

/** HTML a texto plano (sin figuras ni etiquetas). */
function aTexto(html: string): string {
  return html
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Texto corto del enunciado para la lista del resumen. */
function textoCorto(html: string): string {
  const limpio = aTexto(html);
  return limpio.length > 90 ? `${limpio.slice(0, 90)}…` : limpio;
}

/** Tanda de práctica: puedes moverte entre las preguntas y dejar alguna sin responder. */
export default function PracticaScreen() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  const { eje, nivel, dificultad, modo } = useLocalSearchParams<{
    eje: string;
    nivel?: Nivel;
    dificultad?: Dificultad;
    modo?: string;
  }>();
  // Cambiar la key reinicia la tanda completa ("Otra tanda")
  const [tanda, setTanda] = useState(0);

  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;

  return (
    <Tanda
      key={tanda}
      eje={eje}
      nivel={nivel}
      dificultad={dificultad}
      soloErrores={modo === 'errores'}
      onOtraTanda={() => setTanda((n) => n + 1)}
    />
  );
}

/** Botón principal con degradado y flecha; apagado con un texto de ayuda si falta una acción previa. */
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

/** Acceso al tutor: botón de contorno con el ícono de IA. */
function BotonTutor({ etiqueta, onPress }: { etiqueta: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.botonTutor, { opacity: pressed ? 0.85 : 1 }]}>
      <Ionicons name="sparkles" size={18} color="#c4b5fd" />
      <Text style={styles.botonTutorTexto}>{etiqueta}</Text>
    </Pressable>
  );
}

function Tanda({
  eje,
  nivel,
  dificultad,
  soloErrores,
  onOtraTanda,
}: {
  eje: string;
  nivel?: Nivel;
  dificultad?: Dificultad;
  soloErrores: boolean;
  onOtraTanda: () => void;
}) {
  const insets = useSafeAreaInsets();

  const [preguntas, setPreguntas] = useState<PreguntaBanco[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [indice, setIndice] = useState(0);
  // Estado por pregunta (por id): así puedes ir y volver sin perder lo marcado
  const [seleccion, setSeleccion] = useState<Record<number, number>>({});
  const [registros, setRegistros] = useState<Record<number, Registro>>({});
  const [solucionAbierta, setSolucionAbierta] = useState<Record<number, boolean>>({});
  const [enviando, setEnviando] = useState(false);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [sinMas, setSinMas] = useState(false);
  const [terminada, setTerminada] = useState(false);
  const [abiertaResumen, setAbiertaResumen] = useState<number | null>(null);
  const [tutorAbierto, setTutorAbierto] = useState(false);
  const scroll = useRef<ScrollView>(null);

  /** Repasando errores se vuelve a «Mis errores» (no al hub del banco, que queda debajo en la pila). */
  const salir = useCallback(() => {
    if (soloErrores) router.replace('/errores');
    else router.back();
  }, [soloErrores]);

  useEffect(() => {
    if (!soloErrores) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      salir();
      return true;
    });
    return () => sub.remove();
  }, [soloErrores, salir]);

  useEffect(() => {
    let activo = true;
    cargarPractica(eje, { nivel, dificultad }, 10, [], soloErrores)
      .then((r) => activo && setPreguntas(r))
      .catch(
        (e) =>
          activo &&
          setError(
            e instanceof ApiError && e.status === 404
              ? soloErrores
                ? '¡No tienes errores pendientes! Sigue practicando.'
                : 'No hay ejercicios con esos filtros.'
              : e instanceof ApiError
                ? e.message
                : 'No pudimos cargar los ejercicios.'
          )
      );
    return () => {
      activo = false;
    };
  }, [eje, nivel, dificultad, soloErrores]);

  const colorEje = soloErrores && eje === EJE_TODOS ? '#f87171' : (COLOR_EJE[eje] ?? COLOR_EJE_DEFECTO);
  const titulo = !soloErrores ? eje : eje === EJE_TODOS ? 'Repasar errores' : `Errores · ${eje}`;
  const total = preguntas?.length ?? 0;
  const pregunta = preguntas?.[indice];
  const registro = pregunta ? registros[pregunta.id] : undefined;
  const resultado = registro?.respuesta ?? null;
  const elegida = pregunta ? (registro?.elegida ?? seleccion[pregunta.id] ?? null) : null;
  // La explicación aparece abierta al responder y se puede plegar
  const verSolucion = pregunta ? (solucionAbierta[pregunta.id] ?? !!registro) : false;
  const respondidas = Object.keys(registros).length;
  const pendientes = total - respondidas;
  const correctas = Object.values(registros).filter((r) => r.correcta).length;

  const irA = (i: number) => {
    if (i < 0 || i >= total) return;
    setIndice(i);
    setError(null);
    setTutorAbierto(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  /** Primera pregunta sin responder después de la actual (da la vuelta al final). */
  const siguientePendiente = (): number => {
    if (!preguntas) return -1;
    for (let k = 1; k <= total; k++) {
      const j = (indice + k) % total;
      if (!registros[preguntas[j].id]) return j;
    }
    return -1;
  };

  /** Tocar una alternativa solo la marca; la respuesta se envía al confirmar. */
  const marcar = (alternativaId: number) => {
    if (!pregunta || resultado || enviando) return;
    setSeleccion((s) => ({ ...s, [pregunta.id]: alternativaId }));
  };

  const confirmar = async () => {
    if (!pregunta || elegida === null || resultado || enviando) return;
    setEnviando(true);
    setError(null);
    try {
      const r = await responderPregunta(pregunta.id, elegida);
      setRegistros((m) => ({ ...m, [pregunta.id]: { elegida, correcta: r.is_correct, respuesta: r } }));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos guardar tu respuesta.');
    } finally {
      setEnviando(false);
    }
  };

  /** Agrega 10 preguntas más a la misma práctica (sin repetir) y salta a la primera nueva. */
  const cargarMas = async () => {
    if (!preguntas || cargandoMas) return;
    setCargandoMas(true);
    setError(null);
    try {
      const nuevas = await cargarPractica(
        eje,
        { nivel, dificultad },
        10,
        preguntas.map((p) => p.id),
        soloErrores
      );
      if (nuevas.length === 0) {
        setSinMas(true);
        setTerminada(true);
        return;
      }
      const primera = preguntas.length;
      setPreguntas([...preguntas, ...nuevas]);
      setTerminada(false);
      setIndice(primera);
      setTutorAbierto(false);
      scroll.current?.scrollTo({ y: 0, animated: false });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos cargar más ejercicios.');
    } finally {
      setCargandoMas(false);
    }
  };

  /** Tras responder: ir a la siguiente sin responder o, si no queda ninguna, cargar 10 más. */
  const continuar = () => {
    const j = siguientePendiente();
    if (j !== -1) irA(j);
    else if (sinMas) setTerminada(true);
    else cargarMas();
  };

  const seguirRespondiendo = () => {
    const j = preguntas?.findIndex((p) => !registros[p.id]) ?? -1;
    setTerminada(false);
    if (j >= 0) irA(j);
  };

  const estiloAlternativa = (id: number) => {
    if (!resultado) return id === elegida ? styles.altElegida : null;
    if (id === resultado.correct_option_id) return styles.altCorrecta;
    if (id === elegida) return styles.altIncorrecta;
    return null;
  };

  let cuerpo;
  if (error && !preguntas) {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>{error}</Text>
        <Pressable onPress={soloErrores ? salir : onOtraTanda} style={styles.botonPrimario}>
          <Text style={styles.botonPrimarioTexto}>{soloErrores ? 'Volver al banco' : 'Reintentar'}</Text>
        </Pressable>
      </View>
    );
  } else if (!preguntas) {
    cuerpo = (
      <View style={styles.centro}>
        <ActivityIndicator color="#a78bfa" />
      </View>
    );
  } else if (terminada) {
    const pct = total > 0 ? Math.round((correctas / total) * 100) : 0;
    cuerpo = (
      <ScrollView
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Ionicons name={pct >= 60 ? 'trophy' : 'ribbon-outline'} size={52} color="#fbbf24" />
          <Text style={styles.resumenTitulo}>
            {correctas} de {total} correctas
          </Text>
          <Text style={styles.mensaje}>
            {pendientes > 0
              ? `Te ${pendientes === 1 ? 'queda 1 pregunta' : `quedan ${pendientes} preguntas`} sin responder.`
              : pct >= 80
                ? 'Excelente resultado. Sigue con 10 más para consolidar.'
                : pct >= 50
                  ? 'Vas bien. Repasa las que fallaste y vuelve a intentar.'
                  : 'Todavía hay que practicar este eje. Revisa las soluciones y sigue practicando.'}
          </Text>
        </View>

        <Text style={styles.listaTitulo}>Tus respuestas</Text>
        <View style={{ gap: 8 }}>
          {preguntas.map((p, i) => {
            const reg = registros[p.id];
            const resumen = `${i + 1}. ${textoCorto(p.enunciado_html) || 'Pregunta con figura'}`;

            if (!reg) {
              return (
                <View key={p.id} style={styles.filaResultado}>
                  <Pressable
                    onPress={() => {
                      setTerminada(false);
                      irA(i);
                    }}
                    style={styles.filaCabecera}>
                    <View style={[styles.marca, styles.marcaPendiente]}>
                      <Ionicons name="remove" size={16} color="#cbd5e1" />
                    </View>
                    <Text style={styles.filaTexto} numberOfLines={2}>
                      {resumen}
                    </Text>
                    <Text style={styles.enlaceResponder}>Responder</Text>
                  </Pressable>
                </View>
              );
            }

            const abiertaAhora = abiertaResumen === p.id;
            const hayExplicacion = !!(reg.respuesta.pista_html || reg.respuesta.solucion_html);
            return (
              <View key={p.id} style={styles.filaResultado}>
                <Pressable
                  disabled={!hayExplicacion}
                  onPress={() => setAbiertaResumen(abiertaAhora ? null : p.id)}
                  style={styles.filaCabecera}>
                  <View style={[styles.marca, reg.correcta ? styles.marcaOk : styles.marcaError]}>
                    <Ionicons name={reg.correcta ? 'checkmark' : 'close'} size={16} color="#ffffff" />
                  </View>
                  <Text style={styles.filaTexto} numberOfLines={2}>
                    {resumen}
                  </Text>
                  {hayExplicacion && (
                    <Ionicons name={abiertaAhora ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
                  )}
                </Pressable>
                {abiertaAhora && (
                  <View style={[styles.explicacionCuerpo, { marginTop: 8 }]}>
                    {reg.respuesta.pista_html && <HtmlWebView html={reg.respuesta.pista_html} tema="oscuro" />}
                    {reg.respuesta.solucion_html && <HtmlWebView html={reg.respuesta.solucion_html} tema="oscuro" />}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {pendientes > 0 ? (
          <>
            <Pressable onPress={seguirRespondiendo} style={styles.botonPrimario}>
              <Text style={styles.botonPrimarioTexto}>Seguir respondiendo</Text>
            </Pressable>
            <Pressable onPress={salir} style={styles.botonSecundario}>
              <Text style={styles.botonSecundarioTexto}>Salir de la tanda</Text>
            </Pressable>
          </>
        ) : (
          <>
            {sinMas ? (
              <Text style={styles.mensaje}>
                {soloErrores
                  ? 'No te quedan más errores por repasar. ¡Bien hecho!'
                  : 'Ya no quedan más ejercicios con estos filtros.'}
              </Text>
            ) : (
              <Pressable onPress={cargarMas} disabled={cargandoMas} style={styles.botonPrimario}>
                {cargandoMas ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.botonPrimarioTexto}>Seguir con 10 más</Text>
                )}
              </Pressable>
            )}
            <Pressable onPress={salir} style={styles.botonSecundario}>
              <Text style={styles.botonSecundarioTexto}>Volver a los ejes</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    );
  } else if (pregunta) {
    const ok = !!resultado?.is_correct;
    const indiceCorrecta = resultado
      ? pregunta.alternativas.findIndex((a) => a.id === resultado.correct_option_id)
      : -1;
    const letraCorrecta = indiceCorrecta >= 0 ? (LETRAS[indiceCorrecta] ?? String(indiceCorrecta + 1)) : null;
    const textoCorrecta = indiceCorrecta >= 0 ? pregunta.alternativas[indiceCorrecta].texto : null;
    // Con solución paso a paso, la pista va en la tarjeta de resultado; sin ella, es la explicación
    const cuerpoExplicacion = resultado ? (resultado.solucion_html ?? resultado.pista_html) : null;
    const resumenCorto = resultado?.solucion_html && resultado.pista_html ? aTexto(resultado.pista_html) : null;
    cuerpo = (
      <>
        <ScrollView
          ref={scroll}
          contentContainerStyle={[
            styles.scroll,
            ContenidoCentrado,
            { paddingBottom: insets.bottom + 110 },
          ]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.hojaPregunta}>
          <LinearGradient colors={['#29264e', '#19243b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.progresoFila}>
            <Ionicons name="locate-outline" size={20} color="#a78bfa" />
            <Text style={styles.progresoTexto}>
              Pregunta {indice + 1} de {total}
            </Text>
            {pregunta.dificultad && (
              <Text
                style={[
                  styles.etiquetaDificultad,
                  {
                    color: COLOR_DIFICULTAD[pregunta.dificultad],
                    backgroundColor: `${COLOR_DIFICULTAD[pregunta.dificultad]}26`,
                  },
                ]}>
                {ETIQUETA_DIFICULTAD[pregunta.dificultad]}
              </Text>
            )}
          </LinearGradient>
          <View style={styles.cuerpoPregunta}>
            <HtmlWebView key={`p-${pregunta.id}`} tema="pregunta" html={pregunta.enunciado_html}
              svg={pregunta.imagen_svg} imagenUrl={pregunta.imagen_url} />
          </View>
          </View>

          {/* Navegador: toca un número para ir a esa pregunta */}
          <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.navegador}>
            {preguntas.map((p, i) => {
              const reg = registros[p.id];
              const actual = i === indice;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => irA(i)}
                  accessibilityLabel={`Pregunta ${i + 1}${reg ? (reg.correcta ? ', correcta' : ', incorrecta') : ', sin responder'}`}
                  style={[
                    styles.numero,
                    reg && (reg.correcta ? styles.numeroOk : styles.numeroError),
                    actual && styles.numeroActual,
                  ]}>
                  <Text style={[styles.numeroTexto, (reg || actual) && { color: '#ffffff' }]}>{i + 1}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={{ gap: 10 }}>
            {pregunta.alternativas.map((a, i) => (
              <Pressable
                key={a.id}
                disabled={!!resultado || enviando}
                accessibilityRole="radio"
                accessibilityState={{ checked: elegida === a.id, disabled: !!resultado || enviando }}
                accessibilityLabel={`${LETRAS[i] ?? i + 1}. ${a.texto}${resultado && a.id === resultado.correct_option_id ? ', respuesta correcta' : ''}`}
                onPress={() => marcar(a.id)}
                style={({ pressed }) => [styles.alternativa, estiloAlternativa(a.id), pressed && { opacity: 0.85 }]}>
                <View
                  style={[
                    styles.letra,
                    !resultado && a.id === elegida && { backgroundColor: '#6366f1' },
                    resultado && a.id === resultado.correct_option_id && { backgroundColor: '#16a34a' },
                    resultado && a.id === elegida && !resultado.is_correct && { backgroundColor: '#dc2626' },
                  ]}>
                  <Text style={styles.letraTexto}>{LETRAS[i] ?? i + 1}</Text>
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

          {/* Antes de responder el tutor solo da pistas; no revela la respuesta */}
          {!resultado && (
            <BotonTutor etiqueta="Pídele una pista al tutor" onPress={() => setTutorAbierto(true)} />
          )}

          {resultado && (
            <View style={{ gap: 12 }}>
              <View style={[styles.feedback, ok ? styles.feedbackOk : styles.feedbackError]}>
                <View style={[styles.feedbackIcono, { backgroundColor: ok ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)' }]}>
                  <Ionicons name={ok ? 'checkmark' : 'close'} size={26} color={ok ? '#4ade80' : '#f87171'} />
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.feedbackTitulo}>{ok ? '¡Correcto!' : 'Incorrecta'}</Text>
                  {resumenCorto ? (
                    <Text style={styles.feedbackTexto} numberOfLines={4}>
                      {resumenCorto}
                    </Text>
                  ) : !ok ? (
                    <Text style={styles.feedbackTexto}>Revisa la explicación para ver dónde estuvo el error.</Text>
                  ) : null}
                  {letraCorrecta && (
                    <View style={[styles.pildora, ok ? styles.pildoraOk : styles.pildoraError]}>
                      <Text style={styles.pildoraTexto}>
                        Respuesta correcta: {letraCorrecta}
                        {textoCorrecta ? ` · ${textoCorrecta}` : ''}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {cuerpoExplicacion && (
                <View style={styles.explicacion}>
                  <Pressable
                    onPress={() => setSolucionAbierta((m) => ({ ...m, [pregunta.id]: !verSolucion }))}
                    style={styles.explicacionCabecera}>
                    <Ionicons name="book-outline" size={20} color="#c4b5fd" />
                    <Text style={styles.explicacionTitulo}>Explicación paso a paso</Text>
                    <Ionicons name={verSolucion ? 'chevron-up' : 'chevron-down'} size={20} color="#c4b5fd" />
                  </Pressable>
                  {verSolucion && (
                    <View style={styles.explicacionCuerpo}>
                      <HtmlWebView key={`e-${pregunta.id}`} html={cuerpoExplicacion} tema="oscuro" />
                    </View>
                  )}
                </View>
              )}

              <BotonTutor etiqueta="Pregúntale al tutor" onPress={() => setTutorAbierto(true)} />

              {resultado.video_url && (
                <Pressable onPress={() => Linking.openURL(resultado.video_url!)} style={styles.botonSecundario}>
                  <Ionicons name="logo-youtube" size={18} color="#f87171" />
                  <Text style={styles.botonSecundarioTexto}>Ver resolución en video</Text>
                </Pressable>
              )}
            </View>
          )}
        </ScrollView>

        <TutorPanel
          key={pregunta.id}
          visible={tutorAbierto}
          onCerrar={() => setTutorAbierto(false)}
          preguntaId={pregunta.id}
          respuestaUsuario={
            registro ? (pregunta.alternativas.find((a) => a.id === registro.elegida)?.texto ?? null) : null
          }
          respondida={!!registro}
          fallo={!!registro && !registro.correcta}
        />

        {/* Barra fija inferior: anterior · confirmar/continuar · siguiente */}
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
              {resultado ? (
                <BotonDegradado
                  etiqueta={pendientes === 0 && sinMas ? 'Ver resultado' : 'Siguiente pregunta'}
                  onPress={continuar}
                  cargando={cargandoMas}
                />
              ) : (
                <BotonDegradado
                  etiqueta="Confirmar respuesta"
                  onPress={confirmar}
                  deshabilitado={elegida === null}
                  cargando={enviando}
                  ayuda="Selecciona una alternativa"
                />
              )}
            </View>

            <Pressable
              onPress={() => irA(indice + 1)}
              disabled={indice >= total - 1}
              accessibilityLabel="Pregunta siguiente"
              style={[styles.botonFlecha, indice >= total - 1 && { opacity: 0.3 }]}>
              <Ionicons name="chevron-forward" size={22} color="#ffffff" />
            </Pressable>
          </View>
        </View>
      </>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.cabecera, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={salir}
          hitSlop={10}
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.cabeceraBtn, { opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name="chevron-back" size={24} color="#ffffff" />
        </Pressable>
        <View style={styles.cabeceraTitulo}>
          <View
            style={[
              styles.cabeceraIcono,
              { backgroundColor: `${colorEje}2e`, borderColor: `${colorEje}59` },
            ]}>
            <Ionicons name={soloErrores ? 'refresh-circle' : (ICONO_EJE[eje] ?? 'book-outline')} size={18} color={colorEje} />
          </View>
          <Text style={styles.cabeceraTexto} numberOfLines={1}>
            {titulo}
          </Text>
        </View>
        {preguntas && !terminada && respondidas > 0 ? (
          <Pressable onPress={() => setTerminada(true)} hitSlop={10} style={styles.cabeceraTerminar}>
            <Text style={styles.cabeceraTerminarTexto}>Terminar</Text>
          </Pressable>
        ) : (
          <View style={styles.cabeceraBtn} />
        )}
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
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
  },
  cabeceraBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  cabeceraTitulo: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  cabeceraIcono: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cabeceraTexto: { color: '#ffffff', fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  cabeceraTerminar: { minWidth: 40, height: 40, alignItems: 'flex-end', justifyContent: 'center' },
  cabeceraTerminarTexto: { color: '#c4b5fd', fontSize: 14, fontWeight: '700' },
  progresoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  progresoTexto: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '600' },
  etiquetaDificultad: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  navegador: { flexDirection: 'row', gap: 6 },
  numero: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  numeroOk: { backgroundColor: '#16a34a' },
  numeroError: { backgroundColor: '#dc2626' },
  numeroActual: { borderColor: '#a78bfa', backgroundColor: 'rgba(99,102,241,0.55)' },
  numeroTexto: { color: colors.textSecondary, fontSize: 13, fontWeight: '800' },
  hojaPregunta: { borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: '#3a4065' },
  cuerpoPregunta: { backgroundColor: '#1b2135', padding: 18 },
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
  altCorrecta: {
    borderColor: '#22c55e',
    backgroundColor: 'rgba(34,197,94,0.16)',
    shadowColor: '#22c55e',
    shadowOpacity: 0.45,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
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
  feedback: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  feedbackOk: { borderColor: '#22c55e', backgroundColor: 'rgba(20,83,45,0.55)' },
  feedbackError: { borderColor: '#ef4444', backgroundColor: 'rgba(127,29,29,0.5)' },
  feedbackIcono: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  feedbackTitulo: { color: '#ffffff', fontSize: 20, fontWeight: '800' },
  feedbackTexto: { color: '#e2e8f0', fontSize: 14, lineHeight: 20 },
  pildora: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 },
  pildoraOk: { backgroundColor: 'rgba(34,197,94,0.25)' },
  pildoraError: { backgroundColor: 'rgba(239,68,68,0.25)' },
  pildoraTexto: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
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
  botonSecundario: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  botonSecundarioTexto: { color: '#c4b5fd', fontSize: 14, fontWeight: '700' },
  botonTutor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.5)',
    backgroundColor: 'rgba(167,139,250,0.10)',
  },
  botonTutorTexto: { color: '#ddd6fe', fontSize: 14, fontWeight: '700' },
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
  barraFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  botonFlecha: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  resumenTitulo: { color: colors.text, fontSize: 26, fontWeight: '800' },
  listaTitulo: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: Spacing.two },
  filaResultado: { borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 12 },
  filaCabecera: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  filaTexto: { flex: 1, color: colors.textSecondary, fontSize: 14, lineHeight: 19 },
  marca: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  marcaOk: { backgroundColor: '#16a34a' },
  marcaError: { backgroundColor: '#dc2626' },
  marcaPendiente: { backgroundColor: 'rgba(255,255,255,0.10)' },
  enlaceResponder: { color: '#c4b5fd', fontSize: 13, fontWeight: '700' },
});
