import { Fragment, useEffect, useRef, useState, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { useBloqueoScroll } from '@/components/actividad/bloqueo-scroll';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L29 · Conceptos básicos de probabilidad: «La kermés del curso».
 * - Intro: dos ruletas con 1 premio entre 4 sectores; en la «trucha» el premio ocupa la mitad. Al girarlas
 *   se descubre que contar casos solo sirve si todos tienen la misma posibilidad.
 * - Paso 1: árbol de dos monedas que se abre nudo por nudo; sus hojas forman Ω y se marca un evento.
 * - Paso 2: tómbola que se arma arrastrando bolitas hasta lograr P(dorada) = 1/3 (el total cuenta todas).
 * - Paso 3: probabilímetro de 0 a 1 donde se ubican eventos de un dado (imposible, seguro y entremedio).
 */

const colors = Colors.dark;
const C_ORO = '#fbbf24';
const C_PLATA = '#cbd5e1';
const C_AZUL = '#38bdf8';
const C_VIOLET = '#a78bfa';
const C_OK = '#4ade80';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);

function useAncho() {
  const [ancho, setAncho] = useState(0);
  return [ancho, (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)] as const;
}

type Caja = { x: number; y: number; w: number; h: number };
const dentro = (c: Caja, x: number, y: number, margen = 8) =>
  x >= c.x - margen && x <= c.x + c.w + margen && y >= c.y - margen && y <= c.y + c.h + margen;

/** Mide en ventana cada zona y devuelve el índice de la que contiene el punto (o −1). */
function zonaBajo(refs: RefObject<View | null>[], x: number, y: number, listo: (i: number) => void) {
  let pendientes = refs.length;
  let hallada = -1;
  const cerrar = () => {
    pendientes -= 1;
    if (pendientes === 0) listo(hallada);
  };
  refs.forEach((r, i) => {
    const v = r.current;
    if (!v) {
      cerrar();
      return;
    }
    v.measureInWindow((zx, zy, zw, zh) => {
      if (hallada < 0 && dentro({ x: zx, y: zy, w: zw, h: zh }, x, y)) hallada = i;
      cerrar();
    });
  });
}

// ─── Intro: dos ruletas ──────────────────────────────────────────────────────────────────

type Sector = { a0: number; a1: number; premio?: boolean };
const RULETA_PAREJA: Sector[] = [{ a0: 0, a1: 90, premio: true }, { a0: 90, a1: 180 }, { a0: 180, a1: 270 }, { a0: 270, a1: 360 }];
const RULETA_TRUCHA: Sector[] = [{ a0: 0, a1: 180, premio: true }, { a0: 180, a1: 240 }, { a0: 240, a1: 300 }, { a0: 300, a1: 360 }];
const GIROS_META = 40;
const TANDA = 10;
/** Premios por tanda de 10 giros: simulación con la frecuencia esperada (1/4 y 1/2). */
const PREMIOS_PAREJA = [2, 3, 2, 3];
const PREMIOS_TRUCHA = [5, 5, 5, 5];

const punto = (cx: number, cy: number, r: number, a: number) => {
  const rad = (a * Math.PI) / 180;
  return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
};
function arco(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p0 = punto(cx, cy, r, a0);
  const p1 = punto(cx, cy, r, a1);
  return `M ${cx} ${cy} L ${p0.x} ${p0.y} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1.x} ${p1.y} Z`;
}

/** Ángulo donde se detiene la aguja: dentro del sector premiado o de uno de los otros. */
function anguloDe(sectores: Sector[], premio: boolean) {
  const opciones = sectores.filter((s) => !!s.premio === premio);
  const s = opciones[Math.floor(Math.random() * opciones.length)] ?? sectores[0];
  return s.a0 + 12 + Math.random() * (s.a1 - s.a0 - 24);
}

function Ruleta({ nombre, sectores, premios, giros, giro }: { nombre: string; sectores: Sector[]; premios: number; giros: number; giro: number }) {
  const T = 128;
  const c = T / 2;
  const r = c - 4;
  const aguja = useSharedValue(0);
  useEffect(() => {
    if (giro === 0) return;
    aguja.set(withTiming(giro, { duration: 900, easing: EASE, reduceMotion: RM }));
  }, [giro, aguja]);
  const estiloAguja = useAnimatedStyle(() => ({ transform: [{ rotate: `${aguja.get()}deg` }] }));
  const fraccion = giros > 0 ? premios / giros : 0;

  return (
    <View style={styles.ruletaCol}>
      <Text style={styles.ruletaNombre}>{nombre}</Text>
      <View style={{ width: T, height: T }} accessibilityLabel={`${nombre}: premio ${premios} de ${giros} giros`}>
        <Svg width={T} height={T}>
          {sectores.map((s, i) => (
            <Path key={i} d={arco(c, c, r, s.a0, s.a1)} fill={s.premio ? '#b45309' : i % 2 ? '#1e293b' : '#273449'} stroke={LIENZO} strokeWidth={2} />
          ))}
          {sectores.map((s, i) => {
            const p = punto(c, c, r * 0.62, (s.a0 + s.a1) / 2);
            return (
              <SvgText key={`t${i}`} x={p.x} y={p.y + 5} fill={s.premio ? '#fef3c7' : '#94a3b8'} fontSize={s.premio ? 16 : 12} fontWeight="900" textAnchor="middle">
                {s.premio ? '★' : String(i + 1)}
              </SvgText>
            );
          })}
          <Circle cx={c} cy={c} r={7} fill="#e2e8f0" />
        </Svg>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, estiloAguja]}>
          <View style={[styles.aguja, { left: c - 2, top: 10, height: c - 10 }]} />
        </Animated.View>
      </View>
      <Text style={styles.ruletaCuenta}>
        Premio: <Text style={{ color: C_ORO }}>{premios}</Text> de {giros}
      </Text>
      <View style={styles.barra}>
        <View style={[styles.barraRelleno, { width: `${Math.round(fraccion * 100)}%` }]} />
      </View>
    </View>
  );
}

export function EscenaProbabilidadIntro({ onMeta }: { onMeta: () => void }) {
  const [tandas, setTandas] = useState(0);
  const [premiosP, setPremiosP] = useState(0);
  const [premiosT, setPremiosT] = useState(0);
  const [giroP, setGiroP] = useState(0);
  const [giroT, setGiroT] = useState(0);
  const giros = tandas * TANDA;
  const listo = giros >= GIROS_META;

  const girar = () => {
    if (listo) return;
    const pp = PREMIOS_PAREJA[tandas] ?? 2;
    const pt = PREMIOS_TRUCHA[tandas] ?? 5;
    // El último giro de la tanda decide dónde queda la aguja.
    const ultimoP = Math.random() < pp / TANDA;
    const ultimoT = Math.random() < pt / TANDA;
    setGiroP((g) => g - (g % 360) + 1080 + anguloDe(RULETA_PAREJA, ultimoP));
    setGiroT((g) => g - (g % 360) + 1080 + anguloDe(RULETA_TRUCHA, ultimoT));
    setPremiosP((p) => p + pp);
    setPremiosT((p) => p + pt);
    const nuevas = tandas + 1;
    setTandas(nuevas);
    if (nuevas * TANDA >= GIROS_META) onMeta();
  };

  return (
    <Tarjeta logrado={listo}>
      <Text style={styles.consigna}>Cada ruleta tiene 4 sectores y un premio ★.</Text>
      <View style={styles.ruletas}>
        <Ruleta nombre="Ruleta pareja" sectores={RULETA_PAREJA} premios={premiosP} giros={giros} giro={giroP} />
        <Ruleta nombre="Ruleta trucha" sectores={RULETA_TRUCHA} premios={premiosT} giros={giros} giro={giroT} />
      </View>
      {listo ? (
        <Resultado texto={`Pareja: ${premiosP} de ${giros}, 1 de cada 4. Trucha: ${premiosT} de ${giros}, 1 de cada 2.`} />
      ) : (
        <>
          <Text style={styles.pie}>Simulación: cada toque gira las dos ruletas 10 veces. Llega a {GIROS_META} giros.</Text>
          <BotonMarca texto={giros === 0 ? 'Girar 10 veces' : `Girar 10 más (${giros} de ${GIROS_META})`} icono="refresh" onPress={girar} />
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: árbol de dos monedas ────────────────────────────────────────────────────────

const HOJAS = ['CC', 'CS', 'SC', 'SS'] as const;
const EVENTO_UNA_CARA = ['CS', 'SC'];
const PREDICCIONES = [3, 4, 2];

function Moneda({ x, y, letra, plata, onPress, etiqueta, activa }: { x: number; y: number; letra: string; plata?: boolean; onPress?: () => void; etiqueta: string; activa?: boolean }) {
  const color = plata ? C_PLATA : C_ORO;
  return (
    <Animated.View entering={ZoomIn.duration(220).reduceMotion(RM)} style={{ position: 'absolute', left: x - 22, top: y - 22 }}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="button"
        accessibilityLabel={etiqueta}
        style={({ pressed }) => [
          styles.moneda,
          { borderColor: color, backgroundColor: plata ? '#334155' : '#78350f', borderBottomColor: plata ? '#0f172a' : '#451a03' },
          activa && styles.monedaActiva,
          { transform: [{ scale: pressed ? 0.94 : 1 }] },
        ]}>
        <Text style={[styles.monedaLetra, { color: plata ? '#f8fafc' : '#fde68a' }]}>{letra}</Text>
      </Pressable>
    </Animated.View>
  );
}

export function EscenaArbolMonedas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ancho, onLayout] = useAncho();
  const [prediccion, setPrediccion] = useState<number | null>(acertado ? 1 : null);
  const [raiz, setRaiz] = useState(acertado);
  const [ramas, setRamas] = useState<boolean[]>([acertado, acertado]);
  const [marcadas, setMarcadas] = useState<string[]>(acertado ? EVENTO_UNA_CARA : []);
  const [logrado, setLogrado] = useState(acertado);

  const completo = raiz && !!ramas[0] && !!ramas[1];
  const W = ancho;
  const ALTO = 236;
  const yRaiz = 26;
  const y1 = 96;
  const y2 = 164;
  const yHoja = 206;
  const x1 = [W / 4, (3 * W) / 4];
  const x2 = [W / 8, (3 * W) / 8, (5 * W) / 8, (7 * W) / 8];
  const predicho = prediccion === null ? null : PREDICCIONES[prediccion];

  const abrirRama = (i: number) => setRamas((r) => r.map((v, j) => (j === i ? true : v)));

  const tocarHoja = (h: string) => {
    if (logrado || !completo) return;
    setMarcadas((m) => (m.includes(h) ? m.filter((v) => v !== h) : [...m, h]));
  };

  const comprobar = () => {
    if (logrado) return;
    if (marcadas.length === 0) return onError('Toca las hojas que tengan exactamente una C.');
    if (marcadas.includes('CC')) return onError('CC tiene dos caras, no una. Tócala para quitarla.');
    if (marcadas.includes('SS')) return onError('SS no tiene ninguna cara. Tócala para quitarla.');
    if (marcadas.length < 2) return onError('Te falta una hoja: la única cara puede salir en la moneda dorada o en la plateada.');
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      {prediccion === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>Antes de abrir el árbol: ¿cuántos resultados distintos crees que hay?</Text>
          <Segmentado opciones={PREDICCIONES.map(String)} elegida={null} onElegir={setPrediccion} color={C_VIOLET} />
        </View>
      ) : (
        <View style={styles.leyenda}>
          <View style={[styles.puntoLeyenda, { backgroundColor: C_ORO }]} />
          <Text style={styles.leyendaTxt}>moneda dorada</Text>
          <View style={[styles.puntoLeyenda, { backgroundColor: C_PLATA }]} />
          <Text style={styles.leyendaTxt}>moneda plateada</Text>
        </View>
      )}

      <View
        style={[styles.lienzo, { height: ALTO, opacity: prediccion === null ? 0.35 : 1 }]}
        onLayout={onLayout}
        pointerEvents={prediccion === null ? 'none' : 'auto'}>
        {W > 0 && (
          <>
            <Svg width={W} height={ALTO} style={StyleSheet.absoluteFill}>
              {raiz && x1.map((x, i) => <Line key={`a${i}`} x1={W / 2} y1={yRaiz} x2={x} y2={y1} stroke={C_ORO} strokeOpacity={0.6} strokeWidth={2.5} />)}
              {x2.map((x, i) => {
                const padre = i < 2 ? 0 : 1;
                if (!ramas[padre]) return null;
                return <Line key={`b${i}`} x1={x1[padre]} y1={y1} x2={x} y2={y2} stroke={C_PLATA} strokeOpacity={0.6} strokeWidth={2.5} />;
              })}
            </Svg>
            <View style={{ position: 'absolute', left: W / 2 - 40, top: yRaiz - 20 }}>
              <Pressable
                onPress={() => setRaiz(true)}
                disabled={raiz}
                accessibilityRole="button"
                accessibilityLabel="Lanzar la moneda dorada"
                style={({ pressed }) => [styles.raizBtn, !raiz && styles.nudoPendiente, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                <Text style={styles.raizTxt}>Lanzar</Text>
              </Pressable>
            </View>
            {raiz &&
              x1.map((x, i) => (
                <Moneda
                  key={`m${i}`}
                  x={x}
                  y={y1}
                  letra={i === 0 ? 'C' : 'S'}
                  activa={!ramas[i]}
                  etiqueta={`Dorada en ${i === 0 ? 'cara' : 'sello'}: lanzar la plateada`}
                  onPress={ramas[i] ? undefined : () => abrirRama(i)}
                />
              ))}
            {x2.map((x, i) => {
              const padre = i < 2 ? 0 : 1;
              const hoja = HOJAS[i];
              if (!ramas[padre] || !hoja) return null;
              const sel = marcadas.includes(hoja);
              return (
                <Fragment key={`h${i}`}>
                  <Moneda x={x} y={y2} letra={hoja[1]} plata etiqueta={`Plateada en ${hoja[1] === 'C' ? 'cara' : 'sello'}`} />
                  <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={{ position: 'absolute', left: x - 28, top: yHoja - 6 }}>
                    <Pressable
                      onPress={() => tocarHoja(hoja)}
                      disabled={!completo || logrado}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: sel }}
                      accessibilityLabel={`Resultado ${hoja}`}
                      style={[styles.hoja, sel && styles.hojaSel, logrado && sel && styles.hojaOk]}>
                      <Text style={styles.hojaTxt}>
                        <Text style={{ color: '#fde68a' }}>{hoja[0]}</Text>
                        <Text style={{ color: '#f8fafc' }}>{hoja[1]}</Text>
                      </Text>
                    </Pressable>
                  </Animated.View>
                </Fragment>
              );
            })}
          </>
        )}
      </View>

      {prediccion !== null && !completo && (
        <Text style={styles.pie}>{!raiz ? 'Toca «Lanzar» para abrir las ramas de la moneda dorada.' : 'Ahora toca cada moneda dorada para lanzar la plateada.'}</Text>
      )}

      {completo && !logrado && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.omega}>Ω = {'{'}CC, CS, SC, SS{'}'}: 4 resultados</Text>
          {predicho !== null && predicho !== 4 && (
            <Text style={styles.aviso}>
              Predijiste {predicho}. CS y SC parecen iguales, pero son hojas distintas: en CS la cara es de la dorada y en SC, de la plateada.
            </Text>
          )}
          <Text style={styles.consigna}>Marca las hojas del evento A = «sale exactamente una cara».</Text>
          <BotonMarca texto="Comprobar evento" icono="checkmark-done" onPress={comprobar} />
        </Animated.View>
      )}

      {logrado && <Resultado texto="A = {CS, SC}: 2 de los 4 resultados. P(A) = 2/4 = 1/2." />}
    </Tarjeta>
  );
}

// ─── Paso 2: armar la tómbola ────────────────────────────────────────────────────────────

type Bolita = 'dorada' | 'blanca';
const MAX_BOLITAS = 12;

function Dispensador({ tipo, onAgregar, onSoltar }: { tipo: Bolita; onAgregar: () => void; onSoltar: (x: number, y: number) => void }) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);
  const alzada = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const pan = Gesture.Pan()
    .minDistance(6)
    .onBegin((e) => {
      sx.set(e.absoluteX);
      sy.set(e.absoluteY);
      scheduleOnRN(bloquearScroll, true);
    })
    .onStart(() => alzada.set(withTiming(1, { duration: 120, reduceMotion: RM })))
    .onUpdate((e) => {
      tx.set(e.absoluteX - sx.get());
      ty.set(e.absoluteY - sy.get());
    })
    .onEnd((e) => scheduleOnRN(onSoltar, e.absoluteX, e.absoluteY))
    .onFinalize(() => {
      tx.set(withSpring(0, { duration: 350, dampingRatio: 0.8, reduceMotion: RM }));
      ty.set(withSpring(0, { duration: 350, dampingRatio: 0.8, reduceMotion: RM }));
      alzada.set(withTiming(0, { duration: 150, reduceMotion: RM }));
      scheduleOnRN(bloquearScroll, false);
    });
  const tap = Gesture.Tap().onEnd(() => scheduleOnRN(onAgregar));

  const estilo = useAnimatedStyle(() => ({
    zIndex: alzada.get() > 0 ? 30 : 1,
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: 1 + alzada.get() * 0.15 }],
  }));

  const dorada = tipo === 'dorada';
  return (
    <View style={styles.dispensador}>
      <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
        <Animated.View
          accessible
          accessibilityRole="button"
          accessibilityLabel={`Agregar una bolita ${tipo}`}
          accessibilityHint="Arrástrala a la tómbola o tócala"
          style={[styles.bolitaGrande, dorada ? styles.bolitaDorada : styles.bolitaBlanca, estilo]}>
          <View style={styles.brillo} />
        </Animated.View>
      </GestureDetector>
      <Text style={styles.dispensadorTxt}>{dorada ? 'Dorada' : 'Blanca'}</Text>
    </View>
  );
}

export function EscenaTombola({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [bolitas, setBolitas] = useState<Bolita[]>(acertado ? ['dorada', 'dorada', 'blanca', 'blanca', 'blanca', 'blanca'] : []);
  const [aviso, setAviso] = useState('');
  const [logrado, setLogrado] = useState(acertado);
  const refTombola = useRef<View>(null);

  const d = bolitas.filter((b) => b === 'dorada').length;
  const t = bolitas.length;
  const b = t - d;

  const agregar = (tipo: Bolita) => {
    if (logrado) return;
    if (t >= MAX_BOLITAS) {
      setAviso(`La tómbola admite ${MAX_BOLITAS} bolitas. Toca una para sacarla.`);
      return;
    }
    setAviso('');
    setBolitas((l) => (l.length >= MAX_BOLITAS ? l : [...l, tipo]));
  };
  const soltar = (tipo: Bolita, x: number, y: number) => {
    zonaBajo([refTombola], x, y, (i) => {
      if (i === 0) agregar(tipo);
    });
  };
  const sacar = (i: number) => {
    if (logrado) return;
    setAviso('');
    setBolitas((l) => l.filter((_, j) => j !== i));
  };

  const comprobar = () => {
    if (logrado) return;
    if (t < 6) return onError(`Hay ${t} bolitas. La tómbola necesita al menos 6.`);
    if (d === 0) return onError('Sin bolitas doradas, sacar una dorada es imposible: P = 0. Agrega doradas.');
    if (d * 3 === t) {
      setLogrado(true);
      onCompletado();
      return;
    }
    if (b === 3 * d) return onError(`Por cada dorada pusiste 3 blancas, pero el total cuenta todas las bolitas: P = ${d}/${t} = 1/4. Para 1/3, por cada dorada van solo 2 blancas.`);
    if (d * 2 === t) return onError(`Las doradas son la mitad: P = ${d}/${t} = 1/2. Para 1/3, las doradas deben ser 1 de cada 3 bolitas.`);
    return onError(`P(dorada) = ${d}/${t}. Para 1/3, el total debe ser el triple de las doradas: de cada 3 bolitas, 1 dorada.`);
  };

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={logrado}>
        <View style={styles.meta}>
          <Text style={styles.metaEtq}>Meta: P(dorada) = 1/3, con al menos 6 bolitas</Text>
          <Text style={[styles.fraccionGrande, logrado && { color: C_OK }]}>
            P(dorada) = {d}/{t === 0 ? '?' : t}
          </Text>
          <Text style={styles.pie}>
            {d} doradas + {b} blancas = {t} en total
          </Text>
        </View>

        <View
          ref={refTombola}
          collapsable={false}
          style={[styles.tombola, logrado && styles.tombolaOk]}
          accessibilityLabel={`Tómbola con ${d} doradas y ${b} blancas`}>
          {t === 0 ? (
            <Text style={styles.tombolaVacia}>Arrastra bolitas hasta aquí</Text>
          ) : (
            bolitas.map((bol, i) => (
              <Animated.View key={`${i}-${bol}`} entering={ZoomIn.duration(200).reduceMotion(RM)}>
                <Pressable
                  onPress={() => sacar(i)}
                  disabled={logrado}
                  accessibilityRole="button"
                  accessibilityLabel={`Sacar bolita ${bol}`}
                  hitSlop={4}
                  style={[styles.bolita, bol === 'dorada' ? styles.bolitaDorada : styles.bolitaBlanca]}>
                  <View style={styles.brillo} />
                </Pressable>
              </Animated.View>
            ))
          )}
        </View>

        {logrado ? (
          <Resultado texto={`${d} doradas de ${t} bolitas: ${d}/${t} = 1/3. El total cuenta las doradas y las blancas.`} />
        ) : (
          <>
            <View style={styles.dispensadores}>
              <Dispensador tipo="dorada" onAgregar={() => agregar('dorada')} onSoltar={(x, y) => soltar('dorada', x, y)} />
              <Dispensador tipo="blanca" onAgregar={() => agregar('blanca')} onSoltar={(x, y) => soltar('blanca', x, y)} />
            </View>
            <Text style={styles.pie}>Arrastra o toca una bolita para agregarla. Toca una de la tómbola para sacarla.</Text>
            {aviso ? <Text style={styles.aviso}>{aviso}</Text> : null}
            <BotonMarca texto="Comprobar tómbola" icono="checkmark-done" onPress={comprobar} />
          </>
        )}
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Paso 3: el probabilímetro ───────────────────────────────────────────────────────────

type Marca = 0 | 1 | 2 | 3;
/** La regla va a escala: cada marca queda a la altura de su valor (1 arriba, 0 abajo). */
const ALTO_REGLA = 330;
const FILA_REGLA = 50;
const MARCAS: { etiqueta: string; nota: string; p: number }[] = [
  { etiqueta: '1', nota: 'seguro', p: 1 },
  { etiqueta: '1/2', nota: 'mitad', p: 1 / 2 },
  { etiqueta: '1/6', nota: '', p: 1 / 6 },
  { etiqueta: '0', nota: 'imposible', p: 0 },
];
type EventoDado = { id: string; texto: string; marca: Marca; pistas: Partial<Record<Marca, string>>; general: string };
const EVENTOS: EventoDado[] = [
  {
    id: 'par',
    texto: 'Sacar un número par',
    marca: 1,
    pistas: { 2: 'Un 6 es una sola cara, pero pares hay más: 2, 4 y 6.', 0: 'Hay caras impares (1, 3 y 5): no siempre sale par.' },
    general: 'Cuenta las caras pares: 2, 4 y 6. ¿Qué parte de las 6 caras es eso?',
  },
  {
    id: 'siete',
    texto: 'Sacar un 7',
    marca: 3,
    pistas: {},
    general: '¿El dado tiene un 7? Ninguna de sus 6 caras sirve: 0 de 6.',
  },
  {
    id: 'menos7',
    texto: 'Sacar menos de 7',
    marca: 0,
    pistas: {},
    general: 'Revisa cara por cara: ¿hay alguna del 1 al 6 que no sea menor que 7?',
  },
  {
    id: 'seis',
    texto: 'Sacar un 6',
    marca: 2,
    pistas: {
      0: 'Que el 6 pueda salir no lo hace seguro: es 1 cara de 6.',
      1: 'La mitad serían 3 caras. Un 6 es una sola cara.',
      3: 'El 6 está en el dado: es posible, así que no vale 0.',
    },
    general: 'El 6 es una sola de las 6 caras.',
  },
];

function TarjetaEvento({ evento, elegida, onTocar, onSoltar }: { evento: EventoDado; elegida: boolean; onTocar: () => void; onSoltar: (x: number, y: number, volver: () => void) => void }) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);
  const alzada = useSharedValue(0);
  const bloquearScroll = useBloqueoScroll();

  const volver = () => {
    tx.set(withSpring(0, { duration: 400, dampingRatio: 0.8, reduceMotion: RM }));
    ty.set(withSpring(0, { duration: 400, dampingRatio: 0.8, reduceMotion: RM }));
  };
  const soltarAqui = (x: number, y: number) => onSoltar(x, y, volver);

  const pan = Gesture.Pan()
    .minDistance(6)
    .onBegin((e) => {
      sx.set(e.absoluteX);
      sy.set(e.absoluteY);
      scheduleOnRN(bloquearScroll, true);
    })
    .onStart(() => alzada.set(withTiming(1, { duration: 120, reduceMotion: RM })))
    .onUpdate((e) => {
      tx.set(e.absoluteX - sx.get());
      ty.set(e.absoluteY - sy.get());
    })
    .onEnd((e) => scheduleOnRN(soltarAqui, e.absoluteX, e.absoluteY))
    .onFinalize(() => {
      alzada.set(withTiming(0, { duration: 150, reduceMotion: RM }));
      scheduleOnRN(bloquearScroll, false);
    });
  const tap = Gesture.Tap().onEnd(() => scheduleOnRN(onTocar));

  const estilo = useAnimatedStyle(() => ({
    zIndex: alzada.get() > 0 ? 30 : 1,
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: 1 + alzada.get() * 0.05 }],
  }));

  return (
    <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
      <Animated.View
        accessible
        accessibilityRole="button"
        accessibilityLabel={evento.texto}
        accessibilityHint="Arrástrala a su lugar en la regla, o tócala y después toca la marca"
        style={[styles.evento, elegida && styles.eventoElegido, estilo]}>
        <Text style={styles.eventoTxt}>{evento.texto}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

export function EscenaProbabilimetro({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ubicados, setUbicados] = useState<string[]>(acertado ? EVENTOS.map((e) => e.id) : []);
  const [elegida, setElegida] = useState<string | null>(null);
  const r0 = useRef<View>(null);
  const r1 = useRef<View>(null);
  const r2 = useRef<View>(null);
  const r3 = useRef<View>(null);
  const refs = [r0, r1, r2, r3];

  const pendientes = EVENTOS.filter((e) => !ubicados.includes(e.id));
  const logrado = pendientes.length === 0;

  const colocar = (id: string, marca: number): boolean => {
    const ev = EVENTOS.find((e) => e.id === id);
    if (!ev) return false;
    setElegida(null);
    if (ev.marca !== marca) {
      onError(ev.pistas[marca as Marca] ?? ev.general);
      return false;
    }
    const nuevos = [...ubicados, id];
    setUbicados(nuevos);
    if (nuevos.length === EVENTOS.length) onCompletado();
    return true;
  };

  const soltar = (id: string, x: number, y: number, volver: () => void) => {
    zonaBajo(refs, x, y, (i) => {
      if (i < 0 || !colocar(id, i)) volver();
    });
  };

  const tocarMarca = (i: number) => {
    if (elegida) colocar(elegida, i);
  };

  return (
    <GestureHandlerRootView style={styles.raiz}>
      <Tarjeta logrado={logrado}>
        <Text style={styles.consigna}>Lanzas un dado común. Ubica cada evento en la regla de la probabilidad.</Text>
        <View style={styles.regla}>
          <View style={styles.reglaEje} />
          {MARCAS.map((m, i) => {
            const ev = EVENTOS.find((e) => e.marca === i && ubicados.includes(e.id));
            const anterior = MARCAS[i - 1];
            const separacion = anterior ? (anterior.p - m.p) * ALTO_REGLA - FILA_REGLA : 0;
            return (
              <Pressable
                key={m.etiqueta}
                ref={refs[i]}
                collapsable={false}
                onPress={() => tocarMarca(i)}
                accessibilityRole="button"
                accessibilityLabel={`Marca ${m.etiqueta}${m.nota ? `, ${m.nota}` : ''}${ev ? `: ${ev.texto}` : ''}`}
                style={[styles.marcaFila, { marginTop: separacion }]}>
                <View style={styles.marcaValor}>
                  <Text style={styles.marcaNum}>{m.etiqueta}</Text>
                  {m.nota ? <Text style={styles.marcaNota}>{m.nota}</Text> : null}
                </View>
                <View style={styles.marcaTick} />
                <View style={[styles.ranura, !!elegida && !ev && styles.ranuraActiva, !!ev && styles.ranuraOk]}>
                  {ev ? (
                    <Animated.Text entering={ZoomIn.duration(200).reduceMotion(RM)} style={styles.ranuraTxt}>
                      {ev.texto}
                    </Animated.Text>
                  ) : (
                    <Text style={styles.ranuraVacia}>Suelta aquí</Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {logrado ? (
          <Resultado texto="Imposible = 0 y seguro = 1. Todo lo demás queda entre 0 y 1: una probabilidad nunca pasa de 1." />
        ) : (
          <>
            <View style={styles.pozo}>
              {pendientes.map((e) => (
                <TarjetaEvento
                  key={e.id}
                  evento={e}
                  elegida={elegida === e.id}
                  onTocar={() => setElegida(elegida === e.id ? null : e.id)}
                  onSoltar={(x, y, volver) => soltar(e.id, x, y, volver)}
                />
              ))}
            </View>
            <Text style={styles.pie}>Arrastra una tarjeta a su marca, o tócala y después toca la marca.</Text>
          </>
        )}
      </Tarjeta>
    </GestureHandlerRootView>
  );
}

// ─── Gráfico animado de cierre ───────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { tag: 'Espacio Ω', formula: 'Ábrelo como árbol: 2 monedas dan 4 casos (CC, CS, SC, SS)', color: C_ORO },
  { tag: 'Escala', formula: '0 ≤ P(A) ≤ 1: imposible vale 0 y seguro vale 1', color: C_VIOLET },
  { tag: 'Complemento', formula: 'P(no A) = 1 − P(A): ideal para «al menos uno»', color: C_AZUL },
];

export function GraficoProbabilidadReglas() {
  const [visibles, setVisibles] = useState(1);

  useEffect(() => {
    const t1 = setTimeout(() => setVisibles(2), 240);
    const t2 = setTimeout(() => setVisibles(3), 480);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <View style={styles.cierreWrap}>
      <View style={styles.cierreHero}>
        <Text style={styles.cierreTitulo}>Solo si todos los casos tienen la misma posibilidad</Text>
        <Text style={styles.cierreFormula}>P(A) = casos favorables ÷ casos posibles</Text>
      </View>
      <View style={styles.cierreLista}>
        {REGLAS_CIERRE.map((r, i) => (
          <View key={r.tag} style={[styles.cierreFila, { opacity: visibles > i ? 1 : 0.25 }]}>
            <View style={[styles.cierreBadge, { borderColor: `${r.color}66`, backgroundColor: `${r.color}18` }]}>
              <Text style={[styles.cierreBadgeTxt, { color: r.color }]}>{r.tag}</Text>
            </View>
            <Text style={styles.cierreReglaTxt}>{r.formula}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '100%' },
  bloque: { gap: 10 },
  consigna: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  lienzo: { width: '100%', borderRadius: 16, backgroundColor: LIENZO, overflow: 'hidden' },

  ruletas: { flexDirection: 'row', justifyContent: 'space-around', gap: 8 },
  ruletaCol: { flex: 1, alignItems: 'center', gap: 6 },
  ruletaNombre: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '900' },
  ruletaCuenta: { color: colors.textSecondary, fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
  aguja: { position: 'absolute', width: 4, borderRadius: 2, backgroundColor: '#f8fafc' },
  barra: { width: '86%', height: 10, borderRadius: 5, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraRelleno: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: C_ORO, borderRadius: 5 },

  leyenda: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  puntoLeyenda: { width: 10, height: 10, borderRadius: 5, marginLeft: 6 },
  leyendaTxt: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },
  raizBtn: {
    width: 80,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4c1d95',
    borderWidth: 1.5,
    borderColor: C_VIOLET,
    borderBottomWidth: 3,
    borderBottomColor: '#2e1065',
  },
  raizTxt: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
  nudoPendiente: { borderColor: '#ddd6fe', shadowColor: C_VIOLET, shadowOpacity: 0.7, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  moneda: { width: 44, height: 44, borderRadius: 22, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4 },
  monedaActiva: { shadowColor: C_ORO, shadowOpacity: 0.7, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  monedaLetra: { fontSize: 18, fontWeight: '900' },
  hoja: { width: 56, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#171F33', borderWidth: 1.5, borderColor: '#334155' },
  hojaSel: { borderColor: C_VIOLET, backgroundColor: 'rgba(139,92,246,0.28)' },
  hojaOk: { borderColor: C_OK, backgroundColor: 'rgba(74,222,128,0.18)' },
  hojaTxt: { fontSize: 15, fontWeight: '900', letterSpacing: 1 },
  omega: { color: C_ORO, fontSize: 16, fontWeight: '900', textAlign: 'center' },

  meta: { alignItems: 'center', gap: 3 },
  metaEtq: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  fraccionGrande: { color: C_ORO, fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] },
  tombola: {
    minHeight: 132,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 66,
    backgroundColor: LIENZO,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#475569',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    alignContent: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tombolaOk: { borderStyle: 'solid', borderColor: 'rgba(74,222,128,0.6)' },
  tombolaVacia: { color: colors.textMuted, fontSize: 13, fontWeight: '700' },
  bolita: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderBottomWidth: 3 },
  bolitaGrande: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderBottomWidth: 4 },
  bolitaDorada: { backgroundColor: '#f59e0b', borderColor: '#fde68a', borderBottomColor: '#92400e' },
  bolitaBlanca: { backgroundColor: '#e2e8f0', borderColor: '#ffffff', borderBottomColor: '#64748b' },
  brillo: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.6)', marginTop: 4, marginLeft: 6 },
  dispensadores: { flexDirection: 'row', justifyContent: 'center', gap: 48 },
  dispensador: { alignItems: 'center', gap: 4 },
  dispensadorTxt: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '800' },

  regla: { paddingVertical: 4 },
  reglaEje: { position: 'absolute', left: 64, top: 4 + FILA_REGLA / 2, bottom: 4 + FILA_REGLA / 2, width: 4, borderRadius: 2, backgroundColor: '#334155' },
  marcaFila: { flexDirection: 'row', alignItems: 'center', height: FILA_REGLA },
  marcaValor: { width: 56, alignItems: 'flex-end' },
  marcaNum: { color: '#f8fafc', fontSize: 16, fontWeight: '900' },
  marcaNota: { color: colors.textMuted, fontSize: 10, fontWeight: '800' },
  marcaTick: { width: 18, height: 4, marginLeft: 4, borderRadius: 2, backgroundColor: '#64748b' },
  ranura: {
    flex: 1,
    minHeight: 46,
    marginLeft: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#334155',
    backgroundColor: LIENZO,
  },
  ranuraActiva: { borderColor: C_VIOLET, backgroundColor: 'rgba(139,92,246,0.12)' },
  ranuraOk: { borderStyle: 'solid', borderColor: 'rgba(74,222,128,0.55)', backgroundColor: 'rgba(74,222,128,0.1)' },
  ranuraTxt: { color: '#f8fafc', fontSize: 14, fontWeight: '900' },
  ranuraVacia: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  pozo: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  evento: {
    minHeight: 46,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#475569',
    borderBottomWidth: 4,
    borderBottomColor: '#0f172a',
  },
  eventoElegido: { borderColor: C_VIOLET, backgroundColor: '#3b2a6b' },
  eventoTxt: { color: '#f8fafc', fontSize: 14, fontWeight: '900' },

  cierreWrap: { width: '100%', gap: 10 },
  cierreHero: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(139,92,246,0.14)',
    borderWidth: 1.2,
    borderColor: 'rgba(167,139,250,0.4)',
    alignItems: 'center',
    gap: 4,
  },
  cierreTitulo: { color: '#c4b5fd', fontSize: 11.5, fontWeight: '800', textAlign: 'center' },
  cierreFormula: { color: '#ffffff', fontSize: 14, fontWeight: '900', textAlign: 'center' },
  cierreLista: { gap: 7 },
  cierreFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 12,
    backgroundColor: '#171F33',
    borderWidth: 1,
    borderColor: '#2A3550',
  },
  cierreBadge: {
    minWidth: 92,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  cierreBadgeTxt: { fontSize: 11.5, fontWeight: '900' },
  cierreReglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 12.5, fontWeight: '700' },
});
