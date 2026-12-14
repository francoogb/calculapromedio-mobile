import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  SlideInDown,
  StretchInX,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L3 (Números Racionales). Una fracción es una parte de un entero, y para comparar o
 * sumar hacen falta piezas del mismo tamaño. Mecánicas propias: doblar una tira de papel, marcar
 * vasos, romper piezas, elegir grupos de un total y servir vasos desde una jarra.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_B = '#a78bfa';
const C_AMB = '#fbbf24';
const RM = ReduceMotion.System;
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

function Chip({ texto, sel, onPress, accesible }: { texto: string; sel: boolean; onPress: () => void; accesible?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accesible ?? texto}
      accessibilityState={{ selected: sel }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, sel && styles.chipSel, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <Text style={styles.chipTxt}>{texto}</Text>
    </Pressable>
  );
}

// ─── Intro: doblar una tira de papel ─────────────────────────────────────────────────────

const PARTES_INTRO = [2, 4, 8];

/** Fase Descubrir: al doblar, la parte pintada no cambia de tamaño: 1/2 = 2/4 = 4/8. */
export function EscenaRacionalesIntro({ onMeta }: { onMeta: () => void }) {
  const [nivel, setNivel] = useState(0);
  const metaAvisada = useRef(false);
  const partes = PARTES_INTRO[nivel];
  const completo = nivel === PARTES_INTRO.length - 1;
  const pliegue = useSharedValue(1);

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  const doblar = () => {
    if (completo) return;
    pliegue.set(
      withSequence(
        withTiming(0.5, { duration: 180, easing: EASE_IN_OUT, reduceMotion: RM }),
        withTiming(1, { duration: 220, easing: EASE_IN_OUT, reduceMotion: RM })
      )
    );
    setNivel(nivel + 1);
  };

  const estiloTira = useAnimatedStyle(() => ({ transform: [{ scaleX: pliegue.get() }] }));

  return (
    <Tarjeta logrado={completo}>
      <Text style={styles.fraccionGrande}>
        {partes / 2}/{partes}
      </Text>
      <View style={styles.tiraMarco}>
        <Animated.View style={[styles.tira, { transformOrigin: 'left' }, estiloTira]}>
          <LinearGradient colors={['#a5f3fc', '#0891b2']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.tiraPintada} />
          {Array.from({ length: partes - 1 }, (_, i) => (
            <Animated.View
              key={`${partes}-${i}`}
              entering={FadeIn.duration(220).delay(200).reduceMotion(RM)}
              style={[styles.pliegue, { left: `${((i + 1) / partes) * 100}%` }]}
            />
          ))}
        </Animated.View>
      </View>
      <View style={styles.equivalencias}>
        {PARTES_INTRO.slice(0, nivel + 1).map((p, i) => (
          <Animated.View key={p} entering={ZoomIn.duration(200).delay(i === nivel ? 260 : 0).reduceMotion(RM)} style={styles.equivalencia}>
            <Text style={styles.equivalenciaTxt}>
              {p / 2}/{p}
            </Text>
            {i < nivel && <Text style={styles.igual}>=</Text>}
          </Animated.View>
        ))}
      </View>
      {completo ? (
        <Text style={[styles.estado, { color: '#86efac' }]}>
          Cada doblez duplica las partes y las partes pintadas: la porción no cambió.
        </Text>
      ) : (
        <BotonMarca texto="Doblar por la mitad" icono="albums-outline" onPress={doblar} />
      )}
    </Tarjeta>
  );
}

// ─── Paso: comparar con vasos marcados ───────────────────────────────────────────────────

const ALTO_VASO = 150;
const VASO_A = { num: 3, den: 4 };
const VASO_B = { num: 2, den: 3 };
const MARCAS = [4, 6, 8, 12];

function Vaso({ num, den, marcas, color, letra }: { num: number; den: number; marcas: number; color: string; letra: string }) {
  const nivel = num / den;
  const exacto = (num * marcas) % den === 0;
  return (
    <View style={styles.vasoColumna}>
      <Text style={[styles.vasoTitulo, { color }]}>
        Vaso {letra} · {num}/{den}
      </Text>
      <View style={styles.vaso}>
        <Animated.View
          style={[
            styles.liquido,
            {
              height: nivel * ALTO_VASO,
              backgroundColor: `${color}cc`,
            },
          ]}
        />
        {Array.from({ length: marcas - 1 }, (_, i) => (
          <Animated.View
            key={`${marcas}-${i}`}
            entering={FadeIn.duration(160).delay(i * 25).reduceMotion(RM)}
            style={[styles.marca, { bottom: ((i + 1) / marcas) * ALTO_VASO }]}
          />
        ))}
      </View>
      <Text style={[styles.vasoLectura, { color: exacto ? '#ffffff' : '#fca5a5' }]}>
        {exacto ? `${(num * marcas) / den}/${marcas}` : 'no calza'}
      </Text>
    </View>
  );
}

/** 3/4 o 2/3: con marcas comunes (doceavos) se ve que 9/12 > 8/12. */
export function EscenaVasos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [marcas, setMarcas] = useState<number | null>(acertado ? 12 : null);
  const [logrado, setLogrado] = useState(acertado);
  const ambos =
    marcas !== null && (VASO_A.num * marcas) % VASO_A.den === 0 && (VASO_B.num * marcas) % VASO_B.den === 0;

  const elegir = (letra: 'A' | 'B') => {
    if (logrado || !ambos) return;
    if (letra === 'B') {
      onError('Con las mismas marcas, cuenta cuántas llena cada vaso. Gana el que llega a más marcas.');
      return;
    }
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.vasos}>
        <Vaso {...VASO_A} marcas={marcas ?? VASO_A.den} color={C_A} letra="A" />
        <Vaso {...VASO_B} marcas={marcas ?? VASO_B.den} color={C_B} letra="B" />
      </View>
      {logrado ? (
        <Resultado texto="3/4 = 9/12 y 2/3 = 8/12: el vaso A tiene más" />
      ) : (
        <>
          <Text style={styles.estado}>
            {marcas === null
              ? 'Cada vaso tiene marcas distintas. Elige marcas iguales para los dos.'
              : ambos
                ? '¡Las dos medidas calzan con las marcas! ¿Cuál tiene más?'
                : `Con ${marcas} marcas no calzan los dos vasos. Prueba otra cantidad.`}
          </Text>
          <View style={styles.chips}>
            {MARCAS.map((m) => (
              <Chip key={m} texto={String(m)} sel={marcas === m} accesible={`${m} marcas`} onPress={() => setMarcas(m)} />
            ))}
          </View>
          {ambos && (
            <Animated.View entering={FadeIn.duration(200).reduceMotion(RM)} style={styles.fila}>
              <BotonOpcion texto="A tiene más" color={C_A} onPress={() => elegir('A')} />
              <BotonOpcion texto="B tiene más" color={C_B} onPress={() => elegir('B')} />
            </Animated.View>
          )}
        </>
      )}
    </Tarjeta>
  );
}

function BotonOpcion({ texto, color, onPress }: { texto: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.opcion, { borderColor: `${color}88`, backgroundColor: `${color}16`, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <Text style={[styles.opcionTxt, { color }]}>{texto}</Text>
    </Pressable>
  );
}

// ─── Paso: romper piezas para sumar 1/2 + 1/3 ────────────────────────────────────────────

const TAMANOS = [
  { n: 4, nombre: 'cuartos' },
  { n: 5, nombre: 'quintos' },
  { n: 6, nombre: 'sextos' },
];
type Pieza = { den: number; color: string; nombre: string };
const PIEZAS: Pieza[] = [
  { den: 2, color: C_A, nombre: 'medio' },
  { den: 3, color: C_B, nombre: 'tercio' },
];

/** 1/2 + 1/3: no es 2/5 (eso es menos que 1/2). Al romper ambas en sextos: 3/6 + 2/6 = 5/6. */
export function EscenaRomperPiezas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [tamano, setTamano] = useState<number | null>(acertado ? 6 : null);
  const [rotas, setRotas] = useState<(number | null)[]>(acertado ? [6, 6] : [null, null]);
  const logrado = rotas[0] !== null && rotas[0] === rotas[1];

  const romper = (i: number) => {
    if (logrado) return;
    if (tamano === null) {
      onError('Primero elige en qué tamaño romper las piezas.');
      return;
    }
    const p = PIEZAS[i];
    const nombreT = TAMANOS.find((t) => t.n === tamano)?.nombre ?? '';
    if (tamano % p.den !== 0) {
      onError(`Un ${p.nombre} no se arma exacto con ${nombreT}: ${tamano} no se reparte en ${p.den} partes iguales. Busca un tamaño que sirva para las dos piezas.`);
      return;
    }
    const nuevas = rotas.map((r, j) => (j === i ? tamano : r));
    setRotas(nuevas);
    if (nuevas[0] !== null && nuevas[0] === nuevas[1]) onCompletado();
  };

  const totalSextos = logrado && rotas[0] ? rotas[0] / 2 + rotas[0] / 3 : 0;

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.trampa}>
        <Text style={styles.trampaTitulo}>¿1/2 + 1/3 = 2/5?</Text>
        <View style={styles.barraComparar}>
          <View style={[styles.barraTrozo, { width: '50%', backgroundColor: `${C_A}55` }]} />
        </View>
        <View style={styles.barraComparar}>
          <View style={[styles.barraTrozo, styles.barraFalsa, { width: '40%' }]} />
        </View>
        <Text style={styles.trampaTxt}>2/5 (abajo) es menos que 1/2 sola (arriba): sumar arriba con arriba y abajo con abajo no funciona.</Text>
      </View>

      <View style={styles.barraSuma}>
        {PIEZAS.map((p, i) => {
          const r = rotas[i];
          const trozos = r ? r / p.den : 1;
          return (
            <Pressable
              key={p.den}
              accessibilityRole="button"
              accessibilityLabel={`Romper el ${p.nombre}`}
              onPress={() => romper(i)}
              style={{ width: `${(1 / p.den) * 100}%`, flexDirection: 'row' }}>
              {Array.from({ length: trozos }, (_, k) => (
                <Animated.View
                  key={`${r}-${k}`}
                  entering={r ? ZoomIn.duration(180).delay(k * 60).reduceMotion(RM) : undefined}
                  style={[styles.trozo, { flex: 1, backgroundColor: p.color }]}>
                  <Text style={styles.trozoTxt}>{r ? `1/${r}` : `1/${p.den}`}</Text>
                </Animated.View>
              ))}
            </Pressable>
          );
        })}
      </View>

      {logrado && rotas[0] ? (
        <Resultado texto={`${rotas[0] / 2}/${rotas[0]} + ${rotas[0] / 3}/${rotas[0]} = ${totalSextos}/${rotas[0]}`} />
      ) : (
        <>
          <Text style={styles.estado}>
            {rotas[0] !== null && rotas[1] !== null
              ? 'Las piezas quedaron de tamaños distintos. Rómpelas en el mismo tamaño.'
              : 'Elige un tamaño y toca cada pieza para romperla en piezas más chicas.'}
          </Text>
          <View style={styles.chips}>
            {TAMANOS.map((t) => (
              <Chip key={t.n} texto={t.nombre} sel={tamano === t.n} onPress={() => setTamano(t.n)} />
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: 2/5 de 30 (separar en grupos y elegir) ────────────────────────────────────────

const TOTAL_GRUPOS = 30;
const DIVISIONES = [2, 3, 5, 6];
const DEN_META = 5;
const NUM_META = 2;

/** 2/5 de 30: separar los 30 en 5 grupos iguales y tomar 2 de ellos (12). */
export function EscenaFraccionDe({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [grupos, setGrupos] = useState<number | null>(acertado ? DEN_META : null);
  const [elegidos, setElegidos] = useState<number[]>(acertado ? [0, 1] : []);
  const logrado = grupos === DEN_META && elegidos.length === NUM_META;
  const porGrupo = grupos ? TOTAL_GRUPOS / grupos : TOTAL_GRUPOS;

  const dividir = (n: number) => {
    if (logrado) return;
    setGrupos(n);
    setElegidos([]);
  };

  const tocarGrupo = (g: number) => {
    if (logrado || grupos === null) return;
    if (grupos !== DEN_META) {
      onError(`El denominador dice en cuántas partes iguales se separa el total. Con ${grupos} grupos estarías calculando una parte de ${grupos}, no de ${DEN_META}.`);
      return;
    }
    const nuevos = elegidos.includes(g) ? elegidos.filter((x) => x !== g) : [...elegidos, g];
    if (nuevos.length > NUM_META) {
      onError(`El numerador dice cuántos grupos tomar: son ${NUM_META}, no ${nuevos.length}.`);
      return;
    }
    setElegidos(nuevos);
    if (nuevos.length === NUM_META) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.fraccionGrande}>
        2/5 de 30 = <Text style={{ color: logrado ? '#86efac' : colors.textMuted }}>{logrado ? '12' : '?'}</Text>
      </Text>
      <View key={grupos ?? 0} style={styles.grupos}>
        {Array.from({ length: grupos ?? 1 }, (_, g) => {
          const sel = elegidos.includes(g);
          return (
            <Animated.View key={g} entering={SlideInDown.duration(240).delay(g * 50).reduceMotion(RM)}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Grupo ${g + 1} de ${porGrupo}`}
                accessibilityState={{ selected: sel }}
                onPress={() => tocarGrupo(g)}
                style={[styles.grupo, sel && styles.grupoSel]}>
                {Array.from({ length: porGrupo }, (_, k) => (
                  <View key={k} style={[styles.persona, { backgroundColor: sel ? C_AMB : '#475569' }]} />
                ))}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
      {logrado ? (
        <Resultado texto="30 ÷ 5 = 6 por grupo; 2 grupos = 12" />
      ) : (
        <>
          <Text style={styles.estado}>
            {grupos === null
              ? 'Separa a los 30 alumnos en grupos iguales.'
              : `${grupos} grupos de ${porGrupo}. Toca los grupos que quieres tomar.`}
          </Text>
          <View style={styles.chips}>
            {DIVISIONES.map((n) => (
              <Chip key={n} texto={`${n} grupos`} sel={grupos === n} onPress={() => dividir(n)} />
            ))}
          </View>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: 2 ÷ 1/3 (¿cuántos vasos caben?) ───────────────────────────────────────────────

const LITROS = 2;
const VASO_DEN = 3;
const VASOS_TOTAL = LITROS * VASO_DEN;
const ALTO_JARRA = 168;

/** Servir vasos de 1/3 de litro desde una jarra de 2 litros: caben 6. */
export function EscenaJarra({ acertado, onCompletado }: PropsEscenaPaso) {
  const [servidos, setServidos] = useState(acertado ? VASOS_TOTAL : 0);
  const logrado = servidos === VASOS_TOTAL;
  const restante = (VASOS_TOTAL - servidos) / VASOS_TOTAL;

  const servir = () => {
    if (logrado) return;
    const n = servidos + 1;
    setServidos(n);
    if (n === VASOS_TOTAL) onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.jarraFila}>
        <View style={styles.jarra}>
          <Animated.View
            style={[
              styles.jarraLiquido,
              {
                height: restante * ALTO_JARRA,
                transitionProperty: 'height',
                transitionDuration: 320,
                transitionTimingFunction: 'ease-out',
              },
            ]}
          />
          {Array.from({ length: VASOS_TOTAL - 1 }, (_, i) => (
            <View key={i} style={[styles.marcaJarra, { bottom: ((i + 1) / VASOS_TOTAL) * ALTO_JARRA }, (i + 1) % VASO_DEN === 0 && styles.marcaLitro]} />
          ))}
          <Text style={styles.jarraTxt}>{LITROS} L</Text>
        </View>
        <View style={styles.vasitos}>
          {Array.from({ length: servidos }, (_, i) => (
            <Animated.View key={i} entering={SlideInDown.duration(260).reduceMotion(RM)} style={styles.vasito}>
              <View style={styles.vasitoLiquido} />
              <Text style={styles.vasitoTxt}>1/3</Text>
            </Animated.View>
          ))}
        </View>
      </View>
      <Text style={styles.contador}>
        Vasos servidos: <Text style={{ color: C_AMB }}>{servidos}</Text>
      </Text>
      {logrado ? (
        <Resultado texto="2 ÷ 1/3 = 6: en cada litro caben 3 vasos, en 2 litros caben 2 · 3" />
      ) : (
        <BotonMarca texto="Servir un vaso de 1/3 L" icono="water-outline" onPress={servir} />
      )}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS = [
  { titulo: 'Comparar y sumar', regla: 'Primero piezas del mismo tamaño (denominador común).', ejemplo: '1/2 + 1/3 = 3/6 + 2/6 = 5/6', color: C_A },
  { titulo: 'Fracción de un total', regla: 'Divide por el denominador y multiplica por el numerador.', ejemplo: '2/5 de 30 = 30 ÷ 5 · 2 = 12', color: C_AMB },
  { titulo: 'Dividir', regla: '¿Cuántas veces cabe? Multiplica por el inverso.', ejemplo: '2 ÷ 1/3 = 2 · 3 = 6', color: C_B },
];

/** Gráfico de cierre de L3: tres reglas que se estiran como tiras de papel. */
export function GraficoRacionalesReglas() {
  return (
    <View style={styles.contenedor}>
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.titulo}
          entering={StretchInX.duration(360).delay(i * 180).reduceMotion(RM)}
          style={[styles.regla, { borderColor: `${r.color}55` }]}>
          <View style={styles.reglaCabecera}>
            <Ionicons name="ellipse" size={9} color={r.color} />
            <Text style={[styles.reglaTitulo, { color: r.color }]}>{r.titulo}</Text>
          </View>
          <Text style={styles.reglaTexto}>{r.regla}</Text>
          <Text style={[styles.reglaEjemplo, { color: r.color }]}>{r.ejemplo}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  fila: { flexDirection: 'row', gap: 10 },
  fraccionGrande: { color: '#ffffff', fontSize: 28, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#0B1020',
  },
  chipSel: { borderColor: '#ffffff', backgroundColor: 'rgba(124,58,237,0.25)' },
  chipTxt: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
  // Tira
  tiraMarco: { padding: 12, borderRadius: 16, backgroundColor: '#0B1020' },
  tira: {
    height: 64,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    overflow: 'hidden',
    borderBottomWidth: 4,
    borderBottomColor: '#94a3b8',
  },
  tiraPintada: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%' },
  pliegue: { position: 'absolute', top: 0, bottom: 0, width: 2, marginLeft: -1, backgroundColor: 'rgba(15,23,42,0.45)' },
  equivalencias: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  equivalencia: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  equivalenciaTxt: { color: C_A, fontSize: 20, fontWeight: '900' },
  igual: { color: colors.textMuted, fontSize: 20, fontWeight: '900' },
  // Vasos
  vasos: { flexDirection: 'row', justifyContent: 'center', gap: 28, paddingVertical: 8, borderRadius: 16, backgroundColor: '#0B1020' },
  vasoColumna: { alignItems: 'center', gap: 6 },
  vasoTitulo: { fontSize: 14, fontWeight: '900' },
  vaso: {
    width: 78,
    height: ALTO_VASO,
    borderWidth: 2.5,
    borderTopWidth: 0,
    borderColor: '#cbd5e1',
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    overflow: 'hidden',
  },
  liquido: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  marca: { position: 'absolute', left: 0, width: 22, height: 2, backgroundColor: '#ffffff' },
  vasoLectura: { fontSize: 18, fontWeight: '900' },
  opcion: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1.5 },
  opcionTxt: { fontSize: 15, fontWeight: '900' },
  // Piezas
  trampa: { gap: 6, padding: 10, borderRadius: 14, backgroundColor: 'rgba(248,113,113,0.08)', borderWidth: 1, borderColor: 'rgba(248,113,113,0.35)' },
  trampaTitulo: { color: '#fca5a5', fontSize: 15, fontWeight: '900', textAlign: 'center' },
  trampaTxt: { color: '#fecaca', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  barraComparar: { height: 14, borderRadius: 4, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraTrozo: { height: '100%' },
  barraFalsa: { backgroundColor: 'rgba(248,113,113,0.5)' },
  barraSuma: {
    height: 58,
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#475569',
    overflow: 'hidden',
  },
  trozo: {
    marginRight: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.3)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.45)',
  },
  trozoTxt: { color: '#0f172a', fontSize: 12.5, fontWeight: '900' },
  // Grupos
  grupos: { gap: 6, alignItems: 'center' },
  grupo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
    maxWidth: 300,
    minHeight: 34,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#0B1020',
  },
  grupoSel: { borderColor: C_AMB, backgroundColor: 'rgba(251,191,36,0.12)' },
  persona: { width: 13, height: 13, borderRadius: 7 },
  // Jarra
  jarraFila: { flexDirection: 'row', gap: 14, alignItems: 'flex-end', padding: 12, borderRadius: 16, backgroundColor: '#0B1020' },
  jarra: {
    width: 86,
    height: ALTO_JARRA,
    borderWidth: 2.5,
    borderTopWidth: 0,
    borderColor: '#cbd5e1',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
  },
  jarraLiquido: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(251,146,60,0.85)' },
  marcaJarra: { position: 'absolute', left: 0, width: 14, height: 2, backgroundColor: '#e2e8f0' },
  marcaLitro: { width: 28 },
  jarraTxt: { position: 'absolute', top: 6, color: '#ffffff', fontSize: 14, fontWeight: '900' },
  vasitos: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-end', gap: 6 },
  vasito: {
    width: 40,
    height: 48,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#cbd5e1',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  vasitoLiquido: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '80%', backgroundColor: 'rgba(251,146,60,0.85)' },
  vasitoTxt: { color: '#ffffff', fontSize: 11, fontWeight: '900', marginBottom: 4 },
  contador: { color: colors.textSecondary, fontSize: 16, fontWeight: '900', textAlign: 'center' },
  // Cierre
  regla: { gap: 3, padding: 12, borderRadius: 16, borderWidth: 1, backgroundColor: '#0B1020' },
  reglaCabecera: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reglaTitulo: { fontSize: 15, fontWeight: '900' },
  reglaTexto: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  reglaEjemplo: { fontSize: 15, fontWeight: '900' },
});
