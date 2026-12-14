import { useEffect, useRef, useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FlipInXDown, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import Svg, { Line, Polygon, Rect } from 'react-native-svg';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L50 (Raíces enésimas): la raíz deshace una potencia y el índice dice cuál.
 * Mecánicas propias: armar un cuadrado y un cubo con 64 piezas, una rueda de números para
 * probar candidatos, y multiplicar por «un 1 disfrazado» para racionalizar.
 */

const colors = Colors.dark;
const C_A = '#22d3ee';
const C_V = '#a78bfa';
const C_AMB = '#fbbf24';
const C_ROSA = '#f472b6';
const RM = ReduceMotion.System;

const fmt = (n: number) => (n < 0 ? `−${Math.abs(n)}` : String(n));

// ─── Intro: 64 piezas en un cuadrado y en un cubo ────────────────────────────────────────

const PIEZAS = 64;
const LADO_INICIO = 5;
const COS = 0.866;
const SEN = 0.5;

function Cuadrado({ lado }: { lado: number }) {
  const u = 13;
  const t = lado * u;
  return (
    <Svg width={8 * u + 4} height={8 * u + 4} viewBox={`-2 -2 ${8 * u + 4} ${8 * u + 4}`}>
      <Rect x={0} y={8 * u - t} width={t} height={t} fill="rgba(34,211,238,0.35)" stroke={C_A} strokeWidth={2} />
      {Array.from({ length: lado - 1 }, (_, i) => (
        <Line key={`v${i}`} x1={(i + 1) * u} y1={8 * u - t} x2={(i + 1) * u} y2={8 * u} stroke={C_A} strokeWidth={0.8} />
      ))}
      {Array.from({ length: lado - 1 }, (_, i) => (
        <Line key={`h${i}`} x1={0} y1={8 * u - (i + 1) * u} x2={t} y2={8 * u - (i + 1) * u} stroke={C_A} strokeWidth={0.8} />
      ))}
    </Svg>
  );
}

function Cubo({ arista }: { arista: number }) {
  const u = 17;
  const n = arista;
  const ancho = 2 * 4 * COS * u + 4;
  const alto = (4 * 2 * SEN + 4) * u + 4;
  // Proyección isométrica; el vértice de abajo queda siempre en el mismo lugar.
  const p = (x: number, y: number, z: number) => `${ancho / 2 + (x - y) * COS * u},${2 + (x + y) * SEN * u + (n - z) * u + (8 - 2 * n) * u}`;
  const pts = (arr: [number, number, number][]) => arr.map(([x, y, z]) => p(x, y, z)).join(' ');
  const lineas: [number, number, number, number, number, number][] = [];
  for (let i = 1; i < n; i++) {
    lineas.push([i, 0, n, i, n, n], [0, i, n, n, i, n]); // arriba
    lineas.push([n, i, 0, n, i, n], [n, 0, i, n, n, i]); // cara x = n
    lineas.push([i, n, 0, i, n, n], [0, n, i, n, n, i]); // cara y = n
  }
  return (
    <Svg width={ancho} height={alto}>
      <Polygon points={pts([[0, 0, n], [n, 0, n], [n, n, n], [0, n, n]])} fill="rgba(167,139,250,0.55)" stroke="#ffffff" strokeWidth={1.2} />
      <Polygon points={pts([[n, 0, 0], [n, n, 0], [n, n, n], [n, 0, n]])} fill="rgba(124,58,237,0.6)" stroke="#ffffff" strokeWidth={1.2} />
      <Polygon points={pts([[0, n, 0], [n, n, 0], [n, n, n], [0, n, n]])} fill="rgba(76,29,149,0.75)" stroke="#ffffff" strokeWidth={1.2} />
      {lineas.map(([x1, y1, z1, x2, y2, z2], i) => {
        const [ax, ay] = p(x1, y1, z1).split(',').map(Number);
        const [bx, by] = p(x2, y2, z2).split(',').map(Number);
        return <Line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke="rgba(255,255,255,0.55)" strokeWidth={0.8} />;
      })}
    </Svg>
  );
}

/** Fase Descubrir: con 64 piezas, el cuadrado tiene lado 8 (√64) y el cubo arista 4 (∛64). */
export function EscenaRaicesCuboCuadrado({ onMeta }: { onMeta: () => void }) {
  const [lado, setLado] = useState(LADO_INICIO);
  const [arista, setArista] = useState(1);
  const metaAvisada = useRef(false);
  const cuadradoListo = lado * lado === PIEZAS;
  const cuboListo = arista ** 3 === PIEZAS;
  const completo = cuadradoListo && cuboListo;

  useEffect(() => {
    if (completo && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  }, [completo, onMeta]);

  return (
    <Tarjeta logrado={completo}>
      <View style={styles.dosFiguras}>
        <View style={styles.figura}>
          <Text style={[styles.figuraTitulo, { color: C_A }]}>Cuadrado</Text>
          <Animated.View key={lado} entering={FadeIn.duration(220).reduceMotion(RM)}>
            <Cuadrado lado={lado} />
          </Animated.View>
          <Text style={styles.figuraCuenta}>
            {lado}² = {lado * lado}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={cuadradoListo}
            onPress={() => setLado(lado + 1)}
            style={({ pressed }) => [styles.botonCrecer, { borderColor: `${C_A}88`, opacity: cuadradoListo ? 0.4 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
            <Text style={[styles.botonCrecerTxt, { color: C_A }]}>Lado + 1</Text>
          </Pressable>
        </View>
        <View style={styles.figura}>
          <Text style={[styles.figuraTitulo, { color: C_V }]}>Cubo</Text>
          <Animated.View key={arista} entering={ZoomIn.duration(240).reduceMotion(RM)}>
            <Cubo arista={arista} />
          </Animated.View>
          <Text style={styles.figuraCuenta}>
            {arista}³ = {arista ** 3}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={cuboListo}
            onPress={() => setArista(arista + 1)}
            style={({ pressed }) => [styles.botonCrecer, { borderColor: `${C_V}88`, opacity: cuboListo ? 0.4 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
            <Text style={[styles.botonCrecerTxt, { color: C_V }]}>Arista + 1</Text>
          </Pressable>
        </View>
      </View>
      <Text style={[styles.estado, completo && { color: '#86efac' }]}>
        {completo
          ? 'Las mismas 64 piezas: lado 8 en el cuadrado (√64 = 8) y arista 4 en el cubo (∛64 = 4).'
          : 'Agranda las dos figuras hasta usar exactamente 64 piezas.'}
      </Text>
    </Tarjeta>
  );
}

// ─── Paso: rueda de candidatos (∛(−8) y √(−9)) ───────────────────────────────────────────

const CANDIDATOS = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
const ITEM = 56;

function Rueda({ valor, onCambiar }: { valor: number; onCambiar: (v: number) => void }) {
  const [ancho, setAncho] = useState(0);
  const ref = useRef<ScrollView>(null);
  const relleno = Math.max(0, (ancho - ITEM) / 2);

  const alSoltar = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / ITEM);
    const v = CANDIDATOS[Math.max(0, Math.min(CANDIDATOS.length - 1, i))];
    if (v !== valor) onCambiar(v);
  };

  return (
    <View style={styles.rueda} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <View pointerEvents="none" style={styles.ruedaVentana} />
      {ancho > 0 && (
        <ScrollView
          ref={ref}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={ITEM}
          decelerationRate="fast"
          contentOffset={{ x: CANDIDATOS.indexOf(valor) * ITEM, y: 0 }}
          contentContainerStyle={{ paddingHorizontal: relleno }}
          onMomentumScrollEnd={alSoltar}
          onScrollEndDrag={alSoltar}>
          {CANDIDATOS.map((c, i) => (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={`Candidato ${fmt(c)}`}
              onPress={() => {
                ref.current?.scrollTo({ x: i * ITEM, animated: true });
                onCambiar(c);
              }}
              style={styles.ruedaItem}>
              <Text style={[styles.ruedaTxt, c === valor && styles.ruedaTxtSel]}>{fmt(c)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const RETOS = [
  { titulo: '∛(−8)', exp: 3, objetivo: -8, existe: true },
  { titulo: '√(−9)', exp: 2, objetivo: -9, existe: false },
];

/** Probar candidatos: (−2)³ = −8, pero ningún número al cuadrado da −9. */
export function EscenaRuedaCandidatos({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [reto, setReto] = useState(acertado ? RETOS.length : 0);
  const [candidato, setCandidato] = useState(1);
  const [pruebas, setPruebas] = useState<{ c: number; r: number }[]>([]);
  const logrado = reto >= RETOS.length;
  const actual = RETOS[reto];

  const probar = () => {
    if (!actual) return;
    const r = candidato ** actual.exp;
    setPruebas([{ c: candidato, r }, ...pruebas.filter((p) => p.c !== candidato)].slice(0, 4));
    if (actual.existe && r === actual.objetivo) {
      setReto(reto + 1);
      setPruebas([]);
    }
  };

  const noExiste = () => {
    if (!actual) return;
    if (actual.existe) {
      onError('Sí existe: con un índice impar el signo se conserva. Prueba candidatos negativos.');
      return;
    }
    if (pruebas.length < 2) {
      onError('Antes de decidir, prueba al menos un número positivo y uno negativo.');
      return;
    }
    setReto(reto + 1);
    onCompletado();
  };

  return (
    <Tarjeta logrado={logrado}>
      {logrado ? (
        <>
          <Text style={styles.retoTitulo}>∛(−8) = −2 · √(−9) no existe en los reales</Text>
          <Resultado texto="Índice impar: conserva el signo. Índice par de un negativo: no hay número real" />
        </>
      ) : (
        <>
          <Text style={styles.retoTitulo}>
            {actual.titulo} <Text style={styles.retoSub}>· ¿qué número elevado a {actual.exp} da {fmt(actual.objetivo)}?</Text>
          </Text>
          <Rueda valor={candidato} onCambiar={setCandidato} />
          <View style={styles.pruebas}>
            {pruebas.map((p) => (
              <Animated.Text key={`${reto}-${p.c}`} entering={FadeIn.duration(180).reduceMotion(RM)} style={[styles.pruebaTxt, { color: p.r === actual.objetivo ? '#86efac' : '#fca5a5' }]}>
                ({fmt(p.c)}){actual.exp === 3 ? '³' : '²'} = {fmt(p.r)}
              </Animated.Text>
            ))}
          </View>
          <View style={styles.fila}>
            <BotonMarca texto={`Elevar a ${actual.exp}`} icono="flash-outline" onPress={probar} compacto />
            <Pressable
              accessibilityRole="button"
              onPress={noExiste}
              style={({ pressed }) => [styles.botonNoExiste, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
              <Text style={styles.botonNoExisteTxt}>No existe en los reales</Text>
            </Pressable>
          </View>
          <Text style={styles.estado}>Gira la rueda (o toca un número) y pruébalo.</Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Paso: racionalizar 6/√3 multiplicando por «un 1 disfrazado» ─────────────────────────

const TARJETAS_UNO = [
  { texto: '3/3', error: '3/3 vale 1, pero no saca la raíz de abajo: quedaría 18/(3√3).' },
  { texto: '√3/√3' },
  { texto: '√3/3', error: '√3/3 no vale 1: multiplicar por eso cambia el valor de la fracción.' },
  { texto: '1/√3', error: '1/√3 no vale 1 y además agrega otra raíz abajo.' },
];

/** 6/√3 · √3/√3 = 6√3/3 = 2√3. */
export function EscenaRacionalizar({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [etapa, setEtapa] = useState(acertado ? 3 : 0);
  const logrado = etapa >= 3;

  useEffect(() => {
    if (etapa === 0 || etapa >= 3) return;
    const t = setTimeout(() => {
      const siguiente = etapa + 1;
      setEtapa(siguiente);
      if (siguiente === 3) onCompletado();
    }, 900);
    return () => clearTimeout(t);
  }, [etapa, onCompletado]);

  const elegir = (i: number) => {
    if (etapa > 0) return;
    const t = TARJETAS_UNO[i];
    if (t.error) {
      onError(t.error);
      return;
    }
    setEtapa(1);
  };

  const numerador = etapa === 0 ? '6' : etapa === 3 ? '2√3' : '6√3';
  const denominador = etapa === 0 ? '√3' : etapa === 1 ? '√3 · √3' : etapa === 2 ? '3' : '';

  return (
    <Tarjeta logrado={logrado}>
      <View style={styles.fraccionCaja}>
        <Animated.Text key={`n${numerador}`} entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.fraccionNum}>
          {numerador}
        </Animated.Text>
        {denominador ? (
          <>
            <View style={styles.raya} />
            <Animated.Text key={`d${denominador}`} entering={ZoomIn.duration(240).reduceMotion(RM)} style={[styles.fraccionNum, { color: etapa === 2 ? '#86efac' : C_ROSA }]}>
              {denominador}
            </Animated.Text>
          </>
        ) : null}
      </View>
      <Text style={styles.cuenta}>
        {etapa === 0
          ? 'Abajo hay una raíz. Multiplica por un 1 que la haga desaparecer.'
          : etapa === 1
            ? '√3 · √3 = 3: la raíz de abajo se va.'
            : etapa === 2
              ? '6√3 / 3: ahora se simplifica 6 ÷ 3.'
              : ''}
      </Text>

      {logrado ? (
        <Resultado texto="6/√3 = 6√3/3 = 2√3" />
      ) : etapa === 0 ? (
        <View style={styles.tarjetasUno}>
          {TARJETAS_UNO.map((t, i) => (
            <Pressable
              key={t.texto}
              accessibilityRole="button"
              accessibilityLabel={`Multiplicar por ${t.texto}`}
              onPress={() => elegir(i)}
              style={({ pressed }) => [styles.tarjetaUno, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
              <Text style={styles.tarjetaUnoTxt}>× {t.texto}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Tarjeta>
  );
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const IDEAS = [
  { regla: 'ⁿ√a = b  ⇔  bⁿ = a', detalle: 'La raíz deshace la potencia', color: C_A },
  { regla: '√64 = 8 · ∛64 = 4', detalle: 'El índice dice qué potencia se deshace', color: C_V },
  { regla: '∛(−8) = −2 · √(−9) ∉ ℝ', detalle: 'Índice impar conserva el signo; par de negativo no existe', color: C_ROSA },
  { regla: 'a^(m/n) = ⁿ√(aᵐ)', detalle: '8^(2/3) = (∛8)² = 4', color: C_AMB },
];

/** Gráfico de cierre de L50. */
export function GraficoRaicesIndice() {
  return (
    <View style={styles.contenedor}>
      {IDEAS.map((r, i) => (
        <Animated.View
          key={r.regla}
          entering={FlipInXDown.duration(380).delay(i * 160).reduceMotion(RM)}
          style={[styles.idea, { borderColor: `${r.color}66` }]}>
          <Text style={[styles.ideaRegla, { color: r.color }]}>{r.regla}</Text>
          <Text style={styles.ideaDetalle}>{r.detalle}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 8 },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  fila: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  cuenta: { color: '#ffffff', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  // Cuadrado y cubo
  dosFiguras: { flexDirection: 'row', gap: 8 },
  figura: { flex: 1, alignItems: 'center', gap: 6, padding: 8, borderRadius: 16, backgroundColor: '#0B1020', minHeight: 230 },
  figuraTitulo: { fontSize: 14, fontWeight: '900' },
  figuraCuenta: { color: '#ffffff', fontSize: 17, fontWeight: '900', fontVariant: ['tabular-nums'] },
  botonCrecer: { alignSelf: 'stretch', minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1.5, marginTop: 'auto' },
  botonCrecerTxt: { fontSize: 14, fontWeight: '900' },
  // Rueda
  retoTitulo: { color: '#ffffff', fontSize: 24, fontWeight: '900', textAlign: 'center' },
  retoSub: { color: colors.textSecondary, fontSize: 14, fontWeight: '700' },
  rueda: { height: 64, borderRadius: 16, backgroundColor: '#0B1020', justifyContent: 'center', overflow: 'hidden' },
  ruedaVentana: { position: 'absolute', alignSelf: 'center', width: ITEM, top: 6, bottom: 6, borderRadius: 12, borderWidth: 2, borderColor: C_AMB, backgroundColor: 'rgba(251,191,36,0.10)' },
  ruedaItem: { width: ITEM, height: 64, alignItems: 'center', justifyContent: 'center' },
  ruedaTxt: { color: colors.textMuted, fontSize: 19, fontWeight: '900' },
  ruedaTxtSel: { color: '#ffffff', fontSize: 23 },
  pruebas: { minHeight: 26, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  pruebaTxt: { fontSize: 16, fontWeight: '900', fontVariant: ['tabular-nums'] },
  botonNoExiste: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(248,113,113,0.6)',
    backgroundColor: 'rgba(248,113,113,0.1)',
  },
  botonNoExisteTxt: { color: '#fca5a5', fontSize: 13.5, fontWeight: '900', textAlign: 'center' },
  // Racionalizar
  fraccionCaja: { alignItems: 'center', gap: 6, paddingVertical: 16, borderRadius: 16, backgroundColor: '#0B1020' },
  fraccionNum: { color: '#ffffff', fontSize: 34, fontWeight: '900' },
  raya: { width: 140, height: 3, borderRadius: 2, backgroundColor: '#e2e8f0' },
  tarjetasUno: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tarjetaUno: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#3b4a6b',
    borderBottomWidth: 4,
    backgroundColor: '#1b2440',
  },
  tarjetaUnoTxt: { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  // Cierre
  idea: { gap: 2, padding: 12, borderRadius: 16, borderWidth: 1.5, backgroundColor: '#0B1020' },
  ideaRegla: { fontSize: 17, fontWeight: '900' },
  ideaDetalle: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
});
