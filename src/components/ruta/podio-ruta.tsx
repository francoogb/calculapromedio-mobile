import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import type { PuestoRuta } from '@/lib/teoria';

const METALES = [
  { luz: '#ffda86', sombra: '#76522d', base: '#423346', altura: 100 },
  { luz: '#d7e7fe', sombra: '#516781', base: '#29364e', altura: 76 },
  { luz: '#f5bb99', sombra: '#805640', base: '#403044', altura: 56 },
];

function Atril({ fila, animar }: { fila: PuestoRuta; animar: boolean }) {
  const metal = METALES[fila.puesto - 1] ?? METALES[2];
  const [entrada] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!animar) {
      entrada.setValue(1);
      return;
    }
    entrada.setValue(0);
    const animacion = Animated.timing(entrada, {
      toValue: 1, delay: (3 - fila.puesto) * 100, duration: 480,
      easing: Easing.out(Easing.cubic), useNativeDriver: true,
    });
    animacion.start();
    return () => animacion.stop();
  }, [animar, entrada, fila.puesto]);

  return (
    <Animated.View accessible accessibilityLabel={`Puesto ${fila.puesto}, ${fila.es_tu ? 'tú' : fila.nombre}, ${fila.puntos} lecciones completadas`}
      style={[styles.atril, { opacity: entrada, transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }]}>
      <View style={[styles.medalla, { borderColor: metal.luz, backgroundColor: metal.base }]}>
        <Ionicons name={fila.puesto === 1 ? 'trophy' : 'medal'} size={25} color={metal.luz} />
      </View>
      <Text style={styles.nombre}>{fila.es_tu ? 'Tú' : fila.nombre}</Text>
      <Text style={styles.cuenta}>{fila.puntos} {fila.puntos === 1 ? 'lección' : 'lecciones'}</Text>
      <LinearGradient colors={[metal.sombra, metal.base]} style={[styles.pedestal, { minHeight: metal.altura, borderTopColor: metal.luz }]}>
        <Text style={[styles.numero, { color: metal.luz }]}>{fila.puesto}°</Text>
      </LinearGradient>
    </Animated.View>
  );
}

export function PodioRuta({ filas }: { filas: PuestoRuta[] }) {
  const [animar, setAnimar] = useState(false);
  useEffect(() => {
    let activo = true;
    AccessibilityInfo.isReduceMotionEnabled().then(reducido => { if (activo) setAnimar(!reducido); });
    const evento = AccessibilityInfo.addEventListener('reduceMotionChanged', reducido => setAnimar(!reducido));
    return () => { activo = false; evento.remove(); };
  }, []);
  const lideres = filas.slice(0, 3);
  const orden = lideres.length === 3 && lideres[0].puesto !== lideres[1].puesto
    ? [lideres[1], lideres[0], lideres[2]] : lideres;
  return (
    <View style={styles.panel}>
      <Text style={styles.titulo}>Lecciones completadas</Text>
      <Text style={styles.descripcion}>Cada lección de la ruta cuenta una vez, en cualquier eje.</Text>
      {orden.length ? (
        <View style={styles.escenario}>
          {orden.map((fila, i) => <Atril key={i} fila={fila} animar={animar} />)}
        </View>
      ) : (
        <View style={styles.vacio}>
          <Ionicons name="flag-outline" size={32} color="#d5c3ff" />
          <Text style={styles.descripcion}>Completa la primera lección para abrir el podio.</Text>
        </View>
      )}
      {filas.slice(3).map((fila, i) => (
        <View key={i} style={[styles.fila, fila.es_tu && styles.propia]}>
          <Text style={styles.puesto}>{fila.puesto}°</Text>
          <Text style={styles.participante}>{fila.es_tu ? 'Tú' : fila.nombre}</Text>
          <Text style={styles.cuenta}>{fila.puntos} {fila.puntos === 1 ? 'lección' : 'lecciones'}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 24, paddingHorizontal: 12, gap: 8, borderRadius: 20,
    backgroundColor: 'rgba(19,23,45,0.86)', borderWidth: 1, borderColor: '#464063' },
  titulo: { color: '#f4efff', fontWeight: '800', fontSize: 21, textAlign: 'center' },
  descripcion: { color: '#c8cce1', fontSize: 14, textAlign: 'center', lineHeight: 21 },
  escenario: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 6, marginTop: 20 },
  atril: { flex: 1, maxWidth: 160, alignItems: 'center', gap: 5 },
  medalla: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  nombre: { color: '#f6f5ff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  cuenta: { color: '#cbd2e9', fontSize: 13, textAlign: 'center' },
  pedestal: { width: '100%', marginTop: 4, alignItems: 'center', justifyContent: 'center',
    borderTopWidth: 3, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  numero: { fontSize: 30, fontWeight: '800' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#44405e' },
  propia: { backgroundColor: '#352e53', borderRadius: 10 },
  puesto: { minWidth: 30, color: '#cbbcf6', fontWeight: '700' },
  participante: { flex: 1, color: '#edf0fb', fontWeight: '600' },
  vacio: { alignItems: 'center', gap: 12, paddingVertical: 22 },
});
