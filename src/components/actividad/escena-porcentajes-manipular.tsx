import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FlipInYLeft,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L37 (Porcentajes). Mecánicas propias: pintar una grilla de 100 con el dedo, hacer
 * pasar un precio por un «portal» que lo multiplica (× 0,8, × 1,19, ÷ 1,19) y elegir cuál barra
 * es el 100 % en una variación.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_V = '#a78bfa';
const C_AMB = '#fbbf24';
const C_ROJO = '#f87171';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

const miles = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pesos = (n: number) => `$${miles(n)}`;
const coma = (n: number, dec = 1) => (Number.isInteger(n) ? String(n) : n.toFixed(dec).replace('.', ','));

// ─── Intro: pintar el 25 % de una grilla de 100 ──────────────────────────────────────────

const LADO = 10;
const CELDA = 26;
const SEP = 2;
const PASO_CELDA = CELDA + SEP;
const META_PINTAR = 25;
const VALOR_GRILLA = 20000;

/** Fase Descubrir: cada cuadrito es 1 %; 25 cuadritos son 25 % = 1/4 de la grilla. */
export function EscenaPorcentajesPintar({ onMeta }: { onMeta: () => void }) {
  const [pintadas, setPintadas] = useState<number[]>([]);
  const metaAvisada = useRef(false);
  const ultima = useSharedValue(-1);
  const logrado = pintadas.length === META_PINTAR;

  useEffect(() => {
    if (logrado && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [logrado, onMeta]);

  const pintar = (idx: number) => setPintadas((p) => (p.includes(idx) ? p : [...p, idx]));

  const alternar = (idx: number) => setPintadas((p) => (p.includes(idx) ? p.filter((x) => x !== idx) : [...p, idx]));

  const celdaEn = (x: number, y: number) => {
    'worklet';
    const c = Math.floor(x / PASO_CELDA);
    const f = Math.floor(y / PASO_CELDA);
    if (c < 0 || c >= LADO || f < 0 || f >= LADO) return -1;
    return f * LADO + c;
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-5, 5])
    .failOffsetY([-14, 14])
    .onBegin((e) => {
      ultima.set(-1);
      const idx = celdaEn(e.x, e.y);
      if (idx >= 0) ultima.set(idx);
    })
    .onUpdate((e) => {
      const idx = celdaEn(e.x, e.y);
      if (idx < 0 || idx === ultima.get()) return;
      ultima.set(idx);
      scheduleOnRN(pintar, idx);
    });
  const tap = Gesture.Tap().onEnd((e) => {
    const idx = celdaEn(e.x, e.y);
    if (idx >= 0) scheduleOnRN(alternar, idx);
  });

  const n = pintadas.length;

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.porcentajeGrande}>
        <Text style={{ color: logrado ? '#86efac' : C_A }}>{n}</Text> de 100 = {n}%
      </Text>
      <GestureHandlerRootView style={styles.raizGrilla}>
        <GestureDetector gesture={Gesture.Race(pan, tap)}>
          <View style={styles.grilla} accessible accessibilityLabel={`Grilla de 100 cuadritos, ${n} pintados`}>
            {Array.from({ length: LADO * LADO }, (_, i) => {
              const pintada = pintadas.includes(i);
              return (
                <Animated.View
                  key={i}
                  style={[
                    styles.celda,
                    {
                      backgroundColor: pintada ? C_A : '#1e293b',
                      transform: [{ scale: pintada ? 1 : 0.92 }],
                      transitionProperty: ['backgroundColor', 'transform'],
                      transitionDuration: 140,
                      transitionTimingFunction: 'ease-out',
                    },
                  ]}
                />
              );
            })}
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <Text style={styles.estado}>
        La grilla vale {pesos(VALOR_GRILLA)}: cada cuadrito es 1 % = {pesos(VALOR_GRILLA / 100)}. Lo pintado vale{' '}
        <Text style={{ color: C_AMB }}>{pesos((VALOR_GRILLA / 100) * n)}</Text>.
      </Text>
      <Text style={[styles.estado, logrado && { color: '#86efac' }]}>
        {logrado
          ? '25 % es un cuarto de la grilla: 25 de cada 100. Un cuarto de $20.000 son $5.000.'
          : n > META_PINTAR
            ? 'Te pasaste: toca un cuadrito pintado para despintarlo.'
            : 'Pinta el 25 % arrastrando el dedo por las filas (o tocando cuadritos).'}
      </Text>
    </Tarjeta>
  );
}

// ─── Pasos: el portal que multiplica el precio ───────────────────────────────────────────

type Portal = { texto: string; factor: number; error?: string };
type ConfigPortal = {
  inicio: number;
  etiquetaInicio: string;
  etiquetaFinal: string;
  portales: Portal[];
  textoFinal: string;
};

function EscenaPortal({ acertado, onError, onCompletado, cfg }: PropsEscenaPaso & { cfg: ConfigPortal }) {
  const correcto = cfg.portales.findIndex((p) => !p.error);
  const [elegido, setElegido] = useState<number | null>(acertado ? correcto : null);
  const [logrado, setLogrado] = useState(acertado);
  const [ancho, setAncho] = useState(0);
  const tx = useSharedValue(0);
  const escala = useSharedValue(1);
  const opacidad = useSharedValue(1);
  const resultado = elegido !== null ? cfg.inicio * cfg.portales[elegido].factor : null;

  const pasar = (i: number) => {
    if (logrado) return;
    const p = cfg.portales[i];
    setElegido(i);
    const viaje = Math.max(0, ancho / 2 - 50);
    const crece = Math.max(0.7, Math.min(1.35, p.factor));
    tx.set(0);
    escala.set(1);
    opacidad.set(1);
    tx.set(withTiming(viaje, { duration: 380, easing: EASE_IN_OUT, reduceMotion: RM }));
    escala.set(withSequence(withTiming(1, { duration: 300, reduceMotion: RM }), withTiming(crece, { duration: 160, reduceMotion: RM })));
    opacidad.set(withSequence(withTiming(1, { duration: 320, reduceMotion: RM }), withTiming(0, { duration: 120, reduceMotion: RM })));
    if (p.error) {
      onError(p.error);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  const estiloFicha = useAnimatedStyle(() => ({
    opacity: opacidad.get(),
    transform: [{ translateX: tx.get() }, { scale: escala.get() }],
  }));

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.pista} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
        <View style={styles.extremo}>
          <Text style={styles.extremoEtiqueta}>{cfg.etiquetaInicio}</Text>
        </View>
        <View style={styles.portal}>
          <LinearGradient colors={['#7c3aed', '#22d3ee']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.portalAnillo}>
            <View style={styles.portalCentro}>
              <Text style={styles.portalTxt}>{elegido !== null ? cfg.portales[elegido].texto : '?'}</Text>
            </View>
          </LinearGradient>
        </View>
        <View style={[styles.extremo, { alignItems: 'flex-end' }]}>
          <Text style={styles.extremoEtiqueta}>{cfg.etiquetaFinal}</Text>
        </View>
        <Animated.View style={[styles.ficha, estiloFicha]}>
          <Text style={styles.fichaTxt}>{pesos(cfg.inicio)}</Text>
        </Animated.View>
        {resultado !== null && (
          <Animated.View
            key={elegido ?? -1}
            entering={ZoomIn.duration(220).delay(acertado ? 0 : 440).reduceMotion(RM)}
            style={[styles.fichaFinal, { borderColor: logrado ? 'rgba(74,222,128,0.7)' : 'rgba(248,113,113,0.7)' }]}>
            <Text style={[styles.fichaTxt, { color: logrado ? '#86efac' : '#fca5a5' }]}>{pesos(resultado)}</Text>
          </Animated.View>
        )}
      </View>

      {logrado ? (
        <Resultado texto={cfg.textoFinal} />
      ) : (
        <>
          <Text style={styles.estado}>Elige el portal por el que tiene que pasar el precio.</Text>
          <View style={styles.portales}>
            {cfg.portales.map((p, i) => (
              <Pressable
                key={p.texto}
                accessibilityRole="button"
                accessibilityLabel={`Portal ${p.texto}`}
                onPress={() => pasar(i)}
                style={({ pressed }) => [styles.botonPortal, elegido === i && styles.botonPortalUsado, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                <Ionicons name="aperture-outline" size={16} color={C_V} />
                <Text style={styles.botonPortalTxt}>{p.texto}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

const CFG_DESCUENTO: ConfigPortal = {
  inicio: 30000,
  etiquetaInicio: 'Precio',
  etiquetaFinal: 'Pagas',
  portales: [
    { texto: '× 0,2', factor: 0.2, error: 'Con × 0,2 obtienes el 20 %: eso es lo que te descuentan, no lo que pagas. Si te quitan el 20 %, ¿qué porcentaje del precio pagas?' },
    { texto: '× 0,8', factor: 0.8 },
    { texto: '× 1,2', factor: 1.2, error: '× 1,2 hace crecer el precio: sirve para un aumento de 20 %. En un descuento pagas menos que el 100 %.' },
    { texto: '− 20', factor: 29980 / 30000, error: 'Restar 20 pesos no es restar el 20 %. El 20 % depende del precio: es 20 de cada 100.' },
  ],
  textoFinal: '20 % de descuento → pagas el 80 %: $30.000 × 0,8 = $24.000',
};

const CFG_IVA: ConfigPortal = {
  inicio: 200000,
  etiquetaInicio: 'Neto',
  etiquetaFinal: 'Con IVA',
  portales: [
    { texto: '× 0,19', factor: 0.19, error: 'Con × 0,19 calculas solo el IVA ($38.000). El precio final es el neto más el IVA: el 119 %.' },
    { texto: '× 0,81', factor: 0.81, error: '× 0,81 baja el precio: sería quitar el 19 %. El IVA se suma al neto.' },
    { texto: '× 1,19', factor: 1.19 },
    { texto: '+ 19', factor: 200019 / 200000, error: 'Sumar 19 pesos no es sumar el 19 %. El 19 % es 19 de cada 100 del neto.' },
  ],
  textoFinal: 'Con IVA pagas el 119 %: $200.000 × 1,19 = $238.000',
};

const CFG_NETO: ConfigPortal = {
  inicio: 119000,
  etiquetaInicio: 'Con IVA',
  etiquetaFinal: 'Neto',
  portales: [
    { texto: '× 0,81', factor: 0.81, error: 'Quitarle el 19 % al total da $96.390, pero el 19 % se calculó sobre el neto, no sobre el total. Hay que deshacer el × 1,19.' },
    { texto: '÷ 1,19', factor: 1 / 1.19 },
    { texto: '× 1,19', factor: 1.19, error: '× 1,19 agrega IVA otra vez. Aquí el IVA ya está incluido y hay que sacarlo.' },
    { texto: '− 19', factor: 118981 / 119000, error: 'Restar 19 pesos no saca el IVA. El IVA es un porcentaje del neto.' },
  ],
  textoFinal: 'Para sacar el IVA se deshace el × 1,19: $119.000 ÷ 1,19 = $100.000',
};

export function EscenaPortalDescuento(props: PropsEscenaPaso) {
  return <EscenaPortal {...props} cfg={CFG_DESCUENTO} />;
}
export function EscenaPortalIva(props: PropsEscenaPaso) {
  return <EscenaPortal {...props} cfg={CFG_IVA} />;
}
export function EscenaPortalNeto(props: PropsEscenaPaso) {
  return <EscenaPortal {...props} cfg={CFG_NETO} />;
}

// ─── Paso: variación porcentual (¿cuál es el 100 %?) ─────────────────────────────────────

const ANTES = 500;
const DESPUES = 600;
const MAXIMO = 650;

/** El pasaje subió de $500 a $600. La variación se mide sobre el valor inicial: 100/500 = 20 %. */
export function EscenaBaseVariacion({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [base, setBase] = useState<'antes' | 'despues' | null>(acertado ? 'antes' : null);
  const [logrado, setLogrado] = useState(acertado);
  const valorBase = base === 'antes' ? ANTES : base === 'despues' ? DESPUES : null;
  const pct = valorBase ? ((DESPUES - ANTES) / valorBase) * 100 : null;

  const elegir = (b: 'antes' | 'despues') => {
    if (logrado) return;
    setBase(b);
    if (b === 'despues') {
      onError('Con el precio nuevo como 100 % da 16,7 %, pero la variación se compara con lo que costaba antes: el valor inicial es la base.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>El pasaje subió de $500 a $600.</Text>
      {(['antes', 'despues'] as const).map((b) => {
        const valor = b === 'antes' ? ANTES : DESPUES;
        const esBase = base === b;
        // Las marcas miden el 10 % de la base elegida sobre la barra de después.
        const ticks = b === 'despues' && valorBase ? Math.floor(DESPUES / (valorBase / 10)) : 0;
        return (
          <View key={b} style={styles.barraBloque}>
            <View style={styles.barraCabecera}>
              <Text style={styles.barraEtiqueta}>
                {b === 'antes' ? 'Antes' : 'Después'} · {pesos(valor)}
              </Text>
              {esBase && (
                <Animated.Text entering={FadeIn.duration(180).reduceMotion(RM)} style={[styles.base100, { color: b === 'antes' ? '#86efac' : '#fca5a5' }]}>
                  = 100 %
                </Animated.Text>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Tomar ${b === 'antes' ? 'el precio de antes' : 'el precio de después'} como 100 %`}
              onPress={() => elegir(b)}
              style={styles.barraPista}>
              <View style={[styles.barraRelleno, { width: `${(valor / MAXIMO) * 100}%`, backgroundColor: b === 'antes' ? C_A : C_V }]}>
                {b === 'despues' && (
                  <View style={[styles.diferencia, { width: `${((DESPUES - ANTES) / DESPUES) * 100}%` }]} />
                )}
              </View>
              {Array.from({ length: ticks }, (_, i) => (
                <Animated.View
                  key={`${base}-${i}`}
                  entering={FadeIn.duration(120).delay(i * 35).reduceMotion(RM)}
                  style={[styles.tick, { left: `${(((i + 1) * (valorBase ?? 1)) / 10 / MAXIMO) * 100}%` }]}
                />
              ))}
            </Pressable>
          </View>
        );
      })}
      {pct !== null && (
        <Animated.Text key={base} entering={FadeIn.duration(200).reduceMotion(RM)} style={[styles.medida, { color: logrado ? '#86efac' : '#fca5a5' }]}>
          $100 de diferencia ÷ {pesos(valorBase ?? 0)} = {coma(pct)} %
        </Animated.Text>
      )}
      {logrado ? (
        <Resultado texto="Subió 20 %: la diferencia se compara con el precio de antes" />
      ) : (
        <Text style={styles.estado}>Toca la barra que es el 100 %. Cada marca blanca será el 10 % de esa base; el tramo amarillo es la diferencia.</Text>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const FACTORES = [
  { titulo: 'Descuento de 20 %', factor: '× 0,8', detalle: 'Pagas el 80 %', color: C_ROJO },
  { titulo: 'Aumento o IVA de 19 %', factor: '× 1,19', detalle: 'Pagas el 119 %', color: C_A },
  { titulo: 'Sacar el IVA', factor: '÷ 1,19', detalle: 'Se deshace el aumento', color: C_V },
  { titulo: 'Variación', factor: 'cambio ÷ inicial', detalle: 'La base es el valor de antes', color: C_AMB },
];

/** Gráfico de cierre de L37: los factores de cada situación entran girando como tarjetas. */
export function GraficoPorcentajesFactores() {
  return (
    <View style={styles.contenedor}>
      {FACTORES.map((f, i) => (
        <Animated.View
          key={f.titulo}
          entering={FlipInYLeft.duration(380).delay(i * 160).reduceMotion(RM)}
          style={[styles.factorFila, { borderColor: `${f.color}55` }]}>
          <View style={styles.factorTextos}>
            <Text style={styles.factorTitulo}>{f.titulo}</Text>
            <Text style={styles.factorDetalle}>{f.detalle}</Text>
          </View>
          <Text style={[styles.factorValor, { color: f.color }]}>{f.factor}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  // Grilla
  porcentajeGrande: { color: '#ffffff', fontSize: 26, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  raizGrilla: { alignSelf: 'center', width: LADO * PASO_CELDA },
  grilla: { width: LADO * PASO_CELDA, flexDirection: 'row', flexWrap: 'wrap' },
  celda: { width: CELDA, height: CELDA, marginRight: SEP, marginBottom: SEP, borderRadius: 5 },
  // Portal
  pista: {
    height: 150,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: '#0B1020',
    overflow: 'hidden',
  },
  extremo: { width: 90, alignSelf: 'flex-start', paddingTop: 10 },
  extremoEtiqueta: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  portal: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  portalAnillo: { width: 84, height: 84, borderRadius: 42, padding: 6 },
  portalCentro: { flex: 1, borderRadius: 36, backgroundColor: '#0B1020', alignItems: 'center', justifyContent: 'center' },
  portalTxt: { color: '#ffffff', fontSize: 16, fontWeight: '900' },
  ficha: {
    position: 'absolute',
    left: 8,
    top: 60,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#1b2440',
    borderWidth: 1.5,
    borderColor: C_AMB,
    borderBottomWidth: 4,
  },
  fichaFinal: {
    position: 'absolute',
    right: 8,
    top: 60,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#1b2440',
    borderWidth: 1.5,
    borderBottomWidth: 4,
  },
  fichaTxt: { color: '#ffffff', fontSize: 15, fontWeight: '900', fontVariant: ['tabular-nums'] },
  portales: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  botonPortal: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#3b4a6b',
    backgroundColor: '#1b2440',
  },
  botonPortalUsado: { borderColor: C_V },
  botonPortalTxt: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  // Variación
  barraBloque: { gap: 4 },
  barraCabecera: { flexDirection: 'row', justifyContent: 'space-between' },
  barraEtiqueta: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '800' },
  base100: { fontSize: 13.5, fontWeight: '900' },
  barraPista: { height: 46, justifyContent: 'center', borderRadius: 10, backgroundColor: '#0B1020', paddingHorizontal: 0, overflow: 'hidden' },
  barraRelleno: { height: 30, borderRadius: 8, flexDirection: 'row', justifyContent: 'flex-end', overflow: 'hidden' },
  diferencia: { height: '100%', backgroundColor: C_AMB },
  tick: { position: 'absolute', top: 4, bottom: 4, width: 2, marginLeft: -1, backgroundColor: '#ffffff' },
  medida: { fontSize: 17, fontWeight: '900', textAlign: 'center' },
  // Cierre
  factorFila: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, borderWidth: 1, backgroundColor: '#0B1020' },
  factorTextos: { flex: 1, gap: 2 },
  factorTitulo: { color: '#ffffff', fontSize: 14.5, fontWeight: '900' },
  factorDetalle: { color: '#cbd5e1', fontSize: 12.5, fontWeight: '600' },
  factorValor: { fontSize: 18, fontWeight: '900' },
});
