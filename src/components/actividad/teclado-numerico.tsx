import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;

type Props = {
  valor: string;
  onCambio: (nuevo: string) => void;
  onConfirmar: () => void;
  deshabilitado?: boolean;
  puedeConfirmar?: boolean;
  /** Muestra botón de signo negativo (−) para ejercicios con enteros o álgebra. */
  permitirNegativo?: boolean;
};

/**
 * Teclado numérico integrado (tema oscuro) reutilizable para todas las actividades con respuesta
 * escrita: evita que el teclado del sistema tape el enunciado o la gráfica en el celular.
 */
export function TecladoNumerico({
  valor,
  onCambio,
  onConfirmar,
  deshabilitado = false,
  puedeConfirmar = false,
  permitirNegativo = true,
}: Props) {
  const agregar = (digito: string) => {
    if (deshabilitado || valor.length >= 8) return;
    onCambio(valor + digito);
  };

  const borrar = () => {
    if (deshabilitado || valor.length === 0) return;
    onCambio(valor.slice(0, -1));
  };

  const alternarSigno = () => {
    if (deshabilitado) return;
    if (valor.startsWith('-')) onCambio(valor.slice(1));
    else onCambio('-' + valor);
  };

  const filas = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
  ];

  return (
    <View style={[styles.caja, deshabilitado && { opacity: 0.5 }]}>
      {filas.map((fila, idx) => (
        <View key={idx} style={styles.fila}>
          {fila.map((d) => (
            <Pressable
              key={d}
              disabled={deshabilitado}
              onPress={() => agregar(d)}
              style={({ pressed }) => [styles.tecla, pressed && styles.teclaActiva]}>
              <Text style={styles.teclaTexto}>{d}</Text>
            </Pressable>
          ))}
        </View>
      ))}

      <View style={styles.fila}>
        {permitirNegativo ? (
          <Pressable
            disabled={deshabilitado}
            onPress={alternarSigno}
            accessibilityLabel="Cambiar signo"
            style={({ pressed }) => [styles.tecla, styles.teclaSecundaria, pressed && styles.teclaActiva]}>
            <Text style={styles.teclaTexto}>±</Text>
          </Pressable>
        ) : (
          <Pressable
            disabled={deshabilitado}
            onPress={borrar}
            accessibilityLabel="Borrar"
            style={({ pressed }) => [styles.tecla, styles.teclaSecundaria, pressed && styles.teclaActiva]}>
            <Ionicons name="backspace-outline" size={22} color="#e2e8f0" />
          </Pressable>
        )}

        <Pressable
          disabled={deshabilitado}
          onPress={() => agregar('0')}
          style={({ pressed }) => [styles.tecla, pressed && styles.teclaActiva]}>
          <Text style={styles.teclaTexto}>0</Text>
        </Pressable>

        {permitirNegativo ? (
          <Pressable
            disabled={deshabilitado}
            onPress={borrar}
            accessibilityLabel="Borrar"
            style={({ pressed }) => [styles.tecla, styles.teclaSecundaria, pressed && styles.teclaActiva]}>
            <Ionicons name="backspace-outline" size={22} color="#e2e8f0" />
          </Pressable>
        ) : (
          <Pressable
            disabled={deshabilitado || !puedeConfirmar}
            onPress={onConfirmar}
            accessibilityLabel="Comprobar respuesta"
            style={({ pressed }) => [
              styles.tecla,
              styles.teclaConfirmar,
              (!puedeConfirmar || deshabilitado) && { opacity: 0.4 },
              pressed && { opacity: 0.85 },
            ]}>
            <Ionicons name="checkmark" size={24} color="#ffffff" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  caja: {
    gap: 8,
    padding: 10,
    borderRadius: 18,
    backgroundColor: 'rgba(15,20,44,0.85)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  fila: { flexDirection: 'row', gap: 8 },
  tecla: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  teclaSecundaria: { backgroundColor: 'rgba(99,102,241,0.14)' },
  teclaConfirmar: { backgroundColor: '#6366f1', borderColor: '#818cf8' },
  teclaActiva: { backgroundColor: 'rgba(139,92,246,0.28)' },
  teclaTexto: { color: '#ffffff', fontSize: 21, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
