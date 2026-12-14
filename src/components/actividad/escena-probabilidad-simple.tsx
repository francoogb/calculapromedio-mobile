import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming, ZoomIn } from 'react-native-reanimated';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L30 · Probabilidad simple: «Noche de juegos de mesa».
 * - Intro: dos bolsas (2 premios de 5 y 3 de 9). Se predice cuál conviene y se comparan como tiras del mismo largo:
 *   importa qué parte del total son premios, no cuántos hay.
 * - Paso 1: dos dados que se tocan para armar y guardar las parejas que suman 7 (3 + 4 y 4 + 3 son distintas); Ω = 6 × 6.
 * - Paso 2: fichas del 1 al 12 con dos pinceles (múltiplos de 2 y de 3); «2 o 3» resta las fichas con las dos marcas.
 * - Paso 3: se tacha el 6 de cada dado para contar las parejas sin 6 (5 × 5 = 25) y «al menos un 6» = 36 − 25.
 */

const colors = Colors.dark;
const C_ORO = '#fbbf24';
const C_AZUL = '#38bdf8';
const C_ROJO = '#fb7185';
const C_VIOLET = '#a78bfa';
const C_OK = '#4ade80';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const CARAS = [1, 2, 3, 4, 5, 6];

// ─── Intro: ¿en qué bolsa juegas? ────────────────────────────────────────────────────────

const BOLSAS = [
  { nombre: 'Bolsa A', premios: 2, total: 5 },
  { nombre: 'Bolsa B', premios: 3, total: 9 },
];
const PREDICCIONES_BOLSA = ['Bolsa A', 'Bolsa B', 'Da lo mismo'];

function TiraBolsa({ nombre, premios, total, demora }: { nombre: string; premios: number; total: number; demora: number }) {
  const avance = useSharedValue(0);
  useEffect(() => {
    avance.set(withDelay(demora, withTiming(1, { duration: 700, easing: EASE, reduceMotion: RM })));
  }, [avance, demora]);
  const estilo = useAnimatedStyle(() => ({ width: `${avance.get() * (premios / total) * 100}%` }));
  return (
    <View style={styles.tiraBloque} accessibilityLabel={`${nombre}: ${premios} premios de ${total} bolitas`}>
      <Text style={styles.tiraNombre}>
        {nombre}: <Text style={{ color: C_ORO }}>{premios}</Text> de {total} = {((premios / total) * 100).toFixed(0)}%
      </Text>
      <View style={styles.tira}>
        <Animated.View style={[styles.tiraRelleno, estilo]} />
        <View style={[StyleSheet.absoluteFill, styles.tiraCeldas]}>
          {Array.from({ length: total }, (_, i) => (
            <View key={i} style={[styles.tiraCelda, i === total - 1 && { borderRightWidth: 0 }]} />
          ))}
        </View>
      </View>
    </View>
  );
}

function Bolsa({ nombre, premios, total }: { nombre: string; premios: number; total: number }) {
  return (
    <View style={styles.bolsaCol}>
      <Text style={styles.bolsaNombre}>{nombre}</Text>
      <View style={styles.bolsa}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={[styles.bolitaMini, i < premios ? styles.bolitaOro : styles.bolitaBlanca]} />
        ))}
      </View>
      <Text style={styles.bolsaCuenta}>
        <Text style={{ color: C_ORO }}>★ {premios}</Text> premios · {total} bolitas
      </Text>
    </View>
  );
}

export function EscenaBolsasIntro({ onMeta }: { onMeta: () => void }) {
  const [prediccion, setPrediccion] = useState<number | null>(null);

  const elegir = (i: number) => {
    if (prediccion !== null) return;
    setPrediccion(i);
    onMeta();
  };

  return (
    <Tarjeta logrado={prediccion !== null}>
      <Text style={styles.consigna}>Sacas una bolita sin mirar. Las doradas tienen premio.</Text>
      <View style={styles.bolsas}>
        {BOLSAS.map((b) => (
          <Bolsa key={b.nombre} {...b} />
        ))}
      </View>
      {prediccion === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>¿En qué bolsa es más probable ganar?</Text>
          <Segmentado opciones={PREDICCIONES_BOLSA} elegida={null} onElegir={elegir} color={C_VIOLET} />
        </View>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>Cada tira es una bolsa completa, con el mismo largo.</Text>
          {BOLSAS.map((b, i) => (
            <TiraBolsa key={b.nombre} {...b} demora={i * 350} />
          ))}
          {prediccion !== 0 && (
            <Text style={styles.aviso}>
              {prediccion === 1
                ? 'La bolsa B tiene más premios, pero también muchas más bolitas: sus premios ocupan una parte menor.'
                : 'Las cantidades de premios son distintas, y también las partes del total que ocupan.'}
            </Text>
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Dados (compartidos por los pasos 1 y 3) ─────────────────────────────────────────────

/** Posición de los puntos de cada cara en una grilla de 3 × 3 (fila, columna). */
const PUNTOS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 2], [2, 0]],
  3: [[0, 2], [1, 1], [2, 0]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};
const TINTA = { azul: { fondo: '#0c4a6e', borde: C_AZUL, sombra: '#082f49' }, rojo: { fondo: '#881337', borde: C_ROJO, sombra: '#4c0519' } };

function CaraDado({ valor, color, lado, tachada }: { valor: number; color: 'azul' | 'rojo'; lado: number; tachada?: boolean }) {
  const t = TINTA[color];
  const punto = Math.round(lado * 0.17);
  // Caja interior (sin bordes: 2 a los lados y arriba, 5 abajo) y margen de los puntos
  const ancho = lado - 4;
  const alto = lado - 7;
  const margen = lado * 0.14;
  const pasoX = (ancho - 2 * margen - punto) / 2;
  const pasoY = (alto - 2 * margen - punto) / 2;
  return (
    <View
      style={[
        styles.dado,
        { width: lado, height: lado, borderRadius: lado * 0.2, backgroundColor: t.fondo, borderColor: t.borde, borderBottomColor: t.sombra },
        tachada && { opacity: 0.3 },
      ]}>
      {(PUNTOS[valor] ?? []).map(([f, c], i) => (
        <View
          key={i}
          style={[
            styles.punto,
            { width: punto, height: punto, borderRadius: punto / 2, top: margen + f * pasoY, left: margen + c * pasoX },
          ]}
        />
      ))}
      {tachada && <View style={[styles.tache, { width: lado * 1.1 }]} />}
    </View>
  );
}

/** Pareja guardada: número azul + número rojo, con los colores de cada dado. */
function FichaPareja({ a, r, nueva }: { a: number; r: number; nueva?: boolean }) {
  return (
    <Animated.View entering={nueva ? ZoomIn.duration(220).reduceMotion(RM) : undefined} style={styles.pareja}>
      <Text style={styles.parejaTxt}>
        <Text style={{ color: C_AZUL }}>{a}</Text>
        <Text style={{ color: '#64748b' }}> + </Text>
        <Text style={{ color: C_ROJO }}>{r}</Text>
      </Text>
    </Animated.View>
  );
}

/** Dado con flechas para subir o bajar su cara (de 6 pasa a 1 y viceversa). */
function DadoAjustable({ color, valor, onCambiar }: { color: 'azul' | 'rojo'; valor: number; onCambiar: (v: number) => void }) {
  const tono = color === 'azul' ? C_AZUL : C_ROJO;
  const flecha = (dir: 1 | -1) => (
    <Pressable
      onPress={() => onCambiar(((valor - 1 + dir + 6) % 6) + 1)}
      accessibilityRole="button"
      accessibilityLabel={`${dir > 0 ? 'Subir' : 'Bajar'} dado ${color}`}
      hitSlop={6}
      style={({ pressed }) => [styles.flecha, { borderColor: `${tono}66`, transform: [{ scale: pressed ? 0.9 : 1 }] }]}>
      <Ionicons name={dir > 0 ? 'chevron-up' : 'chevron-down'} size={20} color={tono} />
    </Pressable>
  );
  return (
    <View style={styles.dadoBoton} accessibilityLabel={`Dado ${color}: ${valor}`}>
      {flecha(1)}
      <CaraDado valor={valor} color={color} lado={68} />
      {flecha(-1)}
    </View>
  );
}

// ─── Paso 1: armar las parejas que suman 7 ───────────────────────────────────────────────

const SUMA_META = 7;
const SIETES = CARAS.map((a) => [a, SUMA_META - a] as const);
const OPCIONES_OMEGA = [12, 21, 36];

export function EscenaDadosSuma({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [azul, setAzul] = useState(1);
  const [rojo, setRojo] = useState(1);
  const [guardadas, setGuardadas] = useState<(readonly [number, number])[]>(acertado ? SIETES : []);
  const [todas, setTodas] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);

  const guardar = () => {
    if (todas) return;
    if (azul + rojo !== SUMA_META) return onError(`${azul} + ${rojo} = ${azul + rojo}, no 7. Toca un dado para cambiar su cara.`);
    if (guardadas.some(([a, r]) => a === azul && r === rojo)) return onError(`Ya guardaste azul ${azul} con rojo ${rojo}. Busca otra pareja.`);
    const nuevas = [...guardadas, [azul, rojo] as const];
    setGuardadas(nuevas);
    if (nuevas.length === SIETES.length) setTodas(true);
  };

  const revisar = () => {
    if (guardadas.length === 0) return onError('Arma una pareja que sume 7 y guárdala.');
    const sinVuelta = guardadas.find(([a, r]) => a !== r && !guardadas.some(([x, y]) => x === r && y === a));
    if (sinVuelta) {
      const [a, r] = sinVuelta;
      return onError(`Tienes azul ${a} con rojo ${r}. ¿Y si el azul sale ${r} y el rojo ${a}? También suma 7, y es otro resultado.`);
    }
    onError(`Llevas ${guardadas.length}. Prueba cada cara del dado azul: con cada una, ¿qué cara del rojo completa 7?`);
  };

  const responder = (i: number) => {
    if (logrado) return;
    const v = OPCIONES_OMEGA[i];
    if (v === 12) return onError('6 + 6 = 12 suma las caras. Pero cada cara del azul se junta con las 6 del rojo: son 6 grupos de 6.');
    if (v === 21) return onError('21 resulta si 3 + 4 y 4 + 3 fueran lo mismo. Acabas de ver que son resultados distintos.');
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      {!todas && (
        <>
          <Text style={styles.pie}>Usa las flechas para cambiar la cara de cada dado.</Text>
          <View style={styles.dadosFila}>
            <DadoAjustable color="azul" valor={azul} onCambiar={setAzul} />
            <Text style={styles.operador}>+</Text>
            <DadoAjustable color="rojo" valor={rojo} onCambiar={setRojo} />
            <Text style={styles.operador}>=</Text>
            <Text style={[styles.sumaGrande, azul + rojo === SUMA_META && { color: C_OK }]}>{azul + rojo}</Text>
          </View>
          <BotonMarca texto="Guardar pareja" icono="add-circle" onPress={guardar} />
        </>
      )}

      <View style={styles.bloque}>
        <Text style={styles.consigna}>
          Parejas que suman 7: {guardadas.length}
          {todas ? ' (están todas)' : ''}
        </Text>
        <View style={styles.parejas}>
          {guardadas.map(([a, r]) => (
            <FichaPareja key={`${a}-${r}`} a={a} r={r} nueva={!acertado} />
          ))}
          {guardadas.length === 0 && <Text style={styles.pie}>Aún no guardas ninguna.</Text>}
        </View>
      </View>

      {!todas ? (
        <Pressable onPress={revisar} accessibilityRole="button" style={styles.enlace}>
          <Text style={styles.enlaceTxt}>Creo que ya están todas</Text>
        </Pressable>
      ) : logrado ? (
        <Resultado texto="6 parejas de 36 posibles: P(suma 7) = 6/36 = 1/6." />
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Ahora, sin importar la suma: ¿cuántas parejas distintas pueden salir con dos dados?</Text>
          <Segmentado opciones={OPCIONES_OMEGA.map(String)} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: regla aditiva con fichas del 1 al 12 ────────────────────────────────────────

const FICHAS = Array.from({ length: 12 }, (_, i) => i + 1);
const PINCELES = [
  { nombre: 'Múltiplos de 2', divisor: 2, color: C_VIOLET },
  { nombre: 'Múltiplos de 3', divisor: 3, color: C_AZUL },
];
const OPCIONES_O = [10, 8, 2];

export function EscenaFichasAditiva({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [pincel, setPincel] = useState(0);
  const [marcas, setMarcas] = useState<number[][]>(acertado ? PINCELES.map((p) => FICHAS.filter((n) => n % p.divisor === 0)) : [[], []]);
  const [pintado, setPintado] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);

  const tocar = (n: number) => {
    if (pintado) return;
    setMarcas((m) => m.map((lista, i) => (i !== pincel ? lista : lista.includes(n) ? lista.filter((v) => v !== n) : [...lista, n])));
  };

  const comprobarPintura = () => {
    for (let i = 0; i < PINCELES.length; i++) {
      const p = PINCELES[i];
      const lista = marcas[i] ?? [];
      const mala = lista.find((n) => n % p.divisor !== 0);
      if (mala) return onError(`${mala} no es múltiplo de ${p.divisor}. Elige ese pincel y toca la ficha para quitarla.`);
      if (FICHAS.some((n) => n % p.divisor === 0 && !lista.includes(n))) return onError(`Faltan múltiplos de ${p.divisor}. Cuenta de ${p.divisor} en ${p.divisor} hasta 12.`);
    }
    setPintado(true);
  };

  const responder = (i: number) => {
    if (logrado) return;
    const v = OPCIONES_O[i];
    if (v === 10) return onError('6 + 4 = 10, pero el 6 y el 12 tienen las dos marcas: los contaste dos veces. Cuenta las fichas pintadas.');
    if (v === 2) return onError('2 son las fichas con las dos marcas. «2 o 3» incluye las que tienen al menos una marca.');
    setLogrado(true);
    onCompletado();
  };

  const [a = [], b = []] = marcas;
  const pintadas = FICHAS.filter((n) => a.includes(n) || b.includes(n)).length;

  return (
    <Tarjeta logrado={logrado}>
      {!pintado && (
        <View style={styles.bloque}>
          <Text style={styles.pie}>Elige un pincel y toca las fichas que le corresponden.</Text>
          <Segmentado opciones={PINCELES.map((p) => p.nombre)} elegida={pincel} onElegir={setPincel} color={PINCELES[pincel]?.color ?? C_VIOLET} />
        </View>
      )}
      <View style={styles.fichas}>
        {FICHAS.map((n) => {
          const enA = a.includes(n);
          const enB = b.includes(n);
          return (
            <Pressable
              key={n}
              onPress={() => tocar(n)}
              disabled={pintado}
              accessibilityRole="button"
              accessibilityLabel={`Ficha ${n}${enA ? ', múltiplo de 2' : ''}${enB ? ', múltiplo de 3' : ''}`}
              style={({ pressed }) => [styles.ficha, pintado && enA && enB && styles.fichaAmbas, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
              {enA && <View style={[styles.mitad, styles.mitadArriba, { backgroundColor: `${C_VIOLET}66` }]} />}
              {enB && <View style={[styles.mitad, styles.mitadAbajo, { backgroundColor: `${C_AZUL}66` }]} />}
              <Text style={styles.fichaTxt}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.contadores}>
        <Text style={[styles.contador, { color: C_VIOLET }]}>De 2: {a.length}</Text>
        <Text style={[styles.contador, { color: C_AZUL }]}>De 3: {b.length}</Text>
        <Text style={styles.contador}>Pintadas: {pintadas}</Text>
      </View>

      {!pintado ? (
        <BotonMarca texto="Comprobar pintura" icono="color-palette" onPress={comprobarPintura} />
      ) : logrado ? (
        <Resultado texto="8 fichas: P(2 o 3) = 6/12 + 4/12 − 2/12 = 8/12 = 2/3. Lo repetido se resta una vez." />
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>El 6 y el 12 quedaron con las dos marcas.</Text>
          <Text style={styles.consigna}>Sacas una ficha al azar. ¿Cuántas cumplen «múltiplo de 2 o de 3»?</Text>
          <Segmentado opciones={OPCIONES_O.map(String)} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: al menos un 6, por el complemento ───────────────────────────────────────────

const OPCIONES_SEIS = [12, 25, 11];

function FilaCaras({ color, tachadas, onTocar, bloqueado }: { color: 'azul' | 'rojo'; tachadas: number[]; onTocar: (v: number) => void; bloqueado: boolean }) {
  return (
    <View style={styles.bloqueCaras}>
      <Text style={[styles.dadoEtq, { color: color === 'azul' ? C_AZUL : C_ROJO }]}>
        Dado {color}: {6 - tachadas.length} caras sin 6
      </Text>
      <View style={styles.filaCaras}>
        {CARAS.map((v) => (
          <Pressable
            key={v}
            onPress={() => onTocar(v)}
            disabled={bloqueado}
            accessibilityRole="button"
            accessibilityLabel={`Dado ${color}, cara ${v}${tachadas.includes(v) ? ', tachada' : ''}`}
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.92 : 1 }] })}>
            <CaraDado valor={v} color={color} lado={42} tachada={tachadas.includes(v)} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function EscenaSinSeis({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [tachAzul, setTachAzul] = useState<number[]>(acertado ? [6] : []);
  const [tachRojo, setTachRojo] = useState<number[]>(acertado ? [6] : []);
  const [listo, setListo] = useState(acertado);
  const [logrado, setLogrado] = useState(acertado);

  const alternar = (set: typeof setTachAzul) => (v: number) => {
    if (listo) return;
    set((t) => (t.includes(v) ? t.filter((x) => x !== v) : [...t, v]));
  };

  const comprobar = () => {
    const todas = [...tachAzul, ...tachRojo];
    if (todas.length === 0) return onError('Tacha en cada dado la cara que no quieres: el 6.');
    const mala = todas.find((v) => v !== 6);
    if (mala) return onError(`La cara ${mala} no es un 6: sí sirve para «ningún 6». Tócala para recuperarla.`);
    if (!tachAzul.includes(6)) return onError('Falta el dado azul: también puede salir 6 en él.');
    if (!tachRojo.includes(6)) return onError('Falta el dado rojo: también puede salir 6 en él.');
    setListo(true);
  };

  const responder = (i: number) => {
    if (logrado) return;
    const v = OPCIONES_SEIS[i];
    if (v === 12) return onError('6 con el azul más 6 con el rojo cuenta dos veces la pareja 6 + 6. Usa lo que calculaste: 36 − 25.');
    if (v === 25) return onError('25 son las parejas sin ningún 6. «Al menos un 6» es todo lo demás: 36 − 25.');
    setLogrado(true);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.consigna}>Primero cuenta lo contrario: parejas sin ningún 6.</Text>
      <FilaCaras color="azul" tachadas={tachAzul} onTocar={alternar(setTachAzul)} bloqueado={listo} />
      <FilaCaras color="rojo" tachadas={tachRojo} onTocar={alternar(setTachRojo)} bloqueado={listo} />

      {!listo ? (
        <>
          <Text style={styles.pie}>Toca una cara para tacharla.</Text>
          <BotonMarca texto="Comprobar" icono="checkmark-done" onPress={comprobar} />
        </>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <View style={styles.cuentaCaja}>
            <Text style={styles.cuentaLinea}>
              Sin ningún 6: <Text style={{ color: C_AZUL }}>5</Text> × <Text style={{ color: C_ROJO }}>5</Text> = 25 parejas
            </Text>
            <Text style={styles.cuentaLinea}>Todas las parejas: 6 × 6 = 36</Text>
          </View>
          {logrado ? (
            <Resultado texto="36 − 25 = 11 parejas con al menos un 6. P = 11/36 = 1 − 25/36." />
          ) : (
            <>
              <Text style={styles.consigna}>Entonces, ¿cuántas parejas tienen al menos un 6?</Text>
              <Segmentado opciones={OPCIONES_SEIS.map(String)} elegida={null} onElegir={responder} color={C_VIOLET} />
            </>
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Gráfico animado de cierre ───────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { tag: 'Comparar', formula: 'Mira la fracción del total: 2/5 gana a 3/9', color: C_ORO },
  { tag: 'Dos dados', formula: '6 × 6 = 36 parejas: 3 + 4 y 4 + 3 son distintas', color: C_AZUL },
  { tag: 'Regla «o»', formula: 'P(A o B) = P(A) + P(B) − P(A y B)', color: C_VIOLET },
  { tag: 'Al menos uno', formula: '1 − P(ninguno): sin 6 hay 5 × 5 = 25', color: C_OK },
];

export function GraficoProbabilidadSimple() {
  const [visibles, setVisibles] = useState(1);

  useEffect(() => {
    const ts = REGLAS_CIERRE.slice(1).map((_, i) => setTimeout(() => setVisibles(i + 2), 240 * (i + 1)));
    return () => ts.forEach(clearTimeout);
  }, []);

  return (
    <View style={styles.cierreWrap}>
      <View style={styles.cierreHero}>
        <Text style={styles.cierreTitulo}>Con resultados igual de posibles</Text>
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
  bloque: { gap: 10 },
  consigna: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },

  bolsas: { flexDirection: 'row', justifyContent: 'space-around', gap: 10 },
  bolsaCol: { flex: 1, alignItems: 'center', gap: 6 },
  bolsaNombre: { color: '#e2e8f0', fontSize: 14, fontWeight: '900' },
  bolsa: {
    width: '100%',
    minHeight: 96,
    padding: 10,
    borderRadius: 22,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: LIENZO,
    borderWidth: 2,
    borderColor: '#475569',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  bolitaMini: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderBottomWidth: 3 },
  bolitaOro: { backgroundColor: '#f59e0b', borderColor: '#fde68a', borderBottomColor: '#92400e' },
  bolitaBlanca: { backgroundColor: '#e2e8f0', borderColor: '#ffffff', borderBottomColor: '#64748b' },
  bolsaCuenta: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '800' },
  tiraBloque: { gap: 4 },
  tiraNombre: { color: '#e2e8f0', fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
  tira: { height: 26, borderRadius: 8, backgroundColor: '#1e293b', overflow: 'hidden' },
  tiraRelleno: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: C_ORO },
  tiraCeldas: { flexDirection: 'row' },
  tiraCelda: { flex: 1, borderRightWidth: 2, borderRightColor: LIENZO },

  dadosFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  dadoBoton: { alignItems: 'center', gap: 6 },
  flecha: { width: 52, height: 34, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', backgroundColor: '#171F33' },
  dado: { borderWidth: 2, borderBottomWidth: 5 },
  punto: { position: 'absolute', backgroundColor: '#f8fafc' },
  tache: { position: 'absolute', top: '45%', left: '-5%', height: 4, borderRadius: 2, backgroundColor: '#f8fafc', transform: [{ rotate: '-40deg' }] },
  dadoEtq: { fontSize: 12.5, fontWeight: '900', textAlign: 'center' },
  operador: { color: '#64748b', fontSize: 24, fontWeight: '900' },
  sumaGrande: { color: '#f8fafc', fontSize: 34, fontWeight: '900', minWidth: 44, textAlign: 'center', fontVariant: ['tabular-nums'] },
  parejas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  pareja: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#171F33', borderWidth: 1.5, borderColor: '#334155' },
  parejaTxt: { fontSize: 16, fontWeight: '900' },
  enlace: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 14 },
  enlaceTxt: { color: '#c4b5fd', fontSize: 13.5, fontWeight: '800', textDecorationLine: 'underline' },
  bloqueCaras: { gap: 6 },
  filaCaras: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  cuentaCaja: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, gap: 4 },
  cuentaLinea: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '900', textAlign: 'center' },

  fichas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  ficha: {
    width: 64,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#475569',
    borderBottomWidth: 4,
    borderBottomColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fichaAmbas: { borderColor: C_ORO },
  mitad: { position: 'absolute', left: 0, right: 0, height: '50%' },
  mitadArriba: { top: 0 },
  mitadAbajo: { bottom: 0 },
  fichaTxt: { color: '#f8fafc', fontSize: 18, fontWeight: '900' },
  contadores: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  contador: { color: '#e2e8f0', fontSize: 13, fontWeight: '900', fontVariant: ['tabular-nums'] },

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
  cierreBadge: { minWidth: 92, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  cierreBadgeTxt: { fontSize: 11.5, fontWeight: '900' },
  cierreReglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 12.5, fontWeight: '700' },
});
