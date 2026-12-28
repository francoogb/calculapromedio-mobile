import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MedidorMeta } from '@/components/onboarding-medidor';
import {
  BarraAvance,
  BotonDegradado,
  EASE_OUT,
  Flotante,
  Halo,
  Insignia,
  entradaImagen,
  vibrarLogro,
  vibrarSeleccion,
} from '@/components/onboarding-motion';
import { OpcionEncuesta } from '@/components/onboarding-opcion';
import { HojaDeRuta } from '@/components/onboarding-plan';
import type { Tono } from '@/components/tarjeta-lista';
import { Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import {
  marcarOnboardingVisto,
  setModoHome,
  setNivelRuta,
  setPlanEstudio,
  type ObjetivoApp,
  type PlanEstudio,
} from '@/lib/storage';

/** Alto común de la ilustración de la presentación. */
const ALTO_IMAGEN = 290;

/** Meta con la que parte el medidor. */
const META_INICIAL = 600;

type Paso = 'intro' | 'objetivo' | 'nivel' | 'meta' | 'minutos' | 'plan';

type Opcion<T> = {
  valor: T;
  titulo: string;
  desc: string;
  icono: keyof typeof Ionicons.glyphMap;
  tono: Tono;
};

const OPCIONES_OBJETIVO: Opcion<ObjetivoApp>[] = [
  {
    valor: 'paes',
    titulo: 'Preparar la PAES',
    desc: 'Ruta de lecciones, banco de preguntas y Tutor IA.',
    icono: 'school',
    tono: { claro: '#c4b5fd', base: '#7c3aed' },
  },
  {
    valor: 'calculadoras',
    titulo: 'Calcular notas y promedios',
    desc: 'Promedio, nota mínima, NEM, ponderados y más.',
    icono: 'calculator',
    tono: { claro: '#a5f3fc', base: '#0891b2' },
  },
  {
    valor: 'ambas',
    titulo: 'Las dos cosas',
    desc: 'Empiezas en la PAES y las calculadoras quedan a un toque.',
    icono: 'apps',
    tono: { claro: '#a5b4fc', base: '#4f46e5' },
  },
];

const OPCIONES_NIVEL: Opcion<'M1' | 'M2'>[] = [
  {
    valor: 'M1',
    titulo: 'Solo M1',
    desc: 'Competencia Matemática 1, obligatoria para todas las carreras.',
    icono: 'book',
    tono: { claro: '#93c5fd', base: '#2563eb' },
  },
  {
    valor: 'M2',
    titulo: 'M1 y M2',
    desc: 'También M2, la que piden carreras científicas y de ingeniería.',
    icono: 'library',
    tono: { claro: '#c4b5fd', base: '#7c3aed' },
  },
];

const OPCIONES_MINUTOS: Opcion<number>[] = [
  { valor: 10, titulo: '10 minutos', desc: 'El desafío diario: 5 preguntas.', icono: 'flash', tono: { claro: '#fdba74', base: '#ea580c' } },
  { valor: 20, titulo: '20 minutos', desc: 'Desafío diario y una actividad de la ruta.', icono: 'time', tono: { claro: '#7dd3fc', base: '#0369a1' } },
  { valor: 30, titulo: '30 minutos o más', desc: 'Desafío, ruta y práctica en el banco.', icono: 'barbell', tono: { claro: '#c4b5fd', base: '#7c3aed' } },
];

type DatosInsignia = {
  icono: keyof typeof Ionicons.glyphMap;
  colores: readonly [string, string];
  satelites: readonly [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap];
};

const PREGUNTAS: Record<
  'objetivo' | 'nivel' | 'meta' | 'minutos',
  { titulo: string; acento: string; sub: string; insignia?: DatosInsignia }
> = {
  objetivo: {
    titulo: '¿Para qué usarás',
    acento: 'la app?',
    sub: 'Puedes cambiarlo cuando quieras.',
    insignia: { icono: 'compass', colores: ['#22d3ee', '#6366f1'], satelites: ['school', 'calculator'] },
  },
  nivel: {
    titulo: '¿Qué prueba',
    acento: 'rindes?',
    sub: 'Así tu ruta muestra solo lo que te sirve.',
    insignia: { icono: 'school', colores: ['#6366f1', '#8b5cf6'], satelites: ['book', 'library'] },
  },
  // La meta no lleva insignia: el medidor ya es la ilustración
  meta: { titulo: '¿Qué puntaje', acento: 'buscas?', sub: 'Desliza o toca una meta.' },
  minutos: {
    titulo: '¿Cuánto tiempo',
    acento: 'al día?',
    sub: 'Mejor poco cada día que mucho una vez.',
    insignia: { icono: 'timer', colores: ['#f97316', '#8b5cf6'], satelites: ['flash', 'calendar'] },
  },
};

/** Pasos según el objetivo: quien solo usa calculadoras no ve las preguntas de la PAES. */
function pasosPara(objetivo: ObjetivoApp | null): Paso[] {
  if (objetivo === 'calculadoras') return ['intro', 'objetivo', 'plan'];
  return ['intro', 'objetivo', 'nivel', 'meta', 'minutos', 'plan'];
}

/** Guarda el plan y ajusta la portada (PAES o Calculadoras) y el nivel de la ruta. */
async function aplicarPlan(plan: PlanEstudio | null) {
  if (plan) {
    await setPlanEstudio(plan);
    await setModoHome(plan.objetivo === 'calculadoras' ? 'calculadoras' : 'paes');
    if (plan.nivel) await setNivelRuta(plan.nivel);
  }
  await marcarOnboardingVisto();
}

/**
 * Onboarding de primer uso: una presentación, una encuesta breve (objetivo, prueba, meta con un
 * medidor y tiempo al día) y la hoja de ruta del plan. Se muestra una vez y todo se guarda en el teléfono.
 */
export function Onboarding({ onListo }: { onListo: (plan: PlanEstudio | null) => void }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { usuario } = useSesion();
  // La ilustración se adapta al alto de la pantalla para que el texto de abajo siempre se vea
  const altoImagen = Math.min(ALTO_IMAGEN, Math.max(180, Math.round(height * 0.32)));
  // La insignia de cada pregunta también: más chica en pantallas bajas y sin adornos si no cabe
  const medida = { tamano: Math.min(84, Math.max(52, Math.round(height * 0.095))), satelites: height >= 700 };

  const [indice, setIndice] = useState(0);
  const [objetivo, setObjetivo] = useState<ObjetivoApp | null>(null);
  const [nivel, setNivel] = useState<'M1' | 'M2' | null>(null);
  const [metaMedidor, setMetaMedidor] = useState(META_INICIAL);
  const [meta, setMeta] = useState<number | null | undefined>(undefined);
  const [minutos, setMinutos] = useState<number | null>(null);
  const avance = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Hacia dónde se movió la última vez: la pantalla nueva entra desde ese lado
  const [haciaAtras, setHaciaAtras] = useState(false);
  const [arrastrandoMeta, setArrastrandoMeta] = useState(false);

  const pasos = pasosPara(objetivo);
  const paso = pasos[indice];
  const preguntas: Paso[] = pasos.filter((p) => p !== 'intro' && p !== 'plan');
  const numPregunta = preguntas.indexOf(paso);

  // Lo que no respondió queda con un valor razonable (M1, sin meta, 20 minutos)
  const plan: PlanEstudio | null = objetivo
    ? objetivo === 'calculadoras'
      ? { objetivo }
      : { objetivo, nivel: nivel ?? 'M1', meta: meta ?? null, minutos: minutos ?? 20 }
    : null;

  function ir(nuevo: number) {
    if (avance.current) clearTimeout(avance.current);
    setHaciaAtras(nuevo < indice);
    setIndice(Math.max(0, Math.min(nuevo, pasos.length - 1)));
  }

  /** Marca la opción y pasa a la siguiente pantalla tras un instante, para que se vea el check. */
  function elegir(aplicar: () => void, total: number) {
    aplicar();
    vibrarSeleccion();
    setHaciaAtras(false);
    if (avance.current) clearTimeout(avance.current);
    avance.current = setTimeout(() => setIndice((i) => Math.min(i + 1, total - 1)), 320);
  }

  function fijarMeta(valor: number | null) {
    setMeta(valor);
    ir(indice + 1);
  }

  async function terminar(destino?: '/registro' | '/login') {
    if (avance.current) clearTimeout(avance.current);
    await aplicarPlan(plan);
    onListo(plan);
    if (destino) router.push(destino);
  }

  const conPie = paso === 'intro' || paso === 'meta' || paso === 'plan';

  // Llegar al plan es el momento de logro de la encuesta
  useEffect(() => {
    if (paso === 'plan') vibrarLogro();
  }, [paso]);

  const entradaPaso = (haciaAtras ? FadeInLeft : FadeInRight).duration(280).easing(EASE_OUT);

  return (
    <View style={styles.overlay}>
      <LinearGradient colors={['#14123a', '#0a0e1a']} locations={[0, 0.55]} style={StyleSheet.absoluteFill} />

      {/* Decoraciones flotantes: solo en la presentación, en las preguntas asomaban tras los títulos */}
      {paso === 'intro' && (
        <>
          <Flotante style={styles.decorCap} giro={-12} retraso={100} duracion={2800}>
            <Ionicons name="school" size={72} color="#8b5cf6" style={styles.decor} />
          </Flotante>
          <Flotante style={styles.decorCalc} giro={10} retraso={250} duracion={2400} amplitud={10}>
            <Ionicons name="calculator" size={64} color="#8b5cf6" style={styles.decor} />
          </Flotante>
          <Flotante style={styles.decorStats} giro={-8} retraso={400} duracion={3100}>
            <Ionicons name="stats-chart" size={60} color="#8b5cf6" style={styles.decor} />
          </Flotante>
          <Flotante style={styles.decorNota1} giro={8} retraso={550} duracion={2600} amplitud={6}>
            <Text style={[styles.decor, styles.decorNota]}>6.5</Text>
          </Flotante>
          <Flotante style={styles.decorNota2} giro={-10} retraso={700} duracion={2900} amplitud={7}>
            <Text style={[styles.decor, styles.decorNota]}>5.5</Text>
          </Flotante>
        </>
      )}

      {/* Top: Volver · puntos de avance · Saltar */}
      <View style={[styles.topBar, { paddingTop: insets.top + Spacing.two }]}>
        {indice > 0 ? (
          <Pressable onPress={() => ir(indice - 1)} hitSlop={10} accessibilityLabel="Volver">
            <Ionicons name="arrow-back" size={24} color="#cbd5e1" />
          </Pressable>
        ) : (
          <View style={styles.topBarHueco} />
        )}
        {numPregunta >= 0 ? (
          <BarraAvance fraccion={(numPregunta + 1) / preguntas.length} />
        ) : (
          <View style={{ flex: 1 }} />
        )}
        {paso !== 'plan' ? (
          <Pressable onPress={() => terminar()} hitSlop={8}>
            <Text style={styles.saltar}>Saltar</Text>
          </Pressable>
        ) : (
          <View style={styles.topBarHueco} />
        )}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.pagina, height < 760 && { paddingTop: Spacing.three }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!arrastrandoMeta}
        bounces={false}>
        {/* Todo menos el plan se centra en el alto disponible: así no queda un hueco bajo las opciones */}
        <Animated.View
          key={paso}
          entering={paso === 'intro' ? undefined : entradaPaso}
          style={paso === 'plan' ? undefined : styles.centrado}>
          {paso === 'intro' && (
            <>
              <View style={[styles.sliderMarco, { height: altoImagen }]}>
                <Halo tamano={altoImagen * 1.05} />
                <Animated.Image
                  entering={entradaImagen}
                  source={require('../../assets/images/onboarding-1.webp')}
                  style={[styles.sliderImagen, { width: altoImagen, height: altoImagen }]}
                  resizeMode="cover"
                />
              </View>
              <Animated.Text entering={FadeInDown.delay(180).duration(420).easing(EASE_OUT)} style={styles.sliderTitulo}>
                Aprende y calcula
              </Animated.Text>
              <Animated.Text
                entering={FadeInDown.delay(260).duration(420).easing(EASE_OUT)}
                style={styles.sliderTituloAcento}>
                de forma más fácil
              </Animated.Text>
              <Animated.Text entering={FadeInDown.delay(360).duration(420).easing(EASE_OUT)} style={styles.sliderTexto}>
                Responde unas preguntas rápidas y armamos tu plan: calculadoras, ruta PAES y práctica a tu
                medida.
              </Animated.Text>
            </>
          )}

          {paso === 'objetivo' && (
            <Pregunta {...PREGUNTAS.objetivo} medida={medida}>
              {OPCIONES_OBJETIVO.map((o) => (
                <OpcionEncuesta
                  key={o.valor}
                  titulo={o.titulo}
                  desc={o.desc}
                  icono={o.icono}
                  tono={o.tono}
                  elegida={objetivo === o.valor}
                  onPress={() => elegir(() => setObjetivo(o.valor), pasosPara(o.valor).length)}
                />
              ))}
            </Pregunta>
          )}

          {paso === 'nivel' && (
            <Pregunta {...PREGUNTAS.nivel} medida={medida}>
              {OPCIONES_NIVEL.map((o) => (
                <OpcionEncuesta
                  key={o.valor}
                  titulo={o.titulo}
                  desc={o.desc}
                  icono={o.icono}
                  tono={o.tono}
                  elegida={nivel === o.valor}
                  onPress={() => elegir(() => setNivel(o.valor), pasos.length)}
                />
              ))}
            </Pregunta>
          )}

          {paso === 'meta' && (
            <Pregunta {...PREGUNTAS.meta}>
              <MedidorMeta valor={metaMedidor} onCambiar={setMetaMedidor} onArrastre={setArrastrandoMeta} compacto={height < 760} />
            </Pregunta>
          )}

          {paso === 'minutos' && (
            <Pregunta {...PREGUNTAS.minutos} medida={medida}>
              {OPCIONES_MINUTOS.map((o) => (
                <OpcionEncuesta
                  key={o.valor}
                  titulo={o.titulo}
                  desc={o.desc}
                  icono={o.icono}
                  tono={o.tono}
                  elegida={minutos === o.valor}
                  onPress={() => elegir(() => setMinutos(o.valor), pasos.length)}
                />
              ))}
            </Pregunta>
          )}

          {paso === 'plan' && plan && (
            <>
              {plan.objetivo === 'calculadoras' ? <PlanCalculadoras /> : <HojaDeRuta plan={plan} />}
              {!usuario && (
                <Animated.Text entering={FadeInDown.delay(1300).duration(400).easing(EASE_OUT)} style={styles.planNota}>
                  {plan.objetivo === 'calculadoras'
                    ? 'Con una cuenta gratis puedes resolver ejercicios con una foto y preguntarle al Tutor IA.'
                    : 'Con una cuenta gratis se guarda tu avance en la ruta, el banco y la racha del desafío.'}
                </Animated.Text>
              )}
            </>
          )}
        </Animated.View>
      </ScrollView>

      {/* Pie: presentación, meta y plan (las demás preguntas avanzan al tocar una opción) */}
      {conPie && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.four }]}>
          <BotonDegradado
            brillo={paso === 'intro' || paso === 'plan'}
            texto={
              paso === 'intro'
                ? 'Empezar'
                : paso === 'meta'
                  ? 'Esa es mi meta'
                  : usuario
                    ? 'Empezar mi plan'
                    : 'Crear cuenta y empezar'
            }
            onPress={() => {
              if (paso === 'intro') ir(1);
              else if (paso === 'meta') fijarMeta(metaMedidor);
              else terminar(usuario ? undefined : '/registro');
            }}
          />

          {paso === 'intro' && (
            <Pressable onPress={() => terminar('/login')} hitSlop={8} style={styles.enlace}>
              <Text style={styles.enlaceTexto}>
                ¿Ya tienes cuenta? <Text style={styles.enlaceFuerte}>Iniciar sesión</Text>
              </Text>
            </Pressable>
          )}
          {paso === 'meta' && (
            <Pressable onPress={() => fijarMeta(null)} hitSlop={8} style={styles.enlace}>
              <Text style={[styles.enlaceTexto, styles.enlaceFuerte]}>Aún no lo sé</Text>
            </Pressable>
          )}
          {paso === 'plan' && !usuario && (
            <Pressable onPress={() => terminar()} hitSlop={8} style={styles.enlace}>
              <Text style={styles.enlaceTexto}>Seguir sin cuenta</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

/** Título de la pregunta y sus opciones, que entran una tras otra. */
function Pregunta({
  titulo,
  acento,
  sub,
  insignia,
  medida,
  children,
}: {
  titulo: string;
  acento: string;
  sub: string;
  insignia?: DatosInsignia;
  /** Tamaño de la insignia según el alto de la pantalla. */
  medida?: { tamano: number; satelites: boolean };
  children: ReactNode;
}) {
  return (
    <View>
      {insignia && medida && (
        <Insignia
          icono={insignia.icono}
          colores={insignia.colores}
          tamano={medida.tamano}
          satelites={medida.satelites ? insignia.satelites : undefined}
        />
      )}
      <Animated.Text entering={FadeInDown.delay(60).duration(380).easing(EASE_OUT)} style={styles.preguntaTitulo}>
        {titulo} <Text style={styles.preguntaAcento}>{acento}</Text>
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(120).duration(380).easing(EASE_OUT)} style={styles.preguntaSub}>
        {sub}
      </Animated.Text>
      <View style={styles.opciones}>
        {Children.map(children, (hijo, i) => (
          <Animated.View entering={FadeInDown.delay(200 + i * 70).duration(380).easing(EASE_OUT)}>{hijo}</Animated.View>
        ))}
      </View>
    </View>
  );
}

/** Plan de quien solo usa calculadoras: dónde queda cada cosa. */
function PlanCalculadoras() {
  const filas: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; valor: string }[] = [
    { icono: 'calculator', etiqueta: 'Tu inicio', valor: 'Las calculadoras de notas y promedios' },
    { icono: 'star', etiqueta: 'Consejo', valor: 'Marca tus favoritas para tenerlas a mano' },
    { icono: 'school', etiqueta: 'Cuando quieras', valor: 'La PAES está en «PAES Matemática»' },
  ];
  return (
    <View>
      <Text style={styles.planEtiquetaSup}>TU INICIO</Text>
      <Text style={styles.planTitulo}>
        Todo listo <Text style={styles.preguntaAcento}>para calcular</Text>
      </Text>
      <View style={styles.planCaja}>
        {filas.map((f, i) => (
          <Animated.View
            key={f.etiqueta}
            entering={FadeInLeft.delay(300 + i * 120).duration(360).easing(EASE_OUT)}
            style={styles.planFila}>
            <View style={styles.planIcono}>
              <Ionicons name={f.icono} size={18} color="#c4b5fd" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.planEtiqueta}>{f.etiqueta}</Text>
              <Text style={styles.planValor}>{f.valor}</Text>
            </View>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    backgroundColor: '#0a0e1a',
  },
  decor: {
    opacity: 0.22,
  },
  decorCap: {
    top: 70,
    left: 24,
    transform: [{ rotate: '-12deg' }],
  },
  decorCalc: {
    top: 100,
    right: 32,
    transform: [{ rotate: '10deg' }],
  },
  decorStats: {
    top: 190,
    left: 70,
    transform: [{ rotate: '-8deg' }],
  },
  decorNota: {
    fontSize: 34,
    fontWeight: '800',
    color: '#a78bfa',
  },
  decorNota1: {
    top: 260,
    left: 36,
    transform: [{ rotate: '8deg' }],
  },
  decorNota2: {
    top: 280,
    right: 44,
    transform: [{ rotate: '-10deg' }],
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  topBarHueco: {
    width: 24,
  },
  saltar: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
    paddingVertical: 4,
  },
  pagina: {
    flexGrow: 1,
    alignItems: 'stretch',
    paddingHorizontal: 20,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
  },
  centrado: {
    // flexGrow y no flex: si no cabe, crece y hace scroll en vez de encogerse
    flexGrow: 1,
    justifyContent: 'center',
  },
  preguntaTitulo: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
    marginTop: Spacing.two,
  },
  preguntaAcento: {
    color: '#38bdf8',
  },
  preguntaSub: {
    color: '#94a3b8',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 10,
  },
  opciones: {
    gap: Spacing.two + 2,
    marginTop: Spacing.four - 4,
  },
  planEtiquetaSup: {
    color: '#a78bfa',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  planTitulo: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 8,
  },
  planCaja: {
    marginTop: Spacing.four,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.3)',
    backgroundColor: 'rgba(124,58,237,0.1)',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  planFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  planIcono: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124,58,237,0.28)',
  },
  planEtiqueta: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  planValor: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  planNota: {
    color: '#cbd5e1',
    fontSize: 14,
    lineHeight: 20,
    marginTop: Spacing.four,
  },
  sliderMarco: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderImagen: {
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
  },
  sliderTitulo: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: Spacing.six,
  },
  sliderTituloAcento: {
    color: '#38bdf8',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  sliderTexto: {
    color: '#cbd5e1',
    fontSize: 16,
    lineHeight: 24,
    marginTop: Spacing.three,
    maxWidth: 340,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  enlace: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  enlaceTexto: {
    color: '#94a3b8',
    fontSize: 14,
  },
  enlaceFuerte: {
    color: '#a78bfa',
    fontWeight: '700',
  },
});
