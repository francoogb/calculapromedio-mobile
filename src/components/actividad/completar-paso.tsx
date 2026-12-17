import Ionicons from '@expo/vector-icons/Ionicons';
import { EscenaEncuestaIntro, GraficoProbabilidadCondicional } from '@/components/actividad/escena-probabilidad-condicional';
import { EscenaCargosIntro, GraficoPermutacionCombinatoria } from '@/components/actividad/escena-permutacion-combinatoria';
import { EscenaLanzamientoIntro, GraficoMedidasDispersion } from '@/components/actividad/escena-medidas-dispersion';
import { EscenaPenalesIntro, GraficoDistribucionBinomial } from '@/components/actividad/escena-distribucion-binomial';
import { EscenaGaltonIntro, GraficoDistribucionNormal } from '@/components/actividad/escena-distribucion-normal';
import { EscenaCarteleraIntro, GraficoMapaProbabilidad } from '@/components/actividad/escena-conclusion-probabilidad';
import { EscenaNotasIntro, GraficoEstadisticaDescriptiva } from '@/components/actividad/escena-estadistica-descriptiva';
import { EscenaHorasIntro, GraficoTablasGraficos } from '@/components/actividad/escena-tablas-graficos';
import { EscenaViajeIntro, GraficoMedidasPosicion } from '@/components/actividad/escena-medidas-posicion';
import { EscenaBolsasIntro, GraficoProbabilidadSimple } from '@/components/actividad/escena-probabilidad-simple';
import { EscenaDadoIntro, GraficoReglasProbabilidad } from '@/components/actividad/escena-reglas-probabilidad';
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
import { BloqueoScroll } from '@/components/actividad/bloqueo-scroll';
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
import {
  EscenaIrracionalesIntro,
  GraficoIrracionalesAnimado,
  VisualCuadradoDiagonal,
  VisualProductoIrracional,
} from '@/components/actividad/escena-irracionales';
import { EscenaOperatoriaIntro, GraficoOperatoriaAnimado } from '@/components/actividad/escena-operatoria';
import {
  EscenaRaicesIntro,
  GraficoRaicesAnimado,
  RectaIntervalos,
  VisualArbolFactores,
  VisualCuboCapa,
  VisualRaizSuma,
} from '@/components/actividad/escena-raices-enesimas';
import { EscenaParabolaIntro, GraficoParabolaAnimado } from '@/components/actividad/escena-parabola';
import {
  EscenaCuadriculaPorcentajeIntro,
  GraficoPorcentajesAnimado,
  VisualBoletaDescuento,
  VisualCazaErrorPorcentaje,
  VisualDescuentoPolera,
  VisualDiezPorCiento,
  VisualParteTotalPorcentaje,
} from '@/components/actividad/escena-porcentajes';
import {
  EscenaPotenciasIntro,
  GraficoPotenciasAnimado,
  VisualCultivoBacterias,
  VisualExponenteNegativo,
  VisualTrampaPotencia,
} from '@/components/actividad/escena-potencias';
import {
  EscenaProbabilidadIntro,
  GraficoProbabilidadReglas,
} from '@/components/actividad/escena-probabilidad';
import {
  EscenaNotacionIntro,
  GraficoNotacionAnimado,
  PasoVisorComaVista,
} from '@/components/actividad/escena-notacion';
import {
  EscenaFinancieraIntro,
  GraficoFinancieraAnimado,
  VisualCreditoGastos,
} from '@/components/actividad/escena-financiera';
import {
  EscenaLogaritmosIntro,
  GraficoLogaritmosAnimado,
  VisualEscaleraBase3,
  VisualEscaleraUno,
  VisualMaquinaBase10,
  VisualMaquinaTiempo,
  VisualTrianguloOperaciones,
} from '@/components/actividad/escena-logaritmos';
import {
  EscenaAlgebraIntro,
  GraficoAlgebraAnimado,
  VisualAreaBinomio,
  VisualAreaDistributiva,
} from '@/components/actividad/escena-algebra';
import { EscenaPasoVista } from '@/components/actividad/escenas-paso';
import { EscenaEcuacionesIntro, GraficoEcuacionesAnimado } from '@/components/actividad/escena-ecuaciones';
import { EscenaSistemasIntro, GraficoSistemas } from '@/components/actividad/escena-sistemas';
import { EscenaInecuacionesIntro, GraficoInecuaciones } from '@/components/actividad/escena-inecuaciones';
import { EscenaFuncionLinealIntro, GraficoFuncionLineal } from '@/components/actividad/escena-funcion-lineal';
import { EscenaMaquinaCuadrado, GraficoRaicesCuadraticas } from '@/components/actividad/escena-ecuaciones-cuadraticas';
import { EscenaEsquinas, GraficoTriangulosReglas } from '@/components/actividad/escena-triangulos';
import { EscenaTransportador, GraficoAngulosReglas } from '@/components/actividad/escena-angulos';
import { EscenaVerterCuadrados, GraficoPitagorasReglas } from '@/components/actividad/escena-pitagoras';
import { EscenaPellizco, GraficoSemejanzaReglas } from '@/components/actividad/escena-semejanza';
import { EscenaCercaElastica, GraficoAreasReglas, VisualPatioPiscina } from '@/components/actividad/escena-areas';
import { EscenaCentroHomotecia, GraficoHomoteciaReglas } from '@/components/actividad/escena-homotecia';
import { EscenaCajasCubitos, GraficoVolumenReglas } from '@/components/actividad/escena-volumen';
import { EscenaRampaSeno, GraficoTrigonometriaReglas } from '@/components/actividad/escena-trigonometria';
import {
  EscenaCalco,
  GraficoIsometriasReglas,
  VisualGiroAntihorario,
  VisualReflejarTrasladar,
  VisualVectorDesdeA,
} from '@/components/actividad/escena-isometrias';
import {
  EscenaVerticeBorde,
  GraficoCircunferenciaReglas,
  VisualCuerdasAngulo,
  VisualDesafioArcos,
  VisualSecantesTramos,
} from '@/components/actividad/escena-circunferencia';
import {
  EscenaEscaleraRecta,
  GraficoRectasReglas,
  VisualDesafioPerpendicular,
  VisualInterseccionRectas,
  VisualRectaDosPuntos,
} from '@/components/actividad/escena-rectas';
import {
  EscenaTerrenoPlaza,
  GraficoPlazaViva,
  VisualJardinDiagonal,
  VisualMaquetaQuiosco,
} from '@/components/actividad/escena-conclusion-geometria';
import {
  EscenaFilaEquilibrio,
  GraficoCarroAbierto,
  VisualMetaGanancia,
  VisualSeguidoresMeses,
} from '@/components/actividad/escena-conclusion-algebra';
import { EscenaConstelacionNumeros, GraficoConstelacionNumeros } from '@/components/actividad/escena-conclusion-numeros';
import { EscenaCuadraticaPelota, GraficoCuadraticaPartes } from '@/components/actividad/escena-funcion-cuadratica';
import { EscenaExponencialFrascos, GraficoExponencial } from '@/components/actividad/escena-funcion-exponencial';
import { EscenaPotenciaJardin, GraficoPotencia } from '@/components/actividad/escena-funcion-potencia';
import { EscenaLogEspejo, GraficoLogaritmica } from '@/components/actividad/escena-funcion-logaritmica';
import { EscenaTrigRueda, GraficoTrigonometrica } from '@/components/actividad/escena-funcion-trigonometrica';
import { EscenaLogaritmosPrensa, GraficoLogaritmosRueda } from '@/components/actividad/escena-logaritmos-manipular';
import { EscenaRealesCrecer, GraficoRealesCapas } from '@/components/actividad/escena-reales-manipular';
import { EscenaNotacionZoom, GraficoNotacionReglas } from '@/components/actividad/escena-notacion-manipular';
import { EscenaRaicesCuboCuadrado, GraficoRaicesIndice } from '@/components/actividad/escena-raices-manipular';
import { EscenaPotenciasArbol, GraficoPotenciasPropiedades } from '@/components/actividad/escena-potencias-manipular';
import { EscenaFotocopiadora, GraficoSucesivosReglas } from '@/components/actividad/escena-sucesivos-manipular';
import { EscenaPorcentajesPintar, GraficoPorcentajesFactores } from '@/components/actividad/escena-porcentajes-manipular';
import { EscenaOperatoriaLapices, GraficoOperatoriaPiramide } from '@/components/actividad/escena-operatoria-manipular';
import { EscenaIrracionalesLupa, GraficoIrracionalesReglas } from '@/components/actividad/escena-irracionales-manipular';
import { EscenaRacionalesIntro, GraficoRacionalesReglas } from '@/components/actividad/escena-racionales-manipular';
import { EscenaEnterosIntro, GraficoEnterosReglas } from '@/components/actividad/escena-enteros-manipular';
import { EscenaNaturalesIntro, GraficoNaturalesAnimado } from '@/components/actividad/escena-naturales';
import {
  EscenaProporcionalidadIntro,
  GraficoProporcionalidadAnimado,
} from '@/components/actividad/escena-proporcionalidad';
import {
  EscenaRealesIntro,
  GraficoRealesAnimado,
  VisualDensidadRecta,
  VisualDivisionCero,
} from '@/components/actividad/escena-reales';
import {
  EscenaSucesivosIntro,
  GraficoSucesivosAnimado,
  VisualBoletaSucesiva,
  VisualDescuentoEquivalente,
  VisualDosDescuentos,
  VisualFactorSucesivo,
  VisualSubeBaja,
} from '@/components/actividad/escena-sucesivos';
import {
  PasoClasificarVista,
  PasoCompletarHuecoVista,
  PasoEmparejarVista,
  PasoGuiadoVista,
  PasoOrdenarVista,
  PasoVerdaderoFalsoVista,
} from '@/components/actividad/pasos-interactivos';
import { TecladoNumerico } from '@/components/actividad/teclado-numerico';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import type { ActividadCompletarPaso as ActividadCompletarPasoDatos, PasoActividad } from '@/lib/actividades';
import { AyudaTutorPaso } from '@/components/actividad/ayuda-tutor-paso';
import { consultaGuiar, consultaInicial, taparOpcion, taparResultado } from '@/lib/tutor-paso';
import {
  VisualAreaK,
  VisualCruceParalelas,
  VisualCubo64,
  VisualDiagonalRect,
  VisualEscalera60,
  VisualEstanque,
  VisualPecera,
  VisualPlanoEscala,
  VisualPosteCable,
  VisualRampa30,
  VisualRayoHomotecia,
  VisualSombras,
  VisualTanTriangulo,
  VisualTerreno,
} from '@/components/actividad/visuales-geometria';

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
function estadoResuelto(p: PasoActividad): { elegida: number | null; texto: string; orden: number[] } {
  if (p.tipo === 'alternativas' || p.tipo === 'completar-hueco') {
    const i = p.opciones.findIndex((o) => o.correcta);
    return { elegida: i >= 0 ? i : null, texto: '', orden: [] };
  }
  if (p.tipo === 'verdadero-falso') {
    return { elegida: p.esVerdadero ? 1 : 0, texto: '', orden: [] };
  }
  if (
    p.tipo === 'emparejar' ||
    p.tipo === 'clasificar' ||
    p.tipo === 'paso-a-paso' ||
    p.tipo === 'visor-coma' ||
    p.tipo === 'escena'
  ) {
    return { elegida: null, texto: '', orden: [] };
  }
  if (p.tipo === 'ordenar') {
    const indices = p.solucion.map((s) => p.banco.indexOf(s)).filter((i) => i >= 0);
    return { elegida: null, texto: '', orden: indices };
  }
  return { elegida: null, texto: String(p.respuesta), orden: [] };
}

export function ActividadCompletarPaso({
  actividad,
  onTerminar,
  onRetroceder,
  etiquetaFinal = 'Continuar',
  repaso = false,
  pasosGuardados = 0,
  alGuardarPaso,
  leccionId,
}: {
  actividad: ActividadCompletarPasoDatos;
  /** Lección de la ruta: habilita la ayuda del Tutor IA en los ejercicios escritos. */
  leccionId?: number;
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
  const [guardandoPaso, setGuardandoPaso] = useState(false);
  const [scrollBloqueado, setScrollBloqueado] = useState(false);
  const envio = useRef(false);
  const [errorEnvio, setErrorEnvio] = useState('');
  const [indice, setIndice] = useState(repaso ? totalPasos - 1 : Math.min(inicial, totalPasos - 1));
  // Paso más lejano alcanzado: los anteriores a este se pueden revisar como resueltos
  const [maximo, setMaximo] = useState(repaso ? totalPasos : inicial);
  const [texto, setTexto] = useState(() =>
    repaso ? estadoResuelto(actividad.pasos[totalPasos - 1]).texto : ''
  );
  // Para pasos con alternativas o verdadero-falso: índice elegido actualmente
  const [elegida, setElegida] = useState<number | null>(() =>
    repaso ? estadoResuelto(actividad.pasos[totalPasos - 1]).elegida : null
  );
  // Para pasos de ordenar/armar fórmula: índices de fichas del banco colocadas en la bandeja
  const [ordenElegido, setOrdenElegido] = useState<number[]>(() =>
    repaso ? estadoResuelto(actividad.pasos[totalPasos - 1]).orden : []
  );
  const [intentos, setIntentos] = useState(0);
  // Respuestas equivocadas del paso numérico actual (se le cuentan al Tutor IA si pide ayuda)
  const [fallidas, setFallidas] = useState<number[]>([]);
  const [pista, setPista] = useState<string | null>(null);
  // Última pista mostrada en el paso (se borra al volver a intentar, pero el Tutor la necesita)
  const [ultimaPista, setUltimaPista] = useState<string | null>(null);
  if (pista && pista !== ultimaPista) setUltimaPista(pista);
  const [acertado, setAcertado] = useState(repaso);
  const [terminada, setTerminada] = useState(!repaso && inicial === totalPasos);
  // «No sé»: muestra la guía del método sin dar la respuesta (y una segunda pista opcional)
  const [verMetodo, setVerMetodo] = useState(false);
  const [verMetodoExtra, setVerMetodoExtra] = useState(false);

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
    if (paso.tipo === 'alternativas' || paso.tipo === 'completar-hueco') {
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

    if (paso.tipo === 'verdadero-falso') {
      if (elegida === null) return;
      const eligioVerdadero = elegida === 1;
      if (eligioVerdadero === paso.esVerdadero) {
        void registrarAcierto(elegida);
        return;
      }
      setIntentos((e) => e + 1);
      setElegida(null);
      setPista(paso.pistaError);
      animarError();
      return;
    }

    if (paso.tipo === 'ordenar') {
      if (ordenElegido.length !== paso.solucion.length) return;
      const armado = ordenElegido.map((i) => paso.banco[i]);
      const ok = armado.every((v, idx) => v === paso.solucion[idx]);
      if (ok) {
        void registrarAcierto(0);
        return;
      }
      setIntentos((e) => e + 1);
      setPista(paso.pistaError);
      animarError();
      return;
    }

    if (
      paso.tipo === 'emparejar' ||
      paso.tipo === 'clasificar' ||
      paso.tipo === 'paso-a-paso' ||
      paso.tipo === 'visor-coma' ||
      paso.tipo === 'escena'
    ) {
      return;
    }

    const valor = leerNumero(texto);
    if (valor === null) return;
    if (Math.abs(valor - paso.respuesta) < 1e-9) {
      void registrarAcierto(valor);
      return;
    }
    setIntentos((e) => e + 1);
    setFallidas((f) => (f.includes(valor) ? f : [...f, valor].slice(-4)));
    const especifica = paso.pistas.find((p) => Math.abs(p.valor - valor) < 1e-9);
    setPista(especifica?.texto ?? 'Todavía no. Revisa la cuenta con calma e inténtalo de nuevo.');
    animarError();
  };

  /** Muestra el paso `i`: resuelto (revisable) si está antes del más lejano alcanzado, o limpio. */
  const cargarPaso = (i: number, max: number) => {
    const resuelto = i < max;
    const e = resuelto ? estadoResuelto(actividad.pasos[i]) : { elegida: null, texto: '', orden: [] };
    setErrorEnvio('');
    setIndice(i);
    setElegida(e.elegida);
    setTexto(e.texto);
    setOrdenElegido(e.orden);
    setIntentos(0);
    setFallidas([]);
    setPista(null);
    setUltimaPista(null);
    setAcertado(resuelto);
    setVerMetodo(false);
    setVerMetodoExtra(false);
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

  const esNumerico = !paso.tipo || paso.tipo === 'numero';
  const puedeComprobar =
    paso.tipo === 'alternativas' || paso.tipo === 'verdadero-falso' || paso.tipo === 'completar-hueco'
      ? elegida !== null
      : paso.tipo === 'ordenar'
        ? ordenElegido.length === paso.solucion.length
        : paso.tipo === 'emparejar' ||
            paso.tipo === 'clasificar' ||
            paso.tipo === 'paso-a-paso' ||
            paso.tipo === 'visor-coma' ||
            paso.tipo === 'escena'
          ? false
          : leerNumero(texto) !== null;

  // Qué múltiplos resaltar en la pizarra de fichas (incluye el paso recién acertado)
  const pasoResaltado = Math.min(
    (actividad.pizarraCiclos?.resaltarPorPaso.length ?? 1) - 1,
    indice + (acertado ? 1 : 0)
  );
  const resaltadosPizarra = actividad.pizarraCiclos?.resaltarPorPaso[pasoResaltado] ?? [];

  // Cada paso puede traer su propia pizarra visual (p. ej. divisores para el MCD) o ninguna
  const filasPizarra = paso.pizarraPaso ?? actividad.pizarraCiclos;
  const resaltadosPaso = paso.pizarraPaso ? (acertado ? (paso.resaltarAlAcertar ?? []) : []) : resaltadosPizarra;
  const sinPistas = esNumerico && paso.pistas.length === 0;

  return (
    <View style={{ flex: 1 }} pointerEvents={guardandoPaso ? 'none' : 'auto'}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <BloqueoScroll.Provider value={setScrollBloqueado}>
        <ScrollView
          ref={scroll}
          scrollEnabled={!scrollBloqueado}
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
                  <EscenaOperatoriaIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'ciclos' ? (
                  <EscenaBusesIntro intro={actividad.intro} onCoincidencia={completarIntro} />
                ) : actividad.intro.tipo === 'termometro' ? (
                  <EscenaTermometroIntro intro={actividad.intro} onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'fracciones' ? (
                  <EscenaBarrasFraccionesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'porcentaje' ? (
                  <EscenaCuadriculaPorcentajeIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'sucesivos' ? (
                  <EscenaSucesivosIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'raices-enesimas' ? (
                  <EscenaRaicesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'potencias' ? (
                  <EscenaPotenciasIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'irracionales' ? (
                  <EscenaIrracionalesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'reales' ? (
                  <EscenaRealesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'logaritmos' ? (
                  <EscenaLogaritmosIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'financiera' ? (
                  <EscenaFinancieraIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'algebra' ? (
                  <EscenaAlgebraIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'ecuaciones' ? (
                  <EscenaEcuacionesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'sistemas' ? (
                  <EscenaSistemasIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'inecuaciones-ascensor' ? (
                  <EscenaInecuacionesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'funcion-lineal-taximetro' ? (
                  <EscenaFuncionLinealIntro onMeta={completarIntro} />
                ) :actividad.intro.tipo === 'cuadratica-maquina' ? (
                  <EscenaMaquinaCuadrado onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'circunferencia-borde' ? (
                  <EscenaVerticeBorde onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'rectas-escalera' ? (
                  <EscenaEscaleraRecta onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'conclusion-geo-terreno' ? (
                  <EscenaTerrenoPlaza onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'conclusion-alg-fila' ? (
                  <EscenaFilaEquilibrio onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'isometrias-calco' ? (
                  <EscenaCalco onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'trigonometria-rampa' ? (
                  <EscenaRampaSeno onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'volumen-cajas' ? (
                  <EscenaCajasCubitos onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'homotecia-centro' ? (
                  <EscenaCentroHomotecia onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'areas-cerca' ? (
                  <EscenaCercaElastica onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'semejanza-pellizco' ? (
                  <EscenaPellizco onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'pitagoras-verter' ? (
                  <EscenaVerterCuadrados onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'triangulos-esquinas' ? (
                  <EscenaEsquinas onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'angulos-transportador' ? (
                  <EscenaTransportador onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'conclusion-numeros' ? (
                  <EscenaConstelacionNumeros onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'log-espejo' ? (
                  <EscenaLogEspejo onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'trig-rueda' ? (
                  <EscenaTrigRueda onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'potencia-jardin' ? (
                  <EscenaPotenciaJardin onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'exponencial-frascos' ? (
                  <EscenaExponencialFrascos onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'cuadratica-pelota' ? (
                  <EscenaCuadraticaPelota onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'logaritmos-prensa' ? (
                  <EscenaLogaritmosPrensa onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'reales-crecer' ? (
                  <EscenaRealesCrecer onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'notacion-zoom' ? (
                  <EscenaNotacionZoom onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'raices-cubo' ? (
                  <EscenaRaicesCuboCuadrado onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'potencias-arbol' ? (
                  <EscenaPotenciasArbol onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'sucesivos-fotocopia' ? (
                  <EscenaFotocopiadora onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'porcentaje-pintar' ? (
                  <EscenaPorcentajesPintar onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'operatoria-lapices' ? (
                  <EscenaOperatoriaLapices onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'irracionales-lupa' ? (
                  <EscenaIrracionalesLupa onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'racionales' ? (
                  <EscenaRacionalesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'enteros' ? (
                  <EscenaEnterosIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'naturales' ? (
                  <EscenaNaturalesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'proporcionalidad' ? (
                  <EscenaProporcionalidadIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'notacion' ? (
                  <EscenaNotacionIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'simple-bolsas' ? (
                  <EscenaBolsasIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'reglas-dado' ? (
                  <EscenaDadoIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'condicional-encuesta' ? (
                  <EscenaEncuestaIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'binomial-penales' ? (
                  <EscenaPenalesIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'normal-galton' ? (
                  <EscenaGaltonIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'conclusion-prob-cartelera' ? (
                  <EscenaCarteleraIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'dispersion-lanzamiento' ? (
                  <EscenaLanzamientoIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'combinatoria-cargos' ? (
                  <EscenaCargosIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'estadistica-notas' ? (
                  <EscenaNotasIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'tablas-horas' ? (
                  <EscenaHorasIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'posicion-viaje' ? (
                  <EscenaViajeIntro onMeta={completarIntro} />
                ) : actividad.intro.tipo === 'probabilidad' ? (
                  <EscenaProbabilidadIntro onMeta={completarIntro} />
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
                    <GraficoOperatoriaAnimado />
                  ) : actividad.grafico === 'buses-mcm' ? (
                    <GraficoBusesAnimado />
                  ) : actividad.grafico === 'enteros-recta' ? (
                    <GraficoEnterosAnimado />
                  ) : actividad.grafico === 'racionales-barras' ? (
                    <GraficoRacionalesAnimado />
                  ) : actividad.grafico === 'porcentajes-barra' ? (
                    <GraficoPorcentajesAnimado />
                  ) : actividad.grafico === 'sucesivos-cadena' ? (
                    <GraficoSucesivosAnimado />
                  ) : actividad.grafico === 'raices-enesimas' ? (
                    <GraficoRaicesAnimado />
                  ) : actividad.grafico === 'potencias-reglas' ? (
                    <GraficoPotenciasAnimado />
                  ) : actividad.grafico === 'irracionales-reales' ? (
                    <GraficoIrracionalesAnimado />
                  ) : actividad.grafico === 'reales-conjuntos' ? (
                    <GraficoRealesAnimado />
                  ) : actividad.grafico === 'logaritmos-propiedades' ? (
                    <GraficoLogaritmosAnimado />
                  ) : actividad.grafico === 'financiera-resumen' ? (
                    <GraficoFinancieraAnimado />
                  ) : actividad.grafico === 'probabilidad-reglas' ? (
                    <GraficoProbabilidadReglas />
                  ) : actividad.grafico === 'probabilidad-simple-reglas' ? (
                    <GraficoProbabilidadSimple />
                  ) : actividad.grafico === 'reglas-probabilidad' ? (
                    <GraficoReglasProbabilidad />
                  ) : actividad.grafico === 'probabilidad-condicional' ? (
                    <GraficoProbabilidadCondicional />
                  ) : actividad.grafico === 'distribucion-binomial' ? (
                    <GraficoDistribucionBinomial />
                  ) : actividad.grafico === 'distribucion-normal' ? (
                    <GraficoDistribucionNormal />
                  ) : actividad.grafico === 'conclusion-prob-mapa' ? (
                    <GraficoMapaProbabilidad />
                  ) : actividad.grafico === 'medidas-dispersion' ? (
                    <GraficoMedidasDispersion />
                  ) : actividad.grafico === 'permutacion-combinatoria' ? (
                    <GraficoPermutacionCombinatoria />
                  ) : actividad.grafico === 'estadistica-descriptiva' ? (
                    <GraficoEstadisticaDescriptiva />
                  ) : actividad.grafico === 'tablas-graficos' ? (
                    <GraficoTablasGraficos />
                  ) : actividad.grafico === 'medidas-posicion' ? (
                    <GraficoMedidasPosicion />
                  ) : actividad.grafico === 'algebra-reglas' ? (
                    <GraficoAlgebraAnimado />
                  ) : actividad.grafico === 'ecuaciones-reglas' ? (
                    <GraficoEcuacionesAnimado />
                  ) : actividad.grafico === 'sistemas-rectas' ? (
                    <GraficoSistemas />
                  ) : actividad.grafico === 'inecuaciones-recta' ? (
                    <GraficoInecuaciones />
                  ) : actividad.grafico === 'funcion-lineal-reglas' ? (
                    <GraficoFuncionLineal />
                  ) :actividad.grafico === 'ecuaciones-cuadraticas-raices' ? (
                    <GraficoRaicesCuadraticas />
                  ) : actividad.grafico === 'circunferencia-reglas' ? (
                    <GraficoCircunferenciaReglas />
                  ) : actividad.grafico === 'rectas-reglas' ? (
                    <GraficoRectasReglas />
                  ) : actividad.grafico === 'conclusion-geo-plaza' ? (
                    <GraficoPlazaViva />
                  ) : actividad.grafico === 'conclusion-alg-carro' ? (
                    <GraficoCarroAbierto />
                  ) : actividad.grafico === 'isometrias-reglas' ? (
                    <GraficoIsometriasReglas />
                  ) : actividad.grafico === 'trigonometria-reglas' ? (
                    <GraficoTrigonometriaReglas />
                  ) : actividad.grafico === 'volumen-reglas' ? (
                    <GraficoVolumenReglas />
                  ) : actividad.grafico === 'homotecia-reglas' ? (
                    <GraficoHomoteciaReglas />
                  ) : actividad.grafico === 'areas-reglas' ? (
                    <GraficoAreasReglas />
                  ) : actividad.grafico === 'semejanza-reglas' ? (
                    <GraficoSemejanzaReglas />
                  ) : actividad.grafico === 'pitagoras-reglas' ? (
                    <GraficoPitagorasReglas />
                  ) : actividad.grafico === 'triangulos-reglas' ? (
                    <GraficoTriangulosReglas />
                  ) : actividad.grafico === 'angulos-reglas' ? (
                    <GraficoAngulosReglas />
                  ) : actividad.grafico === 'conclusion-numeros-constelacion' ? (
                    <GraficoConstelacionNumeros />
                  ) : actividad.grafico === 'log-reflejo' ? (
                    <GraficoLogaritmica />
                  ) : actividad.grafico === 'trig-ola' ? (
                    <GraficoTrigonometrica />
                  ) : actividad.grafico === 'potencia-formas' ? (
                    <GraficoPotencia />
                  ) : actividad.grafico === 'exponencial-reglas' ? (
                    <GraficoExponencial />
                  ) : actividad.grafico === 'cuadratica-partes' ? (
                    <GraficoCuadraticaPartes />
                  ) : actividad.grafico === 'logaritmos-rueda' ? (
                    <GraficoLogaritmosRueda />
                  ) : actividad.grafico === 'reales-capas' ? (
                    <GraficoRealesCapas />
                  ) : actividad.grafico === 'notacion-reglas' ? (
                    <GraficoNotacionReglas />
                  ) : actividad.grafico === 'raices-indice' ? (
                    <GraficoRaicesIndice />
                  ) : actividad.grafico === 'potencias-propiedades' ? (
                    <GraficoPotenciasPropiedades />
                  ) : actividad.grafico === 'sucesivos-reglas' ? (
                    <GraficoSucesivosReglas />
                  ) : actividad.grafico === 'porcentajes-factores' ? (
                    <GraficoPorcentajesFactores />
                  ) : actividad.grafico === 'operatoria-piramide' ? (
                    <GraficoOperatoriaPiramide />
                  ) : actividad.grafico === 'irracionales-reglas' ? (
                    <GraficoIrracionalesReglas />
                  ) : actividad.grafico === 'racionales-reglas' ? (
                    <GraficoRacionalesReglas />
                  ) : actividad.grafico === 'enteros-reglas' ? (
                    <GraficoEnterosReglas />
                  ) : actividad.grafico === 'naturales-resumen' ? (
                    <GraficoNaturalesAnimado />
                  ) : actividad.grafico === 'proporcionalidad-graficos' ? (
                    <GraficoProporcionalidadAnimado />
                  ) : actividad.grafico === 'notacion-resumen' ? (
                    <GraficoNotacionAnimado />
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
                  ) : paso.visual === 'porcentaje-diez' ? (
                    <VisualDiezPorCiento resuelto={acertado} />
                  ) : paso.visual === 'porcentaje-descuento' ? (
                    <VisualDescuentoPolera resuelto={acertado} />
                  ) : paso.visual === 'porcentaje-error' ? (
                    <VisualCazaErrorPorcentaje resuelto={acertado} />
                  ) : paso.visual === 'porcentaje-parte' ? (
                    <VisualParteTotalPorcentaje resuelto={acertado} />
                  ) : paso.visual === 'porcentaje-boleta' ? (
                    <VisualBoletaDescuento resuelto={acertado} />
                  ) : paso.visual === 'sucesivos-dos-desc' ? (
                    <VisualDosDescuentos resuelto={acertado} />
                  ) : paso.visual === 'sucesivos-sube-baja' ? (
                    <VisualSubeBaja resuelto={acertado} />
                  ) : paso.visual === 'sucesivos-equivalente' ? (
                    <VisualDescuentoEquivalente resuelto={acertado} />
                  ) : paso.visual === 'sucesivos-factor' ? (
                    <VisualFactorSucesivo resuelto={acertado} />
                  ) : paso.visual === 'sucesivos-boleta' ? (
                    <VisualBoletaSucesiva resuelto={acertado} />
                  ) : paso.visual === 'potencias-trampa' ? (
                    <VisualTrampaPotencia resuelto={acertado} />
                  ) : paso.visual === 'potencias-negativo' ? (
                    <VisualExponenteNegativo resuelto={acertado} />
                  ) : paso.visual === 'potencias-bacterias' ? (
                    <VisualCultivoBacterias resuelto={acertado} />
                  ) : paso.visual === 'raices-suma' ? (
                    <VisualRaizSuma resuelto={acertado} />
                  ) : paso.visual === 'raices-cubo' ? (
                    <VisualCuboCapa resuelto={acertado} />
                  ) : paso.visual === 'raices-arbol' ? (
                    <VisualArbolFactores resuelto={acertado} />
                  ) : paso.visual === 'irracionales-producto' ? (
                    <VisualProductoIrracional resuelto={acertado} />
                  ) : paso.visual === 'irracionales-diagonal' ? (
                    <VisualCuadradoDiagonal resuelto={acertado} />
                  ) : paso.visual === 'reales-cero' ? (
                    <VisualDivisionCero resuelto={acertado} />
                  ) : paso.visual === 'reales-terreno' ? (
                    <VisualDensidadRecta resuelto={acertado} />
                  ) : paso.visual === 'logaritmos-escalera-3' ? (
                    <VisualEscaleraBase3 resuelto={acertado} />
                  ) : paso.visual === 'logaritmos-escalera-uno' ? (
                    <VisualEscaleraUno resuelto={acertado} />
                  ) : paso.visual === 'logaritmos-maquina' ? (
                    <VisualMaquinaTiempo resuelto={acertado} />
                  ) : paso.visual === 'logaritmos-base10' ? (
                    <VisualMaquinaBase10 resuelto={acertado} />
                  ) : paso.visual === 'logaritmos-triangulo-log' ? (
                    <VisualTrianguloOperaciones variante="log" resuelto={acertado} />
                  ) : paso.visual === 'logaritmos-triangulo-arg' ? (
                    <VisualTrianguloOperaciones variante="arg" resuelto={acertado} />
                  ) : paso.visual === 'logaritmos-triangulo-base' ? (
                    <VisualTrianguloOperaciones variante="base" resuelto={acertado} />
                  ) : paso.visual === 'financiera-gastos' ? (
                    <VisualCreditoGastos resuelto={acertado} />
                  ) : paso.visual === 'algebra-area-binomio' ? (
                    <VisualAreaBinomio resuelto={acertado} />
                  ) : paso.visual === 'algebra-area-distributiva' ? (
                    <VisualAreaDistributiva resuelto={acertado} />
                  ) : paso.visual === 'areas-patio-piscina' ? (
                    <VisualPatioPiscina resuelto={acertado} />
                  ) : paso.visual === 'pitagoras-poste' ? (
                    <VisualPosteCable resuelto={acertado} />
                  ) : paso.visual === 'semejanza-sombras' ? (
                    <VisualSombras resuelto={acertado} />
                  ) : paso.visual === 'homotecia-area' ? (
                    <VisualAreaK resuelto={acertado} />
                  ) : paso.visual === 'homotecia-escala' ? (
                    <VisualPlanoEscala resuelto={acertado} />
                  ) : paso.visual === 'volumen-pecera' ? (
                    <VisualPecera resuelto={acertado} />
                  ) : paso.visual === 'volumen-cubo' ? (
                    <VisualCubo64 resuelto={acertado} />
                  ) : paso.visual === 'trigonometria-rampa30' ? (
                    <VisualRampa30 resuelto={acertado} />
                  ) : paso.visual === 'trigonometria-escalera60' ? (
                    <VisualEscalera60 resuelto={acertado} />
                  ) : paso.visual === 'pitagoras-diagonal' ? (
                    <VisualDiagonalRect resuelto={acertado} />
                  ) : paso.visual === 'semejanza-cruce' ? (
                    <VisualCruceParalelas resuelto={acertado} />
                  ) : paso.visual === 'areas-terreno' ? (
                    <VisualTerreno resuelto={acertado} />
                  ) : paso.visual === 'homotecia-rayo' ? (
                    <VisualRayoHomotecia resuelto={acertado} />
                  ) : paso.visual === 'volumen-estanque' ? (
                    <VisualEstanque resuelto={acertado} />
                  ) : paso.visual === 'trigonometria-tan' ? (
                    <VisualTanTriangulo resuelto={acertado} />
                  ) : paso.visual === 'circunferencia-cuerdas' ? (
                    <VisualCuerdasAngulo resuelto={acertado} />
                  ) : paso.visual === 'circunferencia-secantes' ? (
                    <VisualSecantesTramos resuelto={acertado} />
                  ) : paso.visual === 'circunferencia-desafio' ? (
                    <VisualDesafioArcos resuelto={acertado} />
                  ) : paso.visual === 'rectas-dos-puntos' ? (
                    <VisualRectaDosPuntos resuelto={acertado} />
                  ) : paso.visual === 'rectas-interseccion' ? (
                    <VisualInterseccionRectas resuelto={acertado} />
                  ) : paso.visual === 'rectas-desafio' ? (
                    <VisualDesafioPerpendicular resuelto={acertado} />
                  ) : paso.visual === 'conclusion-geo-maqueta' ? (
                    <VisualMaquetaQuiosco resuelto={acertado} />
                  ) : paso.visual === 'conclusion-geo-jardin' ? (
                    <VisualJardinDiagonal resuelto={acertado} />
                  ) : paso.visual === 'conclusion-alg-seguidores' ? (
                    <VisualSeguidoresMeses resuelto={acertado} />
                  ) : paso.visual === 'conclusion-alg-meta' ? (
                    <VisualMetaGanancia resuelto={acertado} />
                  ) : paso.visual === 'isometrias-vector' ? (
                    <VisualVectorDesdeA resuelto={acertado} />
                  ) : paso.visual === 'isometrias-rotacion' ? (
                    <VisualGiroAntihorario resuelto={acertado} />
                  ) : paso.visual === 'isometrias-dos-pasos' ? (
                    <VisualReflejarTrasladar resuelto={acertado} />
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
                {paso.tipo === 'alternativas' && paso.inicioRecta !== undefined ? (
                  <RectaIntervalos inicio={paso.inicioRecta} etiquetas={paso.opciones.map(o => o.texto)}
                    elegida={elegida} acertado={acertado} onElegir={i => { setElegida(i); setPista(null); }} />
                ) : paso.tipo === 'alternativas' ? (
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
                ) : paso.tipo === 'verdadero-falso' ? (
                  <PasoVerdaderoFalsoVista
                    paso={paso}
                    elegida={elegida === null ? null : elegida === 1}
                    acertado={acertado}
                    onElegir={(v) => {
                      setElegida(v ? 1 : 0);
                      if (pista) setPista(null);
                    }}
                  />
                ) : paso.tipo === 'emparejar' ? (
                  <PasoEmparejarVista
                    key={`emp-${indice}`}
                    paso={paso}
                    acertado={acertado}
                    onError={(msg) => {
                      setIntentos((e) => e + 1);
                      setPista(msg);
                      animarError();
                    }}
                    onCompletado={() => {
                      void registrarAcierto(0);
                    }}
                  />
                ) : paso.tipo === 'ordenar' ? (
                  <PasoOrdenarVista
                    paso={paso}
                    elegidos={ordenElegido}
                    acertado={acertado}
                    onCambio={(nuevos) => {
                      setOrdenElegido(nuevos);
                      if (pista) setPista(null);
                    }}
                  />
                ) : paso.tipo === 'clasificar' ? (
                  <PasoClasificarVista
                    key={`cls-${indice}`}
                    paso={paso}
                    acertado={acertado}
                    onError={(msg) => {
                      setIntentos((e) => e + 1);
                      setPista(msg);
                      animarError();
                    }}
                    onCompletado={() => {
                      void registrarAcierto(0);
                    }}
                  />
                ) : paso.tipo === 'completar-hueco' ? (
                  <PasoCompletarHuecoVista
                    paso={paso}
                    elegida={elegida}
                    acertado={acertado}
                    onElegir={(i) => {
                      setElegida(i);
                      if (pista) setPista(null);
                    }}
                  />
                ) : paso.tipo === 'paso-a-paso' ? (
                  <PasoGuiadoVista
                    key={`gui-${indice}`}
                    paso={paso}
                    leccionId={leccionId}
                    acertado={acertado}
                    onError={(msg) => {
                      setIntentos((e) => e + 1);
                      setPista(msg);
                      animarError();
                    }}
                    onCompletado={() => {
                      void registrarAcierto(0);
                    }}
                  />
                ) : paso.tipo === 'visor-coma' ? (
                  <PasoVisorComaVista
                    key={`coma-${indice}`}
                    paso={paso}
                    acertado={acertado}
                    onError={(msg) => {
                      setIntentos((e) => e + 1);
                      setPista(msg);
                      animarError();
                    }}
                    onCompletado={() => {
                      void registrarAcierto(0);
                    }}
                  />
                ) : paso.tipo === 'escena' ? (
                  <EscenaPasoVista
                    key={`esc-${indice}`}
                    escena={paso.escena}
                    acertado={acertado}
                    onError={(msg) => {
                      setIntentos((e) => e + 1);
                      setPista(msg);
                      animarError();
                    }}
                    onCompletado={() => {
                      void registrarAcierto(0);
                    }}
                  />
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
                        permitirNegativo={paso.teclaMenos || paso.respuesta < 0}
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

              {leccionId !== undefined && paso.tipo !== 'paso-a-paso' && intentos >= 1 && !acertado && (
                <View style={styles.filaTutor}>
                  {!paso.tipo || paso.tipo === 'numero' ? (
                    <AyudaTutorPaso
                      key={`tutor-${indice}`}
                      leccionId={leccionId}
                      consulta={consultaInicial(paso.pregunta, paso.metodo, paso.respuesta, fallidas)}
                      tapar={(t) => taparResultado(t, paso.respuesta, paso.pregunta)}
                    />
                  ) : (
                    <AyudaTutorPaso
                      key={`tutor-${indice}`}
                      leccionId={leccionId}
                      consulta={consultaGuiar({
                        enunciado: paso.pregunta,
                        metodo: paso.metodo,
                        pista: ultimaPista,
                        opciones: paso.tipo === 'alternativas' || paso.tipo === 'completar-hueco' ? paso.opciones.map((o) => o.texto) : undefined,
                        correcta:
                          paso.tipo === 'alternativas' || paso.tipo === 'completar-hueco' ? paso.opciones.find((o) => o.correcta)?.texto : undefined,
                      })}
                      tapar={(t) => {
                        const c = paso.tipo === 'alternativas' || paso.tipo === 'completar-hueco' ? paso.opciones.find((o) => o.correcta)?.texto : undefined;
                        return c ? taparOpcion(t, c) : t;
                      }}
                      nota="El Tutor te guía, pero no te dice la respuesta: la decides tú."
                    />
                  )}
                </View>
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
                    {paso.metodoExtra && !verMetodoExtra && (
                      <Pressable
                        onPress={() => setVerMetodoExtra(true)}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}
                        hitSlop={8}>
                        <Ionicons name="sparkles-outline" size={16} color="#fbbf24" />
                        <Text style={{ color: '#fde68a', fontSize: 13.5, fontWeight: '700' }}>
                          Necesito otra pista
                        </Text>
                      </Pressable>
                    )}
                    {paso.metodoExtra && verMetodoExtra && (
                      <View
                        style={{
                          marginTop: 8,
                          paddingTop: 8,
                          borderTopWidth: 1,
                          borderTopColor: 'rgba(251,191,36,0.25)',
                          gap: 2,
                        }}>
                        <Text style={{ color: '#fde68a', fontSize: 12, fontWeight: '800' }}>Pista 2</Text>
                        <Text style={styles.avisoTexto}>{paso.metodoExtra}</Text>
                      </View>
                    )}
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
        </BloqueoScroll.Provider>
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
            <Boton
              etiqueta={
                guardandoPaso
                  ? 'Guardando…'
                  : paso.tipo === 'emparejar'
                    ? 'Conecta todas las parejas'
                    : paso.tipo === 'clasificar'
                      ? 'Clasifica todas las tarjetas'
                      : paso.tipo === 'paso-a-paso'
                        ? 'Completa los pasos guiados'
                        : paso.tipo === 'visor-coma'
                          ? 'Ajusta la coma en el visor'
                          : paso.tipo === 'escena'
                            ? (paso.etiquetaBoton ?? 'Resuélvelo en la escena')
                            : 'Comprobar'
              }
              onPress={comprobar}
              deshabilitado={!puedeComprobar}
            />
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
  filaTutor: { alignSelf: 'stretch', alignItems: 'flex-start' },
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
