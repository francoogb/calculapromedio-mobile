import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { RequiereCuenta } from '@/components/banco/requiere-cuenta';
import { Colors, ContenidoCentrado, Spacing } from '@/constants/theme';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { colorTema, ejeCorto, signoTema } from '@/lib/signos-tema';
import { cargarMazos, type Mazo, type ResumenTarjetas } from '@/lib/tarjetas';

const colors = Colors.dark;
const AMARILLO = '#fbbf24';
/** Mazos que se muestran antes de «Ver todos». */
const VISIBLES = 6;

export default function TarjetasScreen() {
  const { usuario, cargando } = useSesion();
  if (!cargando && !usuario) return <RequiereCuenta mensaje="Inicia sesión para repasar tus flashcards, guardar favoritas y continuar donde quedaste." />;
  if (!usuario) return null;
  return <Tarjetas />;
}

/** Anillo de progreso: porcentaje de tarjetas ya vistas. */
function Anillo({ porcentaje }: { porcentaje: number }) {
  const radio = 15;
  const largo = 2 * Math.PI * radio;
  return (
    <Svg width={40} height={40} viewBox="0 0 40 40">
      <Circle cx={20} cy={20} r={radio} stroke="rgba(255,255,255,0.12)" strokeWidth={5} fill="none" />
      <Circle
        cx={20}
        cy={20}
        r={radio}
        stroke="#a78bfa"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${(largo * porcentaje) / 100} ${largo}`}
        transform="rotate(-90 20 20)"
      />
    </Svg>
  );
}

/** Ilustración de la portada: mazo de tarjetas con «x²» y destellos. */
function MazoIlustrado() {
  return (
    <View pointerEvents="none" style={styles.ilustracion}>
      <View style={[styles.naipe, { backgroundColor: '#6d3df0', transform: [{ rotate: '16deg' }, { translateX: 10 }, { translateY: 8 }] }]} />
      <View style={[styles.naipe, { backgroundColor: '#a78bfa', transform: [{ rotate: '8deg' }, { translateX: 4 }, { translateY: 3 }] }]} />
      <View style={[styles.naipe, styles.naipeFrente, { transform: [{ rotate: '-7deg' }] }]}>
        <Text style={styles.naipeTexto}>x²</Text>
        <View style={styles.naipeLinea} />
      </View>
      <View style={[styles.destello, { top: 2, right: 26, transform: [{ rotate: '-20deg' }] }]} />
      <View style={[styles.destello, { top: 6, right: 8, transform: [{ rotate: '25deg' }] }]} />
      <View style={[styles.destello, { top: 22, right: 0, width: 5, height: 14, transform: [{ rotate: '60deg' }] }]} />
    </View>
  );
}

function Tarjetas() {
  const insets = useSafeAreaInsets();
  const [datos, setDatos] = useState<{ resumen: ResumenTarjetas; mazos: Mazo[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verTodos, setVerTodos] = useState(false);

  // Se recarga al volver de estudiar para reflejar lo repasado
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      cargarMazos()
        .then((r) => {
          if (!activo) return;
          setDatos(r);
          setError(null);
        })
        .catch((e) => activo && setError(e instanceof ApiError ? e.message : 'No pudimos cargar tus flashcards.'));
      return () => {
        activo = false;
      };
    }, [])
  );

  const estudiar = (params: { leccion?: string; favoritas?: string } = {}) =>
    router.push({ pathname: '/tarjetas/sesion', params });

  let cuerpo;
  if (error && !datos) {
    cuerpo = (
      <View style={styles.centro}>
        <Text style={styles.mensaje}>{error}</Text>
      </View>
    );
  } else if (!datos) {
    cuerpo = (
      <View style={styles.centro}>
        <ActivityIndicator color="#a78bfa" />
      </View>
    );
  } else {
    const { resumen, mazos } = datos;
    const hoy = resumen.vencidas + resumen.nuevas_hoy;
    const lista = verTodos ? mazos : mazos.slice(0, VISIBLES);
    const vistas = resumen.total > 0 ? Math.round(((resumen.total - mazos.reduce((s, m) => s + m.nuevas, 0)) / resumen.total) * 100) : 0;

    const usados = new Set<string>();
    cuerpo = (
      <ScrollView
        contentContainerStyle={[styles.scroll, ContenidoCentrado, { paddingBottom: insets.bottom + Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        {/* Portada */}
        <LinearGradient colors={['#1a1c4d', '#232358', '#171b45']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <MazoIlustrado />
          <View style={styles.heroTexto}>
            <Text style={styles.heroTitulo}>Refuerza tus</Text>
            <Text style={[styles.heroTitulo, { color: '#b78bfa' }]}>conceptos clave</Text>
            <Text style={styles.heroSub}>
              {hoy > 0
                ? `${hoy} ${hoy === 1 ? 'tarjeta' : 'tarjetas'} para repasar hoy.`
                : 'Estás al día. Vuelve mañana.'}
            </Text>
          </View>
          {hoy > 0 && (
            <Pressable onPress={() => estudiar()} style={styles.boton}>
              <LinearGradient
                colors={['#7c3aed', '#4f46e5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.botonFondo}>
                <Text style={styles.botonTexto}>Estudiar ahora</Text>
                <Ionicons name="arrow-forward" size={18} color="#ffffff" />
              </LinearGradient>
            </Pressable>
          )}
        </LinearGradient>

        {/* Tres cifras */}
        <View style={styles.datos}>
          <View style={styles.dato}>
            <View style={styles.datoIcono}>
              <Ionicons name="albums" size={26} color="#a78bfa" />
            </View>
            <View>
              <Text style={styles.datoValor}>{mazos.length}</Text>
              <Text style={styles.datoEtiqueta}>Mazos</Text>
            </View>
          </View>
          <View style={styles.dato}>
            <View style={styles.datoIcono}>
              <Anillo porcentaje={vistas} />
            </View>
            <View>
              <Text style={styles.datoValor}>{vistas}%</Text>
              <Text style={styles.datoEtiqueta}>Progreso</Text>
            </View>
          </View>
          <View style={styles.dato}>
            <View style={styles.datoIcono}>
              <Ionicons name="flash" size={28} color={AMARILLO} />
            </View>
            <View>
              <Text style={styles.datoValor}>{hoy}</Text>
              <Text style={styles.datoEtiqueta}>Hoy</Text>
            </View>
          </View>
        </View>

        {/* Mazos */}
        <View style={styles.seccionFila}>
          <Text style={styles.seccion}>Mazos por tema</Text>
          {mazos.length > VISIBLES && (
            <Pressable onPress={() => setVerTodos((v) => !v)} hitSlop={8} style={styles.verTodos}>
              <Text style={styles.verTodosTexto}>{verTodos ? 'Ver menos' : 'Ver todos'}</Text>
              <Ionicons name={verTodos ? 'chevron-up' : 'chevron-forward'} size={14} color="#a78bfa" />
            </Pressable>
          )}
        </View>

        <View style={styles.lista}>
          {lista.map((m, indice) => {
            const signo = signoTema(m.titulo);
            const marca = signo && !usados.has(signo) ? signo : String(indice + 1).padStart(2, '0');
            usados.add(marca);
            const color = colorTema(mazos.indexOf(m));
            const pendientes = m.vencidas + m.nuevas;
            const avance = m.total > 0 ? Math.round(((m.total - m.nuevas) / m.total) * 100) : 0;
            return (
              <Pressable
                key={m.leccion_id}
                accessibilityRole="button"
                accessibilityLabel={`${m.titulo}, ${m.total} tarjetas, ${pendientes} pendientes, ${avance}% visto`}
                onPress={() => estudiar({ leccion: String(m.leccion_id) })}
                style={({ pressed }) => [styles.fila, { borderColor: color.base + '55' }, pressed && { opacity: 0.85 }]}>
                <LinearGradient
                  colors={[color.base + '30', color.base + '0d']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
                <LinearGradient colors={[color.claro, color.base]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.icono}>
                  <Text style={styles.glifo} adjustsFontSizeToFit numberOfLines={1}>
                    {marca}
                  </Text>
                </LinearGradient>
                <View style={styles.cuerpo}>
                  <Text style={styles.nombre} numberOfLines={2}>
                    {m.titulo}
                  </Text>
                  <View style={styles.meta}>
                    <View style={[styles.pastilla, { backgroundColor: color.base + '40' }]}>
                      <Text style={[styles.pastillaTexto, { color: color.claro }]}>{ejeCorto(m.eje)}</Text>
                    </View>
                    <View style={styles.cantidadFila}>
                      <Ionicons name="albums-outline" size={15} color={colors.textSecondary} />
                      <Text style={styles.cantidad}>{m.total} tarjetas</Text>
                    </View>
                  </View>
                  <View style={styles.avanceFila}>
                    <View style={styles.barraFondo}>
                      <LinearGradient
                        colors={[color.claro, color.base]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[styles.barraRelleno, { width: `${Math.max(avance, 6)}%` }]}
                      />
                    </View>
                    <Text style={styles.porcentaje}>
                      {pendientes > 0 ? `${pendientes} por ver` : 'Al día'} · {avance}%
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={color.claro} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.cabecera, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.cabeceraBtn, { opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name="arrow-back" size={22} color="#ffffff" />
        </Pressable>
        <View style={styles.cabeceraTitulo}>
          <Ionicons name="book" size={26} color="#a78bfa" />
          <Text style={styles.cabeceraTexto}>Flashcards</Text>
        </View>
        <Pressable
          onPress={() => estudiar({ favoritas: '1' })}
          hitSlop={10}
          accessibilityLabel="Ver favoritas"
          style={({ pressed }) => [styles.cabeceraBtn, { opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name={datos && datos.resumen.favoritas > 0 ? 'star' : 'star-outline'} size={20} color={datos && datos.resumen.favoritas > 0 ? AMARILLO : '#ffffff'} />
        </Pressable>
      </View>
      {cuerpo}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.three, paddingTop: Spacing.two, gap: Spacing.three },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
  mensaje: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    gap: 8,
  },
  cabeceraBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(139,128,230,0.25)',
  },
  cabeceraTitulo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  cabeceraTexto: { color: '#ffffff', fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },

  hero: {
    overflow: 'hidden',
    padding: 20,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(139,128,230,0.35)',
    minHeight: 190,
  },
  heroTexto: { maxWidth: '62%', gap: 2 },
  heroTitulo: { color: '#ffffff', fontSize: 27, fontWeight: '800', letterSpacing: -0.8, lineHeight: 33 },
  heroSub: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, marginTop: 8 },
  boton: { borderRadius: 24, overflow: 'hidden', alignSelf: 'flex-start', marginTop: 16 },
  botonFondo: { minHeight: 46, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  botonTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  ilustracion: { position: 'absolute', right: 16, top: 26, width: 112, height: 112 },
  naipe: {
    position: 'absolute',
    left: 4,
    top: 10,
    width: 92,
    height: 84,
    borderRadius: 16,
  },
  naipeFrente: {
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7c3aed',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  naipeTexto: { color: '#7c3aed', fontSize: 34, fontWeight: '800' },
  naipeLinea: { width: 46, height: 4, borderRadius: 2, backgroundColor: '#c4b5fd', marginTop: 4 },
  destello: { position: 'absolute', width: 5, height: 12, borderRadius: 3, backgroundColor: AMARILLO },

  datos: { flexDirection: 'row', gap: 8 },
  dato: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(139,128,230,0.22)',
  },
  datoIcono: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  datoValor: { color: '#ffffff', fontSize: 21, fontWeight: '800', lineHeight: 25 },
  datoEtiqueta: { color: colors.textSecondary, fontSize: 12.5 },

  seccionFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  seccion: { color: '#ffffff', fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  verTodos: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verTodosTexto: { color: '#a78bfa', fontSize: 13, fontWeight: '700' },
  lista: { gap: 12 },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    paddingRight: 12,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    overflow: 'hidden',
  },
  icono: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  glifo: { color: '#ffffff', fontSize: 22, fontWeight: '800' },
  cuerpo: { flex: 1, gap: 6 },
  nombre: { color: '#ffffff', fontSize: 17, fontWeight: '800' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  pastilla: { paddingHorizontal: 12, paddingVertical: 3, borderRadius: 12 },
  pastillaTexto: { fontSize: 13, fontWeight: '700' },
  cantidadFila: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cantidad: { color: colors.textSecondary, fontSize: 13.5 },
  avanceFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barraFondo: { flex: 1, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.10)', overflow: 'hidden' },
  barraRelleno: { height: 7, borderRadius: 4 },
  porcentaje: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
});
