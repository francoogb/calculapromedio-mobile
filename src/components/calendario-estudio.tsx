import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown } from 'react-native-reanimated';

import { Colors } from '@/constants/theme';
import { cargarCalendario, tareasDelDia, tareasMeta, type CalendarioEstudio as DatosCalendario, type DiaEstudio } from '@/lib/estudio';
import { getPlanEstudio, type PlanEstudio } from '@/lib/storage';

const colors = Colors.dark;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS_CORTOS = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'];
const NOMBRE_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

function mesActual(): string {
  const h = new Date();
  return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}`;
}

/** Fecha local del teléfono (Y-m-d), no la UTC de toISOString. */
function fechaLocal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function moverMes(mes: string, delta: number): string {
  const [a, m] = mes.split('-').map(Number);
  const d = new Date(a, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** El mes en semanas de lunes a domingo; null = hueco antes del día 1 o después del último. */
function semanas(mes: string): (string | null)[][] {
  const [a, m] = mes.split('-').map(Number);
  const huecos = (new Date(a, m - 1, 1).getDay() + 6) % 7;
  const total = new Date(a, m, 0).getDate();
  const lista: (string | null)[] = Array(huecos).fill(null);
  for (let d = 1; d <= total; d++) lista.push(`${mes}-${String(d).padStart(2, '0')}`);
  while (lista.length % 7) lista.push(null);
  return Array.from({ length: lista.length / 7 }, (_, i) => lista.slice(i * 7, i * 7 + 7));
}

function etiquetaDia(dia: DiaEstudio | undefined, meta: number): string {
  if (!dia) return 'sin estudio';
  const hechas = tareasDelDia(dia).hechas;
  return hechas >= meta ? 'meta cumplida' : `${Math.min(hechas, meta)} de ${meta} tareas`;
}

function fechaLarga(fecha: string): string {
  const [a, m, d] = fecha.split('-').map(Number);
  return `${NOMBRE_DIA[new Date(a, m - 1, d).getDay()]} ${d} de ${MESES[m - 1]}`;
}

function plural(n: number, uno: string, varios: string) {
  return `${n} ${n === 1 ? uno : varios}`;
}

/**
 * La semana actual en una fila, para el perfil: los 7 días con el mismo color que el calendario,
 * la racha y cuántos días estudió. Al tocarla se abre el calendario completo.
 */
export function SemanaEstudio() {
  const [datos, setDatos] = useState<Map<string, DiaEstudio> | null>(null);
  const [racha, setRacha] = useState(0);
  const [plan, setPlan] = useState<PlanEstudio | null>(null);
  const [error, setError] = useState(false);

  const hoy = fechaLocal(new Date());
  // Lunes a domingo de esta semana
  const semana = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
      const x = new Date(d);
      x.setDate(d.getDate() + i);
      return fechaLocal(x);
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      setError(false);
      getPlanEstudio().then((p) => activo && setPlan(p));
      // Si la semana empezó el mes anterior, se piden los dos meses
      const meses = [...new Set(semana.map((f) => f.slice(0, 7)))];
      Promise.all(meses.map(cargarCalendario))
        .then((rs) => {
          if (!activo) return;
          setDatos(new Map(rs.flatMap((r) => r.dias).map((x) => [x.fecha, x])));
          setRacha(rs[rs.length - 1].racha);
        })
        .catch(() => activo && setError(true));
      return () => {
        activo = false;
      };
    }, [semana]),
  );

  const meta = tareasMeta(plan);
  const estudiados = semana.filter((f) => datos?.has(f)).length;
  const abrir = () => router.push('/calendario' as Href);

  return (
    <Pressable
      onPress={abrir}
      accessibilityRole="button"
      accessibilityLabel={`Mi semana: ${estudiados} de 7 días estudiados. Abrir el calendario`}
      style={({ pressed }) => [styles.panel, pressed && { opacity: 0.9 }]}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo}>Mi semana</Text>
        <View style={styles.rachaPastilla}>
          <Ionicons name="flame" size={13} color="#fb923c" />
          <Text style={styles.rachaTexto}>{plural(racha, 'día', 'días')}</Text>
        </View>
      </View>

      {error ? (
        <Text style={styles.detalle}>No se pudo cargar tu semana.</Text>
      ) : (
        <View style={styles.fila}>
          {semana.map((f, i) => (
            <DiaSemana key={f} nombre={DIAS_CORTOS[i]} dia={datos?.get(f)} meta={meta} esHoy={f === hoy} futuro={f > hoy} />
          ))}
        </View>
      )}

      <View style={styles.pie}>
        <Text style={styles.pieTexto}>
          {datos ? `${estudiados} de 7 días estudiados` : ' '}
        </Text>
        <View style={styles.verMas}>
          <Text style={styles.verMasTexto}>Ver calendario</Text>
          <Ionicons name="chevron-forward" size={15} color="#c4b5fd" />
        </View>
      </View>
    </Pressable>
  );
}

/**
 * Calendario de estudio completo: el mes en cuadrícula con los días estudiados pintados según
 * cuántas tareas hizo (desafío, ruta, práctica). Con degradado, los días en que cumplió la meta
 * de su plan. Arriba la racha de estudio; al tocar un día se ve qué hizo (parte mostrando hoy).
 */
export function CalendarioEstudio() {
  const [mes, setMes] = useState(mesActual);
  const [datos, setDatos] = useState<DatosCalendario | null>(null);
  const [plan, setPlan] = useState<PlanEstudio | null>(null);
  const [error, setError] = useState(false);
  const [elegido, setElegido] = useState<string | null>(() => fechaLocal(new Date()));

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      setError(false);
      getPlanEstudio().then((p) => activo && setPlan(p));
      cargarCalendario(mes)
        .then((r) => activo && setDatos(r))
        .catch(() => activo && setError(true));
      return () => {
        activo = false;
      };
    }, [mes]),
  );

  const meta = tareasMeta(plan);
  const porFecha = useMemo(() => new Map((datos?.dias ?? []).map((d) => [d.fecha, d])), [datos]);
  const hoy = datos?.hoy ?? fechaLocal(new Date());
  const delMes = datos?.mes === mes ? datos : null;
  const cumplidos = delMes ? delMes.dias.filter((d) => tareasDelDia(d).hechas >= meta).length : 0;

  const puedeAtras = !!datos && mes > datos.desde;
  const puedeAdelante = mes < mesActual();

  function cambiarMes(delta: number) {
    setElegido(null);
    setMes((m) => moverMes(m, delta));
  }

  const [anio, numMes] = mes.split('-').map(Number);
  const diaElegido = elegido ? porFecha.get(elegido) : undefined;

  return (
    <View style={styles.panel}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo}>Mi calendario</Text>
        <View style={styles.navMes}>
          <Pressable
            onPress={() => cambiarMes(-1)}
            disabled={!puedeAtras}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Mes anterior">
            <Ionicons name="chevron-back" size={18} color={puedeAtras ? '#c4b5fd' : '#334155'} />
          </Pressable>
          <Text style={styles.mes}>
            {MESES[numMes - 1]} {anio}
          </Text>
          <Pressable
            onPress={() => cambiarMes(1)}
            disabled={!puedeAdelante}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Mes siguiente">
            <Ionicons name="chevron-forward" size={18} color={puedeAdelante ? '#c4b5fd' : '#334155'} />
          </Pressable>
        </View>
      </View>

      {/* Rachas y días del mes */}
      <View style={styles.cifras}>
        <Cifra icono="flame" color="#fb923c" valor={datos?.racha ?? 0} etiqueta="Racha de estudio" />
        <Cifra icono="trophy" color="#fcd34d" valor={datos?.mejor_racha ?? 0} etiqueta="Mejor racha" />
        <Cifra icono="checkmark-done" color="#67e8f9" valor={cumplidos} etiqueta="Metas del mes" />
      </View>

      {error ? (
        <Text style={styles.detalle}>No se pudo cargar tu calendario. Revisa tu conexión.</Text>
      ) : !delMes ? (
        <View style={styles.cargando}>
          <ActivityIndicator color="#b9adff" />
        </View>
      ) : (
        <Animated.View key={mes} entering={FadeIn.duration(220).easing(EASE_OUT)}>
          <View style={styles.semana}>
            {DIAS_CORTOS.map((d) => (
              <Text key={d} style={styles.diaSemana}>
                {d}
              </Text>
            ))}
          </View>
          <View style={styles.grilla}>
            {semanas(mes).map((sem, s) => (
              <View key={s} style={styles.fila}>
                {sem.map((f, i) =>
                  f ? (
                    <Pressable
                      key={f}
                      onPress={() => setElegido((e) => (e === f ? null : f))}
                      disabled={f > hoy}
                      style={({ pressed }) => [styles.celda, pressed && { transform: [{ scale: 0.94 }] }]}
                      accessibilityRole="button"
                      accessibilityLabel={`${fechaLarga(f)}: ${etiquetaDia(porFecha.get(f), meta)}`}>
                      <DiaSemana
                        nombre={String(Number(f.slice(8)))}
                        dia={porFecha.get(f)}
                        meta={meta}
                        esHoy={f === hoy}
                        futuro={f > hoy}
                        elegido={f === elegido}
                        enMes
                      />
                    </Pressable>
                  ) : (
                    <View key={`h${i}`} style={styles.celda} />
                  ),
                )}
              </View>
            ))}
          </View>
        </Animated.View>
      )}

      {elegido && (
        <Animated.View key={elegido} entering={FadeInDown.duration(220).easing(EASE_OUT)} style={styles.detalleDia}>
          <Text style={styles.detalleFecha}>{fechaLarga(elegido).replace(/^./, (c) => c.toUpperCase())}</Text>
          {diaElegido ? <DetalleDia dia={diaElegido} meta={meta} /> : <Text style={styles.detalle}>Sin estudio este día.</Text>}
        </Animated.View>
      )}

      {/* Leyenda */}
      <View style={styles.leyenda}>
        <View style={styles.leyendaItem}>
          <LinearGradient colors={['#22d3ee', '#8b5cf6']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.muestra} />
          <Text style={styles.leyendaTexto}>
            Meta cumplida{plan?.minutos ? ` (${plural(meta, 'tarea', 'tareas')} al día)` : ''}
          </Text>
        </View>
        <View style={styles.leyendaItem}>
          <View style={[styles.muestra, styles.diaParcial]} />
          <Text style={styles.leyendaTexto}>Avance parcial</Text>
        </View>
        <View style={styles.leyendaItem}>
          <View style={[styles.muestra, styles.diaVacio, { borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }]} />
          <Text style={styles.leyendaTexto}>Sin estudio</Text>
        </View>
      </View>
    </View>
  );
}

/**
 * Casilla de un día, con el diseño de la hoja de ruta del onboarding: arriba el día (LU o el
 * número) y abajo el avance (✓ meta cumplida, «1/2» parcial, «–» sin estudio). La meta cumplida
 * lleva el degradado. La misma casilla sirve para la semana del perfil y para el mes completo.
 */
function DiaSemana({
  nombre,
  dia,
  meta,
  esHoy,
  futuro,
  elegido = false,
  enMes = false,
}: {
  nombre: string;
  dia?: DiaEstudio;
  meta: number;
  esHoy: boolean;
  futuro: boolean;
  elegido?: boolean;
  enMes?: boolean;
}) {
  const hechas = dia ? tareasDelDia(dia).hechas : 0;
  const cumplida = !!dia && hechas >= meta;
  const forma = [styles.dia, enMes && styles.diaMes];
  const nombreEstilo = [styles.diaNombre, enMes && styles.diaNombreMes];
  const valorEstilo = [styles.diaValor, enMes && styles.diaValorMes];

  if (cumplida) {
    return (
      <LinearGradient
        colors={['#22d3ee', '#8b5cf6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[...forma, (esHoy || elegido) && styles.diaMarcaBlanca]}>
        <Text style={nombreEstilo}>{nombre}</Text>
        <Ionicons name="checkmark" size={enMes ? 14 : 17} color="#ffffff" style={styles.diaIcono} />
      </LinearGradient>
    );
  }

  return (
    <View
      style={[
        ...forma,
        futuro ? styles.diaFuturo : dia ? styles.diaParcial : styles.diaVacio,
        esHoy && styles.diaHoy,
        elegido && styles.diaMarcaBlanca,
      ]}>
      <Text style={[...nombreEstilo, !dia && !esHoy && styles.diaApagado, futuro && styles.diaMuyApagado, esHoy && { color: '#67e8f9' }]}>
        {nombre}
      </Text>
      <Text style={[...valorEstilo, !dia && !esHoy && styles.diaApagado, futuro && styles.diaMuyApagado]}>
        {dia ? `${Math.min(hechas, meta)}/${meta}` : futuro ? '·' : esHoy ? 'hoy' : '–'}
      </Text>
    </View>
  );
}

function Cifra({ icono, color, valor, etiqueta }: { icono: keyof typeof Ionicons.glyphMap; color: string; valor: number; etiqueta: string }) {
  return (
    <View style={styles.cifra} accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <View style={styles.cifraFila}>
        <Ionicons name={icono} size={15} color={color} />
        <Text style={styles.cifraValor}>{valor}</Text>
      </View>
      <Text style={styles.cifraEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

function DetalleDia({ dia, meta }: { dia: DiaEstudio; meta: number }) {
  const t = tareasDelDia(dia);
  const tareas: { hecha: boolean; texto: string }[] = [
    { hecha: t.desafio, texto: 'Desafío diario' },
    {
      hecha: t.ruta,
      texto: t.ruta
        ? ['Ruta', dia.actividades ? plural(dia.actividades, 'actividad', 'actividades') : '', dia.lecciones ? plural(dia.lecciones, 'lección', 'lecciones') : '']
            .filter(Boolean)
            .join(' · ')
        : 'Ruta',
    },
    {
      hecha: t.practica,
      texto: t.practica
        ? ['Práctica', dia.preguntas ? plural(dia.preguntas, 'pregunta', 'preguntas') : '', dia.tarjetas ? plural(dia.tarjetas, 'tarjeta', 'tarjetas') : '']
            .filter(Boolean)
            .join(' · ')
        : 'Práctica',
    },
  ];
  return (
    <View style={{ gap: 6 }}>
      {tareas.map((x) => (
        <View key={x.texto} style={styles.tarea}>
          <Ionicons name={x.hecha ? 'checkmark-circle' : 'ellipse-outline'} size={17} color={x.hecha ? '#67e8f9' : '#475569'} />
          <Text style={[styles.tareaTexto, !x.hecha && { color: colors.textMuted }]}>{x.texto}</Text>
        </View>
      ))}
      {t.hechas >= meta && <Text style={styles.metaOk}>Meta del día cumplida</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 14, padding: 16, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { color: '#ffffff', fontSize: 17, fontWeight: '900' },
  navMes: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mes: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '800', minWidth: 104, textAlign: 'center', textTransform: 'capitalize' },
  cifras: { flexDirection: 'row', gap: 8 },
  cifra: { flex: 1, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 10, backgroundColor: '#0f1629', gap: 2 },
  cifraFila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cifraValor: { color: '#ffffff', fontSize: 19, fontWeight: '900' },
  cifraEtiqueta: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  cargando: { height: 220, alignItems: 'center', justifyContent: 'center' },
  semana: { flexDirection: 'row', gap: 5, marginBottom: 6 },
  diaSemana: { flex: 1, textAlign: 'center', color: colors.textMuted, fontSize: 10.5, fontWeight: '800' },
  grilla: { gap: 5 },
  celda: { flex: 1 },
  detalleDia: { gap: 8, padding: 12, borderRadius: 14, backgroundColor: '#0f1629' },
  detalleFecha: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
  detalle: { color: colors.textMuted, fontSize: 13.5 },
  tarea: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tareaTexto: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '700' },
  metaOk: { color: '#67e8f9', fontSize: 12.5, fontWeight: '800', marginTop: 2 },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 8 },
  leyendaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  muestra: { width: 12, height: 14, borderRadius: 4 },
  fila: { flexDirection: 'row', gap: 6 },
  dia: { flex: 1, borderRadius: 12, paddingVertical: 8, alignItems: 'center', minHeight: 52 },
  diaVacio: { backgroundColor: '#111729' },
  diaParcial: { backgroundColor: 'rgba(139,92,246,0.3)' },
  diaFuturo: { backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.12)' },
  diaHoy: { borderWidth: 1.5, borderStyle: 'solid', borderColor: '#67e8f9' },
  diaNombre: { color: '#ffffff', fontSize: 11, fontWeight: '700' },
  diaValor: { color: '#ffffff', fontSize: 14, fontWeight: '800', marginTop: 3 },
  diaIcono: { marginTop: 2 },
  diaMes: { flex: 0, minHeight: 46, paddingVertical: 6, borderRadius: 10 },
  diaNombreMes: { fontSize: 13, fontWeight: '900' },
  diaValorMes: { fontSize: 11.5, marginTop: 2 },
  diaMarcaBlanca: { borderWidth: 1.5, borderStyle: 'solid', borderColor: '#ffffff' },
  diaApagado: { color: '#94a3b8' },
  diaMuyApagado: { color: '#475569' },
  rachaPastilla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(251,146,60,0.14)',
  },
  rachaTexto: { color: '#fed7aa', fontSize: 12.5, fontWeight: '800' },
  pie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pieTexto: { color: colors.textMuted, fontSize: 12.5, fontWeight: '700' },
  verMas: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  verMasTexto: { color: '#c4b5fd', fontSize: 13, fontWeight: '800' },
  leyendaTexto: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
});
