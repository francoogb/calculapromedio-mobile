import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';
import type { IntroTermometro } from '@/lib/actividades';

const colors = Colors.dark;
const COLOR_FRIO = '#22d3ee';
const COLOR_CALIDO = '#818cf8';
const COLOR_ORO = '#fbbf24';

function fmtGrados(n: number): string {
  const r = Math.round(n);
  return r < 0 ? `−${Math.abs(r)} °C` : `${r} °C`;
}

/**
 * Escena animada de termómetro para L2 (Números Enteros): parte en una temperatura positiva
 * (ej. 2 °C) y el estudiante baja grado a grado hasta cruzar el 0 °C y llegar a −3 °C.
 */
export function EscenaTermometroIntro({
  intro,
  onMeta,
}: {
  intro: IntroTermometro;
  onMeta: () => void;
}) {
  const [pasosDados, setPasosDados] = useState(0);
  const [tempAnim, setTempAnim] = useState(intro.inicio);
  const tempRef = useRef(intro.inicio);
  const metaAvisada = useRef(false);

  const objetivo = intro.inicio - pasosDados;
  const enMeta = pasosDados >= intro.bajar;

  useEffect(() => {
    const desde = tempRef.current;
    const hasta = objetivo;
    if (Math.abs(hasta - desde) < 0.01) return;

    let raf: number;
    const t0 = Date.now();
    const dur = 260;
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = desde + (hasta - desde) * eased;
      tempRef.current = v;
      setTempAnim(v);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        tempRef.current = hasta;
        setTempAnim(hasta);
        if (hasta <= intro.inicio - intro.bajar + 0.01 && !metaAvisada.current) {
          metaAvisada.current = true;
          onMeta();
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [objetivo, intro.inicio, intro.bajar, onMeta]);

  const bajarUno = () => {
    if (pasosDados < intro.bajar) setPasosDados((n) => n + 1);
  };

  const reiniciar = () => {
    setPasosDados(0);
  };

  // Mapeo de temperatura (-5 a +4) a posición vertical en el tubo SVG (bien separado del bulbo)
  const minT = -5;
  const maxT = 4;
  const yTop = 22;
  const yBot = 152;
  const py = (t: number) => yBot - ((t - minT) / (maxT - minT)) * (yBot - yTop);

  const bajoCero = tempAnim < 0;
  const colorMercurio = enMeta ? COLOR_ORO : bajoCero ? COLOR_FRIO : COLOR_CALIDO;
  const yNivel = py(Math.max(minT, Math.min(maxT, tempAnim)));
  const yCero = py(0);
  const cxTubo = 128;

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.tempBadge, bajoCero && styles.tempBadgeFrio, enMeta && styles.tempBadgeOro]}>
          <Ionicons
            name={bajoCero ? 'snow-outline' : 'thermometer-outline'}
            size={16}
            color={enMeta ? COLOR_ORO : bajoCero ? COLOR_FRIO : '#c7d2fe'}
          />
          <Text style={[styles.tempValor, { color: colorMercurio }]}>{fmtGrados(tempAnim)}</Text>
        </View>
        <View style={styles.estadoBadge}>
          <Text style={styles.estadoTexto}>
            {enMeta ? `Bajaste ${intro.bajar} °C · ¡Meta!` : `Bajaste ${pasosDados} de ${intro.bajar} °C`}
          </Text>
        </View>
      </View>

      <View style={styles.escenaCaja}>
        <Svg width="100%" height={216} viewBox="0 0 300 216">
          {/* Fondo sutil de cordillera */}
          <Path
            d="M 8 206 L 56 144 L 96 178 L 154 118 L 210 170 L 254 134 L 292 206 Z"
            fill="rgba(30,41,59,0.55)"
          />
          {/* Cumbres nevadas sutiles */}
          <Path d="M 56 144 L 46 157 L 56 153 L 66 157 Z" fill="rgba(226,232,240,0.16)" />
          <Path d="M 154 118 L 140 135 L 154 129 L 168 135 Z" fill="rgba(226,232,240,0.18)" />
          <Path d="M 254 134 L 243 148 L 254 143 L 265 148 Z" fill="rgba(226,232,240,0.16)" />

          {/* Franja suave de zona bajo cero */}
          <Rect
            x={10}
            y={yCero}
            width={280}
            height={206 - yCero}
            rx={10}
            fill="rgba(34,211,238,0.07)"
          />

          {/* Copos de nieve sutiles cuando baja de 0 °C */}
          {bajoCero && (
            <G opacity={0.55}>
              <Circle cx={34} cy={yCero + 34} r={2} fill={COLOR_FRIO} />
              <Circle cx={62} cy={yCero + 64} r={1.6} fill="#bae6fd" />
              <Circle cx={256} cy={yCero + 26} r={2} fill={COLOR_FRIO} />
              <Circle cx={274} cy={yCero + 58} r={1.5} fill="#bae6fd" />
              <Circle cx={232} cy={yCero + 74} r={1.8} fill={COLOR_FRIO} />
            </G>
          )}

          {/* Línea de referencia 0 °C (etiqueta a la izquierda, sin chocar con la píldora derecha) */}
          <Line
            x1={16}
            y1={yCero}
            x2={176}
            y2={yCero}
            stroke="rgba(34,211,238,0.6)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <SvgText x={18} y={yCero - 6} fill={COLOR_FRIO} fontSize={10} fontWeight="bold">
            0 °C
          </SvgText>
          <SvgText x={18} y={yCero + 13} fill="rgba(34,211,238,0.8)" fontSize={9.5} fontWeight="bold">
            bajo cero ↓
          </SvgText>

          {/* Marcas menores cada 1 grado */}
          {[-5, -3, -1, 1, 3].map((t) => (
            <Line
              key={`m-${t}`}
              x1={cxTubo - 22}
              y1={py(t)}
              x2={cxTubo - 16}
              y2={py(t)}
              stroke="#334155"
              strokeWidth={1.1}
            />
          ))}

          {/* Escala lateral espaciada cada 2 grados */}
          {[-4, -2, 0, 2, 4].map((t) => {
            const y = py(t);
            const esActual = Math.round(tempAnim) === t;
            return (
              <G key={t}>
                <Line
                  x1={cxTubo - 29}
                  y1={y}
                  x2={cxTubo - 16}
                  y2={y}
                  stroke={esActual ? colorMercurio : '#64748b'}
                  strokeWidth={esActual ? 2.2 : 1.4}
                />
                <SvgText
                  x={cxTubo - 34}
                  y={y + 4}
                  fill={esActual ? colorMercurio : '#94a3b8'}
                  fontSize={esActual ? 12 : 10.5}
                  fontWeight="bold"
                  textAnchor="end">
                  {t < 0 ? `−${Math.abs(t)}` : t}
                </SvgText>
              </G>
            );
          })}

          {/* Tubo exterior de vidrio del termómetro */}
          <Rect
            x={cxTubo - 12}
            y={12}
            width={24}
            height={160}
            rx={12}
            fill="#1e293b"
            stroke="#475569"
            strokeWidth={2}
          />
          {/* Mercurio animado */}
          <Rect
            x={cxTubo - 7}
            y={yNivel}
            width={14}
            height={Math.max(10, 178 - yNivel)}
            rx={7}
            fill={colorMercurio}
          />
          {/* Reflejo de vidrio en el tubo */}
          <Line
            x1={cxTubo - 6}
            y1={20}
            x2={cxTubo - 6}
            y2={156}
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={2}
            strokeLinecap="round"
          />

          {/* Bulbo inferior con brillo */}
          <Circle cx={cxTubo} cy={182} r={21} fill="#1e293b" stroke="#475569" strokeWidth={2} />
          <Circle cx={cxTubo} cy={182} r={14.5} fill={colorMercurio} />
          <Circle cx={cxTubo - 5} cy={177} r={3.5} fill="rgba(255,255,255,0.32)" />

          {/* Indicador flotante a la derecha (carril propio, nunca tapa textos) */}
          <Path
            d={`M ${cxTubo + 20} ${yNivel} L ${cxTubo + 30} ${yNivel - 5} L ${cxTubo + 30} ${yNivel + 5} Z`}
            fill={colorMercurio}
          />
          <Rect
            x={cxTubo + 34}
            y={yNivel - 14}
            width={88}
            height={28}
            rx={10}
            fill="rgba(15,23,42,0.95)"
            stroke={colorMercurio}
            strokeWidth={1.6}
          />
          <SvgText
            x={cxTubo + 78}
            y={yNivel + 4.5}
            fill={colorMercurio}
            fontSize={13.5}
            fontWeight="bold"
            textAnchor="middle">
            {fmtGrados(tempAnim)}
          </SvgText>
        </Svg>
      </View>

      <View style={styles.controles}>
        <Pressable
          onPress={bajarUno}
          disabled={enMeta}
          style={({ pressed }) => [styles.btnBajar, { opacity: enMeta ? 0.4 : pressed ? 0.85 : 1 }]}>
          <Ionicons name="arrow-down-circle" size={20} color={COLOR_FRIO} />
          <Text style={styles.btnBajarTexto}>Bajar 1 °C (−1)</Text>
        </Pressable>

        {pasosDados > 0 && (
          <Pressable
            onPress={reiniciar}
            accessibilityLabel="Reiniciar termómetro"
            style={({ pressed }) => [styles.btnIcono, { opacity: pressed ? 0.75 : 1 }]}>
            <Ionicons name="refresh" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** Paso 1: recta numérica con zona fría, marcas unitarias y salto con flecha desde −3 bajando 5. */
export function VisualRectaEnteros({ resuelto }: { resuelto: boolean }) {
  const px = (n: number) => 22 + ((n + 10) / 12) * 256; // -10 a +2
  const xIni = px(-3);
  const xFin = px(-8);
  const xm = (xIni + xFin) / 2;
  const xCero = px(0);
  const colSalto = resuelto ? COLOR_ORO : COLOR_FRIO;

  return (
    <Svg width="100%" height={118} viewBox="0 0 300 118">
      {/* Zona bajo cero sombreada */}
      <Rect x={8} y={32} width={xCero - 8} height={78} rx={10} fill="rgba(34,211,238,0.06)" />
      <Line x1={xCero} y1={34} x2={xCero} y2={106} stroke="rgba(148,163,184,0.28)" strokeWidth={1} strokeDasharray="3 3" />

      {/* Encabezado limpio */}
      <Rect x={14} y={6} width={272} height={22} rx={8} fill="#1e293b" stroke="#334155" strokeWidth={1} />
      <SvgText x={150} y={20.5} fill={COLOR_FRIO} fontSize={11} fontWeight="bold" textAnchor="middle">
        Parte en −3 °C  ·  baja 5 °C (hacia la izquierda)
      </SvgText>

      {/* Arco de salto con punta de flecha hacia la izquierda */}
      <Path
        d={`M ${xIni} 72 Q ${xm} 34 ${xFin + 2} 69`}
        stroke={colSalto}
        strokeWidth={2.4}
        fill="none"
        strokeDasharray={resuelto ? undefined : '5 3'}
      />
      <Path
        d={`M ${xFin + 1} 71 L ${xFin + 9} 65 L ${xFin + 7} 73 Z`}
        fill={colSalto}
      />

      {/* Píldora −5 sobre el arco */}
      <Rect x={xm - 16} y={37} width={32} height={18} rx={9} fill="#0f172a" stroke={colSalto} strokeWidth={1.2} />
      <SvgText x={xm} y={49.5} fill={colSalto} fontSize={11} fontWeight="bold" textAnchor="middle">
        −5
      </SvgText>

      {/* Eje principal con flechas en ambos extremos */}
      <Line x1={14} y1={74} x2={286} y2={74} stroke="#475569" strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M 10 74 L 16 70.5 L 16 77.5 Z" fill="#475569" />
      <Path d="M 290 74 L 284 70.5 L 284 77.5 Z" fill="#475569" />

      {/* Marcas unitarias */}
      {[-10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2].map((n) => (
        <Line key={`t-${n}`} x1={px(n)} y1={70} x2={px(n)} y2={78} stroke="#475569" strokeWidth={1.2} />
      ))}

      {/* Puntos clave y etiquetas */}
      {[-10, -8, -6, -3, 0, 2].map((n) => {
        const esMeta = n === -8;
        const esIni = n === -3;
        return (
          <G key={n}>
            {esIni && <Circle cx={px(n)} cy={74} r={10} fill="rgba(129,140,248,0.22)" />}
            {esMeta && resuelto && <Circle cx={px(n)} cy={74} r={11} fill="rgba(251,191,36,0.24)" />}
            <Circle
              cx={px(n)}
              cy={74}
              r={esMeta && resuelto ? 6.2 : esIni ? 5.2 : 3.2}
              fill={esMeta && resuelto ? COLOR_ORO : esIni ? COLOR_CALIDO : '#64748b'}
            />
            <SvgText
              x={px(n)}
              y={98}
              fill={esMeta && resuelto ? COLOR_ORO : esIni ? '#e0e7ff' : '#94a3b8'}
              fontSize={esMeta && resuelto ? 12.5 : 11}
              fontWeight="bold"
              textAnchor="middle">
              {esMeta && !resuelto ? '?' : n < 0 ? `−${Math.abs(n)}` : n}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

/**
 * Paso 2: antes de responder muestra 4 tarjetas climáticas desordenadas (sin spoilear
 * el orden en la recta); al acertar despliega la recta ordenada destacando −8 °C como menor.
 */
export function VisualOrdenEnteros({ resuelto }: { resuelto: boolean }) {
  if (!resuelto) {
    const ciudades = [
      { nombre: 'Temuco', temp: '0°', color: COLOR_CALIDO, bajoCero: false },
      { nombre: 'P. Arenas', temp: '−5°', color: COLOR_FRIO, bajoCero: true },
      { nombre: 'Natales', temp: '−2°', color: COLOR_FRIO, bajoCero: true },
      { nombre: 'Coyhaique', temp: '−8°', color: COLOR_FRIO, bajoCero: true },
    ];
    return (
      <Svg width="100%" height={106} viewBox="0 0 300 106">
        {ciudades.map((c, i) => {
          const x = 8 + i * 72;
          return (
            <G key={c.nombre} transform={`translate(${x}, 8)`}>
              <Rect x={0} y={0} width={66} height={90} rx={12} fill="#1e293b" stroke="#334155" strokeWidth={1.3} />
              {/* Franja superior de acento */}
              <Rect x={14} y={0} width={38} height={3.5} rx={1.8} fill={c.color} />

              {/* Ícono climático uniforme para negativos (no spoilea cuál es menor) */}
              {c.bajoCero ? (
                <G transform="translate(33, 21)" stroke={COLOR_FRIO} strokeWidth={1.4} strokeLinecap="round">
                  <Line x1={0} y1={-6} x2={0} y2={6} />
                  <Line x1={-5.2} y1={-3} x2={5.2} y2={3} />
                  <Line x1={-5.2} y1={3} x2={5.2} y2={-3} />
                  <Circle cx={0} cy={0} r={1.8} fill={COLOR_FRIO} stroke="none" />
                </G>
              ) : (
                <G transform="translate(33, 21)">
                  <Circle cx={0} cy={0} r={5} fill="rgba(129,140,248,0.28)" stroke={COLOR_CALIDO} strokeWidth={1.4} />
                  <Circle cx={0} cy={0} r={2} fill={COLOR_CALIDO} />
                </G>
              )}

              <SvgText x={33} y={44} fill="#94a3b8" fontSize={10} fontWeight="bold" textAnchor="middle">
                {c.nombre}
              </SvgText>
              <SvgText x={33} y={73} fill={c.color} fontSize={20} fontWeight="bold" textAnchor="middle">
                {c.temp}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    );
  }

  const px = (n: number) => 28 + ((n + 9) / 10) * 244; // -9 a +1
  const puntos = [
    { n: -8, ciudad: 'Coyh.' },
    { n: -5, ciudad: 'P. Ar.' },
    { n: -2, ciudad: 'Nat.' },
    { n: 0, ciudad: 'Tem.' },
  ];
  return (
    <Svg width="100%" height={106} viewBox="0 0 300 106">
      <Rect x={8} y={26} width={px(0) - 8} height={72} rx={10} fill="rgba(34,211,238,0.06)" />
      <SvgText x={16} y={18} fill={COLOR_ORO} fontSize={11} fontWeight="bold">
        ← Más fría (menor)
      </SvgText>
      <SvgText x={284} y={18} fill="#94a3b8" fontSize={11} fontWeight="bold" textAnchor="end">
        Más cálida →
      </SvgText>

      <Line x1={14} y1={54} x2={286} y2={54} stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M 10 54 L 16 50.5 L 16 57.5 Z" fill="#475569" />
      <Path d="M 290 54 L 284 50.5 L 284 57.5 Z" fill="#475569" />

      {puntos.map(({ n, ciudad }) => {
        const esMenor = n === -8;
        const col = esMenor ? COLOR_ORO : n < 0 ? COLOR_FRIO : COLOR_CALIDO;
        return (
          <G key={n}>
            {esMenor && <Circle cx={px(n)} cy={54} r={12} fill="rgba(251,191,36,0.22)" />}
            <Circle cx={px(n)} cy={54} r={esMenor ? 6.5 : 5} fill={col} />
            <SvgText x={px(n)} y={77} fill={col} fontSize={12.5} fontWeight="bold" textAnchor="middle">
              {n < 0 ? `−${Math.abs(n)}°` : '0°'}
            </SvgText>
            <SvgText x={px(n)} y={92} fill="#94a3b8" fontSize={9.5} fontWeight="bold" textAnchor="middle">
              {ciudad}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

/** Paso 3: visual de 4 − (−3) sin spoilear dirección antes de responder; al resolver muestra el salto +3. */
export function VisualRestarNegativo({ resuelto }: { resuelto: boolean }) {
  const px = (n: number) => 22 + (n / 8) * 256; // 0 a 8
  const x4 = px(4);
  const x7 = px(7);
  const xm = (x4 + x7) / 2;

  return (
    <Svg width="100%" height={114} viewBox="0 0 300 114">
      {/* Píldora superior con la expresión */}
      <Rect
        x={44}
        y={6}
        width={212}
        height={28}
        rx={10}
        fill="#1e293b"
        stroke={resuelto ? COLOR_ORO : 'rgba(129,140,248,0.45)'}
        strokeWidth={1.3}
      />
      <SvgText
        x={150}
        y={25}
        fill={resuelto ? COLOR_ORO : '#e0e7ff'}
        fontSize={14.5}
        fontWeight="bold"
        textAnchor="middle">
        {resuelto ? '4 − (−3) = 4 + 3 = 7' : '4 − (−3) = ?'}
      </SvgText>

      {/* Antes de responder: dos flechas tenues opuestas desde 4 para decidir sentido sin spoilear */}
      {!resuelto ? (
        <G>
          <Path
            d={`M ${x4 - 6} 62 Q ${px(2.5)} 44 ${px(1) + 4} 62`}
            stroke="rgba(148,163,184,0.45)"
            strokeWidth={1.8}
            strokeDasharray="4 3"
            fill="none"
          />
          <Path d={`M ${px(1) + 2} 64 L ${px(1) + 9} 59 L ${px(1) + 8} 66 Z`} fill="rgba(148,163,184,0.55)" />
          <SvgText x={px(2.5)} y={47} fill="#94a3b8" fontSize={10.5} fontWeight="bold" textAnchor="middle">
            ¿−3?
          </SvgText>

          <Path
            d={`M ${x4 + 6} 62 Q ${xm} 44 ${x7 - 4} 62`}
            stroke="rgba(148,163,184,0.45)"
            strokeWidth={1.8}
            strokeDasharray="4 3"
            fill="none"
          />
          <Path d={`M ${x7 - 2} 64 L ${x7 - 9} 59 L ${x7 - 8} 66 Z`} fill="rgba(148,163,184,0.55)" />
          <SvgText x={xm} y={47} fill="#94a3b8" fontSize={10.5} fontWeight="bold" textAnchor="middle">
            ¿+3?
          </SvgText>
        </G>
      ) : (
        <G>
          <Path d={`M ${x4} 70 Q ${xm} 36 ${x7 - 2} 67`} stroke={COLOR_ORO} strokeWidth={2.4} fill="none" />
          <Path d={`M ${x7 - 1} 69 L ${x7 - 9} 63 L ${x7 - 7} 71 Z`} fill={COLOR_ORO} />
          <Rect x={xm - 16} y={40} width={32} height={18} rx={9} fill="#0f172a" stroke={COLOR_ORO} strokeWidth={1.2} />
          <SvgText x={xm} y={52.5} fill={COLOR_ORO} fontSize={11} fontWeight="bold" textAnchor="middle">
            +3
          </SvgText>
        </G>
      )}

      {/* Eje numérico */}
      <Line x1={14} y1={72} x2={286} y2={72} stroke="#475569" strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M 10 72 L 16 68.5 L 16 75.5 Z" fill="#475569" />
      <Path d="M 290 72 L 284 68.5 L 284 75.5 Z" fill="#475569" />

      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
        <Line key={`r-${n}`} x1={px(n)} y1={68} x2={px(n)} y2={76} stroke="#475569" strokeWidth={1.2} />
      ))}

      {[0, 1, 4, 7].map((n) => (
        <G key={n}>
          {n === 4 && <Circle cx={px(n)} cy={72} r={10} fill="rgba(129,140,248,0.22)" />}
          {n === 7 && resuelto && <Circle cx={px(n)} cy={72} r={11} fill="rgba(251,191,36,0.24)" />}
          <Circle
            cx={px(n)}
            cy={72}
            r={n === 7 && resuelto ? 6.5 : n === 4 ? 5.2 : 3.2}
            fill={n === 7 && resuelto ? COLOR_ORO : n === 4 ? COLOR_CALIDO : '#64748b'}
          />
          <SvgText
            x={px(n)}
            y={96}
            fill={n === 7 && resuelto ? COLOR_ORO : n === 4 ? '#e0e7ff' : '#94a3b8'}
            fontSize={n === 7 && resuelto ? 13 : 11.5}
            fontWeight="bold"
            textAnchor="middle">
            {n === 7 && !resuelto ? '?' : n}
          </SvgText>
        </G>
      ))}
    </Svg>
  );
}

/** Paso 4 (Desafío sin pistas): ascensor con puertas, visor digital y botonera (sin recta numérica). */
export function VisualAscensor({ resuelto }: { resuelto: boolean }) {
  return (
    <Svg width="100%" height={134} viewBox="0 0 300 134">
      {/* Cables superiores del ascensor */}
      <Line x1={50} y1={2} x2={50} y2={11} stroke="#64748b" strokeWidth={1.6} />
      <Line x1={64} y1={2} x2={64} y2={11} stroke="#64748b" strokeWidth={1.6} />

      {/* Marco exterior del ascensor */}
      <Rect
        x={14}
        y={10}
        width={86}
        height={116}
        rx={10}
        fill="#1e293b"
        stroke={resuelto ? '#22c55e' : '#475569'}
        strokeWidth={1.8}
      />

      {/* Visor LED de piso sobre las puertas */}
      <Rect x={26} y={17} width={62} height={22} rx={5} fill="#090d16" stroke="#334155" strokeWidth={1} />
      <Path d="M 35 23 L 38.5 27 L 31.5 27 Z" fill={COLOR_CALIDO} />
      <Path d="M 35 34 L 38.5 30 L 31.5 30 Z" fill={COLOR_FRIO} />
      <SvgText
        x={64}
        y={33}
        fill={resuelto ? '#4ade80' : COLOR_FRIO}
        fontSize={14}
        fontWeight="bold"
        textAnchor="middle">
        {resuelto ? '−2' : '−3'}
      </SvgText>

      {/* Hueco / interior de la cabina */}
      <Rect x={24} y={44} width={66} height={76} rx={4} fill="#0f172a" stroke="#334155" strokeWidth={1.2} />

      {resuelto ? (
        <G>
          {/* Interior iluminado cuando llegan al piso correcto y abren las puertas */}
          <Rect x={40} y={45} width={34} height={74} fill="rgba(74,222,128,0.10)" />
          <Rect x={45} y={47} width={24} height={4} rx={2} fill="#86efac" opacity={0.85} />
          <Line x1={40} y1={92} x2={74} y2={92} stroke="#475569" strokeWidth={2} />
          {/* Puertas abiertas hacia los costados */}
          <Rect x={25} y={45} width={15} height={74} rx={1.5} fill="#334155" stroke="#475569" strokeWidth={0.8} />
          <Rect x={74} y={45} width={15} height={74} rx={1.5} fill="#2c3a4f" stroke="#475569" strokeWidth={0.8} />
        </G>
      ) : (
        <G>
          {/* Puertas metálicas cerradas */}
          <Rect x={25} y={45} width={31.5} height={74} rx={1.5} fill="#334155" />
          <Rect x={57.5} y={45} width={31.5} height={74} rx={1.5} fill="#2c3a4f" />
          {/* Ventanas verticales en las puertas */}
          <Rect x={35} y={56} width={11} height={28} rx={2.5} fill="#1e293b" stroke="#475569" strokeWidth={1} />
          <Rect x={68} y={56} width={11} height={28} rx={2.5} fill="#1e293b" stroke="#475569" strokeWidth={1} />
          {/* Brillo sutil en el acero */}
          <Line x1={30} y1={52} x2={30} y2={112} stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} />
          <Line x1={84} y1={52} x2={84} y2={112} stroke="rgba(255,255,255,0.06)" strokeWidth={1.5} />
          {/* Unión central de puertas */}
          <Line x1={57} y1={45} x2={57} y2={119} stroke="#0f172a" strokeWidth={1.8} />
        </G>
      )}

      {/* Botonera externa de llamada (subir / bajar) */}
      <Rect x={104} y={64} width={15} height={36} rx={4} fill="#1e293b" stroke="#475569" strokeWidth={1.2} />
      <Circle cx={111.5} cy={74.5} r={4.5} fill="rgba(129,140,248,0.22)" stroke={COLOR_CALIDO} strokeWidth={1} />
      <Path d="M 111.5 72 L 113.8 76 L 109.2 76 Z" fill="#c7d2fe" />
      <Circle cx={111.5} cy={89.5} r={4.5} fill="rgba(34,211,238,0.22)" stroke={COLOR_FRIO} strokeWidth={1} />
      <Path d="M 111.5 92 L 113.8 88 L 109.2 88 Z" fill="#a5f3fc" />

      {/* Piso base del edificio */}
      <Line x1={8} y1={126} x2={124} y2={126} stroke="#334155" strokeWidth={2} strokeLinecap="round" />

      {/* Panel derecho: recorrido sin pistas ni recta */}
      <Rect x={132} y={12} width={158} height={24} rx={8} fill="#1e293b" stroke="#334155" strokeWidth={1} />
      <SvgText x={211} y={28} fill="#cbd5e1" fontSize={11.5} fontWeight="bold" textAnchor="middle">
        Parte en el piso −3
      </SvgText>

      <Rect
        x={132}
        y={44}
        width={158}
        height={35}
        rx={10}
        fill="rgba(129,140,248,0.14)"
        stroke="rgba(129,140,248,0.42)"
        strokeWidth={1}
      />
      <Circle cx={151} cy={61.5} r={10} fill="rgba(129,140,248,0.25)" />
      <Path d="M 151 56 L 151 67 M 147 60 L 151 56 L 155 60" stroke="#c7d2fe" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <SvgText x={169} y={66} fill="#e0e7ff" fontSize={13.5} fontWeight="bold">
        Sube 7 pisos
      </SvgText>

      <Rect
        x={132}
        y={87}
        width={158}
        height={35}
        rx={10}
        fill="rgba(34,211,238,0.12)"
        stroke="rgba(34,211,238,0.4)"
        strokeWidth={1}
      />
      <Circle cx={151} cy={104.5} r={10} fill="rgba(34,211,238,0.22)" />
      <Path d="M 151 99 L 151 110 M 147 106 L 151 110 L 155 106" stroke="#a5f3fc" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <SvgText x={169} y={109} fill="#bae6fd" fontSize={13.5} fontWeight="bold">
        Baja 6 pisos
      </SvgText>
    </Svg>
  );
}

/** Gráfico animado de cierre de L2: recta numérica con zona negativa y positiva. */
export function GraficoEnterosAnimado() {
  const [progreso, setProgreso] = useState(0);
  useEffect(() => {
    let raf: number;
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / 1100);
      setProgreso(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const px = (n: number) => 24 + ((n + 8) / 16) * 252; // -8 a +8
  const xActual = 24 + progreso * 252;
  const xCero = px(0);

  return (
    <Svg width="100%" height={124} viewBox="0 0 300 124">
      {/* Zonas sombreadas: Negativos (izq) y Positivos (der) */}
      <Rect x={10} y={10} width={xCero - 12} height={104} rx={10} fill="rgba(34,211,238,0.07)" />
      <Rect x={xCero + 2} y={10} width={288 - xCero} height={104} rx={10} fill="rgba(129,140,248,0.07)" />

      {/* Línea vertical punteada en el origen 0 */}
      <Line x1={xCero} y1={14} x2={xCero} y2={110} stroke="rgba(251,191,36,0.35)" strokeWidth={1.2} strokeDasharray="3 3" />

      {/* Etiquetas de zona */}
      <SvgText x={22} y={28} fill={COLOR_FRIO} fontSize={11} fontWeight="bold">
        ← Negativos (ℤ⁻)
      </SvgText>
      <SvgText x={278} y={28} fill={COLOR_CALIDO} fontSize={11} fontWeight="bold" textAnchor="end">
        Positivos (ℤ⁺) →
      </SvgText>

      {/* Eje base con flechas */}
      <Line x1={18} y1={66} x2={282} y2={66} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
      <Path d="M 13 66 L 19 62.5 L 19 69.5 Z" fill={COLOR_FRIO} />
      <Path d="M 287 66 L 281 62.5 L 281 69.5 Z" fill={COLOR_CALIDO} />

      {/* Trazo animado */}
      <Line x1={24} y1={66} x2={Math.min(xActual, xCero)} y2={66} stroke={COLOR_FRIO} strokeWidth={3.2} strokeLinecap="round" />
      {xActual > xCero && (
        <Line x1={xCero} y1={66} x2={xActual} y2={66} stroke={COLOR_CALIDO} strokeWidth={3.2} strokeLinecap="round" />
      )}

      {/* Marcas cada 2 unidades */}
      {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((n) => (
        <Line key={`g-${n}`} x1={px(n)} y1={62} x2={px(n)} y2={70} stroke="#475569" strokeWidth={1.2} />
      ))}

      {/* Puntos destacados de la lección */}
      {[-8, -2, 0, 4, 7].map((n) => {
        const visible = xActual >= px(n) - 2;
        if (!visible) return null;
        const col = n === 0 ? COLOR_ORO : n < 0 ? COLOR_FRIO : COLOR_CALIDO;
        return (
          <G key={n}>
            <Circle
              cx={px(n)}
              cy={66}
              r={n === 0 ? 11.5 : 9}
              fill={n === 0 ? 'rgba(251,191,36,0.2)' : n < 0 ? 'rgba(34,211,238,0.18)' : 'rgba(129,140,248,0.18)'}
            />
            <Circle cx={px(n)} cy={66} r={n === 0 ? 6.2 : 4.8} fill={col} />
            <SvgText x={px(n)} y={94} fill={col} fontSize={12} fontWeight="bold" textAnchor="middle">
              {n < 0 ? `−${Math.abs(n)}` : n}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tempBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(99,102,241,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
  },
  tempBadgeFrio: {
    backgroundColor: 'rgba(34,211,238,0.14)',
    borderColor: 'rgba(34,211,238,0.45)',
  },
  tempBadgeOro: {
    backgroundColor: 'rgba(251,191,36,0.16)',
    borderColor: 'rgba(251,191,36,0.55)',
  },
  tempValor: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  estadoBadge: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'flex-end',
  },
  estadoTexto: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },
  escenaCaja: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: colors.border,
  },
  controles: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnBajar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLOR_FRIO,
    backgroundColor: 'rgba(34,211,238,0.12)',
  },
  btnBajarTexto: { color: COLOR_FRIO, fontSize: 15, fontWeight: '800' },
  btnIcono: {
    width: 48,
    height: 48,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
