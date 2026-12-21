import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RequiereCuenta } from "@/components/banco/requiere-cuenta";
import { TextoMate } from "@/components/tarjetas/texto-mate";
import { Colors, ContenidoCentrado, Spacing } from "@/constants/theme";
import { useSesion } from "@/context/sesion";
import { ApiError } from "@/lib/api";
import {
  alternarFavorita,
  cargarSesion,
  etiquetaIntervalo,
  registrarRepaso,
  TIPO_TARJETA,
  type Calidad,
  type Tarjeta,
  type TipoTarjeta,
} from "@/lib/tarjetas";

const colors = Colors.dark;
const VERDE = "#4ade80";
const VIOLETA = "#7c3aed";
const ACENTO_RESPUESTA = "#c4b5fd";

/** Filtros dentro de un mazo, en el orden de estudio. */
const FILTROS: { tipo: TipoTarjeta; etiqueta: string }[] = [
  { tipo: "concepto", etiqueta: "Conceptos" },
  { tipo: "formula", etiqueta: "Fórmulas" },
  { tipo: "ejemplo", etiqueta: "Ejercicios" },
  { tipo: "error", etiqueta: "Errores" },
  { tipo: "tip", etiqueta: "Trucos" },
];

const BOTONES: { calidad: Calidad; texto: string; color: string }[] = [
  { calidad: 1, texto: "Otra vez", color: "#f87171" },
  { calidad: 2, texto: "Difícil", color: "#fb923c" },
  { calidad: 3, texto: "Bien", color: "#4ade80" },
  { calidad: 4, texto: "Fácil", color: "#22d3ee" },
];

export default function SesionScreen() {
  const { usuario, cargando } = useSesion();
  if (!cargando && !usuario) return <RequiereCuenta mensaje="Inicia sesión para repasar tus flashcards, guardar favoritas y continuar donde quedaste." />;
  if (!usuario) return null;
  return <Sesion />;
}

/** Fondo de la tarjeta: degradado, ondas violeta y símbolos matemáticos tenues. */
function FondoCarta() {
  return (
    <View style={styles.fondoCarta} pointerEvents="none">
      <LinearGradient
        colors={["#1d2160", "#141a47", "#0d1130"]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.fondoDegradado}
      />
      <View style={styles.ondaGrande} />
      <View style={styles.ondaChica} />
      <Ionicons
        name="calculator"
        size={70}
        color="rgba(167,139,250,0.40)"
        style={styles.decoCalculadora}
      />
      <Ionicons
        name="close"
        size={30}
        color="rgba(167,139,250,0.50)"
        style={styles.decoX}
      />
      <Ionicons
        name="add"
        size={30}
        color="rgba(167,139,250,0.50)"
        style={styles.decoMas}
      />
    </View>
  );
}

function Sesion() {
  const insets = useSafeAreaInsets();
  const { leccion, favoritas } = useLocalSearchParams<{
    leccion?: string;
    favoritas?: string;
  }>();
  const soloFavoritas = favoritas === "1";
  const [cola, setCola] = useState<Tarjeta[] | null>(null);
  // Mazo completo de la sesión y tarjetas ya calificadas: permiten cambiar de filtro sin perder avance
  const [todas, setTodas] = useState<Tarjeta[]>([]);
  const [calificadas, setCalificadas] = useState<number[]>([]);
  const [filtro, setFiltro] = useState<TipoTarjeta | null>(null);
  const [total, setTotal] = useState(0);
  const [hechas, setHechas] = useState(0);
  const [conteo, setConteo] = useState<Record<Calidad, number>>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
  });
  const [volteada, setVolteada] = useState(false);
  // Ya vio la respuesta al menos una vez: se muestran los botones para calificar
  const [revelada, setRevelada] = useState(false);
  const [pista, setPista] = useState(false);
  const [estrellas, setEstrellas] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const guardando = useRef(false);
  const [aviso, setAviso] = useState("");
  const [ocupada, setOcupada] = useState(false);
  const [giro] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let activo = true;
    cargarSesion(leccion ? Number(leccion) : null, soloFavoritas)
      .then((t) => {
        if (!activo) return;
        setTodas(t);
        setCola(t);
        setTotal(t.length);
        setEstrellas(Object.fromEntries(t.map((x) => [x.id, x.favorita])));
      })
      .catch(
        (e) =>
          activo &&
          setError(
            e instanceof ApiError
              ? e.message
              : "No pudimos cargar las tarjetas.",
          ),
      );
    return () => {
      activo = false;
    };
  }, [leccion, soloFavoritas]);

  const actual = cola?.[0] ?? null;

  const reiniciarCara = () => {
    setAviso("");
    setVolteada(false);
    setRevelada(false);
    setPista(false);
    giro.setValue(0);
  };

  /** Gira la tarjeta hacia el otro lado; tocarla de nuevo vuelve a la pregunta. */
  const voltear = () => {
    const destino = !volteada;
    setVolteada(destino);
    setRevelada(true);
    Animated.spring(giro, {
      toValue: destino ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 60,
    }).start();
  };

  const responder = async (calidad: Calidad) => {
    if (!actual || !cola || guardando.current) return;
    guardando.current = true;
    setOcupada(true);
    setAviso("");
    try {
      await registrarRepaso(actual.id, calidad);
    } catch {
      setAviso("No pudimos guardar el repaso. Vuelve a tocar tu calificación.");
      return;
    } finally {
      guardando.current = false;
      setOcupada(false);
    }
    setConteo((c) => ({ ...c, [calidad]: c[calidad] + 1 }));

    const resto = cola.slice(1);
    if (calidad === 1) {
      // «Otra vez»: reaparece dentro de unas tarjetas, en esta misma sesión
      resto.splice(Math.min(3, resto.length), 0, actual);
    } else {
      setHechas((h) => h + 1);
      setCalificadas((c) => [...c, actual.id]);
    }
    setCola(resto);
    reiniciarCara();
  };

  /** Estudia solo un tipo de tarjeta del mazo (o todas con null). */
  const cambiarFiltro = (tipo: TipoTarjeta | null) => {
    if (guardando.current) return;
    const lista = tipo ? todas.filter((t) => t.tipo === tipo) : todas;
    const listas = new Set(calificadas);
    setFiltro(tipo);
    setCola(lista.filter((t) => !listas.has(t.id)));
    setTotal(lista.length);
    setHechas(lista.filter((t) => listas.has(t.id)).length);
    reiniciarCara();
  };

  // Los filtros aparecen al abrir un mazo que tiene más de un tipo de tarjeta
  const filtrosMazo = leccion
    ? FILTROS.map((f) => ({ ...f, cantidad: todas.filter((t) => t.tipo === f.tipo).length })).filter((f) => f.cantidad > 0)
    : [];

  /** Deja la tarjeta para el final sin calificarla. */
  const saltar = () => {
    if (guardando.current || !cola || cola.length < 2) return;
    setCola([...cola.slice(1), cola[0]]);
    reiniciarCara();
  };

  const alternarEstrella = () => {
    if (!actual) return;
    const id = actual.id;
    setEstrellas((e) => ({ ...e, [id]: !e[id] }));
    alternarFavorita(id).catch(() =>
      setEstrellas((e) => ({ ...e, [id]: !e[id] })),
    );
  };

  const fin = cola !== null && cola.length === 0;
  const progreso = total ? Math.min(100, (hechas / total) * 100) : 0;
  const titulo = soloFavoritas
    ? "Favoritas"
    : (actual?.leccion ?? (leccion ? "Flashcards" : "Estudio de hoy"));

  // La cara de atrás aparece al pasar la mitad del giro
  const anversoOpacidad = giro.interpolate({
    inputRange: [0, 0.5, 0.51, 1],
    outputRange: [1, 1, 0, 0],
  });
  const reversoOpacidad = giro.interpolate({
    inputRange: [0, 0.5, 0.51, 1],
    outputRange: [0, 0, 1, 1],
  });
  const rotar = giro.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  let cuerpo;
  if (error) {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>{error}</Text>
      </View>
    );
  } else if (!cola) {
    cuerpo = (
      <View style={styles.centro}>
        <ActivityIndicator color="#a78bfa" />
      </View>
    );
  } else if (fin) {
    const acertadas = conteo[3] + conteo[4];
    cuerpo = (
      <ScrollView contentContainerStyle={[styles.centro, ContenidoCentrado]}>
        {total === 0 ? (
          <>
            <Ionicons
              name={soloFavoritas ? "star-outline" : "checkmark-done-circle"}
              size={56}
              color={soloFavoritas ? "#fbbf24" : VERDE}
            />
            <Text style={styles.finTitulo}>
              {soloFavoritas
                ? "Aún no tienes favoritas"
                : "No hay tarjetas para hoy"}
            </Text>
            <Text style={styles.mensaje}>
              {soloFavoritas
                ? "Toca la estrella de una tarjeta para guardarla y volver a verla aquí."
                : "Estás al día. Las próximas se agendan según cómo las recordaste."}
            </Text>
          </>
        ) : (
          <>
            <Ionicons name="trophy" size={56} color="#e7c675" />
            <Text style={styles.finTitulo}>
              {filtro
                ? `Terminaste: ${FILTROS.find((f) => f.tipo === filtro)?.etiqueta}`
                : "Sesión terminada"}
            </Text>
            {filtro && cola.length === 0 && todas.some((t) => !calificadas.includes(t.id)) && (
              <Text style={styles.mensaje}>Elige otro filtro arriba para seguir con el mazo.</Text>
            )}
            <Text style={styles.mensaje}>
              Repasaste {total} {total === 1 ? "tarjeta" : "tarjetas"} y{" "}
              {acertadas} las recordaste bien.
            </Text>
            <View style={styles.resumen}>
              {BOTONES.map((b) => (
                <View key={b.calidad} style={styles.resumenItem}>
                  <Text style={[styles.resumenValor, { color: b.color }]}>
                    {conteo[b.calidad]}
                  </Text>
                  <Text style={styles.resumenEtiqueta}>{b.texto}</Text>
                </View>
              ))}
            </View>
          </>
        )}
        <Pressable onPress={() => router.back()} style={styles.boton}>
          <LinearGradient
            colors={["#7c3aed", "#4f46e5"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.botonFondo}
          >
            <Text style={styles.botonTexto}>Volver a mis mazos</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    );
  } else if (actual) {
    const tipo = TIPO_TARJETA[actual.tipo];
    const lineas = actual.reverso.split("\n").filter((l) => l.trim() !== "");
    // Una fórmula suelta va directo a la caja; en los demás tipos, la primera línea es la explicación
    const soloCaja = actual.tipo === "formula" && lineas.length === 1;
    const cuerpoRespuesta = soloCaja ? null : lineas[0];
    const detalle = soloCaja ? lineas : lineas.slice(1);
    const estrella = !!estrellas[actual.id];

    // Una respuesta corta («x = 6», «3/8») se destaca grande; una frase va en tamaño de lectura
    const respuestaCorta = !!cuerpoRespuesta && cuerpoRespuesta.length <= 18;

    const Cabecera = (esRespuesta: boolean) => (
      <View style={styles.cartaFila}>
        <View style={styles.chips}>
          <View style={styles.chipPregunta}>
            <Ionicons
              name={esRespuesta ? "checkmark-circle" : "bulb-outline"}
              size={16}
              color="#ffffff"
            />
            <Text style={styles.chipPreguntaTexto}>
              {esRespuesta ? "Respuesta" : "Pregunta"}
            </Text>
          </View>
          <View
            style={[
              styles.chip,
              {
                backgroundColor: `${tipo.color}24`,
                borderColor: `${tipo.color}59`,
              },
            ]}
          >
            <Text style={[styles.chipTexto, { color: tipo.color }]}>
              {tipo.etiqueta}
              {!esRespuesta && actual.nueva ? " · Nueva" : ""}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={alternarEstrella}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={
            estrella ? "Quitar de favoritas" : "Guardar en favoritas"
          }
          style={styles.estrella}
        >
          <Ionicons
            name={estrella ? "star" : "star-outline"}
            size={20}
            color={estrella ? "#fbbf24" : colors.textMuted}
          />
        </Pressable>
      </View>
    );

    cuerpo = (
      <>
        <ScrollView
          contentContainerStyle={[styles.scroll, ContenidoCentrado]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            onPress={voltear}
            accessibilityRole="button"
            accessibilityLabel={
              volteada ? actual.reverso : actual.anverso
            }
          >
            <Animated.View
              style={[
                styles.carta,
                { transform: [{ perspective: 1000 }, { rotateY: rotar }] },
              ]}
            >
              {/* Cara de adelante: la pregunta */}
              <Animated.View
                style={[styles.cara, volteada && StyleSheet.absoluteFill, { opacity: anversoOpacidad }]}
                pointerEvents={volteada ? "none" : "auto"}
              >
                <FondoCarta />
                {Cabecera(false)}
                <View style={styles.centroCara}>
                  <TextoMate style={styles.anverso}>{actual.anverso}</TextoMate>
                  {pista && actual.pista && (
                    <View style={styles.pistaCaja}>
                      <Ionicons name="bulb" size={16} color="#fbbf24" />
                      <TextoMate style={styles.pista}>{actual.pista}</TextoMate>
                    </View>
                  )}
                </View>
              </Animated.View>

              {/* Cara de atrás: la respuesta (el contenedor ya gira 180°, esta cara se contragira) */}
              <Animated.View
                style={[
                  styles.cara,
                  styles.caraAtras,
                  !volteada && StyleSheet.absoluteFill,
                  { opacity: reversoOpacidad },
                ]}
                pointerEvents={volteada ? "auto" : "none"}
              >
                <FondoCarta />
                {Cabecera(true)}
                <View style={styles.centroCara}>
                  <TextoMate style={styles.anversoChico}>{actual.anverso}</TextoMate>
                  <View style={styles.subrayado} />
                  {cuerpoRespuesta && (
                    <TextoMate
                      style={[
                        styles.cuerpo,
                        respuestaCorta && styles.cuerpoCorto,
                      ]}
                    >
                      {cuerpoRespuesta}
                    </TextoMate>
                  )}
                  {detalle.length > 0 && (
                    <View style={styles.caja}>
                      {detalle.map((l, i) => (
                        <TextoMate
                          key={i}
                          style={[
                            styles.cajaTexto,
                            soloCaja && styles.cajaFormula,
                          ]}
                        >
                          {l}
                        </TextoMate>
                      ))}
                    </View>
                  )}
                </View>
              </Animated.View>
            </Animated.View>
          </Pressable>
          <Text style={styles.ayuda}>
            {volteada
              ? "Toca la tarjeta para ver la pregunta"
              : "Toca la tarjeta para voltearla"}
          </Text>
        </ScrollView>

        {/* Acciones fijas abajo */}
        <View
          style={[
            styles.acciones,
            { paddingBottom: insets.bottom + Spacing.two },
          ]}
        >
          {aviso ? <Text accessibilityRole="alert" style={styles.mensaje}>{aviso}</Text> : null}
          {ocupada && <ActivityIndicator accessibilityLabel="Guardando repaso" color={ACENTO_RESPUESTA} />}
          {revelada ? (
            <View style={styles.botones}>
              {BOTONES.map((b) => (
                <Pressable
                  key={b.calidad}
                  accessibilityRole="button"
                  accessibilityLabel={`${b.texto}, vuelve en ${etiquetaIntervalo(actual.proximos[b.calidad - 1])}`}
                  disabled={ocupada}
                  onPress={() => responder(b.calidad)}
                  style={({ pressed }) => [
                    styles.respuesta,
                    {
                      borderColor: `${b.color}66`,
                      backgroundColor: `${b.color}1a`,
                    },
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Text style={[styles.respuestaTexto, { color: b.color }]}>
                    {b.texto}
                  </Text>
                  <Text style={styles.respuestaDias}>
                    {b.calidad === 1
                      ? "ahora"
                      : etiquetaIntervalo(actual.proximos[b.calidad - 1])}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.barraVoltear}>
              {/* La bombilla solo aparece si la tarjeta tiene pista */}
              {actual.pista ? (
                <Pressable
                  onPress={() => setPista((p) => !p)}
                  accessibilityLabel="Ver pista"
                  style={[
                    styles.circuloAccion,
                    pista && { borderColor: "#fbbf24" },
                  ]}
                >
                  <Ionicons
                    name={pista ? "bulb" : "bulb-outline"}
                    size={22}
                    color={pista ? "#fbbf24" : "#ffffff"}
                  />
                </Pressable>
              ) : (
                <View style={{ width: 54, height: 54 }} />
              )}
              <Pressable
                onPress={voltear}
                style={({ pressed }) => [
                  styles.voltear,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <LinearGradient
                  colors={[VIOLETA, "#4f46e5"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.voltearFondo}
                >
                  <Ionicons name="sync" size={20} color="#ffffff" />
                  <Text style={styles.botonTexto}>Voltear tarjeta</Text>
                </LinearGradient>
              </Pressable>
              <Pressable
                onPress={saltar}
                disabled={cola.length < 2}
                accessibilityLabel="Saltar tarjeta"
                style={[
                  styles.circuloAccion,
                  cola.length < 2 && { opacity: 0.3 },
                ]}
              >
                <Ionicons name="play-skip-forward" size={20} color="#ffffff" />
              </Pressable>
            </View>
          )}
        </View>
      </>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.cabecera, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Salir"
          style={({ pressed }) => [
            styles.cabeceraBtn,
            { opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <Ionicons name="chevron-back" size={24} color="#ffffff" />
        </Pressable>
        <Text style={styles.cabeceraTexto} numberOfLines={1}>
          {soloFavoritas ? "Favoritas" : "Flashcards"}
        </Text>
        <View style={styles.cabeceraBtn} />
      </View>
      {filtrosMazo.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          // Sin ContenidoCentrado: su width 100 % fija el ancho y la fila deja de deslizarse
          style={styles.filtros}
          contentContainerStyle={styles.filtrosFila}
        >
          {[{ tipo: null, etiqueta: "Todas", cantidad: todas.length }, ...filtrosMazo].map((f) => {
            const activo = filtro === f.tipo;
            const color = f.tipo ? TIPO_TARJETA[f.tipo].color : "#c4b5fd";
            return (
              <Pressable
                key={f.etiqueta}
                onPress={() => cambiarFiltro(f.tipo)}
                accessibilityRole="button"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={`${f.etiqueta}: ${f.cantidad} tarjetas`}
                style={[
                  styles.filtro,
                  activo && { backgroundColor: `${color}2e`, borderColor: color },
                ]}
              >
                <Text style={[styles.filtroTexto, activo && { color }]}>
                  {f.etiqueta} · {f.cantidad}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      {total > 0 && !fin && (
        <View style={[styles.progresoBloque, ContenidoCentrado]}>
          <View style={styles.progresoFila}>
            <View style={styles.chipLeccion}>
              <Ionicons name="book-outline" size={18} color="#ddd6fe" />
              <Text style={styles.chipLeccionTexto} numberOfLines={1}>
                {actual?.leccion ?? titulo}
              </Text>
            </View>
            <Text style={styles.contador}>
              {Math.min(hechas + 1, total)} / {total}
            </Text>
          </View>
          <View style={styles.barraFondo}>
            <LinearGradient
              colors={["#c4b5fd", "#8b5cf6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.barraRelleno,
                { width: `${Math.max(4, progreso)}%` },
              ]}
            />
          </View>
        </View>
      )}
      {cuerpo}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    gap: 8,
  },
  cabeceraBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  cabeceraTexto: {
    flex: 1,
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center",
  },
  progresoBloque: {
    paddingHorizontal: Spacing.three,
    gap: 6,
    paddingBottom: 4,
  },
  progresoFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  chipLeccion: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "rgba(139,128,230,0.18)",
    borderWidth: 1,
    borderColor: "rgba(139,128,230,0.30)",
  },
  chipLeccionTexto: {
    flexShrink: 1,
    color: "#ede9fe",
    fontSize: 14,
    fontWeight: "700",
  },
  contador: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: "800",
  },
  barraFondo: {
    height: 10,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.10)",
    overflow: "hidden",
  },
  barraRelleno: { height: 10, borderRadius: 5 },
  centro: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.three,
    padding: Spacing.four,
  },
  mensaje: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  finTitulo: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
  },
  resumen: { flexDirection: "row", gap: 10, alignSelf: "stretch" },
  resumenItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resumenValor: { fontSize: 22, fontWeight: "800" },
  resumenEtiqueta: { color: colors.textMuted, fontSize: 12, marginTop: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    justifyContent: "center",
  },
  carta: { minHeight: 420 },
  cara: {
    flex: 1,
    minHeight: 420,
    gap: 12,
    padding: 18,
    borderRadius: 32,
    overflow: "hidden",
    backgroundColor: "#141a47",
    borderWidth: 1.5,
    borderColor: "rgba(139,128,230,0.55)",
  },
  caraAtras: {
    // Contragira para que el texto no se vea al revés cuando el contenedor termina en 180°
    transform: [{ rotateY: "180deg" }],
  },
  fondoCarta: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  fondoDegradado: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  ondaGrande: {
    position: "absolute",
    bottom: -150,
    left: -60,
    right: -60,
    height: 240,
    borderRadius: 140,
    backgroundColor: "rgba(124,58,237,0.20)",
  },
  ondaChica: {
    position: "absolute",
    bottom: -170,
    right: -90,
    width: 260,
    height: 240,
    borderRadius: 130,
    backgroundColor: "rgba(139,92,246,0.18)",
  },
  decoCalculadora: {
    position: "absolute",
    left: 14,
    bottom: 12,
    transform: [{ rotate: "-16deg" }],
  },
  decoX: { position: "absolute", right: 62, bottom: 28 },
  decoMas: { position: "absolute", right: 22, bottom: 14 },
  chips: { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 },
  chipPregunta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: "#6d3df0",
  },
  chipPreguntaTexto: { color: "#ffffff", fontSize: 14, fontWeight: "800" },
  cartaFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  filtros: { flexGrow: 0 },
  filtrosFila: { flexGrow: 0, gap: 8, paddingHorizontal: Spacing.four, paddingBottom: Spacing.two },
  filtro: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  filtroTexto: { color: colors.textSecondary, fontSize: 13, fontWeight: "700" },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  chipTexto: { fontSize: 12, fontWeight: "800" },
  estrella: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  centroCara: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
  },
  anverso: {
    color: "#ffffff",
    fontSize: 26,
    fontWeight: "800",
    lineHeight: 35,
    textAlign: "center",
  },
  anversoChico: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 21,
    textAlign: "center",
  },
  subrayado: {
    width: 56,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#8b80e6",
  },
  cuerpo: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600",
    textAlign: "center",
  },
  cuerpoCorto: {
    color: ACENTO_RESPUESTA,
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "800",
  },
  caja: {
    alignSelf: "stretch",
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: "rgba(139,128,230,0.10)",
    borderWidth: 1,
    borderColor: "rgba(139,128,230,0.30)",
  },
  cajaTexto: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    textAlign: "center",
  },
  cajaFormula: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "800",
  },
  pistaCaja: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(251,191,36,0.10)",
    borderWidth: 1,
    borderColor: "rgba(251,191,36,0.30)",
    alignSelf: "stretch",
  },
  pista: { flex: 1, color: "#fde68a", fontSize: 14, lineHeight: 20 },
  origen: { color: colors.textMuted, fontSize: 12, textAlign: "center" },
  ayuda: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 12,
  },
  acciones: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  barraVoltear: { flexDirection: "row", alignItems: "center", gap: 10 },
  circuloAccion: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  voltear: { flex: 1, borderRadius: 27, overflow: "hidden" },
  voltearFondo: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  botones: { flexDirection: "row", gap: 8 },
  respuesta: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 2,
  },
  respuestaTexto: { fontSize: 14, fontWeight: "800" },
  respuestaDias: { color: colors.textMuted, fontSize: 11 },
  boton: { borderRadius: 14, overflow: "hidden", alignSelf: "stretch" },
  botonFondo: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  botonTexto: { color: "#ffffff", fontSize: 16, fontWeight: "800" },
});
