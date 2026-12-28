import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActividadCompletarPaso } from '@/components/actividad/completar-paso';
import { PracticaExtra } from '@/components/actividad/practica-extra';
import { HtmlWebView } from '@/components/banco/html-webview';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { BotonSimbolos } from '@/components/ruta/hoja-simbolos';
import { VistaLecturaBreve } from '@/components/ruta/lectura-breve';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import {
  ACTIVIDADES,
  LECTURAS_BREVES,
  type ActividadCompletarPaso as ActividadCompletarPasoDatos,
  type LecturaBreve,
} from '@/lib/actividades';
import { ApiError } from '@/lib/api';
import { COLOR_EJE, COLOR_EJE_DEFECTO } from '@/lib/banco';
import { tienePracticaExtra } from '@/lib/generador-practica';
import { getAvanceLeccion, guardarAvanceLeccion, limpiarAvanceLeccion } from '@/lib/storage';
import { anotarActividad } from '@/lib/estudio';
import { cargarLeccion, completarLeccion, type Leccion, type PreguntaLeccion } from '@/lib/teoria';

const colors = Colors.dark;
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const MASCOTA = require('../../../assets/images/tutor-ia.png');

type Paso =
  | { tipo: 'lectura'; lectura: LecturaBreve }
  | { tipo: 'actividad'; actividad: ActividadCompletarPasoDatos }
  | { tipo: 'pregunta'; pregunta: PreguntaLeccion };

export default function LeccionScreen() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;
  // Con key, al pasar a otra lección se reinicia todo el estado
  return <Flujo key={id} id={Number(id)} />;
}

/**
 * Flujo 100% nativo de la lección: lectura breve introductoria (si tiene) → actividad interactiva.
 * Las lecciones con actividad propia ya cubren práctica guiada, verificación y transferencia;
 * las preguntas estilo PAES con alternativas viven aparte en el banco («Practicar <eje>»).
 * Si una lección aún no tiene actividad propia, usa las preguntas rápidas como respaldo.
 */
function armarPasos(l: Leccion): Paso[] {
  const pasos: Paso[] = [];
  const lectura = LECTURAS_BREVES[l.id];
  if (lectura) pasos.push({ tipo: 'lectura', lectura });
  const actividad = ACTIVIDADES[l.id];
  if (actividad) {
    pasos.push({ tipo: 'actividad', actividad });
    return pasos;
  }
  return [...pasos, ...l.preguntas.map((pregunta) => ({ tipo: 'pregunta' as const, pregunta }))];
}

function Flujo({ id }: { id: number }) {
  const insets = useSafeAreaInsets();
  const [leccion, setLeccion] = useState<Leccion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [indice, setIndice] = useState(0);
  const [pasosActividad, setPasosActividad] = useState(0);
  // Paso más lejano alcanzado (incluye el avance guardado): permite volver a los anteriores sin perderlo
  const [maximo, setMaximo] = useState(0);
  // Alternativa marcada y comprobada, por pregunta
  const [marcada, setMarcada] = useState<Record<number, number>>({});
  const [comprobada, setComprobada] = useState<Record<number, boolean>>({});
  const [terminada, setTerminada] = useState(false);
  const [enPracticaExtra, setEnPracticaExtra] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  const scroll = useRef<ScrollView>(null);

  useEffect(() => {
    let activo = true;
    Promise.all([cargarLeccion(id), getAvanceLeccion(id)])
      .then(([r, guardado]) => {
        if (!activo) return;
        setLeccion(r);
        // L49 guardaba cada paso en el servidor (`/teoria/operatoria/avance`); desde la actividad
        // con escenas (2026-12-02) avanza como las demás lecciones.
        if (!r.completada && guardado > 0) {
          const pasosIniciales = armarPasos(r);
          const retomado = Math.min(guardado, Math.max(0, pasosIniciales.length - 1));
          setIndice(retomado);
          setMaximo(retomado);
        }
      })
      .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar la lección.'));
    return () => {
      activo = false;
    };
  }, [id]);

  const pasos = useMemo(() => (leccion ? armarPasos(leccion) : []), [leccion]);
  const total = pasos.length;
  const paso = pasos[indice];
  const color = leccion ? (COLOR_EJE[leccion.eje] ?? COLOR_EJE_DEFECTO) : COLOR_EJE_DEFECTO;

  const preguntasPasos = pasos.filter((p) => p.tipo === 'pregunta') as { tipo: 'pregunta'; pregunta: PreguntaLeccion }[];
  const correctas = preguntasPasos.filter((p) => marcada[p.pregunta.id] === p.pregunta.correcta).length;

  const subir = () => scroll.current?.scrollTo({ y: 0, animated: false });

  const guardarCompletada = async () => {
    if (!leccion) return;
    setGuardando(true);
    setErrorGuardado(null);
    try {
      if (!leccion.completada) await completarLeccion(leccion.id);
      await limpiarAvanceLeccion(leccion.id);
    } catch (e) {
      setErrorGuardado(
        e instanceof ApiError ? e.message : 'No pudimos guardar tu progreso en el servidor. Revisa tu conexión.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const avanzar = async () => {
    // Pasar por primera vez una actividad o pregunta cuenta para el calendario de estudio
    if (paso && paso.tipo !== 'lectura' && indice >= maximo) anotarActividad();
    if (indice < total - 1) {
      const siguiente = indice + 1;
      // Al avanzar tras haber vuelto atrás, el avance guardado no retrocede
      const nuevoMaximo = Math.max(maximo, siguiente);
      setIndice(siguiente);
      setMaximo(nuevoMaximo);
      if (leccion && !leccion.completada) void guardarAvanceLeccion(leccion.id, nuevoMaximo);
      subir();
      return;
    }
    // Último paso: la lección cuenta como completada
    await guardarCompletada();
    setTerminada(true);
    subir();
  };

  const retroceder = () => {
    if (indice > 0) {
      setIndice(indice - 1);
      subir();
    }
  };

  const comprobar = () => {
    if (paso?.tipo === 'pregunta' && marcada[paso.pregunta.id] !== undefined) {
      setComprobada((m) => ({ ...m, [paso.pregunta.id]: true }));
    }
  };

  const reiniciarLeccion = () => {
    setTerminada(false);
    setPasosActividad(0);
    setIndice(0);
    setMaximo(0);
    setMarcada({});
    setComprobada({});
    if (leccion) void limpiarAvanceLeccion(leccion.id);
    subir();
  };

  const salir = () => router.back();

  let cuerpo;
  if (error && !leccion) {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>{error}</Text>
      </View>
    );
  } else if (!leccion) {
    cuerpo = (
      <View style={styles.centro}>
        <ActivityIndicator color="#a78bfa" />
      </View>
    );
  } else if (enPracticaExtra) {
    cuerpo = (
      <PracticaExtra
        leccionId={leccion.id}
        tituloLeccion={leccion.titulo}
        onSalir={() => setEnPracticaExtra(false)}
      />
    );
  } else if (terminada) {
    const conPreguntas = preguntasPasos.length > 0;
    const pct = conPreguntas ? Math.round((correctas / preguntasPasos.length) * 100) : 100;
    cuerpo = (
      <ScrollView
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroCelebracion}>
            <Image source={MASCOTA} style={styles.heroMascota} resizeMode="contain" />
            <LinearGradient
              colors={['#4ade80', '#16a34a']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroEscudo}>
              <Ionicons name="checkmark" size={38} color="#ffffff" />
            </LinearGradient>
          </View>
          <Text style={styles.heroTitulo}>¡Lección completada!</Text>
          <Text style={styles.mensaje}>{leccion.titulo}</Text>
        </View>

        <View style={styles.checklist}>
          {['Descubriste el concepto', 'Resolviste ejercicios', 'Reforzaste tu aprendizaje'].map((item) => (
            <View key={item} style={styles.checkFila}>
              <Ionicons name="checkmark-circle" size={20} color="#4ade80" />
              <Text style={styles.checkTexto}>{item}</Text>
              <Ionicons name="checkmark" size={16} color="#22c55e" />
            </View>
          ))}
        </View>

        {conPreguntas && (
          <View style={styles.resultado}>
            <Text style={[styles.resultadoNumero, { color: pct >= 60 ? '#4ade80' : '#fbbf24' }]}>
              {correctas}/{preguntasPasos.length}
            </Text>
            <Text style={styles.resultadoTexto}>preguntas correctas</Text>
          </View>
        )}

        {errorGuardado && (
          <View style={styles.avisoGuardado}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="warning-outline" size={20} color="#fbbf24" />
              <Text style={styles.avisoGuardadoTexto}>{errorGuardado}</Text>
            </View>
            <Pressable
              onPress={guardarCompletada}
              disabled={guardando}
              style={({ pressed }) => [styles.reintentarBtn, { opacity: pressed || guardando ? 0.7 : 1 }]}>
              <Text style={styles.reintentarTexto}>{guardando ? 'Guardando…' : 'Reintentar guardado'}</Text>
            </Pressable>
          </View>
        )}

        {leccion.siguiente_id ? (
          <BotonPrincipal
            etiqueta="Siguiente lección"
            onPress={() =>
              router.replace({ pathname: '/ruta/leccion', params: { id: String(leccion.siguiente_id) } })
            }
          />
        ) : (
          <BotonPrincipal etiqueta="Volver a la ruta" onPress={salir} />
        )}

        {tienePracticaExtra(leccion.id) && (
          <Pressable
            onPress={() => setEnPracticaExtra(true)}
            style={({ pressed }) => [
              styles.secundario,
              {
                borderColor: 'rgba(139,92,246,0.55)',
                backgroundColor: 'rgba(139,92,246,0.12)',
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <Ionicons name="sparkles-outline" size={20} color="#c4b5fd" />
            <Text style={[styles.secundarioTexto, { color: '#e9d5ff' }]}>Practicar 5 ejercicios nuevos</Text>
          </Pressable>
        )}

        {!!leccion.youtube_id && (
          <Pressable
            onPress={() => router.push({ pathname: '/videos/[id]', params: { id: String(leccion.id) } })}
            style={({ pressed }) => [styles.secundario, { opacity: pressed ? 0.85 : 1 }]}>
            <Ionicons name="play-circle-outline" size={20} color="#f87171" />
            <Text style={styles.secundarioTexto}>Ver el video de la lección</Text>
          </Pressable>
        )}

        <Pressable
          onPress={() => router.push({ pathname: '/banco/practica', params: { eje: leccion.eje } })}
          style={({ pressed }) => [styles.secundario, { borderColor: `${color}80`, opacity: pressed ? 0.85 : 1 }]}>
          <Ionicons name="barbell-outline" size={20} color={color} />
          <Text style={[styles.secundarioTexto, { color }]}>Practicar {leccion.eje}</Text>
        </Pressable>
        <Pressable
          onPress={reiniciarLeccion}
          style={({ pressed }) => [styles.secundario, { opacity: pressed ? 0.85 : 1 }]}>
          <Ionicons name="refresh-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.secundarioTexto}>Repasar desde el principio</Text>
        </Pressable>
        {leccion.siguiente_id && (
          <Pressable onPress={salir} style={styles.enlace}>
            <Text style={styles.enlaceTexto}>Volver a la ruta</Text>
          </Pressable>
        )}
      </ScrollView>
    );
  } else if (!paso) {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>Esta lección aún no tiene contenido.</Text>
        <Pressable onPress={salir} style={styles.secundario}>
          <Text style={styles.secundarioTexto}>Volver</Text>
        </Pressable>
      </View>
    );
  } else if (paso.tipo === 'lectura') {
    const ultimo = indice === total - 1;
    cuerpo = (
      <>
        <ScrollView
          ref={scroll}
          contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + 110 }]}
          showsVerticalScrollIndicator={false}>
          <VistaLecturaBreve lectura={paso.lectura} />
        </ScrollView>

        <View style={[styles.barra, { paddingBottom: insets.bottom + 10 }]}>
          <BotonPrincipal
            etiqueta={ultimo ? 'Terminar lección' : 'Empezar actividad'}
            onPress={avanzar}
            cargando={guardando}
          />
        </View>
      </>
    );
  } else if (paso.tipo === 'actividad') {
    cuerpo = (
      <ActividadCompletarPaso
        // Si ya la resolviste (hay avance posterior), se abre en modo repaso para revisar todos los pasos
        key={`${paso.actividad.id}-${indice < maximo ? 'repaso' : 'nueva'}`}
        repaso={indice < maximo}
        actividad={paso.actividad}
        pasosGuardados={pasosActividad}
        alGuardarPaso={setPasosActividad}
        leccionId={leccion.id}
        onTerminar={avanzar}
        onRetroceder={indice > 0 ? retroceder : undefined}
        etiquetaFinal={indice === total - 1 ? 'Terminar lección' : 'Continuar'}
      />
    );
  } else {
    const p = paso.pregunta;
    const elegida = marcada[p.id];
    const revisada = !!comprobada[p.id];
    const acerto = elegida === p.correcta;
    const ultimo = indice === total - 1;

    cuerpo = (
      <>
        <ScrollView
          ref={scroll}
          contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + 110 }]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.etiquetaPregunta}>
            <Ionicons name="flash" size={14} color="#c4b5fd" />
            <Text style={styles.etiquetaPreguntaTexto}>Pregunta rápida</Text>
          </View>
          <Text style={styles.enunciado}>{p.enunciado}</Text>

          <View style={{ gap: 10 }}>
            {p.opciones.map((o, i) => {
              const esElegida = elegida === i;
              const esCorrecta = i === p.correcta;
              return (
                <Pressable
                  key={i}
                  disabled={revisada}
                  onPress={() => setMarcada((m) => ({ ...m, [p.id]: i }))}
                  style={({ pressed }) => [
                    styles.opcion,
                    !revisada && esElegida && styles.opcionElegida,
                    revisada && esCorrecta && styles.opcionCorrecta,
                    revisada && esElegida && !esCorrecta && styles.opcionIncorrecta,
                    pressed && { opacity: 0.85 },
                  ]}>
                  <View
                    style={[
                      styles.letra,
                      !revisada && esElegida && { backgroundColor: '#6366f1' },
                      revisada && esCorrecta && { backgroundColor: '#16a34a' },
                      revisada && esElegida && !esCorrecta && { backgroundColor: '#dc2626' },
                    ]}>
                    <Text style={styles.letraTexto}>{LETRAS[i] ?? i + 1}</Text>
                  </View>
                  <Text style={styles.opcionTexto}>{o}</Text>
                  {revisada && esCorrecta && <Ionicons name="checkmark-circle" size={26} color="#22c55e" />}
                  {revisada && esElegida && !esCorrecta && <Ionicons name="close-circle" size={26} color="#ef4444" />}
                </Pressable>
              );
            })}
          </View>

          {revisada && (
            <View style={{ gap: 12 }}>
              <View style={[styles.aviso, acerto ? styles.avisoOk : styles.avisoError]}>
                <Ionicons
                  name={acerto ? 'checkmark-circle' : 'close-circle'}
                  size={26}
                  color={acerto ? '#4ade80' : '#f87171'}
                />
                <Text style={styles.avisoTexto}>{acerto ? '¡Correcto!' : 'Casi. Mira la explicación.'}</Text>
              </View>
              {p.explicacion_html ? (
                <View style={styles.explicacion}>
                  <Text style={styles.explicacionTitulo}>Explicación</Text>
                  <HtmlWebView key={`x-${p.id}`} html={p.explicacion_html} tema="oscuro" />
                </View>
              ) : null}
            </View>
          )}
        </ScrollView>

        <View style={[styles.barra, styles.barraFila, { paddingBottom: insets.bottom + 10 }]}>
          {indice > 0 && (
            <Pressable
              onPress={retroceder}
              accessibilityLabel="Volver al paso anterior"
              style={({ pressed }) => [styles.atras, { opacity: pressed ? 0.7 : 1 }]}>
              <Ionicons name="chevron-back" size={24} color={colors.text} />
            </Pressable>
          )}
          <View style={{ flex: 1 }}>
            {!revisada ? (
              <BotonPrincipal
                etiqueta="Comprobar"
                onPress={comprobar}
                deshabilitado={elegida === undefined}
              />
            ) : (
              <BotonPrincipal etiqueta={ultimo ? 'Terminar lección' : 'Continuar'} onPress={avanzar} cargando={guardando} />
            )}
          </View>
        </View>
      </>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.cabecera, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable onPress={salir} hitSlop={10} accessibilityLabel="Salir de la lección" style={styles.cerrar}>
          <Ionicons name="close" size={26} color="#ffffff" />
        </Pressable>
        <View style={styles.barraProgreso}>
          <View
            style={[
              styles.barraRelleno,
              {
                backgroundColor: color,
                width: `${terminada ? 100 : total > 0 ? Math.max(4, (indice / total) * 100) : 0}%`,
              },
            ]}
          />
        </View>
        <Text style={styles.contador}>{terminada ? total : Math.min(indice + 1, total)}/{total}</Text>
      </View>
      {leccion && !terminada && (
        <View style={styles.contextoLeccion}>
          <View style={[styles.contextoPunto, { backgroundColor: color }]} />
          <Text style={styles.contextoTexto} numberOfLines={1}>
            {leccion.eje} · <Text style={styles.contextoTitulo}>{leccion.titulo}</Text>
          </Text>
          <BotonSimbolos simbolos={leccion.simbolos ?? []} color={color} titulo={leccion.titulo} />
        </View>
      )}
      {cuerpo}
    </View>
  );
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
      style={({ pressed }) => [styles.boton, { opacity: pressed ? 0.9 : deshabilitado ? 0.4 : 1 }]}>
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
    gap: 12,
  },
  cerrar: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  barraProgreso: { flex: 1, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' },
  barraRelleno: { height: 12, borderRadius: 6 },
  contador: { color: colors.textMuted, fontSize: 13, fontWeight: '700', minWidth: 36, textAlign: 'right' },
  contextoLeccion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: Spacing.three + 4,
    paddingBottom: 6,
  },
  contextoPunto: { width: 7, height: 7, borderRadius: 4 },
  contextoTexto: { color: colors.textMuted, fontSize: 12, fontWeight: '600', flex: 1 },
  contextoTitulo: { color: colors.textSecondary, fontWeight: '700' },
  etiquetaPregunta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(124,58,237,0.20)',
  },
  etiquetaPreguntaTexto: { color: '#c4b5fd', fontSize: 12, fontWeight: '800' },
  enunciado: { color: colors.text, fontSize: 19, fontWeight: '700', lineHeight: 27 },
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
  opcionElegida: { borderColor: '#a78bfa', backgroundColor: 'rgba(99,102,241,0.14)' },
  opcionCorrecta: { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.12)' },
  opcionIncorrecta: { borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.12)' },
  letra: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  letraTexto: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
  opcionTexto: { flex: 1, color: colors.text, fontSize: 15, lineHeight: 21 },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, borderWidth: 1 },
  avisoOk: { backgroundColor: 'rgba(34,197,94,0.12)', borderColor: 'rgba(34,197,94,0.45)' },
  avisoError: { backgroundColor: 'rgba(239,68,68,0.12)', borderColor: 'rgba(239,68,68,0.45)' },
  avisoTexto: { color: colors.text, fontSize: 16, fontWeight: '800', flex: 1 },
  explicacion: {
    padding: 12,
    borderRadius: 14,
    gap: 8,
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.35)',
  },
  explicacionTitulo: { color: '#c4b5fd', fontSize: 14, fontWeight: '800' },
  barra: {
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
  atras: {
    width: 54,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  boton: { borderRadius: 14, overflow: 'hidden' },
  botonFondo: { height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  botonTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  hero: { alignItems: 'center', gap: 8, marginTop: Spacing.three },
  heroCelebracion: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 4 },
  heroMascota: { width: 82, height: 82 },
  heroEscudo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#86efac',
  },
  heroTitulo: { color: colors.text, fontSize: 26, fontWeight: '800', textAlign: 'center' },
  checklist: {
    padding: 14,
    borderRadius: 16,
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkTexto: { flex: 1, color: colors.text, fontSize: 14.5, fontWeight: '700' },
  resultado: {
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultadoNumero: { fontSize: 40, fontWeight: '800' },
  resultadoTexto: { color: colors.textMuted, fontSize: 13 },
  avisoGuardado: {
    padding: 14,
    borderRadius: 14,
    gap: 10,
    backgroundColor: 'rgba(245,158,11,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.45)',
  },
  avisoGuardadoTexto: { flex: 1, color: colors.text, fontSize: 13.5, lineHeight: 19 },
  reintentarBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#f59e0b',
  },
  reintentarTexto: { color: '#0f172a', fontSize: 13, fontWeight: '800' },
  secundario: {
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
  secundarioTexto: { color: colors.text, fontSize: 15, fontWeight: '700' },
  enlace: { alignItems: 'center', paddingVertical: 8 },
  enlaceTexto: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
});
