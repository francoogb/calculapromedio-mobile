import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { BotonMarca, Resultado, Segmentado, Tarjeta, type PropsEscenaPaso } from '@/components/actividad/ui-escena';
import { Colors } from '@/constants/theme';

/**
 * L33 · Estadística descriptiva con «las notas del curso»: media, mediana y moda.
 * Una pregunta por momento; la tarea va primero y el resumen al acertar.
 * - Intro: dos cursos con promedio 5 y notas muy distintas.
 * - Paso 1: media = emparejar barras (se pasa un punto de una nota a otra) → suma ÷ cantidad.
 * - Paso 2: mediana = tocar las notas de menor a mayor y tocar la del centro; con 6 notas, promedio de las dos centrales.
 * - Paso 3: moda = la nota que más se repite; un caso con dos modas.
 * - Paso 4: un sueldo extremo mueve la media y casi no la mediana.
 * - Paso 5: elegir media, mediana o moda según el enunciado.
 */

const colors = Colors.dark;
const C_VIOLET = '#a78bfa';
const C_ORO = '#fbbf24';
const C_AZUL = '#38bdf8';
const C_VERDE = '#4ade80';
const LIENZO = '#0B1020';
const RM = ReduceMotion.System;

// ─── Barras de notas (intro y paso 1) ────────────────────────────────────────────────────

const ALTO_BARRAS = 150;

function Barras({
  valores,
  nombres,
  max = 7,
  linea,
  seleccion,
  onTocar,
  color = C_AZUL,
}: {
  valores: number[];
  nombres: string[];
  max?: number;
  linea?: number;
  seleccion?: number | null;
  onTocar?: (i: number) => void;
  color?: string;
}) {
  return (
    <View style={styles.barrasCaja}>
      <View style={styles.barrasZona}>
        {linea !== undefined && (
          <Animated.View
            entering={FadeIn.duration(300).reduceMotion(RM)}
            style={[styles.lineaMedia, { bottom: (linea / max) * ALTO_BARRAS }]}
            pointerEvents="none">
            <Text style={styles.lineaTxt}>{linea}</Text>
          </Animated.View>
        )}
        {valores.map((v, i) => (
          <Pressable
            key={i}
            onPress={onTocar ? () => onTocar(i) : undefined}
            disabled={!onTocar}
            accessibilityRole={onTocar ? 'button' : 'image'}
            accessibilityLabel={`Nota de ${nombres[i]}: ${v}`}
            style={styles.barraCol}>
            <Text style={styles.barraValor}>{v}</Text>
            <View
              style={[
                styles.barra,
                { height: (v / max) * ALTO_BARRAS, backgroundColor: color },
                seleccion === i && styles.barraSel,
              ]}
            />
          </Pressable>
        ))}
      </View>
      <View style={styles.nombresFila}>
        {nombres.map((n) => (
          <Text key={n} style={styles.nombreTxt} numberOfLines={1}>
            {n}
          </Text>
        ))}
      </View>
    </View>
  );
}

// ─── Intro: mismo promedio, distinta historia ────────────────────────────────────────────

const NOMBRES = ['Ana', 'Benja', 'Caro', 'Diego', 'Ema'];
const CURSOS = [
  { nombre: '4.º A', notas: [4, 5, 5, 5, 6], lectura: 'Todas las notas están cerca de 5.' },
  { nombre: '4.º B', notas: [1, 6, 6, 6, 6], lectura: 'Cuatro tienen 6. Un solo 1 baja el promedio a 5.' },
];

export function EscenaNotasIntro({ onMeta }: { onMeta: () => void }) {
  const [prediccion, setPrediccion] = useState<number | null>(null);
  const [vista, setVista] = useState<number | null>(null);
  const [vistos, setVistos] = useState<number[]>([]);
  const ambos = vistos.length === 2;
  const curso = vista === null ? null : CURSOS[vista];

  const ver = (i: number) => {
    setVista(i);
    const nuevos = vistos.includes(i) ? vistos : [...vistos, i];
    setVistos(nuevos);
    if (nuevos.length === 2 && vistos.length < 2) onMeta();
  };

  return (
    <Tarjeta logrado={ambos}>
      <View style={styles.letrero}>
        <Text style={styles.letreroTxt}>
          Los dos cursos tienen promedio <Text style={{ color: C_ORO }}>5</Text>
        </Text>
      </View>

      {prediccion === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>¿Sus notas son parecidas?</Text>
          <Segmentado opciones={['Sí, el promedio es igual', 'No necesariamente']} elegida={null} onElegir={setPrediccion} color={C_VIOLET} vertical />
        </View>
      ) : (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.consigna}>Mira las notas de cada curso.</Text>
          <Segmentado opciones={CURSOS.map((c) => c.nombre)} elegida={vista} onElegir={ver} color={C_VIOLET} />
          {curso && (
            <Animated.View key={vista} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
              <Barras valores={curso.notas} nombres={NOMBRES} linea={5} />
              <Text style={styles.aviso}>{curso.lectura}</Text>
            </Animated.View>
          )}
          {ambos && (
            <Resultado
              texto={`${prediccion === 1 ? 'Acertaste.' : 'No siempre.'} Mismo promedio, distinta historia. Por eso hay tres medidas: la media (el promedio), la mediana (la del centro) y la moda (la que más se repite).`}
            />
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: la media es emparejar ───────────────────────────────────────────────────────

const INICIO_MEDIA = [3, 7, 4, 6, 5];

export function EscenaMediaEmparejar({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [valores, setValores] = useState<number[]>(acertado ? [5, 5, 5, 5, 5] : INICIO_MEDIA);
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [fase, setFase] = useState<'emparejar' | 'cuenta' | 'listo'>(acertado ? 'listo' : 'emparejar');

  const tocar = (i: number) => {
    if (seleccion === null) {
      if (valores[i] <= 1) return onError('Esa barra ya no tiene puntos para dar.');
      return setSeleccion(i);
    }
    if (seleccion === i) return setSeleccion(null);
    const nuevos = [...valores];
    nuevos[seleccion] -= 1;
    nuevos[i] += 1;
    setValores(nuevos);
    setSeleccion(null);
    if (nuevos.every((v) => v === nuevos[0])) setFase('cuenta');
  };

  const responder = (i: number) => {
    if (i === 0) return onError('Restar no reparte. Repartir 25 puntos entre 5 personas en partes iguales es dividir.');
    if (i === 2) return onError('Usaste solo la nota menor y la mayor. La media usa todas las notas.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <View style={styles.letrero}>
        <Text style={styles.letreroTxt}>Deja todas las notas iguales</Text>
      </View>
      <Barras
        valores={valores}
        nombres={NOMBRES}
        seleccion={seleccion}
        onTocar={fase === 'emparejar' ? tocar : undefined}
        linea={fase === 'emparejar' ? undefined : 5}
        color={fase === 'emparejar' ? C_AZUL : C_VERDE}
      />

      {fase === 'emparejar' && (
        <>
          <Text style={styles.consigna}>
            {seleccion === null
              ? 'Toca una barra alta para sacarle un punto.'
              : `Ahora toca una barra baja para darle el punto de ${NOMBRES[seleccion]}.`}
          </Text>
          <BotonMarca
            texto="Volver a empezar"
            icono="refresh"
            compacto
            onPress={() => {
              setValores(INICIO_MEDIA);
              setSeleccion(null);
            }}
          />
        </>
      )}

      {fase === 'cuenta' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Todas quedaron en 5: esa es la media. Las 5 notas suman 25.</Text>
          <Text style={styles.consigna}>¿Qué cuenta da 5 sin mover barras?</Text>
          <Segmentado opciones={['25 − 20', '25 ÷ 5', '(3 + 7) ÷ 2']} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
        </Animated.View>
      )}

      {fase === 'listo' && (
        <Resultado texto="Media = suma ÷ cantidad = (3 + 7 + 4 + 6 + 5) ÷ 5 = 25 ÷ 5 = 5. Es repartir el total en partes iguales." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: la mediana es la del centro ─────────────────────────────────────────────────

const NOTAS_MEDIANA = [6, 2, 5, 7, 3, 5, 4];
const PARES = [3, 4, 4, 6, 6, 7];

function Ficha({ v, estado, onPress, etiqueta }: { v: number; estado?: 'centro' | 'apagada' | 'ok'; onPress?: () => void; etiqueta?: string }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={etiqueta ?? `Nota ${v}`}
      style={({ pressed }) => [
        styles.ficha,
        estado === 'centro' && styles.fichaCentro,
        estado === 'ok' && styles.fichaOk,
        estado === 'apagada' && { opacity: 0.35 },
        { transform: [{ scale: pressed ? 0.92 : 1 }] },
      ]}>
      <Text style={[styles.fichaTxt, estado === 'centro' && { color: '#0f172a' }]}>{v}</Text>
    </Pressable>
  );
}

export function EscenaMediana({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  // Índices de NOTAS_MEDIANA ya ordenados
  const [ordenadas, setOrdenadas] = useState<number[]>(acertado ? [1, 4, 6, 2, 5, 0, 3] : []);
  const [fase, setFase] = useState<'ordenar' | 'centro' | 'par' | 'listo'>(acertado ? 'listo' : 'ordenar');
  const quedan = NOTAS_MEDIANA.map((_, i) => i).filter((i) => !ordenadas.includes(i));
  const ordenValores = ordenadas.map((i) => NOTAS_MEDIANA[i]);

  const tomar = (i: number) => {
    const menor = Math.min(...quedan.map((j) => NOTAS_MEDIANA[j]));
    if (NOTAS_MEDIANA[i] !== menor) return onError(`Todavía queda una nota menor que ${NOTAS_MEDIANA[i]}: el ${menor}.`);
    const nuevas = [...ordenadas, i];
    setOrdenadas(nuevas);
    if (nuevas.length === NOTAS_MEDIANA.length) setFase('centro');
  };

  const centro = (pos: number) => {
    const notas = (n: number) => `${n} ${n === 1 ? 'nota' : 'notas'}`;
    if (pos !== 3) return onError(`Esa deja ${notas(pos)} a la izquierda y ${notas(6 - pos)} a la derecha. La del centro deja 3 a cada lado.`);
    setFase('par');
  };

  const responderPar = (i: number) => {
    if (i === 0 || i === 2) return onError('Con 6 notas hay dos en el centro: el 4 y el 6. La mediana es el promedio de las dos.');
    if (i === 3) return onError('Sumaste 4 + 6, pero falta dividir por 2: la mediana es el promedio de las dos del centro.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      {fase === 'ordenar' && (
        <>
          <Text style={styles.pie}>Notas de 7 estudiantes</Text>
          <View style={styles.fichas}>
            {NOTAS_MEDIANA.map((v, i) =>
              ordenadas.includes(i) ? <View key={i} style={[styles.ficha, styles.fichaHueco]} /> : <Ficha key={i} v={v} onPress={() => tomar(i)} />,
            )}
          </View>
          <Text style={styles.consigna}>Toca las notas de menor a mayor.</Text>
        </>
      )}

      {fase !== 'par' && fase !== 'listo' && (
        <View style={styles.bloque}>
          <Text style={styles.pie}>Ordenadas</Text>
          <View style={[styles.fichas, styles.filaOrden]}>
            {ordenValores.map((v, pos) => (
              <Animated.View key={pos} entering={ZoomIn.duration(180).reduceMotion(RM)}>
                <Ficha v={v} etiqueta={`Posición ${pos + 1}: ${v}`} onPress={fase === 'centro' ? () => centro(pos) : undefined} />
              </Animated.View>
            ))}
          </View>
        </View>
      )}
      {fase === 'centro' && <Text style={styles.consigna}>Toca la nota del centro.</Text>}

      {(fase === 'par' || fase === 'listo') && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>7 notas ordenadas</Text>
          <View style={styles.fichas}>
            {ordenValores.map((v, pos) => (
              <Ficha key={pos} v={v} estado={pos === 3 ? 'centro' : 'apagada'} />
            ))}
          </View>
          <Text style={styles.aviso}>Mediana = 5: quedan 3 notas a cada lado.</Text>
          <Text style={styles.pie}>Ahora 6 notas, ya ordenadas</Text>
          <View style={styles.fichas}>
            {PARES.map((v, pos) => (
              <Ficha key={pos} v={v} estado={pos === 2 || pos === 3 ? 'centro' : 'apagada'} />
            ))}
          </View>
          {fase === 'par' ? (
            <>
              <Text style={styles.consigna}>Hay dos notas en el centro. ¿Cuál es la mediana?</Text>
              <Segmentado opciones={['4', '5', '6', '10']} elegida={null} onElegir={responderPar} color={C_VIOLET} />
            </>
          ) : (
            <Resultado texto="Mediana: primero se ordena. Con 7 notas es la del centro (5). Con 6 notas se promedian las dos del centro: (4 + 6) ÷ 2 = 5." />
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: la moda es la que más se repite ─────────────────────────────────────────────

const NOTAS_MODA = [5, 6, 4, 6, 7, 6, 5];
const TALLAS = [38, 40, 38, 41, 40, 39];

export function EscenaModa({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<'notas' | 'tallas' | 'listo'>(acertado ? 'listo' : 'notas');
  const veces = (lista: number[], v: number) => lista.filter((x) => x === v).length;

  const tocarNota = (v: number) => {
    if (v !== 6) return onError(`El ${v} aparece ${veces(NOTAS_MODA, v)} ${veces(NOTAS_MODA, v) === 1 ? 'vez' : 'veces'}. Hay una nota que aparece más.`);
    setFase('tallas');
  };

  const responder = (i: number) => {
    if (i === 0) return onError('38 aparece 2 veces, pero el 40 también. Cuando empatan, las dos son moda.');
    if (i === 2) return onError('Sí hay datos repetidos: 38 y 40 aparecen 2 veces cada uno.');
    if (i === 3) return onError('39 es lo que está al medio, no lo que más se repite.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.pie}>Notas de 7 estudiantes</Text>
      <View style={styles.fichas}>
        {NOTAS_MODA.map((v, i) => (
          <Ficha key={i} v={v} estado={fase !== 'notas' ? (v === 6 ? 'centro' : 'apagada') : undefined} onPress={fase === 'notas' ? () => tocarNota(v) : undefined} />
        ))}
      </View>
      {fase === 'notas' && <Text style={styles.consigna}>Toca la nota que más se repite.</Text>}

      {fase !== 'notas' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Moda = 6: aparece 3 veces.</Text>
          <Text style={styles.pie}>Tallas de zapatillas vendidas hoy</Text>
          <View style={styles.fichas}>
            {TALLAS.map((v, i) => (
              <Ficha key={i} v={v} estado={fase === 'listo' ? (v === 38 || v === 40 ? 'centro' : 'apagada') : undefined} />
            ))}
          </View>
          {fase === 'tallas' ? (
            <>
              <Text style={styles.consigna}>¿Cuál es la moda?</Text>
              <Segmentado opciones={['38', '38 y 40', 'No hay moda', '39']} elegida={null} onElegir={responder} color={C_VIOLET} vertical />
            </>
          ) : (
            <Resultado texto="Moda: el dato que más se repite. Puede haber una (6), dos (38 y 40) o ninguna, si todos aparecen la misma cantidad de veces." />
          )}
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: un dato extremo ─────────────────────────────────────────────────────────────

/** 3000 → «3.000». */
const miles = (v: number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const SUELDOS = [400, 500, 500, 600];
const GERENTE = 3000;

function Medida({ etq, valor, color }: { etq: string; valor: number; color: string }) {
  return (
    <View style={styles.medidaFila}>
      <Text style={styles.medidaEtq}>
        {etq}: <Text style={{ color }}>${miles(valor)} mil</Text>
      </Text>
      <View style={styles.medidaFondo}>
        <View style={[styles.medidaRelleno, { width: `${(valor / 1000) * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function EscenaDatoExtremo({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [fase, setFase] = useState<'predecir' | 'tipico' | 'listo'>(acertado ? 'listo' : 'predecir');
  const conGerente = fase !== 'predecir';
  const lista = conGerente ? [...SUELDOS, GERENTE] : SUELDOS;

  const predecir = (i: number) => {
    if (i === 1) return onError('Piensa en la del centro: con el gerente al final de la fila, el centro casi no se mueve.');
    if (i === 2) return onError('El total cambia mucho al sumar $3.000 mil. Algo tiene que cambiar.');
    setFase('tipico');
  };

  const tipico = (i: number) => {
    if (i === 0) return onError('Solo el gerente gana más de $600 mil. $1.000 mil no se parece a lo que gana casi nadie.');
    setFase('listo');
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === 'listo'}>
      <Text style={styles.pie}>Sueldos de un taller (en miles de pesos)</Text>
      <View style={styles.fichas}>
        {lista.map((v, i) => (
          <Animated.View key={i} entering={ZoomIn.duration(200).reduceMotion(RM)} style={[styles.sueldo, v === GERENTE && styles.sueldoExtremo]}>
            <Text style={[styles.sueldoTxt, v === GERENTE && { color: '#0f172a' }]}>{miles(v)}</Text>
          </Animated.View>
        ))}
      </View>
      <View style={styles.medidas}>
        <Medida etq="Media" valor={conGerente ? 1000 : 500} color={C_ORO} />
        <Medida etq="Mediana" valor={500} color={C_VIOLET} />
      </View>

      {fase === 'predecir' && (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>Llega el gerente, que gana $3.000 mil. ¿Qué medida va a cambiar más?</Text>
          <Segmentado opciones={['La media', 'La mediana', 'Ninguna']} elegida={null} onElegir={predecir} color={C_VIOLET} />
        </View>
      )}
      {fase === 'tipico' && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.aviso}>Media: 5.000 ÷ 5 = 1.000. Mediana: sigue siendo 500, la del centro.</Text>
          <Text style={styles.consigna}>¿Qué número representa mejor lo que gana un trabajador típico?</Text>
          <Segmentado opciones={['La media: $1.000 mil', 'La mediana: $500 mil']} elegida={null} onElegir={tipico} color={C_VIOLET} vertical />
        </Animated.View>
      )}
      {fase === 'listo' && (
        <Resultado texto="Un dato extremo arrastra la media (de 500 a 1.000), pero la mediana se queda en 500. Con datos muy disparejos, la mediana representa mejor." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 5: ¿media, mediana o moda? ─────────────────────────────────────────────────────

const MEDIDAS = ['Media', 'Mediana', 'Moda'];
const CASOS: { texto: string; correcta: number; pista: string }[] = [
  {
    texto: 'Una zapatería quiere saber qué talla pedir en mayor cantidad.',
    correcta: 2,
    pista: 'Busca la talla que más se vende. Un promedio como 38,6 no es una talla que exista.',
  },
  {
    texto: 'Los sueldos de una empresa donde el dueño gana 20 veces más que el resto.',
    correcta: 1,
    pista: 'Un sueldo gigante arrastra la media. La del centro casi no se mueve.',
  },
  {
    texto: 'La nota final de Matemática, donde cada prueba vale lo mismo.',
    correcta: 0,
    pista: 'El colegio suma todas las notas y divide por la cantidad: cada nota cuenta.',
  },
  {
    texto: 'El color de polera favorito del curso.',
    correcta: 2,
    pista: 'Con colores no se puede sumar ni ordenar: solo contar cuál se repite más.',
  },
];

export function EscenaCualMedida({ acertado, onError, onCompletado }: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? CASOS.length : 0);
  const caso = CASOS[indice];

  const responder = (i: number) => {
    if (!caso) return;
    if (i !== caso.correcta) return onError(caso.pista);
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= CASOS.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!caso}>
      {caso ? (
        <Animated.View key={indice} entering={FadeIn.duration(260).reduceMotion(RM)} style={styles.bloque}>
          <Text style={styles.pie}>
            Caso {indice + 1} de {CASOS.length}
          </Text>
          {indice > 0 && (
            <Text style={styles.aviso}>
              {MEDIDAS[CASOS[indice - 1]?.correcta ?? 0]}, bien.
            </Text>
          )}
          <View style={styles.enunciado}>
            <Text style={styles.enunciadoTxt}>{caso.texto}</Text>
          </View>
          <Text style={styles.consigna}>¿Qué medida conviene?</Text>
          <Segmentado opciones={MEDIDAS} elegida={null} onElegir={responder} color={C_VIOLET} />
        </Animated.View>
      ) : (
        <Resultado texto="Moda para lo que más se repite (tallas, colores). Mediana cuando hay datos extremos (sueldos). Media cuando todos los datos cuentan por igual (notas)." />
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre ───────────────────────────────────────────────────────────────────

const DATOS_CIERRE = [2, 4, 4, 5, 10];
const RESUMEN = [
  { etq: 'Media', valor: '5', regla: 'Suma ÷ cantidad: 25 ÷ 5. Se mueve con los extremos.', color: C_ORO },
  { etq: 'Mediana', valor: '4', regla: 'Ordena y toma el centro. Si son pares, promedia las dos del centro.', color: C_VIOLET },
  { etq: 'Moda', valor: '4', regla: 'La que más se repite. Puede haber una, varias o ninguna.', color: C_VERDE },
];

export function GraficoEstadisticaDescriptiva() {
  return (
    <View style={styles.cierreWrap}>
      <View style={styles.fichas}>
        {DATOS_CIERRE.map((v, i) => (
          <Ficha key={i} v={v} estado={i === 2 ? 'centro' : undefined} />
        ))}
      </View>
      {RESUMEN.map((r, i) => (
        <Animated.View key={r.etq} entering={FadeIn.delay(150 * i).duration(260).reduceMotion(RM)} style={[styles.resumenFila, { borderColor: `${r.color}66` }]}>
          <View style={styles.resumenIzq}>
            <Text style={[styles.resumenEtq, { color: r.color }]}>{r.etq}</Text>
            <Text style={styles.resumenValor}>{r.valor}</Text>
          </View>
          <Text style={styles.resumenTxt}>{r.regla}</Text>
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

  letrero: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: `${C_VIOLET}88`,
    backgroundColor: LIENZO,
  },
  letreroTxt: { color: '#f8fafc', fontSize: 17, fontWeight: '900', textAlign: 'center' },

  enunciado: { padding: 12, borderRadius: 14, backgroundColor: '#273449', borderWidth: 1.5, borderColor: '#64748b' },
  enunciadoTxt: { color: '#f8fafc', fontSize: 15, fontWeight: '900', textAlign: 'center', lineHeight: 21 },

  barrasCaja: { padding: 10, borderRadius: 14, backgroundColor: LIENZO, gap: 6 },
  barrasZona: { height: ALTO_BARRAS + 22, flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  barraCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 3 },
  barra: { width: '100%', borderTopLeftRadius: 8, borderTopRightRadius: 8, borderWidth: 2, borderColor: 'transparent' },
  barraSel: { borderColor: C_ORO, borderWidth: 3 },
  barraValor: { color: '#f8fafc', fontSize: 15, fontWeight: '900' },
  lineaMedia: { position: 'absolute', left: 0, right: 0, borderTopWidth: 2, borderStyle: 'dashed', borderColor: C_ORO, zIndex: 2 },
  lineaTxt: { position: 'absolute', right: 0, top: -18, color: C_ORO, fontSize: 12, fontWeight: '900' },
  nombresFila: { flexDirection: 'row', gap: 10 },
  nombreTxt: { flex: 1, color: colors.textSecondary, fontSize: 11.5, fontWeight: '800', textAlign: 'center' },

  fichas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7 },
  filaOrden: { minHeight: 46, padding: 6, borderRadius: 12, backgroundColor: LIENZO },
  ficha: {
    minWidth: 40,
    height: 44,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fichaHueco: { borderStyle: 'dashed', borderColor: '#334155', backgroundColor: 'transparent' },
  fichaCentro: { backgroundColor: C_ORO, borderColor: '#ffffff' },
  fichaOk: { borderColor: C_VERDE },
  fichaTxt: { color: '#f8fafc', fontSize: 18, fontWeight: '900' },

  sueldo: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1.5, borderColor: '#64748b', backgroundColor: '#1e293b' },
  sueldoExtremo: { backgroundColor: C_ORO, borderColor: '#ffffff' },
  sueldoTxt: { color: '#f8fafc', fontSize: 15, fontWeight: '900' },
  medidas: { gap: 8, padding: 10, borderRadius: 12, backgroundColor: LIENZO },
  medidaFila: { gap: 4 },
  medidaEtq: { color: '#e2e8f0', fontSize: 13, fontWeight: '800' },
  medidaFondo: { height: 14, borderRadius: 7, backgroundColor: '#1e293b', overflow: 'hidden' },
  medidaRelleno: { height: 14, borderRadius: 7 },

  cierreWrap: { width: '100%', gap: 10 },
  resumenFila: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, borderWidth: 1.5, backgroundColor: LIENZO },
  resumenIzq: { width: 70, alignItems: 'center' },
  resumenEtq: { fontSize: 13, fontWeight: '900' },
  resumenValor: { color: '#f8fafc', fontSize: 22, fontWeight: '900' },
  resumenTxt: { flex: 1, color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
});
