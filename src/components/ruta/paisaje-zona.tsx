import { Ellipse, G, Path, Rect } from 'react-native-svg';

/** Pino estilizado de fondo para ambientar el camino nocturno. */
export function PinoSvg({ x, y, escala = 1 }: { x: number; y: number; escala?: number }) {
  return (
    <G transform={`translate(${x}, ${y}) scale(${escala})`}>
      <Ellipse cx={3} cy={30} rx={23} ry={5} fill="#050c20" opacity={0.5} />
      <Rect x={-3} y={9} width={6} height={20} rx={2} fill="#665347" />
      <Path d="M 0,-36 L -8,-20 L -5,-21 L -16,-4 L -10,-6 L -24,16 Q -10,21 0,19 Q 13,22 24,16 L 11,-5 L 16,-4 L 5,-21 L 8,-20 Z" fill="#163b42" />
      <Path d="M 0,-36 L -8,-20 L -5,-21 L -16,-4 L -10,-6 L -24,16 Q -10,21 0,19 Z" fill="#28615e" />
      <Path d="M 0,-30 L -5,-19 M -4,-10 L -12,1 M -7,5 L -17,14" stroke="#6ca394" strokeWidth={1.2} opacity={0.45} />
    </G>
  );
}

/** Relieve lateral: deja libre el centro y cambia de bosque a cumbres nevadas. */
export function PaisajeZona({ ancho, y, zona, espejo }: { ancho: number; y: number; zona: number; espejo: boolean }) {
  const nieve = zona === 2;
  const base = zona === 0 ? '#183c43' : zona === 1 ? '#383852' : '#3c5271';
  const sombra = zona === 0 ? '#102b36' : zona === 1 ? '#25283f' : '#283951';
  return (
    <G transform={`translate(${espejo ? ancho : 0},${y}) scale(${espejo ? -1 : 1},1)`}>
      <Path d={`M -12,185 L 18,98 L 37,112 L 70,18 L 94,67 L 114,58 L ${ancho*.52},204 L -12,224 Z`} fill={base} opacity={0.65} />
      <Path d={`M 70,18 L 66,97 L 88,119 L 81,155 L ${ancho*.52},204 L 114,58 L 94,67 Z`} fill={sombra} opacity={0.85} />
      <Path d="M 18,98 L 37,112 L 70,18 L 58,105 L 39,135 L 12,173" fill="none" stroke={nieve ? '#a7bdd9' : '#788194'} strokeOpacity={0.22} strokeWidth={1.5} />
      {nieve && <>
        <Path d="M 49,75 L 70,18 L 94,67 L 79,57 L 73,69 L 64,55 L 58,72 Z" fill="#cad9ec" opacity={0.85} />
        <Path d="M 70,18 L 73,69 L 79,57 L 94,67 Z" fill="#8da8ca" />
      </>}
      <Ellipse cx={28} cy={224} rx={ancho*.42} ry={18} fill={sombra} opacity={0.25} />
      {zona === 0 && <><PinoSvg x={20} y={188} escala={0.8} /><PinoSvg x={61} y={217} escala={1.1} /></>}
      {zona === 1 && <>
        <Path d="M 9,238 L 16,224 L 34,220 L 46,239 Z" fill="#4b4d64" />
        <Path d="M 16,224 L 24,236 L 46,239 L 34,220 Z" fill="#30364c" />
      </>}
      {nieve && <Path d="M 0,242 Q 27,226 54,243 Q 70,249 86,240" stroke="#a5bdd8" strokeWidth={2} opacity={0.3} fill="none" />}
    </G>
  );
}
