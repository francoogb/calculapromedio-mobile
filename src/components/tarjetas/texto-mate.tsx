import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';

const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ';
/** «3/4», «−2/1)», «¿1/2», «√2/2», «favorables/posibles,»: una fracción pegada a su puntuación. */
const FRACCION = new RegExp(
  `^([(\\[¿¡«]*)(−?[\\w√]+(?:[.,]\\d+)*[${SUPER}]*)\\/([\\w√]+(?:[.,]\\d+)*[${SUPER}]*)([)\\]»?!.,;:…]*)$`
);

/**
 * Texto de las tarjetas: las fracciones escritas como «a/b» se dibujan apiladas
 * (numerador sobre denominador). Si el texto no tiene fracciones, es un Text normal.
 */
export function TextoMate({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  const palabras = children.split(' ');
  if (!palabras.some((p) => FRACCION.test(p))) return <Text style={style}>{children}</Text>;

  const plano = StyleSheet.flatten(style) ?? {};
  const tam = plano.fontSize ?? 16;
  const color = plano.color ?? '#ffffff';
  const tamFraccion = Math.round(tam * 0.9);

  return (
    <View style={[styles.fila, { columnGap: tam * 0.3, rowGap: tam * 0.25 }]}>
      {palabras.map((p, i) => {
        const m = FRACCION.exec(p);
        if (!m) {
          return (
            <Text key={i} style={[style, { textAlign: 'center' }]}>
              {p}
            </Text>
          );
        }
        const [, antes, num, den, despues] = m;
        const fraccion = { fontSize: tamFraccion, color, fontWeight: plano.fontWeight, lineHeight: tamFraccion * 1.25 } as const;
        return (
          <View key={i} style={styles.palabra}>
            {antes ? <Text style={style}>{antes}</Text> : null}
            <View style={styles.fraccion}>
              <Text style={fraccion}>{num}</Text>
              <View style={[styles.raya, { backgroundColor: color }]} />
              <Text style={fraccion}>{den}</Text>
            </View>
            {despues ? <Text style={style}>{despues}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' },
  palabra: { flexDirection: 'row', alignItems: 'center' },
  fraccion: { alignItems: 'center', paddingHorizontal: 2 },
  raya: { height: 1.5, alignSelf: 'stretch', borderRadius: 1, marginVertical: 1 },
});
