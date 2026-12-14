import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FlipInEasyY, ReduceMotion, ZoomIn, ZoomOut } from 'react-native-reanimated';

import { BotonMarca, Resultado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * Escenas manipulables de L9 (Expresiones Algebraicas) con fichas algebraicas: barra = x,
 * cuadrado grande = x², cuadradito = 1; las fichas rojas son negativas. Cada escena valida la
 * acción del estudiante y avisa al motor con `onError` (pista específica) u `onCompletado`.
 */

const colors = Colors.dark;
const C_X = '#a78bfa';
const C_X2 = '#22d3ee';
const C_NUM = '#fbbf24';
const C_NEG = '#f87171';

type Tipo = 'x2' | 'x' | 'uno';
type Forma = Tipo | 'xh';
const COLOR: Record<Tipo, string> = { x2: C_X2, x: C_X, uno: C_NUM };
const NOMBRE: Record<Tipo, string> = { x2: 'x²', x: 'x', uno: '1' };
const peso = (n: number) => `$${n.toLocaleString('es-CL')}`;

// ─── Ficha con volumen (degradado + canto inferior) ──────────────────────────────────────

const PALETA = {
  x: { claro: '#ddd6fe', base: '#8b5cf6', canto: '#4c1d95' },
  x2: { claro: '#cffafe', base: '#06b6d4', canto: '#155e75' },
  uno: { claro: '#fef3c7', base: '#f59e0b', canto: '#92400e' },
  neg: { claro: '#fee2e2', base: '#ef4444', canto: '#7f1d1d' },
  neutra: { claro: '#e2e8f0', base: '#64748b', canto: '#1e293b' },
};
const MEDIDA: Record<Forma, [number, number]> = { x: [16, 50], xh: [50, 16], x2: [50, 50], uno: [16, 16] };
const CANTO = 3;

export function Ficha3D({
  tipo,
  negativa = false,
  neutra = false,
  escala = 1,
}: {
  tipo: Forma;
  negativa?: boolean;
  neutra?: boolean;
  escala?: number;
}) {
  const p = neutra ? PALETA.neutra : negativa ? PALETA.neg : PALETA[tipo === 'xh' ? 'x' : tipo];
  const [w, h] = MEDIDA[tipo].map((v) => Math.round(v * escala));
  const r = Math.round((tipo === 'uno' ? 4 : 7) * escala);
  return (
    <View style={{ width: w, height: h + CANTO, borderRadius: r, backgroundColor: p.canto }}>
      <LinearGradient
        colors={[p.claro, p.base]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.35, y: 1 }}
        style={{ width: w, height: h, borderRadius: r, borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)' }}
      />
    </View>
  );
}

function Leyenda() {
  const items: { tipo: Tipo; neg: boolean; txt: string }[] = [
    { tipo: 'x', neg: false, txt: 'x' },
    { tipo: 'x', neg: true, txt: '−x' },
    { tipo: 'uno', neg: false, txt: '1' },
    { tipo: 'uno', neg: true, txt: '−1' },
  ];
  return (
    <View style={styles.leyenda}>
      {items.map((it) => (
        <View key={it.txt} style={styles.leyendaItem}>
          <Ficha3D tipo={it.tipo} negativa={it.neg} escala={it.tipo === 'x' ? 0.55 : 0.8} />
          <Text style={[styles.leyendaTxt, { color: it.neg ? C_NEG : COLOR[it.tipo] }]}>{it.txt}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Cine: cambiar x y observar el total ─────────────────────────────────────────────────

const META_CINE = 20800;

/** 5x + 800: el estudiante cambia el precio x y descubre cuánto mueve el total cada $500. */
export function EscenaCine({ acertado, onCompletado }: PropsEscenaPaso) {
  const [x, setX] = useState(acertado ? 4000 : 2500);
  const [anterior, setAnterior] = useState<number | null>(null);
  const avisado = useRef(acertado);
  const total = 5 * x + 800;
  const logrado = total === META_CINE;

  const cambiar = (delta: number) => {
    const nuevo = x + delta;
    if (nuevo < 1000 || nuevo > 8000 || avisado.current) return;
    setAnterior(x);
    setX(nuevo);
    if (5 * nuevo + 800 === META_CINE) {
      avisado.current = true;
      onCompletado();
    }
  };

  const diferencia = anterior === null ? 0 : 5 * (x - anterior);
  const avance = Math.min(1, total / META_CINE);
  const partes = [
    { simbolo: '5', nombre: 'coeficiente', signif: 'entradas', color: C_X },
    { simbolo: 'x', nombre: 'variable', signif: 'precio', color: C_X2 },
    { simbolo: '800', nombre: 'constante', signif: 'cargo fijo', color: C_NUM },
  ];

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.expresionGrande}>
        <Text style={{ color: C_X }}>5</Text>
        <Text style={{ color: C_X2 }}>x</Text>
        <Text style={styles.expresionOp}> + </Text>
        <Text style={{ color: C_NUM }}>800</Text>
      </Text>

      <View style={styles.filaPartes}>
        {partes.map((p) => (
          <View key={p.nombre} style={[styles.parte, { borderColor: `${p.color}66`, backgroundColor: `${p.color}14` }]}>
            <Text style={[styles.parteSimbolo, { color: p.color }]}>{p.simbolo}</Text>
            <Text style={styles.parteNombre}>{p.nombre}</Text>
            <Text style={styles.parteSignif}>{p.signif}</Text>
          </View>
        ))}
      </View>

      <View style={styles.stepper}>
        <BotonMarca
          texto=""
          icono="remove"
          compacto
          accesible="Bajar el precio 500 pesos"
          deshabilitado={logrado || x <= 1000}
          onPress={() => cambiar(-500)}
        />
        <View style={styles.stepValor}>
          <Text style={styles.stepEtiqueta}>Precio de una entrada</Text>
          <Text style={[styles.stepNumero, { color: C_X2 }]}>x = {peso(x)}</Text>
          <Text style={styles.stepPaso}>de a $500</Text>
        </View>
        <BotonMarca
          texto=""
          icono="add"
          compacto
          accesible="Subir el precio 500 pesos"
          deshabilitado={logrado || x >= 8000}
          onPress={() => cambiar(500)}
        />
      </View>

      <View style={styles.panelTotal}>
        <Text style={styles.cuentaTxt}>
          5 · {peso(x)} + $800 = {peso(5 * x)} + $800
        </Text>
        <Text style={[styles.total, logrado && { color: '#4ade80' }]}>{peso(total)}</Text>
        <View style={styles.barraMeta}>
          <Animated.View
            style={[
              styles.barraMetaRelleno,
              {
                width: `${Math.round(avance * 100)}%`,
                backgroundColor: logrado ? '#4ade80' : '#8b5cf6',
                transitionProperty: ['width', 'backgroundColor'],
                transitionDuration: 220,
                transitionTimingFunction: 'ease-out',
              },
            ]}
          />
        </View>
        <Text style={styles.meta}>Meta: {peso(META_CINE)}</Text>
      </View>

      {diferencia !== 0 && (
        <Animated.View
          key={`${x}`}
          entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)}
          style={styles.deltaPill}>
          <Ionicons name={diferencia > 0 ? 'trending-up' : 'trending-down'} size={16} color="#c4b5fd" />
          <Text style={styles.deltaTxt}>
            x {diferencia > 0 ? '+' : '−'}$500 → total {diferencia > 0 ? '+' : '−'}
            {peso(Math.abs(diferencia))}
          </Text>
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Mesa de fichas: anular pares y el menos que da vuelta el paréntesis ─────────────────

type TipoMesa = 'x' | 'uno';
type Ficha = { id: number; tipo: TipoMesa; signo: 1 | -1; grupo: 0 | 1 };

/** Cada grupo es una lista de [tipo, cantidad con signo]; ej. [['x', 4], ['x', -1]]. */
function crearFichas(grupos: [TipoMesa, number][][]): Ficha[] {
  const lista: Ficha[] = [];
  grupos.forEach((g, grupo) => {
    g.forEach(([tipo, cantidad]) => {
      for (let i = 0; i < Math.abs(cantidad); i++) {
        lista.push({ id: lista.length, tipo, signo: cantidad > 0 ? 1 : -1, grupo: grupo as 0 | 1 });
      }
    });
  });
  return lista;
}

function signoDe(f: Ficha, volteado: boolean): 1 | -1 {
  return f.grupo === 1 && volteado ? (f.signo === 1 ? -1 : 1) : f.signo;
}

/** Ids que se anulan si se forman todos los pares posibles. */
function todosLosPares(fichas: Ficha[], volteado: boolean): number[] {
  const ids: number[] = [];
  (['x', 'uno'] as const).forEach((tipo) => {
    const pos = fichas.filter((f) => f.tipo === tipo && signoDe(f, volteado) > 0);
    const neg = fichas.filter((f) => f.tipo === tipo && signoDe(f, volteado) < 0);
    const k = Math.min(pos.length, neg.length);
    ids.push(...pos.slice(0, k).map((f) => f.id), ...neg.slice(0, k).map((f) => f.id));
  });
  return ids;
}

/** Lo que hay en la mesa escrito como expresión (ej. «4x − x + 5 − 2»). */
function expresionMesa(fichas: Ficha[], volteado: boolean): string {
  const cuenta = (tipo: TipoMesa, s: 1 | -1) => fichas.filter((f) => f.tipo === tipo && signoDe(f, volteado) === s).length;
  const terminos: [number, TipoMesa][] = (
    [
      [cuenta('x', 1), 'x'],
      [-cuenta('x', -1), 'x'],
      [cuenta('uno', 1), 'uno'],
      [-cuenta('uno', -1), 'uno'],
    ] as [number, TipoMesa][]
  ).filter(([n]) => n !== 0);
  if (terminos.length === 0) return '0';
  return terminos
    .map(([n, tipo], i) => {
      const abs = Math.abs(n);
      const cuerpo = tipo === 'x' ? (abs === 1 ? 'x' : `${abs}x`) : String(abs);
      if (i === 0) return n < 0 ? `−${cuerpo}` : cuerpo;
      return n < 0 ? `− ${cuerpo}` : `+ ${cuerpo}`;
    })
    .join(' ');
}

function MesaFichas({
  grupos,
  volteable,
  enunciado,
  textoVolteo,
  resultado,
  acertado,
  onError,
  onCompletado,
}: PropsEscenaPaso & {
  grupos: [TipoMesa, number][][];
  volteable: boolean;
  enunciado: string;
  textoVolteo?: string;
  resultado: string;
}) {
  const [fichas] = useState(() => crearFichas(grupos));
  const [volteado, setVolteado] = useState(acertado);
  const [animarVolteo, setAnimarVolteo] = useState(false);
  const [quitadas, setQuitadas] = useState<number[]>(() => (acertado ? todosLosPares(fichas, volteable) : []));
  const [elegida, setElegida] = useState<number | null>(null);
  const [ultimoCero, setUltimoCero] = useState<string | null>(null);

  const invertido = volteable && volteado;
  const vivas = fichas.filter((f) => !quitadas.includes(f.id));
  const listo = (!volteable || volteado) && todosLosPares(vivas, invertido).length === 0;

  const tocar = (f: Ficha) => {
    if (listo) return;
    if (volteable && !volteado) {
      setElegida(null);
      onError('Primero resuelve el menos de afuera: toca «−( )» para cambiar el signo de TODAS las fichas del paréntesis.');
      return;
    }
    if (elegida === null || elegida === f.id) {
      setElegida(elegida === f.id ? null : f.id);
      return;
    }
    const otra = fichas[elegida];
    setElegida(null);
    if (otra.tipo !== f.tipo) {
      onError('Una barra (x) y un cuadradito (1) no son semejantes: no se pueden anular entre sí.');
      return;
    }
    if (signoDe(otra, invertido) === signoDe(f, invertido)) {
      onError(
        signoDe(f, invertido) > 0
          ? 'Dos fichas positivas se juntan, no se anulan. Busca una positiva con una roja (negativa).'
          : 'Dos fichas rojas se juntan, no se anulan. Busca una roja con una positiva.'
      );
      return;
    }
    const nuevas = [...quitadas, otra.id, f.id];
    setQuitadas(nuevas);
    setUltimoCero(f.tipo === 'x' ? 'x + (−x) = 0' : '1 + (−1) = 0');
    const restantes = fichas.filter((g) => !nuevas.includes(g.id));
    if (todosLosPares(restantes, invertido).length === 0) onCompletado();
  };

  const renderGrupo = (grupo: 0 | 1) => {
    const delGrupo = vivas.filter((f) => f.grupo === grupo);
    return (['x', 'uno'] as const).map((tipo) => {
      const fila = delGrupo.filter((f) => f.tipo === tipo);
      if (fila.length === 0) return null;
      return (
        <View key={tipo} style={styles.filaFichas}>
          {fila.map((f) => {
            const neg = signoDe(f, invertido) < 0;
            const sel = elegida === f.id;
            return (
              <Animated.View
                key={`${f.id}-${neg ? 'n' : 'p'}`}
                entering={
                  animarVolteo && f.grupo === 1 ? FlipInEasyY.duration(380).reduceMotion(ReduceMotion.System) : undefined
                }
                exiting={ZoomOut.duration(200).reduceMotion(ReduceMotion.System)}>
                <Pressable
                  onPress={() => tocar(f)}
                  hitSlop={4}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel }}
                  accessibilityLabel={`Ficha ${neg ? 'negativa' : 'positiva'} ${tipo === 'x' ? 'x' : '1'}`}
                  style={styles.fichaToque}>
                  <Animated.View
                    style={[
                      styles.fichaHalo,
                      sel && styles.fichaHaloActivo,
                      {
                        transform: [{ translateY: sel ? -6 : 0 }, { scale: sel ? 1.08 : 1 }],
                        transitionProperty: 'transform',
                        transitionDuration: 140,
                        transitionTimingFunction: 'ease-out',
                      },
                    ]}>
                    <Ficha3D tipo={tipo} negativa={neg} />
                  </Animated.View>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      );
    });
  };

  const mostrarMesa = !volteable || volteado;

  return (
    <Tarjeta logrado={listo}>
      <View style={styles.cabeceraMesa}>
        <Text style={styles.enunciado}>{enunciado}</Text>
        {mostrarMesa && (
          <Text style={styles.mesaVivo}>
            Mesa: <Text style={styles.mesaVivoExpr}>{expresionMesa(vivas, invertido)}</Text>
          </Text>
        )}
      </View>

      <Leyenda />

      <View style={styles.paño}>
        <View style={styles.grupo}>{renderGrupo(0)}</View>

        {volteable && (
          <View style={styles.filaVolteo}>
            <View style={styles.menosCol}>
              <BotonMarca
                texto="−( )"
                compacto
                accesible="Aplicar el menos al paréntesis"
                deshabilitado={volteado}
                onPress={() => {
                  setAnimarVolteo(true);
                  setVolteado(true);
                  setElegida(null);
                }}
              />
            </View>
            <View style={[styles.grupo, styles.parentesis, volteado && styles.parentesisVolteado]}>{renderGrupo(1)}</View>
          </View>
        )}
      </View>

      {volteable && volteado && textoVolteo ? <Text style={styles.volteoTxt}>{textoVolteo}</Text> : null}

      {listo ? (
        <Resultado texto={resultado} />
      ) : (
        <View style={styles.estadoFila}>
          {ultimoCero ? (
            <Animated.View
              key={quitadas.length}
              entering={ZoomIn.duration(220).reduceMotion(ReduceMotion.System)}
              style={styles.ceroPill}>
              <Text style={styles.ceroTxt}>{ultimoCero}</Text>
            </Animated.View>
          ) : null}
          <Text style={styles.estado}>
            {volteable && !volteado
              ? 'Hay un menos delante del paréntesis.'
              : elegida !== null
                ? 'Ahora toca su pareja de signo contrario.'
                : 'Toca una ficha y luego su opuesta.'}
          </Text>
        </View>
      )}
    </Tarjeta>
  );
}

/** 4x + 5 − x − 2: una barra positiva y una roja suman 0, igual con los cuadraditos. */
export function EscenaAnular(props: PropsEscenaPaso) {
  return (
    <MesaFichas
      {...props}
      grupos={[[['x', 4], ['x', -1], ['uno', 5], ['uno', -2]]]}
      volteable={false}
      enunciado="4x + 5 − x − 2"
      resultado="Quedan 3 barras y 3 cuadraditos: 3x + 3"
    />
  );
}

/** (4x + 3) − (x − 2): el menos da vuelta todas las fichas del paréntesis. */
export function EscenaMenos(props: PropsEscenaPaso) {
  return (
    <MesaFichas
      {...props}
      grupos={[
        [['x', 4], ['uno', 3]],
        [['x', 1], ['uno', -2]],
      ]}
      volteable
      enunciado="(4x + 3) − (x − 2)"
      textoVolteo="−(x − 2) = −x + 2: la barra pasó a roja y los cuadraditos rojos, a positivos."
      resultado="Quedan 3 barras y 5 cuadraditos: 3x + 5"
    />
  );
}

// ─── Construir el rectángulo de (x + 2)(x + 3) ───────────────────────────────────────────

const REGIONES: { id: string; tipo: Tipo; forma: Forma; n: number; op: string; res: string; flexCol: number }[] = [
  { id: 'xx', tipo: 'x2', forma: 'x2', n: 1, op: 'x · x', res: 'x²', flexCol: 3 },
  { id: 'x3', tipo: 'x', forma: 'x', n: 3, op: 'x · 3', res: '3x', flexCol: 2 },
  { id: '2x', tipo: 'x', forma: 'xh', n: 2, op: '2 · x', res: '2x', flexCol: 3 },
  { id: '23', tipo: 'uno', forma: 'uno', n: 6, op: '2 · 3', res: '6', flexCol: 2 },
];

function pistaRegion(necesita: Tipo, elegida: Tipo): string {
  if (necesita === 'x2') return 'Ese rectángulo mide x de alto y x de ancho: x · x = x², el cuadrado grande.';
  if (necesita === 'x' && elegida === 'x2') return 'Un lado mide x, pero el otro es un número: el resultado no es x². Son barras x.';
  if (necesita === 'x') return 'Un lado mide x, así que el resultado lleva x. Usa barras.';
  return 'Los dos lados son números (2 y 3): el resultado no lleva x. Son cuadraditos.';
}

/** El estudiante elige una ficha y cubre cada parte del rectángulo de lados x + 3 y x + 2. */
export function EscenaConstruirArea({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [herramienta, setHerramienta] = useState<Tipo | null>(null);
  const [llenas, setLlenas] = useState<string[]>(acertado ? REGIONES.map((r) => r.id) : []);
  const [aviso, setAviso] = useState<string | null>(null);
  const completo = llenas.length === REGIONES.length;

  const cubrir = (r: (typeof REGIONES)[number]) => {
    if (completo || llenas.includes(r.id)) return;
    if (!herramienta) {
      setAviso('Primero elige una ficha de abajo.');
      return;
    }
    setAviso(null);
    if (herramienta !== r.tipo) {
      onError(pistaRegion(r.tipo, herramienta));
      return;
    }
    const nuevas = [...llenas, r.id];
    setLlenas(nuevas);
    if (nuevas.length === REGIONES.length) onCompletado();
  };

  return (
    <Tarjeta logrado={completo}>
      <Text style={styles.enunciado}>(x + 2)(x + 3)</Text>
      <View style={styles.area}>
        <View style={styles.areaFilaLados}>
          <View style={styles.areaEsquina} />
          <Text style={[styles.areaLado, { flex: 3, color: C_X }]}>x</Text>
          <Text style={[styles.areaLado, { flex: 2, color: C_NUM }]}>+ 3</Text>
        </View>
        {[0, 1].map((fila) => (
          <View key={fila} style={[styles.areaFila, { flex: fila === 0 ? 3 : 2 }]}>
            <Text style={[styles.areaLadoIzq, { color: fila === 0 ? C_X : C_NUM }]}>{fila === 0 ? 'x' : '+ 2'}</Text>
            {REGIONES.slice(fila * 2, fila * 2 + 2).map((r) => {
              const llena = llenas.includes(r.id);
              const disponible = !llena && !!herramienta && !completo;
              return (
                <Pressable
                  key={r.id}
                  onPress={() => cubrir(r)}
                  accessibilityRole="button"
                  accessibilityLabel={`Parte ${r.op}${llena ? ', cubierta' : ''}`}
                  style={({ pressed }) => [
                    styles.areaCelda,
                    { flex: r.flexCol, transform: [{ scale: pressed && !llena ? 0.97 : 1 }] },
                    disponible && { borderColor: `${COLOR[herramienta]}aa`, backgroundColor: `${COLOR[herramienta]}10` },
                    llena && { borderStyle: 'solid', borderColor: `${COLOR[r.tipo]}88`, backgroundColor: `${COLOR[r.tipo]}14` },
                  ]}>
                  {llena ? (
                    <Animated.View
                      entering={ZoomIn.duration(220).reduceMotion(ReduceMotion.System)}
                      style={styles.areaContenido}>
                      <View style={[styles.piezasArea, r.forma === 'xh' && { flexDirection: 'column' }]}>
                        {Array.from({ length: r.n }, (_, i) => (
                          <Ficha3D key={i} tipo={r.forma} escala={r.forma === 'x2' ? 0.9 : 0.8} />
                        ))}
                      </View>
                      <Text style={[styles.areaRes, { color: COLOR[r.tipo] }]}>{r.res}</Text>
                    </Animated.View>
                  ) : (
                    <Text style={styles.areaOp}>{r.op}</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {completo ? (
        <Resultado texto="x² + 3x + 2x + 6 = x² + 5x + 6" />
      ) : (
        <>
          <View style={styles.paleta}>
            {(['x2', 'x', 'uno'] as Tipo[]).map((t) => {
              const sel = herramienta === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => {
                    setHerramienta(t);
                    setAviso(null);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel }}
                  accessibilityLabel={`Elegir ficha ${NOMBRE[t]}`}
                  style={({ pressed }) => [
                    styles.paletaBtn,
                    sel && { borderColor: COLOR[t], backgroundColor: `${COLOR[t]}1f` },
                    { transform: [{ scale: pressed ? 0.97 : 1 }] },
                  ]}>
                  <Ficha3D tipo={t} escala={0.6} />
                  <Text style={[styles.paletaTxt, { color: COLOR[t] }]}>{NOMBRE[t]}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.estado}>
            {aviso ?? (herramienta ? `Ficha ${NOMBRE[herramienta]} lista: toca la parte que cubre.` : 'Elige una ficha y toca dónde va.')}
          </Text>
        </>
      )}
    </Tarjeta>
  );
}

// ─── Factorizar: ordenar x² + 7x + 12 en un rectángulo ───────────────────────────────────

const BARRAS_F = 7;
const UNOS_F = 12;
const ESCALA_F = 0.72;

/** Repartir 7 barras entre la derecha y abajo hasta que la esquina use exactamente 12 cuadraditos. */
export function EscenaFactorizar({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [derecha, setDerecha] = useState(acertado ? 4 : 1);
  const [logrado, setLogrado] = useState(acertado);
  const abajo = BARRAS_F - derecha;
  const esquina = derecha * abajo;
  const sobran = Math.max(0, UNOS_F - esquina);
  const faltan = Math.max(0, esquina - UNOS_F);

  const mover = (delta: number) => {
    if (logrado) return;
    setDerecha((d) => Math.min(BARRAS_F, Math.max(0, d + delta)));
  };

  const comprobar = () => {
    if (logrado) return;
    if (esquina === UNOS_F) {
      setLogrado(true);
      onCompletado();
      return;
    }
    if (derecha === 0 || abajo === 0) {
      onError('Con todas las barras en un solo lado no queda esquina y los 12 cuadraditos no caben. Reparte las barras en los dos lados.');
    } else if (esquina < UNOS_F) {
      onError(`Sobran ${sobran} cuadraditos: la esquina de ${derecha} × ${abajo} solo tiene espacio para ${esquina}. Prueba otra repartición.`);
    } else {
      onError(`Faltan ${faltan} cuadraditos: la esquina de ${derecha} × ${abajo} necesita ${esquina} y solo tienes 12.`);
    }
  };

  return (
    <Tarjeta logrado={logrado}>
      <Text style={styles.enunciado}>x² + 7x + 12</Text>
      <Text style={styles.inventario}>1 cuadrado · 7 barras · 12 cuadraditos</Text>

      <View style={styles.rectFact} accessibilityLabel={`Rectángulo con ${derecha} barras a la derecha y ${abajo} abajo`}>
        <Text style={[styles.ladoArriba, logrado && { color: '#4ade80' }]}>x + {derecha}</Text>
        <View style={styles.rectFila}>
          <Text style={[styles.ladoIzq, logrado && { color: '#4ade80' }]}>x + {abajo}</Text>
          <View style={styles.rectCuerpo}>
            <View style={styles.rectRenglon}>
              <Ficha3D tipo="x2" escala={ESCALA_F} />
              {Array.from({ length: derecha }, (_, i) => (
                <Ficha3D key={i} tipo="x" escala={ESCALA_F} />
              ))}
            </View>
            {Array.from({ length: abajo }, (_, f) => (
              <View key={f} style={styles.rectRenglon}>
                <Ficha3D tipo="xh" escala={ESCALA_F} />
                {Array.from({ length: derecha }, (_, c) => {
                  return f * derecha + c < UNOS_F ? (
                    <Ficha3D key={c} tipo="uno" escala={ESCALA_F} />
                  ) : (
                    <View key={c} style={styles.hueco} />
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </View>

      {!logrado && (sobran > 0 || faltan > 0) && (
        <View style={styles.bandeja}>
          {sobran > 0 ? (
            <>
              <Text style={styles.bandejaTxt}>Sobran {sobran}</Text>
              <View style={styles.bandejaFichas}>
                {Array.from({ length: sobran }, (_, i) => (
                  <Ficha3D key={i} tipo="uno" escala={0.6} />
                ))}
              </View>
            </>
          ) : (
            <Text style={styles.bandejaTxt}>Faltan {faltan} para llenar la esquina</Text>
          )}
        </View>
      )}

      {logrado ? (
        <Resultado texto="x² + 7x + 12 = (x + 3)(x + 4)" />
      ) : (
        <>
          <View style={styles.stepper}>
            <BotonMarca texto="" icono="remove" compacto accesible="Pasar una barra abajo" onPress={() => mover(-1)} deshabilitado={derecha === 0} />
            <View style={styles.stepValor}>
              <Text style={styles.stepEtiqueta}>Barras a la derecha · abajo</Text>
              <Text style={[styles.stepNumero, { color: C_X }]}>
                {derecha} · {abajo}
              </Text>
            </View>
            <BotonMarca texto="" icono="add" compacto accesible="Pasar una barra a la derecha" onPress={() => mover(1)} deshabilitado={derecha === BARRAS_F} />
          </View>
          <BotonMarca texto="Formar rectángulo" icono="grid-outline" onPress={comprobar} />
        </>
      )}
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  enunciado: { color: '#ffffff', fontSize: 21, fontWeight: '900', textAlign: 'center', letterSpacing: 0.3 },
  leyenda: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 },
  leyendaItem: { flexDirection: 'row', alignItems: 'flex-end', gap: 5 },
  leyendaTxt: { fontSize: 13, fontWeight: '800' },
  // Cine
  expresionGrande: { fontSize: 34, fontWeight: '900', textAlign: 'center', letterSpacing: 0.5 },
  expresionOp: { color: '#94a3b8' },
  filaPartes: { flexDirection: 'row', gap: 8 },
  parte: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 14, borderWidth: 1.3, gap: 1 },
  parteSimbolo: { fontSize: 18, fontWeight: '900' },
  parteNombre: { color: '#e2e8f0', fontSize: 12, fontWeight: '800' },
  parteSignif: { color: colors.textSecondary, fontSize: 11.5 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepValor: { flex: 1, alignItems: 'center', gap: 1 },
  stepEtiqueta: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  stepNumero: { fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
  stepPaso: { color: colors.textMuted, fontSize: 11 },
  panelTotal: {
    alignItems: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#0B1020',
  },
  cuentaTxt: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  total: { color: '#ffffff', fontSize: 30, fontWeight: '900', fontVariant: ['tabular-nums'] },
  barraMeta: { width: '100%', height: 8, borderRadius: 999, backgroundColor: '#1e293b', overflow: 'hidden' },
  barraMetaRelleno: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 999 },
  meta: { color: C_NUM, fontSize: 12.5, fontWeight: '800' },
  deltaPill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(139,92,246,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.4)',
  },
  deltaTxt: { color: '#ddd6fe', fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
  // Mesa
  cabeceraMesa: { alignItems: 'center', gap: 4 },
  mesaVivo: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  mesaVivoExpr: { color: '#e9d5ff', fontWeight: '900', fontVariant: ['tabular-nums'] },
  paño: {
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: '#0B1020',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  grupo: { gap: 10, alignItems: 'center' },
  filaFichas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: 2 },
  fichaToque: { minWidth: 36, minHeight: 58, alignItems: 'center', justifyContent: 'flex-end' },
  fichaHalo: { padding: 3, borderRadius: 9, borderWidth: 2, borderColor: 'transparent' },
  fichaHaloActivo: { borderColor: '#ffffff', backgroundColor: 'rgba(255,255,255,0.10)' },
  filaVolteo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  menosCol: { width: 64 },
  parentesis: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#64748b',
    borderStyle: 'dashed',
  },
  parentesisVolteado: { borderColor: 'rgba(167,139,250,0.6)', borderStyle: 'solid' },
  volteoTxt: { color: '#ddd6fe', fontSize: 13, fontWeight: '700', textAlign: 'center', lineHeight: 18 },
  estadoFila: { alignItems: 'center', gap: 6 },
  ceroPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(74,222,128,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.45)',
  },
  ceroTxt: { color: '#bbf7d0', fontSize: 14, fontWeight: '900' },
  estado: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  // Área
  area: { height: 240, gap: 5 },
  areaFilaLados: { flexDirection: 'row', gap: 5 },
  areaFila: { flexDirection: 'row', gap: 5 },
  areaEsquina: { width: 36 },
  areaLado: { fontSize: 16, fontWeight: '900', textAlign: 'center' },
  areaLadoIzq: { width: 36, fontSize: 16, fontWeight: '900', textAlign: 'center', alignSelf: 'center' },
  areaCelda: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#475569',
    backgroundColor: '#0B1020',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  areaContenido: { alignItems: 'center', gap: 4 },
  piezasArea: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 3 },
  areaOp: { color: colors.textSecondary, fontSize: 15, fontWeight: '800' },
  areaRes: { fontSize: 14, fontWeight: '900' },
  paleta: { flexDirection: 'row', gap: 8 },
  paletaBtn: {
    flex: 1,
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#0B1020',
  },
  paletaTxt: { fontSize: 17, fontWeight: '900' },
  // Factorizar
  inventario: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: -6 },
  rectFact: { alignItems: 'center', gap: 6, paddingVertical: 10, borderRadius: 16, backgroundColor: '#0B1020' },
  ladoArriba: { color: '#e2e8f0', fontSize: 15, fontWeight: '900', marginLeft: 60 },
  rectFila: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  ladoIzq: { width: 52, color: '#e2e8f0', fontSize: 15, fontWeight: '900', textAlign: 'right', marginTop: 12 },
  rectCuerpo: { gap: 2 },
  rectRenglon: { flexDirection: 'row', alignItems: 'flex-start', gap: 2 },
  hueco: {
    width: Math.round(16 * ESCALA_F),
    height: Math.round(16 * ESCALA_F) + CANTO,
    borderRadius: 3,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: C_NEG,
  },
  bandeja: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(251,191,36,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.3)',
  },
  bandejaTxt: { color: '#fde68a', fontSize: 13, fontWeight: '800' },
  bandejaFichas: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, flexShrink: 1 },
});
