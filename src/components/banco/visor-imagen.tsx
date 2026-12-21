import Ionicons from '@expo/vector-icons/Ionicons';
import { createElement } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

/**
 * Visor a pantalla completa de una imagen o gráfico (SVG) del banco: se abre al tocar la imagen en
 * `HtmlWebView` y deja acercar con los dedos (hasta 5×) y moverse por la imagen.
 */

const documento = (html: string) => `<!doctype html><html><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=5, user-scalable=yes">
  <style>
    html, body { margin: 0; min-height: 100%; background: #020617; }
    body { display: flex; align-items: center; justify-content: center; padding: 12px; box-sizing: border-box; min-height: 100vh; }
    .lienzo { background: #ffffff; border-radius: 12px; padding: 10px; width: 100%; box-sizing: border-box; }
    svg, img { display: block; width: 100%; height: auto; margin: 0 auto; }
  </style></head><body><div class="lienzo">${html}</div></body></html>`;

export function VisorImagen({ html, onCerrar }: { html: string | null; onCerrar: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={html !== null} animationType="fade" onRequestClose={onCerrar} statusBarTranslucent>
      <View style={styles.fondo}>
        <View style={[styles.barra, { paddingTop: insets.top + 8 }]}>
          <Text style={styles.ayuda}>{Platform.OS === 'web' ? 'Imagen ampliada' : 'Pellizca para acercar · arrastra para moverte'}</Text>
          <Pressable onPress={onCerrar} accessibilityRole="button" accessibilityLabel="Cerrar imagen" hitSlop={10} style={styles.cerrar}>
            <Ionicons name="close" size={24} color="#ffffff" />
          </Pressable>
        </View>
        {html !== null &&
          (Platform.OS === 'web' ? (
            <View style={{ flex: 1 }}>
              {createElement('iframe', {
                srcDoc: documento(html),
                sandbox: 'allow-same-origin',
                style: { border: 0, width: '100%', height: '100%', background: '#020617' },
              })}
            </View>
          ) : (
            <WebView
              originWhitelist={['*']}
              source={{ html: documento(html) }}
              scalesPageToFit
              setBuiltInZoomControls
              setDisplayZoomControls={false}
              bounces={false}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              onShouldStartLoadWithRequest={(req) => !/^https?:/i.test(req.url)}
              style={styles.webview}
            />
          ))}
        <View style={{ height: insets.bottom }} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#020617' },
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  ayuda: { flex: 1, color: '#94a3b8', fontSize: 13, fontWeight: '700' },
  cerrar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  webview: { flex: 1, backgroundColor: '#020617' },
});
