import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  ReduceMotion,
  RotateInDownLeft,
  SlideInRight,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L51 (Porcentajes sucesivos): cada variación se aplica sobre el valor que va
 * quedando, así que los factores se multiplican. Mecánicas propias: una fotocopiadora con
 * perilla que se gira, un gráfico que se construye sube y baja, y una cadena de factores.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_V = '#a78bfa';
const C_AMB = '#fbbf24';
const C_ROJO = '#f87171';
const RM = ReduceMotion.System;

const coma = (n: number) => String(Math.round(n * 1000) / 1000).replace('.', ',');

// ─── Intro: fotocopiadora con perilla ────────────────────────────────────────────────────

const DIAL = 150;
const MIN_PCT = 50;
const MAX_PCT = 150;
const PASO_PCT = 5;
const ANGULO_MAX = 135;
const ETAPAS = [80, 90];
const ANCHO_HOJA = 160;

const anguloDe = (pct: number) => ((pct - MIN_PCT) / (MAX_PCT - MIN_PCT)) * ANGULO_MAX * 2 - ANGULO_MAX;

function Perilla({ valor, onCambiar }: { valor: number; onCambiar: (v: number) => void }) {
  const ultimo = useSharedValue(valor);

  useEffect(() => {
    ultimo.set(valor);
  }, [valor, ultimo]);

  const mover = (x: number, y: number) => {
    'worklet';
    const dx = x - DIAL / 2;
    const dy = DIAL / 2 - y;
    let ang = (Math.atan2(dx, dy) * 180) / Math.PI;
    ang = Math.max(-ANGULO_MAX, Math.min(ANGULO_MAX, ang));
    const pasos = (MAX_PCT - MIN_PCT) / PASO_PCT;
    const v = MIN_PCT + Math.round(((ang + ANGULO_MAX) / (ANGULO_MAX * 2)) * pasos) * PASO_PCT;
    if (v !== ultimo.get()) {
      ultimo.set(v);
      scheduleOnRN(onCambiar, v);
    }
  };

  const pan = Gesture.Pan()
    .minDistance(2)
    .onBegin((e) => mover(e.x, e.y))
    .onUpdate((e) => mover(e.x, e.y));

  return (
    <View style={styles.perillaZona}>
      <BotonRedondo icono="remove" accesible="Bajar 5 %" onPress={() => onCambiar(Math.max(MIN_PCT, valor - PASO_PCT))} />
      <GestureHandlerRootView style={styles.perillaRaiz}>
        <GestureDetector gesture={pan}>
          <View
            style={styles.perilla}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel="Perilla de tamaño de la copia"
            accessibilityValue={{ text: `${valor} %` }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) =>
              onCambiar(
                e.nativeEvent.actionName === 'increment' ? Math.min(MAX_PCT, valor + PASO_PCT) : Math.max(MIN_PCT, valor - PASO_PCT)
              )
            }>
            <LinearGradient colors={['#334155', '#0f172a']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.perillaCuerpo}>
              <Animated.View
                style={[
                  styles.perillaAguja,
                  {
                    transform: [{ rotate: `${anguloDe(valor)}deg` }],
                    transitionProperty: 'transform',
                    transitionDuration: 120,
                    transitionTimingFunction: 'ease-out',
                  },
                ]}>
                <View style={styles.perillaMarca} />
              </Animated.View>
              <Text style={styles.perillaValor}>{valor} %</Text>
            </LinearGradient>
          </View>
        </GestureDetector>
      </GestureHandlerRootView>
      <BotonRedondo icono="add" accesible="Subir 5 %" onPress={() => onCambiar(Math.min(MAX_PCT, valor + PASO_PCT))} />
    </View>
  );
}

function BotonRedondo({ icono, accesible, onPress }: { icono: keyof typeof Ionicons.glyphMap; accesible: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accesible}
      onPress={onPress}
      style={({ pressed }) => [styles.botonRedondo, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
      <Ionicons name={icono} size={20} color="#ffffff" />
    </Pressable>
  );
}

function Hoja({ pct, etiqueta, fantasma }: { pct: number; etiqueta: string; fantasma?: number }) {
  return (
    <View style={styles.hojaFila}>
      <Text style={styles.hojaEtiqueta}>{etiqueta}</Text>
      <View style={styles.hojaZona}>
        {fantasma !== undefined && <View style={[styles.fantasma, { width: (ANCHO_HOJA * fantasma) / 100 }]} />}
        <View style={[styles.hoja, { width: (ANCHO_HOJA * pct) / 100 }]}>
          <Ionicons name="happy-outline" size={(22 * pct) / 100} color="#0f172a" />
        </View>
      </View>
      <Text style={styles.hojaPct}>{coma(pct)} %</Text>
    </View>
  );
}

/** Fase Descubrir: copiar al 80 % y luego la copia al 90 % deja el 72 % del original, no el 70 %. */
export function EscenaFotocopiadora({ onMeta }: { onMeta: () => void }) {
  const [dial, setDial] = useState(100);
  const [copias, setCopias] = useState<number[]>([]);
  const metaAvisada = useRef(false);
  const etapa = copias.length;
  const completo = etapa === ETAPAS.length;
  const objetivo = ETAPAS[etapa];

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const copiar = () => {
    if (completo || dial !== objetivo) return;
    const ultima = copias.length ? copias[copias.length - 1] : 100;
    setCopias([...copias, (ultima * dial) / 100]);
  };

  return (
    <Tarjeta logrado={completo}>
      <View style={styles.hojas}>
        <Hoja pct={100} etiqueta="Original" />
        {copias.map((c, i) => (
          <Animated.View key={i} entering={SlideInRight.duration(320).reduceMotion(RM)}>
            <Hoja pct={c} etiqueta={i === 0 ? 'Copia' : 'Copia de la copia'} fantasma={i === 1 ? 70 : undefined} />
          </Animated.View>
        ))}
      </View>

      {completo ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>
          Quedó al 72 %, no al 70 % (la línea punteada): el 90 % se aplicó sobre la copia, que ya medía 80 %. 0,8 · 0,9 = 0,72.
        </Text>
      ) : (
        <>
          <Perilla valor={dial} onCambiar={setDial} />
          <Text style={styles.estado}>
            {etapa === 0 ? 'Gira la perilla hasta 80 % y saca una copia del original.' : 'Ahora gira hasta 90 % y copia la copia.'}
          </Text>
          <BotonMarca
            texto={etapa === 0 ? 'Copiar el original' : 'Copiar la copia'}
            icono="copy-outline"
            deshabilitado={dial !== objetivo}
            onPress={copiar}
          />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: subir 20 % y bajar 20 % (gráfico que se construye) ────────────────────────────

const PUNTOS_SB = [100, 120, 96];
const Y_MIN = 85;
const Y_MAX = 128;
const yDe = (v: number) => 150 - ((v - Y_MIN) / (Y_MAX - Y_MIN)) * 130;
const xDe = (i: number) => 40 + i * 110;

/** Predice, construye el gráfico (+20 % y −20 %) y explica por qué no vuelve a 100. */
export function EscenaSubeBaja({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [prediccion, setPrediccion] = useState<number | null>(acertado ? 1 : null);
  const [puntos, setPuntos] = useState(acertado ? 3 : 1);
  const [logrado, setLogrado] = useState(acertado);

  const explicar = (i: number) => {
    if (logrado) return;
    if (i === 1) {
      onError('Los porcentajes no se restan entre sí: cada uno se aplica a un precio distinto. Mira sobre qué precio se calculó la bajada.');
      return;
    }
    if (i === 2) {
      onError('No hay redondeo: 20 % de $120 son exactamente $24. Mira de qué precio se calculó cada 20 %.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.grafico}>
        <Svg width="100%" height={176} viewBox="0 0 300 176">
          <Line x1={20} y1={yDe(100)} x2={290} y2={yDe(100)} stroke="#475569" strokeWidth={1.5} strokeDasharray="5 5" />
          <SvgText x={290} y={yDe(100) - 6} fill={colors.textMuted} fontSize={11} fontWeight="bold" textAnchor="end">
            $100
          </SvgText>
          {PUNTOS_SB.slice(1, puntos).map((v, i) => (
            <Line
              key={`l${i}`}
              x1={xDe(i)}
              y1={yDe(PUNTOS_SB[i])}
              x2={xDe(i + 1)}
              y2={yDe(v)}
              stroke={v > PUNTOS_SB[i] ? C_A : C_ROJO}
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
          {PUNTOS_SB.slice(0, puntos).map((v, i) => (
            <Circle key={`c${i}`} cx={xDe(i)} cy={yDe(v)} r={8} fill={i === 2 ? C_AMB : '#ffffff'} />
          ))}
          {PUNTOS_SB.slice(0, puntos).map((v, i) => (
            <SvgText key={`t${i}`} x={xDe(i)} y={yDe(v) - 14} fill="#ffffff" fontSize={14} fontWeight="bold" textAnchor="middle">
              ${v}
            </SvgText>
          ))}
        </Svg>
      </View>

      {prediccion === null ? (
        <View style={styles.controles}>
          <Text style={styles.consigna}>Un producto de $100 sube 20 % y después baja 20 %. Antes de calcular, predice:</Text>
          <Segmentado opciones={['Vuelve a $100', 'Queda bajo', 'Queda sobre']} elegida={null} onElegir={setPrediccion} color={C_V} />
        </View>
      ) : puntos < PUNTOS_SB.length ? (
        <View style={styles.fila}>
          <BotonEvento texto="Subir 20 %" color={C_A} activo={puntos === 1} onPress={() => setPuntos(2)} />
          <BotonEvento texto="Bajar 20 %" color={C_ROJO} activo={puntos === 2} onPress={() => setPuntos(3)} />
        </View>
      ) : logrado ? (
        <Resultado texto="Bajar 20 % de $120 quita $24: queda en $96. 1,2 · 0,8 = 0,96" />
      ) : (
        <Animated.View entering={FadeIn.duration(200).reduceMotion(RM)} style={styles.controles}>
          <Text style={styles.consigna}>
            {prediccion === 1 ? 'Predijiste bien: quedó bajo $100.' : 'Quedó en $96, bajo $100.'} ¿Por qué?
          </Text>
          <Segmentado
            opciones={['El −20 % fue sobre $120', '20 − 20 = 0', 'Redondeo']}
            elegida={null}
            onElegir={explicar}
            color={C_AMB}
          />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

function BotonEvento({ texto, color, activo, onPress }: { texto: string; color: string; activo: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={!activo}
      onPress={onPress}
      style={({ pressed }) => [
        styles.evento,
        { borderColor: `${color}88`, backgroundColor: `${color}16`, opacity: activo ? 1 : 0.4, transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}>
      <Text style={[styles.eventoTxt, { color }]}>{texto}</Text>
    </Pressable>
  );
}

// ─── Paso: cadena de factores ────────────────────────────────────────────────────────────

const EVENTOS = [
  { texto: 'Descuento de 15 %', factor: 0.85 },
  { texto: 'Aumento de 10 %', factor: 1.1 },
];
const ESLABONES = [0.15, 0.85, 1.15, 0.9, 1.1];

const describir = (f: number) =>
  f < 0.5 ? `0,15 es lo que se descuenta, no lo que queda: el factor es el porcentaje que queda (100 % − 15 %).` : f < 1 ? `${coma(f)} es un descuento de ${Math.round((1 - f) * 100)} %.` : `${coma(f)} es un aumento de ${Math.round((f - 1) * 100)} %.`;

/** Descuento de 15 % y aumento de 10 %: 0,85 · 1,1 = 0,935 → en total baja 6,5 %. */
export function EscenaCadenaFactores({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [puestos, setPuestos] = useState<number[]>(acertado ? EVENTOS.map((e) => e.factor) : []);
  const [sacudido, setSacudido] = useState<number | null>(null);
  const sacudida = useSharedValue(0);
  const logrado = puestos.length === EVENTOS.length;
  const total = puestos.reduce((p, f) => p * f, 1);
  const estiloSacudida = useAnimatedStyle(() => ({ transform: [{ translateX: sacudida.get() }] }));

  const elegir = (f: number) => {
    if (logrado) return;
    const evento = EVENTOS[puestos.length];
    if (!evento) return;
    if (Math.abs(f - evento.factor) > 1e-9) {
      setSacudido(f);
      sacudida.set(
        withSequence(
          withTiming(-6, { duration: 60, reduceMotion: RM }),
          withTiming(6, { duration: 60, reduceMotion: RM }),
          withTiming(0, { duration: 60, reduceMotion: RM })
        )
      );
      onError(`${describir(f)} Aquí corresponde: ${evento.texto.toLowerCase()}.`);
      return;
    }
    const nuevos = [...puestos, f];
    setPuestos(nuevos);
    if (nuevos.length === EVENTOS.length) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.eventos}>
        {EVENTOS.map((e, i) => (
          <View key={e.texto} style={[styles.eventoFila, i === puestos.length && !logrado && styles.eventoActual]}>
            <Text style={styles.eventoNumero}>{i + 1}</Text>
            <Text style={styles.eventoTexto}>{e.texto}</Text>
          </View>
        ))}
      </View>

      <View style={styles.cadena}>
        <View style={styles.eslabonP}>
          <Text style={styles.eslabonTxt}>P</Text>
        </View>
        {EVENTOS.map((_, i) => (
          <View key={i} style={styles.cadenaPaso}>
            <Text style={styles.por}>×</Text>
            {puestos[i] !== undefined ? (
              <Animated.View entering={RotateInDownLeft.duration(320).reduceMotion(RM)} style={[styles.eslabon, styles.eslabonPuesto]}>
                <Text style={styles.eslabonTxt}>{coma(puestos[i])}</Text>
              </Animated.View>
            ) : (
              <View style={[styles.eslabon, styles.eslabonVacio]}>
                <Text style={styles.eslabonVacioTxt}>{i + 1}</Text>
              </View>
            )}
          </View>
        ))}
      </View>

      {logrado ? (
        <>
          <Animated.Text entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.total}>
            = P × {coma(total)}
          </Animated.Text>
          <Resultado texto={`Queda el ${coma(total * 100)} %: en total baja ${coma((1 - total) * 100)} %, no «−15 + 10 = −5»`} />
        </>
      ) : (
        <>
          <Text style={styles.estado}>Toca el factor del evento {puestos.length + 1}.</Text>
          <View style={styles.banco}>
            {ESLABONES.map((f) => (
              <Animated.View key={f} style={sacudido === f ? estiloSacudida : undefined}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Factor ${coma(f)}`}
                  onPress={() => elegir(f)}
                  style={({ pressed }) => [styles.eslabon, styles.eslabonBanco, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                  <Text style={styles.eslabonTxt}>{coma(f)}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { titulo: 'Cada variación, sobre lo que queda', ejemplo: '80 % y luego 90 % → 72 %', color: C_V },
  { titulo: 'Se multiplican factores, no se suman porcentajes', ejemplo: '0,85 · 1,1 = 0,935', color: C_A },
  { titulo: 'Subir y bajar lo mismo no vuelve al inicio', ejemplo: '1,2 · 0,8 = 0,96', color: C_ROJO },
  { titulo: 'Lee el factor total', ejemplo: '0,72 → queda 72 %, bajó 28 %', color: C_AMB },
];

/** Gráfico de cierre de L51: eslabones de la cadena que entran girando. */
export function GraficoSucesivosReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.titulo}
          entering={RotateInDownLeft.duration(360).delay(i * 160).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}66` }]}>
          <Ionicons name="link" size={18} color={r.color} />
          <View style={styles.reglaTextos}>
            <Text style={styles.reglaTitulo}>{r.titulo}</Text>
            <Text style={[styles.reglaEjemplo, { color: r.color }]}>{r.ejemplo}</Text>
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 14, fontWeight: '800', textAlign: 'center' },
  controles: { gap: 10 },
  fila: { flexDirection: 'row', gap: 10 },
  // Fotocopiadora
  hojas: { gap: 8, padding: 10, borderRadius: 16, backgroundColor: '#0B1020' },
  hojaFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hojaEtiqueta: { width: 64, color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  hojaZona: { width: ANCHO_HOJA, height: 34, justifyContent: 'center' },
  hoja: {
    height: 30,
    borderRadius: 4,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: '#94a3b8',
  },
  fantasma: { position: 'absolute', left: 0, height: 34, borderRadius: 4, borderWidth: 2, borderStyle: 'dashed', borderColor: C_ROJO },
  hojaPct: { flex: 1, color: '#ffffff', fontSize: 13, fontWeight: '900', textAlign: 'right', fontVariant: ['tabular-nums'] },
  perillaZona: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  perillaRaiz: { width: DIAL, height: DIAL },
  perilla: { width: DIAL, height: DIAL, borderRadius: DIAL / 2, padding: 8, backgroundColor: '#1e293b' },
  perillaCuerpo: { flex: 1, borderRadius: DIAL / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#475569' },
  perillaAguja: { position: 'absolute', top: 0, bottom: 0, width: 20, alignItems: 'center' },
  perillaMarca: { marginTop: 8, width: 6, height: 24, borderRadius: 3, backgroundColor: C_V },
  perillaValor: { color: '#ffffff', fontSize: 24, fontWeight: '900', fontVariant: ['tabular-nums'] },
  botonRedondo: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#4f46e5' },
  // Gráfico
  grafico: { borderRadius: 16, backgroundColor: '#0B1020', paddingVertical: 4 },
  evento: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1.5 },
  eventoTxt: { fontSize: 15, fontWeight: '900' },
  // Cadena
  eventos: { gap: 6 },
  eventoFila: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, backgroundColor: '#0B1020', borderWidth: 1, borderColor: '#1e293b' },
  eventoActual: { borderColor: C_V },
  eventoNumero: { width: 24, height: 24, borderRadius: 12, textAlign: 'center', lineHeight: 24, backgroundColor: '#334155', color: '#ffffff', fontSize: 13, fontWeight: '900' },
  eventoTexto: { color: '#ffffff', fontSize: 14.5, fontWeight: '800' },
  cadena: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 70, padding: 8, borderRadius: 16, backgroundColor: '#0B1020' },
  cadenaPaso: { flexDirection: 'row', alignItems: 'center' },
  por: { color: colors.textMuted, fontSize: 20, fontWeight: '900', marginHorizontal: 6 },
  eslabonP: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#334155' },
  eslabon: { minWidth: 66, height: 46, paddingHorizontal: 10, borderRadius: 23, alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  eslabonPuesto: { borderColor: C_V, backgroundColor: 'rgba(167,139,250,0.18)' },
  eslabonVacio: { borderColor: '#475569', borderStyle: 'dashed' },
  eslabonVacioTxt: { color: '#475569', fontSize: 15, fontWeight: '900' },
  eslabonBanco: { borderColor: '#64748b', backgroundColor: '#1b2440' },
  eslabonTxt: { color: '#ffffff', fontSize: 16, fontWeight: '900', fontVariant: ['tabular-nums'] },
  banco: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  total: { color: '#86efac', fontSize: 22, fontWeight: '900', textAlign: 'center' },
  // Cierre
  regla: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  reglaTextos: { flex: 1, gap: 2 },
  reglaTitulo: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
  reglaEjemplo: { fontSize: 14, fontWeight: '900' },
});
