import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';

const colors = Colors.dark;
const COLOR_A = '#818cf8';
const COLOR_B = '#22d3ee';
const COLOR_ORO = '#fbbf24';
const COLOR_OK = '#4ade80';

/** Progreso suave 0 → 1 con ease-out cúbico cuando `activa` pasa a true. */
function useProgreso(activa: boolean, duracion = 650): number {
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    if (!activa) return;
    let raf: number;
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / duracion);
      setProgreso(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activa, duracion]);

  return activa ? progreso : 0;
}

/** Pulso continuo suave (0 → 1 → 0) para dar vida sutil a escenas activas. */
function usePulso(activo: boolean, periodo = 2200): number {
  const [fase, setFase] = useState(0);

  useEffect(() => {
    if (!activo) return;
    let raf: number;
    const t0 = Date.now();
    const tick = () => {
      const t = ((Date.now() - t0) % periodo) / periodo;
      setFase(0.5 - 0.5 * Math.cos(t * Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activo, periodo]);

  return fase;
}

/** Genera el Path SVG de una porción circular (wedge) de pizza. */
function arcoPizza(cx: number, cy: number, r: number, angIniDeg: number, angFinDeg: number): string {
  const rad1 = (angIniDeg * Math.PI) / 180;
  const rad2 = (angFinDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad1);
  const y1 = cy + r * Math.sin(rad1);
  const x2 = cx + r * Math.cos(rad2);
  const y2 = cy + r * Math.sin(rad2);
  const grande = angFinDeg - angIniDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${grande} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

/**
 * Intro interactiva de L3 (Números Racionales): dos barras iguales (1/2 y 1/3) que el estudiante
 * corta con líneas animadas en sextos para comprobar por qué hay que igualar denominadores.
 */
export function EscenaBarrasFraccionesIntro({ onMeta }: { onMeta: () => void }) {
  const [etapa, setEtapa] = useState(0);
  const metaAvisada = useRef(false);

  const corteA = useProgreso(etapa >= 1, 500);
  const corteB = useProgreso(etapa >= 2, 500);
  const barraFinal = useProgreso(etapa >= 2, 750);

  const avanzar = () => {
    const siguiente = Math.min(2, etapa + 1);
    setEtapa(siguiente);
    if (siguiente === 2 && !metaAvisada.current) {
      metaAvisada.current = true;
      onMeta();
    }
  };

  const reiniciar = () => {
    setEtapa(0);
  };

  const enMeta = etapa >= 2;
  const xIni = 62;
  const anchoBarra = 216;
  const altoBarra = 34;
  const pasoSexto = anchoBarra / 6;

  const textoBoton =
    etapa === 0 ? 'Dividir la primera barra en sextos' : etapa === 1 ? 'Dividir la segunda barra en sextos' : 'Barras en sextos';

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <View style={[styles.estadoChip, enMeta && styles.estadoChipOk]}>
          <Ionicons
            name={enMeta ? 'checkmark-circle' : 'cut-outline'}
            size={15}
            color={enMeta ? COLOR_ORO : '#c7d2fe'}
          />
          <Text style={[styles.estadoChipTexto, enMeta && { color: COLOR_ORO }]}>
            {enMeta ? '3/6 + 2/6 = 5/6' : etapa === 1 ? 'La mitad ocupa 3 sextos' : '¿Cuánto es 1/2 + 1/3?'}
          </Text>
        </View>
      </View>

      <View style={styles.escenaCaja}>
        <Svg width="100%" height={enMeta ? 188 : 138} viewBox={`0 0 300 ${enMeta ? 188 : 138}`}>
          {/* Barra 1: 1/2 -> 3/6 */}
          <SvgText x={32} y={40} fill={COLOR_A} fontSize={14} fontWeight="bold" textAnchor="middle">
            {etapa >= 1 ? '3/6' : '1/2'}
          </SvgText>
          {etapa >= 1 && (
            <SvgText x={32} y={53} fill="#94a3b8" fontSize={9.5} fontWeight="bold" textAnchor="middle">
              (1/2)
            </SvgText>
          )}
          <Rect x={xIni} y={20} width={anchoBarra} height={altoBarra} rx={8} fill="#1e293b" stroke="#475569" strokeWidth={1.4} />
          {/* Relleno 1/2 (equivale a 3 sextos) */}
          <Rect
            x={xIni + 2}
            y={22}
            width={anchoBarra / 2 - 2}
            height={altoBarra - 4}
            rx={6}
            fill="rgba(129,140,248,0.68)"
            stroke={COLOR_A}
            strokeWidth={1}
          />
          {/* División original de medios */}
          <Line x1={xIni + anchoBarra / 2} y1={20} x2={xIni + anchoBarra / 2} y2={54} stroke="#0f172a" strokeWidth={2.2} />
          {/* Cortes animados en sextos para barra 1 */}
          {etapa >= 1 &&
            [1, 2, 4, 5].map((k) => {
              const x = xIni + k * pasoSexto;
              return (
                <Line
                  key={`ca-${k}`}
                  x1={x}
                  y1={20}
                  x2={x}
                  y2={20 + altoBarra * corteA}
                  stroke="#0f172a"
                  strokeWidth={2}
                />
              );
            })}

          {/* Barra 2: 1/3 -> 2/6 */}
          <SvgText x={32} y={96} fill={COLOR_B} fontSize={14} fontWeight="bold" textAnchor="middle">
            {etapa >= 2 ? '2/6' : '1/3'}
          </SvgText>
          {etapa >= 2 && (
            <SvgText x={32} y={109} fill="#94a3b8" fontSize={9.5} fontWeight="bold" textAnchor="middle">
              (1/3)
            </SvgText>
          )}
          <Rect x={xIni} y={76} width={anchoBarra} height={altoBarra} rx={8} fill="#1e293b" stroke="#475569" strokeWidth={1.4} />
          {/* Relleno 1/3 (equivale a 2 sextos) */}
          <Rect
            x={xIni + 2}
            y={78}
            width={anchoBarra / 3 - 2}
            height={altoBarra - 4}
            rx={6}
            fill="rgba(34,211,238,0.58)"
            stroke={COLOR_B}
            strokeWidth={1}
          />
          {/* Divisiones originales de tercios */}
          {[1, 2].map((k) => (
            <Line
              key={`t-${k}`}
              x1={xIni + (k * anchoBarra) / 3}
              y1={76}
              x2={xIni + (k * anchoBarra) / 3}
              y2={110}
              stroke="#0f172a"
              strokeWidth={2.2}
            />
          ))}
          {/* Cortes animados en sextos para barra 2 */}
          {etapa >= 2 &&
            [1, 3, 5].map((k) => {
              const x = xIni + k * pasoSexto;
              return (
                <Line
                  key={`cb-${k}`}
                  x1={x}
                  y1={76}
                  x2={x}
                  y2={76 + altoBarra * corteB}
                  stroke="#0f172a"
                  strokeWidth={2}
                />
              );
            })}

          {/* Barra combinada animada al completar (3/6 + 2/6 = 5/6) */}
          {enMeta && (
            <G opacity={barraFinal}>
              <Line x1={18} y1={124} x2={282} y2={124} stroke="#334155" strokeWidth={1.2} strokeDasharray="4 4" />
              <SvgText x={32} y={157} fill={COLOR_ORO} fontSize={15} fontWeight="bold" textAnchor="middle">
                5/6
              </SvgText>
              <Rect x={xIni} y={136} width={anchoBarra} height={altoBarra} rx={8} fill="#1e293b" stroke={COLOR_ORO} strokeWidth={1.5} />
              {Array.from({ length: 6 }).map((_, i) => {
                const x = xIni + i * pasoSexto;
                const umbral = (i + 1) / 6;
                const visible = i < 5 && barraFinal >= umbral * 0.75;
                const fill =
                  !visible ? 'rgba(30,41,59,0.6)' : i < 3 ? 'rgba(129,140,248,0.75)' : 'rgba(34,211,238,0.68)';
                const stroke = !visible ? '#334155' : i < 3 ? COLOR_A : COLOR_B;
                return (
                  <Rect
                    key={`c-${i}`}
                    x={x + 1.5}
                    y={137.5}
                    width={pasoSexto - 3}
                    height={altoBarra - 3}
                    rx={5}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={1}
                  />
                );
              })}
            </G>
          )}
        </Svg>
      </View>

      <Text style={styles.lectura} accessibilityLiveRegion="polite">
        {enMeta ? 'La barra de abajo reúne las dos zonas pintadas.'
          : etapa === 1 ? 'Tres sextos cubren la misma mitad. ¿Cuántas piezas de ese tamaño cubrirán el tercio celeste?'
          : 'Mira la mitad violeta. Antes de cortarla, imagina cuántas piezas ocupará si la barra entera tiene seis.'}
      </Text>
      <View style={styles.controles}>
        <Pressable
          onPress={avanzar}
          disabled={enMeta}
          style={({ pressed }) => [styles.btnAccion, { opacity: enMeta ? 0.45 : pressed ? 0.85 : 1 }]}>
          <Ionicons name="cut-outline" size={18} color={COLOR_A} />
          <Text style={styles.btnAccionTexto}>{textoBoton}</Text>
        </Pressable>

        {etapa > 0 && (
          <Pressable
            onPress={reiniciar}
            accessibilityLabel="Reiniciar barras"
            style={({ pressed }) => [styles.btnIcono, { opacity: pressed ? 0.75 : 1 }]}>
            <Ionicons name="refresh" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/**
 * Paso 1: dos pizzas ilustradas (1/4 vs 1/8). Antes de responder se muestran enteras con
 * pulso sutil (sin spoilear qué trozo es más grande); al acertar se cortan y deslizan las
 * porciones hacia afuera destacando que 1/4 es el doble de grande que 1/8.
 */
export function VisualOrdenFracciones({ resuelto }: { resuelto: boolean }) {
  const pulso = usePulso(!resuelto, 2400);
  const animRes = useProgreso(resuelto, 750);

  const cxIzq = 78;
  const cxDer = 222;
  const cy = 62;
  const r = 34;

  // Desplazamiento animado de la porción ganadora (1/4) y la menor (1/8) al resolver
  const despIzq = animRes * 9;
  const despDer = animRes * 8;
  const escPulso = 1 + pulso * 0.025;

  return (
    <Svg width="100%" height={134} viewBox="0 0 300 134">
      {/* Pizza izquierda: 1/4 */}
      <G transform={`translate(${cxIzq}, ${cy}) scale(${resuelto ? 1 : escPulso}) translate(${-cxIzq}, ${-cy})`}>
        {/* Halo dorado cuando se resuelve */}
        {resuelto && <Circle cx={cxIzq} cy={cy} r={r + 8} fill="rgba(251,191,36,0.16)" />}
        {/* Borde / masa */}
        <Circle cx={cxIzq} cy={cy} r={r} fill="#d97706" stroke={resuelto ? COLOR_ORO : '#f59e0b'} strokeWidth={2} />
        {/* Queso + salsa */}
        <Circle cx={cxIzq} cy={cy} r={r - 5} fill="#fbbf24" />
        <Circle cx={cxIzq} cy={cy} r={r - 7} fill="#fde047" opacity={0.65} />
        {/* Pepperonis */}
        <Circle cx={cxIzq - 12} cy={cy - 11} r={3.6} fill="#dc2626" />
        <Circle cx={cxIzq + 12} cy={cy - 12} r={3.6} fill="#dc2626" />
        <Circle cx={cxIzq - 13} cy={cy + 11} r={3.6} fill="#dc2626" />
        <Circle cx={cxIzq + 11} cy={cy + 12} r={3.6} fill="#dc2626" />
        <Circle cx={cxIzq} cy={cy + 2} r={3.2} fill="#dc2626" />

        {resuelto ? (
          <G>
            {/* Cortes en 4 partes */}
            <Line x1={cxIzq - r} y1={cy} x2={cxIzq + r} y2={cy} stroke="#78350f" strokeWidth={1.8} />
            <Line x1={cxIzq} y1={cy - r} x2={cxIzq} y2={cy + r} stroke="#78350f" strokeWidth={1.8} />
            {/* Oscurece las 3 partes que no se toman */}
            <Path d={arcoPizza(cxIzq, cy, r + 1, 0, 270)} fill="rgba(15,23,42,0.52)" />
            {/* Porción 1/4 que se despega hacia arriba-derecha */}
            <G transform={`translate(${despIzq * 0.72}, ${-despIzq * 0.72})`}>
              <Path
                d={arcoPizza(cxIzq, cy, r, -90, 0)}
                fill="#d97706"
                stroke={COLOR_ORO}
                strokeWidth={2.2}
              />
              <Path d={arcoPizza(cxIzq, cy, r - 5, -90, 0)} fill="#fde047" />
              <Circle cx={cxIzq + 13} cy={cy - 12} r={3.8} fill="#dc2626" />
            </G>
          </G>
        ) : (
          <G>
            {/* Insignia central neutra antes de responder */}
            <Circle cx={cxIzq} cy={cy} r={14} fill="rgba(15,23,42,0.86)" stroke={COLOR_A} strokeWidth={1.5} />
            <SvgText x={cxIzq} y={cy + 4.5} fill="#e0e7ff" fontSize={12.5} fontWeight="bold" textAnchor="middle">
              1/4
            </SvgText>
          </G>
        )}
      </G>

      {/* Etiqueta inferior izquierda */}
      <SvgText x={cxIzq} y={114} fill={resuelto ? COLOR_ORO : '#e0e7ff'} fontSize={12.5} fontWeight="bold" textAnchor="middle">
        {resuelto ? '1/4 (¡más grande!)' : 'Repartida en 4'}
      </SvgText>

      {/* Separador central */}
      <SvgText x={150} y={66} fill="#64748b" fontSize={14} fontWeight="bold" textAnchor="middle">
        {resuelto ? '>' : 'vs'}
      </SvgText>

      {/* Pizza derecha: 1/8 */}
      <G transform={`translate(${cxDer}, ${cy}) scale(${resuelto ? 1 : escPulso}) translate(${-cxDer}, ${-cy})`}>
        <Circle cx={cxDer} cy={cy} r={r} fill="#d97706" stroke="#f59e0b" strokeWidth={2} />
        <Circle cx={cxDer} cy={cy} r={r - 5} fill="#fbbf24" />
        <Circle cx={cxDer} cy={cy} r={r - 7} fill="#fde047" opacity={0.65} />
        <Circle cx={cxDer - 12} cy={cy - 11} r={3.6} fill="#dc2626" />
        <Circle cx={cxDer + 12} cy={cy - 12} r={3.6} fill="#dc2626" />
        <Circle cx={cxDer - 13} cy={cy + 11} r={3.6} fill="#dc2626" />
        <Circle cx={cxDer + 11} cy={cy + 12} r={3.6} fill="#dc2626" />
        <Circle cx={cxDer} cy={cy + 2} r={3.2} fill="#dc2626" />

        {resuelto ? (
          <G>
            {/* Cortes en 8 partes */}
            {[0, 45, 90, 135].map((ang) => {
              const rad = (ang * Math.PI) / 180;
              return (
                <Line
                  key={ang}
                  x1={cxDer - r * Math.cos(rad)}
                  y1={cy - r * Math.sin(rad)}
                  x2={cxDer + r * Math.cos(rad)}
                  y2={cy + r * Math.sin(rad)}
                  stroke="#78350f"
                  strokeWidth={1.4}
                />
              );
            })}
            <Path d={arcoPizza(cxDer, cy, r + 1, -45, 270)} fill="rgba(15,23,42,0.58)" />
            {/* Porción 1/8 que se despega */}
            <G transform={`translate(${despDer * 0.4}, ${-despDer * 0.9})`}>
              <Path
                d={arcoPizza(cxDer, cy, r, -90, -45)}
                fill="#d97706"
                stroke={COLOR_B}
                strokeWidth={2}
              />
              <Path d={arcoPizza(cxDer, cy, r - 5, -90, -45)} fill="#fde047" />
              <Circle cx={cxDer + 7} cy={cy - 18} r={3} fill="#dc2626" />
            </G>
          </G>
        ) : (
          <G>
            <Circle cx={cxDer} cy={cy} r={14} fill="rgba(15,23,42,0.86)" stroke={COLOR_B} strokeWidth={1.5} />
            <SvgText x={cxDer} y={cy + 4.5} fill="#bae6fd" fontSize={12.5} fontWeight="bold" textAnchor="middle">
              1/8
            </SvgText>
          </G>
        )}
      </G>

      {/* Etiqueta inferior derecha */}
      <SvgText x={cxDer} y={114} fill={resuelto ? COLOR_B : '#94a3b8'} fontSize={12.5} fontWeight="bold" textAnchor="middle">
        {resuelto ? '1/8 (la mitad)' : 'Repartida en 8'}
      </SvgText>
    </Svg>
  );
}

/**
 * Paso 2: suma 1/2 + 1/4. Al resolver, anima el corte de 1/2 en 2/4 y desliza el bloque
 * 1/4 cian hacia arriba para formar 3/4 iluminado.
 */
export function VisualSumaFracciones({ resuelto }: { resuelto: boolean }) {
  const anim = useProgreso(resuelto, 780);
  const xIni = 54;
  const ancho = 224;
  const wCuarto = ancho / 4;

  // Bloque 1/4 se desliza desde (xIni, y=74) hasta la 3.ª casilla (xIni + 2*wCuarto, y=36)
  const xMovil = xIni + anim * (2 * wCuarto);
  const yMovil = 74 - anim * 38;

  return (
    <Svg width="100%" height={116} viewBox="0 0 300 116">
      <SvgText x={150} y={21} fill={resuelto ? COLOR_ORO : '#e0e7ff'} fontSize={14} fontWeight="bold" textAnchor="middle">
        {resuelto ? '1/2 + 1/4 = 2/4 + 1/4 = 3/4' : '1/2 + 1/4 = ?'}
      </SvgText>

      {/* Barra superior (1/2 → 2/4 → 3/4) */}
      <SvgText x={27} y={55} fill={resuelto ? COLOR_ORO : COLOR_A} fontSize={13.5} fontWeight="bold" textAnchor="middle">
        {resuelto ? '3/4' : '1/2'}
      </SvgText>
      <Rect x={xIni} y={36} width={ancho} height={26} rx={6} fill="#1e293b" stroke={resuelto ? COLOR_ORO : '#334155'} strokeWidth={1.3} />
      <Rect x={xIni + 2} y={38} width={ancho / 2 - 3} height={22} rx={4} fill="rgba(129,140,248,0.68)" stroke={COLOR_A} strokeWidth={1} />

      {/* Línea divisoria de cuartos en la barra superior (se dibuja al resolver) */}
      <Line x1={xIni + ancho / 2} y1={36} x2={xIni + ancho / 2} y2={62} stroke="#0f172a" strokeWidth={2} />
      {resuelto && (
        <G>
          <Line x1={xIni + wCuarto} y1={36} x2={xIni + wCuarto} y2={36 + 26 * anim} stroke="#0f172a" strokeWidth={2} />
          <Line x1={xIni + 3 * wCuarto} y1={36} x2={xIni + 3 * wCuarto} y2={36 + 26 * anim} stroke="#0f172a" strokeWidth={2} />
        </G>
      )}

      {/* Barra inferior (1/4) */}
      <SvgText x={27} y={92} fill={COLOR_B} fontSize={13} fontWeight="bold" textAnchor="middle" opacity={1 - anim * 0.55}>
        1/4
      </SvgText>
      <Rect x={xIni} y={74} width={ancho} height={26} rx={6} fill="#1e293b" stroke="#334155" strokeWidth={1.2} opacity={1 - anim * 0.45} />
      {[1, 2, 3].map((k) => (
        <Line key={`b-${k}`} x1={xIni + k * wCuarto} y1={74} x2={xIni + k * wCuarto} y2={100} stroke="#0f172a" strokeWidth={1.6} opacity={1 - anim * 0.5} />
      ))}

      {/* Bloque 1/4 que sube a sumarse con 2/4 */}
      <Rect
        x={xMovil + 2}
        y={yMovil + 2}
        width={wCuarto - 4}
        height={22}
        rx={4}
        fill="rgba(34,211,238,0.72)"
        stroke={COLOR_B}
        strokeWidth={1.2}
      />
    </Svg>
  );
}

export function VisualSenderoFracciones({ resuelto }: { resuelto: boolean }) {
  return (
    <Svg width="100%" height={112} viewBox="0 0 300 112">
      <SvgText x={16} y={24} fill={COLOR_A} fontSize={13} fontWeight="bold">Mañana · 2 tramos</SvgText>
      <SvgText x={284} y={24} fill={COLOR_B} fontSize={13} fontWeight="bold" textAnchor="end">
        Tarde · +3 tramos
      </SvgText>
      {Array.from({ length: 8 }, (_, i) => (
        <Rect key={i} x={16 + i * 34} y={43} width={30} height={22} rx={5}
          fill={i < 2 ? COLOR_A : resuelto && i < 5 ? COLOR_B : '#28364c'} />
      ))}
      <SvgText x={16} y={89} fill="#cbd5e1" fontSize={12}>Inicio</SvgText>
      <SvgText x={284} y={89} fill="#cbd5e1" fontSize={12} textAnchor="end">Fin del sendero</SvgText>
    </Svg>
  );
}

/**
 * Paso 4: división de fracciones (3/4) ÷ (1/2). Al resolver, anima el giro/inversión
 * de 1/2 → 2/1 con flechas curvas y muestra el producto 6/4 = 3/2.
 */
export function VisualDivisionFracciones({ resuelto }: { resuelto: boolean }) {
  const anim = useProgreso(resuelto, 650);
  // Desplazamiento vertical de intercambio entre numerador y denominador
  const yNum = 44 + anim * 22;
  const yDen = 66 - anim * 22;

  return (
    <Svg width="100%" height={114} viewBox="0 0 300 114">
      <Rect
        x={14}
        y={10}
        width={272}
        height={94}
        rx={14}
        fill="#1e293b"
        stroke={resuelto ? COLOR_ORO : '#334155'}
        strokeWidth={1.4}
      />

      {/* Primera fracción: 3/4 */}
      <SvgText x={58} y={44} fill="#e0e7ff" fontSize={17} fontWeight="bold" textAnchor="middle">
        3
      </SvgText>
      <Line x1={44} y1={51} x2={72} y2={51} stroke="#94a3b8" strokeWidth={2} />
      <SvgText x={58} y={69} fill="#e0e7ff" fontSize={17} fontWeight="bold" textAnchor="middle">
        4
      </SvgText>

      {/* Operador ÷ → × */}
      <Circle cx={100} cy={51} r={14} fill={resuelto ? 'rgba(251,191,36,0.16)' : 'rgba(129,140,248,0.14)'} />
      <SvgText x={100} y={57} fill={resuelto ? COLOR_ORO : COLOR_A} fontSize={18} fontWeight="bold" textAnchor="middle">
        {resuelto ? '×' : '÷'}
      </SvgText>

      {/* Segunda fracción: 1/2 que se invierte animadamente a 2/1 */}
      <SvgText x={144} y={yNum} fill={resuelto ? COLOR_B : '#e0e7ff'} fontSize={17} fontWeight="bold" textAnchor="middle">
        1
      </SvgText>
      <Line x1={130} y1={51} x2={158} y2={51} stroke={resuelto ? COLOR_B : '#94a3b8'} strokeWidth={2} />
      <SvgText x={144} y={yDen} fill={resuelto ? COLOR_ORO : '#e0e7ff'} fontSize={17} fontWeight="bold" textAnchor="middle">
        2
      </SvgText>

      {/* Flechas de inversión cuando se resuelve */}
      {resuelto && (
        <G opacity={anim}>
          <Path d="M 164 64 Q 174 51 164 38" stroke={COLOR_ORO} strokeWidth={1.6} fill="none" />
          <Path d="M 163 36 L 168 41 L 161 42 Z" fill={COLOR_ORO} />
        </G>
      )}

      {/* Igual y resultado */}
      <SvgText x={194} y={57} fill="#94a3b8" fontSize={18} fontWeight="bold" textAnchor="middle">
        =
      </SvgText>
      <SvgText
        x={242}
        y={57}
        fill={resuelto ? COLOR_OK : COLOR_ORO}
        fontSize={resuelto ? 18 : 20}
        fontWeight="bold"
        textAnchor="middle">
        {resuelto ? '6/4 = 3/2' : '?'}
      </SvgText>

      <SvgText x={150} y={93} fill={resuelto ? '#86efac' : '#94a3b8'} fontSize={11} fontWeight="bold" textAnchor="middle">
        {resuelto ? 'Se invierte la segunda fracción y se multiplica' : 'Transforma la división antes de multiplicar'}
      </SvgText>
    </Svg>
  );
}

/**
 * Paso 5 (Desafío 1 sin pistas): jarra de 3 L y vaso de 1/4 L con gota animada; al resolver,
 * la jarra se vacía, el vaso se llena y el contador sube animadamente hasta 12 vasos.
 */
export function VisualJarraVasos({ resuelto }: { resuelto: boolean }) {
  const pulso = usePulso(!resuelto, 1600);
  const animRes = useProgreso(resuelto, 850);

  // Nivel de líquido en la jarra (y=44 lleno → y=96 casi vacío al resolver)
  const yJugo = 44 + animRes * 48;
  // Nivel de líquido en el vaso (y=72 a medio llenar → y=54 lleno al resolver)
  const yVaso = 72 - animRes * 18;
  const vasosContados = Math.max(1, Math.round(animRes * 12));

  return (
    <Svg width="100%" height={128} viewBox="0 0 300 128">
      {/* Jarra de 3 L */}
      <Path
        d="M 26 22 L 84 22 L 78 106 Q 77 112 71 112 L 39 112 Q 33 112 32 106 Z"
        fill="#1e293b"
        stroke={COLOR_A}
        strokeWidth={1.8}
      />
      {/* Asa */}
      <Path d="M 83 34 Q 103 34 103 58 Q 103 82 80 82" fill="none" stroke={COLOR_A} strokeWidth={2.5} strokeLinecap="round" />
      {/* Jugo interior animado */}
      <Path
        d={`M 33 ${yJugo} L 77 ${yJugo} L 75 106 Q 74 109 70 109 L 40 109 Q 36 109 35 106 Z`}
        fill="rgba(129,140,248,0.48)"
      />
      {/* Marcas de litros (1 L, 2 L, 3 L) */}
      {[50, 70, 90].map((y, idx) => (
        <Line key={idx} x1={34} y1={y} x2={44} y2={y} stroke="rgba(226,232,240,0.45)" strokeWidth={1.3} />
      ))}
      <SvgText x={55} y={84} fill="#e0e7ff" fontSize={16} fontWeight="bold" textAnchor="middle">
        3 L
      </SvgText>

      {/* Flecha de reparto con gota animada */}
      <Line x1={112} y1={66} x2={154} y2={66} stroke="#64748b" strokeWidth={2} strokeDasharray="4 3" />
      <Path d="M 158 66 L 150 61.5 L 150 70.5 Z" fill="#94a3b8" />
      {!resuelto && (
        <Circle cx={114 + pulso * 36} cy={66} r={3.2} fill={COLOR_B} opacity={0.85} />
      )}

      {/* Vaso de 1/4 L */}
      <Path d="M 170 46 L 212 46 L 206 110 L 176 110 Z" fill="#1e293b" stroke={COLOR_B} strokeWidth={1.8} />
      <Path
        d={`M 175 ${yVaso} L 207 ${yVaso} L 204 107 L 178 107 Z`}
        fill="rgba(34,211,238,0.45)"
      />
      <SvgText x={191} y={93} fill="#bae6fd" fontSize={13} fontWeight="bold" textAnchor="middle">
        1/4 L
      </SvgText>

      {/* Contador de vasos animado */}
      <Rect
        x={224}
        y={40}
        width={64}
        height={56}
        rx={12}
        fill={resuelto ? 'rgba(74,222,128,0.14)' : '#1e293b'}
        stroke={resuelto ? COLOR_OK : '#475569'}
        strokeWidth={1.5}
      />
      <SvgText
        x={256}
        y={67}
        fill={resuelto ? COLOR_OK : COLOR_ORO}
        fontSize={20}
        fontWeight="bold"
        textAnchor="middle">
        {resuelto ? String(vasosContados) : '?'}
      </SvgText>
      <SvgText x={256} y={85} fill="#94a3b8" fontSize={10} fontWeight="bold" textAnchor="middle">
        vasos
      </SvgText>
    </Svg>
  );
}

/** Gráfico animado de cierre de L3: equivalencia entre fracciones y decimales de 0 a 1. */
export function GraficoRacionalesAnimado() {
  const progreso = useProgreso(true, 1000);
  const px = (v: number) => 28 + v * 244;
  const xAct = 28 + progreso * 244;
  const marcas = [
    { v: 0, frac: '0', dec: '0' },
    { v: 0.25, frac: '1/4', dec: '0,25' },
    { v: 0.5, frac: '1/2', dec: '0,5' },
    { v: 0.75, frac: '3/4', dec: '0,75' },
    { v: 1, frac: '1', dec: '1,0' },
  ];

  return (
    <Svg width="100%" height={118} viewBox="0 0 300 118">
      <SvgText x={150} y={20} fill="#cbd5e1" fontSize={11.5} fontWeight="bold" textAnchor="middle">
        Fracciones y decimales en la misma recta
      </SvgText>

      <Line x1={28} y1={58} x2={272} y2={58} stroke="#334155" strokeWidth={3.5} strokeLinecap="round" />
      <Line x1={28} y1={58} x2={xAct} y2={58} stroke={COLOR_A} strokeWidth={3.5} strokeLinecap="round" />

      {marcas.map((m) => {
        const x = px(m.v);
        if (xAct < x - 2) return null;
        const esMedio = m.v === 0.5;
        const col = esMedio ? COLOR_ORO : m.v === 0 || m.v === 1 ? '#e2e8f0' : COLOR_B;
        return (
          <G key={m.frac}>
            <Circle cx={x} cy={58} r={esMedio ? 10 : 7.5} fill={esMedio ? 'rgba(251,191,36,0.22)' : 'rgba(34,211,238,0.16)'} />
            <Circle cx={x} cy={58} r={esMedio ? 5.5 : 4.2} fill={col} />
            <SvgText x={x} y={42} fill={col} fontSize={11.5} fontWeight="bold" textAnchor="middle">
              {m.frac}
            </SvgText>
            <SvgText x={x} y={84} fill="#94a3b8" fontSize={10.5} fontWeight="bold" textAnchor="middle">
              {m.dec}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  estadoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(129,140,248,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
  },
  estadoChipOk: {
    backgroundColor: 'rgba(251,191,36,0.14)',
    borderColor: 'rgba(251,191,36,0.45)',
  },
  estadoChipTexto: { color: '#e0e7ff', fontSize: 13, fontWeight: '800' },
  escenaCaja: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: colors.border,
  },
  lectura: { color: colors.textSecondary, fontSize: 15, lineHeight: 22 },
  controles: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnAccion: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLOR_A,
    backgroundColor: 'rgba(129,140,248,0.14)',
  },
  btnAccionTexto: { flexShrink: 1, textAlign: 'center', color: '#e0e7ff', fontSize: 14.5, fontWeight: '800' },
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
