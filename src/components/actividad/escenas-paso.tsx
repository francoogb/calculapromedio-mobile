import type { ComponentType } from 'react';

import { EscenaDadosSuma, EscenaFichasAditiva, EscenaSinSeis } from '@/components/actividad/escena-probabilidad-simple';
import {
  EscenaArbolCondicional,
  EscenaDadoPar,
  EscenaIndependencia,
  EscenaQuienCondicion,
  EscenaTablaCondicional,
} from '@/components/actividad/escena-probabilidad-condicional';
import {
  EscenaAlMenosGol,
  EscenaFichasCamino,
  EscenaFormulaSimulador,
  EscenaFraseRompe,
  EscenaMoverAtajada,
} from '@/components/actividad/escena-distribucion-binomial';
import {
  EscenaCompararZ,
  EscenaCursosCampana,
  EscenaFranjasRegla,
  EscenaPintarRango,
  EscenaReglaZ,
} from '@/components/actividad/escena-distribucion-normal';
import {
  EscenaAlianzas,
  EscenaCorrida,
  EscenaDirectiva,
  EscenaPodioZ,
  EscenaRuletaPremios,
} from '@/components/actividad/escena-conclusion-probabilidad';
import {
  EscenaCuadradosVarianza,
  EscenaFlechasMedia,
  EscenaMasParejo,
  EscenaRangoElastico,
  EscenaTransformar,
} from '@/components/actividad/escena-medidas-dispersion';
import {
  EscenaCandadoSobre,
  EscenaComiteSobre,
  EscenaFotoPodio,
  EscenaInseparables,
  EscenaMenuCena,
} from '@/components/actividad/escena-permutacion-combinatoria';
import {
  EscenaCualMedida,
  EscenaDatoExtremo,
  EscenaMediaEmparejar,
  EscenaMediana,
  EscenaModa,
} from '@/components/actividad/escena-estadistica-descriptiva';
import {
  EscenaContarFrecuencia,
  EscenaLeerGraficos,
  EscenaPromedioTabla,
  EscenaQueGrafico,
  EscenaRelativaAcumulada,
} from '@/components/actividad/escena-tablas-graficos';
import {
  EscenaArmarCajon,
  EscenaAtipico,
  EscenaCortarImpar,
  EscenaCuartilesPar,
  EscenaLeerCajon,
} from '@/components/actividad/escena-medidas-posicion';
import {
  EscenaArbolSinReposicion,
  EscenaDadoO,
  EscenaMapaReglas,
  EscenaMonedaDado,
  EscenaNaipeO,
} from '@/components/actividad/escena-reglas-probabilidad';
import {
  EscenaAnular,
  EscenaCine,
  EscenaConstruirArea,
  EscenaFactorizar,
  EscenaMenos,
} from '@/components/actividad/escena-algebra-mesa';
import { EscenaBalanzaAmbos, EscenaBalanzaSimple } from '@/components/actividad/escena-ecuaciones';
import {
  EscenaSistemasBoletas,
  EscenaSistemasCasos,
  EscenaSistemasEstanques,
  EscenaSistemasPlantear,
  EscenaSistemasSobre,
} from '@/components/actividad/escena-sistemas';
import { EscenaInecCarteles, EscenaInecPredice, EscenaInecRecta, EscenaInecResolver } from '@/components/actividad/escena-inecuaciones';
import {
  EscenaFuncionLinealBoleta,
  EscenaFuncionLinealClavos,
  EscenaFuncionLinealOrigen,
  EscenaFuncionLinealRebelde,
} from '@/components/actividad/escena-funcion-lineal';
import {
  EscenaCuadraticaABC,
  EscenaCuadraticaDelta,
  EscenaCuadraticaFactorComun,
  EscenaCuadraticaPareja,
} from '@/components/actividad/escena-ecuaciones-cuadraticas';
import { EscenaPieHipotecario, EscenaPlazoCredito, EscenaReinversion } from '@/components/actividad/escena-financiera';
import { EscenaDuplicarTriangulo, EscenaPalitos } from '@/components/actividad/escena-triangulos';
import { EscenaCunas, EscenaDosColores } from '@/components/actividad/escena-angulos';
import { EscenaCuerdaNudos, EscenaHipotenusa, EscenaRecortarCuadrado } from '@/components/actividad/escena-pitagoras';
import { EscenaEstampar, EscenaHomologos, EscenaRielesThales } from '@/components/actividad/escena-semejanza';
import { EscenaRecortarParalelogramo, EscenaRueda, EscenaTrapecioEquivalente } from '@/components/actividad/escena-areas';
import { EscenaClavarImagen, EscenaRazonNegativa } from '@/components/actividad/escena-homotecia';
import { EscenaMonedasLata, EscenaRedCaja } from '@/components/actividad/escena-volumen';
import { EscenaPegatinasLados, EscenaSolSombra } from '@/components/actividad/escena-trigonometria';
import { EscenaEspejoEjes, EscenaGiroOrigen, EscenaRielesVector } from '@/components/actividad/escena-isometrias';
import { EscenaCruceArcos, EscenaLinterna, EscenaRectangulosCuerdas } from '@/components/actividad/escena-circunferencia';
import { EscenaBarraBarre, EscenaEscuadraElastica, EscenaSintonizarRectas } from '@/components/actividad/escena-rectas';
import { EscenaCaminoPlaza, EscenaPedidoPlaza, EscenaRampaPlaza } from '@/components/actividad/escena-conclusion-geometria';
import { EscenaBoletasInsumos, EscenaPrecioHuella, EscenaServilletasGanancia, EscenaTurnoGas } from '@/components/actividad/escena-conclusion-algebra';
import { EscenaCajaHerramientas, EscenaCazaError, EscenaRelevo } from '@/components/actividad/escena-conclusion-numeros';
import { EscenaCuadraticaCazador, EscenaCuadraticaNiebla, EscenaCuadraticaTazon } from '@/components/actividad/escena-funcion-cuadratica';
import { EscenaExponencialCadena, EscenaExponencialCalco, EscenaExponencialDuplicador } from '@/components/actividad/escena-funcion-exponencial';
import { EscenaPotenciaManija, EscenaPotenciaMenos, EscenaPotenciaMitad } from '@/components/actividad/escena-funcion-potencia';
import { EscenaLogInspector, EscenaLogMatrioskas, EscenaLogPared } from '@/components/actividad/escena-funcion-logaritmica';
import { EscenaTrigArmar, EscenaTrigCajones, EscenaTrigMareas, EscenaTrigMoldear } from '@/components/actividad/escena-funcion-trigonometrica';
import { EscenaReglaCalculo, EscenaTraductor } from '@/components/actividad/escena-logaritmos-manipular';
import { EscenaAlfileres, EscenaConjuntosAnidados } from '@/components/actividad/escena-reales-manipular';
import { EscenaComaAjuste, EscenaComaGrande, EscenaComaPequeno } from '@/components/actividad/escena-notacion-manipular';
import { EscenaRacionalizar, EscenaRuedaCandidatos } from '@/components/actividad/escena-raices-manipular';
import { EscenaDesplegarCancelar, EscenaEscaleraExponentes } from '@/components/actividad/escena-potencias-manipular';
import { EscenaCadenaFactores, EscenaSubeBaja } from '@/components/actividad/escena-sucesivos-manipular';
import {
  EscenaBaseVariacion,
  EscenaPortalDescuento,
  EscenaPortalIva,
  EscenaPortalNeto,
} from '@/components/actividad/escena-porcentajes-manipular';
import {
  EscenaBasePotencia,
  EscenaColapsarA,
  EscenaColapsarB,
  EscenaPonerParentesis,
} from '@/components/actividad/escena-operatoria-manipular';
import {
  EscenaDosCaminos,
  EscenaInterruptores,
  EscenaMeterRaiz,
  EscenaParejasRaiz,
} from '@/components/actividad/escena-irracionales-manipular';
import {
  EscenaFraccionDe,
  EscenaJarra,
  EscenaRomperPiezas,
  EscenaVasos,
} from '@/components/actividad/escena-racionales-manipular';
import { EscenaBilletera, EscenaFlechaSignos, EscenaOrdenarEnteros } from '@/components/actividad/escena-enteros-manipular';
import { EscenaCajones, EscenaCriba, EscenaPaquetes, EscenaRanas } from '@/components/actividad/escena-naturales';
import { EscenaArbolMonedas, EscenaProbabilimetro, EscenaTombola } from '@/components/actividad/escena-probabilidad';
import {
  EscenaClasificarRelacion,
  EscenaEscaleraDirecta,
  EscenaEscaleraInversa,
} from '@/components/actividad/escena-proporcionalidad';
import type { PropsEscenaPaso } from '@/components/actividad/ui-escena';
import type { EscenaPasoId } from '@/lib/actividades';

/**
 * Registro de escenas manipulables para pasos `tipo: 'escena'`. Cada lección agrega aquí sus
 * escenas (una línea por escena); el motor no necesita saber nada de cada tema.
 */
const ESCENAS: Record<EscenaPasoId, ComponentType<PropsEscenaPaso>> = {
  'algebra-cine': EscenaCine,
  'algebra-anular': EscenaAnular,
  'algebra-menos': EscenaMenos,
  'algebra-construir': EscenaConstruirArea,
  'algebra-factorizar': EscenaFactorizar,
  'financiera-reinversion': EscenaReinversion,
  'financiera-pie': EscenaPieHipotecario,
  'financiera-plazo': EscenaPlazoCredito,
  'ecuaciones-balanza-simple': EscenaBalanzaSimple,
  'ecuaciones-balanza-ambos': EscenaBalanzaAmbos,
  'sistemas-plantear': EscenaSistemasPlantear,
  'sistemas-boletas': EscenaSistemasBoletas,
  'sistemas-sobre': EscenaSistemasSobre,
  'sistemas-estanques': EscenaSistemasEstanques,
  'sistemas-casos': EscenaSistemasCasos,
  'inecuaciones-carteles': EscenaInecCarteles,
  'inecuaciones-recta': EscenaInecRecta,
  'inecuaciones-predice': EscenaInecPredice,
  'inecuaciones-resolver': EscenaInecResolver,
  'funcion-lineal-boleta': EscenaFuncionLinealBoleta,
  'funcion-lineal-rebelde': EscenaFuncionLinealRebelde,
  'funcion-lineal-clavos': EscenaFuncionLinealClavos,
  'funcion-lineal-origen': EscenaFuncionLinealOrigen,
  'cuadratica-abc': EscenaCuadraticaABC,
  'cuadratica-pareja': EscenaCuadraticaPareja,
  'cuadratica-factor-comun': EscenaCuadraticaFactorComun,
  'cuadratica-delta': EscenaCuadraticaDelta,
  'proporcionalidad-clasificar': EscenaClasificarRelacion,
  'proporcionalidad-directa': EscenaEscaleraDirecta,
  'proporcionalidad-inversa': EscenaEscaleraInversa,
  'naturales-criba': EscenaCriba,
  'naturales-ranas': EscenaRanas,
  'naturales-paquetes': EscenaPaquetes,
  'naturales-cajones': EscenaCajones,
  'enteros-ordenar': EscenaOrdenarEnteros,
  'enteros-billetera': EscenaBilletera,
  'enteros-flecha': EscenaFlechaSignos,
  'racionales-vasos': EscenaVasos,
  'racionales-romper': EscenaRomperPiezas,
  'racionales-fraccion-de': EscenaFraccionDe,
  'racionales-jarra': EscenaJarra,
  'irracionales-interruptores': EscenaInterruptores,
  'irracionales-parejas': EscenaParejasRaiz,
  'irracionales-caminos': EscenaDosCaminos,
  'irracionales-meter': EscenaMeterRaiz,
  'operatoria-colapsar-a': EscenaColapsarA,
  'operatoria-colapsar-b': EscenaColapsarB,
  'operatoria-signo': EscenaBasePotencia,
  'operatoria-parentesis': EscenaPonerParentesis,
  'porcentajes-portal-descuento': EscenaPortalDescuento,
  'porcentajes-portal-iva': EscenaPortalIva,
  'porcentajes-portal-neto': EscenaPortalNeto,
  'porcentajes-base': EscenaBaseVariacion,
  'sucesivos-sube-baja': EscenaSubeBaja,
  'sucesivos-cadena': EscenaCadenaFactores,
  'potencias-cancelar': EscenaDesplegarCancelar,
  'potencias-escalera': EscenaEscaleraExponentes,
  'raices-rueda': EscenaRuedaCandidatos,
  'raices-racionalizar': EscenaRacionalizar,
  'notacion-coma-grande': EscenaComaGrande,
  'notacion-coma-pequeno': EscenaComaPequeno,
  'notacion-coma-ajuste': EscenaComaAjuste,
  'simple-dados-suma': EscenaDadosSuma,
  'simple-fichas-o': EscenaFichasAditiva,
  'simple-sin-seis': EscenaSinSeis,
  'reglas-dado-o': EscenaDadoO,
  'reglas-mapa': EscenaMapaReglas,
  'reglas-naipe': EscenaNaipeO,
  'reglas-moneda-dado': EscenaMonedaDado,
  'reglas-arbol-sin': EscenaArbolSinReposicion,
  'cond-dado-par': EscenaDadoPar,
  'cond-tabla': EscenaTablaCondicional,
  'cond-quien': EscenaQuienCondicion,
  'cond-arbol': EscenaArbolCondicional,
  'cond-independencia': EscenaIndependencia,
  'comb-menu': EscenaMenuCena,
  'comb-foto': EscenaFotoPodio,
  'comb-comite': EscenaComiteSobre,
  'comb-orden': EscenaCandadoSobre,
  'comb-juntos': EscenaInseparables,
  'disp-rango': EscenaRangoElastico,
  'disp-flechas': EscenaFlechasMedia,
  'disp-cuadrados': EscenaCuadradosVarianza,
  'disp-parejo': EscenaMasParejo,
  'disp-transformar': EscenaTransformar,
  'bin-frase': EscenaFraseRompe,
  'bin-fichas': EscenaFichasCamino,
  'bin-atajada': EscenaMoverAtajada,
  'bin-formula': EscenaFormulaSimulador,
  'bin-almenos': EscenaAlMenosGol,
  'normal-cursos': EscenaCursosCampana,
  'normal-franjas': EscenaFranjasRegla,
  'normal-pintar': EscenaPintarRango,
  'normal-regla': EscenaReglaZ,
  'normal-comparar': EscenaCompararZ,
  'conclusion-prob-alianzas': EscenaAlianzas,
  'conclusion-prob-directiva': EscenaDirectiva,
  'conclusion-prob-ruleta': EscenaRuletaPremios,
  'conclusion-prob-corrida': EscenaCorrida,
  'conclusion-prob-podio': EscenaPodioZ,
  'estad-media': EscenaMediaEmparejar,
  'estad-mediana': EscenaMediana,
  'estad-moda': EscenaModa,
  'estad-extremo': EscenaDatoExtremo,
  'estad-cual': EscenaCualMedida,
  'tabla-contar': EscenaContarFrecuencia,
  'tabla-fr': EscenaRelativaAcumulada,
  'tabla-promedio': EscenaPromedioTabla,
  'tabla-graficos': EscenaLeerGraficos,
  'tabla-cual': EscenaQueGrafico,
  'pos-impar': EscenaCortarImpar,
  'pos-par': EscenaCuartilesPar,
  'pos-cajon': EscenaArmarCajon,
  'pos-leer': EscenaLeerCajon,
  'pos-atipico': EscenaAtipico,
  'prob-arbol-monedas': EscenaArbolMonedas,
  'prob-tombola': EscenaTombola,
  'prob-probabilimetro': EscenaProbabilimetro,
  'reales-conjuntos': EscenaConjuntosAnidados,
  'reales-alfileres': EscenaAlfileres,
  'logaritmos-traductor': EscenaTraductor,
  'logaritmos-regla': EscenaReglaCalculo,
  'log-matrioskas': EscenaLogMatrioskas,
  'log-pared': EscenaLogPared,
  'log-inspector': EscenaLogInspector,
  'trig-cajones': EscenaTrigCajones,
  'trig-moldear': EscenaTrigMoldear,
  'trig-mareas': EscenaTrigMareas,
  'trig-armar': EscenaTrigArmar,
  'potencia-menos': EscenaPotenciaMenos,
  'potencia-mitad': EscenaPotenciaMitad,
  'potencia-manija': EscenaPotenciaManija,
  'exponencial-cadena': EscenaExponencialCadena,
  'exponencial-calco': EscenaExponencialCalco,
  'exponencial-duplicador': EscenaExponencialDuplicador,
  'cuadratica-tazon': EscenaCuadraticaTazon,
  'cuadratica-cazador': EscenaCuadraticaCazador,
  'cuadratica-niebla': EscenaCuadraticaNiebla,
  'conclusion-numeros-herramientas': EscenaCajaHerramientas,
  'conclusion-numeros-error': EscenaCazaError,
  'conclusion-numeros-relevo': EscenaRelevo,
  'angulos-cunas': EscenaCunas,
  'angulos-dos-colores': EscenaDosColores,
  'triangulos-palitos': EscenaPalitos,
  'triangulos-duplicar': EscenaDuplicarTriangulo,
  'pitagoras-hipotenusa': EscenaHipotenusa,
  'pitagoras-recortar': EscenaRecortarCuadrado,
  'pitagoras-cuerda': EscenaCuerdaNudos,
  'semejanza-homologos': EscenaHomologos,
  'semejanza-thales': EscenaRielesThales,
  'semejanza-estampar': EscenaEstampar,
  'areas-paralelogramo': EscenaRecortarParalelogramo,
  'areas-trapecio': EscenaTrapecioEquivalente,
  'areas-rueda': EscenaRueda,
  'homotecia-clavar': EscenaClavarImagen,
  'homotecia-negativa': EscenaRazonNegativa,
  'volumen-red': EscenaRedCaja,
  'volumen-monedas': EscenaMonedasLata,
  'trigonometria-pegatinas': EscenaPegatinasLados,
  'trigonometria-sol': EscenaSolSombra,
  'isometrias-rieles': EscenaRielesVector,
  'isometrias-giro': EscenaGiroOrigen,
  'isometrias-espejo': EscenaEspejoEjes,
  'circunferencia-linterna': EscenaLinterna,
  'circunferencia-cruce': EscenaCruceArcos,
  'circunferencia-productos': EscenaRectangulosCuerdas,
  'rectas-escuadra': EscenaEscuadraElastica,
  'rectas-sintonizar': EscenaSintonizarRectas,
  'rectas-barrido': EscenaBarraBarre,
  'conclusion-geo-camino': EscenaCaminoPlaza,
  'conclusion-geo-rampa': EscenaRampaPlaza,
  'conclusion-geo-pedido': EscenaPedidoPlaza,
  'conclusion-alg-servilletas': EscenaServilletasGanancia,
  'conclusion-alg-boletas': EscenaBoletasInsumos,
  'conclusion-alg-gas': EscenaTurnoGas,
  'conclusion-alg-precio': EscenaPrecioHuella,
};

export function EscenaPasoVista({ escena, ...props }: PropsEscenaPaso & { escena: EscenaPasoId }) {
  const Escena = ESCENAS[escena];
  return <Escena {...props} />;
}
