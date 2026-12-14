import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ReduceMotion, ZoomIn } from 'react-native-reanimated';

import { Colors } from '@/constants/theme';

/**
 * Piezas visuales compartidas por las escenas manipulables (`tipo: 'escena'`): tarjeta con
 * degradado, botón con el degradado de marca, aviso de resultado y control de − / +.
 */

const colors = Colors.dark;

export type PropsEscenaPaso = {
  acertado: boolean;
  onError: (mensaje: string) => void;
  onCompletado: () => void;
};

/** Contenedor de cada escena: degradado suave y borde que se vuelve verde al lograrlo. */
export function Tarjeta({ logrado, children }: { logrado: boolean; children: ReactNode }) {
  return (
    <LinearGradient
      colors={['#1b2440', '#0f172a']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.card, logrado && styles.cardOk]}>
      {children}
    </LinearGradient>
  );
}

/** Etiqueta «Simulación educativa» que exige la guía didáctica para montos ficticios. */
export function EtiquetaSimulacion({ texto }: { texto: string }) {
  return (
    <View style={styles.simulacion}>
      <Ionicons name="flask-outline" size={13} color="#c4b5fd" />
      <Text style={styles.simulacionTxt}>{texto}</Text>
    </View>
  );
}

/** Botón principal con el degradado de marca y respuesta al presionar. */
export function BotonMarca({
  texto,
  icono,
  onPress,
  deshabilitado = false,
  compacto = false,
  accesible,
}: {
  texto: string;
  icono?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  deshabilitado?: boolean;
  compacto?: boolean;
  accesible?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accesible ?? texto}
      disabled={deshabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        styles.botonMarca,
        compacto && styles.botonMarcaCompacto,
        { transform: [{ scale: pressed ? 0.97 : 1 }], opacity: deshabilitado ? 0.45 : 1 },
      ]}>
      <LinearGradient
        colors={deshabilitado ? ['#334155', '#1e293b'] : ['#7c3aed', '#4f46e5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.botonMarcaFondo}>
        {icono && <Ionicons name={icono} size={compacto ? 22 : 18} color="#ffffff" />}
        {texto ? <Text style={styles.botonMarcaTxt}>{texto}</Text> : null}
      </LinearGradient>
    </Pressable>
  );
}

/** Aviso verde que aparece al completar la escena. */
export function Resultado({ texto }: { texto: string }) {
  return (
    <Animated.View entering={ZoomIn.duration(240).reduceMotion(ReduceMotion.System)} style={styles.resultado}>
      <Ionicons name="checkmark-circle" size={20} color="#4ade80" />
      <Text style={styles.resultadoTxt}>{texto}</Text>
    </Animated.View>
  );
}

/** Control − valor + con botones de marca (48 px) y valor grande al centro. */
export function Stepper({
  etiqueta,
  valor,
  color,
  nota,
  onMenos,
  onMas,
  menosDeshabilitado = false,
  masDeshabilitado = false,
  accesibleMenos,
  accesibleMas,
}: {
  etiqueta: string;
  valor: string;
  color: string;
  nota?: string;
  onMenos: () => void;
  onMas: () => void;
  menosDeshabilitado?: boolean;
  masDeshabilitado?: boolean;
  accesibleMenos: string;
  accesibleMas: string;
}) {
  return (
    <View style={styles.stepper}>
      <BotonMarca texto="" icono="remove" compacto accesible={accesibleMenos} deshabilitado={menosDeshabilitado} onPress={onMenos} />
      <View style={styles.stepValor}>
        <Text style={styles.stepEtiqueta}>{etiqueta}</Text>
        <Text style={[styles.stepNumero, { color }]}>{valor}</Text>
        {nota ? <Text style={styles.stepNota}>{nota}</Text> : null}
      </View>
      <BotonMarca texto="" icono="add" compacto accesible={accesibleMas} deshabilitado={masDeshabilitado} onPress={onMas} />
    </View>
  );
}

/** Dos o tres opciones excluyentes (control segmentado). `vertical` las apila, para textos largos. */
export function Segmentado({
  opciones,
  elegida,
  onElegir,
  color,
  vertical = false,
}: {
  opciones: string[];
  elegida: number | null;
  onElegir: (i: number) => void;
  color: string;
  vertical?: boolean;
}) {
  return (
    <View style={[styles.segmentado, vertical && styles.segmentadoVertical]}>
      {opciones.map((o, i) => {
        const sel = elegida === i;
        return (
          <Pressable
            key={o}
            onPress={() => onElegir(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: sel }}
            style={({ pressed }) => [
              styles.segmento,
              sel && { borderColor: color, backgroundColor: `${color}22` },
              { transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}>
            <Text style={[styles.segmentoTxt, sel && { color: '#ffffff' }]}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: 20,
    padding: 14,
    gap: 12,
    borderWidth: 1.3,
    borderColor: '#2A3550',
  },
  cardOk: { borderColor: 'rgba(74,222,128,0.6)' },
  simulacion: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(139,92,246,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.35)',
  },
  simulacionTxt: { color: '#ddd6fe', fontSize: 12, fontWeight: '800' },
  botonMarca: { borderRadius: 14, overflow: 'hidden' },
  botonMarcaCompacto: { minWidth: 52 },
  botonMarcaFondo: {
    minHeight: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  botonMarcaTxt: { color: '#ffffff', fontSize: 15.5, fontWeight: '900' },
  resultado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(74,222,128,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.45)',
  },
  resultadoTxt: { flexShrink: 1, color: '#bbf7d0', fontSize: 15, fontWeight: '900', textAlign: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepValor: { flex: 1, alignItems: 'center', gap: 1 },
  stepEtiqueta: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  stepNumero: { fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
  stepNota: { color: colors.textMuted, fontSize: 11 },
  segmentado: { flexDirection: 'row', gap: 8 },
  segmentadoVertical: { flexDirection: 'column' },
  segmento: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: '#0B1020',
  },
  segmentoTxt: { color: colors.textSecondary, fontSize: 13.5, fontWeight: '800', textAlign: 'center' },
});
