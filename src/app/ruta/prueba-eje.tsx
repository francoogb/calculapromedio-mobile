import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams, useNavigation, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ReduceMotion,
  SlideInDown,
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
import { EscalaPuntaje, formatoTiempo, GraficoAvance, LeyendaMetales, Regla, Reloj, colorPuntaje } from '@/components/ruta/mini-paes';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import type { PreguntaBanco } from '@/lib/banco';
import {
  cargarInsignias,
  COLORES_METAL,
  empezarEnsayo,
  entregarEnsayo,
  MEZCLA_ENSAYO,
  MINUTOS_ENSAYO,
  NOMBRE_METAL,
  PREGUNTAS_ENSAYO,
  PUNTAJE_METAL,
  TITULO_INSIGNIA,
  type ClaveEje,
  type InsigniaEje,
  type LeccionEnsayo,
  type ResultadoEnsayo,
} from '@/lib/insignias';

/**
 * «Mini-PAES del eje»: se desbloquea al completar un eje de la ruta. El servidor arma 15 preguntas
 * con la mezcla de un ensayo (5 fáciles, 6 medias, 4 difíciles) y un reloj de 32 min, al ritmo de la
 * PAES M1. Se pueden dejar en blanco y marcar para revisar; la corrección llega al entregar:
 * puntaje estimado con rango, medalla, mapa por lección (qué repasar) y la solución de cada pregunta.
 */

const colors = Colors.dark;
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const RM = ReduceMotion.System;
const ORO = '#fbbf24';
const COLOR_ESTADO: Record<LeccionEnsayo['estado'], string> = { verde: '#4ade80', amarillo: '#fbbf24', rojo: '#f87171' };

type Fase = 'portada' | 'cargando' | 'ensayo' | 'revisar' | 'enviando' | 'resultado';

export default function PantallaPruebaEje() {
  const { usuario, cargando } = useSesion();
  const { eje, nombre } = useLocalSearchParams<{ eje: ClaveEje; nombre: string }>();
  const [intento, setIntento] = useState(0);
  if (cargando) return <ActivityIndicator color="#c4b5fd" />;
  if (!usuario)
    return (
      <RequiereSesion
        mensaje="Inicia sesión para rendir la Mini-PAES del eje y ganar tu insignia."
        onIniciarSesion={() => router.push('/login')}
        onVolver={() => router.back()}
      />
    );
  return <MiniPaes key={intento} eje={eje} nombre={nombre} onOtraVez={() => setIntento((n) => n + 1)} />;
}

function MiniPaes({ eje, nombre, onOtraVez }: { eje: ClaveEje; nombre: string; onOtraVez: () => void }) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [fase, setFase] = useState<Fase>('portada');
  const [insignia, setInsignia] = useState<InsigniaEje | null>(null);
  const [ensayoId, setEnsayoId] = useState<number | null>(null);
  const [preguntas, setPreguntas] = useState<PreguntaBanco[]>([]);
  const [indice, setIndice] = useState(0);
  const [elegidas, setElegidas] = useState<Record<number, number>>({});
  const [marcadas, setMarcadas] = useState<Record<number, boolean>>({});
  const [verMapa, setVerMapa] = useState(false);
  const [total, setTotal] = useState(MINUTOS_ENSAYO * 60);
  const [restante, setRestante] = useState(MINUTOS_ENSAYO * 60);
  const [resultado, setResultado] = useState<ResultadoEnsayo | null>(null);
  const [error, setError] = useState('');
  const scroll = useRef<ScrollView>(null);
  const fin = useRef(0);
  const entregada = useRef(false);

  const titulo = TITULO_INSIGNIA[eje] ?? 'Insignia del eje';

  useEffect(() => {
    let activo = true;
    cargarInsignias()
      .then((r) => activo && setInsignia(r.find((i) => i.eje === eje) ?? null))
      .catch(() => undefined);
    return () => {
      activo = false;
    };
  }, [eje]);

  const comenzar = async () => {
    setFase('cargando');
    setError('');
    try {
      const e = await empezarEnsayo(eje);
      setEnsayoId(e.ensayo_id);
      setPreguntas(e.preguntas);
      setTotal(e.minutos * 60);
      setRestante(e.minutos * 60);
      fin.current = Date.now() + e.minutos * 60_000;
      setIndice(0);
      setFase('ensayo');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No pudimos preparar el ensayo. Revisa tu conexión e intenta de nuevo.');
      setFase('portada');
    }
  };

  const entregar = useCallback(async () => {
    if (ensayoId == null || entregada.current) return;
    entregada.current = true;
    setFase('enviando');
    setError('');
    try {
      const r = await entregarEnsayo(
        ensayoId,
        preguntas.map((p) => ({ question_id: p.id, option_id: elegidas[p.id] ?? null })),
      );
      setResultado(r);
      setFase('resultado');
      scroll.current?.scrollTo({ y: 0, animated: false });
    } catch (err) {
      entregada.current = false;
      setError(err instanceof ApiError ? err.message : 'No se pudo entregar. Intenta de nuevo: tus respuestas siguen aquí.');
      setFase('revisar');
    }
  }, [ensayoId, preguntas, elegidas]);

  // Reloj: al llegar a cero se entrega solo
  const enCurso = fase === 'ensayo' || fase === 'revisar';
  useEffect(() => {
    if (!enCurso) return;
    const id = setInterval(() => {
      const quedan = Math.max(0, Math.round((fin.current - Date.now()) / 1000));
      setRestante(quedan);
      if (quedan === 0) entregar();
    }, 1000);
    return () => clearInterval(id);
  }, [enCurso, entregar]);

  // Salir a mitad del ensayo pide confirmación (en la vista web no hay diálogo nativo)
  useEffect(() => {
    if (!enCurso || Platform.OS === 'web') return;
    return navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
      Alert.alert('¿Salir de la Mini-PAES?', 'Perderás este intento y tendrás que empezar uno nuevo.', [
        { text: 'Seguir respondiendo', style: 'cancel' },
        { text: 'Salir', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
      ]);
    });
  }, [enCurso, navigation]);

  const irA = (i: number) => {
    setIndice(i);
    setFase('ensayo');
    setVerMapa(false);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const respondidas = preguntas.filter((p) => elegidas[p.id] !== undefined).length;
  const pregunta = preguntas[indice];

  return (
    <View style={styles.pantalla}>
      <StatusBar style="light" />
      <CabeceraPantalla titulo={`Mini-PAES · ${nombre}`} icono="trophy-outline" color={ORO} />
      <ScrollView ref={scroll} contentContainerStyle={[ContenidoCentrado, styles.contenido, { paddingBottom: insets.bottom + Spacing.five }]}>
        {fase === 'portada' || fase === 'cargando' ? (
          <Portada eje={eje} nombre={nombre} titulo={titulo} insignia={insignia} cargando={fase === 'cargando'} error={error} onComenzar={comenzar} />
        ) : fase === 'resultado' && resultado ? (
          <Resultado eje={eje} nombre={nombre} titulo={titulo} resultado={resultado} preguntas={preguntas} onOtraVez={onOtraVez} />
        ) : fase === 'revisar' || fase === 'enviando' ? (
          <Revisar
            preguntas={preguntas}
            elegidas={elegidas}
            marcadas={marcadas}
            restante={restante}
            total={total}
            enviando={fase === 'enviando'}
            error={error}
            onIr={irA}
            onEntregar={entregar}
          />
        ) : pregunta ? (
          <View style={{ gap: 14 }}>
            <View style={styles.barraSuperior}>
              <View style={{ gap: 2 }}>
                <Text style={styles.contador}>
                  Pregunta {indice + 1} <Text style={{ color: colors.textMuted }}>de {preguntas.length}</Text>
                </Text>
                <Text style={styles.contadorSub}>{respondidas} respondidas</Text>
              </View>
              <Reloj restante={restante} total={total} />
            </View>

            {/* Un segmento por pregunta: respondida, marcada o actual */}
            <View style={styles.segmentos}>
              {preguntas.map((p, i) => (
                <View
                  key={p.id}
                  style={[
                    styles.segmento,
                    elegidas[p.id] !== undefined && { backgroundColor: '#6366f1' },
                    marcadas[p.id] && { backgroundColor: ORO },
                    i === indice && styles.segmentoActual,
                  ]}
                />
              ))}
            </View>

            <Animated.View key={pregunta.id} entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.tarjetaPregunta}>
              <HtmlWebView key={`p-${pregunta.id}`} tema="pregunta" html={pregunta.enunciado_html} svg={pregunta.imagen_svg} imagenUrl={pregunta.imagen_url} />
            </Animated.View>

            <View style={{ gap: 10 }}>
              {pregunta.alternativas.map((a, i) => {
                const sel = elegidas[pregunta.id] === a.id;
                return (
                  <Pressable
                    key={a.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: sel }}
                    accessibilityLabel={`${LETRAS[i] ?? i + 1}. ${a.texto}`}
                    onPress={() => setElegidas((e) => ({ ...e, [pregunta.id]: a.id }))}
                    style={({ pressed }) => [styles.alternativa, sel && styles.altElegida, pressed && { opacity: 0.85 }]}>
                    <View style={[styles.letra, sel && { backgroundColor: '#6366f1' }]}>
                      <Text style={styles.letraTexto}>{LETRAS[i] ?? i + 1}</Text>
                    </View>
                    <Text style={styles.altTexto}>{a.texto}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.acciones}>
              <Pressable
                onPress={() => setMarcadas((m) => ({ ...m, [pregunta.id]: !m[pregunta.id] }))}
                accessibilityRole="button"
                accessibilityState={{ selected: !!marcadas[pregunta.id] }}
                style={[styles.chip, marcadas[pregunta.id] && styles.chipMarcada]}>
                <Ionicons name={marcadas[pregunta.id] ? 'flag' : 'flag-outline'} size={16} color={marcadas[pregunta.id] ? '#0f172a' : ORO} />
                <Text style={[styles.chipTxt, { color: marcadas[pregunta.id] ? '#0f172a' : '#fde68a' }]}>
                  {marcadas[pregunta.id] ? 'Marcada' : 'Marcar para revisar'}
                </Text>
              </Pressable>
              {elegidas[pregunta.id] !== undefined && (
                <Pressable
                  onPress={() =>
                    setElegidas((e) => {
                      const resto = { ...e };
                      delete resto[pregunta.id];
                      return resto;
                    })
                  }
                  accessibilityRole="button"
                  style={styles.chip}>
                  <Ionicons name="remove-circle-outline" size={16} color={colors.textSecondary} />
                  <Text style={styles.chipTxt}>Dejar en blanco</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.fila}>
              <Pressable
                onPress={() => irA(Math.max(0, indice - 1))}
                disabled={indice === 0}
                accessibilityRole="button"
                accessibilityLabel="Pregunta anterior"
                style={[styles.botonCuadrado, indice === 0 && { opacity: 0.4 }]}>
                <Ionicons name="chevron-back" size={20} color="#ffffff" />
              </Pressable>
              <Pressable onPress={() => setVerMapa(true)} accessibilityRole="button" accessibilityLabel="Ver todas las preguntas" style={styles.botonCuadrado}>
                <Ionicons name="grid-outline" size={19} color="#ffffff" />
              </Pressable>
              <View style={{ flex: 1 }}>
                {indice < preguntas.length - 1 ? (
                  <BotonPrincipal texto="Siguiente" icono="chevron-forward" onPress={() => irA(indice + 1)} />
                ) : (
                  <BotonPrincipal texto="Revisar y entregar" icono="checkmark-done" onPress={() => setFase('revisar')} />
                )}
              </View>
            </View>
          </View>
        ) : null}
      </ScrollView>

      <Modal visible={verMapa} transparent animationType="fade" onRequestClose={() => setVerMapa(false)}>
        <Pressable style={styles.velo} onPress={() => setVerMapa(false)} accessibilityLabel="Cerrar">
          <Animated.View entering={SlideInDown.duration(260).reduceMotion(RM)} style={[styles.hoja, { paddingBottom: insets.bottom + 18 }]}>
            <Pressable onPress={() => undefined} style={{ gap: 14 }}>
              <View style={styles.hojaAsa} />
              <Text style={styles.hojaTitulo}>Tus preguntas</Text>
              <MapaPreguntas preguntas={preguntas} elegidas={elegidas} marcadas={marcadas} actual={indice} onIr={irA} />
              <BotonPrincipal
                texto="Revisar y entregar"
                icono="checkmark-done"
                onPress={() => {
                  setVerMapa(false);
                  setFase('revisar');
                }}
              />
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}

/* ───────────── Portada ───────────── */

function Portada({
  eje,
  nombre,
  titulo,
  insignia,
  cargando,
  error,
  onComenzar,
}: {
  eje: ClaveEje;
  nombre: string;
  titulo: string;
  insignia: InsigniaEje | null;
  cargando: boolean;
  error: string;
  onComenzar: () => void;
}) {
  const metal = insignia?.metal ?? null;
  const mejor = insignia?.mejor_puntaje ?? null;
  const historial = insignia?.historial ?? [];
  const siguiente = !metal ? 'bronce' : metal === 'bronce' ? 'plata' : metal === 'plata' ? 'oro' : null;
  return (
    <Animated.View entering={FadeIn.duration(300).reduceMotion(RM)} style={{ gap: 16 }}>
      <LinearGradient colors={['#312e81', '#1e1b4b', '#0f172a']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroBrillo} />
        <View style={styles.heroInsignia}>
          <InsigniaEjeVista eje={eje} metal={metal ?? 'oro'} tamano={104} />
          {!metal && (
            <View style={styles.heroChispa}>
              <Ionicons name="sparkles" size={14} color="#0f172a" />
            </View>
          )}
        </View>
        <Text style={styles.heroEtiqueta}>MINI-PAES · {nombre.toUpperCase()}</Text>
        <Text style={styles.heroTitulo}>{titulo}</Text>
        <Text style={styles.heroTexto}>
          {metal
            ? `Tienes la insignia de ${NOMBRE_METAL[metal].toLowerCase()}${mejor ? ` con ${mejor} puntos` : ''}. ${
                siguiente ? `Llega a ${PUNTAJE_METAL[siguiente]} para la de ${NOMBRE_METAL[siguiente].toLowerCase()}.` : 'Rinde otra vez para mantener el nivel.'
              }`
            : 'Un ensayo corto con el formato de la PAES. Tu resultado es un puntaje estimado del eje y una medalla.'}
        </Text>
      </LinearGradient>

      <View style={styles.ficha}>
        {[
          { icono: 'list' as const, valor: String(PREGUNTAS_ENSAYO), texto: 'preguntas' },
          { icono: 'timer-outline' as const, valor: String(MINUTOS_ENSAYO), texto: 'minutos' },
          { icono: 'speedometer-outline' as const, valor: '100–1000', texto: 'puntaje' },
        ].map((f) => (
          <View key={f.texto} style={styles.fichaItem}>
            <Ionicons name={f.icono} size={18} color="#a5b4fc" />
            <Text style={styles.fichaValor}>{f.valor}</Text>
            <Text style={styles.fichaTexto}>{f.texto}</Text>
          </View>
        ))}
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitulo}>Como en la PAES: de fácil a difícil</Text>
        <View style={styles.mezcla}>
          {(
            [
              ['facil', '#4ade80'],
              ['medio', '#fbbf24'],
              ['dificil', '#f87171'],
            ] as const
          ).map(([k, color]) => (
            <View key={k} style={{ flex: MEZCLA_ENSAYO[k], flexDirection: 'row', gap: 3 }}>
              {Array.from({ length: MEZCLA_ENSAYO[k] }, (_, i) => (
                <View key={i} style={[styles.mezclaCelda, { backgroundColor: color }]} />
              ))}
            </View>
          ))}
        </View>
        <Text style={styles.panelSub}>
          {MEZCLA_ENSAYO.facil} fáciles · {MEZCLA_ENSAYO.medio} medias · {MEZCLA_ENSAYO.dificil} difíciles, repartidas entre las lecciones del eje.
        </Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitulo}>{mejor ? 'Tu mejor puntaje' : 'La escala de medallas'}</Text>
        <EscalaPuntaje eje={eje} puntaje={mejor} etiqueta="Mejor" />
        <LeyendaMetales />
        {historial.length > 0 && (
          <View style={{ marginTop: 6 }}>
            <GraficoAvance historial={historial} />
          </View>
        )}
      </View>

      <View style={[styles.panel, { gap: 12 }]}>
        <Regla icono="timer-outline" texto={`Tienes ${MINUTOS_ENSAYO} minutos, el ritmo de la PAES. Al llegar a cero se entrega sola.`} />
        <Regla icono="flag-outline" texto="Puedes dejar preguntas en blanco y marcarlas para volver a ellas." />
        <Regla icono="eye-off-outline" texto="La corrección y las soluciones se ven al entregar." />
        <Regla icono="map-outline" texto="Al final te decimos qué lecciones repasar." />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <BotonPrincipal texto={cargando ? 'Preparando el ensayo…' : 'Comenzar la Mini-PAES'} icono="play" onPress={onComenzar} deshabilitado={cargando} />
      <Text style={styles.nota}>Puntaje estimado, no oficial: 100 + % de aciertos × 900.</Text>
    </Animated.View>
  );
}

/* ───────────── Mapa de preguntas y revisión antes de entregar ───────────── */

function MapaPreguntas({
  preguntas,
  elegidas,
  marcadas,
  actual,
  onIr,
}: {
  preguntas: PreguntaBanco[];
  elegidas: Record<number, number>;
  marcadas: Record<number, boolean>;
  actual?: number;
  onIr: (i: number) => void;
}) {
  return (
    <View style={{ gap: 12 }}>
      <View style={styles.grilla}>
        {preguntas.map((p, i) => {
          const hecha = elegidas[p.id] !== undefined;
          const marcada = !!marcadas[p.id];
          return (
            <Pressable
              key={p.id}
              onPress={() => onIr(i)}
              accessibilityRole="button"
              accessibilityLabel={`Pregunta ${i + 1}, ${hecha ? 'respondida' : 'en blanco'}${marcada ? ', marcada' : ''}`}
              style={[styles.celda, hecha && styles.celdaHecha, i === actual && styles.celdaActual]}>
              <Text style={[styles.celdaTxt, hecha && { color: '#ffffff' }]}>{i + 1}</Text>
              {marcada && (
                <View style={styles.celdaBandera}>
                  <Ionicons name="flag" size={10} color="#0f172a" />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.leyendaFila}>
        <View style={styles.leyendaItem}>
          <View style={[styles.leyendaCuadro, styles.celdaHecha]} />
          <Text style={styles.leyendaTxt}>Respondida</Text>
        </View>
        <View style={styles.leyendaItem}>
          <View style={styles.leyendaCuadro} />
          <Text style={styles.leyendaTxt}>En blanco</Text>
        </View>
        <View style={styles.leyendaItem}>
          <Ionicons name="flag" size={12} color={ORO} />
          <Text style={styles.leyendaTxt}>Marcada</Text>
        </View>
      </View>
    </View>
  );
}

function Revisar({
  preguntas,
  elegidas,
  marcadas,
  restante,
  total,
  enviando,
  error,
  onIr,
  onEntregar,
}: {
  preguntas: PreguntaBanco[];
  elegidas: Record<number, number>;
  marcadas: Record<number, boolean>;
  restante: number;
  total: number;
  enviando: boolean;
  error: string;
  onIr: (i: number) => void;
  onEntregar: () => void;
}) {
  const respondidas = preguntas.filter((p) => elegidas[p.id] !== undefined).length;
  const enBlanco = preguntas.length - respondidas;
  const nMarcadas = preguntas.filter((p) => marcadas[p.id]).length;
  return (
    <Animated.View entering={FadeIn.duration(250).reduceMotion(RM)} style={{ gap: 16 }}>
      <View style={styles.barraSuperior}>
        <Text style={styles.contador}>Antes de entregar</Text>
        <Reloj restante={restante} total={total} />
      </View>
      <View style={styles.resumenFila}>
        {[
          { n: respondidas, t: 'respondidas', c: '#a5b4fc' },
          { n: enBlanco, t: 'en blanco', c: enBlanco > 0 ? '#fca5a5' : colors.textMuted },
          { n: nMarcadas, t: 'marcadas', c: nMarcadas > 0 ? ORO : colors.textMuted },
        ].map((r) => (
          <View key={r.t} style={styles.resumenItem}>
            <Text style={[styles.resumenNum, { color: r.c }]}>{r.n}</Text>
            <Text style={styles.resumenTxt}>{r.t}</Text>
          </View>
        ))}
      </View>
      <View style={styles.panel}>
        <MapaPreguntas preguntas={preguntas} elegidas={elegidas} marcadas={marcadas} onIr={onIr} />
      </View>
      {enBlanco > 0 && (
        <View style={styles.aviso}>
          <Ionicons name="information-circle" size={20} color="#fbbf24" />
          <Text style={styles.avisoTxt}>
            {enBlanco === 1 ? 'Tienes 1 pregunta en blanco' : `Tienes ${enBlanco} preguntas en blanco`}. En blanco no suma puntos: si te queda tiempo, descarta
            alternativas y responde.
          </Text>
        </View>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <BotonPrincipal texto={enviando ? 'Corrigiendo…' : 'Entregar la Mini-PAES'} icono="checkmark-done" onPress={onEntregar} deshabilitado={enviando} />
      <Pressable onPress={() => onIr(0)} accessibilityRole="button" style={styles.botonTexto} disabled={enviando}>
        <Ionicons name="arrow-back" size={18} color="#c4b5fd" />
        <Text style={styles.botonTextoTxt}>Volver a las preguntas</Text>
      </Pressable>
    </Animated.View>
  );
}

/* ───────────── Resultado ───────────── */

/** Número que sube de 100 al puntaje. */
function useContador(meta: number, duracion = 1200) {
  const [valor, setValor] = useState(100);
  useEffect(() => {
    const inicio = Date.now();
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - inicio) / duracion);
      setValor(Math.round(100 + (meta - 100) * (1 - Math.pow(1 - t, 3))));
      if (t >= 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [meta, duracion]);
  return valor;
}

function Resultado({
  eje,
  nombre,
  titulo,
  resultado,
  preguntas,
  onOtraVez,
}: {
  eje: ClaveEje;
  nombre: string;
  titulo: string;
  resultado: ResultadoEnsayo;
  preguntas: PreguntaBanco[];
  onOtraVez: () => void;
}) {
  const [reclamada, setReclamada] = useState(false);
  const [abierta, setAbierta] = useState<number | null>(null);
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

  const { metal, mejor, mejora, puntaje, rango, anterior, record, correctas, omitidas, total, segundos, lecciones, detalle } = resultado;
  const mostrado = useContador(puntaje);
  const conservada = !mejora && mejor && mejor.metal !== metal;
  const incorrectas = total - correctas - omitidas;
  const diferencia = anterior != null ? puntaje - anterior : null;
  const paraBronce = Math.max(0, PUNTAJE_METAL.bronce - puntaje);
  const porRepasar = lecciones.filter((l) => l.estado !== 'verde' && l.teoria_id != null);
  const falladas = detalle.filter((d) => !d.correcta && !d.en_blanco).length;

  const reclamar = () => {
    vuelo.set(withSequence(withTiming(0.08, { duration: 160 }), withTiming(1, { duration: 650, easing: Easing.in(Easing.cubic), reduceMotion: RM })));
    relojRef.current = setTimeout(() => setReclamada(true), 820);
  };

  return (
    <View style={{ gap: 16 }}>
      {/* Puntaje */}
      <Animated.View entering={FadeInDown.duration(350).reduceMotion(RM)}>
        <LinearGradient colors={['#1e1b4b', '#0f172a']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.resultadoCaja}>
          <Text style={styles.resultadoEtiqueta}>PUNTAJE ESTIMADO · {nombre.toUpperCase()}</Text>
          <Text style={[styles.puntaje, { color: colorPuntaje(puntaje) }]}>{mostrado}</Text>
          <Text style={styles.resultadoSub}>
            Rango probable {rango[0]}–{rango[1]} · no oficial
          </Text>
          <View style={styles.chips}>
            {record && (
              <View style={[styles.chipResultado, { borderColor: `${ORO}88` }]}>
                <Ionicons name="star" size={13} color={ORO} />
                <Text style={[styles.chipResultadoTxt, { color: '#fde68a' }]}>{anterior == null ? 'Tu primera marca' : 'Nuevo récord'}</Text>
              </View>
            )}
            {diferencia != null && diferencia !== 0 && (
              <View style={[styles.chipResultado, { borderColor: diferencia > 0 ? '#4ade8088' : '#f8717188' }]}>
                <Ionicons name={diferencia > 0 ? 'trending-up' : 'trending-down'} size={14} color={diferencia > 0 ? '#4ade80' : '#f87171'} />
                <Text style={[styles.chipResultadoTxt, { color: diferencia > 0 ? '#bbf7d0' : '#fecaca' }]}>
                  {diferencia > 0 ? '+' : ''}
                  {diferencia} desde tu último intento
                </Text>
              </View>
            )}
          </View>
          <View style={{ alignSelf: 'stretch' }}>
            <EscalaPuntaje eje={eje} puntaje={puntaje} rango={rango} />
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Números del ensayo */}
      <View style={styles.resumenFila}>
        {[
          { n: String(correctas), t: 'correctas', c: '#4ade80' },
          { n: String(incorrectas), t: 'incorrectas', c: '#f87171' },
          { n: String(omitidas), t: 'en blanco', c: colors.textMuted },
          { n: formatoTiempo(segundos), t: 'tiempo', c: '#a5b4fc' },
        ].map((r) => (
          <View key={r.t} style={styles.resumenItem}>
            <Text style={[styles.resumenNum, { color: r.c, fontSize: 22 }]}>{r.n}</Text>
            <Text style={styles.resumenTxt}>{r.t}</Text>
          </View>
        ))}
      </View>

      {/* Medalla */}
      <Animated.View entering={FadeInDown.duration(350).delay(150).reduceMotion(RM)} style={styles.medallaCaja}>
        {metal && !reclamada ? (
          <Animated.View entering={ZoomIn.duration(500).delay(300).reduceMotion(RM)} style={estiloVuelo}>
            <InsigniaEjeVista eje={eje} metal={metal} tamano={120} />
          </Animated.View>
        ) : null}
        {metal ? (
          reclamada || (!mejora && !conservada) ? (
            <View style={styles.guardada}>
              <Ionicons name="checkmark-circle" size={22} color="#4ade80" />
              <Text style={styles.guardadaTxt}>
                {reclamada ? `¡${titulo} · ${NOMBRE_METAL[metal]} quedó en tu perfil!` : `Ya tenías ${titulo} · ${NOMBRE_METAL[metal]} en tu perfil.`}
              </Text>
            </View>
          ) : (
            <>
              <Text style={[styles.metalGanado, { color: COLORES_METAL[metal][2] }]}>
                {titulo} · {NOMBRE_METAL[metal]}
              </Text>
              {conservada && mejor ? (
                <Text style={styles.resultadoSub}>Tu mejor insignia sigue siendo la de {NOMBRE_METAL[mejor.metal].toLowerCase()}.</Text>
              ) : (
                <BotonPrincipal texto="Reclamar insignia" icono="ribbon" onPress={reclamar} />
              )}
            </>
          )
        ) : (
          <View style={{ gap: 6, alignItems: 'center' }}>
            <InsigniaEjeVista eje={eje} metal={null} tamano={84} />
            <Text style={styles.metalGanado}>¡Casi!</Text>
            <Text style={styles.resultadoSub}>
              Te faltaron {paraBronce} puntos para el bronce ({PUNTAJE_METAL.bronce}). Repasa las lecciones en rojo y vuelve a intentarlo.
            </Text>
          </View>
        )}
      </Animated.View>

      {/* Mapa del eje */}
      <Animated.View entering={FadeInDown.duration(350).delay(300).reduceMotion(RM)} style={styles.panel}>
        <Text style={styles.panelTitulo}>Tu mapa del eje</Text>
        <Text style={styles.panelSub}>
          {porRepasar.length === 0 ? '¡Todas las lecciones en verde! Dominas el eje.' : 'Empieza por las lecciones en rojo: ahí puedes ganar más puntos.'}
        </Text>
        <View style={{ gap: 12, marginTop: 4 }}>
          {lecciones.map((l) => (
            <View key={`${l.teoria_id ?? 'g'}`} style={styles.leccion}>
              <View style={{ flex: 1, gap: 5 }}>
                <View style={styles.leccionCabecera}>
                  <View style={[styles.leccionPunto, { backgroundColor: COLOR_ESTADO[l.estado] }]} />
                  <Text style={styles.leccionTitulo} numberOfLines={2}>
                    {l.titulo}
                  </Text>
                  <Text style={[styles.leccionNota, { color: COLOR_ESTADO[l.estado] }]}>
                    {l.correctas}/{l.total}
                  </Text>
                </View>
                <View style={styles.leccionBarra}>
                  <View style={{ width: `${(l.correctas / l.total) * 100}%`, height: '100%', borderRadius: 4, backgroundColor: COLOR_ESTADO[l.estado] }} />
                </View>
              </View>
              {l.estado !== 'verde' && l.teoria_id != null && (
                <Pressable
                  onPress={() => router.push({ pathname: '/ruta/leccion', params: { id: String(l.teoria_id) } })}
                  accessibilityRole="button"
                  accessibilityLabel={`Repasar ${l.titulo}`}
                  style={styles.repasar}>
                  <Text style={styles.repasarTxt}>Repasar</Text>
                  <Ionicons name="chevron-forward" size={14} color="#c4b5fd" />
                </Pressable>
              )}
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Revisión pregunta por pregunta */}
      <View style={styles.panel}>
        <Text style={styles.panelTitulo}>Revisa tus respuestas</Text>
        <Text style={styles.panelSub}>Toca una pregunta para ver la solución paso a paso.</Text>
        <View style={{ gap: 8, marginTop: 4 }}>
          {detalle.map((d, i) => {
            const p = preguntas.find((q) => q.id === d.question_id);
            if (!p) return null;
            const tuya = p.alternativas.findIndex((a) => a.id === d.option_id);
            const buena = p.alternativas.findIndex((a) => a.id === d.correct_option_id);
            const color = d.correcta ? '#4ade80' : d.en_blanco ? colors.textMuted : '#f87171';
            const expandida = abierta === d.question_id;
            return (
              <View key={d.question_id} style={[styles.revision, expandida && { borderColor: `${color}66` }]}>
                <Pressable
                  onPress={() => setAbierta(expandida ? null : d.question_id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: expandida }}
                  style={styles.revisionFila}>
                  <View style={[styles.revisionNum, { borderColor: color }]}>
                    <Text style={[styles.revisionNumTxt, { color }]}>{i + 1}</Text>
                  </View>
                  <Text style={styles.revisionTxt}>
                    {d.correcta
                      ? `Correcta · ${LETRAS[tuya] ?? ''}`
                      : d.en_blanco
                        ? `En blanco · era la ${LETRAS[buena] ?? '?'}`
                        : `Marcaste ${LETRAS[tuya] ?? '?'} · era la ${LETRAS[buena] ?? '?'}`}
                  </Text>
                  <Ionicons name={d.correcta ? 'checkmark-circle' : d.en_blanco ? 'remove-circle' : 'close-circle'} size={20} color={color} />
                  <Ionicons name={expandida ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
                </Pressable>
                {expandida && (
                  <Animated.View entering={FadeIn.duration(200).reduceMotion(RM)} style={{ gap: 10 }}>
                    <View style={styles.tarjetaPregunta}>
                      <HtmlWebView tema="pregunta" html={p.enunciado_html} svg={p.imagen_svg} imagenUrl={p.imagen_url} />
                    </View>
                    {p.alternativas.map((a, k) => {
                      const esBuena = a.id === d.correct_option_id;
                      const esTuya = a.id === d.option_id;
                      return (
                        <View
                          key={a.id}
                          style={[
                            styles.altRevision,
                            esBuena && { borderColor: '#4ade80', backgroundColor: 'rgba(74,222,128,0.10)' },
                            esTuya && !esBuena && { borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.10)' },
                          ]}>
                          <Text style={styles.altRevisionLetra}>{LETRAS[k]}</Text>
                          <Text style={styles.altRevisionTxt}>{a.texto}</Text>
                          {esBuena && <Ionicons name="checkmark" size={16} color="#4ade80" />}
                          {esTuya && !esBuena && <Ionicons name="close" size={16} color="#f87171" />}
                        </View>
                      );
                    })}
                    {d.solucion_html || d.pista_html ? (
                      <View style={styles.solucion}>
                        <Text style={styles.solucionTitulo}>Solución</Text>
                        <HtmlWebView tema="oscuro" html={d.solucion_html ?? d.pista_html ?? ''} />
                      </View>
                    ) : null}
                  </Animated.View>
                )}
              </View>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        {falladas > 0 && (
          <BotonPrincipal
            texto="Practicar mis errores del eje"
            icono="refresh-circle"
            onPress={() => router.push({ pathname: '/banco/practica', params: { eje: nombre, modo: 'errores' } })}
          />
        )}
        {reclamada && <BotonPrincipal texto="Ver mis insignias" icono="person-circle" onPress={() => router.replace('/perfil' as Href)} />}
        <Pressable onPress={onOtraVez} accessibilityRole="button" style={styles.botonTexto}>
          <Ionicons name="refresh" size={18} color="#c4b5fd" />
          <Text style={styles.botonTextoTxt}>Rendir otra Mini-PAES</Text>
        </Pressable>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.botonTexto}>
          <Ionicons name="map-outline" size={18} color="#c4b5fd" />
          <Text style={styles.botonTextoTxt}>Volver a la ruta</Text>
        </Pressable>
      </View>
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
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={texto}
      style={({ pressed }) => [{ opacity: deshabilitado ? 0.6 : pressed ? 0.85 : 1 }]}>
      <LinearGradient colors={['#7c3aed', '#4f46e5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.botonPrincipal}>
        <Text style={styles.botonPrincipalTxt}>{texto}</Text>
        <Ionicons name={icono} size={18} color="#ffffff" />
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { padding: Spacing.three, gap: 14 },

  hero: { alignItems: 'center', gap: 8, padding: 22, paddingTop: 26, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(165,180,252,0.25)', overflow: 'hidden' },
  heroBrillo: { position: 'absolute', top: -60, width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(251,191,36,0.10)' },
  heroInsignia: { marginBottom: 4 },
  heroChispa: { position: 'absolute', right: -2, top: 4, width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: ORO },
  heroEtiqueta: { color: '#a5b4fc', fontSize: 11.5, fontWeight: '900', letterSpacing: 1.2, textAlign: 'center' },
  heroTitulo: { color: '#fde68a', fontSize: 25, fontWeight: '900', textAlign: 'center' },
  heroTexto: { color: '#cbd5e1', fontSize: 14.5, lineHeight: 21, textAlign: 'center', fontWeight: '600' },

  ficha: { flexDirection: 'row', gap: 8 },
  fichaItem: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 12, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  fichaValor: { color: '#ffffff', fontSize: 17, fontWeight: '900', marginTop: 2 },
  fichaTexto: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },

  panel: { gap: 8, padding: 16, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  panelTitulo: { color: '#e2e8f0', fontSize: 16, fontWeight: '900' },
  panelSub: { color: colors.textMuted, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  mezcla: { flexDirection: 'row', gap: 6, height: 16, marginVertical: 4 },
  mezclaCelda: { flex: 1, borderRadius: 4, opacity: 0.85 },

  nota: { color: colors.textMuted, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  error: { color: '#fca5a5', fontSize: 13.5, fontWeight: '700', textAlign: 'center' },

  barraSuperior: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  contador: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  contadorSub: { color: colors.textMuted, fontSize: 12.5, fontWeight: '700' },
  segmentos: { flexDirection: 'row', gap: 3 },
  segmento: { flex: 1, height: 7, borderRadius: 4, backgroundColor: colors.surface },
  segmentoActual: { borderWidth: 1.5, borderColor: '#ffffff', height: 9, marginTop: -1 },

  tarjetaPregunta: { backgroundColor: '#1b2135', padding: 18, borderRadius: 16 },
  alternativa: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface },
  altElegida: { borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.18)' },
  letra: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.10)' },
  letraTexto: { color: '#f8fafc', fontSize: 13, fontWeight: '800' },
  altTexto: { flex: 1, color: colors.text, fontSize: 16, lineHeight: 23 },

  acciones: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipMarcada: { backgroundColor: ORO, borderColor: ORO },
  chipTxt: { color: colors.textSecondary, fontSize: 13, fontWeight: '800' },

  fila: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  botonCuadrado: { width: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  botonPrincipal: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 15, paddingHorizontal: 22, borderRadius: 16, alignSelf: 'stretch' },
  botonPrincipalTxt: { color: '#ffffff', fontSize: 16, fontWeight: '900' },
  botonTexto: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10 },
  botonTextoTxt: { color: '#c4b5fd', fontSize: 14.5, fontWeight: '800' },

  velo: { flex: 1, backgroundColor: 'rgba(2,6,23,0.6)', justifyContent: 'flex-end', alignItems: 'center' },
  hoja: { width: '100%', maxWidth: 640, padding: 18, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#111827', borderWidth: 1, borderColor: colors.border },
  hojaAsa: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#334155' },
  hojaTitulo: { color: '#ffffff', fontSize: 17, fontWeight: '900' },

  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  celda: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a', borderWidth: 1.5, borderColor: colors.border },
  celdaHecha: { backgroundColor: 'rgba(99,102,241,0.45)', borderColor: '#6366f1' },
  celdaActual: { borderColor: '#ffffff', borderWidth: 2.5 },
  celdaTxt: { color: colors.textMuted, fontSize: 16, fontWeight: '900' },
  celdaBandera: { position: 'absolute', top: -5, right: -5, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: ORO },
  leyendaFila: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  leyendaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  leyendaCuadro: { width: 14, height: 14, borderRadius: 4, backgroundColor: '#0f172a', borderWidth: 1.5, borderColor: colors.border },
  leyendaTxt: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },

  resumenFila: { flexDirection: 'row', gap: 8 },
  resumenItem: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  resumenNum: { fontSize: 26, fontWeight: '900' },
  resumenTxt: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  aviso: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: 14, backgroundColor: 'rgba(251,191,36,0.10)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.35)' },
  avisoTxt: { flex: 1, color: '#fde68a', fontSize: 13.5, lineHeight: 20, fontWeight: '600' },

  resultadoCaja: { alignItems: 'center', gap: 6, padding: 20, borderRadius: 24, borderWidth: 1.5, borderColor: 'rgba(165,180,252,0.30)' },
  resultadoEtiqueta: { color: '#a5b4fc', fontSize: 11.5, fontWeight: '900', letterSpacing: 1.2, textAlign: 'center' },
  puntaje: { fontSize: 64, fontWeight: '900', fontVariant: ['tabular-nums'], lineHeight: 72 },
  resultadoSub: { color: colors.textSecondary, fontSize: 13.5, fontWeight: '700', textAlign: 'center', lineHeight: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 2 },
  chipResultado: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, borderWidth: 1, backgroundColor: 'rgba(15,23,42,0.6)' },
  chipResultadoTxt: { fontSize: 12.5, fontWeight: '800' },

  medallaCaja: { alignItems: 'center', gap: 10, padding: 18, borderRadius: 20, backgroundColor: '#141a2e', borderWidth: 1.5, borderColor: 'rgba(251,191,36,0.30)' },
  metalGanado: { color: '#fde68a', fontSize: 19, fontWeight: '900', textAlign: 'center' },
  guardada: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14, backgroundColor: 'rgba(34,197,94,0.12)', borderWidth: 1, borderColor: 'rgba(74,222,128,0.4)' },
  guardadaTxt: { flexShrink: 1, color: '#bbf7d0', fontSize: 14, fontWeight: '800' },

  leccion: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  leccionCabecera: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  leccionPunto: { width: 10, height: 10, borderRadius: 5 },
  leccionTitulo: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '800' },
  leccionNota: { fontSize: 13.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  leccionBarra: { height: 7, borderRadius: 4, backgroundColor: '#0f172a', overflow: 'hidden', marginLeft: 18 },
  repasar: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 12, backgroundColor: 'rgba(139,92,246,0.16)', borderWidth: 1, borderColor: 'rgba(167,139,250,0.4)' },
  repasarTxt: { color: '#ddd6fe', fontSize: 12.5, fontWeight: '900' },

  revision: { gap: 10, padding: 10, borderRadius: 14, backgroundColor: '#0f172a', borderWidth: 1, borderColor: colors.border },
  revisionFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  revisionNum: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  revisionNumTxt: { fontSize: 13, fontWeight: '900' },
  revisionTxt: { flex: 1, color: colors.textSecondary, fontSize: 13.5, fontWeight: '700' },
  altRevision: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  altRevisionLetra: { color: colors.textMuted, fontSize: 13, fontWeight: '900', width: 16 },
  altRevisionTxt: { flex: 1, color: colors.text, fontSize: 14.5, lineHeight: 20 },
  solucion: { gap: 6, padding: 12, borderRadius: 12, backgroundColor: 'rgba(99,102,241,0.08)', borderWidth: 1, borderColor: 'rgba(129,140,248,0.3)' },
  solucionTitulo: { color: '#c7d2fe', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
});
