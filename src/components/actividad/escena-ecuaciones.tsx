import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, ZoomIn, ZoomOut } from 'react-native-reanimated';

import {
  BotonMarca,
  Resultado,
  Stepper,
  Tarjeta,
  type PropsEscenaPaso,
} from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas de L10 (Ecuaciones Lineales): una ecuación es una balanza en equilibrio. Las cajas
 * cerradas pesan x y las pesas pesan 1. Lo que se quita de un platillo se quita del otro.
 */

const colors = Colors.dark;
const C_X = '#a78bfa';
const C_NUM = '#fbbf24';
const C_ROJO = '#f87171';
const C_OK = '#4ade80';

type Lado = 'izq' | 'der';
type Pieza = 'caja' | 'pesa';
type Platillo = { cajas: number; pesas: number };

const peso = (p: Platillo, x: number) => p.cajas * x + p.pesas;

/** «3x + 4», «x», «15» o «0» según lo que hay en un platillo. */
function expresion(p: Platillo): string {
  const partes: string[] = [];
  if (p.cajas > 0) partes.push(p.cajas === 1 ? 'x' : `${p.cajas}x`);
  if (p.pesas > 0) partes.push(String(p.pesas));
  return partes.length ? partes.join(' + ') : '0';
}

/** Inclinación del brazo en grados: positivo baja el platillo derecho. */
function inclinacion(izq: number, der: number): number {
  return Math.max(-14, Math.min(14, (der - izq) * 2.5));
}

// ─── Piezas con volumen ──────────────────────────────────────────────────────────────────

function Caja({ etiqueta = 'x' }: { etiqueta?: string }) {
  return (
    <View style={styles.cajaCanto}>
      <LinearGradient colors={['#ddd6fe', '#7c3aed']} start={{ x: 0, y: 0 }} end={{ x: 0.35, y: 1 }} style={styles.caja}>
        <Text style={styles.cajaTxt}>{etiqueta}</Text>
      </LinearGradient>
    </View>
  );
}

function Pesa() {
  return (
    <View style={styles.pesaCanto}>
      <LinearGradient colors={['#fef3c7', '#f59e0b']} start={{ x: 0, y: 0 }} end={{ x: 0.35, y: 1 }} style={styles.pesa} />
    </View>
  );
}

// ─── Balanza ─────────────────────────────────────────────────────────────────────────────

type ItemPlatillo = { id: string; pieza: Pieza };

function Balanza({
  izq,
  der,
  angulo,
  elegido,
  onTocar,
  etiquetaCaja = 'x',
}: {
  izq: Platillo;
  der: Platillo;
  angulo: number;
  elegido?: string | null;
  onTocar?: (lado: Lado, pieza: Pieza, id: string) => void;
  etiquetaCaja?: string;
}) {
  const items = (lado: Lado, p: Platillo): ItemPlatillo[] => [
    ...Array.from({ length: p.cajas }, (_, i) => ({ id: `${lado}-c-${i}`, pieza: 'caja' as const })),
    ...Array.from({ length: p.pesas }, (_, i) => ({ id: `${lado}-p-${i}`, pieza: 'pesa' as const })),
  ];

  const transicion = {
    transitionProperty: 'transform',
    transitionDuration: 320,
    transitionTimingFunction: 'ease-in-out',
  } as const;

  const renderPlatillo = (lado: Lado, p: Platillo) => (
    <Animated.View style={[styles.platillo, { transform: [{ rotate: `${-angulo}deg` }] }, transicion]}>
      <View style={styles.platilloItems}>
        {items(lado, p).map((it) => {
          const sel = elegido === it.id;
          const contenido = it.pieza === 'caja' ? <Caja etiqueta={etiquetaCaja} /> : <Pesa />;
          return (
            <Animated.View key={it.id} exiting={ZoomOut.duration(200).reduceMotion(ReduceMotion.System)}>
              {onTocar ? (
                <Pressable
                  onPress={() => onTocar(lado, it.pieza, it.id)}
                  hitSlop={4}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel }}
                  accessibilityLabel={`${it.pieza === 'caja' ? 'Caja' : 'Pesa'} del platillo ${lado === 'izq' ? 'izquierdo' : 'derecho'}`}
                  style={styles.toque}>
                  <Animated.View
                    style={[
                      styles.halo,
                      sel && styles.haloActivo,
                      {
                        transform: [{ translateY: sel ? -5 : 0 }, { scale: sel ? 1.08 : 1 }],
                        transitionProperty: 'transform',
                        transitionDuration: 140,
                        transitionTimingFunction: 'ease-out',
                      },
                    ]}>
                    {contenido}
                  </Animated.View>
                </Pressable>
              ) : (
                <View style={styles.halo}>{contenido}</View>
              )}
            </Animated.View>
          );
        })}
      </View>
      <LinearGradient colors={['#94a3b8', '#475569']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.plato} />
    </Animated.View>
  );

  return (
    <View style={styles.balanza} accessibilityLabel={`Balanza: ${expresion(izq)} a la izquierda y ${expresion(der)} a la derecha`}>
      <Animated.View style={[styles.brazo, { transform: [{ rotate: `${angulo}deg` }] }, transicion]}>
        <View style={styles.barra} />
        {renderPlatillo('izq', izq)}
        {renderPlatillo('der', der)}
      </Animated.View>
      <View style={styles.pie}>
        <View style={styles.triangulo} />
        <View style={styles.base} />
      </View>
    </View>
  );
}

function Ecuacion({ izq, der, equilibrio }: { izq: Platillo; der: Platillo; equilibrio: boolean }) {
  return (
    <Text style={styles.ecuacion}>
      <Text style={{ color: C_X }}>{expresion(izq)}</Text>
      <Text style={{ color: equilibrio ? C_OK : C_ROJO }}>{equilibrio ? '  =  ' : '  ≠  '}</Text>
      <Text style={{ color: C_NUM }}>{expresion(der)}</Text>
    </Text>
  );
}

// ─── Intro: equilibrar x + 2 con pesas ───────────────────────────────────────────────────

const X_INTRO = 3;
const IZQ_INTRO: Platillo = { cajas: 1, pesas: 2 };

/** Fase Descubrir: el alumno agrega pesas a la derecha hasta equilibrar la caja y 2 pesas. */
export function EscenaEcuacionesIntro({ onMeta }: { onMeta: () => void }) {
  const [derecha, setDerecha] = useState(1);
  const [descubierto, setDescubierto] = useState(false);
  const der: Platillo = { cajas: 0, pesas: derecha };
  const izqPeso = peso(IZQ_INTRO, X_INTRO);
  const equilibrio = izqPeso === derecha;

  const cambiar = (delta: number) => {
    const nuevo = Math.max(0, Math.min(9, derecha + delta));
    setDerecha(nuevo);
    if (nuevo === izqPeso && !descubierto) {
      setDescubierto(true);
      onMeta();
    }
  };

  return (
    <Tarjeta logrado={equilibrio}>
      <Ecuacion izq={IZQ_INTRO} der={der} equilibrio={equilibrio} />
      <Balanza
        izq={IZQ_INTRO}
        der={der}
        angulo={inclinacion(izqPeso, derecha)}
        etiquetaCaja={descubierto ? String(X_INTRO) : '?'}
      />
      <Text style={[styles.estado, equilibrio && { color: '#86efac' }]}>
        {equilibrio
          ? '¡Equilibrio! La caja pesa lo mismo que 3 pesas.'
          : izqPeso > derecha
            ? 'Baja el lado izquierdo: le falta peso a la derecha.'
            : 'Baja el lado derecho: sobra peso a la derecha.'}
      </Text>
      <Stepper
        etiqueta="Pesas a la derecha"
        valor={String(derecha)}
        color={C_NUM}
        onMenos={() => cambiar(-1)}
        onMas={() => cambiar(1)}
        menosDeshabilitado={derecha <= 0}
        masDeshabilitado={derecha >= 9}
        accesibleMenos="Quitar una pesa a la derecha"
        accesibleMas="Agregar una pesa a la derecha"
      />
    </Tarjeta>
  );
}

// ─── Pasos: quitar pares iguales y repartir ──────────────────────────────────────────────

/**
 * Se quitan piezas iguales de a pares (una de cada platillo) hasta dejar solo cajas a la
 * izquierda y solo pesas a la derecha; después el alumno reparte las pesas entre las cajas.
 */
function BalanzaQuitar({
  inicio,
  x,
  acertado,
  onError,
  onCompletado,
}: PropsEscenaPaso & { inicio: { izq: Platillo; der: Platillo }; x: number }) {
  const final = {
    izq: { cajas: inicio.izq.cajas - inicio.der.cajas, pesas: 0 },
    der: { cajas: 0, pesas: inicio.der.pesas - inicio.izq.pesas },
  };
  const [izq, setIzq] = useState<Platillo>(acertado ? final.izq : inicio.izq);
  const [der, setDer] = useState<Platillo>(acertado ? final.der : inicio.der);
  const [elegido, setElegido] = useState<{ lado: Lado; pieza: Pieza; id: string } | null>(null);
  const [anguloError, setAnguloError] = useState<number | null>(null);
  const [reparto, setReparto] = useState(acertado ? x : 1);
  const [logrado, setLogrado] = useState(acertado);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (temporizador.current) clearTimeout(temporizador.current);
  }, []);

  const listoParaRepartir = izq.pesas === 0 && der.cajas === 0;

  /** Muestra por un momento cómo se inclinaría la balanza con el movimiento equivocado. */
  const mostrarDesequilibrio = (nuevaIzq: Platillo, nuevaDer: Platillo) => {
    setAnguloError(inclinacion(peso(nuevaIzq, x), peso(nuevaDer, x)));
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAnguloError(null), 900);
  };

  const quitar = (p: Platillo, pieza: Pieza): Platillo =>
    pieza === 'caja' ? { ...p, cajas: p.cajas - 1 } : { ...p, pesas: p.pesas - 1 };

  const tocar = (lado: Lado, pieza: Pieza, id: string) => {
    if (listoParaRepartir || logrado) return;
    if (!elegido || elegido.id === id) {
      setElegido(elegido?.id === id ? null : { lado, pieza, id });
      return;
    }
    const primero = elegido;
    setElegido(null);
    if (primero.lado === lado) {
      const nuevaIzq = lado === 'izq' ? quitar(quitar(izq, primero.pieza), pieza) : izq;
      const nuevaDer = lado === 'der' ? quitar(quitar(der, primero.pieza), pieza) : der;
      mostrarDesequilibrio(nuevaIzq, nuevaDer);
      onError('Las dos piezas eran del mismo platillo: si las quitas, la balanza se inclina. Toca una pieza de cada lado.');
      return;
    }
    if (primero.pieza !== pieza) {
      const piezaIzq = primero.lado === 'izq' ? primero.pieza : pieza;
      const piezaDer = primero.lado === 'der' ? primero.pieza : pieza;
      mostrarDesequilibrio(quitar(izq, piezaIzq), quitar(der, piezaDer));
      onError('Una caja y una pesa no pesan lo mismo: la balanza se desequilibra. Quita una caja de cada lado o una pesa de cada lado.');
      return;
    }
    setIzq(quitar(izq, pieza));
    setDer(quitar(der, pieza));
  };

  const comprobarReparto = () => {
    if (logrado) return;
    if (reparto * izq.cajas === der.pesas) {
      setLogrado(true);
      onCompletado();
      return;
    }
    onError(
      `Con ${reparto} pesas en cada caja, las ${izq.cajas} cajas pesarían ${reparto * izq.cajas}, pero al otro lado hay ${der.pesas}. Reparte las ${der.pesas} pesas en ${izq.cajas} grupos iguales.`
    );
  };

  const angulo = anguloError ?? 0;

  return (
    <Tarjeta logrado={logrado}>
      <Ecuacion izq={izq} der={der} equilibrio={anguloError === null} />
      <Balanza
        izq={izq}
        der={der}
        angulo={angulo}
        elegido={elegido?.id ?? null}
        onTocar={listoParaRepartir ? undefined : tocar}
        etiquetaCaja={logrado ? String(x) : 'x'}
      />

      {!listoParaRepartir ? (
        <Text style={styles.estado}>
          {elegido ? 'Ahora toca una pieza igual en el otro platillo.' : 'Toca una pieza y luego una igual del otro lado.'}
        </Text>
      ) : logrado ? (
        <Resultado texto={`${expresion(izq)} = ${der.pesas} → x = ${x}`} />
      ) : (
        <Animated.View entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)} style={styles.reparto}>
          <View style={styles.repartoTitulo}>
            <Ionicons name="git-branch-outline" size={16} color={C_NUM} />
            <Text style={styles.repartoTxt}>
              Quedaron {izq.cajas} cajas y {der.pesas} pesas. ¿Cuántas pesas hay en cada caja?
            </Text>
          </View>
          <View style={styles.grupos}>
            {Array.from({ length: izq.cajas }, (_, g) => (
              <Animated.View key={`${g}-${reparto}`} entering={ZoomIn.duration(180).reduceMotion(ReduceMotion.System)} style={styles.grupo}>
                <Caja />
                <View style={styles.grupoPesas}>
                  {Array.from({ length: reparto }, (_, i) => (
                    <Pesa key={i} />
                  ))}
                </View>
              </Animated.View>
            ))}
          </View>
          <Text style={[styles.estado, { color: reparto * izq.cajas === der.pesas ? '#86efac' : colors.textSecondary }]}>
            {izq.cajas} × {reparto} = {reparto * izq.cajas} pesas
          </Text>
          <Stepper
            etiqueta="Pesas por caja"
            valor={String(reparto)}
            color={C_NUM}
            onMenos={() => setReparto((r) => Math.max(1, r - 1))}
            onMas={() => setReparto((r) => Math.min(9, r + 1))}
            menosDeshabilitado={reparto <= 1}
            masDeshabilitado={reparto >= 9}
            accesibleMenos="Una pesa menos por caja"
            accesibleMas="Una pesa más por caja"
          />
          <BotonMarca texto="Comprobar reparto" icono="checkmark-done" onPress={comprobarReparto} />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

/** 3x + 4 = 19: quitar 4 pesas de cada lado y repartir 15 entre 3 cajas. */
export function EscenaBalanzaSimple(props: PropsEscenaPaso) {
  return <BalanzaQuitar {...props} x={5} inicio={{ izq: { cajas: 3, pesas: 4 }, der: { cajas: 0, pesas: 19 } }} />;
}

/** 5x + 2 = 2x + 14: quitar 2 cajas y 2 pesas de cada lado y repartir 12 entre 3 cajas. */
export function EscenaBalanzaAmbos(props: PropsEscenaPaso) {
  return <BalanzaQuitar {...props} x={4} inicio={{ izq: { cajas: 5, pesas: 2 }, der: { cajas: 2, pesas: 14 } }} />;
}

// ─── Cierre ──────────────────────────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { titulo: 'Balanza', regla: 'Lo que haces en un lado, hazlo en el otro', ejemplo: '3x + 4 − 4 = 19 − 4', color: C_X },
  { titulo: 'Despejar', regla: 'Usa la operación inversa: + ↔ −, × ↔ ÷', ejemplo: '3x = 15 → x = 15 ÷ 3', color: C_NUM },
  { titulo: 'Comprobar', regla: 'Reemplaza x en la ecuación original', ejemplo: '3 · 5 + 4 = 19 ✓', color: C_OK },
];

/** Gráfico animado de cierre de L10. */
export function GraficoEcuacionesAnimado() {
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
      {REGLAS_CIERRE.map((r, i) => (
        <View key={r.titulo} style={[styles.cierreFila, { opacity: visibles > i ? 1 : 0.25 }]}>
          <View style={[styles.cierreBadge, { borderColor: `${r.color}66`, backgroundColor: `${r.color}18` }]}>
            <Text style={[styles.cierreBadgeTxt, { color: r.color }]}>{r.titulo}</Text>
          </View>
          <View style={styles.cierreTextos}>
            <Text style={styles.cierreRegla}>{r.regla}</Text>
            <Text style={[styles.cierreEjemplo, { color: r.color }]}>{r.ejemplo}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  ecuacion: { fontSize: 26, fontWeight: '900', textAlign: 'center', fontVariant: ['tabular-nums'] },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  // Piezas
  cajaCanto: { width: 30, height: 33, borderRadius: 7, backgroundColor: '#3b0764' },
  caja: {
    width: 30,
    height: 30,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cajaTxt: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
  pesaCanto: { width: 14, height: 17, borderRadius: 4, backgroundColor: '#92400e' },
  pesa: { width: 14, height: 14, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)' },
  // Balanza
  balanza: { minHeight: 210, justifyContent: 'flex-end', paddingHorizontal: 4, paddingTop: 10, borderRadius: 16, backgroundColor: '#0B1020' },
  brazo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: -4, zIndex: 2 },
  barra: { position: 'absolute', left: '12%', right: '12%', bottom: 2, height: 7, borderRadius: 4, backgroundColor: '#64748b' },
  platillo: { width: '47%', alignItems: 'center' },
  platilloItems: {
    minHeight: 104,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'flex-end',
    alignItems: 'flex-end',
    gap: 2,
    paddingHorizontal: 2,
  },
  plato: { width: '100%', height: 9, borderRadius: 5 },
  toque: { minWidth: 22, minHeight: 34, alignItems: 'center', justifyContent: 'flex-end' },
  halo: { padding: 2, borderRadius: 8, borderWidth: 2, borderColor: 'transparent' },
  haloActivo: { borderColor: '#ffffff', backgroundColor: 'rgba(255,255,255,0.10)' },
  pie: { alignItems: 'center' },
  triangulo: {
    width: 0,
    height: 0,
    borderLeftWidth: 16,
    borderRightWidth: 16,
    borderBottomWidth: 30,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#475569',
  },
  base: { width: 90, height: 8, borderRadius: 4, backgroundColor: '#334155', marginBottom: 8 },
  // Reparto
  reparto: { gap: 10 },
  repartoTitulo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  repartoTxt: { flex: 1, color: '#fde68a', fontSize: 13.5, fontWeight: '800' },
  grupos: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  grupo: {
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#0B1020',
    borderWidth: 1,
    borderColor: '#2A3550',
    maxWidth: 96,
  },
  grupoPesas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 2, maxWidth: 76 },
  // Cierre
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
  cierreBadge: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1, minWidth: 92, alignItems: 'center' },
  cierreBadgeTxt: { fontSize: 12, fontWeight: '900' },
  cierreTextos: { flex: 1, gap: 2 },
  cierreRegla: { color: '#e2e8f0', fontSize: 13, lineHeight: 18 },
  cierreEjemplo: { fontSize: 13, fontWeight: '900' },
});
