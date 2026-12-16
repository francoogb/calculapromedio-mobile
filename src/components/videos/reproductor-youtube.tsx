import { createElement } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

/**
 * Video de YouTube dentro de la app, en 16:9. YouTube rechaza los embeds sin origen
 * (error 153), por eso el HTML se carga con `baseUrl` del sitio: así el iframe envía Referer.
 */
const ORIGEN = 'https://calculapromedio.cl';

const urlEmbed = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?playsinline=1&rel=0&modestbranding=1`;

export function ReproductorYoutube({ youtubeId }: { youtubeId: string }) {
  // Vista previa web de Expo: react-native-webview no existe en el navegador, se usa un iframe
  if (Platform.OS === 'web') {
    return (
      <View style={styles.marco}>
        {createElement('iframe', {
          src: urlEmbed(youtubeId),
          title: 'Video de la lección',
          allow: 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen',
          allowFullScreen: true,
          style: { border: 0, width: '100%', height: '100%' },
        })}
      </View>
    );
  }

  const html = `<!doctype html><html><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <style>html,body{margin:0;padding:0;height:100%;background:#000;overflow:hidden}iframe{border:0;width:100%;height:100%}</style>
    </head><body><iframe src="${urlEmbed(youtubeId)}" title="Video de la lección"
    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></body></html>`;

  return (
    <View style={styles.marco}>
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: ORIGEN }}
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        scrollEnabled={false}
        // El iframe carga libre; si la página entera intenta irse (logo de YouTube), se abre afuera
        onShouldStartLoadWithRequest={(req) => {
          const arriba = (req as { isTopFrame?: boolean }).isTopFrame !== false;
          if (!arriba || req.url.startsWith(ORIGEN) || req.url === 'about:blank') return true;
          void Linking.openURL(req.url);
          return false;
        }}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  marco: { width: '100%', aspectRatio: 16 / 9, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000000' },
  webview: { flex: 1, backgroundColor: '#000000' },
});
