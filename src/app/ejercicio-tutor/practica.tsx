import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CabeceraPantalla } from '@/components/banco/cabecera-pantalla';
import { HtmlWebView } from '@/components/banco/html-webview';
import { TutorPanel } from '@/components/banco/tutor-panel';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { CargandoEjercicio } from '@/components/ejercicio-tutor/cargando-ejercicio';
import { TutorEscribiendo } from '@/components/ejercicio-tutor/tutor-escribiendo';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import type { Dificultad } from '@/lib/banco';
import {
  explicarEjercicio,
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
const IMAGEN_TUTOR = require('../../../assets/images/tutor-ia.png');
const ETIQUETA_DIFICULTAD: Record<string, string> = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' };
const COLOR_DIFICULTAD: Record<string, string> = { facil: '#22c55e', medio: '#fbbf24', dificil: '#f87171' };

const mensajeError = (e: unknown) => (e instanceof ApiError ? e.message : 'No pudimos traer el ejercicio.');
const nuevoItem = (r: EntregaEjercicio): Item => ({ entrega: r, elegida: null, resultado: null, reportado: false });

/** Un ejercicio de la sesión con lo que el estudiante hizo en él (para volver atrás sin perderlo). */
type Item = {
  entrega: EntregaEjercicio;
  elegida: number | null;
  resultado: RespuestaTutor | null;
  reportado: boolean;
};

/** Pantalla «no quedan ejercicios»: solo desde aquí se pide al Tutor que cree uno. */
type Fin = {
  /** Uno ya respondido que se puede repasar (el tema no tiene más sin responder). */
  repaso: EntregaEjercicio | null;
  error: string | null;
};

/**
 * Ejercicios del Tutor de un tema, uno a la vez, con Anterior y Siguiente. «Siguiente» trae el
 * próximo guardado que no se haya visto en la sesión. Cuando no queda ninguno aparece la pantalla
 * para generar otro con el Tutor: nunca se crea uno sin que el estudiante lo pida.
 */
export default function EjercicioTutorPractica() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  const params = useLocalSearchParams<{ tema: string; dificultad: Dificultad; titulo?: string; restantes?: string }>();
  const { tema, dificultad, titulo } = params;
  const [items, setItems] = useState<Item[]>([]);
  const [pos, setPos] = useState(0);
  const [cargando, setCargando] = useState<'guardado' | 'crear' | null>('guardado');
  const [error, setError] = useState<string | null>(null);
  const [finTema, setFinTema] = useState<Fin | null>(null);
  // Ejercicios que todavía se pueden crear hoy (lo informa cada entrega)
  const [restantes, setRestantes] = useState(Number(params.restantes ?? 0));

  // Primer ejercicio: uno guardado; si no hay, la pantalla para generarlo
  useEffect(() => {
    let activo = true;
    pedirEjercicio(tema, dificultad, { soloGuardado: true })
      .then((r) => {
        if (!activo) return;
        setRestantes(r.restantes);
        if (r.repetido) setFinTema({ repaso: r, error: null });
        else setItems([nuevoItem(r)]);
      })
      .catch((e) => {
        if (!activo) return;
        if (e instanceof ApiError && e.status === 404) setFinTema({ repaso: null, error: null });
        else setError(mensajeError(e));
      })
      .finally(() => activo && setCargando(null));
    return () => {
      activo = false;
    };
  }, [tema, dificultad]);

  const agregar = (r: EntregaEjercicio) => {
    setRestantes(r.restantes);
    setItems((it) => [...it, nuevoItem(r)]);
    setPos(items.length);
    setFinTema(null);
  };

  /** Siguiente guardado que no se haya visto en la sesión. */
  const siguiente = async () => {
    if (pos < items.length - 1) {
      setPos(pos + 1);
      return;
    }
    setCargando('guardado');
    setError(null);
    try {
      const vistos = items.map((i) => i.entrega.ejercicio.id);
      const r = await pedirEjercicio(tema, dificultad, { soloGuardado: true, excluir: vistos });
      setRestantes(r.restantes);
      if (r.repetido || vistos.includes(r.ejercicio.id)) {
        setFinTema({ repaso: vistos.includes(r.ejercicio.id) ? null : r, error: null });
      } else {
        agregar(r);
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) setFinTema({ repaso: null, error: null });
      else setError(mensajeError(e));
    } finally {
      setCargando(null);
    }
  };

  /** El Tutor crea uno nuevo (gasta 1 consulta). */
  const crear = async () => {
    setCargando('crear');
    setError(null);
    try {
      const vistos = items.map((i) => i.entrega.ejercicio.id);
      agregar(await pedirEjercicio(tema, dificultad, { nuevo: true, excluir: vistos }));
    } catch (e) {
      setFinTema((f) => ({ repaso: f?.repaso ?? null, error: mensajeError(e) }));
    } finally {
      setCargando(null);
    }
  };

  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;

  const respondidas = items.filter((i) => i.resultado);
  const correctas = respondidas.filter((i) => i.resultado?.is_correct).length;
  const actual = items[pos];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CabeceraPantalla
        titulo="Ejercicio del Tutor"
        icono="sparkles"
        color={ACENTO}
        accion={
          respondidas.length > 0 ? (
            <Text style={styles.marcador}>
              {correctas}/{respondidas.length}
            </Text>
          ) : undefined
        }
      />
      {cargando ? (
        <CargandoEjercicio tema={titulo} modo={cargando === 'crear' ? 'crear' : 'buscar'} />
      ) : finTema ? (
        <FinTema
          hayVistos={items.length > 0}
          repaso={finTema.repaso}
          error={finTema.error}
          restantes={restantes}
          onCrear={crear}
          onRepasar={finTema.repaso ? () => agregar(finTema.repaso!) : undefined}
          onVolver={items.length > 0 ? () => (setFinTema(null), setPos(items.length - 1)) : undefined}
        />
      ) : error || !actual ? (
        <View style={styles.centro}>
          <Ionicons name="alert-circle-outline" size={40} color="#fca5a5" />
          <Text style={styles.mensaje}>{error ?? 'No pudimos traer el ejercicio.'}</Text>
          {items.length > 0 ? (
            <Pressable onPress={() => setError(null)} style={styles.botonPrimario}>
              <Text style={styles.botonPrimarioTexto}>Volver al ejercicio</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => router.back()} style={styles.botonPrimario}>
              <Text style={styles.botonPrimarioTexto}>Volver a los temas</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <Ejercicio
          key={actual.entrega.ejercicio.id}
          item={actual}
          posicion={pos + 1}
          total={items.length}
          titulo={titulo}
          onCambio={(c) => setItems((it) => it.map((x, i) => (i === pos ? { ...x, ...c } : x)))}
          onAnterior={pos > 0 ? () => setPos(pos - 1) : undefined}
          onSiguiente={siguiente}
        />
      )}
    </View>
  );
}

/** No quedan ejercicios sin ver: generar otro con el Tutor, repasar o volver. */
function FinTema({
  hayVistos,
  repaso,
  error,
  restantes,
  onCrear,
  onRepasar,
  onVolver,
}: {
  hayVistos: boolean;
  repaso: EntregaEjercicio | null;
  error: string | null;
  restantes: number;
  onCrear: () => void;
  onRepasar?: () => void;
  onVolver?: () => void;
}) {
  const puede = restantes > 0;
  return (
    <ScrollView contentContainerStyle={[styles.scroll, ContenidoCentrado, styles.finScroll]}>
      <View style={styles.finTarjeta}>
        <TutorEscribiendo />
        <Text style={styles.finTitulo}>
          {hayVistos || repaso ? 'No quedan ejercicios por ver' : 'Este tema aún no tiene ejercicios'}
        </Text>
        <Text style={styles.finTexto}>
          {hayVistos || repaso
            ? 'Ya viste todos los ejercicios guardados de este tema y dificultad. El Tutor puede crear uno nuevo y revisarlo antes de mostrártelo.'
            : 'El Tutor puede crear el primero y revisarlo antes de mostrártelo.'}
        </Text>
        {!!error && <Text style={[styles.finTexto, { color: '#fca5a5' }]}>{error}</Text>}
        <BotonDegradado
          etiqueta="Generar otro ejercicio con el Tutor"
          onPress={onCrear}
          deshabilitado={!puede}
          ayuda="Ya no puedes crear más ejercicios hoy"
        />
        <Text style={styles.finCupo}>
          {puede
            ? `Puedes crear ${restantes} ${restantes === 1 ? 'ejercicio más' : 'ejercicios más'} hoy.`
            : 'Mañana podrás crear más. Mientras, repasa los que ya tienes.'}
        </Text>
      </View>
      {onRepasar && (
        <Pressable onPress={onRepasar} style={styles.finEnlace} hitSlop={8}>
          <Ionicons name="refresh" size={16} color="#c4b5fd" />
          <Text style={styles.finEnlaceTexto}>Repasar uno que ya respondiste</Text>
        </Pressable>
      )}
      {onVolver && (
        <Pressable onPress={onVolver} style={styles.finEnlace} hitSlop={8}>
          <Ionicons name="chevron-back" size={16} color="#c4b5fd" />
          <Text style={styles.finEnlaceTexto}>Volver al último ejercicio</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

function Ejercicio({
  item,
  posicion,
  total,
  titulo,
  onCambio,
  onAnterior,
  onSiguiente,
}: {
  item: Item;
  posicion: number;
  total: number;
  titulo?: string;
  onCambio: (c: Partial<Item>) => void;
  onAnterior?: () => void;
  onSiguiente: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { entrega, elegida, resultado, reportado } = item;
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [verSolucion, setVerSolucion] = useState(true);
  const [reporteAbierto, setReporteAbierto] = useState(false);
  const [tutorAbierto, setTutorAbierto] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const setElegida = (id: number) => onCambio({ elegida: id });

  const confirmar = async () => {
    if (elegida === null || resultado || enviando) return;
    setEnviando(true);
    setError(null);
    try {
      onCambio({ resultado: await responderEjercicio(entrega.ejercicio.id, elegida) });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos guardar tu respuesta.');
    } finally {
      setEnviando(false);
    }
  };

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
            <Text style={styles.hojaPosicion}>
              Ejercicio {posicion} de {total}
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
          <Text style={styles.nota}>Repaso de un ejercicio que ya respondiste.</Text>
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

            {/* Chat con el Tutor sobre este ejercicio: dudas, otra forma de explicarlo, dónde estuvo el error */}
            <Pressable
              onPress={() => setTutorAbierto(true)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.tutorBoton, pressed && { opacity: 0.85 }]}>
              <LinearGradient
                colors={['rgba(124,58,237,0.30)', 'rgba(79,70,229,0.18)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.tutorBotonIcono}>
                <Image source={IMAGEN_TUTOR} style={styles.tutorBotonImagen} resizeMode="contain" />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.tutorBotonTitulo}>Explicar con el Tutor</Text>
                <Text style={styles.tutorBotonTexto}>
                  {ok ? 'Pregúntale lo que no te quedó claro.' : 'Te muestra dónde estuvo el error y cómo resolverlo.'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#c4b5fd" />
            </Pressable>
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
        <View style={styles.filaNavegacion}>
          <Pressable
            onPress={onAnterior}
            disabled={!onAnterior || enviando}
            accessibilityRole="button"
            accessibilityLabel="Ejercicio anterior"
            style={({ pressed }) => [styles.botonNav, !onAnterior && { opacity: 0.35 }, pressed && { opacity: 0.7 }]}>
            <Ionicons name="chevron-back" size={22} color="#ffffff" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <BotonDegradado
              etiqueta={resultado ? 'Siguiente ejercicio' : 'Confirmar respuesta'}
              onPress={resultado ? onSiguiente : confirmar}
              deshabilitado={!resultado && elegida === null}
              cargando={enviando}
              ayuda="Elige una alternativa"
            />
          </View>
          <Pressable
            onPress={onSiguiente}
            disabled={enviando}
            accessibilityRole="button"
            accessibilityLabel={resultado ? 'Siguiente ejercicio' : 'Saltar al siguiente ejercicio'}
            style={({ pressed }) => [styles.botonNav, pressed && { opacity: 0.7 }]}>
            <Ionicons name="chevron-forward" size={22} color="#ffffff" />
          </Pressable>
        </View>
      </View>

      {resultado && (
        <TutorPanel
          visible={tutorAbierto}
          onCerrar={() => setTutorAbierto(false)}
          preguntaId={ej.id}
          respuestaUsuario={ej.alternativas.find((a) => a.id === elegida)?.texto ?? null}
          respondida
          fallo={!ok}
          consultar={(mensajes) => explicarEjercicio(ej.id, mensajes)}
        />
      )}

      <Reporte
        visible={reporteAbierto}
        onCerrar={() => setReporteAbierto(false)}
        onEnviar={async (motivo, comentario) => {
          await reportarEjercicio(ej.id, motivo, comentario);
          onCambio({ reportado: true });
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
  hojaPosicion: { color: '#c4b5fd', fontSize: 12, fontWeight: '700' },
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
  tutorBoton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.45)',
    overflow: 'hidden',
  },
  tutorBotonIcono: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124,58,237,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(196,181,253,0.5)',
    overflow: 'hidden',
  },
  tutorBotonImagen: { width: 46, height: 46 },
  tutorBotonTitulo: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
  tutorBotonTexto: { color: '#ddd6fe', fontSize: 13, lineHeight: 18 },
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
  filaNavegacion: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  botonNav: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  finScroll: { flexGrow: 1, justifyContent: 'center', paddingBottom: Spacing.five },
  finTarjeta: {
    alignItems: 'center',
    gap: 12,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(232,121,249,0.30)',
    backgroundColor: 'rgba(168,85,247,0.10)',
  },
  finTitulo: { color: colors.text, fontSize: 20, fontWeight: '800', textAlign: 'center' },
  finTexto: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  finCupo: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  finEnlace: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44 },
  finEnlaceTexto: { color: '#c4b5fd', fontSize: 14, fontWeight: '700' },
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
