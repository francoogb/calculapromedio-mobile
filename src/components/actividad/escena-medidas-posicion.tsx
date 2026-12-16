import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import {
  BotonMarca,
  Resultado,
  Segmentado,
  Tarjeta,
  type PropsEscenaPaso,
} from "@/components/actividad/ui-escena";
import { Colors } from "@/constants/theme";

/**
 * L42 · Medidas de posición con «los minutos de viaje al colegio» (11 estudiantes).
 * Una pregunta por momento; la tarea va primero y el resumen al acertar.
 * - Intro: ¿22 min está en el 25% que más tarda? Se ordena la fila y se corta en 4.
 * - Paso 1: n impar: tocar Q2 y luego el centro de cada mitad.
 * - Paso 2: n par: Q2 = promedio de los dos centrales; Q1 y Q3 de cada mitad.
 * - Paso 3: armar el diagrama de cajón con las 5 etiquetas y calcular el RIC.
 * - Paso 4: leer el cajón (50% dentro, 25% sobre Q3) y comparar dos cursos.
 * - Paso 5: atípico con Q3 + 1,5·RIC.
 * Todos los cuartiles y límites son enteros (el teclado no tiene coma).
 */

const colors = Colors.dark;
const C_VIOLET = "#a78bfa";
const C_ORO = "#fbbf24";
const C_VERDE = "#4ade80";
const C_CELESTE = "#38bdf8";
const C_ROJO = "#f87171";
const LIENZO = "#0B1020";
const RM = ReduceMotion.System;

// ─── Los datos ───────────────────────────────────────────────────────────────────────────

/** Minutos de viaje del 4.º A, en el orden en que se anotaron. */
const LLEGADA = [18, 40, 8, 26, 12, 22, 5, 30, 15, 10, 20];
const ORDENADA = [5, 8, 10, 12, 15, 18, 20, 22, 26, 30, 40];
const TU = 22;
/** Índices (en ORDENADA) de Q1, Q2 y Q3. */
const I_Q1 = 2;
const I_Q2 = 5;
const I_Q3 = 8;
/** Mín, Q1, Q2, Q3, Máx. */
const CINCO_A: Cinco = [5, 10, 18, 26, 40];
/** 4.º B: misma mediana, cajón más angosto. */
const CINCO_B: Cinco = [8, 14, 18, 22, 34];

type Cinco = [number, number, number, number, number];

/** Grupo (0 a 3) de cada dato ordenado: bajo Q1, Q1–Q2, Q2–Q3, sobre Q3. Los cuartiles quedan en −1. */
function grupo(i: number) {
  if (i === I_Q1 || i === I_Q2 || i === I_Q3) return -1;
  if (i < I_Q1) return 0;
  if (i < I_Q2) return 1;
  if (i < I_Q3) return 2;
  return 3;
}
const COLOR_GRUPO = ["#94a3b8", C_CELESTE, C_VIOLET, C_VERDE];

// ─── Fila de fichas ──────────────────────────────────────────────────────────────────────

function Fila({
  valores,
  marcas = {},
  apagadas = [],
  colorDe,
  tu,
  cortes = [],
  onTocar,
}: {
  valores: number[];
  marcas?: Record<number, string>;
  apagadas?: number[];
  colorDe?: (i: number) => string | undefined;
  tu?: number;
  /** Índices después de los que se abre un espacio. */
  cortes?: number[];
  onTocar?: (i: number) => void;
}) {
  return (
    <View style={styles.fila}>
      {valores.map((v, i) => {
        const marca = marcas[i];
        const color = colorDe?.(i);
        return (
          <View
            key={i}
            style={[styles.fichaCol, cortes.includes(i) && styles.fichaCorte]}
          >
            <Pressable
              onPress={onTocar ? () => onTocar(i) : undefined}
              disabled={!onTocar}
              accessibilityRole={onTocar ? "button" : "text"}
              accessibilityLabel={`Dato ${v} minutos`}
              style={({ pressed }) => [
                styles.ficha,
                color && { borderColor: color, backgroundColor: `${color}22` },
                marca && styles.fichaMarcada,
                apagadas.includes(i) && { opacity: 0.25 },
                { transform: [{ scale: pressed ? 0.9 : 1 }] },
              ]}
            >
              <Text style={[styles.fichaTxt, marca && { color: C_ORO }]}>
                {v}
              </Text>
            </Pressable>
            <Text
              style={[
                styles.fichaMarca,
                !marca && v === tu && { color: C_CELESTE },
              ]}
            >
              {marca ?? (v === tu ? "Tú" : " ")}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Diagrama de cajón ───────────────────────────────────────────────────────────────────

const pct = (v: number, max: number) => `${(v / max) * 100}%` as const;

/** Bigotes, cajón y mediana en una zona de `alto + 8` px. Las posiciones son % del ancho. */
function FigurasCajon({
  cinco,
  max,
  color = C_VIOLET,
  alto = 32,
  atipico,
  limite,
}: {
  cinco: Cinco;
  max: number;
  color?: string;
  alto?: number;
  atipico?: number;
  limite?: number;
}) {
  const [mn, q1, q2, q3, mx] = cinco;
  const centro = 4 + alto / 2;
  return (
    <View style={{ height: alto + 8 }}>
      <View
        style={[
          styles.bigote,
          {
            top: centro - 1,
            left: pct(mn, max),
            width: pct(q1 - mn, max),
            backgroundColor: color,
          },
        ]}
      />
      <View
        style={[
          styles.bigote,
          {
            top: centro - 1,
            left: pct(q3, max),
            width: pct(mx - q3, max),
            backgroundColor: color,
          },
        ]}
      />
      <View
        style={[
          styles.tope,
          {
            top: centro - alto / 3,
            height: (alto * 2) / 3,
            left: pct(mn, max),
            backgroundColor: color,
          },
        ]}
      />
      <View
        style={[
          styles.tope,
          {
            top: centro - alto / 3,
            height: (alto * 2) / 3,
            left: pct(mx, max),
            backgroundColor: color,
          },
        ]}
      />
      <View
        style={[
          styles.caja,
          {
            height: alto,
            left: pct(q1, max),
            width: pct(q3 - q1, max),
            borderColor: color,
            backgroundColor: `${color}2e`,
          },
        ]}
      />
      <View style={[styles.mediana, { height: alto, left: pct(q2, max) }]} />
      {atipico !== undefined && (
        <View
          style={[
            styles.puntoAtipico,
            { top: centro - 7, left: pct(atipico, max) },
          ]}
        />
      )}
      {limite !== undefined && (
        <View
          style={[styles.limite, { height: alto + 8, left: pct(limite, max) }]}
        />
      )}
    </View>
  );
}

function Cajon({
  cinco,
  max,
  color = C_VIOLET,
  titulo,
  atipico,
  limite,
  sinValor = [],
}: {
  cinco: Cinco;
  max: number;
  color?: string;
  titulo?: string;
  atipico?: number;
  limite?: number;
  /** Índices de los cinco números cuyo valor no se escribe (para que no se encimen). */
  sinValor?: number[];
}) {
  const valores = [...cinco, ...(atipico !== undefined ? [atipico] : [])];
  return (
    <View style={styles.cajonWrap}>
      {titulo && <Text style={styles.cajonTitulo}>{titulo}</Text>}
      <View style={styles.cajonZona}>
        <FigurasCajon
          cinco={cinco}
          max={max}
          color={color}
          atipico={atipico}
          limite={limite}
        />
      </View>
      <View style={styles.cajonValores}>
        {valores.map((v, i) =>
          sinValor.includes(i) ? null : (
            <Text
              key={i}
              style={[
                styles.cajonValor,
                { left: pct(v, max) },
                i === 5 && { color: C_ROJO },
              ]}
            >
              {v}
            </Text>
          ),
        )}
      </View>
    </View>
  );
}

// ─── Intro: ¿estás en el 25% que más tarda? ──────────────────────────────────────────────

export function EscenaViajeIntro({ onMeta }: { onMeta: () => void }) {
  const [prediccion, setPrediccion] = useState<number | null>(null);
  const [ordenada, setOrdenada] = useState(false);

  const ordenar = () => {
    setOrdenada(true);
    onMeta();
  };

  return (
    <Tarjeta logrado={ordenada}>
      <Text style={styles.pie}>
        Minutos de viaje al colegio de 11 estudiantes:
      </Text>
      {!ordenada ? (
        <Fila valores={LLEGADA} tu={TU} />
      ) : (
        <Animated.View
          entering={FadeIn.duration(300).reduceMotion(RM)}
          style={styles.bloque}
        >
          <Fila
            valores={ORDENADA}
            tu={TU}
            marcas={{ [I_Q1]: "Q1", [I_Q2]: "Q2", [I_Q3]: "Q3" }}
            colorDe={(i) => COLOR_GRUPO[grupo(i)]}
          />
          <View style={styles.cuartos}>
            {["25%", "25%", "25%", "25%"].map((t, i) => (
              <View
                key={i}
                style={[styles.cuarto, { borderColor: COLOR_GRUPO[i] }]}
              >
                <Text style={[styles.cuartoTxt, { color: COLOR_GRUPO[i] }]}>
                  {t}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>
      )}
      {prediccion === null ? (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>
            Tú tardas 22 minutos. ¿Estás en el 25% del curso que más tarda?
          </Text>
          <Segmentado
            opciones={["Sí", "No"]}
            elegida={null}
            onElegir={setPrediccion}
            color={C_VIOLET}
          />
        </View>
      ) : !ordenada ? (
        <Animated.View
          entering={FadeIn.duration(260).reduceMotion(RM)}
          style={styles.bloque}
        >
          <Text style={styles.aviso}>
            Para saberlo hay que ordenar la fila y cortarla en 4 partes iguales.
          </Text>
          <BotonMarca
            texto="Ordenar la fila"
            icono="swap-vertical"
            onPress={ordenar}
          />
        </Animated.View>
      ) : (
        <Resultado
          texto={`${prediccion === 1 ? "Acertaste: no." : "No."} Tres cortes (Q1, Q2 y Q3) dividen la fila en 4 partes. El 25% que más tarda está sobre Q3 = 26: los de 30 y 40 min. Tus 22 min quedan entre Q2 y Q3.`}
        />
      )}
    </Tarjeta>
  );
}

// ─── Paso 1: cortar la fila con n impar ──────────────────────────────────────────────────

export function EscenaCortarImpar({
  acertado,
  onError,
  onCompletado,
}: PropsEscenaPaso) {
  const [fase, setFase] = useState<"q2" | "q1" | "q3" | "listo">(
    acertado ? "listo" : "q2",
  );

  const marcas: Record<number, string> = {};
  if (fase !== "q2") marcas[I_Q2] = "Q2";
  if (fase === "q3" || fase === "listo") marcas[I_Q1] = "Q1";
  if (fase === "listo") marcas[I_Q3] = "Q3";

  const tocar = (i: number) => {
    if (fase === "q2") {
      if (i !== I_Q2)
        return onError(
          `Hay 11 datos. El del centro deja la misma cantidad a cada lado: 5 y 5. Con ${ORDENADA[i]} quedan ${i} a la izquierda.`,
        );
      return setFase("q1");
    }
    if (fase === "q1") {
      if (i > I_Q2)
        return onError(
          "Ese está en la mitad de arriba. Q1 es el centro de la mitad de abajo.",
        );
      if (i === I_Q2)
        return onError(
          "Q2 ya está marcado y no entra en ninguna mitad. Busca el centro de los 5 de abajo.",
        );
      if (i === 0)
        return onError(
          "5 es el mínimo, no Q1. Q1 es el centro de la mitad de abajo: 5, 8, 10, 12, 15.",
        );
      if (i !== I_Q1)
        return onError(
          "La mitad de abajo tiene 5 datos. Su centro deja 2 a cada lado.",
        );
      return setFase("q3");
    }
    if (fase === "q3") {
      if (i < I_Q2)
        return onError(
          "Ese está en la mitad de abajo. Q3 es el centro de la mitad de arriba.",
        );
      if (i === I_Q2)
        return onError(
          "Q2 no entra en ninguna mitad. Busca el centro de los 5 de arriba.",
        );
      if (i === ORDENADA.length - 1)
        return onError(
          "40 es el máximo, no Q3. Q3 es el centro de 20, 22, 26, 30, 40.",
        );
      if (i !== I_Q3)
        return onError(
          "La mitad de arriba tiene 5 datos. Su centro deja 2 a cada lado.",
        );
      setFase("listo");
      onCompletado();
    }
  };

  const apagadas =
    fase === "q1" ? [6, 7, 8, 9, 10] : fase === "q3" ? [0, 1, 3, 4] : [];
  const consigna =
    fase === "q2"
      ? "La fila ya está ordenada. Toca el dato del centro: es Q2, la mediana."
      : fase === "q1"
        ? "Q2 queda fuera. Toca el centro de la mitad de abajo: es Q1."
        : "Ahora toca el centro de la mitad de arriba: es Q3.";

  return (
    <Tarjeta logrado={fase === "listo"}>
      <Text style={styles.pie}>
        Minutos de viaje, de menor a mayor (n = 11)
      </Text>
      <Fila
        valores={ORDENADA}
        marcas={marcas}
        apagadas={apagadas}
        cortes={fase === "q2" ? [] : [I_Q2 - 1, I_Q2]}
        onTocar={fase === "listo" ? undefined : tocar}
      />
      {fase !== "listo" ? (
        <Animated.View
          key={fase}
          entering={FadeIn.duration(260).reduceMotion(RM)}
          style={styles.bloque}
        >
          {fase === "q1" && (
            <Text style={styles.aviso}>
              Q2 = 18: quedan 5 datos a cada lado.
            </Text>
          )}
          {fase === "q3" && <Text style={styles.aviso}>Q1 = 10.</Text>}
          <Text style={styles.consigna}>{consigna}</Text>
        </Animated.View>
      ) : (
        <Resultado texto="Q1 = 10, Q2 = 18 y Q3 = 26. Con n impar, el dato central es Q2 y no entra en ninguna mitad; Q1 y Q3 son las medianas de cada mitad." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 2: n par ───────────────────────────────────────────────────────────────────────

const PAR = [4, 6, 10, 12, 14, 16, 20, 24];

const PREGUNTAS_PAR: {
  texto: string;
  opciones: string[];
  correcta: number;
  pistas: Record<number, string>;
  ok: string;
}[] = [
  {
    texto: "Con 8 datos no hay uno solo en el centro. ¿Cuánto vale Q2?",
    opciones: ["12", "26", "13"],
    correcta: 2,
    pistas: {
      0: "12 es solo uno de los dos datos del centro. Q2 es el promedio de 12 y 14.",
      1: "26 es la suma de los dos centrales. Falta dividir por 2.",
    },
    ok: "Q2 = (12 + 14) ÷ 2 = 13. La fila se parte en dos mitades de 4.",
  },
  {
    texto: "¿Cuánto vale Q1, la mediana de la mitad de abajo?",
    opciones: ["4", "8", "6", "13"],
    correcta: 1,
    pistas: {
      0: "4 es el mínimo. Q1 es el centro de 4, 6, 10, 12.",
      2: "6 es uno de los dos del centro de la mitad de abajo. Promedia 6 y 10.",
      3: "Esa es Q2. Q1 sale solo de la mitad de abajo: 4, 6, 10, 12.",
    },
    ok: "Q1 = (6 + 10) ÷ 2 = 8.",
  },
  {
    texto: "¿Y Q3, la mediana de la mitad de arriba?",
    opciones: ["18", "20", "24", "16"],
    correcta: 0,
    pistas: {
      1: "20 es uno de los dos del centro de la mitad de arriba. Promedia 16 y 20.",
      2: "24 es el máximo. Q3 es el centro de 14, 16, 20, 24.",
      3: "16 es uno de los dos del centro de la mitad de arriba. Promedia 16 y 20.",
    },
    ok: "Q3 = (16 + 20) ÷ 2 = 18.",
  },
];

export function EscenaCuartilesPar({
  acertado,
  onError,
  onCompletado,
}: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? PREGUNTAS_PAR.length : 0);
  const actual = PREGUNTAS_PAR[indice];

  const responder = (i: number) => {
    if (!actual) return;
    if (i !== actual.correcta)
      return onError(actual.pistas[i] ?? "Mira la fila.");
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= PREGUNTAS_PAR.length) onCompletado();
  };

  const marcas: Record<number, string> = {};
  if (indice === 0) {
    marcas[3] = "?";
    marcas[4] = "?";
  }
  const colorDe = (i: number) => {
    if (indice === 0) return undefined;
    if (indice === 1) return i === 1 || i === 2 ? C_ORO : undefined;
    if (indice === 2) return i === 5 || i === 6 ? C_ORO : undefined;
    return i < 4 ? C_CELESTE : C_VERDE;
  };
  const apagadas =
    indice === 1 ? [4, 5, 6, 7] : indice === 2 ? [0, 1, 2, 3] : [];

  return (
    <Tarjeta logrado={!actual}>
      <Text style={styles.pie}>
        4.º B · minutos de viaje, de menor a mayor (n = 8)
      </Text>
      <Fila
        valores={PAR}
        marcas={marcas}
        apagadas={apagadas}
        colorDe={colorDe}
        cortes={indice === 0 ? [] : [3]}
      />
      {actual ? (
        <Animated.View
          key={indice}
          entering={FadeIn.duration(260).reduceMotion(RM)}
          style={styles.bloque}
        >
          {indice > 0 && (
            <Text style={styles.aviso}>{PREGUNTAS_PAR[indice - 1]?.ok}</Text>
          )}
          <Text style={styles.consigna}>{actual.texto}</Text>
          <Segmentado
            opciones={actual.opciones}
            elegida={null}
            onElegir={responder}
            color={C_VIOLET}
          />
        </Animated.View>
      ) : (
        <Resultado texto="Q1 = 8, Q2 = 13 y Q3 = 18. Con n par, Q2 es el promedio de los dos centrales y cada mitad se lleva 4 datos. Q1 no es el primer dato: es el centro de la mitad de abajo." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 3: armar el cajón ──────────────────────────────────────────────────────────────

const ETIQUETAS = ["Mín", "Q1", "Q2", "Q3", "Máx"];
const PISTA_ETIQUETA = [
  "El mínimo es el dato más pequeño de la fila.",
  "Q1 es el centro de la mitad de abajo.",
  "Q2 es el dato del centro de toda la fila.",
  "Q3 es el centro de la mitad de arriba.",
  "El máximo es el dato más grande de la fila.",
];
const MAX_A = 45;

export function EscenaArmarCajon({
  acertado,
  onError,
  onCompletado,
}: PropsEscenaPaso) {
  const [puestas, setPuestas] = useState<number[]>(
    acertado ? [0, 1, 2, 3, 4] : [],
  );
  const [elegida, setElegida] = useState<number | null>(null);
  const [fase, setFase] = useState<"armar" | "ric" | "listo">(
    acertado ? "listo" : "armar",
  );

  const tocarPunto = (p: number) => {
    if (elegida === null)
      return onError(
        "Primero toca una etiqueta de abajo y después su punto en la recta.",
      );
    if (puestas.includes(p)) return;
    if (p !== elegida)
      return onError(`${PISTA_ETIQUETA[elegida]} ¿Está en ${CINCO_A[p]}?`);
    const nuevas = [...puestas, p];
    setPuestas(nuevas);
    setElegida(null);
    if (nuevas.length === 5) setFase("ric");
  };

  const ric = (i: number) => {
    if (i === 0)
      return onError(
        "40 − 5 = 35 es el rango (máximo − mínimo). El RIC es el ancho del cajón: Q3 − Q1.",
      );
    if (i === 2)
      return onError(
        "8 es Q2 − Q1, solo la mitad del cajón. El RIC va de Q1 a Q3.",
      );
    setFase("listo");
    onCompletado();
  };

  const completo = puestas.length === 5;

  return (
    <Tarjeta logrado={fase === "listo"}>
      <Text style={styles.pie}>4.º A · {ORDENADA.join(", ")}</Text>
      <View style={styles.recta}>
        {completo && (
          <Animated.View
            entering={FadeIn.duration(300).reduceMotion(RM)}
            style={styles.rectaCajon}
          >
            <FigurasCajon cinco={CINCO_A} max={MAX_A} alto={20} />
          </Animated.View>
        )}
        <View style={styles.rectaLinea} />
        {CINCO_A.map((v, p) => {
          const puesta = puestas.includes(p);
          return (
            <Pressable
              key={v}
              onPress={fase === "armar" ? () => tocarPunto(p) : undefined}
              disabled={fase !== "armar"}
              accessibilityRole="button"
              accessibilityLabel={`Punto ${v}`}
              style={[styles.punto, { left: pct(v, MAX_A) }]}
            >
              <Text style={[styles.puntoEtq, puesta && { color: C_ORO }]}>
                {puesta ? ETIQUETAS[p] : "?"}
              </Text>
              <View style={styles.puntoHueco}>
                <View
                  style={[
                    styles.puntoCirculo,
                    puesta && { backgroundColor: C_ORO, borderColor: C_ORO },
                    completo && styles.puntoChico,
                  ]}
                />
              </View>
              <Text style={styles.puntoValor}>{v}</Text>
            </Pressable>
          );
        })}
      </View>

      {fase === "armar" && (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>
            Toca una etiqueta y después su punto en la recta.
          </Text>
          <View style={styles.etiquetas}>
            {ETIQUETAS.map((e, i) =>
              puestas.includes(i) ? null : (
                <Pressable
                  key={e}
                  onPress={() => setElegida(i)}
                  accessibilityRole="button"
                  accessibilityLabel={`Etiqueta ${e}`}
                  accessibilityState={{ selected: elegida === i }}
                  style={[styles.etiqueta, elegida === i && styles.etiquetaSel]}
                >
                  <Text
                    style={[
                      styles.etiquetaTxt,
                      elegida === i && { color: "#0f172a" },
                    ]}
                  >
                    {e}
                  </Text>
                </Pressable>
              ),
            )}
          </View>
        </View>
      )}
      {fase === "ric" && (
        <Animated.View
          entering={FadeIn.duration(260).reduceMotion(RM)}
          style={styles.bloque}
        >
          <Text style={styles.aviso}>
            El cajón va de Q1 a Q3 y la raya interior es Q2. Los bigotes llegan
            al mínimo y al máximo.
          </Text>
          <Text style={styles.consigna}>
            El rango intercuartílico es RIC = Q3 − Q1. ¿Cuánto vale?
          </Text>
          <Segmentado
            opciones={["35", "16", "8"]}
            elegida={null}
            onElegir={ric}
            color={C_VIOLET}
          />
        </Animated.View>
      )}
      {fase === "listo" && (
        <Resultado texto="RIC = 26 − 10 = 16: es el ancho del cajón, donde está el 50% central de los datos. El diagrama de cajón resume 5 números: mínimo, Q1, Q2, Q3 y máximo." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 4: leer el cajón ───────────────────────────────────────────────────────────────

const PREGUNTAS_LEER: {
  texto: string;
  opciones: string[];
  correcta: number;
  pistas: Record<number, string>;
  ok: string;
}[] = [
  {
    texto:
      "¿Qué porcentaje del curso tarda entre 10 y 26 minutos (dentro del cajón)?",
    opciones: ["25%", "75%", "50%"],
    correcta: 2,
    pistas: {
      0: "Entre Q1 y Q3 hay dos cuartos, no uno: de Q1 a Q2 y de Q2 a Q3.",
      1: "75% es lo que queda bajo Q3, desde el mínimo. El cajón empieza en Q1.",
    },
    ok: "Dentro del cajón está el 50% central.",
  },
  {
    texto: "¿Qué porcentaje del curso tarda más de 26 minutos?",
    opciones: ["75%", "25%", "26%"],
    correcta: 1,
    pistas: {
      0: "75% es el que tarda menos que Q3. Sobre Q3 queda el resto.",
      2: "26 son minutos, no porcentaje. Q3 deja el 75% abajo: ¿cuánto queda arriba?",
    },
    ok: "Sobre Q3 queda el 25%. Por eso Q3 = P75: el 75% está debajo.",
  },
  {
    texto:
      "Los dos cursos tienen mediana 18. ¿En cuál el 50% central de los tiempos está más disperso?",
    opciones: ["4.º B", "Son iguales: misma mediana", "4.º A"],
    correcta: 2,
    pistas: {
      0: "Mira el ancho del cajón: el del 4.º B va de 14 a 22.",
      1: "La mediana es el centro, no la dispersión. Compara el ancho de los cajones.",
    },
    ok: "",
  },
];

export function EscenaLeerCajon({
  acertado,
  onError,
  onCompletado,
}: PropsEscenaPaso) {
  const [indice, setIndice] = useState(acertado ? PREGUNTAS_LEER.length : 0);
  const actual = PREGUNTAS_LEER[indice];

  const responder = (i: number) => {
    if (!actual) return;
    if (i !== actual.correcta)
      return onError(actual.pistas[i] ?? "Mira el cajón.");
    const sig = indice + 1;
    setIndice(sig);
    if (sig >= PREGUNTAS_LEER.length) onCompletado();
  };

  return (
    <Tarjeta logrado={!actual}>
      <Cajon cinco={CINCO_A} max={MAX_A} titulo="4.º A · minutos de viaje" />
      {indice >= 2 && (
        <Animated.View entering={FadeIn.duration(260).reduceMotion(RM)}>
          <Cajon
            cinco={CINCO_B}
            max={MAX_A}
            color={C_CELESTE}
            titulo="4.º B · minutos de viaje"
          />
        </Animated.View>
      )}
      {actual ? (
        <Animated.View
          key={indice}
          entering={FadeIn.duration(260).reduceMotion(RM)}
          style={styles.bloque}
        >
          {indice > 0 && (
            <Text style={styles.aviso}>{PREGUNTAS_LEER[indice - 1]?.ok}</Text>
          )}
          <Text style={styles.consigna}>{actual.texto}</Text>
          <Segmentado
            opciones={actual.opciones}
            elegida={null}
            onElegir={responder}
            color={C_VIOLET}
            vertical={indice === 2}
          />
        </Animated.View>
      ) : (
        <Resultado texto="Cada tramo del cajón guarda el 25% de los datos. Con la misma mediana, el 4.º A (RIC 16) está más disperso que el 4.º B (RIC 8): se compara el ancho del cajón." />
      )}
    </Tarjeta>
  );
}

// ─── Paso 5: ¿hay un atípico? ────────────────────────────────────────────────────────────

const CON_ATIPICO = [5, 8, 10, 12, 15, 18, 20, 22, 26, 30, 60];
const MAX_C = 65;

export function EscenaAtipico({
  acertado,
  onError,
  onCompletado,
}: PropsEscenaPaso) {
  const [fase, setFase] = useState<"mult" | "limite" | "tocar" | "listo">(
    acertado ? "listo" : "mult",
  );

  const mult = (i: number) => {
    if (i === 1)
      return onError(
        "16 es el RIC. Falta multiplicar por 1,5: 16 + la mitad de 16.",
      );
    if (i === 2) return onError("32 es 2 · RIC. Es 1,5 veces: 16 + 8.");
    setFase("limite");
  };

  const limite = (i: number) => {
    if (i === 0)
      return onError(
        "34 = 10 + 24: usaste Q1. El límite superior parte desde Q3.",
      );
    if (i === 2)
      return onError(
        "42 = 26 + 16: sumaste solo el RIC. Hay que sumar 1,5 · RIC = 24.",
      );
    setFase("tocar");
  };

  const tocar = (i: number) => {
    if (CON_ATIPICO[i] !== 60)
      return onError(
        `${CON_ATIPICO[i]} está bajo el límite 50: no es atípico.`,
      );
    setFase("listo");
    onCompletado();
  };

  return (
    <Tarjeta logrado={fase === "listo"}>
      <Text style={styles.pie}>4.º C · Q1 = 10, Q3 = 26, RIC = 16</Text>
      <Fila
        valores={CON_ATIPICO}
        marcas={fase === "listo" ? { 10: "!" } : {}}
        colorDe={(i) => (fase === "listo" && i === 10 ? C_ROJO : undefined)}
        onTocar={fase === "tocar" ? tocar : undefined}
      />
      {fase === "mult" && (
        <View style={styles.bloque}>
          <Text style={styles.consigna}>
            Un dato es atípico si pasa Q3 + 1,5 · RIC. Primero: ¿cuánto es 1,5 ·
            16?
          </Text>
          <Segmentado
            opciones={["24", "16", "32"]}
            elegida={null}
            onElegir={mult}
            color={C_VIOLET}
          />
        </View>
      )}
      {fase === "limite" && (
        <Animated.View
          entering={FadeIn.duration(260).reduceMotion(RM)}
          style={styles.bloque}
        >
          <Text style={styles.aviso}>1,5 · 16 = 24.</Text>
          <Text style={styles.consigna}>
            ¿Cuánto es el límite superior, Q3 + 24?
          </Text>
          <Segmentado
            opciones={["34", "50", "42"]}
            elegida={null}
            onElegir={limite}
            color={C_VIOLET}
          />
        </Animated.View>
      )}
      {fase === "tocar" && (
        <Animated.View
          entering={FadeIn.duration(260).reduceMotion(RM)}
          style={styles.bloque}
        >
          <Text style={styles.aviso}>Límite superior = 26 + 24 = 50.</Text>
          <Text style={styles.consigna}>Toca el dato atípico.</Text>
        </Animated.View>
      )}
      {fase === "listo" && (
        <Animated.View
          entering={FadeIn.duration(260).reduceMotion(RM)}
          style={styles.bloque}
        >
          <Cajon
            cinco={[5, 10, 18, 26, 30]}
            max={MAX_C}
            atipico={60}
            limite={50}
            sinValor={[4]}
            titulo="El bigote llega a 30; el 60 va como punto aparte"
          />
          <Resultado texto="60 > 50: es atípico. Por abajo, 10 − 24 = −14 y ningún dato queda debajo. Atípico: menor que Q1 − 1,5·RIC o mayor que Q3 + 1,5·RIC." />
        </Animated.View>
      )}
    </Tarjeta>
  );
}

// ─── Gráfico de cierre ───────────────────────────────────────────────────────────────────

const REGLAS = [
  { etq: "Q2", texto: "Ordena: el centro de todos los datos (la mediana)." },
  {
    etq: "Q1 Q3",
    texto: "El centro de la mitad de abajo y el de la de arriba.",
  },
  { etq: "RIC", texto: "Q3 − Q1: el ancho del cajón (50% central)." },
  { etq: "P75", texto: "P25 = Q1 · P50 = Q2 · P75 = Q3." },
  { etq: "1,5", texto: "Atípico: fuera de Q1 − 1,5·RIC o Q3 + 1,5·RIC." },
];

export function GraficoMedidasPosicion() {
  return (
    <View style={styles.cierreWrap}>
      <View style={styles.cierreEtqs}>
        {["Mín", "Q1", "Q2", "Q3", "Máx"].map((e, i) => (
          <Text
            key={e}
            style={[styles.cierreEtq, { left: pct(CINCO_A[i], MAX_A) }]}
          >
            {e}
          </Text>
        ))}
      </View>
      <Cajon cinco={CINCO_A} max={MAX_A} />
      {REGLAS.map((r, i) => (
        <Animated.View
          key={r.etq}
          entering={FadeIn.delay(150 * i)
            .duration(260)
            .reduceMotion(RM)}
          style={styles.reglaFila}
        >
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
  consigna: {
    color: "#e2e8f0",
    fontSize: 14.5,
    fontWeight: "800",
    textAlign: "center",
  },
  pie: {
    color: colors.textSecondary,
    fontSize: 12.5,
    fontWeight: "700",
    textAlign: "center",
  },
  aviso: {
    color: "#fde68a",
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },

  fila: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 3,
    padding: 6,
    borderRadius: 12,
    backgroundColor: LIENZO,
  },
  fichaCol: {
    flex: 1,
    minWidth: 0,
    maxWidth: 38,
    alignItems: "center",
    gap: 2,
  },
  fichaCorte: { marginRight: 6 },
  ficha: {
    width: "100%",
    height: 36,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#475569",
    backgroundColor: "#1e293b",
    alignItems: "center",
    justifyContent: "center",
  },
  fichaMarcada: { borderColor: C_ORO, borderWidth: 2.5 },
  fichaTxt: { color: "#f8fafc", fontSize: 14, fontWeight: "900" },
  fichaMarca: { color: C_ORO, fontSize: 11, fontWeight: "900" },

  cuartos: { flexDirection: "row", gap: 4 },
  cuarto: { flex: 1, borderTopWidth: 3, paddingTop: 3, alignItems: "center" },
  cuartoTxt: { fontSize: 12, fontWeight: "900" },

  cajonWrap: { padding: 10, borderRadius: 12, backgroundColor: LIENZO, gap: 4 },
  cajonTitulo: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center",
  },
  cajonZona: { marginHorizontal: 10 },
  bigote: { position: "absolute", height: 2 },
  tope: { position: "absolute", width: 2, marginLeft: -1 },
  caja: { position: "absolute", top: 4, borderWidth: 2, borderRadius: 4 },
  mediana: {
    position: "absolute",
    top: 4,
    width: 3,
    marginLeft: -1.5,
    backgroundColor: C_ORO,
  },
  puntoAtipico: {
    position: "absolute",
    width: 14,
    height: 14,
    marginLeft: -7,
    borderRadius: 7,
    backgroundColor: C_ROJO,
  },
  limite: {
    position: "absolute",
    top: 0,
    width: 0,
    borderLeftWidth: 2,
    borderStyle: "dashed",
    borderColor: "#fde68a",
  },
  cajonValores: { height: 16, marginHorizontal: 10 },
  cajonValor: {
    position: "absolute",
    width: 30,
    marginLeft: -15,
    color: "#e2e8f0",
    fontSize: 12,
    fontWeight: "900",
    textAlign: "center",
  },

  recta: { height: 70, marginHorizontal: 16 },
  rectaCajon: { position: "absolute", left: 0, right: 0, top: 19 },
  rectaLinea: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 32,
    height: 2,
    backgroundColor: "#475569",
  },
  punto: {
    position: "absolute",
    top: 4,
    width: 40,
    marginLeft: -20,
    alignItems: "center",
    gap: 4,
  },
  puntoEtq: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "900",
    lineHeight: 16,
  },
  puntoCirculo: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#94a3b8",
    backgroundColor: "#1e293b",
  },
  puntoHueco: {
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  puntoChico: { width: 8, height: 8, borderRadius: 4, borderWidth: 0 },
  puntoValor: {
    color: "#e2e8f0",
    fontSize: 12.5,
    fontWeight: "900",
    lineHeight: 16,
  },

  etiquetas: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  etiqueta: {
    minWidth: 54,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C_VIOLET,
    backgroundColor: `${C_VIOLET}1f`,
    alignItems: "center",
  },
  etiquetaSel: { backgroundColor: C_ORO, borderColor: C_ORO },
  etiquetaTxt: { color: "#f8fafc", fontSize: 14, fontWeight: "900" },

  cierreWrap: { width: "100%", gap: 10 },
  cierreEtqs: { height: 16, marginHorizontal: 20 },
  cierreEtq: {
    position: "absolute",
    width: 34,
    marginLeft: -17,
    color: C_ORO,
    fontSize: 11.5,
    fontWeight: "900",
    textAlign: "center",
  },
  reglaFila: { flexDirection: "row", alignItems: "center", gap: 10 },
  reglaEtq: {
    minWidth: 52,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 8,
    backgroundColor: `${C_VIOLET}22`,
    alignItems: "center",
  },
  reglaEtqTxt: { color: C_VIOLET, fontSize: 13, fontWeight: "900" },
  reglaTxt: { flex: 1, color: "#e2e8f0", fontSize: 13, fontWeight: "700" },
});
