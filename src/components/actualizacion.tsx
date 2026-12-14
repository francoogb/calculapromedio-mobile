import * as Updates from 'expo-updates';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;

/**
 * Actualizaciones remotas (EAS Update). Al abrir la app revisa si hay una versión nueva del
 * código; si la hay, la descarga mostrando «Actualizando…» y reinicia la app para aplicarla.
 * No hace nada en desarrollo ni en builds sin actualizaciones habilitadas.
 */
export function Actualizacion() {
  const { isUpdateAvailable, isUpdatePending, isDownloading } = Updates.useUpdates();

  // En cuanto hay una versión disponible se descarga; al quedar lista, se reinicia
  useEffect(() => {
    if (!Updates.isEnabled) return;
    if (isUpdateAvailable && !isUpdatePending && !isDownloading) {
      Updates.fetchUpdateAsync().catch(() => {});
    }
  }, [isUpdateAvailable, isUpdatePending, isDownloading]);

  useEffect(() => {
    if (isUpdatePending) Updates.reloadAsync().catch(() => {});
  }, [isUpdatePending]);

  if (!Updates.isEnabled || !(isDownloading || isUpdatePending)) return null;

  return (
    <View style={styles.fondo} pointerEvents="auto" accessibilityViewIsModal>
      <ActivityIndicator size="large" color="#a78bfa" />
      <Text style={styles.texto}>Actualizando…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: 'rgba(7,11,26,0.94)',
  },
  texto: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
