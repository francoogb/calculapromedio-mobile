import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HtmlWebView } from '@/components/banco/html-webview';
import { CabeceraPantalla } from '@/components/banco/cabecera-pantalla';
import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { BotonSimbolos } from '@/components/ruta/hoja-simbolos';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { COLOR_EJE, COLOR_EJE_DEFECTO, ICONO_EJE } from '@/lib/banco';
import { cargarLeccion, completarLeccion, type Leccion } from '@/lib/teoria';

const colors = Colors.dark;
/** Tamaño aproximado de cada bloque del contenido (un WebView muy alto puede quedar en blanco). */
const BLOQUE_MAX = 5000;

export default function LeccionScreen() {
  const { usuario, cargando: cargandoSesion } = useSesion();
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!cargandoSesion && !usuario) return <RequiereCuenta />;
  if (!usuario) return null;
  // Con key, al pasar a otra lección se reinicia todo el estado
  return <Contenido key={id} id={Number(id)} />;
}

/** Parte el HTML en bloques por título (<h2>) para no crear un WebView gigante. */
function partirHtml(html: string): string[] {
  const secciones = html.split(/(?=<h2[\s>])/i).filter((s) => s.trim() !== '');
  const bloques: string[] = [];
  for (const s of secciones) {
    const ultimo = bloques.length - 1;
    if (ultimo >= 0 && bloques[ultimo].length + s.length <= BLOQUE_MAX) bloques[ultimo] += s;
    else bloques.push(s);
  }
  return bloques;
}

function Contenido({ id }: { id: number }) {
  const insets = useSafeAreaInsets();
  const [leccion, setLeccion] = useState<Leccion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completada, setCompletada] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [ejemploAbierto, setEjemploAbierto] = useState<number | null>(null);
  const scroll = useRef<ScrollView>(null);

  useEffect(() => {
    let activo = true;
    cargarLeccion(id)
      .then((r) => {
        if (!activo) return;
        setLeccion(r);
        setCompletada(r.completada);
      })
      .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar la lección.'));
    return () => {
      activo = false;
    };
  }, [id]);

  const bloques = useMemo(() => (leccion ? partirHtml(leccion.contenido_html) : []), [leccion]);
  const color = leccion ? (COLOR_EJE[leccion.eje] ?? COLOR_EJE_DEFECTO) : COLOR_EJE_DEFECTO;

  const completar = async () => {
    if (!leccion || guardando || completada) return;
    setGuardando(true);
    setError(null);
    try {
      await completarLeccion(leccion.id);
      setCompletada(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No pudimos guardar tu avance.');
    } finally {
      setGuardando(false);
    }
  };

  const irA = (destino: number) =>
    router.replace({ pathname: '/ruta/leer', params: { id: String(destino) } });

  let cuerpo;
  if (error && !leccion) {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>{error}</Text>
      </View>
    );
  } else if (!leccion) {
    cuerpo = (
      <View style={styles.centro}>
        <ActivityIndicator color="#a78bfa" />
      </View>
    );
  } else {
    cuerpo = (
      <>
        <ScrollView
          ref={scroll}
          contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + 110 }]}
          showsVerticalScrollIndicator={false}>
          <Text style={styles.titulo}>{leccion.titulo}</Text>
          <View style={styles.chips}>
            <View style={[styles.chip, { backgroundColor: `${color}22`, borderColor: `${color}66` }]}>
              <Ionicons name={ICONO_EJE[leccion.eje] ?? 'book-outline'} size={13} color={color} />
              <Text style={[styles.chipTexto, { color }]}>{leccion.eje}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipTexto}>{leccion.etapa}</Text>
            </View>
            {leccion.duracion ? (
              <View style={styles.chip}>
                <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
                <Text style={styles.chipTexto}>{leccion.duracion} min</Text>
              </View>
            ) : null}
            <BotonSimbolos simbolos={leccion.simbolos ?? []} color={color} titulo={leccion.titulo} />
          </View>

          {/* La lección: bloques claros, uno por sección */}
          <View style={{ gap: 12 }}>
            {bloques.map((b, i) => (
              <View key={i} style={styles.tarjetaClara}>
                <HtmlWebView html={b} tema="oscuro" />
              </View>
            ))}
          </View>

          {leccion.formulas.length > 0 && (
            <>
              <Text style={styles.seccion}>Fórmulas clave</Text>
              <View style={styles.lista}>
                {leccion.formulas.map((f, i) => (
                  <View key={i} style={[styles.item, i > 0 && styles.itemBorde]}>
                    {f.titulo ? <Text style={styles.itemTitulo}>{f.titulo}</Text> : null}
                    <Text style={styles.itemTexto}>{f.contenido}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {leccion.ejemplos.length > 0 && (
            <>
              <Text style={styles.seccion}>Ejemplos resueltos</Text>
              <View style={{ gap: 8 }}>
                {leccion.ejemplos.map((e, i) => {
                  const abierto = ejemploAbierto === i;
                  return (
                    <View key={i} style={styles.lista}>
                      <Pressable onPress={() => setEjemploAbierto(abierto ? null : i)} style={styles.ejemploCabecera}>
                        <Text style={[styles.itemTitulo, { flex: 1 }]}>{e.titulo || `Ejemplo ${i + 1}`}</Text>
                        <Ionicons name={abierto ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
                      </Pressable>
                      {abierto && (
                        <View style={[styles.tarjetaClara, { margin: 10, marginTop: 0 }]}>
                          <HtmlWebView key={`e-${i}`} html={e.contenido_html} tema="oscuro" />
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </>
          )}

          {leccion.tips.length > 0 && (
            <>
              <Text style={styles.seccion}>Tips PAES</Text>
              <View style={styles.lista}>
                {leccion.tips.map((t, i) => (
                  <View key={i} style={[styles.item, i > 0 && styles.itemBorde]}>
                    <View style={styles.tipFila}>
                      <Ionicons name="bulb-outline" size={18} color="#fbbf24" />
                      <Text style={[styles.itemTitulo, { flex: 1 }]}>{t.titulo}</Text>
                    </View>
                    <Text style={styles.itemTexto}>{t.contenido}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <Pressable
            onPress={() => router.push({ pathname: '/banco/practica', params: { eje: leccion.eje } })}
            style={({ pressed }) => [styles.practicar, { borderColor: `${color}80`, opacity: pressed ? 0.85 : 1 }]}>
            <Ionicons name="barbell-outline" size={20} color={color} />
            <Text style={[styles.practicarTexto, { color }]}>Practicar {leccion.eje}</Text>
          </Pressable>

          {error && <Text style={[styles.mensaje, { color: '#fca5a5' }]}>{error}</Text>}
        </ScrollView>

        <View style={[styles.barra, { paddingBottom: insets.bottom + 10 }]}>
          <View style={styles.barraFila}>
            <Pressable
              onPress={() => leccion.anterior_id && irA(leccion.anterior_id)}
              disabled={!leccion.anterior_id}
              accessibilityLabel="Lección anterior"
              style={[styles.flecha, !leccion.anterior_id && { opacity: 0.3 }]}>
              <Ionicons name="chevron-back" size={22} color="#ffffff" />
            </Pressable>

            <Pressable
              disabled={guardando}
              onPress={
                !completada ? completar : leccion.siguiente_id ? () => irA(leccion.siguiente_id!) : () => router.back()
              }
              style={({ pressed }) => [styles.principal, { opacity: pressed ? 0.9 : 1 }]}>
              <LinearGradient
                colors={completada ? ['#16a34a', '#15803d'] : ['#7c3aed', '#4f46e5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.principalFondo}>
                {guardando ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <Ionicons
                      name={completada ? (leccion.siguiente_id ? 'arrow-forward' : 'checkmark-done') : 'checkmark'}
                      size={20}
                      color="#ffffff"
                    />
                    <Text style={styles.principalTexto}>
                      {!completada ? 'Marcar como completada' : leccion.siguiente_id ? 'Siguiente lección' : 'Volver a la ruta'}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={() => leccion.siguiente_id && irA(leccion.siguiente_id)}
              disabled={!leccion.siguiente_id}
              accessibilityLabel="Lección siguiente"
              style={[styles.flecha, !leccion.siguiente_id && { opacity: 0.3 }]}>
              <Ionicons name="chevron-forward" size={22} color="#ffffff" />
            </Pressable>
          </View>
        </View>
      </>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <CabeceraPantalla
        titulo={leccion?.eje ?? 'Lección'}
        icono={leccion ? (ICONO_EJE[leccion.eje] ?? 'book-outline') : 'book-outline'}
        color={color}
      />
      {cuerpo}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three, paddingTop: Spacing.two, gap: Spacing.three },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  mensaje: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  titulo: { color: colors.text, fontSize: 24, fontWeight: '800', lineHeight: 30 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipTexto: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  // Contenido de la lección en modo oscuro, como la Biblioteca
  tarjetaClara: { backgroundColor: colors.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: colors.border },
  seccion: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 6 },
  lista: { borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  item: { padding: 14, gap: 4 },
  itemBorde: { borderTopWidth: 1, borderTopColor: colors.border },
  itemTitulo: { color: colors.text, fontSize: 15, fontWeight: '700' },
  itemTexto: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  tipFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ejemploCabecera: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  practicar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: colors.surface,
    marginTop: 4,
  },
  practicarTexto: { fontSize: 15, fontWeight: '800' },
  barra: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 10,
    paddingHorizontal: Spacing.three,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  barraFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flecha: {
    width: 48,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  principal: { flex: 1, borderRadius: 14, overflow: 'hidden' },
  principalFondo: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  principalTexto: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});
