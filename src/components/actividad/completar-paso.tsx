import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { guardarPasoOperatoria } from '@/lib/teoria';
import { LaboratorioOperacion } from '@/components/actividad/laboratorio-operacion';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EscenaBusesIntro,
  GraficoBusesAnimado,
  PizarraMultiplos,
  VisualSaltosBus,
  VisualSemaforos,
} from '@/components/actividad/escena-buses';
import {
  EscenaTermometroIntro,
  GraficoEnterosAnimado,
  VisualAscensor,
  VisualOrdenEnteros,
  VisualRectaEnteros,
  VisualRestarNegativo,
} from '@/components/actividad/escena-enteros';
import {
  EscenaBarrasFraccionesIntro,
  GraficoRacionalesAnimado,
  VisualSenderoFracciones,
  VisualDivisionFracciones,
  VisualJarraVasos,
  VisualOrdenFracciones,
  VisualSumaFracciones,
} from '@/components/actividad/escena-racionales';
import { EscenaParabolaIntro, GraficoParabolaAnimado } from '@/components/actividad/escena-parabola';
import { TecladoNumerico } from '@/components/actividad/teclado-numerico';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import type { ActividadCompletarPaso as ActividadCompletarPasoDatos, PasoActividad } from '@/lib/actividades';

const colors = Colors.dark;
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const MASCOTA = require('../../../assets/images/tutor-ia.png');

/** Acepta «−2», «-2», «2,5» y «2.5». */
function leerNumero(texto: string): number | null {
  const limpio = texto.trim().replace('−', '-').replace(',', '.');
  if (limpio === '' || limpio === '-') return null;
  const n = Number(limpio);
  return Number.isFinite(n) ? n : null;
}

/** Contenedor con entrada suave (opacidad + leve desplazamiento vertical). */
function EntradaSuave({ children }: { children: React.ReactNode }) {
  const [anim] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anim]);

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
      }}>
      {children}
    </Animated.View>
  );
}

/** Trofeo con rebote elástico al completar toda la actividad. */
function TrofeoAnimado() {
  const [escala] = useState(() => new Animated.Value(0.4));
  useEffect(() => {
    Animated.spring(escala, {
      toValue: 1,
      friction: 5,
      tension: 110,
      useNativeDriver: true,
    }).start();
  }, [escala]);

  return (
    <Animated.View style={{ transform: [{ scale: escala }] }}>
      <Ionicons name="trophy" size={56} color="#fbbf24" />
    </Animated.View>
  );
}

/**
 * Actividad «completar paso»: intro interactiva animada (opcional), pasos con respuesta numérica,
 * pista específica por error, guía del método y gráfico animado de cierre.
 */
/** Cómo se ve un paso ya resuelto: la alternativa correcta marcada o la respuesta escrita. */
function estadoResuelto(p: PasoActividad): { elegida: number | null; texto: string } {
  if (p.tipo === 'alternativas') {
    const i = p.opciones.findIndex((o) => o.correcta);
    return { elegida: i >= 0 ? i : null, texto: '' };
  }
  return { elegida: null, texto: String(p.respuesta) };
}

export function ActividadCompletarPaso({
  actividad,
  onTerminar,
  onRetroceder,
  etiquetaFinal = 'Continuar',
  repaso = false,
  pasosGuardados = 0,
  alGuardarPaso,
}: {
  actividad: ActividadCompletarPasoDatos;
  onTerminar: () => void;
  /** Retrocede al paso anterior de la lección (p. ej. la lectura breve) desde el inicio de la actividad. */
  onRetroceder?: () => void;
  etiquetaFinal?: string;
  /** Actividad que la persona ya resolvió: se abre en el último paso, con todo revisable. */
  repaso?: boolean;
  pasosGuardados?: number;
  alGuardarPaso?: (paso: number) => void;
}) {
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollView>(null);
  const totalPasos = actividad.pasos.length;
  const inicial = Math.min(pasosGuardados, totalPasos);
  const operatoria = actividad.grafico === 'operatoria';
  const [agrupada, setAgrupada] = useState(false);
  const [guardandoPaso, setGuardandoPaso] = useState(false);
  const envio = useRef(false);
  const [errorEnvio, setErrorEnvio] = useState('');
  const [indice, setIndice] = useState(repaso ? totalPasos - 1 : Math.min(inicial, totalPasos - 1));
  // Paso más lejano alcanzado: los anteriores a este se pueden revisar como resueltos
  const [maximo, setMaximo] = useState(repaso ? totalPasos : inicial);
  const [texto, setTexto] = useState(() =>
    repaso ? estadoResuelto(actividad.pasos[totalPasos - 1]).texto : ''
  );
  // Para pasos con alternativas: índice elegido actualmente
  const [elegida, setElegida] = useState<number | null>(() =>
    repaso ? estadoResuelto(actividad.pasos[totalPasos - 1]).elegida : null
  );
  const [intentos, setIntentos] = useState(0);
  const [pista, setPista] = useState<string | null>(null);
  const [acertado, setAcertado] = useState(repaso);
  const [terminada, setTerminada] = useState(!repaso && inicial === totalPasos);
  // «No sé»: muestra la guía del método sin dar la respuesta (en pasos sin pistas)
  const [verMetodo, setVerMetodo] = useState(false);

  // Introducción interactiva: se desbloquea «Ahora tú» al descubrir el fenómeno
  const [enIntro, setEnIntro] = useState(!!actividad.intro && !repaso && inicial === 0);
  const [introCompletada, setIntroCompletada] = useState(repaso || inicial > 0);

  // Sacudida horizontal cuando el estudiante falla
  const [sacudida] = useState(() => new Animated.Value(0));

  const animarError = () => {
    sacudida.setValue(0);
    Animated.sequence([
      Animated.timing(sacudida, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(sacudida, { toValue: 8, duration: 55, useNativeDriver: true }),
      Animated.timing(sacudida, { toValue: -6, duration: 50, useNativeDriver: true }),
      Animated.timing(sacudida, { toValue: 5, duration: 50, useNativeDriver: true }),
      Animated.timing(sacudida, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start();
  };

  const completarIntro = useCallback(() => {
    setIntroCompletada(true);
  }, []);

  const total = actividad.pasos.length;
  const paso = actividad.pasos[indice];
  const esAlternativas = paso.tipo === 'alternativas';

  const registrarAcierto = async (respuesta: number) => {
    if (envio.current) return;
    if (operatoria) {
      envio.current = true;
      setGuardandoPaso(true);
      setErrorEnvio('');
      try {
        await guardarPasoOperatoria(indice + 1, respuesta);
        alGuardarPaso?.(indice + 1);
      } catch {
        setErrorEnvio('No se guardó el paso. Vuelve a pulsar Comprobar para reintentar.');
        return;
      } finally {
        envio.current = false;
        setGuardandoPaso(false);
      }
    }
    setAcertado(true);
    setPista(null);
  };

  const comprobar = () => {
    if (paso.tipo === 'alternativas') {
      if (elegida === null) return;
      const opcion = paso.opciones[elegida];
      if (!opcion) return;
      if (opcion.correcta) {
        void registrarAcierto(elegida);
        return;
      }
      setIntentos((e) => e + 1);
      setElegida(null);
      setPista(opcion.pista ?? 'Esa opción no coincide. Revisa las filas e intenta con otra.');
      animarError();
      return;
    }

    const valor = leerNumero(texto);
    if (valor === null) return;
    if (Math.abs(valor - paso.respuesta) < 1e-9) {
      void registrarAcierto(valor);
      return;
    }
    setIntentos((e) => e + 1);
    const especifica = paso.pistas.find((p) => Math.abs(p.valor - valor) < 1e-9);
    setPista(especifica?.texto ?? 'Todavía no. Revisa la cuenta con calma e inténtalo de nuevo.');
    animarError();
  };

  /** Muestra el paso `i`: resuelto (revisable) si está antes del más lejano alcanzado, o limpio. */
  const cargarPaso = (i: number, max: number) => {
    const resuelto = i < max;
    const e = resuelto ? estadoResuelto(actividad.pasos[i]) : { elegida: null, texto: '' };
    setErrorEnvio('');
    setIndice(i);
    setElegida(e.elegida);
    setTexto(e.texto);
    setIntentos(0);
    setPista(null);
    setAcertado(resuelto);
    setVerMetodo(false);
  };

  const continuar = () => {
    if (indice < total - 1) {
      const nuevoMaximo = Math.max(maximo, indice + 1);
      setMaximo(nuevoMaximo);
      cargarPaso(indice + 1, nuevoMaximo);
    } else if (repaso) {
      onTerminar();
      return;
    } else {
      setMaximo(total);
      setTerminada(true);
    }
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  /** Vuelve atrás: del final al último paso, de un paso al anterior, del primero a la intro y de ahí al paso previo de la lección. */
  const retroceder = () => {
    if (terminada) {
      setTerminada(false);
      cargarPaso(total - 1, total);
    } else if (enIntro) {
      onRetroceder?.();
      return;
    } else if (indice > 0) {
      cargarPaso(indice - 1, maximo);
    } else if (actividad.intro) {
      setEnIntro(true);
    } else if (onRetroceder) {
      onRetroceder();
      return;
    }
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const puedeRetroceder = enIntro ? !!onRetroceder : terminada || indice > 0 || !!actividad.intro || !!onRetroceder;

  const puedeComprobar = esAlternativas ? elegida !== null : leerNumero(texto) !== null;

  // Qué múltiplos resaltar en la pizarra de fichas (incluye el paso recién acertado)
  const pasoResaltado = Math.min(
    (actividad.pizarraCiclos?.resaltarPorPaso.length ?? 1) - 1,
    indice + (acertado ? 1 : 0)
  );
  const resaltadosPizarra = actividad.pizarraCiclos?.resaltarPorPaso[pasoResaltado] ?? [];

  // Cada paso puede traer su propia pizarra visual (p. ej. divisores para el MCD) o ninguna
  const filasPizarra = paso.pizarraPaso ?? actividad.pizarraCiclos;
  const resaltadosPaso = paso.pizarraPaso ? (acertado ? (paso.resaltarAlAcertar ?? []) : []) : resaltadosPizarra;
  const sinPistas = paso.tipo !== 'alternativas' && paso.pistas.length === 0;

  return (
    <View style={{ flex: 1 }} pointerEvents={guardandoPaso ? 'none' : 'auto'}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + 120 }]}
          showsVerticalScrollIndicator={false}>
          {enIntro && actividad.intro ? (
            <>
              <View style={styles.pildoraFase}>
                <Text style={styles.pildoraFaseTexto}>Explora</Text>
              </View>
              <Text style={styles.contexto}>{actividad.intro.texto}</Text>

              <View style={styles.pizarraEscena}>
                {actividad.intro.tipo === 'operatoria' ? (
                  <View style={{ gap: 12 }}>
                    <Text style={styles.pregunta}>{agrupada ? '(2 + 3) × 4' : '2 + 3 × 4'}</Text>
                    <Text style={styles.contexto}>{agrupada ? '5 × 4 = 20' : '2 + 12 = 14'}</Text>
                    <Boton etiqueta={agrupada ? 'Quitar paréntesis' : 'Agrupar la suma'} onPress={() => {
                      setAgrupada(!agrupada);
                      completarIntro();
                    }} />
                  </View>
                ) : actividad.intro.tipo === 'ciclos' ? (
                  <EscenaBusesIntro intro={actividad.intro} onCoincidencia={completarIntro} />
                ) : actividad.intro.tipo === 'termometro' ? (
                  <EscenaTermometroIntro intro={actividad.intro} onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'fracciones' ? (
                  <EscenaBarrasFraccionesIntro onMeta={completarIntro} />
                ) : (
                  <EscenaParabolaIntro intro={actividad.intro} onDescubrirVertice={completarIntro} />
                )}
              </View>

              {introCompletada && (
                <EntradaSuave>
                  <View style={styles.burbujaMascotaFila}>
                    <Image source={MASCOTA} style={styles.mascotaMini} resizeMode="contain" />
                    <View style={[styles.aviso, styles.avisoOk, { flex: 1 }]}>
                      <Text style={styles.avisoTexto}>{actividad.intro.conclusion}</Text>
                    </View>
                  </View>
                </EntradaSuave>
              )}
            </>
          ) : terminada ? (
            <EntradaSuave>
              <View style={{ gap: Spacing.three }}>
                <View style={styles.hero}>
                  <TrofeoAnimado />
                  <Text style={styles.heroTitulo}>¡Lo descubriste!</Text>
                </View>
                <View style={styles.pizarra}>
                  {operatoria ? (
                    <Text style={styles.pizarraTexto}>2 + 3 × (5 − 1)² = 2 + 3 × 16 = 50</Text>
                  ) : actividad.grafico === 'buses-mcm' ? (
                    <GraficoBusesAnimado />
                  ) : actividad.grafico === 'enteros-recta' ? (
                    <GraficoEnterosAnimado />
                  ) : actividad.grafico === 'racionales-barras' ? (
                    <GraficoRacionalesAnimado />
                  ) : (
                    <GraficoParabolaAnimado />
                  )}
                </View>
                <Text style={styles.contexto}>{actividad.cierre}</Text>
              </View>
            </EntradaSuave>
          ) : (
            <>
              <View style={styles.faseCabecera}>
                <View style={[styles.pildoraFase, sinPistas && styles.pildoraDesafio]}>
                  <Text style={styles.pildoraFaseTexto}>{sinPistas ? 'Desafío' : 'Practica'}</Text>
                </View>
                <Text style={styles.pasoContador}>
                  Paso {indice + 1} de {total}
                </Text>
              </View>

              {indice === 0 && <Text style={styles.contexto}>{actividad.contexto}</Text>}

              {!paso.sinPizarra && (
                <View style={styles.pizarra}>
                  {paso.visual === 'saltos-bus-24' ? (
                    <VisualSaltosBus resuelto={acertado} />
                  ) : paso.visual === 'semaforos-9-12' ? (
                    <VisualSemaforos resuelto={acertado} />
                  ) : paso.visual === 'recta-enteros' ? (
                    <VisualRectaEnteros resuelto={acertado} />
                  ) : paso.visual === 'orden-enteros' ? (
                    <VisualOrdenEnteros resuelto={acertado} />
                  ) : paso.visual === 'restar-negativo' ? (
                    <VisualRestarNegativo resuelto={acertado} />
                  ) : paso.visual === 'ascensor-enteros' ? (
                    <VisualAscensor resuelto={acertado} />
                  ) : paso.visual === 'fracciones-orden' ? (
                    <VisualOrdenFracciones resuelto={acertado} />
                  ) : paso.visual === 'fracciones-suma' ? (
                    <VisualSumaFracciones resuelto={acertado} />
                  ) : paso.visual === 'fracciones-sendero' ? (
                    <VisualSenderoFracciones resuelto={acertado} />
                  ) : paso.visual === 'fracciones-division' ? (
                    <VisualDivisionFracciones resuelto={acertado} />
                  ) : paso.visual === 'fracciones-jarra' ? (
                    <VisualJarraVasos resuelto={acertado} />
                  ) : filasPizarra ? (
                    <PizarraMultiplos datos={filasPizarra} resaltados={resaltadosPaso} />
                  ) : (
                    actividad.pizarra.map((linea, i) => (
                      <Text key={i} style={styles.pizarraTexto}>
                        {linea}
                      </Text>
                    ))
                  )}
                </View>
              )}

              {/* Pasos ya resueltos quedan arriba como referencia (se ocultan en problema nuevo sin pistas) */}
              {!operatoria && !sinPistas && !(paso.tipo !== 'alternativas' && paso.tramos) &&
                actividad.pasos.slice(0, indice).map((p, i) => (
                  <View key={i} style={styles.hecho}>
                    <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
                    <Text style={styles.hechoTexto}>{p.explicacion}</Text>
                  </View>
                ))}

              {paso.insignia ? (
                <View style={styles.insignia}>
                  <Ionicons name="rocket-outline" size={14} color="#fbbf24" />
                  <Text style={styles.insigniaTexto}>{paso.insignia}</Text>
                </View>
              ) : null}
              <Text style={styles.pregunta}>{paso.pregunta}</Text>
              {paso.escenaOperacion && (
                <LaboratorioOperacion key={indice} escena={paso.escenaOperacion} />
              )}
              {paso.ayuda ? (
                <View style={styles.ayuda}>
                  <Text style={styles.ayudaTexto}>{paso.ayuda}</Text>
                </View>
              ) : null}

              <Animated.View style={{ transform: [{ translateX: sacudida }] }}>
                {paso.tipo === 'alternativas' ? (
                  <View style={{ gap: 10 }}>
                    {paso.opciones.map((o, i) => {
                      const seleccionada = elegida === i;
                      const esCorrectaMostrada = acertado && !!o.correcta;
                      return (
                        <Pressable
                          key={o.texto}
                          disabled={acertado}
                          onPress={() => {
                            setElegida(i);
                            if (pista) setPista(null);
                          }}
                          style={({ pressed }) => [
                            styles.opcion,
                            seleccionada && !acertado && styles.opcionElegida,
                            esCorrectaMostrada && styles.opcionCorrecta,
                            pressed && { opacity: 0.85 },
                          ]}>
                          <View
                            style={[
                              styles.letra,
                              seleccionada && !acertado && { backgroundColor: '#6366f1' },
                              esCorrectaMostrada && { backgroundColor: '#16a34a' },
                            ]}>
                            <Text style={styles.letraTexto}>{LETRAS[i] ?? i + 1}</Text>
                          </View>
                          <Text style={styles.opcionTexto}>{o.texto}</Text>
                          {esCorrectaMostrada ? (
                            <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
                          ) : (
                            <Ionicons
                              name={seleccionada ? 'radio-button-on' : 'radio-button-off'}
                              size={22}
                              color={seleccionada ? '#a78bfa' : colors.textMuted}
                            />
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                ) : paso.tramos ? (
                  <View style={styles.panelSendero}>
                    <Text accessibilityLiveRegion="polite" style={styles.lecturaSendero}>
                      {Number(texto)} de {paso.tramos} tramos recorridos
                    </Text>
                    <View style={styles.sendero} accessible={false}>
                      {Array.from({ length: paso.tramos }, (_, i) => (
                        <View key={i} style={[styles.tramo, i > 0 && i % 2 === 0 && styles.separacionGrupo,
                          i < Number(texto) && styles.tramoMarcado]}>
                          {i + 1 === Number(texto) && <Ionicons name="walk" size={18} color="#ffffff" />}
                        </View>
                      ))}
                    </View>
                    <View style={styles.extremosSendero}>
                      <Text style={styles.extremo}>Inicio</Text>
                      <Text style={styles.extremo}>Meta</Text>
                    </View>
                    {!acertado && (
                      <View style={styles.controlesSendero}>
                        <Pressable accessibilityRole="button" accessibilityLabel="Retroceder un tramo"
                          disabled={!Number(texto)} onPress={() => { setTexto(String(Number(texto) - 1)); setPista(null); }}
                          style={[styles.atrasSendero, !Number(texto) && styles.inactivoSendero]}>
                          <Ionicons name="arrow-back" size={20} color="#ddd6fe" />
                        </Pressable>
                        <Pressable accessibilityRole="button" disabled={Number(texto) >= paso.tramos}
                          onPress={() => { setTexto(String(Number(texto) + 1)); setPista(null); }}
                          style={[styles.avanceSendero, Number(texto) >= paso.tramos && styles.inactivoSendero]}>
                          <Text style={styles.lecturaSendero}>Avanzar un tramo</Text>
                          <Ionicons name="arrow-forward" size={18} color="#ffffff" />
                        </Pressable>
                      </View>
                    )}
                  </View>
                ) : (
                  <View style={{ gap: 10 }}>
                    <View style={[styles.displayNumero, acertado && styles.inputOk, !!pista && styles.inputError]}>
                      <Text style={[styles.displayTexto, !texto && { color: colors.textMuted, fontSize: 17 }]}>
                        {texto || 'Escribe tu respuesta'}
                      </Text>
                      {acertado && <Ionicons name="checkmark-circle" size={26} color="#22c55e" />}
                    </View>
                    {!acertado && (
                      <TecladoNumerico
                        valor={texto}
                        onCambio={(t) => {
                          setTexto(t);
                          if (pista) setPista(null);
                        }}
                        onConfirmar={comprobar}
                        puedeConfirmar={leerNumero(texto) !== null}
                        permitirNegativo={paso.respuesta < 0}
                      />
                    )}
                  </View>
                )}
              </Animated.View>

              {sinPistas && !acertado && !verMetodo && (
                <Pressable onPress={() => setVerMetodo(true)} style={styles.noSe} hitSlop={8}>
                  <Ionicons name="bulb-outline" size={18} color="#fbbf24" />
                  <Text style={styles.noSeTexto}>Necesito una pista (No sé)</Text>
                </Pressable>
              )}

              {pista && (
                <EntradaSuave key={`pista-${intentos}`}>
                  <View style={styles.burbujaMascotaFila}>
                    <Image source={MASCOTA} style={styles.mascotaMini} resizeMode="contain" />
                    <View style={[styles.aviso, styles.avisoError, { flex: 1 }]}>
                      <Text style={styles.avisoTexto}>{pista}</Text>
                    </View>
                  </View>
                </EntradaSuave>
              )}

              {((!sinPistas && intentos >= 2) || verMetodo) && !acertado && (
                <EntradaSuave>
                  <View style={styles.tarjetaPista}>
                    <View style={styles.tarjetaPistaCabecera}>
                      <Ionicons name="bulb" size={18} color="#fbbf24" />
                      <Text style={styles.tarjetaPistaTitulo}>Cómo pensarlo</Text>
                      {verMetodo && (
                        <Pressable onPress={() => setVerMetodo(false)} hitSlop={10} accessibilityLabel="Cerrar pista">
                          <Ionicons name="close" size={20} color={colors.textMuted} />
                        </Pressable>
                      )}
                    </View>
                    <Text style={styles.avisoTexto}>{paso.metodo}</Text>
                  </View>
                </EntradaSuave>
              )}

              {acertado && (
                <EntradaSuave>
                  <View style={styles.burbujaMascotaFila}>
                    <Image source={MASCOTA} style={styles.mascotaMini} resizeMode="contain" />
                    <View style={[styles.aviso, styles.avisoOk, { flex: 1 }]}>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={styles.avisoTitulo}>¡Muy bien!</Text>
                        <Text style={styles.avisoTexto}>{paso.explicacion}</Text>
                      </View>
                    </View>
                  </View>
                </EntradaSuave>
              )}
            </>
          )}
          {errorEnvio ? <Text accessibilityLiveRegion="polite" style={styles.avisoTexto}>{errorEnvio}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.barra, styles.barraFila, { paddingBottom: insets.bottom + 10 }]}>
        {puedeRetroceder && (
          <Pressable
            onPress={retroceder}
            accessibilityLabel="Volver al paso anterior"
            style={({ pressed }) => [styles.atras, { opacity: pressed ? 0.7 : 1 }]}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          {enIntro ? (
            <Boton
              etiqueta="Ahora tú"
              onPress={() => {
                setEnIntro(false);
                scroll.current?.scrollTo({ y: 0, animated: false });
              }}
              deshabilitado={!introCompletada}
            />
          ) : terminada ? (
            <Boton etiqueta={etiquetaFinal} onPress={onTerminar} />
          ) : acertado ? (
            <Boton
              etiqueta={indice === total - 1 ? (repaso ? etiquetaFinal : 'Ver resultado') : 'Siguiente paso'}
              onPress={continuar}
            />
          ) : (
            <Boton etiqueta={guardandoPaso ? 'Guardando…' : 'Comprobar'} onPress={comprobar} deshabilitado={!puedeComprobar} />
          )}
        </View>
      </View>
    </View>
  );
}

function Boton({
  etiqueta,
  onPress,
  deshabilitado = false,
}: {
  etiqueta: string;
  onPress: () => void;
  deshabilitado?: boolean;
}) {
  return (
    <Pressable
      disabled={deshabilitado}
      onPress={onPress}
      style={({ pressed }) => [styles.boton, { opacity: pressed ? 0.9 : deshabilitado ? 0.4 : 1 }]}>
      <LinearGradient
        colors={['#7c3aed', '#4f46e5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.botonFondo}>
        <Text style={styles.botonTexto}>{etiqueta}</Text>
        <Ionicons name="arrow-forward" size={18} color="#ffffff" />
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: Spacing.three, paddingTop: Spacing.three, gap: Spacing.three },
  etiqueta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(124,58,237,0.20)',
  },
  etiquetaTexto: { color: '#c4b5fd', fontSize: 12, fontWeight: '800' },
  faseCabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pildoraFase: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#7c3aed',
  },
  pildoraDesafio: { backgroundColor: '#d97706' },
  pildoraFaseTexto: { color: '#ffffff', fontSize: 12.5, fontWeight: '800', letterSpacing: 0.3 },
  pasoContador: { color: colors.textMuted, fontSize: 12.5, fontWeight: '700' },
  displayNumero: {
    height: 58,
    borderRadius: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: '#6366f1',
  },
  displayTexto: { color: colors.text, fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  burbujaMascotaFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mascotaMini: { width: 48, height: 48 },
  tarjetaPista: {
    padding: 15,
    borderRadius: 16,
    gap: 8,
    backgroundColor: 'rgba(49,46,129,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.45)',
  },
  tarjetaPistaCabecera: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tarjetaPistaTitulo: { flex: 1, color: '#ffffff', fontSize: 14.5, fontWeight: '800' },
  insignia: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(251,191,36,0.14)',
  },
  insigniaTexto: { color: '#fbbf24', fontSize: 12, fontWeight: '800' },
  noSe: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  noSeTexto: { color: colors.textSecondary, fontSize: 15, fontWeight: '700' },
  contexto: { color: colors.textSecondary, fontSize: 15, lineHeight: 22 },
  pizarraEscena: {
    padding: 12,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pizarra: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pizarraTexto: { color: colors.text, fontSize: 17, fontWeight: '800', textAlign: 'center' },
  hecho: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  hechoTexto: { flex: 1, color: colors.textMuted, fontSize: 14 },
  pregunta: { color: colors.text, fontSize: 19, fontWeight: '700', lineHeight: 27 },
  panelSendero: { padding: 16, borderRadius: 16, backgroundColor: '#171e32', gap: 8 },
  lecturaSendero: { color: '#f1efff', fontSize: 15, fontWeight: '700' },
  separacionGrupo: { marginLeft: 5 },
  sendero: { flexDirection: 'row', gap: 2, marginTop: 8 },
  tramo: { flex: 1, height: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#37435e', borderRadius: 4 },
  tramoMarcado: { backgroundColor: '#7563c4' },
  extremosSendero: { flexDirection: 'row', justifyContent: 'space-between' },
  extremo: { color: '#c4cee1', fontSize: 13 },
  controlesSendero: { flexDirection: 'row', gap: 8, marginTop: 8 },
  atrasSendero: { width: 46, minHeight: 46, justifyContent: 'center', alignItems: 'center', backgroundColor: '#303952', borderRadius: 12 },
  avanceSendero: { flex: 1, minHeight: 46, padding: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#51438c', borderRadius: 12 },
  inactivoSendero: { opacity: 0.4 },
  ayuda: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(99,102,241,0.14)',
  },
  ayudaTexto: { color: '#c7d2fe', fontSize: 14, fontWeight: '600' },
  input: {
    height: 58,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  inputOk: { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.12)' },
  inputError: { borderColor: '#f59e0b' },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  opcionElegida: { borderColor: '#818cf8', backgroundColor: 'rgba(99,102,241,0.16)' },
  opcionCorrecta: { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.14)' },
  letra: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  letraTexto: { color: '#ffffff', fontSize: 13, fontWeight: '800' },
  opcionTexto: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '700' },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, borderWidth: 1 },
  avisoOk: { backgroundColor: 'rgba(34,197,94,0.12)', borderColor: 'rgba(34,197,94,0.45)' },
  avisoError: { backgroundColor: 'rgba(245,158,11,0.12)', borderColor: 'rgba(245,158,11,0.45)' },
  avisoMetodo: { backgroundColor: 'rgba(124,58,237,0.12)', borderColor: 'rgba(167,139,250,0.45)' },
  avisoTitulo: { color: colors.text, fontSize: 16, fontWeight: '800' },
  avisoTexto: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 20 },
  hero: { alignItems: 'center', gap: 8, marginTop: Spacing.two },
  heroTitulo: { color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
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
});
