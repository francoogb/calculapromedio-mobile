import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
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
 * Escenas de L1 (Números Naturales). La idea central: repartir se relaciona con divisores y
 * MCD; repetir, con múltiplos y MCM. Mecánicas propias: cortar una barra, apagar múltiplos en
 * una criba, fichas que saltan por una recta, armar bolsas y arrastrar problemas a su cajón.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#fbbf24';
const C_ROJO = '#f87171';
const C_OK = '#4ade80';
const C_V = '#a78bfa';
const RM = ReduceMotion.System;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

// ─── Intro: cortar una barra de 12 en trozos iguales ─────────────────────────────────────

const LARGO_BARRA = 12;
const CORTES = [2, 3, 4, 5, 6, 7];
const DIVISORES_12 = [1, 2, 3, 4, 6, 12];
const CELDA_B = 20;
const SEP_B = 2;
const HUECO = 7;

/** Fase Descubrir: un número es divisor de 12 si la barra se corta en trozos iguales sin que sobre. */
export function EscenaNaturalesIntro({ onMeta }: { onMeta: () => void }) {
  const [corte, setCorte] = useState<number | null>(null);
  const [probados, setProbados] = useState<number[]>([]);
  const metaAvisada = useRef(false);
  const hallados = probados.filter((n) => LARGO_BARRA % n === 0);
  const completo = hallados.length === CORTES.filter((n) => LARGO_BARRA % n === 0).length;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const cortar = (n: number) => {
    setCorte(n);
    if (!probados.includes(n)) setProbados([...probados, n]);
  };

  const trozos = corte ? Math.floor(LARGO_BARRA / corte) : 0;
  const sobra = corte ? LARGO_BARRA % corte : 0;

  return (
    <Tarjeta logrado={completo}>
      <View style={styles.barraMarco}>
        <View style={styles.barra}>
          {Array.from({ length: LARGO_BARRA }, (_, i) => {
            const grupo = corte ? Math.floor(i / corte) : 0;
            const sobrante = corte !== null && i >= trozos * corte;
            const color = corte === null ? '#38bdf8' : sobrante ? C_ROJO : grupo % 2 === 0 ? '#22d3ee' : '#0e7490';
            return (
              <Animated.View
                key={i}
                style={[
                  styles.celdaBarra,
                  {
                    backgroundColor: color,
                    transform: [{ translateX: grupo * HUECO }],
                    transitionProperty: ['transform', 'backgroundColor'],
                    transitionDuration: 280,
                    transitionTimingFunction: 'ease-out',
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      <Text style={[styles.estado, corte !== null && { color: sobra === 0 ? '#86efac' : '#fca5a5' }]}>
        {corte === null
          ? 'Elige cada cuántos cuadritos cortar la barra de 12.'
          : sobra === 0
            ? `12 ÷ ${corte} = ${trozos} trozos iguales: ${corte} es divisor de 12.`
            : `12 ÷ ${corte} = ${trozos} trozos y sobran ${sobra}: ${corte} no es divisor de 12.`}
      </Text>

      <View style={styles.cortes}>
        {CORTES.map((n) => {
          const probado = probados.includes(n);
          const exacto = LARGO_BARRA % n === 0;
          const sel = corte === n;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={`Cortar cada ${n}`}
              onPress={() => cortar(n)}
              style={({ pressed }) => [
                styles.corte,
                probado && { borderColor: exacto ? 'rgba(74,222,128,0.6)' : 'rgba(248,113,113,0.5)' },
                sel && styles.corteSel,
                { transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}>
              <Ionicons name="cut-outline" size={13} color={colors.textMuted} />
              <Text style={styles.corteTxt}>{n}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.coleccion}>
        <Text style={styles.coleccionTitulo}>Divisores de 12</Text>
        <View style={styles.coleccionFila}>
          {DIVISORES_12.map((d) => {
            const visto = d === 1 || d === LARGO_BARRA || hallados.includes(d);
            return visto ? (
              <Animated.View key={d} entering={ZoomIn.duration(200).reduceMotion(RM)} style={styles.sello}>
                <Text style={styles.selloTxt}>{d}</Text>
              </Animated.View>
            ) : (
              <View key={d} style={[styles.sello, styles.selloVacio]}>
                <Text style={styles.selloVacioTxt}>?</Text>
              </View>
            );
          })}
        </View>
      </View>
    </Tarjeta>
  );
}

// ─── Paso: criba de los primos hasta 30 ──────────────────────────────────────────────────

const LIMITE_CRIBA = 30;
const NUMEROS = Array.from({ length: LIMITE_CRIBA }, (_, i) => i + 1);

const esPrimo = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
const menorDivisor = (n: number) => {
  for (let d = 2; d < n; d++) if (n % d === 0) return d;
  return n;
};
const multiplosDe = (p: number) => NUMEROS.filter((n) => n > p && n % p === 0);
const COMPUESTOS = NUMEROS.filter((n) => n > 1 && !esPrimo(n));
const PRIMOS = NUMEROS.filter(esPrimo);

/** Tocar un primo apaga sus múltiplos en cascada; al final quedan encendidos solo los primos. */
export function EscenaCriba({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [marcados, setMarcados] = useState<number[]>(acertado ? [2, 3, 5] : []);
  const [aviso, setAviso] = useState<string | null>(null);
  const tachados = new Set(marcados.flatMap(multiplosDe));
  const logrado = COMPUESTOS.every((n) => tachados.has(n));
  const ultimo = marcados.length ? marcados[marcados.length - 1] : 0;
  const encendidos = COMPUESTOS.filter((n) => !tachados.has(n)).length;

  const tocar = (n: number) => {
    if (logrado) return;
    if (n === 1) {
      setAviso('El 1 no es primo ni compuesto: tiene un solo divisor.');
      return;
    }
    setAviso(null);
    if (tachados.has(n) || marcados.includes(n)) return;
    if (!esPrimo(n)) {
      const d = menorDivisor(n);
      onError(`${n} no es primo: también se divide por ${d} (${n} = ${d} × ${n / d}). Toca un número que solo se divida por 1 y por sí mismo.`);
      return;
    }
    const nuevos = [...marcados, n];
    setMarcados(nuevos);
    const apagados = new Set(nuevos.flatMap(multiplosDe));
    if (COMPUESTOS.every((c) => apagados.has(c))) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.criba}>
        {NUMEROS.map((n) => {
          const tachado = tachados.has(n);
          const marcado = marcados.includes(n);
          const primoFinal = logrado && esPrimo(n);
          // Cascada: los múltiplos del último primo se apagan uno tras otro.
          const retraso = tachado && ultimo && n % ultimo === 0 ? (n / ultimo - 2) * 45 : primoFinal ? PRIMOS.indexOf(n) * 40 : 0;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={`${n}${tachado ? ', apagado' : marcado ? ', primo marcado' : ''}`}
              onPress={() => tocar(n)}>
              <Animated.View
                style={[
                  styles.casilla,
                  {
                    backgroundColor: n === 1 ? '#111827' : tachado ? '#0B1020' : marcado || primoFinal ? '#4c1d95' : '#1e293b',
                    borderColor: primoFinal ? 'rgba(74,222,128,0.8)' : marcado ? C_V : tachado ? '#1e293b' : '#334155',
                    opacity: tachado ? 0.4 : 1,
                    transform: [{ scale: tachado ? 0.88 : 1 }],
                    transitionProperty: ['backgroundColor', 'borderColor', 'opacity', 'transform'],
                    transitionDuration: 260,
                    transitionDelay: retraso,
                    transitionTimingFunction: 'ease-out',
                  },
                ]}>
                <Text style={[styles.casillaTxt, n === 1 && { color: '#475569' }, tachado && styles.casillaTachada]}>{n}</Text>
              </Animated.View>
            </Pressable>
          );
        })}
      </View>
      {logrado ? (
        <>
          <Resultado texto={`Primos hasta 30: ${PRIMOS.join(', ')}`} />
          <Text style={styles.estado}>Bastó con apagar los múltiplos de los primeros primos: el resto quedó solo.</Text>
        </>
      ) : (
        <Text style={styles.estado}>
          {marcados.length === 0
            ? 'Toca un número primo: se apagan todos sus múltiplos.'
            : `Quedan ${encendidos} números compuestos encendidos.`}
        </Text>
      )}
      {aviso && <Text style={styles.aviso}>{aviso}</Text>}
    </Tarjeta>
  );
}

// ─── Paso: dos fichas saltan por la recta (MCM) ──────────────────────────────────────────

const FIN_RECTA = 48;
const SALTO_A = 6;
const SALTO_B = 8;
const MCM_AB = 24;
const FICHA = 30;

function Carril({
  salto,
  pos,
  huellas,
  comunes,
  color,
  letra,
}: {
  salto: number;
  pos: number;
  huellas: number[];
  comunes: number[];
  color: string;
  letra: string;
}) {
  const ancho = useSharedValue(0);
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  useEffect(() => {
    if (ancho.get() <= 0) return;
    x.set(withTiming((pos / FIN_RECTA) * ancho.get(), { duration: 320, easing: EASE_IN_OUT, reduceMotion: RM }));
    if (pos > 0) {
      y.set(
        withSequence(
          withTiming(-22, { duration: 160, easing: EASE_OUT, reduceMotion: RM }),
          withTiming(0, { duration: 160, easing: EASE_IN_OUT, reduceMotion: RM })
        )
      );
    }
  }, [pos, ancho, x, y]);

  const estiloFicha = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { translateY: y.get() }] }));

  return (
    <View style={styles.carril}>
      <Text style={[styles.carrilTitulo, { color }]}>
        Ficha {letra} · salta de {salto} en {salto}
      </Text>
      <View
        style={styles.recta}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width - FICHA;
          ancho.set(w);
          x.set((pos / FIN_RECTA) * w);
        }}>
        <View style={styles.rectaZona}>
          <View style={styles.rectaLinea} />
          {huellas.map((h) => {
            const comun = comunes.includes(h);
            return (
              <Animated.View
                key={h}
                entering={FadeIn.duration(200).reduceMotion(RM)}
                style={[styles.huella, { left: `${(h / FIN_RECTA) * 100}%` }]}>
                <View style={[styles.huellaPunto, { backgroundColor: comun ? C_OK : color }, comun && styles.huellaComun]} />
                <Text style={[styles.huellaTxt, { color: comun ? C_OK : colors.textSecondary }]}>{h}</Text>
              </Animated.View>
            );
          })}
        </View>
        <Animated.View style={[styles.fichaSalto, estiloFicha]}>
          <LinearGradient colors={[`${color}`, '#1e293b']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1.4 }} style={styles.fichaSaltoFondo}>
            <Text style={styles.fichaSaltoTxt}>{letra}</Text>
          </LinearGradient>
        </Animated.View>
      </View>
    </View>
  );
}

/** Las fichas saltan de 6 en 6 y de 8 en 8; la primera huella que comparten es el MCM. */
export function EscenaRanas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [posA, setPosA] = useState(acertado ? MCM_AB : 0);
  const [posB, setPosB] = useState(acertado ? MCM_AB : 0);
  const huellasA = Array.from({ length: posA / SALTO_A }, (_, i) => (i + 1) * SALTO_A);
  const huellasB = Array.from({ length: posB / SALTO_B }, (_, i) => (i + 1) * SALTO_B);
  const comunes = huellasA.filter((h) => huellasB.includes(h));
  const logrado = comunes.includes(MCM_AB);

  const saltar = (cual: 'A' | 'B') => {
    if (logrado) return;
    const nuevaA = cual === 'A' ? posA + SALTO_A : posA;
    const nuevaB = cual === 'B' ? posB + SALTO_B : posB;
    if (nuevaA > FIN_RECTA || nuevaB > FIN_RECTA) {
      onError('Esa ficha ya llegó al final de la recta. Haz saltar la otra para que la alcance.');
      return;
    }
    setPosA(nuevaA);
    setPosB(nuevaB);
    const hA = Array.from({ length: nuevaA / SALTO_A }, (_, i) => (i + 1) * SALTO_A);
    const hB = Array.from({ length: nuevaB / SALTO_B }, (_, i) => (i + 1) * SALTO_B);
    if (hA.some((h) => hB.includes(h))) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <Carril salto={SALTO_A} pos={posA} huellas={huellasA} comunes={comunes} color={C_A} letra="A" />
      <Carril salto={SALTO_B} pos={posB} huellas={huellasB} comunes={comunes} color={C_B} letra="B" />
      {logrado ? (
        <Resultado texto={`Primera huella común: 24 = MCM(6, 8). A dio ${MCM_AB / SALTO_A} saltos y B, ${MCM_AB / SALTO_B}.`} />
      ) : (
        <>
          <Text style={styles.estado}>Haz saltar las fichas hasta que pisen el mismo número.</Text>
          <View style={styles.botonesSalto}>
            <BotonSalto texto={`A salta +${SALTO_A}`} color={C_A} onPress={() => saltar('A')} />
            <BotonSalto texto={`B salta +${SALTO_B}`} color={C_B} onPress={() => saltar('B')} />
          </View>
        </>
      )}
    </Tarjeta>
  );
}

function BotonSalto({ texto, color, onPress }: { texto: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.botonSalto,
        { borderColor: `${color}88`, backgroundColor: `${color}16`, transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}>
      <Ionicons name="arrow-redo" size={17} color={color} />
      <Text style={[styles.botonSaltoTxt, { color }]}>{texto}</Text>
    </Pressable>
  );
}

// ─── Paso: armar bolsas iguales (MCD) ────────────────────────────────────────────────────

const PASAJES_A = 12;
const PASAJES_B = 18;
const OPCIONES_BOLSAS = [2, 3, 4, 5, 6, 8, 9];
const MCD_AB = 6;

function Pasaje({ color }: { color: string }) {
  return <View style={[styles.pasaje, { backgroundColor: color }]} />;
}

/** Elige cuántas bolsas armar con 12 pasajes A y 18 pasajes B; lo que sobra queda afuera. */
export function EscenaPaquetes({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [bolsas, setBolsas] = useState<number | null>(acertado ? MCD_AB : null);
  const [logrado, setLogrado] = useState(acertado);
  const porBolsaA = bolsas ? Math.floor(PASAJES_A / bolsas) : 0;
  const porBolsaB = bolsas ? Math.floor(PASAJES_B / bolsas) : 0;
  const sobraA = bolsas ? PASAJES_A % bolsas : 0;
  const sobraB = bolsas ? PASAJES_B % bolsas : 0;

  const comprobar = () => {
    if (!bolsas || logrado) return;
    if (sobraA > 0 || sobraB > 0) {
      const partes = [sobraA > 0 ? `${sobraA} pasaje${sobraA === 1 ? '' : 's'} A` : '', sobraB > 0 ? `${sobraB} pasaje${sobraB === 1 ? '' : 's'} B` : '']
        .filter(Boolean)
        .join(' y ');
      onError(`Con ${bolsas} bolsas sobran ${partes}. Busca un número que reparta exacto los 12 y los 18.`);
      return;
    }
    if (bolsas < MCD_AB) {
      onError(`Con ${bolsas} bolsas no sobra nada, pero se pueden armar más bolsas iguales. Prueba con números más grandes.`);
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.inventario}>
        <View style={styles.inventarioItem}>
          <Pasaje color={C_A} />
          <Text style={[styles.inventarioTxt, { color: C_A }]}>12 pasajes A</Text>
        </View>
        <View style={styles.inventarioItem}>
          <Pasaje color={C_B} />
          <Text style={[styles.inventarioTxt, { color: C_B }]}>18 pasajes B</Text>
        </View>
      </View>

      {bolsas ? (
        <View key={bolsas} style={styles.bolsas}>
          {Array.from({ length: bolsas }, (_, g) => (
            <Animated.View key={g} entering={ZoomIn.duration(200).delay(g * 45).reduceMotion(RM)} style={styles.bolsa}>
              <Ionicons name="bag-handle-outline" size={15} color={colors.textMuted} />
              <View style={styles.bolsaFichas}>
                {Array.from({ length: porBolsaA }, (_, i) => (
                  <Pasaje key={`a${i}`} color={C_A} />
                ))}
                {Array.from({ length: porBolsaB }, (_, i) => (
                  <Pasaje key={`b${i}`} color={C_B} />
                ))}
              </View>
            </Animated.View>
          ))}
        </View>
      ) : (
        <Text style={styles.estado}>Elige cuántas bolsas iguales quieres armar.</Text>
      )}

      {bolsas !== null && (sobraA > 0 || sobraB > 0) && (
        <Animated.View key={`s${bolsas}`} entering={FadeInDown.duration(220).delay(bolsas * 45).reduceMotion(RM)} style={styles.sobran}>
          <Text style={styles.sobranTxt}>Sobran</Text>
          <View style={styles.bolsaFichas}>
            {Array.from({ length: sobraA }, (_, i) => (
              <Pasaje key={`a${i}`} color={C_A} />
            ))}
            {Array.from({ length: sobraB }, (_, i) => (
              <Pasaje key={`b${i}`} color={C_B} />
            ))}
          </View>
        </Animated.View>
      )}

      {bolsas !== null && (
        <Text style={styles.estado}>
          Cada bolsa: {porBolsaA} A y {porBolsaB} B
        </Text>
      )}

      {logrado ? (
        <Resultado texto="MCD(12, 18) = 6 bolsas, cada una con 2 A y 3 B" />
      ) : (
        <>
          <View style={styles.cortes}>
            {OPCIONES_BOLSAS.map((n) => (
              <Pressable
                key={n}
                accessibilityRole="button"
                accessibilityLabel={`Armar ${n} bolsas`}
                onPress={() => setBolsas(n)}
                style={({ pressed }) => [styles.corte, bolsas === n && styles.corteSel, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Text style={styles.corteTxt}>{n}</Text>
              </Pressable>
            ))}
          </View>
          <BotonMarca texto="Este es el máximo" icono="checkmark-done" deshabilitado={bolsas === null} onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: arrastrar cada problema a su cajón ────────────────────────────────────────────

type Cajon = 'mcd' | 'mcm';
type Problema = { id: string; texto: string; cajon: Cajon; pista: string };

const PISTA_MCD = 'Aquí nada se repite en el tiempo: se reparte una cantidad en grupos o trozos iguales. Repartir sin que sobre tiene que ver con divisores.';
const PISTA_MCM = 'Aquí no se reparte nada: algo se repite cada cierto tiempo. Lo que se repite avanza por múltiplos.';

const PROBLEMAS: Problema[] = [
  { id: 'p1', texto: 'Repartir 24 manzanas y 36 peras en canastas iguales, sin que sobre', cajon: 'mcd', pista: PISTA_MCD },
  { id: 'p2', texto: 'Dos alarmas suenan cada 10 y cada 15 minutos', cajon: 'mcm', pista: PISTA_MCM },
  { id: 'p3', texto: 'Cortar cintas de 20 y 30 cm en trozos iguales lo más largos posible', cajon: 'mcd', pista: PISTA_MCD },
  { id: 'p4', texto: 'Dos amigos van al gimnasio cada 4 y cada 6 días', cajon: 'mcm', pista: PISTA_MCM },
  { id: 'p5', texto: 'Dos luces parpadean cada 8 y cada 12 segundos', cajon: 'mcm', pista: PISTA_MCM },
  { id: 'p6', texto: 'La mayor cantidad de grupos iguales con 18 niñas y 12 niños', cajon: 'mcd', pista: PISTA_MCD },
];

const VISIBLES = 2;

type Caja = { x: number; y: number; w: number; h: number };
const dentro = (c: Caja, x: number, y: number) => x >= c.x - 10 && x <= c.x + c.w + 10 && y >= c.y - 10 && y <= c.y + c.h + 10;

function FichaArrastrable({
  problema,
  elegida,
  onTocar,
  onSoltar,
}: {
  problema: Problema;
  elegida: boolean;
  onTocar: (id: string) => void;
  onSoltar: (id: string, x: number, y: number, volver: () => void) => void;
}) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const alzada = useSharedValue(0);

  const volver = () => {
    tx.set(withSpring(0, { duration: 400, dampingRatio: 0.8, reduceMotion: RM }));
    ty.set(withSpring(0, { duration: 400, dampingRatio: 0.8, reduceMotion: RM }));
    alzada.set(withTiming(0, { duration: 150, reduceMotion: RM }));
  };
  const soltarAqui = (x: number, y: number) => onSoltar(problema.id, x, y, volver);
  const tocarAqui = () => onTocar(problema.id);

  const pan = Gesture.Pan()
    .activateAfterLongPress(150)
    .onStart(() => alzada.set(withTiming(1, { duration: 120, reduceMotion: RM })))
    .onUpdate((e) => {
      tx.set(e.translationX);
      ty.set(e.translationY);
    })
    .onEnd((e) => scheduleOnRN(soltarAqui, e.absoluteX, e.absoluteY));
  const tap = Gesture.Tap().onEnd(() => scheduleOnRN(tocarAqui));

  const estilo = useAnimatedStyle(() => ({
    zIndex: alzada.get() > 0 ? 20 : 1,
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: 1 + alzada.get() * 0.05 }],
  }));

  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <Animated.View
        entering={FadeInDown.duration(220).reduceMotion(RM)}
        accessible
        accessibilityRole="button"
        accessibilityLabel={problema.texto}
        accessibilityHint="Tócalo y luego toca el cajón donde va"
        style={[styles.problema, elegida && styles.problemaElegido, estilo]}>
        <Ionicons name="reorder-two" size={18} color={colors.textMuted} />
        <Text style={styles.problemaTxt}>{problema.texto}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

function ZonaCajon({
  refZona,
  titulo,
  subtitulo,
  icono,
  color,
  items,
  activa,
  onPress,
}: {
  refZona: RefObject<View | null>;
  titulo: string;
  subtitulo: string;
  icono: keyof typeof Ionicons.glyphMap;
  color: string;
  items: Problema[];
  activa: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      ref={refZona}
      accessibilityRole="button"
      accessibilityLabel={`Cajón ${titulo}, ${subtitulo}`}
      onPress={onPress}
      style={[styles.cajon, { borderColor: activa ? color : `${color}55`, backgroundColor: `${color}${activa ? '1f' : '0f'}` }]}>
      <View style={styles.cajonCabecera}>
        <Ionicons name={icono} size={17} color={color} />
        <Text style={[styles.cajonTitulo, { color }]}>{titulo}</Text>
      </View>
      <Text style={styles.cajonSub}>{subtitulo}</Text>
      {items.map((p) => (
        <Animated.View key={p.id} entering={ZoomIn.duration(200).reduceMotion(RM)} style={[styles.cajonItem, { borderColor: `${color}55` }]}>
          <Text style={styles.cajonItemTxt} numberOfLines={2}>
            {p.texto}
          </Text>
        </Animated.View>
      ))}
    </Pressable>
  );
}

/** Mantener presionado y arrastrar (o tocar y tocar el cajón) cada problema a MCD o MCM. */
export function EscenaCajones({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ubicados, setUbicados] = useState<string[]>(acertado ? PROBLEMAS.map((p) => p.id) : []);
  const [elegida, setElegida] = useState<string | null>(null);
  const refMcd = useRef<View>(null);
  const refMcm = useRef<View>(null);
  const pendientes = PROBLEMAS.filter((p) => !ubicados.includes(p.id));
  const logrado = pendientes.length === 0;

  const colocar = (id: string, cajon: Cajon): boolean => {
    const p = PROBLEMAS.find((x) => x.id === id);
    if (!p) return false;
    setElegida(null);
    if (p.cajon !== cajon) {
      onError(p.pista);
      return false;
    }
    const nuevos = [...ubicados, id];
    setUbicados(nuevos);
    if (nuevos.length === PROBLEMAS.length) onCompletado();
    return true;
  };

  const soltar = (id: string, x: number, y: number, volver: () => void) => {
    const mcd = refMcd.current;
    const mcm = refMcm.current;
    if (!mcd || !mcm) {
      volver();
      return;
    }
    mcd.measureInWindow((ax, ay, aw, ah) => {
      mcm.measureInWindow((bx, by, bw, bh) => {
        const cajon: Cajon | null = dentro({ x: ax, y: ay, w: aw, h: ah }, x, y)
          ? 'mcd'
          : dentro({ x: bx, y: by, w: bw, h: bh }, x, y)
            ? 'mcm'
            : null;
        if (!cajon || !colocar(id, cajon)) volver();
      });
    });
  };

  const tocarCajon = (cajon: Cajon) => {
    if (elegida) colocar(elegida, cajon);
  };

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={logrado}>
        {logrado ? (
          <Resultado texto="Repartir → MCD · Repetir → MCM" />
        ) : (
          <>
            <Text style={styles.estado}>
              Mantén presionada una tarjeta y arrástrala a su cajón, o tócala y después toca el cajón. Quedan {pendientes.length}.
            </Text>
            <View style={styles.pozo}>
              {pendientes.slice(0, VISIBLES).map((p) => (
                <FichaArrastrable
                  key={p.id}
                  problema={p}
                  elegida={elegida === p.id}
                  onTocar={(id) => setElegida(elegida === id ? null : id)}
                  onSoltar={soltar}
                />
              ))}
            </View>
          </>
        )}
        <View style={styles.cajones}>
          <ZonaCajon
            refZona={refMcd}
            titulo="MCD"
            subtitulo="repartir"
            icono="cut-outline"
            color={C_A}
            items={PROBLEMAS.filter((p) => p.cajon === 'mcd' && ubicados.includes(p.id))}
            activa={elegida !== null}
            onPress={() => tocarCajon('mcd')}
          />
          <ZonaCajon
            refZona={refMcm}
            titulo="MCM"
            subtitulo="repetir"
            icono="repeat-outline"
            color={C_B}
            items={PROBLEMAS.filter((p) => p.cajon === 'mcm' && ubicados.includes(p.id))}
            activa={elegida !== null}
            onPress={() => tocarCajon('mcm')}
          />
        </View>
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  {
    titulo: 'Repartir',
    icono: 'cut-outline' as const,
    regla: 'Divisores → MCD',
    detalle: 'El mayor número que divide exacto a los dos. Nunca es mayor que ellos.',
    ejemplo: 'MCD(12, 18) = 6',
    color: C_A,
  },
  {
    titulo: 'Repetir',
    icono: 'repeat-outline' as const,
    regla: 'Múltiplos → MCM',
    detalle: 'El primer número que está en las dos listas de múltiplos. Nunca es menor que ellos.',
    ejemplo: 'MCM(6, 8) = 24',
    color: C_B,
  },
];

/** Gráfico de cierre de L1: las dos preguntas que deciden entre MCD y MCM. */
export function GraficoNaturalesAnimado() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.titulo}
          entering={FadeInDown.springify(420).dampingRatio(0.85).delay(i * 220).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}55` }]}>
          <View style={[styles.reglaIcono, { backgroundColor: `${r.color}22` }]}>
            <Ionicons name={r.icono} size={22} color={r.color} />
          </View>
          <View style={styles.reglaTextos}>
            <Text style={[styles.reglaTitulo, { color: r.color }]}>
              {r.titulo} · {r.regla}
            </Text>
            <Text style={styles.reglaDetalle}>{r.detalle}</Text>
            <Text style={[styles.reglaEjemplo, { color: r.color }]}>{r.ejemplo}</Text>
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  contenedor: { width: '100%', gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  // Barra
  barraMarco: { alignItems: 'center', paddingVertical: 14, borderRadius: 16, backgroundColor: '#0B1020' },
  barra: { width: LARGO_BARRA * (CELDA_B + SEP_B) + 5 * HUECO, flexDirection: 'row', gap: SEP_B },
  celdaBarra: {
    width: CELDA_B,
    height: 30,
    borderRadius: 5,
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.35)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.4)',
  },
  cortes: { flexDirection: 'row', gap: 6 },
  corte: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#0B1020',
  },
  corteSel: { borderColor: '#ffffff', backgroundColor: 'rgba(124,58,237,0.25)' },
  corteTxt: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  coleccion: { gap: 6 },
  coleccionTitulo: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  coleccionFila: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  sello: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(74,222,128,0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(74,222,128,0.6)',
  },
  selloTxt: { color: '#bbf7d0', fontSize: 15, fontWeight: '900' },
  selloVacio: { backgroundColor: '#0B1020', borderColor: '#334155', borderStyle: 'dashed' },
  selloVacioTxt: { color: '#475569', fontSize: 15, fontWeight: '900' },
  // Criba
  criba: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  casilla: { width: 44, height: 44, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  casillaTxt: { color: '#ffffff', fontSize: 16, fontWeight: '900', fontVariant: ['tabular-nums'] },
  casillaTachada: { textDecorationLine: 'line-through', color: '#64748b' },
  // Recta
  carril: { gap: 4 },
  carrilTitulo: { fontSize: 13, fontWeight: '900' },
  recta: { height: 76, justifyContent: 'flex-end', borderRadius: 14, backgroundColor: '#0B1020', paddingBottom: 6 },
  rectaZona: { marginHorizontal: FICHA / 2, height: 30 },
  rectaLinea: { position: 'absolute', left: 0, right: 0, top: 5, height: 3, borderRadius: 2, backgroundColor: '#334155' },
  huella: { position: 'absolute', top: 0, width: 26, marginLeft: -13, alignItems: 'center' },
  huellaPunto: { width: 12, height: 12, borderRadius: 6 },
  huellaComun: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#ffffff' },
  huellaTxt: { fontSize: 11, fontWeight: '800', fontVariant: ['tabular-nums'] },
  fichaSalto: { position: 'absolute', left: 0, top: 6, width: FICHA, height: FICHA, borderRadius: FICHA / 2, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)' },
  fichaSaltoFondo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fichaSaltoTxt: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
  botonesSalto: { flexDirection: 'row', gap: 10 },
  botonSalto: {
    flex: 1,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  botonSaltoTxt: { fontSize: 15, fontWeight: '900' },
  // Bolsas
  inventario: { flexDirection: 'row', justifyContent: 'center', gap: 18 },
  inventarioItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  inventarioTxt: { fontSize: 14, fontWeight: '900' },
  pasaje: { width: 10, height: 15, borderRadius: 3, borderBottomWidth: 2, borderBottomColor: 'rgba(0,0,0,0.35)' },
  bolsas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  bolsa: {
    width: 72,
    minHeight: 62,
    alignItems: 'center',
    gap: 4,
    padding: 6,
    borderRadius: 12,
    backgroundColor: '#0B1020',
    borderWidth: 1,
    borderColor: '#334155',
  },
  bolsaFichas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 3 },
  sobran: {
    alignItems: 'center',
    gap: 5,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(248,113,113,0.6)',
    backgroundColor: 'rgba(248,113,113,0.08)',
  },
  sobranTxt: { color: '#fca5a5', fontSize: 12, fontWeight: '900' },
  // Cajones
  pozo: { gap: 8, zIndex: 2 },
  problema: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#3b4a6b',
    backgroundColor: '#1b2440',
  },
  problemaElegido: { borderColor: '#ffffff' },
  problemaTxt: { flex: 1, color: '#ffffff', fontSize: 14, fontWeight: '800' },
  cajones: { flexDirection: 'row', gap: 10, zIndex: 1 },
  cajon: { flex: 1, minHeight: 120, gap: 6, padding: 10, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed' },
  cajonCabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  cajonTitulo: { fontSize: 17, fontWeight: '900' },
  cajonSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cajonItem: { padding: 6, borderRadius: 10, borderWidth: 1, backgroundColor: '#0B1020' },
  cajonItemTxt: { color: '#e2e8f0', fontSize: 11.5, fontWeight: '700' },
  // Cierre
  regla: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1, backgroundColor: '#0B1020' },
  reglaIcono: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  reglaTextos: { flex: 1, gap: 3 },
  reglaTitulo: { fontSize: 15, fontWeight: '900' },
  reglaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  reglaEjemplo: { fontSize: 14, fontWeight: '900' },
});
