import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeOutUp,
  LinearTransition,
  PinwheelIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L6 (Logaritmos): el logaritmo cuenta exponentes. Mecánicas propias: una prensa que
 * divide una torre por 2, un traductor de potencia a logaritmo con casillas, y una regla de
 * cálculo que se desliza (multiplicar es sumar distancias: log(M · N) = log M + log N).
 */

const colors = Colors.dark;
const C_BASE = '#22d3ee';
const C_EXP = '#fbbf24';
const C_RES = '#a78bfa';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

// ─── Intro: la prensa que divide por 2 ───────────────────────────────────────────────────

const TORRE = 16;

/** Fase Descubrir: 16 bloques se prensan a la mitad hasta quedar 1. Se prensó 4 veces: log₂ 16 = 4. */
export function EscenaLogaritmosPrensa({ onMeta }: { onMeta: () => void }) {
  const [bloques, setBloques] = useState(TORRE);
  const metaAvisada = useRef(false);
  const prensa = useSharedValue(0);
  const veces = Math.round(Math.log2(TORRE / bloques));
  const completo = bloques === 1;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const prensar = () => {
    if (completo) return;
    prensa.set(
      withSequence(
        withTiming(1, { duration: 180, easing: EASE_IN_OUT, reduceMotion: RM }),
        withTiming(0, { duration: 260, easing: EASE_IN_OUT, reduceMotion: RM })
      )
    );
    setBloques(bloques / 2);
  };

  const estiloPrensa = useAnimatedStyle(() => ({ transform: [{ translateY: prensa.get() * 18 }] }));
  const cadena = Array.from({ length: veces + 1 }, (_, i) => TORRE / 2 ** i);

  return (
    <Tarjeta logrado={completo}>
      <View style={styles.prensaZona}>
        <Animated.View style={[styles.placa, estiloPrensa]}>
          <LinearGradient colors={['#94a3b8', '#475569']} style={styles.placaFondo} />
        </Animated.View>
        <View style={styles.torre}>
          {Array.from({ length: bloques }, (_, i) => (
            <Animated.View
              key={i}
              layout={LinearTransition.springify(320).dampingRatio(0.9).reduceMotion(RM)}
              exiting={FadeOutUp.duration(200).reduceMotion(RM)}
              style={styles.bloque}
            />
          ))}
        </View>
      </View>

      <View style={styles.cadena}>
        {cadena.map((v, i) => (
          <Animated.View key={v} entering={FadeIn.duration(200).reduceMotion(RM)} style={styles.cadenaPaso}>
            {i > 0 && <Text style={styles.cadenaFlecha}>÷2 →</Text>}
            <Text style={[styles.cadenaNum, v === 1 && { color: '#86efac' }]}>{v}</Text>
          </Animated.View>
        ))}
      </View>

      <Text style={styles.contador}>
        Prensadas: <Text style={{ color: C_EXP }}>{veces}</Text>
      </Text>
      {completo ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>
          Prensaste 4 veces para llegar a 1. Ese conteo es el logaritmo: log₂ 16 = 4, porque 2⁴ = 16.
        </Text>
      ) : (
        <BotonMarca texto="Prensar ÷ 2" icono="arrow-down-circle-outline" onPress={prensar} />
      )}
    </Tarjeta>
  );
}

// ─── Paso: traductor de potencia a logaritmo ─────────────────────────────────────────────

type Casilla = 'base' | 'arg';
const CONVERSIONES = [
  { base: '2', exp: '5', res: '32' },
  { base: '10', exp: '3', res: '1000' },
  { base: '3', exp: '0', res: '1' },
];

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵' };

/** 2⁵ = 32 se traduce log₂ 32 = 5: la base va abajo, el resultado adentro y el exponente es la respuesta. */
export function EscenaTraductor({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? CONVERSIONES.length : 0);
  const [llenas, setLlenas] = useState<Partial<Record<Casilla, string>>>({});
  const logrado = indice >= CONVERSIONES.length;
  const c = CONVERSIONES[Math.min(indice, CONVERSIONES.length - 1)];
  const casilla: Casilla = llenas.base === undefined ? 'base' : 'arg';
  const completa = llenas.base !== undefined && llenas.arg !== undefined;

  useEffect(() => {
    if (!completa || logrado) return;
    const t = setTimeout(() => {
      const n = indice + 1;
      setIndice(n);
      setLlenas({});
      if (n === CONVERSIONES.length) onCompletado();
    }, 1100);
    return () => clearTimeout(t);
  }, [completa, logrado, indice, onCompletado]);

  const elegir = (token: string, rol: 'base' | 'exp' | 'res') => {
    if (completa || logrado) return;
    const correcto = casilla === 'base' ? 'base' : 'res';
    if (rol !== correcto) {
      onError(
        casilla === 'base'
          ? rol === 'res'
            ? `${token} es el resultado de la potencia: va adentro del logaritmo, no en la base.`
            : `${token} es el exponente: es lo que el logaritmo responde, va después del =.`
          : rol === 'exp'
            ? `${token} es el exponente: es la respuesta del logaritmo, va después del =.`
            : `La base ya está puesta. Adentro va el resultado de la potencia.`
      );
      return;
    }
    setLlenas({ ...llenas, [casilla]: token });
  };

  const fichas: { t: string; rol: 'base' | 'exp' | 'res' }[] = [
    { t: c.exp, rol: 'exp' },
    { t: c.res, rol: 'res' },
    { t: c.base, rol: 'base' },
  ];
  const color = (rol: 'base' | 'exp' | 'res') => (rol === 'base' ? C_BASE : rol === 'exp' ? C_EXP : C_RES);

  return (
    <Tarjeta logrado={logrado}>
      {logrado ? (
        <>
          <View style={styles.traducciones}>
            {CONVERSIONES.map((k) => (
              <Text key={k.res} style={styles.traduccion}>
                {k.base}
                {k.exp.split('').map((d) => SUP[d] ?? d).join('')} = {k.res} → log
                <Text style={styles.sub}>{k.base}</Text> {k.res} = {k.exp}
              </Text>
            ))}
          </View>
          <Resultado texto="El logaritmo responde el exponente" />
        </>
      ) : (
        <>
          <Text style={styles.potencia}>
            <Text style={{ color: C_BASE }}>{c.base}</Text>
            <Text style={{ color: C_EXP }}>{c.exp.split('').map((d) => SUP[d] ?? d).join('')}</Text>
            <Text style={{ color: colors.textMuted }}> = </Text>
            <Text style={{ color: C_RES }}>{c.res}</Text>
          </Text>
          <Ionicons name="arrow-down" size={22} color={colors.textMuted} style={styles.centro} />

          <View style={styles.plantilla}>
            <Text style={styles.logTxt}>log</Text>
            <View style={[styles.casillaBase, casilla === 'base' && !completa && styles.casillaActiva]}>
              {llenas.base && (
                <Animated.Text entering={ZoomIn.duration(200).reduceMotion(RM)} style={[styles.casillaTxtChico, { color: C_BASE }]}>
                  {llenas.base}
                </Animated.Text>
              )}
            </View>
            <View style={[styles.casillaArg, casilla === 'arg' && !completa && styles.casillaActiva]}>
              {llenas.arg && (
                <Animated.Text entering={ZoomIn.duration(200).reduceMotion(RM)} style={[styles.casillaTxt, { color: C_RES }]}>
                  {llenas.arg}
                </Animated.Text>
              )}
            </View>
            <Text style={styles.logTxt}> = </Text>
            <View style={styles.casillaArg}>
              {completa && (
                <Animated.Text entering={ZoomIn.duration(220).delay(150).reduceMotion(RM)} style={[styles.casillaTxt, { color: C_EXP }]}>
                  {c.exp}
                </Animated.Text>
              )}
            </View>
          </View>

          <Text style={styles.estado}>
            {completa ? '¡Traducido!' : casilla === 'base' ? '¿Qué número va en la base (abajo, pequeño)?' : '¿Qué número va adentro del logaritmo?'}
          </Text>
          <View style={styles.fichas}>
            {fichas.map((f) => (
              <Pressable
                key={`${indice}-${f.rol}`}
                accessibilityRole="button"
                accessibilityLabel={`Ficha ${f.t}`}
                onPress={() => elegir(f.t, f.rol)}
                style={({ pressed }) => [styles.ficha, { borderColor: `${color(f.rol)}99`, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                <Text style={[styles.fichaTxt, { color: color(f.rol) }]}>{f.t}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.progreso}>
            Traducción {indice + 1} de {CONVERSIONES.length}
          </Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: regla de cálculo (4 × 8 sumando distancias) ───────────────────────────────────

const ESCALA = [1, 2, 4, 8, 16, 32, 64, 128];
const ESCALA_MOVIL = [1, 2, 4, 8, 16];
const META_OFFSET = 2; // el 1 de arriba sobre el 4 de abajo
const MULTIPLICANDO = 8;

/** Deslizar la regla de arriba hasta que su 1 quede sobre el 4, y leer bajo el 8: 4 · 8 = 32. */
export function EscenaReglaCalculo({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, setAncho] = useState(0);
  const [offset, setOffset] = useState(acertado ? META_OFFSET : 0);
  const [alineada, setAlineada] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);
  const paso = ancho / ESCALA.length;
  const x = useSharedValue(0);
  const inicio = useSharedValue(0);
  const ultimo = useSharedValue(offset);

  useEffect(() => {
    ultimo.set(offset);
    x.set(withSpring(offset * paso, { duration: 260, dampingRatio: 1, reduceMotion: RM }));
  }, [offset, paso, x, ultimo]);

  const fijar = (o: number) => {
    if (alineada) return;
    setOffset(Math.max(0, Math.min(ESCALA.length - ESCALA_MOVIL.length, o)));
  };

  const pan = Gesture.Pan()
    .enabled(!alineada)
    .activeOffsetX([-4, 4])
    .failOffsetY([-14, 14])
    .onStart(() => inicio.set(x.get()))
    .onUpdate((e) => {
      const nx = Math.max(0, Math.min((ESCALA.length - ESCALA_MOVIL.length) * paso, inicio.get() + e.translationX));
      x.set(nx);
      const o = Math.round(nx / paso);
      if (o !== ultimo.get()) {
        ultimo.set(o);
        scheduleOnRN(fijar, o);
      }
    })
    .onEnd(() => {
      x.set(withSpring(ultimo.get() * paso, { duration: 260, dampingRatio: 1, reduceMotion: RM }));
    });

  const estiloMovil = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const confirmarAlineacion = () => {
    if (offset !== META_OFFSET) {
      onError(`El 1 de la regla de arriba tiene que quedar justo sobre el 4 de abajo. Ahora está sobre el ${ESCALA[offset]}.`);
      return;
    }
    setAlineada(true);
  };

  const leer = (v: number) => {
    if (!alineada || logrado) return;
    if (v !== 32) {
      onError('Busca el 8 en la regla de arriba y mira qué número de abajo queda justo debajo de él.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>Multiplica 4 × 8 con la regla de cálculo</Text>
      <GestureHandlerRootView style={styles.raiz}>
        <View style={styles.regla} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
          {ancho > 0 && (
            <>
              <GestureDetector gesture={pan}>
                <Animated.View style={[styles.reglaMovil, { width: paso * ESCALA_MOVIL.length }, estiloMovil]}>
                  {ESCALA_MOVIL.map((v, i) => (
                    <View key={v} style={[styles.marca, { width: paso }]}>
                      <Text style={[styles.marcaTxt, v === MULTIPLICANDO && alineada && { color: C_EXP }]}>{v}</Text>
                      <Text style={styles.marcaLog}>{i}</Text>
                      <View style={[styles.marcaLinea, { backgroundColor: v === 1 || (v === MULTIPLICANDO && alineada) ? C_EXP : '#64748b' }]} />
                    </View>
                  ))}
                </Animated.View>
              </GestureDetector>
              <View style={styles.reglaFija}>
                {ESCALA.map((v, i) => (
                  <Pressable
                    key={v}
                    accessibilityRole="button"
                    accessibilityLabel={`Leer ${v}`}
                    disabled={!alineada}
                    onPress={() => leer(v)}
                    style={[styles.marca, { width: paso }]}>
                    <View style={[styles.marcaLinea, { backgroundColor: '#94a3b8' }]} />
                    <Text style={[styles.marcaTxt, logrado && v === 32 && { color: '#86efac' }]}>{v}</Text>
                    <Text style={styles.marcaLog}>{i}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </View>
      </GestureHandlerRootView>
      <Text style={styles.leyenda}>El número gris es el exponente de 2 (su logaritmo): es la distancia desde el 1.</Text>

      {logrado ? (
        <Resultado texto="4 × 8 = 32: las distancias se suman, log₂4 + log₂8 = 2 + 3 = 5 → 2⁵ = 32" />
      ) : alineada ? (
        <Animated.Text entering={FadeIn.duration(200).reduceMotion(RM)} style={styles.estado}>
          Ahora toca el número de abajo que queda justo debajo del 8 de arriba.
        </Animated.Text>
      ) : (
        <>
          <View style={styles.flechas}>
            <BotonFlecha icono="chevron-back" onPress={() => fijar(offset - 1)} />
            <Text style={styles.estadoFlex}>Arrastra la regla de arriba hasta que su 1 quede sobre el 4.</Text>
            <BotonFlecha icono="chevron-forward" onPress={() => fijar(offset + 1)} />
          </View>
          <BotonMarca texto="Así quedó alineada" icono="checkmark-done" onPress={confirmarAlineacion} />
        </>
      )}
    </Tarjeta>
  );
}

function BotonFlecha({ icono, onPress }: { icono: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={icono === 'chevron-back' ? 'Mover a la izquierda' : 'Mover a la derecha'}
      onPress={onPress}
      style={({ pressed }) => [styles.flecha, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
      <Ionicons name={icono} size={22} color="#ffffff" />
    </Pressable>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const PROPIEDADES = [
  { regla: 'log_b a = x  ⇔  bˣ = a', detalle: 'El logaritmo responde el exponente', color: C_EXP },
  { regla: 'log(M · N) = log M + log N', detalle: 'Multiplicar dentro es sumar afuera (la regla de cálculo)', color: C_BASE },
  { regla: 'log(Mᵏ) = k · log M', detalle: 'El exponente baja a multiplicar', color: C_RES },
  { regla: 'log_b 1 = 0 · log_b b = 1', detalle: 'Sin argumento negativo ni cero', color: '#4ade80' },
];

/** Gráfico de cierre de L6. */
export function GraficoLogaritmosRueda() {
  return (
    <View style={styles.contenedor}>
      {PROPIEDADES.map((p, i) => (
        <Animated.View
          key={p.regla}
          entering={PinwheelIn.duration(420).delay(i * 170).reduceMotion(RM)}
          style={[styles.propiedad, { borderColor: `${p.color}66` }]}>
          <Text style={[styles.propiedadRegla, { color: p.color }]}>{p.regla}</Text>
          <Text style={styles.propiedadDetalle}>{p.detalle}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 8 },
  centro: { alignSelf: 'center' },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  estadoFlex: { flex: 1, color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  consigna: { color: '#e2e8f0', fontSize: 15, fontWeight: '800', textAlign: 'center' },
  contador: { color: '#ffffff', fontSize: 17, fontWeight: '900', textAlign: 'center' },
  progreso: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  // Prensa
  prensaZona: { height: 210, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 10, borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  placa: { position: 'absolute', top: 8, width: 120, height: 16, borderRadius: 4, overflow: 'hidden' },
  placaFondo: { flex: 1 },
  torre: { width: 90, gap: 1.5, justifyContent: 'flex-end' },
  bloque: { height: 9, borderRadius: 2.5, backgroundColor: C_BASE, borderBottomWidth: 2, borderBottomColor: '#0e7490' },
  cadena: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 4 },
  cadenaPaso: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cadenaFlecha: { color: colors.textMuted, fontSize: 12, fontWeight: '800' },
  cadenaNum: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  // Traductor
  potencia: { fontSize: 34, fontWeight: '900', textAlign: 'center' },
  plantilla: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 16, backgroundColor: '#0B1020' },
  logTxt: { color: '#ffffff', fontSize: 28, fontWeight: '900' },
  casillaBase: { minWidth: 34, height: 30, marginTop: 26, marginRight: 4, borderRadius: 8, borderWidth: 2, borderStyle: 'dashed', borderColor: '#475569', alignItems: 'center', justifyContent: 'center' },
  casillaArg: { minWidth: 56, height: 48, paddingHorizontal: 6, borderRadius: 10, borderWidth: 2, borderStyle: 'dashed', borderColor: '#475569', alignItems: 'center', justifyContent: 'center' },
  casillaActiva: { borderColor: '#ffffff', backgroundColor: 'rgba(255,255,255,0.06)' },
  casillaTxt: { fontSize: 24, fontWeight: '900' },
  casillaTxtChico: { fontSize: 16, fontWeight: '900' },
  fichas: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  ficha: { minWidth: 64, minHeight: 52, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, backgroundColor: '#1b2440' },
  fichaTxt: { fontSize: 20, fontWeight: '900' },
  traducciones: { gap: 6, padding: 10, borderRadius: 16, backgroundColor: '#0B1020' },
  traduccion: { color: '#ffffff', fontSize: 17, fontWeight: '900', textAlign: 'center' },
  sub: { fontSize: 12 },
  // Regla de cálculo
  regla: { height: 150, justifyContent: 'center', borderRadius: 16, backgroundColor: '#0B1020', overflow: 'hidden' },
  reglaMovil: { position: 'absolute', top: 10, height: 64, flexDirection: 'row', borderRadius: 10, backgroundColor: 'rgba(251,191,36,0.14)', borderWidth: 1.5, borderColor: C_EXP },
  reglaFija: { position: 'absolute', bottom: 10, left: 0, right: 0, height: 64, flexDirection: 'row', borderRadius: 10, backgroundColor: 'rgba(34,211,238,0.10)', borderWidth: 1.5, borderColor: C_BASE },
  marca: { alignItems: 'center', justifyContent: 'center', gap: 1 },
  marcaTxt: { color: '#ffffff', fontSize: 15, fontWeight: '900' },
  marcaLog: { color: colors.textMuted, fontSize: 10.5, fontWeight: '800' },
  marcaLinea: { width: 2, height: 12 },
  leyenda: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  flechas: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flecha: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#4f46e5' },
  // Cierre
  propiedad: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  propiedadRegla: { fontSize: 16.5, fontWeight: '900' },
  propiedadDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
});
