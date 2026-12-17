import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated';

import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L36 · Conclusión de Probabilidad y Estadística: «La semana aniversario del liceo».
 * No enseña nada nuevo: en cada puesto se elige la herramienta y se esquiva la trampa típica.
 * - Intro: cartelera con 6 situaciones; se toma un símbolo del llavero y se cuelga en su puesto.
 * - Paso 1: tabla de alianzas; la barra «dado que» cambia de lado y el universo se ilumina (20/30 contra 20/32).
 * - Paso 2: la directiva; se intercambian dos nombres para ver si importa el orden (336 contra 56).
 * - Paso 3: ruleta de premios; se guardan los órdenes con un premio (3 · 0,128 = 0,384) y el complemento (0,488).
 * - Paso 4: corrida solidaria; un interruptor agrega al corredor atípico y se ve qué medida se mueve.
 * - Paso 5: dos pruebas con escalas distintas; cada puntaje se ubica en una regla Z común.
 */

const colors = Colors.dark;
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_CYAN = '#22d3ee';
const C_VERDE = '#4ade80';
const C_ROJO = '#f87171';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;

/** Encabezado de cada puesto: qué tipo de ejercicio es y cómo reconocerlo en un enunciado PAES. */
function TipoEjercicio({ tema, clave }: { tema: string; clave: string }) {
  return (
    <View style={styles.tipo}>
      <View style={styles.tipoChip}>
        <Text style={styles.tipoChipTxt}>Tipo de ejercicio · {tema}</Text>
      </View>
      <Text style={styles.tipoClave}>{clave}</Text>
    </View>
  );
}

// ─── Intro: la cartelera del aniversario ─────────────────────────────────────────────────

const LLAVERO = [
  { s: 'P(A)', nombre: 'probabilidad' },
  { s: 'P(A|B)', nombre: 'dado que' },
  { s: 'C(n,k)', nombre: 'combinaciones' },
  { s: 'Me', nombre: 'mediana' },
  { s: 'Q₁ · Q₃', nombre: 'cuartiles' },
  { s: 'z', nombre: 'puntaje Z' },
];

const PUESTOS = [
  {
    lugar: 'Tómbola',
    texto: 'Hay 20 bolitas y 1 es dorada. ¿Qué tan posible es sacar la dorada?',
    simbolo: 'P(A)',
    tema: 'Probabilidad clásica: favorables ÷ totales',
  },
  {
    lugar: 'Votación',
    texto: 'Ya sabemos que el estudiante es de 4.º medio. ¿Qué tan posible es que haya votado Azul?',
    simbolo: 'P(A|B)',
    tema: 'Probabilidad condicional: ya sabes algo',
  },
  {
    lugar: 'Delegados',
    texto: 'Hay 8 candidatos. ¿De cuántas formas se eligen 3 delegados, todos con el mismo rol?',
    simbolo: 'C(n,k)',
    tema: 'Combinatoria: grupos sin orden',
  },
  {
    lugar: 'Corrida',
    texto: '6 corredores tardaron entre 21 y 31 minutos, y 1 llegó caminando (61). ¿Cuál fue el tiempo típico?',
    simbolo: 'Me',
    tema: 'Tendencia central con un dato extremo',
  },
  {
    lugar: 'Estaturas',
    texto: '¿Entre qué estaturas queda la mitad central del curso?',
    simbolo: 'Q₁ · Q₃',
    tema: 'Medidas de posición: cuartiles',
  },
  {
    lugar: 'Concurso',
    texto: 'Un curso sacó 75 en Matemática (promedio 60) y 78 en Lenguaje (promedio 70). Las pruebas tienen distinta dispersión. ¿Dónde destacó más?',
    simbolo: 'z',
    tema: 'Distribución normal: puntaje Z',
  },
];

/** Qué responde cada símbolo: es la pista cuando se cuelga en un puesto equivocado. */
const PARA_QUE: Record<string, string> = {
  'P(A)': 'P(A) mira todos los casos posibles, sin ninguna condición previa.',
  'P(A|B)': 'P(A|B) se usa cuando ya sabes algo («dado que…»): ese grupo pasa a ser el total.',
  'C(n,k)': 'C(n,k) cuenta grupos: de cuántas formas se elige, sin importar el orden.',
  Me: 'La mediana da el valor típico cuando hay un dato muy extremo.',
  'Q₁ · Q₃': 'Los cuartiles encierran el 50% central de los datos.',
  z: 'z compara puntajes de pruebas con escalas distintas.',
};

export function EscenaCarteleraIntro({ onMeta }: { onMeta: () => void }) {
  const [colgados, setColgados] = useState<boolean[]>(PUESTOS.map(() => false));
  const [elegido, setElegido] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ texto: string; error: boolean } | null>(null);
  const listo = colgados.every(Boolean);
  const usados = new Set(PUESTOS.filter((_, i) => colgados[i]).map((p) => p.simbolo));
  const nombreElegido = LLAVERO.find((l) => l.s === elegido)?.nombre;

  const colgar = (i: number) => {
    const puesto = PUESTOS[i];
    if (!puesto || colgados[i]) return;
    if (!elegido) return setAviso({ texto: 'Primero toma un símbolo del llavero.', error: false });
    if (elegido !== puesto.simbolo) {
      return setAviso({ texto: `${PARA_QUE[elegido] ?? ''} Este puesto pide otra cosa.`, error: true });
    }
    const nuevos = colgados.map((c, k) => (k === i ? true : c));
    setColgados(nuevos);
    setElegido(null);
    setAviso(null);
    if (nuevos.every(Boolean)) onMeta();
  };

  return (
    <Tarjeta logrado={listo}>
      <Text style={styles.pie}>Seis puestos del aniversario, seis preguntas. Cada una necesita su herramienta.</Text>

      {!listo && (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>{elegido ? `Llevas ${elegido} (${nombreElegido}): toca el puesto que resuelve.` : 'Toma un símbolo del llavero.'}</Text>
          <View style={styles.llavero}>
            {LLAVERO.map(({ s, nombre }) => {
              const usado = usados.has(s);
              const sel = elegido === s;
              return (
                <Pressable
                  key={s}
                  disabled={usado}
                  onPress={() => {
                    setElegido(sel ? null : s);
                    setAviso(null);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Símbolo ${s}, ${nombre}`}
                  accessibilityState={{ selected: sel, disabled: usado }}
                  style={({ pressed }) => [
                    styles.ficha,
                    sel && styles.fichaOn,
                    usado && styles.fichaUsada,
                    { transform: [{ translateY: sel ? -4 : 0 }, { scale: pressed ? 0.97 : 1 }] },
                  ]}>
                  <Text style={[styles.fichaTxt, usado && { color: '#475569' }]}>{s}</Text>
                  <Text style={[styles.fichaNombre, usado && { color: '#475569' }]}>{nombre}</Text>
                </Pressable>
              );
            })}
          </View>
          {aviso && <Text style={aviso.error ? styles.pistaTxt : styles.aviso}>{aviso.texto}</Text>}
        </View>
      )}

      <View style={styles.puestos}>
        {PUESTOS.map((p, i) => {
          const ok = colgados[i];
          return (
            <Pressable
              key={p.lugar}
              onPress={() => colgar(i)}
              disabled={ok}
              accessibilityRole="button"
              accessibilityLabel={`Puesto ${p.lugar}: ${p.texto}`}
              style={({ pressed }) => [styles.puesto, ok && styles.puestoOk, pressed && !ok && { borderColor: C_VIOLET }]}>
              <View style={[styles.gancho, ok && { borderStyle: 'solid', borderColor: C_VERDE, backgroundColor: `${C_VERDE}1a` }]}>
                {ok ? (
                  <Animated.Text entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.ganchoTxt}>
                    {p.simbolo}
                  </Animated.Text>
                ) : (
                  <Text style={styles.ganchoVacio}>?</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.puestoLugar}>{p.lugar}</Text>
                <Text style={styles.puestoTxt}>{p.texto}</Text>
                {ok && (
                  <Animated.Text entering={FadeIn.duration(220).reduceMotion(RM)} style={styles.puestoTema}>
                    {p.tema}
                  </Animated.Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      {listo && <Resultado texto="Cada pregunta trae una pista: «dado que», «de cuántas formas», «típico», «50% central», «quién destacó». Esa pista elige la herramienta." />}
    </Tarjeta>
  );
}

// ─── Paso 1: la votación de alianzas ─────────────────────────────────────────────────────

/** Votos por curso y alianza: 3.º → Roja 18, Azul 12; 4.º → Roja 10, Azul 20. */
const VOTOS = [
  [18, 12],
  [10, 20],
];
const CURSOS_T = ['3.º', '4.º'];
const ALIANZAS = ['Roja', 'Azul'];

/** `azulDado`: P(Azul | 4.º), el universo es la fila 4.º. Si no, P(4.º | Azul): la columna Azul. */
const PREG_ALIANZAS = [
  {
    frase: 'Entre los de 4.º medio, ¿qué parte vota Azul?',
    azulDado: true,
    errorBarra: 'Así quedó «dado que Azul»: el total serían los 32 votos Azul. La frase dice «entre los de 4.º»: ese es el grupo que va después de la barra.',
    opciones: ['20/60', '20/30', '20/32'],
    correcta: 1,
    pistas: {
      0: '20/60 es P(4.º y Azul): divide por todo el liceo. Aquí el total es solo 4.º medio: 30.',
      2: '20/32 divide por los votos Azul. La frase pregunta «entre los de 4.º»: el total es 30.',
    } as Record<number, string>,
  },
  {
    frase: 'Entre los que votaron Azul, ¿qué parte es de 4.º medio?',
    azulDado: false,
    errorBarra: 'Así quedó «dado que 4.º»: el total sería la fila de 4.º. La frase dice «entre los que votaron Azul».',
    opciones: ['20/30', '32/60', '20/32'],
    correcta: 2,
    pistas: {
      0: '20/30 era la pregunta anterior: P(Azul | 4.º). Ahora el universo son los votos Azul: 32.',
      1: '32/60 es P(Azul) en todo el liceo. Te piden, entre los Azul, cuántos son de 4.º.',
    } as Record<number, string>,
  },
];

export function EscenaAlianzas({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? PREG_ALIANZAS.length : 0);
  const [fraccion, setFraccion] = useState(false);
  const [azulDado, setAzulDado] = useState(false);
  const preg = PREG_ALIANZAS[indice];
  const listo = !preg;

  // El universo que se ilumina depende de dónde está la barra (o, ya resuelto, de la última pregunta)
  const universoFila = preg ? azulDado : false;
  const enUniverso = (f: number, c: number) => (universoFila ? f === 1 : c === 1);
  const total = universoFila ? 30 : 32;

  const confirmarBarra = () => {
    const actual = PREG_ALIANZAS[indice];
    if (!actual) return;
    if (azulDado !== actual.azulDado) return onError(actual.errorBarra);
    setFraccion(true);
  };

  const responder = (i: number) => {
    const actual = PREG_ALIANZAS[indice];
    if (!actual) return;
    if (i !== actual.correcta) return onError(actual.pistas[i] ?? 'Divide por el total del grupo que va después de la barra.');
    const sig = indice + 1;
    setIndice(sig);
    setFraccion(false);
    if (sig >= PREG_ALIANZAS.length) onCompletado();
  };

  return (
    <Tarjeta logrado={listo}>
      <TipoEjercicio
        tema="Probabilidad condicional"
        clave="Lo reconoces por «entre los…», «sabiendo que…» o «dado que…»: ya sabes algo, y ese grupo pasa a ser el total."
      />
      <Text style={styles.pie}>Votación de alianzas: 60 estudiantes de 3.º y 4.º medio.</Text>

      <View style={styles.tabla}>
        <View style={styles.tablaFila}>
          <Text style={[styles.celda, styles.celdaCab]} />
          {ALIANZAS.map((a, c) => (
            <Text key={a} style={[styles.celda, styles.celdaCab, { color: c === 0 ? C_ROJO : C_CYAN }]}>
              {a}
            </Text>
          ))}
          <Text style={[styles.celda, styles.celdaCab]}>Total</Text>
        </View>
        {VOTOS.map((fila, f) => (
          <View key={CURSOS_T[f]} style={styles.tablaFila}>
            <Text style={[styles.celda, styles.celdaCab]}>{CURSOS_T[f]}</Text>
            {fila.map((v, c) => {
              const dentro = !listo && enUniverso(f, c);
              const favorable = !listo && fraccion && f === 1 && c === 1;
              return (
                <View
                  key={c}
                  style={[
                    styles.celdaCaja,
                    dentro && { borderColor: C_VIOLET, backgroundColor: `${C_VIOLET}1f` },
                    favorable && { borderColor: C_ORO, backgroundColor: `${C_ORO}26` },
                    !listo && !dentro && { opacity: 0.35 },
                  ]}>
                  <Text style={styles.celdaNum}>{v}</Text>
                </View>
              );
            })}
            <Text style={[styles.celda, styles.celdaTot, !listo && universoFila && f === 1 && { color: C_VIOLET }]}>30</Text>
          </View>
        ))}
        <View style={styles.tablaFila}>
          <Text style={[styles.celda, styles.celdaCab]}>Total</Text>
          <Text style={[styles.celda, styles.celdaTot]}>28</Text>
          <Text style={[styles.celda, styles.celdaTot, !listo && !universoFila && { color: C_VIOLET }]}>32</Text>
          <Text style={[styles.celda, styles.celdaTot]}>60</Text>
        </View>
      </View>

      {preg ? (
        <Animated.View key={`${indice}-${fraccion}`} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{preg.frase}</Text>
          {!fraccion ? (
            <>
              <View style={styles.expresion}>
                <Text style={styles.exprTxt}>P(</Text>
                <Text style={[styles.exprTxt, { color: azulDado ? C_CYAN : C_ORO }]}>{azulDado ? 'Azul' : '4.º'}</Text>
                <Pressable
                  onPress={() => setAzulDado(!azulDado)}
                  accessibilityRole="button"
                  accessibilityLabel="Cambiar de lado la barra «dado que»"
                  style={({ pressed }) => [styles.barra, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                  <Text style={styles.barraTxt}>|</Text>
                  <Text style={styles.barraSub}>⇄</Text>
                </Pressable>
                <Text style={[styles.exprTxt, { color: azulDado ? C_ORO : C_CYAN }]}>{azulDado ? '4.º' : 'Azul'}</Text>
                <Text style={styles.exprTxt}>)</Text>
              </View>
              <View style={styles.lectura}>
                <Text style={styles.lecturaEtq}>Se lee</Text>
                <Text style={styles.lecturaTxt}>
                  {azulDado ? '«De los de 4.º medio, ¿qué parte vota Azul?»' : '«De los que votaron Azul, ¿qué parte es de 4.º medio?»'}
                </Text>
              </View>
              <Text style={styles.nota}>
                Toca la barra para cambiarla de lado. Lo que queda después de ella es lo que ya sabes: su grupo se ilumina y es el total ({total}).
              </Text>
              <BotonMarca texto="Esta es la frase" icono="checkmark" onPress={confirmarBarra} />
            </>
          ) : (
            <>
              <Text style={styles.aviso}>
                {preg.azulDado ? 'P(Azul | 4.º): el total son los 30 de 4.º.' : 'P(4.º | Azul): el total son los 32 votos Azul.'}
              </Text>
              <Segmentado opciones={preg.opciones} elegida={null} onElegir={responder} color={C_VIOLET} />
            </>
          )}
        </Animated.View>
      ) : (
        <Resultado texto="P(Azul | 4.º) = 20/30 y P(4.º | Azul) = 20/32. El mismo 20 arriba, distinto total abajo: el «dado que» decide el denominador." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: la directiva y la comisión ──────────────────────────────────────────────────

const ENCARGOS = [
  {
    titulo: 'Directiva de la alianza',
    cargos: ['Presidenta', 'Secretario', 'Tesorera'],
    preguntaCambio: 'Intercambiaste a dos personas. ¿Es otra directiva?',
    cambia: true,
    pistaCambio: 'Las dos personas que intercambiaste ahora tienen otro cargo: la directiva cambió. Cuando los puestos son distintos, el orden importa.',
    cuenta: '8 candidatos. ¿Cuántas directivas distintas se pueden formar?',
    opciones: ['56', '336', '24'],
    correcta: 1,
    pistas: {
      0: '56 = C(8, 3) cuenta grupos sin orden. Aquí cada cargo es distinto: 8 · 7 · 6.',
      2: '24 = 8 · 3. Para la presidenta hay 8 opciones, luego quedan 7 y luego 6: se multiplican.',
    } as Record<number, string>,
  },
  {
    titulo: 'Comisión de decoración',
    cargos: ['Comisión', 'Comisión', 'Comisión'],
    preguntaCambio: 'Intercambiaste a dos personas. ¿Es otra comisión?',
    cambia: false,
    pistaCambio: 'Siguen las mismas tres personas haciendo lo mismo: es la misma comisión. Sin cargos, el orden no importa.',
    cuenta: '8 candidatos. ¿Cuántas comisiones distintas de 3 se pueden formar?',
    opciones: ['336', '6', '56'],
    correcta: 2,
    pistas: {
      0: '336 cuenta cada comisión 6 veces (los 3! = 6 órdenes de las mismas personas). Divide: 336 ÷ 6.',
      1: '6 = 3! son los órdenes de un mismo grupo. Te piden cuántos grupos: C(8, 3) = 336 ÷ 6.',
    } as Record<number, string>,
  },
];

const NOMBRES = ['Ana', 'Benja', 'Coni'];
const CANDIDATOS = ['Ana', 'Benja', 'Coni', 'Dani', 'Ema', 'Fran', 'Gabo', 'Hugo'];
const OPCIONES_CARGO = ['8 opciones', 'quedan 7', 'quedan 6'];

export function EscenaDirectiva({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? ENCARGOS.length : 0);
  const [orden, setOrden] = useState(NOMBRES);
  const [tocado, setTocado] = useState<number | null>(null);
  const [fase, setFase] = useState<'cambiar' | 'pregunta' | 'cuenta'>('cambiar');
  const encargo = ENCARGOS[indice];

  const tocar = (k: number) => {
    if (fase !== 'cambiar') return;
    if (tocado === null) return setTocado(k);
    if (tocado === k) return setTocado(null);
    const nuevo = [...orden];
    [nuevo[tocado], nuevo[k]] = [nuevo[k]!, nuevo[tocado]!];
    setOrden(nuevo);
    setTocado(null);
    setFase('pregunta');
  };

  const responderCambio = (i: number) => {
    const actual = ENCARGOS[indice];
    if (!actual) return;
    if ((i === 0) !== actual.cambia) return onError(actual.pistaCambio);
    setFase('cuenta');
  };

  const responderCuenta = (i: number) => {
    const actual = ENCARGOS[indice];
    if (!actual) return;
    if (i !== actual.correcta) return onError(actual.pistas[i] ?? 'Primero decide si importa el orden.');
    const sig = indice + 1;
    setIndice(sig);
    setOrden(NOMBRES);
    setFase('cambiar');
    if (sig >= ENCARGOS.length) onCompletado();
  };

  if (!encargo) {
    return (
      <Tarjeta logrado>
        <View style={styles.resumenDos}>
          <View style={[styles.resumenCaja, { borderColor: C_ORO }]}>
            <Text style={[styles.resumenTit, { color: C_ORO }]}>Con cargos</Text>
            <Text style={styles.resumenNum}>8 · 7 · 6 = 336</Text>
          </View>
          <View style={[styles.resumenCaja, { borderColor: C_CYAN }]}>
            <Text style={[styles.resumenTit, { color: C_CYAN }]}>Sin cargos</Text>
            <Text style={styles.resumenNum}>336 ÷ 3! = 56</Text>
          </View>
        </View>
        <Resultado texto="Si al intercambiar a dos personas el resultado cambia, importa el orden: P(n, k). Si no cambia, son grupos: C(n, k)." />
      </Tarjeta>
    );
  }

  return (
    <Tarjeta logrado={false}>
      <TipoEjercicio
        tema="Permutación o combinación"
        clave="Lo reconoces por «¿de cuántas formas…?». La pregunta clave: si intercambio a dos personas, ¿cambia el resultado?"
      />
      <Text style={styles.pie}>{encargo.titulo}: se eligen 3 de estos 8 candidatos.</Text>
      <View style={styles.candidatos}>
        {CANDIDATOS.map((n) => (
          <View key={n} style={[styles.candidato, orden.includes(n) && styles.candidatoOn]}>
            <Text style={[styles.candidatoTxt, orden.includes(n) && { color: '#f8fafc' }]}>{n}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.nota}>Una de las formas posibles:</Text>
      <View style={styles.cargos}>
        {encargo.cargos.map((cargo, k) => {
          const sel = tocado === k;
          return (
            <Pressable
              key={k}
              onPress={() => tocar(k)}
              disabled={fase !== 'cambiar'}
              accessibilityRole="button"
              accessibilityLabel={`${cargo}: ${orden[k]}`}
              style={({ pressed }) => [styles.cargo, sel && styles.cargoSel, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
              <Text style={styles.cargoTit}>{cargo}</Text>
              <Animated.Text key={orden[k]} entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.cargoNombre}>
                {orden[k]}
              </Animated.Text>
              {fase === 'cuenta' && encargo.cambia && <Text style={styles.cargoOpciones}>{OPCIONES_CARGO[k]}</Text>}
            </Pressable>
          );
        })}
      </View>

      <Animated.View key={`${indice}-${fase}`} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
        {fase === 'cambiar' && (
          <Text style={styles.consigna}>
            {tocado === null ? 'Toca a dos personas para intercambiarlas.' : `Ahora toca con quién cambia ${orden[tocado]}.`}
          </Text>
        )}
        {fase === 'pregunta' && (
          <>
            <Text style={styles.consigna}>{encargo.preguntaCambio}</Text>
            <Segmentado opciones={['Sí, es otra', 'No, es la misma']} elegida={null} onElegir={responderCambio} color={C_VIOLET} />
          </>
        )}
        {fase === 'cuenta' && (
          <>
            <Text style={styles.aviso}>
              {encargo.cambia
                ? 'Importa el orden: cada cargo se llena con los que van quedando.'
                : 'No importa el orden: Ana, Benja y Coni en cualquiera de sus 3! = 6 órdenes son la misma comisión.'}
            </Text>
            <Text style={styles.consigna}>{encargo.cuenta}</Text>
            <Segmentado opciones={encargo.opciones} elegida={null} onElegir={responderCuenta} color={C_VIOLET} />
          </>
        )}
      </Animated.View>
    </Tarjeta>
  );
}

// ─── Paso 3: la ruleta de premios ────────────────────────────────────────────────────────

const GIROS = 3;

const PREG_RULETA = [
  {
    texto: '¿Cuál es la probabilidad de ganar exactamente 1 premio en los 3 giros?',
    opciones: ['0,128', '0,384', '0,6'],
    correcta: 1,
    pistas: {
      0: '0,128 es un solo orden (★ ✕ ✕). Guardaste 3 órdenes distintos y los tres sirven: súmalos.',
      2: '0,6 = 3 · 0,2 solo mira los premios. Cada orden también lleva dos ✕, que valen 0,8 cada uno.',
    } as Record<number, string>,
  },
  {
    texto: '¿Y la probabilidad de ganar al menos 1 premio?',
    opciones: ['0,384', '0,512', '0,488'],
    correcta: 2,
    pistas: {
      0: '0,384 es exactamente 1. «Al menos 1» también incluye 2 y 3 premios. Usa el caso contrario: ninguno.',
      1: '0,512 = 0,8³ es la probabilidad de no ganar ninguno. «Al menos 1» es lo que falta para llegar a 1.',
    } as Record<number, string>,
  },
];

export function EscenaRuletaPremios({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [estrella, setEstrella] = useState<number | null>(null);
  const [guardados, setGuardados] = useState<number[]>(acertado ? [0, 1, 2] : []);
  const [aviso, setAviso] = useState<string | null>(null);
  const [preg, setPreg] = useState(acertado ? PREG_RULETA.length : 0);
  const completos = guardados.length === GIROS;
  const actual = PREG_RULETA[preg];

  const guardar = () => {
    if (estrella === null) return;
    if (guardados.includes(estrella)) return setAviso('Ese orden ya está guardado. Pon la estrella en otro giro.');
    setGuardados([...guardados, estrella].sort());
    setEstrella(null);
    setAviso(null);
  };

  const responder = (i: number) => {
    const p = PREG_RULETA[preg];
    if (!p) return;
    if (i !== p.correcta) return onError(p.pistas[i] ?? 'Cada orden vale 0,2 · 0,8 · 0,8.');
    const sig = preg + 1;
    setPreg(sig);
    if (sig >= PREG_RULETA.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!actual}>
      <TipoEjercicio
        tema="Distribución binomial"
        clave="Lo reconoces porque el mismo intento se repite (3 giros), cada vez con la misma probabilidad, y se pregunta por cuántos éxitos hay."
      />
      <Text style={styles.pie}>La ruleta tiene 5 sectores y 1 da premio. Cada estudiante gira 3 veces.</Text>
      <View style={styles.ruleta}>
        {Array.from({ length: 5 }, (_, k) => (
          <View key={k} style={[styles.sector, k === 0 && { backgroundColor: `${C_ORO}33`, borderColor: C_ORO }]}>
            <Text style={[styles.sectorTxt, k === 0 && { color: C_ORO }]}>{k === 0 ? '★' : '✕'}</Text>
          </View>
        ))}
      </View>

      <View style={styles.leyenda}>
        <Text style={styles.leyendaTxt}>
          <Text style={{ color: C_ORO }}>★ premio</Text>: 1 de 5 = 0,2
        </Text>
        <Text style={styles.leyendaTxt}>✕ sin premio: 1 − 0,2 = 0,8</Text>
      </View>

      {!completos && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Arma un orden con exactamente 1 premio: toca el giro donde sale la estrella.</Text>
          <View style={styles.tira}>
            {Array.from({ length: GIROS }, (_, g) => {
              const on = estrella === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => {
                    setEstrella(on ? null : g);
                    setAviso(null);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Giro ${g + 1}${on ? ', con premio' : ''}`}
                  style={({ pressed }) => [styles.casilla, on && styles.casillaOn, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                  <Text style={styles.casillaEtq}>Giro {g + 1}</Text>
                  <Text style={[styles.casillaTxt, on && { color: C_ORO }]}>{on ? '★' : '✕'}</Text>
                </Pressable>
              );
            })}
          </View>
          {aviso && <Text style={styles.aviso}>{aviso}</Text>}
          <BotonMarca texto="Guardar este orden" icono="add" deshabilitado={estrella === null} onPress={guardar} />
        </Animated.View>
      )}

      {guardados.length > 0 && (
        <View style={styles.guardados}>
          {guardados.map((g) => (
            <Animated.View key={g} entering={FadeIn.duration(240).reduceMotion(RM)} style={styles.guardado}>
              <Text style={styles.guardadoOrden}>{Array.from({ length: GIROS }, (_, k) => (k === g ? '★' : '✕')).join(' ')}</Text>
              <Text style={styles.guardadoCuenta}>
                {Array.from({ length: GIROS }, (_, k) => (k === g ? '0,2' : '0,8')).join(' · ')} = 0,128
              </Text>
            </Animated.View>
          ))}
          {completos && <Text style={styles.aviso}>No hay más: son 3 órdenes = C(3, 1).</Text>}
        </View>
      )}

      {completos && actual && (
        <Animated.View key={preg} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          {preg === 1 && (
            <View style={styles.cuenta}>
              <Text style={styles.cuentaSub}>Ninguno: ✕ ✕ ✕</Text>
              <Text style={styles.cuentaTxt}>0,8 · 0,8 · 0,8 = 0,512</Text>
            </View>
          )}
          <Text style={styles.consigna}>{actual.texto}</Text>
          <Segmentado opciones={actual.opciones} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      )}

      {!actual && (
        <Resultado texto="Exactamente 1: C(3, 1) · 0,2 · 0,8² = 0,384. Al menos 1: 1 − 0,8³ = 0,488. Sin el C(3, 1) contarías un solo orden." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: la corrida solidaria ────────────────────────────────────────────────────────

const TIEMPOS = [21, 23, 25, 27, 29, 31];
const ATIPICO = 61;
const EJE_T = { min: 15, max: 65 };
const tx = (v: number) => `${((v - EJE_T.min) / (EJE_T.max - EJE_T.min)) * 100}%` as const;

function mediana(datos: number[]): number {
  const o = [...datos].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m]! : (o[m - 1]! + o[m]!) / 2;
}

const PREG_CORRIDA = [
  {
    texto: 'Al llegar el corredor lento, ¿qué medida casi no se movió?',
    opciones: ['El promedio x̄', 'La mediana Me'],
    correcta: 1,
    pistas: { 0: 'x̄ saltó de 26 a 31 minutos: el 61 la arrastró. Mira cuánto cambió la otra.' } as Record<number, string>,
  },
  {
    texto: 'El centro de alumnos informará el tiempo típico de la corrida. ¿Qué número usa?',
    opciones: ['31 minutos', '27 minutos', '40 minutos'],
    correcta: 1,
    pistas: {
      0: '31 es el promedio, inflado por un solo corredor: 6 de los 7 tardaron menos. Con un dato extremo, el típico es la mediana.',
      2: '40 = 61 − 21 es el rango: mide qué tan separados están, no el valor típico.',
    } as Record<number, string>,
  },
];

export function EscenaCorrida({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [conAtipico, setConAtipico] = useState(acertado);
  const [visto, setVisto] = useState(acertado);
  const [preg, setPreg] = useState(acertado ? PREG_CORRIDA.length : 0);
  const datos = conAtipico ? [...TIEMPOS, ATIPICO] : TIEMPOS;
  const media = datos.reduce((a, b) => a + b, 0) / datos.length;
  const me = mediana(datos);
  const suma = datos.reduce((a, b) => a + b, 0);
  const comoMe = datos.length % 2 ? `el 4.º de 7 ordenados` : `entre el 3.º y el 4.º de 6`;
  const actual = PREG_CORRIDA[preg];

  const alternar = () => {
    setConAtipico(!conAtipico);
    if (!conAtipico) setVisto(true);
  };

  const responder = (i: number) => {
    const p = PREG_CORRIDA[preg];
    if (!p) return;
    if (i !== p.correcta) return onError(p.pistas[i] ?? 'Compara cuánto se movió cada medida.');
    const sig = preg + 1;
    setPreg(sig);
    if (sig >= PREG_CORRIDA.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!actual}>
      <TipoEjercicio
        tema="Media o mediana"
        clave="Lo reconoces por «valor típico» o «representa mejor» cuando hay un dato muy distinto de los demás."
      />
      <Text style={styles.pie}>Corrida solidaria: minutos que tardó cada corredor.</Text>

      <View style={styles.recta}>
        <View style={styles.rectaLinea} />
        {[20, 30, 40, 50, 60].map((m) => (
          <Text key={m} style={[styles.rectaMarca, { left: tx(m) }]}>
            {m}
          </Text>
        ))}
        {TIEMPOS.map((t) => (
          <View key={t} style={[styles.punto, { left: tx(t) }]} />
        ))}
        {conAtipico && <Animated.View entering={ZoomIn.duration(260).reduceMotion(RM)} style={[styles.punto, styles.puntoAtipico, { left: tx(ATIPICO) }]} />}
        <View style={[styles.marcador, { left: tx(media), borderColor: C_ORO }]}>
          <Text style={[styles.marcadorTxt, { color: C_ORO }]}>x̄</Text>
        </View>
        <View style={[styles.marcador, styles.marcadorAbajo, { left: tx(me), borderColor: C_CYAN }]}>
          <Text style={[styles.marcadorTxt, { color: C_CYAN }]}>Me</Text>
        </View>
      </View>

      <View style={styles.medidas}>
        <View style={[styles.medida, { borderColor: `${C_ORO}80` }]}>
          <Text style={[styles.medidaEtq, { color: C_ORO }]}>Promedio x̄</Text>
          <Text style={styles.medidaNum}>{String(media).replace('.', ',')} min</Text>
          <Text style={styles.medidaComo}>
            {suma} ÷ {datos.length}
          </Text>
        </View>
        <View style={[styles.medida, { borderColor: `${C_CYAN}80` }]}>
          <Text style={[styles.medidaEtq, { color: C_CYAN }]}>Mediana Me</Text>
          <Text style={styles.medidaNum}>{String(me).replace('.', ',')} min</Text>
          <Text style={styles.medidaComo}>{comoMe}</Text>
        </View>
      </View>

      {!acertado && actual && (
        <Pressable
          onPress={alternar}
          accessibilityRole="switch"
          accessibilityState={{ checked: conAtipico }}
          accessibilityLabel="Corredor que llegó caminando, 61 minutos"
          style={({ pressed }) => [styles.interruptor, conAtipico && { borderColor: C_ROJO }, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
          <View style={[styles.switchPista, conAtipico && { backgroundColor: `${C_ROJO}55` }]}>
            <View style={[styles.switchBola, conAtipico && { alignSelf: 'flex-end', backgroundColor: C_ROJO }]} />
          </View>
          <Text style={styles.interruptorTxt}>{conAtipico ? 'Llegó el corredor 7: 61 min' : 'Falta el corredor 7 (llegó caminando)'}</Text>
        </Pressable>
      )}

      {!visto && <Text style={styles.consigna}>Activa al corredor 7 y mira qué medida se mueve.</Text>}

      {visto && actual && conAtipico && (
        <Animated.View key={preg} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{actual.texto}</Text>
          <Segmentado opciones={actual.opciones} elegida={null} onElegir={responder} color={C_VIOLET} vertical={preg === 1} />
        </Animated.View>
      )}
      {visto && actual && !conAtipico && <Text style={styles.aviso}>Vuelve a activar al corredor 7 para responder.</Text>}

      {!actual && <Resultado texto="Un dato extremo arrastra al promedio (26 → 31), pero la mediana casi no se mueve (26 → 27). Para el valor típico con atípicos, usa la mediana." />}
    </Tarjeta>
  );
}

// ─── Paso 5: el concurso de ensayos (regla Z común) ──────────────────────────────────────

const CONCURSANTES = [
  { nombre: 'Matemática', nota: 75, mu: 60, s: 10, z: 1.5, color: C_CYAN },
  { nombre: 'Lenguaje', nota: 78, mu: 70, s: 4, z: 2, color: C_ORO },
];
const MARCAS_Z = [0, 0.5, 1, 1.5, 2, 2.5, 3];
const fz = (z: number) => String(z).replace('.', ',');

const PREG_PODIO = [
  {
    texto: '¿En qué prueba destacó más el curso?',
    opciones: ['Lenguaje', 'Matemática'],
    correcta: 0,
    pistas: { 1: 'En puntos, Matemática superó a su media por 15 y Lenguaje solo por 8. Pero mira la regla Z: ¿quién quedó más lejos?' } as Record<number, string>,
  },
  {
    texto: 'En Matemática (μ = 60, σ = 10), ¿qué porcentaje sacó entre 40 y 80?',
    opciones: ['68%', '95%', '99,7%'],
    correcta: 1,
    pistas: {
      0: '68% es μ ± σ = 50 a 70. De 40 a 80 hay 2σ a cada lado.',
      2: '99,7% es μ ± 3σ = 30 a 90. De 40 a 80 hay 2σ a cada lado.',
    } as Record<number, string>,
  },
];

export function EscenaPodioZ({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [ubicados, setUbicados] = useState(acertado ? CONCURSANTES.length : 0);
  const [preg, setPreg] = useState(acertado ? PREG_PODIO.length : 0);
  const quien = CONCURSANTES[ubicados];
  const actual = PREG_PODIO[preg];

  const ubicar = (z: number) => {
    const c = CONCURSANTES[ubicados];
    if (!c) return;
    if (z !== c.z) {
      const saltos = [1, 2, 3].map((k) => c.mu + k * c.s).join(', ');
      return onError(
        `Cuenta saltos de σ = ${c.s} desde μ = ${c.mu}: ${saltos}… ¿Dónde queda ${c.nota}? Es Z = (${c.nota} − ${c.mu}) ÷ ${c.s}.`,
      );
    }
    setUbicados(ubicados + 1);
  };

  const responder = (i: number) => {
    const p = PREG_PODIO[preg];
    if (!p) return;
    if (i !== p.correcta) return onError(p.pistas[i] ?? 'Compara los Z, no los puntos.');
    const sig = preg + 1;
    setPreg(sig);
    if (sig >= PREG_PODIO.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!actual}>
      <TipoEjercicio
        tema="Puntaje Z"
        clave="Lo reconoces cuando comparan resultados de pruebas con distinto promedio μ y distinta dispersión σ: «¿dónde le fue mejor?»."
      />
      <Text style={styles.pie}>El mismo curso rindió dos pruebas con escalas distintas.</Text>
      <View style={styles.concursantes}>
        {CONCURSANTES.map((c, k) => (
          <View key={c.nombre} style={[styles.concursante, { borderColor: ubicados > k ? c.color : '#334155' }]}>
            <Text style={[styles.concTit, { color: c.color }]}>{c.nombre}</Text>
            <Text style={styles.concNota}>{c.nota}</Text>
            <Text style={styles.concSub}>
              μ = {c.mu} · σ = {c.s}
            </Text>
            {ubicados > k && (
              <Animated.Text entering={FadeIn.duration(220).reduceMotion(RM)} style={[styles.concZ, { color: c.color }]}>
                ({c.nota} − {c.mu}) ÷ {c.s} = {fz(c.z)}
              </Animated.Text>
            )}
          </View>
        ))}
      </View>

      <View style={styles.reglaZ}>
        <Text style={styles.reglaZTit}>Regla Z común</Text>
        <View style={styles.banderas}>
          {CONCURSANTES.slice(0, ubicados).map((c) => (
            <Animated.View
              key={c.nombre}
              entering={ZoomIn.duration(240).reduceMotion(RM)}
              style={[styles.bandera, { left: `${(c.z / 3) * 100}%`, backgroundColor: c.color }]}>
              <Text style={styles.banderaTxt}>{c.nombre.slice(0, 3)}</Text>
            </Animated.View>
          ))}
        </View>
        <View style={styles.marcasZ}>
          {MARCAS_Z.map((z) => (
            <Pressable
              key={z}
              onPress={() => ubicar(z)}
              disabled={!quien}
              accessibilityRole="button"
              accessibilityLabel={`Z igual a ${fz(z)}`}
              style={({ pressed }) => [styles.marcaZ, pressed && quien && { backgroundColor: `${quien.color}33` }]}>
              <View style={styles.marcaZPalo} />
              <Text style={styles.marcaZTxt}>{fz(z)}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {quien ? (
        <Animated.View key={`u${ubicados}`} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>
            Ubica a {quien.nombre} ({quien.nota}) en la regla Z: toca su posición.
          </Text>
          <Text style={styles.nota}>Z = (nota − μ) ÷ σ: cuántos σ está la nota sobre su promedio.</Text>
        </Animated.View>
      ) : actual ? (
        <Animated.View key={`p${preg}`} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>{actual.texto}</Text>
          <Segmentado opciones={actual.opciones} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      ) : (
        <Resultado texto="Gana el Z mayor: Lenguaje (2) sobre Matemática (1,5), aunque sacó menos puntos sobre su media. Y 40 a 80 es μ ± 2σ: el 95%." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre: el mapa del eje ──────────────────────────────────────────────────

const MAPA = [
  {
    familia: '¿Qué tan probable?',
    color: C_VIOLET,
    nodos: [
      { s: 'P(A)', t: 'Favorables ÷ totales. «Al menos uno» = 1 − ninguno.' },
      { s: 'P(A∪B)', t: '«o»: suma y resta lo que se repite.' },
      { s: 'P(A|B)', t: '«dado que B»: B es el nuevo total.' },
      { s: 'C(n,k)', t: '¿Intercambiar cambia algo? Sí: P(n,k). No: C(n,k).' },
      { s: 'B(n,p)', t: 'C(n,k) · pᵏ · (1 − p)ⁿ⁻ᵏ: no olvides los órdenes.' },
    ],
  },
  {
    familia: '¿Qué dicen los datos?',
    color: C_CYAN,
    nodos: [
      { s: 'x̄ · Me', t: 'Con un dato extremo, el típico es la mediana.' },
      { s: 'Q₁ · Q₃', t: 'Encierran el 50% central. RIC = Q₃ − Q₁.' },
      { s: 'σ', t: 'Cuánto se alejan de la media. σ² es la varianza.' },
      { s: 'N(μ, σ)', t: 'μ ± σ, 2σ, 3σ: 68%, 95%, 99,7%.' },
      { s: 'z', t: 'Escalas distintas: gana el Z mayor.' },
    ],
  },
];

export function GraficoMapaProbabilidad() {
  return (
    <View style={styles.cierreWrap}>
      {MAPA.map((f, i) => (
        <Animated.View key={f.familia} entering={FadeIn.delay(200 * i).duration(260).reduceMotion(RM)} style={[styles.familia, { borderColor: `${f.color}66` }]}>
          <Text style={[styles.familiaTit, { color: f.color }]}>{f.familia}</Text>
          {f.nodos.map((n) => (
            <View key={n.s} style={styles.nodo}>
              <View style={[styles.nodoSigno, { backgroundColor: `${f.color}22`, borderColor: `${f.color}59` }]}>
                <Text style={[styles.nodoSignoTxt, { color: f.color }]} numberOfLines={1} adjustsFontSizeToFit>
                  {n.s}
                </Text>
              </View>
              <Text style={styles.nodoTxt}>{n.t}</Text>
            </View>
          ))}
        </Animated.View>
      ))}
      <Animated.View entering={FadeIn.delay(450).duration(260).reduceMotion(RM)} style={styles.puentes}>
        <Text style={styles.puentesTit}>Puentes entre las dos familias</Text>
        <Text style={styles.puentesTxt}>C(n,k) vive dentro de la binomial · μ y σ de la campana son la media y la desviación de siempre.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: 10 },
  consigna: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  nota: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  pistaTxt: { color: '#fca5a5', fontSize: 13, fontWeight: '800', textAlign: 'center' },

  // Fichas con volumen (llavero)
  llavero: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  ficha: {
    minWidth: 62,
    minHeight: 46,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#475569',
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fichaOn: { borderColor: C_ORO, backgroundColor: `${C_ORO}22` },
  fichaUsada: { opacity: 0.35 },
  fichaTxt: { color: '#f8fafc', fontSize: 15, fontWeight: '900' },
  fichaNombre: { color: colors.textSecondary, fontSize: 10, fontWeight: '800' },

  tipo: { gap: 5, padding: 10, borderRadius: 12, backgroundColor: `${C_VIOLET}14`, borderWidth: 1, borderColor: `${C_VIOLET}40` },
  tipoChip: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: `${C_VIOLET}2e` },
  tipoChipTxt: { color: '#ddd6fe', fontSize: 11.5, fontWeight: '900' },
  tipoClave: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '700', lineHeight: 17 },
  lectura: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, gap: 2, alignItems: 'center' },
  lecturaEtq: { color: colors.textMuted, fontSize: 10.5, fontWeight: '900', letterSpacing: 0.6 },
  lecturaTxt: { color: '#f8fafc', fontSize: 14, fontWeight: '800', textAlign: 'center' },

  puestos: { gap: 8 },
  puesto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: LIENZO,
  },
  puestoOk: { borderColor: `${C_VERDE}99` },
  gancho: {
    width: 64,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ganchoTxt: { color: C_VERDE, fontSize: 14, fontWeight: '900' },
  ganchoVacio: { color: '#475569', fontSize: 18, fontWeight: '900' },
  puestoLugar: { color: C_VIOLET, fontSize: 11.5, fontWeight: '900', letterSpacing: 0.4 },
  puestoTxt: { color: '#e2e8f0', fontSize: 13, fontWeight: '700', lineHeight: 18 },
  puestoTema: { color: C_VERDE, fontSize: 12, fontWeight: '800', marginTop: 2 },

  // Tabla de alianzas
  tabla: { padding: 8, borderRadius: 14, backgroundColor: LIENZO, gap: 4 },
  tablaFila: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  celda: { flex: 1, textAlign: 'center', color: '#e2e8f0', fontSize: 14, fontWeight: '800', paddingVertical: 6 },
  celdaCab: { color: colors.textSecondary, fontSize: 13, fontWeight: '900' },
  celdaTot: { color: colors.textSecondary, fontSize: 14, fontWeight: '900' },
  celdaCaja: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  celdaNum: { color: '#f8fafc', fontSize: 18, fontWeight: '900' },
  expresion: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  exprTxt: { color: '#f8fafc', fontSize: 24, fontWeight: '900' },
  barra: {
    width: 48,
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: C_VIOLET,
    backgroundColor: `${C_VIOLET}22`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barraTxt: { color: '#ffffff', fontSize: 26, fontWeight: '900', lineHeight: 28 },
  barraSub: { color: C_VIOLET, fontSize: 11, fontWeight: '900' },

  // Directiva
  cargos: { flexDirection: 'row', gap: 8 },
  cargo: {
    flex: 1,
    minHeight: 72,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#475569',
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  cargoSel: { borderColor: C_ORO, backgroundColor: `${C_ORO}22` },
  cargoTit: { color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  cargoNombre: { color: '#f8fafc', fontSize: 17, fontWeight: '900' },
  cargoOpciones: { color: C_ORO, fontSize: 11.5, fontWeight: '900' },
  candidatos: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  candidato: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: '#334155', backgroundColor: LIENZO },
  candidatoOn: { borderColor: C_ORO, backgroundColor: `${C_ORO}22` },
  candidatoTxt: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  resumenDos: { flexDirection: 'row', gap: 8 },
  resumenCaja: { flex: 1, padding: 10, borderRadius: 14, borderWidth: 1.5, backgroundColor: LIENZO, alignItems: 'center', gap: 4 },
  resumenTit: { fontSize: 12.5, fontWeight: '900' },
  resumenNum: { color: '#f8fafc', fontSize: 15, fontWeight: '900', textAlign: 'center' },

  // Ruleta
  ruleta: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  sector: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#475569',
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectorTxt: { color: '#64748b', fontSize: 16, fontWeight: '900' },
  leyenda: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', columnGap: 14, rowGap: 2 },
  leyendaTxt: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '800' },
  tira: { flexDirection: 'row', gap: 8 },
  casilla: {
    flex: 1,
    minHeight: 72,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#475569',
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  casillaOn: { borderColor: C_ORO, backgroundColor: `${C_ORO}22` },
  casillaEtq: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  casillaTxt: { color: '#64748b', fontSize: 26, fontWeight: '900' },
  guardados: { gap: 6 },
  guardado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: LIENZO,
    borderWidth: 1,
    borderColor: '#334155',
  },
  guardadoOrden: { color: C_ORO, fontSize: 16, fontWeight: '900', letterSpacing: 2 },
  guardadoCuenta: { color: '#e2e8f0', fontSize: 13, fontWeight: '800' },
  cuenta: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, alignItems: 'center', gap: 4 },
  cuentaSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cuentaTxt: { color: '#f8fafc', fontSize: 18, fontWeight: '900', textAlign: 'center' },

  // Corrida
  recta: { height: 96, marginHorizontal: 12, position: 'relative' },
  rectaLinea: { position: 'absolute', left: 0, right: 0, top: 48, height: 2, backgroundColor: '#475569' },
  rectaMarca: { position: 'absolute', top: 54, width: 30, marginLeft: -15, textAlign: 'center', color: '#94a3b8', fontSize: 11, fontWeight: '800' },
  punto: {
    position: 'absolute',
    top: 38,
    width: 18,
    height: 18,
    marginLeft: -9,
    borderRadius: 9,
    backgroundColor: C_VIOLET,
    borderWidth: 2,
    borderColor: '#ddd6fe',
  },
  puntoAtipico: { backgroundColor: C_ROJO, borderColor: '#fecaca' },
  marcador: {
    position: 'absolute',
    top: 4,
    width: 34,
    marginLeft: -17,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1.5,
    backgroundColor: LIENZO,
    alignItems: 'center',
  },
  marcadorAbajo: { top: 72 },
  marcadorTxt: { fontSize: 12, fontWeight: '900' },
  medidas: { flexDirection: 'row', gap: 8 },
  medida: { flex: 1, padding: 8, borderRadius: 12, borderWidth: 1.5, backgroundColor: LIENZO, alignItems: 'center' },
  medidaEtq: { fontSize: 12, fontWeight: '900' },
  medidaNum: { color: '#f8fafc', fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
  medidaComo: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  interruptor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#1e293b',
  },
  switchPista: { width: 46, height: 26, borderRadius: 13, padding: 3, backgroundColor: '#334155' },
  switchBola: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#94a3b8' },
  interruptorTxt: { flex: 1, color: '#e2e8f0', fontSize: 13.5, fontWeight: '800' },

  // Concurso
  concursantes: { flexDirection: 'row', gap: 8 },
  concursante: { flex: 1, alignItems: 'center', gap: 2, padding: 8, borderRadius: 14, borderWidth: 1.5, backgroundColor: LIENZO },
  concTit: { fontSize: 13.5, fontWeight: '900' },
  concNota: { color: '#f8fafc', fontSize: 26, fontWeight: '900' },
  concSub: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800' },
  concZ: { fontSize: 12.5, fontWeight: '900', marginTop: 2 },
  reglaZ: { padding: 10, borderRadius: 14, backgroundColor: LIENZO, gap: 4 },
  reglaZTit: { color: colors.textSecondary, fontSize: 12, fontWeight: '900', textAlign: 'center' },
  banderas: { height: 30, marginHorizontal: `${100 / 14}%`, position: 'relative' },
  bandera: {
    position: 'absolute',
    top: 2,
    width: 40,
    marginLeft: -20,
    paddingVertical: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  banderaTxt: { color: '#0f172a', fontSize: 11.5, fontWeight: '900' },
  marcasZ: { flexDirection: 'row' },
  marcaZ: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'flex-start', borderRadius: 8 },
  marcaZPalo: { width: 2, height: 14, backgroundColor: '#64748b' },
  marcaZTxt: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '900', marginTop: 4 },

  // Gráfico de cierre
  cierreWrap: { width: '100%', gap: 10 },
  familia: { padding: 10, borderRadius: 14, borderWidth: 1.5, backgroundColor: LIENZO, gap: 8 },
  familiaTit: { fontSize: 14, fontWeight: '900' },
  nodo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nodoSigno: { width: 64, minHeight: 34, paddingHorizontal: 4, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  nodoSignoTxt: { fontSize: 13, fontWeight: '900' },
  nodoTxt: { flex: 1, color: '#e2e8f0', fontSize: 12.5, fontWeight: '700', lineHeight: 17 },
  puentes: { padding: 10, borderRadius: 14, backgroundColor: `${C_ORO}14`, borderWidth: 1, borderColor: `${C_ORO}55`, gap: 2 },
  puentesTit: { color: C_ORO, fontSize: 12.5, fontWeight: '900' },
  puentesTxt: { color: '#e2e8f0', fontSize: 12.5, fontWeight: '700', lineHeight: 17 },
});
