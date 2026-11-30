import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import type { PasoActividad } from '@/lib/actividades';

type Escena = NonNullable<PasoActividad['escenaOperacion']>;
const entrada = FadeInDown.duration(280).reduceMotion(ReduceMotion.System);

function Modelo({ tipo, paso }: { tipo: Escena['modelo']; paso: number }) {
  if (!tipo) return null;
  if (tipo === 'entradas') return (
    <View style={styles.tira}>
      {Array.from({ length: paso === 0 ? 3 : 1 }, (_, i) => (
        <Animated.View key={i} entering={FadeInDown.delay(i * 90).duration(260).reduceMotion(ReduceMotion.System)} style={styles.boleto}>
          <Ionicons name="ticket-outline" size={18} color="#e9cd98" />
          <Text style={styles.precio}>{paso === 0 ? '$2.000' : '$6.000'}</Text>
        </Animated.View>
      ))}
    </View>
  );
  const filas = tipo === 'raiz' ? 6 : tipo === 'cuadrado' ? 3 : tipo === 'grupos' ? 2 : 1;
  const columnas = tipo === 'raiz' ? 6 : tipo === 'cuadrado' ? 3 : tipo === 'grupos' ? 7 : 4;
  return (
    <View style={styles.matriz}>
      {Array.from({ length: filas }, (_, y) => (
        <Animated.View key={y} entering={FadeInDown.delay(y * 65).duration(240).reduceMotion(ReduceMotion.System)} style={styles.renglon}>
          {Array.from({ length: columnas }, (_, x) => {
            const adicional = tipo === 'cuartos' && x === 3;
            const acento = adicional ? paso > 0 : (tipo === 'raiz' && y === 0) || (tipo === 'grupos' && y === 1);
            return <View key={x} style={[styles.ficha, tipo === 'cuartos' && styles.cuarto,
              tipo === 'raiz' && styles.casilla, acento && styles.celeste, adicional && !paso && styles.vacia]} />;
          })}
        </Animated.View>
      ))}
      {tipo === 'cuadrado' && paso > 0 && <Animated.View entering={entrada} style={[styles.ficha, styles.celeste]} />}
    </View>
  );
}

export function LaboratorioOperacion({ escena }: { escena: Escena }) {
  const [indice, setIndice] = useState(0);
  const cuadro = escena.cuadros[indice];
  const ultimo = indice === escena.cuadros.length - 1;
  return (
    <View style={styles.panel}>
      <Animated.View key={indice} entering={entrada} accessibilityLiveRegion="polite" style={styles.cuadro}>
        <Text style={styles.expresion}>{cuadro.antes}<Text style={styles.foco}>{cuadro.foco}</Text>{cuadro.despues}</Text>
        <Modelo tipo={escena.modelo} paso={indice} />
        <Text style={styles.pista}>{cuadro.pista}</Text>
      </Animated.View>
      <View style={styles.controles}>
        <Text style={styles.contador}>{indice + 1} / {escena.cuadros.length}</Text>
        <Pressable accessibilityRole="button" onPress={() => setIndice(ultimo ? 0 : indice + 1)} style={styles.boton}>
          <Ionicons name={ultimo ? 'refresh' : 'play'} size={15} color="#dfd6ff" />
          <Text style={styles.etiqueta}>{ultimo ? 'Volver a explorar' : 'Ver el siguiente paso'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#1a2035', borderRadius: 16, borderWidth: 1, borderColor: '#424463', padding: 14, gap: 10 },
  cuadro: { gap: 12 },
  expresion: { color: '#e6e9f6', fontSize: 22, fontWeight: '700' },
  foco: { color: '#ceb9ff', textDecorationLine: 'underline' },
  pista: { color: '#cbd5e1', fontSize: 15, lineHeight: 21 },
  controles: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  boton: { flexShrink: 1, minHeight: 44, paddingHorizontal: 12, backgroundColor: '#393254', borderRadius: 10, flexDirection: 'row', gap: 6, alignItems: 'center' },
  etiqueta: { flexShrink: 1, fontWeight: '700', color: '#e5dfff' },
  contador: { color: '#bcc6dd' },
  matriz: { gap: 3 },
  renglon: { flexDirection: 'row', gap: 3 },
  ficha: { height: 14, width: 14, borderRadius: 3, backgroundColor: '#a78bfa' },
  cuarto: { width: 32, height: 20 },
  casilla: { width: 9, height: 9 },
  celeste: { backgroundColor: '#67dbea' },
  vacia: { backgroundColor: '#39445e', borderWidth: 1, borderColor: '#73829c' },
  tira: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  boleto: { padding: 6, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#37313d', borderRadius: 6 },
  precio: { color: '#f9e4ba', fontWeight: '700' },
});
