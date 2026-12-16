import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L32 · Permutación y combinatoria con «la graduación de 4.º medio».
 * Una pregunta por momento; la tarea va primero y el resumen al acertar.
 * - Intro: presidente y tesorero (20) contra 2 delegados (10), de 5 compañeros: ¿importa el orden?
 * - Paso 1: menú de la cena. Cada fondo que se agrega suma una columna a la grilla (3 × 4 = 12);
 *   con 2 postres cada menú se parte en dos (24).
 * - Paso 2: 4 amigos se sientan para la foto y cada silla muestra cuántos quedaban (4!); luego el
 *   podio del baile con 8 parejas: 8 · 7 · 6 = 336, sin llegar a 8!.
 * - Paso 3: las 6 listas ordenadas de A, B y C se echan a un sobre: son un solo comité.
 *   De 6 personas: 6 · 5 · 4 ÷ 3! = 20 comités.
 * - Paso 4: candado (el orden importa) o sobre (no importa) para 6 enunciados tipo PAES.
 * - Paso 5: Ana y Beto juntos en la foto: se pegan en un bloque, 3! · 2! = 12.
 */

const colors = Colors.dark;
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_CYAN = '#22d3ee';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;

const AMIGOS: Record<string, { nombre: string; color: string }> = {
  A: { nombre: 'Ana', color: '#f472b6' },
  B: { nombre: 'Beto', color: '#38bdf8' },
  C: { nombre: 'Caro', color: '#fbbf24' },
  D: { nombre: 'Dani', color: '#4ade80' },
  E: { nombre: 'Ema', color: '#a78bfa' },
  F: { nombre: 'Fede', color: '#fb923c' },
};

function Persona({
  l,
  tam = 40,
  onPress,
  apagada = false,
  marcada = false,
}: {
  l: string;
  tam?: number;
  onPress?: () => void;
  apagada?: boolean;
  marcada?: boolean;
}) {
  const a = AMIGOS[l];
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={a?.nombre ?? l}
      style={({ pressed }) => [
        styles.persona,
        { width: tam, height: tam, borderRadius: tam / 2, backgroundColor: `${a?.color ?? '#94a3b8'}33`, borderColor: a?.color ?? '#94a3b8' },
        marcada && { borderColor: '#ffffff', borderWidth: 3 },
        apagada && { opacity: 0.25 },
        { transform: [{ scale: pressed ? 0.92 : 1 }] },
      ]}>
      <Text style={[styles.personaTxt, { fontSize: tam * 0.42 }]}>{l}</Text>
    </Pressable>
  );
}

// ─── Intro: cargos contra delegados ──────────────────────────────────────────────────────

const CINCO = ['A', 'B', 'C', 'D', 'E'];
const CARGOS = CINCO.flatMap((p) => CINCO.filter((t) => t !== p).map((t) => [p, t] as const));
const DELEGADOS = CARGOS.filter(([x, y]) => x < y);

const VISTAS_INTRO = [
  { nombre: 'Presidente y tesorero', texto: '20 formas. Ana presidenta con Beto tesorero no es lo mismo que al revés.' },
  { nombre: '2 delegados', texto: '10 formas. Ana y Beto, o Beto y Ana: es la misma pareja de delegados.' },
];

export function EscenaCargosIntro({ onMeta }: { onMeta: () => void }) {
  const [prediccion, setPrediccion] = useState<number | null>(null);
  const [vista, setVista] = useState<number | null>(null);
  const [vistas, setVistas] = useState<number[]>([]);
  const ambas = vistas.length === 2;

  const ver = (i: number) => {
    setVista(i);
    const nuevas = vistas.includes(i) ? vistas : [...vistas, i];
    setVistas(nuevas);
    if (nuevas.length === 2 && vistas.length < 2) onMeta();
  };

  const lista = vista === 0 ? CARGOS : vista === 1 ? DELEGADOS : [];

  return (
    <Tarjeta logrado={ambas}>
      <Text style={styles.pie}>5 compañeros postulan a la directiva de la graduación.</Text>
      <View style={styles.filaPersonas}>
        {CINCO.map((l) => (
          <Persona key={l} l={l} tam={38} />
        ))}
      </View>

      {prediccion === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>¿Qué se puede elegir de más formas?</Text>
          <Segmentado
            opciones={['Un presidente y un tesorero', 'Dos delegados', 'Da lo mismo']}
            elegida={null}
            onElegir={setPrediccion}
            color={C_VIOLET}
            vertical
          />
        </View>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Mira todas las formas en cada caso.</Text>
          <Segmentado opciones={VISTAS_INTRO.map((v) => v.nombre)} elegida={vista} onElegir={ver} color={C_VIOLET} />
          {vista !== null && (
            <Animated.View key={vista} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
              {vista === 0 && (
                <View style={styles.leyenda}>
                  <Text style={[styles.leyendaTxt, { color: C_ORO }]}>1.ª letra: presidente</Text>
                  <Text style={[styles.leyendaTxt, { color: C_CYAN }]}>2.ª letra: tesorero</Text>
                </View>
              )}
              <View style={styles.pares}>
                {lista.map(([x, y]) => (
                  <View key={`${x}${y}`} style={styles.par}>
                    <Text style={styles.parTxt}>
                      <Text style={{ color: vista === 0 ? C_ORO : C_VIOLET }}>{x}</Text>
                      <Text style={{ color: '#64748b' }}>{vista === 0 ? ' → ' : ' y '}</Text>
                      <Text style={{ color: vista === 0 ? C_CYAN : C_VIOLET }}>{y}</Text>
                    </Text>
                  </View>
                ))}
              </View>
              <Text style={styles.aviso}>{VISTAS_INTRO[vista]?.texto}</Text>
            </Animated.View>
          )}
          {ambas && (
            <Resultado
              texto={`${prediccion === 0 ? 'Acertaste.' : 'Eran los cargos.'} Con cargos el orden importa y hay el doble: 20 contra 10. La pregunta clave de esta lección es «¿importa el orden?».`}
            />
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: el menú de la cena ──────────────────────────────────────────────────────────

const ENTRADAS = ['Empanada', 'Sopa', 'Ensalada'];
const FONDOS = ['Pollo', 'Lasaña', 'Pescado', 'Porotos'];

function GrillaMenus({ fondos, postres }: { fondos: number; postres: boolean }) {
  return (
    <View style={styles.grilla}>
      {fondos > 0 && (
        <View style={styles.grillaFila}>
          <View style={styles.grillaEtq} />
          {FONDOS.slice(0, fondos).map((f) => (
            <Animated.View key={f} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.grillaCab}>
              <Text style={styles.grillaCabTxt}>{f}</Text>
            </Animated.View>
          ))}
        </View>
      )}
      {ENTRADAS.map((e) => (
        <View key={e} style={styles.grillaFila}>
          <View style={styles.grillaEtq}>
            <Text style={styles.grillaEtqTxt}>{e}</Text>
          </View>
          {fondos === 0 ? (
            <View style={[styles.menu, { flex: 4 }]}>
              <Text style={styles.menuTxt}>1 menú</Text>
            </View>
          ) : (
            FONDOS.slice(0, fondos).map((f) => (
              <Animated.View key={f} entering={ZoomIn.duration(240).reduceMotion(RM)} style={[styles.menu, postres && styles.menuPartido]}>
                {postres ? (
                  <>
                    <Animated.View entering={ZoomIn.duration(240).reduceMotion(RM)} style={[styles.postre, { backgroundColor: '#f9a8d455' }]}>
                      <Text style={styles.postreTxt}>H</Text>
                    </Animated.View>
                    <Animated.View entering={ZoomIn.delay(120).duration(240).reduceMotion(RM)} style={[styles.postre, { backgroundColor: '#86efac55' }]}>
                      <Text style={styles.postreTxt}>F</Text>
                    </Animated.View>
                  </>
                ) : (
                  <Ionicons name="restaurant-outline" size={15} color="#cbd5e1" />
                )}
              </Animated.View>
            ))
          )}
        </View>
      ))}
    </View>
  );
}

export function EscenaMenuCena({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fondos, setFondos] = useState(acertado ? FONDOS.length : 0);
  const [fase, setFase] = useState<'fondos' | 'cuenta' | 'postres' | 'listo'>(acertado ? 'listo' : 'fondos');
  const postres = fase === 'listo';
  const menus = (fondos === 0 ? 1 : fondos) * ENTRADAS.length * (postres ? 2 : 1);

  const agregar = () => {
    const n = fondos + 1;
    setFondos(n);
    if (n === FONDOS.length) setFase('cuenta');
  };

  const cuenta = (i: number) => {
    if (i === 0) return onError('3 + 4 = 7, pero hay 12 menús. Cada entrada se combinó con los 4 fondos: 3 filas de 4.');
    if (i === 2) return onError('Hay 3 entradas, no 4. Cuenta las filas de la grilla.');
    setFase('postres');
  };

  const predecir = (i: number) => {
    if (i === 0) return onError('12 + 2 suma los postres como si fueran menús nuevos. Cada uno de los 12 menús puede terminar con helado o con fruta.');
    if (i === 2) return onError('Con postre ya no son los mismos menús: cada uno puede terminar de 2 formas.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <View style={styles.contador}>
        <Text style={styles.contadorSub}>Menús distintos</Text>
        <Animated.Text key={menus} entering={ZoomIn.duration(220).reduceMotion(RM)} style={styles.contadorTxt}>
          {menus === 3 && fondos === 0 ? '3 entradas' : menus}
        </Animated.Text>
      </View>
      <GrillaMenus fondos={fondos} postres={postres} />
      {postres && <Text style={styles.pie}>H: helado · F: fruta</Text>}

      {fase === 'fondos' && (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>Toca cada fondo para agregarlo a la carta.</Text>
          <View style={styles.chips}>
            {FONDOS.map((f, i) => (
              <Pressable
                key={f}
                onPress={i === fondos ? agregar : undefined}
                disabled={i !== fondos}
                accessibilityRole="button"
                accessibilityLabel={`Agregar ${f}`}
                style={({ pressed }) => [styles.chip, i < fondos && { opacity: 0.25 }, i > fondos && { opacity: 0.55 }, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
                <Text style={styles.chipTxt}>{f}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {fase === 'cuenta' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Cada fondo sumó una columna de 3 menús.</Text>
          <Text style={styles.consigna}>¿Qué cuenta da 12?</Text>
          <Segmentado opciones={['3 + 4', '3 × 4', '4 × 4']} elegida={null} onElegir={cuenta} color={C_VIOLET} />
        </Animated.View>
      )}

      {fase === 'postres' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Ahora cada menú termina con helado o fruta. ¿Cuántos menús habrá?</Text>
          <Segmentado opciones={['14', '24', '12']} elegida={null} onElegir={predecir} color={C_VIOLET} />
        </Animated.View>
      )}

      {fase === 'listo' && (
        <Resultado texto="3 × 4 × 2 = 24 menús. Principio multiplicativo: si eliges una entrada «y» un fondo «y» un postre, multiplicas las opciones de cada uno." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: la foto (4!) y el podio (8 · 7 · 6) ─────────────────────────────────────────

const CUATRO = ['A', 'B', 'C', 'D'];

const PODIO: { lugar: string; texto: string; opciones: string[]; correcta: number; pistas: Record<number, string> }[] = [
  {
    lugar: '1.º',
    texto: '¿Cuántas parejas pueden ganar el 1.er lugar?',
    opciones: ['8', '7', '3'],
    correcta: 0,
    pistas: { 1: 'Todavía no hay nadie en el podio: las 8 pueden ganar.', 2: '3 son los lugares del podio. ¿Cuántas parejas compiten?' },
  },
  {
    lugar: '2.º',
    texto: 'Ya hay una pareja en el 1.º. ¿Cuántas pueden quedar en el 2.º?',
    opciones: ['8', '6', '7'],
    correcta: 2,
    pistas: { 0: 'La pareja del 1.º no puede quedar también 2.ª.', 1: 'Solo hay un lugar ocupado.' },
  },
  {
    lugar: '3.º',
    texto: '¿Y cuántas pueden quedar en el 3.º?',
    opciones: ['6', '7', '5'],
    correcta: 0,
    pistas: { 1: 'Ya hay dos parejas en el podio: no pueden repetir.', 2: 'Solo hay dos lugares ocupados.' },
  },
];

const ALTURA_PODIO: Record<string, number> = { '1.º': 64, '2.º': 46, '3.º': 32 };

export function EscenaFotoPodio({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [sentados, setSentados] = useState<string[]>(acertado ? CUATRO : []);
  const [fase, setFase] = useState<'sentar' | 'fotos' | 'podio' | 'total' | 'listo'>(acertado ? 'listo' : 'sentar');
  const [lugar, setLugar] = useState(acertado ? PODIO.length : 0);
  const verPodio = fase === 'podio' || fase === 'total' || fase === 'listo';

  const sentar = (l: string) => {
    const nuevos = [...sentados, l];
    setSentados(nuevos);
    if (nuevos.length === CUATRO.length) setFase('fotos');
  };

  const fotos = (i: number) => {
    if (i === 0) return onError('Sumaste las opciones. Para cada persona en la 1.ª silla hay 3 en la 2.ª: se multiplica.');
    if (i === 1) return onError('4 × 4 deja que alguien se siente dos veces. Quien ya está sentado no vuelve a elegirse.');
    setFase('podio');
  };

  const podio = (i: number) => {
    const p = PODIO[lugar];
    if (!p) return;
    if (i !== p.correcta) return onError(p.pistas[i] ?? 'Cuenta las parejas que siguen libres.');
    const sig = lugar + 1;
    setLugar(sig);
    if (sig === PODIO.length) setFase('total');
  };

  const total = (i: number) => {
    if (i === 0) return onError('8 × 3 multiplica parejas por lugares. Cada lugar tiene sus propias opciones: 8, 7 y 6.');
    if (i === 2) return onError('8! ordena a las 8 parejas completas. El podio tiene solo 3 lugares: te detienes en el 3.º.');
    setFase('listo');
    onCompletado();
  };

  const actual = PODIO[lugar];

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.pie}>Foto de la graduación: 4 amigos, 4 sillas.</Text>
      <View style={styles.sillas}>
        {CUATRO.map((_, i) => {
          const quien = sentados[i];
          const activa = fase === 'sentar' && i === sentados.length;
          return (
            <View key={i} style={styles.sillaCol}>
              <View style={[styles.silla, activa && styles.sillaActiva]}>
                {quien ? (
                  <Animated.View entering={ZoomIn.duration(220).reduceMotion(RM)}>
                    <Persona l={quien} tam={38} />
                  </Animated.View>
                ) : (
                  <Ionicons name="square-outline" size={26} color="#475569" />
                )}
              </View>
              {(quien || activa) && (
                <Text style={[styles.sillaCuenta, activa && { color: C_ORO }]}>
                  {CUATRO.length - i} {CUATRO.length - i === 1 ? 'opción' : 'opciones'}
                </Text>
              )}
            </View>
          );
        })}
      </View>

      {fase === 'sentar' && (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>Toca a quién sientas en la silla marcada.</Text>
          <View style={styles.filaPersonas}>
            {CUATRO.filter((l) => !sentados.includes(l)).map((l) => (
              <Persona key={l} l={l} tam={44} onPress={() => sentar(l)} />
            ))}
          </View>
        </View>
      )}

      {fase === 'fotos' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>¿Cuántas fotos distintas se pueden sacar?</Text>
          <Segmentado opciones={['4 + 3 + 2 + 1 = 10', '4 × 4 = 16', '4 × 3 × 2 × 1 = 24']} elegida={null} onElegir={fotos} color={C_VIOLET} vertical />
        </Animated.View>
      )}

      {verPodio && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>4 × 3 × 2 × 1 = 24 se escribe 4! («4 factorial»): ordenar a 4 personas.</Text>
          <View style={styles.separador} />
          <Text style={styles.pie}>Baile de graduación: 8 parejas compiten por el podio.</Text>
          <View style={styles.podio}>
            {['2.º', '1.º', '3.º'].map((lg) => {
              const idx = PODIO.findIndex((p) => p.lugar === lg);
              const listo = idx < lugar;
              const activo = idx === lugar && fase === 'podio';
              return (
                <View key={lg} style={styles.podioCol}>
                  <Text style={[styles.podioValor, listo && { color: C_ORO }]}>{listo ? PODIO[idx]?.opciones[PODIO[idx]!.correcta] : '?'}</Text>
                  <View style={[styles.podioEscalon, { height: ALTURA_PODIO[lg] }, activo && styles.podioActivo]}>
                    <Text style={styles.podioTxt}>{lg}</Text>
                  </View>
                </View>
              );
            })}
          </View>
          {fase === 'podio' && actual && (
            <Animated.View key={lugar} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
              <Text style={styles.consigna}>{actual.texto}</Text>
              <Segmentado opciones={actual.opciones} elegida={null} onElegir={podio} color={C_VIOLET} />
            </Animated.View>
          )}
          {fase === 'total' && (
            <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
              <Text style={styles.consigna}>¿De cuántas formas puede quedar el podio?</Text>
              <Segmentado opciones={['8 × 3 = 24', '8 × 7 × 6 = 336', '8! = 40.320']} elegida={null} onElegir={total} color={C_VIOLET} vertical />
            </Animated.View>
          )}
        </Animated.View>
      )}

      {fase === 'listo' && (
        <Resultado texto="Permutación: el orden importa y nadie se repite. Ordenar a todos es n!; ordenar solo r lugares es n · (n − 1) · … con r factores: 8 · 7 · 6 = 336." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: el comité (las listas al sobre) ─────────────────────────────────────────────

const LISTAS = ['BCA', 'ABC', 'ABD', 'CAB', 'ACB', 'CBA', 'BAC'];
const INTRUSA = 'ABD';
const MISMO_COMITE = LISTAS.filter((l) => l !== INTRUSA).length;

function Lista({ letras, onPress, chica = false }: { letras: string; onPress?: () => void; chica?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`Lista ${letras.split('').join(', ')}`}
      style={({ pressed }) => [styles.lista, chica && styles.listaChica, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
      {letras.split('').map((l, i) => (
        <Text key={i} style={[styles.listaTxt, chica && { fontSize: 11 }, { color: AMIGOS[l]?.color }]}>
          {l}
        </Text>
      ))}
    </Pressable>
  );
}

export function EscenaComiteSobre({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [enSobre, setEnSobre] = useState<string[]>(acertado ? LISTAS.filter((l) => l !== INTRUSA) : []);
  const [fase, setFase] = useState<'listas' | 'cuantos' | 'total' | 'listo'>(acertado ? 'listo' : 'listas');

  const echar = (l: string) => {
    if (l === INTRUSA) return onError('A, B y D es otro comité: tiene a Dani en vez de Caro. Solo van las listas con A, B y C.');
    const nuevas = [...enSobre, l];
    setEnSobre(nuevas);
    if (nuevas.length === MISMO_COMITE) setFase('cuantos');
  };

  const cuantos = (i: number) => {
    if (i === 0) return onError('Son 6 listas, pero en todas están Ana, Beto y Caro. Para el comité, ¿cambia algo el orden?');
    if (i === 2) return onError('Las 3 son personas. ¿Cuántos grupos distintos hay en el sobre?');
    setFase('total');
  };

  const total = (i: number) => {
    if (i === 0) return onError('120 cuenta listas con orden. Cada comité aparece repetido en 6 listas: hay que dividir.');
    if (i === 2) return onError('Multiplicaste por 6. Las listas repetidas se juntan en un sobre: se divide.');
    setFase('listo');
    onCompletado();
  };

  const sueltas = LISTAS.filter((l) => !enSobre.includes(l));

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <View style={styles.enunciado}>
        <Text style={styles.enunciadoTxt}>El comité de la fiesta tiene 3 integrantes, sin cargos. La directiva anotó estas listas.</Text>
      </View>

      {fase === 'listas' && (
        <View style={styles.listas}>
          {sueltas.map((l) => (
            <Lista key={l} letras={l} onPress={() => echar(l)} />
          ))}
        </View>
      )}

      <View style={[styles.sobre, enSobre.length === MISMO_COMITE && { borderColor: C_VIOLET }]}>
        <Ionicons name="mail" size={26} color={C_VIOLET} />
        <View style={styles.sobreLista}>
          {enSobre.map((l) => (
            <Animated.View key={l} entering={ZoomIn.duration(220).reduceMotion(RM)}>
              <Lista letras={l} chica />
            </Animated.View>
          ))}
          {enSobre.length === 0 && <Text style={styles.pie}>Comité de Ana, Beto y Caro</Text>}
        </View>
      </View>

      {fase === 'listas' && <Text style={styles.consigna}>Toca las listas que forman el comité de Ana, Beto y Caro para echarlas al sobre.</Text>}

      {fase === 'cuantos' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>¿Cuántos comités distintos hay en el sobre?</Text>
          <Segmentado opciones={['6', '1', '3']} elegida={null} onElegir={cuantos} color={C_VIOLET} />
        </Animated.View>
      )}

      {(fase === 'total' || fase === 'listo') && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Un comité aparece en 6 listas: 3 × 2 × 1 = 3!, las formas de ordenar a 3 personas.</Text>
          <View style={styles.cuenta}>
            <Text style={styles.cuentaSub}>Listas con orden, de 6 personas (A a F)</Text>
            <Text style={styles.cuentaTxt}>6 · 5 · 4 = 120</Text>
          </View>
          {fase === 'total' && (
            <>
              <Text style={styles.consigna}>¿Cuántos comités distintos se pueden formar?</Text>
              <Segmentado opciones={['120', '120 ÷ 6 = 20', '120 × 6 = 720']} elegida={null} onElegir={total} color={C_VIOLET} vertical />
            </>
          )}
        </Animated.View>
      )}

      {fase === 'listo' && (
        <Resultado texto="Combinación: el orden no importa. Se cuentan las listas con orden y se divide por las formas de ordenar a los elegidos: 6 · 5 · 4 ÷ 3! = 20." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: ¿candado o sobre? ───────────────────────────────────────────────────────────

const ENUNCIADOS: { texto: string; orden: boolean; porque: string; pista: string }[] = [
  {
    texto: 'La clave de un candado de 4 dígitos distintos.',
    orden: true,
    porque: '1-2-3-4 no abre si la clave es 4-3-2-1: el orden importa.',
    pista: 'Prueba con un ejemplo: ¿la clave 1-2-3-4 es la misma que 4-3-2-1?',
  },
  {
    texto: 'Elegir 3 compañeros para el equipo de baile.',
    orden: false,
    porque: 'El equipo Ana, Beto y Caro es el mismo en cualquier orden.',
    pista: 'No hay cargos ni lugares: Ana, Beto y Caro forman el mismo equipo en cualquier orden.',
  },
  {
    texto: 'Elegir presidente, secretario y tesorero entre 10 postulantes.',
    orden: true,
    porque: 'Ana presidenta y Beto tesorero no es lo mismo que al revés.',
    pista: 'Hay cargos distintos: ¿es lo mismo Ana presidenta que Ana tesorera?',
  },
  {
    texto: 'Recibir una mano de 5 cartas de un naipe.',
    orden: false,
    porque: 'La mano es la misma aunque las cartas lleguen en otro orden.',
    pista: 'Si te dan las mismas 5 cartas en otro orden, ¿tienes otra mano?',
  },
  {
    texto: 'Saludarse de mano entre 8 personas.',
    orden: false,
    porque: 'Ana saluda a Beto es el mismo saludo que Beto saluda a Ana.',
    pista: '¿Ana saludando a Beto es otro saludo que Beto saludando a Ana?',
  },
  {
    texto: 'Ubicar a 6 personas en la fila del bus.',
    orden: true,
    porque: 'Cada lugar de la fila es distinto: cambiar a dos personas da otra fila.',
    pista: 'Si cambias a dos personas de lugar, ¿la fila queda igual?',
  },
];

export function EscenaCandadoSobre({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? ENUNCIADOS.length : 0);
  const item = ENUNCIADOS[indice];
  const previo = ENUNCIADOS[indice - 1];

  const elegir = (orden: boolean) => {
    if (!item) return;
    if (orden !== item.orden) return onError(item.pista);
    const sig = indice + 1;
    setIndice(sig);
    if (sig === ENUNCIADOS.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!item}>
      {previo && (
        <Animated.View key={`p${indice}`} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.previo}>
          <Ionicons name={previo.orden ? 'lock-closed' : 'mail'} size={16} color={previo.orden ? C_ORO : C_VIOLET} />
          <Text style={styles.previoTxt}>{previo.porque}</Text>
        </Animated.View>
      )}
      {item ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>
            Enunciado {indice + 1} de {ENUNCIADOS.length}
          </Text>
          <View style={styles.enunciado}>
            <Text style={styles.enunciadoTxt}>{item.texto}</Text>
          </View>
          <View style={styles.dosBotones}>
            {[
              { orden: true, icono: 'lock-closed' as const, texto: 'Importa el orden', color: C_ORO },
              { orden: false, icono: 'mail' as const, texto: 'No importa', color: C_VIOLET },
            ].map((b) => (
              <Pressable
                key={b.texto}
                onPress={() => elegir(b.orden)}
                accessibilityRole="button"
                accessibilityLabel={b.texto}
                style={({ pressed }) => [styles.botonGrande, { borderColor: b.color }, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
                <Ionicons name={b.icono} size={30} color={b.color} />
                <Text style={styles.botonGrandeTxt}>{b.texto}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      ) : (
        <Resultado texto="Candado (el orden importa): permutación, n · (n − 1) · … Sobre (no importa): combinación, lo mismo dividido por r!. Truco: cambia a dos de lugar; si el resultado es otro, importa el orden." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 5: los inseparables ────────────────────────────────────────────────────────────

const PIEZAS_PREG: Record<'piezas' | 'ordenar' | 'total', { texto: string; opciones: string[]; correcta: number; pistas: Record<number, string> }> = {
  piezas: {
    texto: '¿Cuántas piezas tienes que ordenar ahora?',
    opciones: ['4', '3', '2'],
    correcta: 1,
    pistas: { 0: 'Ana y Beto ya no se separan: cuentan como una sola pieza.', 2: 'Caro y Dani siguen sueltos: cuéntalos también.' },
  },
  ordenar: {
    texto: '¿De cuántas formas se ordenan 3 piezas?',
    opciones: ['3', '6', '9'],
    correcta: 1,
    pistas: { 0: '3 son las piezas. Ordenarlas: 3 opciones para el 1.er lugar, 2 para el 2.º y 1 para el 3.º.', 2: '3 × 3 deja repetir piezas. Una pieza que ya ubicaste no vuelve: 3 × 2 × 1.' },
  },
  total: {
    texto: '¿Cuántas fotos hay con Ana y Beto juntos?',
    opciones: ['6 + 2 = 8', '6 × 2 = 12', '4! = 24'],
    correcta: 1,
    pistas: {
      0: 'Para cada orden de las 3 piezas, el bloque puede ir AB o BA: se multiplica.',
      2: '24 son todas las fotos, sin la condición. Si deben ir juntos, hay menos.',
    },
  },
};

export function EscenaInseparables({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [tocados, setTocados] = useState<string[]>(acertado ? ['A', 'B'] : []);
  const [volteado, setVolteado] = useState(false);
  const [fase, setFase] = useState<'pegar' | 'piezas' | 'ordenar' | 'voltear' | 'total' | 'listo'>(acertado ? 'listo' : 'pegar');
  const pegados = fase !== 'pegar';
  const bloque = volteado ? ['B', 'A'] : ['A', 'B'];

  const tocar = (l: string) => {
    if (l !== 'A' && l !== 'B') return onError(`${AMIGOS[l]?.nombre} no tiene que ir pegado a nadie. Toca a Ana y a Beto.`);
    if (tocados.includes(l)) return;
    const nuevos = [...tocados, l];
    setTocados(nuevos);
    if (nuevos.length === 2) setFase('piezas');
  };

  const responder = (clave: 'piezas' | 'ordenar' | 'total') => (i: number) => {
    const p = PIEZAS_PREG[clave];
    if (i !== p.correcta) return onError(p.pistas[i] ?? 'Cuenta las piezas.');
    if (clave === 'piezas') setFase('ordenar');
    else if (clave === 'ordenar') setFase('voltear');
    else {
      setFase('listo');
      onCompletado();
    }
  };

  const voltear = () => {
    if (fase !== 'voltear') return;
    setVolteado(true);
    setFase('total');
  };

  const pregunta = fase === 'piezas' || fase === 'ordenar' || fase === 'total' ? PIEZAS_PREG[fase] : null;

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <View style={styles.letrero}>
        <Text style={styles.letreroTxt}>Ana y Beto quieren salir juntos en la foto.</Text>
      </View>

      <View style={styles.filaFoto}>
        {pegados ? (
          <>
            <Pressable
              onPress={fase === 'voltear' ? voltear : undefined}
              disabled={fase !== 'voltear'}
              accessibilityRole={fase === 'voltear' ? 'button' : 'image'}
              accessibilityLabel="Bloque de Ana y Beto"
              style={({ pressed }) => [styles.bloquePegado, fase === 'voltear' && styles.bloqueToque, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
              <Animated.View key={bloque.join('')} entering={ZoomIn.duration(240).reduceMotion(RM)} style={styles.bloqueInterior}>
                {bloque.map((l) => (
                  <Persona key={l} l={l} tam={38} />
                ))}
              </Animated.View>
            </Pressable>
            <Persona l="C" tam={42} />
            <Persona l="D" tam={42} />
          </>
        ) : (
          CUATRO.map((l) => <Persona key={l} l={l} tam={46} marcada={tocados.includes(l)} onPress={() => tocar(l)} />)
        )}
      </View>

      {fase === 'pegar' && <Text style={styles.consigna}>Toca a Ana y a Beto para pegarlos en un solo bloque.</Text>}

      {pregunta && (
        <Animated.View key={fase} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          {fase === 'total' && <Text style={styles.aviso}>Dentro del bloque pueden ir AB o BA: 2! = 2 formas.</Text>}
          {fase === 'ordenar' && <Text style={styles.aviso}>El bloque, Caro y Dani: 3 piezas.</Text>}
          <Text style={styles.consigna}>{pregunta.texto}</Text>
          <Segmentado opciones={pregunta.opciones} elegida={null} onElegir={responder(fase as 'piezas' | 'ordenar' | 'total')} color={C_VIOLET} vertical={fase === 'total'} />
        </Animated.View>
      )}

      {fase === 'voltear' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>3 piezas: 3! = 6 órdenes.</Text>
          <Text style={styles.consigna}>Dentro del bloque, ¿Ana y Beto pueden cambiar de lugar? Toca el bloque.</Text>
        </Animated.View>
      )}

      {fase === 'listo' && (
        <Resultado texto="Juntos: se pegan en un bloque, se ordenan las piezas (3!) y se multiplica por las formas de ordenar el bloque por dentro (2!): 6 × 2 = 12, contra 24 sin condición." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre ───────────────────────────────────────────────────────────────────

const REGLAS_CIERRE = [
  { etq: '«Y»', texto: 'Una cosa y otra: se multiplican las opciones. 3 · 4 · 2 = 24 menús.' },
  { etq: 'n!', texto: 'Ordenar a todos: n · (n − 1) · … · 1. 4! = 24 fotos.' },
  { etq: 'Juntos', texto: 'Se pegan en un bloque y se multiplica por su orden interno: 3! · 2! = 12.' },
  { etq: 'Al menos', texto: 'Total menos el caso «ninguno».' },
];

export function GraficoPermutacionCombinatoria() {
  return (
    <View style={styles.cierreWrap}>
      <View style={styles.decision}>
        <Text style={styles.decisionTitulo}>¿Importa el orden?</Text>
        <View style={styles.decisionFila}>
          <View style={[styles.decisionCol, { borderColor: C_ORO }]}>
            <Ionicons name="lock-closed" size={20} color={C_ORO} />
            <Text style={[styles.decisionEtq, { color: C_ORO }]}>Sí: permutación</Text>
            <Text style={styles.decisionTxt}>r factores desde n</Text>
            <Text style={styles.decisionEj}>Podio: 8 · 7 · 6 = 336</Text>
          </View>
          <View style={[styles.decisionCol, { borderColor: C_VIOLET }]}>
            <Ionicons name="mail" size={20} color={C_VIOLET} />
            <Text style={[styles.decisionEtq, { color: C_VIOLET }]}>No: combinación</Text>
            <Text style={styles.decisionTxt}>lo mismo ÷ r!</Text>
            <Text style={styles.decisionEj}>Comité: 120 ÷ 3! = 20</Text>
          </View>
        </View>
      </View>
      {REGLAS_CIERRE.map((r, i) => (
        <Animated.View key={r.etq} entering={FadeIn.delay(150 * i).duration(260).reduceMotion(RM)} style={styles.reglaFila}>
          <View style={styles.reglaEtq}>
            <Text style={styles.reglaEtqTxt}>{r.etq}</Text>
          </View>
          <Text style={styles.reglaTxt}>{r.texto}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { gap: 10 },
  consigna: { color: '#e2e8f0', fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  pie: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  aviso: { color: '#fde68a', fontSize: 13, fontWeight: '800', textAlign: 'center' },
  separador: { height: 1, backgroundColor: '#334155', marginVertical: 2 },

  letrero: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: `${C_VIOLET}88`,
    backgroundColor: LIENZO,
  },
  letreroTxt: { color: '#f8fafc', fontSize: 15, fontWeight: '900', textAlign: 'center' },

  enunciado: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#273449',
    borderWidth: 1.5,
    borderColor: '#64748b',
    gap: 4,
  },
  enunciadoTxt: { color: '#f8fafc', fontSize: 14.5, fontWeight: '900', textAlign: 'center', lineHeight: 20 },

  persona: { borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  personaTxt: { color: '#f8fafc', fontWeight: '900' },
  filaPersonas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },

  leyenda: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  leyendaTxt: { fontSize: 12, fontWeight: '800' },
  pares: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, padding: 8, borderRadius: 12, backgroundColor: LIENZO },
  par: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, backgroundColor: '#1e293b' },
  parTxt: { fontSize: 13, fontWeight: '900' },

  contador: { alignItems: 'center', gap: 2 },
  contadorSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  contadorTxt: { color: '#f8fafc', fontSize: 26, fontWeight: '900' },

  grilla: { gap: 5, padding: 8, borderRadius: 14, backgroundColor: LIENZO },
  grillaFila: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  grillaEtq: { width: 70, justifyContent: 'center' },
  grillaEtqTxt: { color: '#e2e8f0', fontSize: 11.5, fontWeight: '900' },
  grillaCab: { flex: 1, alignItems: 'center' },
  grillaCabTxt: { color: C_CYAN, fontSize: 10.5, fontWeight: '900' },
  menu: {
    flex: 1,
    minHeight: 36,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#171F33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTxt: { color: '#cbd5e1', fontSize: 12, fontWeight: '800' },
  menuPartido: { flexDirection: 'row', gap: 3, padding: 3 },
  postre: { flex: 1, alignSelf: 'stretch', borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  postreTxt: { color: '#f8fafc', fontSize: 10.5, fontWeight: '900' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  chip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: C_CYAN, backgroundColor: `${C_CYAN}1f` },
  chipTxt: { color: '#f8fafc', fontSize: 13.5, fontWeight: '900' },

  sillas: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  sillaCol: { alignItems: 'center', gap: 4, width: 64 },
  silla: {
    width: 56,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: LIENZO,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sillaActiva: { borderColor: C_ORO, borderWidth: 2.5 },
  sillaCuenta: { color: '#cbd5e1', fontSize: 11, fontWeight: '800' },

  podio: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 6, padding: 10, borderRadius: 12, backgroundColor: LIENZO },
  podioCol: { alignItems: 'center', gap: 4, width: 74 },
  podioValor: { color: '#94a3b8', fontSize: 20, fontWeight: '900' },
  podioEscalon: { alignSelf: 'stretch', borderRadius: 8, backgroundColor: '#273449', alignItems: 'center', justifyContent: 'center' },
  podioActivo: { borderWidth: 2, borderColor: C_ORO },
  podioTxt: { color: '#f8fafc', fontSize: 14, fontWeight: '900' },

  listas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  lista: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#94a3b8',
    backgroundColor: '#f8fafc12',
  },
  listaChica: { gap: 3, paddingVertical: 3, paddingHorizontal: 6, borderRadius: 6, borderWidth: 1 },
  listaTxt: { fontSize: 17, fontWeight: '900' },
  sobre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#475569',
    backgroundColor: LIENZO,
  },
  sobreLista: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 5 },

  previo: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 10, backgroundColor: LIENZO },
  previoTxt: { flex: 1, color: '#fde68a', fontSize: 12.5, fontWeight: '800' },
  dosBotones: { flexDirection: 'row', gap: 10 },
  botonGrande: {
    flex: 1,
    minHeight: 84,
    borderRadius: 14,
    borderWidth: 2,
    backgroundColor: LIENZO,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  botonGrandeTxt: { color: '#f8fafc', fontSize: 13.5, fontWeight: '900' },

  filaFoto: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, minHeight: 64 },
  bloquePegado: { padding: 4, borderRadius: 30, borderWidth: 2, borderColor: C_ORO, backgroundColor: `${C_ORO}1f` },
  bloqueToque: { borderWidth: 3, borderColor: '#ffffff' },
  bloqueInterior: { flexDirection: 'row', gap: 4 },

  cuenta: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, alignItems: 'center', gap: 4 },
  cuentaSub: { color: colors.textSecondary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  cuentaTxt: { color: '#f8fafc', fontSize: 17, fontWeight: '900', textAlign: 'center' },

  cierreWrap: { width: '100%', gap: 10 },
  decision: { gap: 8, padding: 10, borderRadius: 14, backgroundColor: LIENZO },
  decisionTitulo: { color: '#f8fafc', fontSize: 15, fontWeight: '900', textAlign: 'center' },
  decisionFila: { flexDirection: 'row', gap: 8 },
  decisionCol: { flex: 1, gap: 3, padding: 8, borderRadius: 12, borderWidth: 1.5, alignItems: 'center' },
  decisionEtq: { fontSize: 12.5, fontWeight: '900', textAlign: 'center' },
  decisionTxt: { color: '#e2e8f0', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  decisionEj: { color: colors.textSecondary, fontSize: 11.5, fontWeight: '800', textAlign: 'center' },
  reglaFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reglaEtq: { minWidth: 62, paddingVertical: 4, paddingHorizontal: 6, borderRadius: 8, backgroundColor: `${C_VIOLET}22`, alignItems: 'center' },
  reglaEtqTxt: { color: C_VIOLET, fontSize: 12, fontWeight: '900' },
  reglaTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
});
