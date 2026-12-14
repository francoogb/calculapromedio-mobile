import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ReduceMotion } from 'react-native-reanimated';

import {
  BotonMarca,
  EtiquetaSimulacion,
  Resultado,
  Segmentado,
  Stepper,
  Tarjeta,
  type PropsEscenaPaso,
} from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L7 (Matemática Financiera). Cada monto se ve como bloques o barras proporcionales:
 * el estudiante construye el interés compuesto, ajusta el pie de una vivienda y compara plazos.
 */

const colors = Colors.dark;
const C_CYAN = '#22d3ee';
const C_AMBER = '#fbbf24';
const C_VIOLET = '#a78bfa';
const C_ROJO = '#f87171';
const C_OK = '#4ade80';

const peso = (n: number) => `$${n.toLocaleString('es-CL')}`;
const entrada = FadeInDown.duration(260).reduceMotion(ReduceMotion.System);

const PALETA_BLOQUE = {
  cyan: ['#a5f3fc', '#0891b2', '#164e63'],
  ambar: ['#fde68a', '#d97706', '#78350f'],
  base: ['#64748b', '#334155', '#0f172a'],
} as const;

/** Bloque con volumen (degradado + canto) que representa una cantidad de dinero. */
function Bloque({
  alto,
  color,
  texto,
  punteado = false,
}: {
  alto: number;
  color: keyof typeof PALETA_BLOQUE;
  texto?: string;
  punteado?: boolean;
}) {
  const [claro, medio, canto] = PALETA_BLOQUE[color];
  if (punteado) {
    return (
      <View style={[styles.bloquePunteado, { height: alto, borderColor: medio }]}>
        {texto ? <Text style={[styles.bloqueTxt, { color: claro }]}>{texto}</Text> : null}
      </View>
    );
  }
  return (
    <View style={[styles.bloqueCanto, { height: alto + 3, backgroundColor: canto }]}>
      <LinearGradient colors={[claro, medio]} start={{ x: 0, y: 0 }} end={{ x: 0.3, y: 1 }} style={[styles.bloque, { height: alto }]}>
        {texto ? <Text style={styles.bloqueTxt}>{texto}</Text> : null}
      </LinearGradient>
    </View>
  );
}

// ─── Intro: simple vs compuesto, año a año ───────────────────────────────────────────────

const INTERES_SIMPLE = [10000, 10000, 10000];
const INTERES_COMP = [10000, 11000, 12100];
const PX_POR_MIL = 2;
const ANIOS_META = 3;

const FRASE_ANIO = [
  'Las dos cuentas parten con $100.000 al 10% anual.',
  'Año 1: las dos ganan el 10% de $100.000. Todavía son iguales.',
  'Año 2: la compuesta calcula el 10% sobre $110.000, no sobre $100.000.',
  'Año 3: la compuesta ya gana $12.100 en un solo año.',
];

/** Fase Descubrir: cada año se apila un bloque de interés; en compuesto los bloques crecen. */
export function EscenaFinancieraIntro({ onMeta }: { onMeta: () => void }) {
  const [anio, setAnio] = useState(0);
  const avisada = useRef(false);
  const enMeta = anio >= ANIOS_META;

  const avanzar = () => {
    if (enMeta) return;
    const next = anio + 1;
    setAnio(next);
    if (next >= ANIOS_META && !avisada.current) {
      avisada.current = true;
      onMeta();
    }
  };

  const total = (lista: number[]) => 100000 + lista.slice(0, anio).reduce((a, b) => a + b, 0);
  const diferencia = total(INTERES_COMP) - total(INTERES_SIMPLE);
  const columnas = [
    { titulo: 'Simple', regla: '10% de $100.000', lista: INTERES_SIMPLE, color: 'cyan' as const, hex: C_CYAN },
    { titulo: 'Compuesto', regla: '10% de lo acumulado', lista: INTERES_COMP, color: 'ambar' as const, hex: C_AMBER },
  ];

  return (
    <Tarjeta logrado={enMeta}>
      <EtiquetaSimulacion texto="Simulación educativa · $100.000 al 10% anual" />

      <View style={styles.torres}>
        {columnas.map((c) => (
          <View key={c.titulo} style={styles.torreCol}>
            <Text style={[styles.torreTitulo, { color: c.hex }]}>{c.titulo}</Text>
            <Text style={styles.torreRegla}>{c.regla}</Text>
            <View style={styles.torrePila}>
              {c.lista
                .slice(0, anio)
                .map((monto, i) => ({ monto, i }))
                .reverse()
                .map(({ monto, i }) => (
                  <Animated.View key={i} entering={entrada} style={styles.anchoCompleto}>
                    <Bloque alto={(monto / 1000) * PX_POR_MIL} color={c.color} texto={`+${peso(monto)}`} />
                  </Animated.View>
                ))}
              <Bloque alto={36} color="base" texto="$100.000" />
            </View>
            <Text style={[styles.torreTotal, { color: c.hex }]}>{peso(total(c.lista))}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.frase}>{FRASE_ANIO[anio]}</Text>

      {diferencia > 0 && (
        <Animated.View key={diferencia} entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)} style={styles.pillOro}>
          <Ionicons name="trending-up" size={16} color={C_AMBER} />
          <Text style={styles.pillOroTxt}>El compuesto ya lleva {peso(diferencia)} más</Text>
        </Animated.View>
      )}

      <View style={styles.filaBotones}>
        <View style={styles.flex1}>
          <BotonMarca texto={enMeta ? 'Simulación completa' : 'Avanzar 1 año'} icono="play-forward" deshabilitado={enMeta} onPress={avanzar} />
        </View>
        {anio > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver al año 0"
            onPress={() => setAnio(0)}
            style={({ pressed }) => [styles.btnReset, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
            <Ionicons name="refresh" size={20} color="#cbd5e1" />
          </Pressable>
        )}
      </View>
    </Tarjeta>
  );
}

// ─── Reinversión: armar el año 2 del interés compuesto ───────────────────────────────────

/** $200.000 al 10%: el alumno elige la base del año 2 y ajusta el bloque de interés. */
export function EscenaReinversion({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [base, setBase] = useState<number | null>(acertado ? 1 : null);
  const [interes, setInteres] = useState(acertado ? 22000 : 20000);
  const [logrado, setLogrado] = useState(acertado);

  const comprobar = () => {
    if (logrado) return;
    if (base === null) {
      onError('Primero elige sobre qué monto se calcula el 10% del año 2.');
      return;
    }
    if (base === 0) {
      onError('Elegiste los $200.000 del inicio: eso es interés simple. En compuesto, el 10% del año 2 se calcula sobre lo que ya hay: $220.000.');
      return;
    }
    if (interes === 20000) {
      onError('La base está bien, pero $20.000 es el 10% de $200.000. Calcula el 10% de $220.000.');
      return;
    }
    if (interes !== 22000) {
      onError(`${peso(interes)} no es el 10% de $220.000. Para el 10%, divide por 10.`);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <EtiquetaSimulacion texto="Simulación educativa · $200.000 al 10% anual" />

      <View style={styles.reinvFila}>
        <View style={styles.reinvPila}>
          <Text style={styles.pilaEtiqueta}>Año 2</Text>
          <Bloque alto={(interes / 1000) * 2.2} color="ambar" texto={`+${peso(interes)}`} punteado={!logrado} />
          <View style={[styles.marcoBase, base !== null && { borderColor: C_AMBER }]}>
            {base !== null && <Text style={styles.marcoBaseTxt}>el 10% sale de aquí</Text>}
            <View style={[styles.anchoCompleto, base === 0 && styles.atenuado]}>
              <Bloque alto={44} color="cyan" texto="+$20.000 (año 1)" />
            </View>
            <Bloque alto={88} color="base" texto="$200.000" />
          </View>
        </View>
        <View style={styles.reinvDatos}>
          <Text style={styles.datoEtiqueta}>Saldo al final del año 2</Text>
          <Text style={[styles.datoGrande, logrado && { color: C_OK }]}>{peso(220000 + interes)}</Text>
          <Text style={styles.datoNota}>Año 1: $200.000 + $20.000 = $220.000</Text>
        </View>
      </View>

      {logrado ? (
        <Resultado texto="10% de $220.000 = $22.000 → $242.000" />
      ) : (
        <>
          <Text style={styles.pregunta}>1. ¿Sobre qué monto se calcula el 10% del año 2?</Text>
          <Segmentado opciones={['$200.000 del inicio', '$220.000 acumulados']} elegida={base} onElegir={setBase} color={C_AMBER} />
          <Text style={styles.pregunta}>2. Ajusta el interés del año 2</Text>
          <Stepper
            etiqueta="Interés del año 2"
            valor={`+${peso(interes)}`}
            color={C_AMBER}
            onMenos={() => setInteres((v) => Math.max(18000, v - 2000))}
            onMas={() => setInteres((v) => Math.min(26000, v + 2000))}
            menosDeshabilitado={interes <= 18000}
            masDeshabilitado={interes >= 26000}
            accesibleMenos="Bajar el interés 2.000 pesos"
            accesibleMas="Subir el interés 2.000 pesos"
          />
          <BotonMarca texto="Comprobar año 2" icono="checkmark-done" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Pie hipotecario: el crédito no puede pasar el tope ──────────────────────────────────

const PRECIO_M = 80;
const TOPE_M = 60;

/** Vivienda de $80 millones con crédito máximo de $60 millones: ajustar el pie mínimo. */
export function EscenaPieHipotecario({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [pct, setPct] = useState(acertado ? 25 : 15);
  const [logrado, setLogrado] = useState(acertado);
  const pie = (PRECIO_M * pct) / 100;
  const credito = PRECIO_M - pie;
  const excede = credito > TOPE_M;
  const justo = credito === TOPE_M;
  const colorCredito = excede ? C_ROJO : justo ? C_OK : '#94a3b8';
  const pctTope = ((PRECIO_M - TOPE_M) / PRECIO_M) * 100;

  const comprobar = () => {
    if (logrado) return;
    if (excede) {
      onError(`Con ${pct}% de pie el crédito queda en $${credito} millones y pasa el tope de $60 millones. Sube el pie.`);
      return;
    }
    if (credito < TOPE_M) {
      onError(`El crédito queda en $${credito} millones: cabe, pero ese no es el pie mínimo. Baja el pie hasta que el crédito llegue justo a $60 millones.`);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <EtiquetaSimulacion texto="Simulación educativa · sin otros costos" />
      <View style={styles.casaFila}>
        <Ionicons name="home" size={22} color={C_VIOLET} />
        <Text style={styles.casaTxt}>Vivienda de $80 millones</Text>
      </View>

      <View style={styles.barraCasaWrap}>
        <View style={styles.barraCasa}>
          <Animated.View
            style={[
              styles.relleno,
              {
                left: 0,
                width: `${pct}%`,
                backgroundColor: C_VIOLET,
                transitionProperty: 'width',
                transitionDuration: 200,
                transitionTimingFunction: 'ease-out',
              },
            ]}
          />
          <Animated.View
            style={[
              styles.relleno,
              {
                right: 0,
                width: `${100 - pct}%`,
                backgroundColor: `${colorCredito}55`,
                borderColor: colorCredito,
                borderWidth: 1.5,
                transitionProperty: ['width', 'backgroundColor', 'borderColor'],
                transitionDuration: 200,
                transitionTimingFunction: 'ease-out',
              },
            ]}
          />
          <View style={[styles.marcaTope, { left: `${pctTope}%` }]} />
        </View>
        <Text style={[styles.marcaTopeTxt, { left: `${pctTope}%` }]}>tope del crédito</Text>
      </View>

      <View style={styles.dosDatos}>
        <View style={styles.datoCaja}>
          <Text style={styles.datoEtiqueta}>Pie ({pct}%)</Text>
          <Text style={[styles.datoMedio, { color: C_VIOLET }]}>${pie} millones</Text>
          <Text style={styles.datoNota}>se paga al contado</Text>
        </View>
        <View style={[styles.datoCaja, { borderColor: `${colorCredito}88` }]}>
          <Text style={styles.datoEtiqueta}>Crédito</Text>
          <Text style={[styles.datoMedio, { color: colorCredito }]}>${credito} millones</Text>
          <Text style={styles.datoNota}>{excede ? 'pasa el tope' : justo ? 'justo en el tope' : 'bajo el tope'}</Text>
        </View>
      </View>

      {logrado ? (
        <Resultado texto="Pie mínimo: 25% = $20 millones" />
      ) : (
        <>
          <Stepper
            etiqueta="Porcentaje de pie"
            valor={`${pct}%`}
            color={C_VIOLET}
            onMenos={() => setPct((p) => Math.max(10, p - 5))}
            onMas={() => setPct((p) => Math.min(35, p + 5))}
            menosDeshabilitado={pct <= 10}
            masDeshabilitado={pct >= 35}
            accesibleMenos="Bajar el pie 5 por ciento"
            accesibleMas="Subir el pie 5 por ciento"
          />
          <BotonMarca texto="Confirmar pie" icono="checkmark-done" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Plazo del crédito: cuota que cabe y menor interés ───────────────────────────────────

const PLANES = [
  { cuotas: 6, valor: 105000, interes: 30000 },
  { cuotas: 12, valor: 55000, interes: 60000 },
  { cuotas: 24, valor: 30000, interes: 120000 },
];
const TOPE_CUOTA = 60000;
const ALTO_GRAF = 130;
const MAX_CUOTA = 110000;

/** $600.000 con tope de $60.000 al mes: elegir el plazo que cabe y cobra menos intereses. */
export function EscenaPlazoCredito({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [elegido, setElegido] = useState<number | null>(acertado ? 1 : null);
  const [logrado, setLogrado] = useState(acertado);
  const yTope = (TOPE_CUOTA / MAX_CUOTA) * ALTO_GRAF;

  const comprobar = () => {
    if (logrado || elegido === null) return;
    const plan = PLANES[elegido];
    if (plan.valor > TOPE_CUOTA) {
      onError(`La cuota de ${peso(plan.valor)} pasa tu tope de $60.000 al mes: no la puedes pagar.`);
      return;
    }
    if (plan.cuotas === 24) {
      onError('Esa cuota cabe, pero pagas $120.000 de intereses. ¿Hay otro plan que también quepa y cobre menos?');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <EtiquetaSimulacion texto="Simulación educativa · préstamo de $600.000" />

      <View style={styles.grafico}>
        <View style={[styles.lineaTope, { bottom: yTope + 8 }]}>
          <Text style={styles.lineaTopeTxt}>tope $60.000/mes</Text>
        </View>
        {PLANES.map((p, i) => {
          const sel = elegido === i;
          const cabe = p.valor <= TOPE_CUOTA;
          return (
            <Pressable
              key={p.cuotas}
              disabled={logrado}
              onPress={() => setElegido(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: sel }}
              accessibilityLabel={`${p.cuotas} cuotas de ${peso(p.valor)}`}
              style={({ pressed }) => [styles.columna, sel && styles.columnaSel, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
              <Text style={[styles.columnaValor, { color: cabe ? C_CYAN : C_ROJO }]}>{peso(p.valor)}</Text>
              <View style={styles.anchoBarra}>
                <Bloque alto={(p.valor / MAX_CUOTA) * ALTO_GRAF} color={cabe ? 'cyan' : 'base'} />
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.filaPlanes}>
        {PLANES.map((p, i) => (
          <View key={p.cuotas} style={[styles.planInfo, elegido === i && styles.planInfoSel]}>
            <Text style={styles.planCuotas}>{p.cuotas} cuotas</Text>
            <Text style={styles.planInteres}>interés {peso(p.interes)}</Text>
          </View>
        ))}
      </View>

      {elegido !== null && (
        <Animated.View key={elegido} entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)} style={styles.totalPlan}>
          <Text style={styles.totalPlanTxt}>
            {PLANES[elegido].cuotas} × {peso(PLANES[elegido].valor)} ={' '}
            <Text style={styles.blanco}>{peso(PLANES[elegido].cuotas * PLANES[elegido].valor)}</Text>
          </Text>
        </Animated.View>
      )}

      {logrado ? (
        <Resultado texto="12 cuotas: cabe en el tope y cobra $60.000 menos que 24" />
      ) : (
        <BotonMarca
          texto={elegido === null ? 'Toca una barra' : 'Elegir este plan'}
          icono="checkmark-done"
          onPress={comprobar}
          deshabilitado={elegido === null}
        />
      )}
    </Tarjeta>
  );
}

// ─── Visual del desafío final y cierre ───────────────────────────────────────────────────

/** Desafío PAES: los datos del crédito como fichas, sin resultados. */
export function VisualCreditoGastos({ resuelto }: { resuelto: boolean }) {
  return (
    <Tarjeta logrado={resuelto}>
      <EtiquetaSimulacion texto="Simulación educativa" />
      <View style={styles.dosDatos}>
        <View style={styles.datoCaja}>
          <Text style={styles.datoEtiqueta}>Recibes</Text>
          <Text style={[styles.datoMedio, { color: C_CYAN }]}>$500.000</Text>
        </View>
        <View style={styles.datoCaja}>
          <Text style={styles.datoEtiqueta}>Pagas</Text>
          <Text style={[styles.datoMedio, styles.blanco]}>10 × $55.000</Text>
          <Text style={[styles.datoNota, { color: C_AMBER }]}>+ $15.000 de gasto</Text>
        </View>
      </View>
    </Tarjeta>
  );
}

const PILARES_CIERRE = [
  { tag: 'Compuesto', formula: 'El próximo % se calcula sobre lo acumulado', color: C_AMBER },
  { tag: 'Vivienda', formula: 'Crédito = precio − pie; más pie, menos deuda', color: C_VIOLET },
  { tag: 'Créditos', formula: 'Cuota que puedas pagar y menor costo total', color: C_CYAN },
];

/** Gráfico animado de cierre de L7. */
export function GraficoFinancieraAnimado() {
  const [visibles, setVisibles] = useState(1);

  useEffect(() => {
    const t1 = setTimeout(() => setVisibles(2), 260);
    const t2 = setTimeout(() => setVisibles(3), 520);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <View style={styles.contenedor}>
      <LinearGradient colors={['#2e1065', '#1e1b4b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cierreHero}>
        <Text style={styles.cierreTitulo}>Antes de calcular</Text>
        <Text style={styles.cierreFormula}>Tasa en decimal (5% = 0,05) y en la misma unidad que el plazo</Text>
      </LinearGradient>
      <View style={styles.cierreLista}>
        {PILARES_CIERRE.map((p, i) => (
          <View key={p.tag} style={[styles.cierreFila, { opacity: visibles > i ? 1 : 0.25 }]}>
            <View style={[styles.cierreBadge, { borderColor: `${p.color}66`, backgroundColor: `${p.color}18` }]}>
              <Text style={[styles.cierreBadgeTxt, { color: p.color }]}>{p.tag}</Text>
            </View>
            <Text style={styles.cierreReglaTxt}>{p.formula}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  flex1: { flex: 1 },
  blanco: { color: '#ffffff' },
  anchoCompleto: { width: '100%' },
  atenuado: { opacity: 0.3 },
  // Bloques
  bloqueCanto: { width: '100%', borderRadius: 8 },
  bloque: {
    width: '100%',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloquePunteado: {
    width: '100%',
    borderRadius: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloqueTxt: { color: '#ffffff', fontSize: 11.5, fontWeight: '900', fontVariant: ['tabular-nums'] },
  // Intro
  torres: { flexDirection: 'row', gap: 12 },
  torreCol: { flex: 1, alignItems: 'center', gap: 4 },
  torreTitulo: { fontSize: 16, fontWeight: '900' },
  torreRegla: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  torrePila: {
    width: '100%',
    height: 150,
    justifyContent: 'flex-end',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: '#0B1020',
  },
  torreTotal: { fontSize: 22, fontWeight: '900', fontVariant: ['tabular-nums'] },
  frase: { color: '#e2e8f0', fontSize: 14, fontWeight: '700', textAlign: 'center', lineHeight: 20 },
  pillOro: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(251,191,36,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.4)',
  },
  pillOroTxt: { color: '#fde68a', fontSize: 13, fontWeight: '800' },
  filaBotones: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  btnReset: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  // Reinversión
  reinvFila: { flexDirection: 'row', gap: 12, alignItems: 'flex-end' },
  reinvPila: { width: 150, gap: 3, padding: 8, borderRadius: 14, backgroundColor: '#0B1020' },
  pilaEtiqueta: { color: C_AMBER, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  marcoBase: { gap: 3, padding: 4, borderRadius: 10, borderWidth: 1.5, borderColor: 'transparent' },
  marcoBaseTxt: { color: '#fde68a', fontSize: 11, fontWeight: '800', textAlign: 'center' },
  reinvDatos: { flex: 1, gap: 4, paddingBottom: 6 },
  datoEtiqueta: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  datoGrande: { color: '#ffffff', fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] },
  datoMedio: { fontSize: 18, fontWeight: '900', fontVariant: ['tabular-nums'] },
  datoNota: { color: colors.textMuted, fontSize: 11.5 },
  pregunta: { color: '#e2e8f0', fontSize: 14, fontWeight: '800' },
  // Hipotecario
  casaFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  casaTxt: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  barraCasaWrap: { paddingBottom: 18 },
  barraCasa: { height: 46, borderRadius: 12, backgroundColor: '#0B1020', overflow: 'hidden' },
  relleno: { position: 'absolute', top: 0, bottom: 0, borderRadius: 12 },
  marcaTope: { position: 'absolute', top: 0, bottom: 0, width: 3, marginLeft: -1.5, backgroundColor: C_AMBER },
  marcaTopeTxt: {
    position: 'absolute',
    bottom: 0,
    marginLeft: -44,
    width: 88,
    textAlign: 'center',
    color: C_AMBER,
    fontSize: 11,
    fontWeight: '800',
  },
  dosDatos: { flexDirection: 'row', gap: 8 },
  datoCaja: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#0B1020',
    borderWidth: 1.3,
    borderColor: '#2A3550',
  },
  // Plazo
  grafico: {
    height: ALTO_GRAF + 40,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 10,
    paddingBottom: 8,
    borderRadius: 14,
    backgroundColor: '#0B1020',
  },
  lineaTope: { position: 'absolute', left: 6, right: 6, borderTopWidth: 2, borderStyle: 'dashed', borderColor: C_AMBER },
  lineaTopeTxt: { position: 'absolute', right: 0, top: -18, color: C_AMBER, fontSize: 11, fontWeight: '800' },
  columna: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingTop: 6,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  columnaSel: { borderColor: '#ffffff', backgroundColor: 'rgba(255,255,255,0.06)' },
  columnaValor: { fontSize: 12, fontWeight: '900', fontVariant: ['tabular-nums'] },
  anchoBarra: { width: '70%' },
  filaPlanes: { flexDirection: 'row', gap: 10, paddingHorizontal: 10 },
  planInfo: { flex: 1, alignItems: 'center', paddingVertical: 4, borderRadius: 10 },
  planInfoSel: { backgroundColor: 'rgba(255,255,255,0.06)' },
  planCuotas: { color: '#ffffff', fontSize: 13, fontWeight: '900' },
  planInteres: { color: C_AMBER, fontSize: 11.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  totalPlan: { alignItems: 'center' },
  totalPlanTxt: { color: colors.textSecondary, fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  // Cierre
  cierreHero: { padding: 14, borderRadius: 16, alignItems: 'center', gap: 4 },
  cierreTitulo: { color: '#c4b5fd', fontSize: 11.5, fontWeight: '800', textTransform: 'uppercase' },
  cierreFormula: { color: '#ffffff', fontSize: 14.5, fontWeight: '900', textAlign: 'center' },
  cierreLista: { gap: 7 },
  cierreFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 14,
    backgroundColor: '#171F33',
    borderWidth: 1,
    borderColor: '#2A3550',
  },
  cierreBadge: { minWidth: 90, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 999, borderWidth: 1, alignItems: 'center' },
  cierreBadgeTxt: { fontSize: 12, fontWeight: '900' },
  cierreReglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
});
