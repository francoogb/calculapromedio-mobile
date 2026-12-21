import { createElement, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { VisorImagen } from '@/components/banco/visor-imagen';

/**
 * Muestra el HTML del banco (enunciados y soluciones: tablas, SVG, exponentes) sobre una
 * tarjeta clara y con la altura ajustada al contenido, para que la pantalla haga el scroll.
 */

const CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: transparent; }
  body { font-family: -apple-system, Roboto, 'Segoe UI', sans-serif; font-size: 16px; line-height: 1.55;
         color: #0f172a; word-wrap: break-word; overflow-wrap: anywhere; }
  p { margin: 0 0 10px; }
  p:last-child { margin-bottom: 0; }
  strong { font-weight: 700; }
  sup, sub { font-size: 0.75em; line-height: 0; }
  svg, img { max-width: 100%; height: auto; display: block; margin: 10px auto; }
  ul, ol { padding-left: 22px; margin: 6px 0 10px; }
  li { margin-bottom: 4px; }
  table { border-collapse: collapse; width: 100%; margin: 10px 0; font-size: 0.95em; }
  th, td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: center; }
  th { background: #f1f5f9; }
  .q-ask { margin: 14px 0 0; padding: 10px 14px; border-radius: 10px; background: #f3e8ff;
           color: #3b0764; font-weight: 700; }
  blockquote { margin: 12px 0; padding: 8px 14px; background: #f8fafc; border-radius: 6px; }
  .ampliable { cursor: zoom-in; }
  img.ampliable { max-height: none !important; height: auto !important; }
  /* Texto discreto; gris medio que se lee sobre fondo claro y oscuro (los temas no lo pisan) */
  .ampliar { display: flex; width: fit-content; align-items: center; justify-content: center; gap: 5px;
             margin: 10px auto 14px; background: none !important; font-size: 12px; font-weight: 600; cursor: zoom-in; }
  .ampliar, .ampliar span { color: #94a3b8 !important; }
  .ampliar svg { display: inline; width: 14px; height: 14px; margin: 0; padding: 0; border-radius: 0;
                 background: none !important; }
`;

/** Tema oscuro: las soluciones traen estilos pensados para fondo blanco, se corrigen aquí. */
const CSS_OSCURO = `
  body, p, span, li, td, th, blockquote, em, i, b, div, small, font, sup, sub, figcaption { color: #e2e8f0 !important; }
  strong, h1, h2, h3, h4, h5 { color: #ffffff !important; }
  svg *, svg text { color: initial !important; }
  p { margin: 0 0 14px !important; font-size: 15px !important; line-height: 1.6 !important; }
  th, td { border-color: #334155 !important; }
  th { background: #1e293b !important; }
  blockquote, [style*="background"]:not(svg, svg *, img) { background: rgba(255,255,255,0.07) !important; }
  [style*="border-left"] { border-left-color: #a78bfa !important; }
  blockquote, p[style*="background"] { border-radius: 8px !important; }
  svg, img { background: #ffffff; border-radius: 8px; padding: 6px; }
`;

const CSS_PREGUNTA = `
  body { color: #e2e8f0; }
  :where(p, span, div, li, strong, b, em, i, th, td, h1, h2, h3, h4, small, font, sup, sub):not(svg *) { color: inherit !important; }
  [style*="background"]:not(svg, svg *, img) { background-color: transparent !important; }
  th, td { border-color: #505975; }
  th, blockquote { background: #293149; }
  .q-ask { background: #30294b !important; color: #ede9fe !important; }
  svg, img { background-color: #f1f4fa; border-radius: 8px; }
`;

/** Avisa a React Native la altura real del contenido (también cuando cargan las imágenes). */
const MEDIR = `
  (function () {
    function medir() {
      var h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      window.ReactNativeWebView.postMessage(String(h));
    }
    window.addEventListener('load', medir);
    document.querySelectorAll('img').forEach(function (i) { i.addEventListener('load', medir); });
    new ResizeObserver(medir).observe(document.body);
    medir();
  })();
  true;
`;

/** Lupa de la etiqueta «Toca para ampliar». */
const LUPA =
  '<svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"/></svg>';

/**
 * Si la imagen vive en un contenedor flex en fila (p. ej. la pirámide de Operatoria combinada),
 * la etiqueta quedaría al lado y la aplastaría: el contenedor pasa a columna para que vaya debajo.
 */
function apilar(padre: HTMLElement | null) {
  if (!padre) return;
  const estilo = getComputedStyle(padre);
  if (estilo.display.includes('flex') && estilo.flexDirection.startsWith('row')) {
    padre.style.flexDirection = 'column';
    padre.style.alignItems = 'center';
  }
}

/**
 * Hace ampliables las imágenes y los gráficos (SVG de primer nivel, sin contar íconos chicos):
 * agrega «Toca para ampliar» bajo cada uno y, al tocarlos, avisa a React Native con su HTML.
 * Se usa igual en el WebView (script inyectado) y en el iframe de la vista web.
 */
function prepararAmpliables(doc: Document, enviar: (html: string) => void) {
  const lista = Array.from(doc.querySelectorAll('img, svg')).filter(
    (e) => !e.parentElement?.closest('svg') && !e.closest('.ampliar'),
  );
  lista.forEach((e) => {
    const r = e.getBoundingClientRect();
    if (r.width > 0 && r.width < 60) return;
    const html = e.tagName === 'IMG' ? `<img src="${(e as HTMLImageElement).src}" alt="">` : e.outerHTML;
    const etiqueta = doc.createElement('div');
    etiqueta.className = 'ampliar';
    etiqueta.innerHTML = `${LUPA}<span>Toca para ampliar</span>`;
    e.insertAdjacentElement('afterend', etiqueta);
    apilar(e.parentElement);
    e.classList.add('ampliable');
    e.addEventListener('click', () => enviar(html));
    etiqueta.addEventListener('click', () => enviar(html));
  });
}

/** Versión inyectable en el WebView (el código de la app no se puede pasar como texto en Hermes). */
const AMPLIAR = `
  (function () {
    var LUPA = ${JSON.stringify(LUPA)};
    var lista = [].slice.call(document.querySelectorAll('img, svg')).filter(function (e) {
      return !(e.parentElement && e.parentElement.closest('svg'));
    });
    lista.forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.width > 0 && r.width < 60) return;
      var html = e.tagName === 'IMG' ? '<img src="' + e.src + '" alt="">' : e.outerHTML;
      var enviar = function () { window.ReactNativeWebView.postMessage(JSON.stringify({ imagen: html })); };
      var etiqueta = document.createElement('div');
      etiqueta.className = 'ampliar';
      etiqueta.innerHTML = LUPA + '<span>Toca para ampliar</span>';
      e.insertAdjacentElement('afterend', etiqueta);
      var p = e.parentElement;
      if (p) {
        var cs = getComputedStyle(p);
        if (cs.display.indexOf('flex') >= 0 && cs.flexDirection.indexOf('row') === 0) {
          p.style.flexDirection = 'column';
          p.style.alignItems = 'center';
        }
      }
      e.classList.add('ampliable');
      e.addEventListener('click', enviar);
      etiqueta.addEventListener('click', enviar);
    });
  })();
`;

type Props = {
  html: string;
  /** SVG en línea que se muestra después del texto. */
  svg?: string | null;
  /** Imagen por URL que se muestra después del texto. */
  imagenUrl?: string | null;
  /** Altura inicial mientras se mide el contenido. */
  alturaMinima?: number;
  /** «oscuro» para mostrarlo sobre un panel oscuro (soluciones). */
  tema?: 'claro' | 'oscuro' | 'pregunta';
};

export function HtmlWebView({ html, svg, imagenUrl, alturaMinima = 60, tema = 'claro' }: Props) {
  const [altura, setAltura] = useState(alturaMinima);
  // HTML de la imagen abierta en el visor a pantalla completa
  const [ampliada, setAmpliada] = useState<string | null>(null);

  const documento = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
      <style>${CSS}${tema === 'pregunta' ? CSS_PREGUNTA : tema === 'oscuro' ? CSS_OSCURO : ''}</style></head><body>
      ${html}${svg ?? ''}${imagenUrl ? `<img src="${imagenUrl}" alt="">` : ''}
      </body></html>`,
    [html, svg, imagenUrl, tema]
  );

  const alMensaje = (e: WebViewMessageEvent) => {
    const dato = e.nativeEvent.data;
    if (dato.startsWith('{')) {
      try {
        const { imagen } = JSON.parse(dato) as { imagen?: string };
        if (imagen) setAmpliada(imagen);
      } catch {
        // Mensaje que no es de la imagen: se ignora
      }
      return;
    }
    const valor = Number(dato);
    if (Number.isFinite(valor) && valor > 0) setAltura(Math.ceil(valor));
  };

  // Vista previa web de Expo: react-native-webview no existe en el navegador, se usa un iframe
  if (Platform.OS === 'web') {
    return (
      <View style={[styles.contenedor, { height: altura }]}>
        {createElement('iframe', {
          srcDoc: documento,
          sandbox: 'allow-same-origin',
          scrolling: 'no',
          style: { border: 0, width: '100%', height: '100%', background: 'transparent' },
          onLoad: (e: { currentTarget: HTMLIFrameElement }) => {
            const doc = e.currentTarget.contentDocument;
            if (doc) prepararAmpliables(doc, setAmpliada);
            const alto = doc?.documentElement.scrollHeight;
            if (alto && alto > 0) setAltura(alto);
          },
        })}
        <VisorImagen html={ampliada} onCerrar={() => setAmpliada(null)} />
      </View>
    );
  }

  return (
    <View style={[styles.contenedor, { height: altura }]}>
      <WebView
        originWhitelist={['*']}
        source={{ html: documento }}
        injectedJavaScript={AMPLIAR + MEDIR}
        onMessage={alMensaje}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        // Solo se muestra contenido propio: no se abren enlaces externos dentro de la tarjeta
        onShouldStartLoadWithRequest={(req) => !/^https?:/i.test(req.url)}
        style={styles.webview}
      />
      <VisorImagen html={ampliada} onCerrar={() => setAmpliada(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%' },
  webview: { flex: 1, backgroundColor: 'transparent' },
});
