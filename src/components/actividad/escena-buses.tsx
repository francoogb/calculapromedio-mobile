import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { Colors } from '@/constants/theme';
import type { IntroCiclos, PizarraCiclos } from '@/lib/actividades';

const colors = Colors.dark;

const COLOR_A = '#818cf8';
const COLOR_B = '#22d3ee';
const COLOR_ORO = '#fbbf24';

const X_INICIO_BUS = 12;
const X_PARADERO = 216;
const ANCHO_BUS = 54;

/** Formatea minutos desde las 08:00 como reloj digital ("08:06"). */
function horaDigital(minutos: number): string {
  const m = Math.max(0, Math.round(minutos));
  const mm = String(m % 60).padStart(2, '0');
  const hh = String(8 + Math.floor(m / 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Posición horizontal del bus en su pista: llega al paradero en cada múltiplo de `cada`. */
function posicionBus(tiempo: number, cada: number): { x: number; enParadero: boolean } {
  if (tiempo <= 0.001) {
    return { x: X_PARADERO, enParadero: true };
  }
  const ciclos = tiempo / cada;
  const entero = Math.round(ciclos);
  const cercaLlegada = entero > 0 && Math.abs(ciclos - entero) < 0.025;
  if (cercaLlegada) {
    return { x: X_PARADERO, enParadero: true };
  }
  const frac = ciclos - Math.floor(ciclos);
  return {
    x: X_INICIO_BUS + frac * (X_PARADERO - X_INICIO_BUS),
    enParadero: false,
  };
}

/** Ilustración SVG de un bus urbano con carrocería, ventanas, faro, ruedas y etiqueta. */
function BusSvg({
  x,
  y,
  color,
  techo,
  letra,
  brillo,
}: {
  x: number;
  y: number;
  color: string;
  techo: string;
  letra: string;
  brillo: boolean;
}) {
  return (
    <G transform={`translate(${x.toFixed(1)}, ${y})`}>
      {/* Haz de luz del faro delantero */}
      <Polygon
        points={`${ANCHO_BUS - 1},18 ${ANCHO_BUS + 22},11 ${ANCHO_BUS + 22},27 ${ANCHO_BUS - 1},23`}
        fill={brillo ? 'rgba(251,191,36,0.34)' : 'rgba(254,240,138,0.16)'}
      />
      {/* Sombra bajo el bus */}
      <Rect x={3} y={27} width={ANCHO_BUS - 6} height={4} rx={2} fill="rgba(0,0,0,0.45)" />
      {/* Carrocería */}
      <Rect x={0} y={4} width={ANCHO_BUS} height={22} rx={6} fill={color} />
      {/* Franja superior del techo */}
      <Rect x={3} y={4} width={ANCHO_BUS - 8} height={4} rx={2} fill={techo} />
      {/* Ventanas laterales */}
      <Rect x={5} y={9} width={10} height={8} rx={2} fill="#e0f2fe" opacity={0.9} />
      <Rect x={18} y={9} width={10} height={8} rx={2} fill="#e0f2fe" opacity={0.9} />
      <Rect x={31} y={9} width={10} height={8} rx={2} fill="#e0f2fe" opacity={0.9} />
      {/* Parabrisas delantero */}
      <Path d={`M ${ANCHO_BUS - 10} 9 H ${ANCHO_BUS - 3} Q ${ANCHO_BUS} 9 ${ANCHO_BUS} 13 V 17 H ${ANCHO_BUS - 10} Z`} fill="#bae6fd" />
      {/* Faro */}
      <Circle cx={ANCHO_BUS - 2} cy={21} r={2.2} fill="#fef08a" />
      {/* Ruedas */}
      <Circle cx={12} cy={26} r={5} fill="#0f172a" stroke="#64748b" strokeWidth={1.4} />
      <Circle cx={12} cy={26} r={2} fill="#cbd5e1" />
      <Circle cx={ANCHO_BUS - 12} cy={26} r={5} fill="#0f172a" stroke="#64748b" strokeWidth={1.4} />
      <Circle cx={ANCHO_BUS - 12} cy={26} r={2} fill="#cbd5e1" />
      {/* Insignia A / B */}
      <Circle cx={27} cy={20} r={5.5} fill="rgba(15,23,42,0.75)" />
      <SvgText x={27} y={23} fill="#ffffff" fontSize={8} fontWeight="bold" textAnchor="middle">
        {letra}
      </SvgText>
    </G>
  );
}

/**
 * Escena animada de dos buses circulando por sus pistas hacia un paradero, sincronizada con
 * reloj digital y línea de tiempo. Soporta avance paso a paso («Siguiente llegada») y modo
 * reproducción continua («Reproducir»).
 */
export function EscenaBusesIntro({
  intro,
  onCoincidencia,
}: {
  intro: IntroCiclos;
  onCoincidencia: () => void;
}) {
  const [cicloA, cicloB] = intro.ciclos;
  const [tiempo, setTiempo] = useState(0);
  const [objetivo, setObjetivo] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [coincidioAlgunaVez, setCoincidioAlgunaVez] = useState(false);
  const [pulso, setPulso] = useState(0);

  const tiempoRef = useRef(0);
  const animRef = useRef<number | null>(null);
  const coincidioRef = useRef(false);

  const esCoincidencia = (m: number) => m > 0 && m % cicloA.cada === 0 && m % cicloB.cada === 0;

  // Primera coincidencia (MCM)
  const primerEncuentro = (() => {
    for (let m = 1; m <= intro.horizonte; m++) {
      if (esCoincidencia(m)) return m;
    }
    return intro.horizonte;
  })();

  const marcarCoincidencia = () => {
    if (!coincidioRef.current) {
      coincidioRef.current = true;
      setCoincidioAlgunaVez(true);
      onCoincidencia();
    }
  };

  // Animación suave hacia `objetivo` o reproducción continua
  useEffect(() => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }

    if (reproduciendo) {
      let ultimo = Date.now();
      const velocidad = 1.65; // minutos simulados por segundo
      const tick = () => {
        const ahora = Date.now();
        const dt = Math.min(0.05, (ahora - ultimo) / 1000);
        ultimo = ahora;
        const siguiente = Math.min(primerEncuentro, tiempoRef.current + dt * velocidad);
        tiempoRef.current = siguiente;
        setTiempo(siguiente);
        if (siguiente >= primerEncuentro - 0.001) {
          tiempoRef.current = primerEncuentro;
          setTiempo(primerEncuentro);
          setObjetivo(primerEncuentro);
          setReproduciendo(false);
          marcarCoincidencia();
          return;
        }
        animRef.current = requestAnimationFrame(tick);
      };
      animRef.current = requestAnimationFrame(tick);
      return () => {
        if (animRef.current !== null) cancelAnimationFrame(animRef.current);
      };
    }

    const desde = tiempoRef.current;
    const hasta = objetivo;
    if (Math.abs(hasta - desde) < 0.001) return;

    const inicio = Date.now();
    const duracion = Math.min(850, Math.max(420, Math.abs(hasta - desde) * 320));
    const tick = () => {
      const p = Math.min(1, (Date.now() - inicio) / duracion);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      const actual = desde + (hasta - desde) * eased;
      tiempoRef.current = actual;
      setTiempo(actual);
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        tiempoRef.current = hasta;
        setTiempo(hasta);
        if (esCoincidencia(Math.round(hasta))) {
          marcarCoincidencia();
        }
      }
    };
    animRef.current = requestAnimationFrame(tick);

    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objetivo, reproduciendo]);

  // Pulso suave del halo dorado cuando coinciden
  useEffect(() => {
    if (!coincidioAlgunaVez) return;
    let raf: number;
    const inicio = Date.now();
    const loop = () => {
      const s = (Math.sin((Date.now() - inicio) / 280) + 1) / 2;
      setPulso(s);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [coincidioAlgunaVez]);

  const siguienteLlegada = () => {
    setReproduciendo(false);
    const base = Math.floor(objetivo + 1e-6);
    const sig = (cada: number) => (Math.floor(base / cada) + 1) * cada;
    const proximo = Math.min(sig(cicloA.cada), sig(cicloB.cada));
    if (proximo <= intro.horizonte) {
      setObjetivo(proximo);
    }
  };

  const togglePlay = () => {
    if (reproduciendo) {
      setReproduciendo(false);
      setObjetivo(tiempoRef.current);
      return;
    }
    if (tiempoRef.current >= primerEncuentro - 0.05) {
      tiempoRef.current = 0;
      setTiempo(0);
      setObjetivo(0);
    }
    setReproduciendo(true);
  };

  const reiniciar = () => {
    setReproduciendo(false);
    tiempoRef.current = 0;
    setTiempo(0);
    setObjetivo(0);
  };

  const busA = posicionBus(tiempo, cicloA.cada);
  const busB = posicionBus(tiempo, cicloB.cada);
  const minutoEntero = Math.round(tiempo);
  const enMeta = tiempo > 0.2 && busA.enParadero && busB.enParadero;

  const pxLinea = (m: number) => 22 + (m / intro.horizonte) * 276;

  const estadoTexto =
    tiempo < 0.05
      ? 'Minuto 0 · Salen juntos'
      : enMeta
        ? `¡Minuto ${minutoEntero}! Llegan juntos`
        : busA.enParadero && Math.abs(tiempo - minutoEntero) < 0.08
          ? `Minuto ${minutoEntero} · Pasa el ${cicloA.nombre}`
          : busB.enParadero && Math.abs(tiempo - minutoEntero) < 0.08
            ? `Minuto ${minutoEntero} · Pasa el ${cicloB.nombre}`
            : `Avanzando · min ${tiempo.toFixed(1)}`;

  return (
    <View style={styles.contenedor}>
      {/* Cabecera con reloj digital y estado */}
      <View style={styles.cabecera}>
        <View style={[styles.relojBadge, enMeta && styles.relojBadgeOro]}>
          <Ionicons name="time-outline" size={16} color={enMeta ? COLOR_ORO : '#c7d2fe'} />
          <Text style={[styles.relojHora, enMeta && { color: COLOR_ORO }]}>{horaDigital(tiempo)}</Text>
        </View>
        <View style={[styles.estadoBadge, enMeta && styles.estadoBadgeOro]}>
          <Text style={[styles.estadoTexto, enMeta && { color: COLOR_ORO }]} numberOfLines={1}>
            {estadoTexto}
          </Text>
        </View>
      </View>

      {/* Escenario animado: calle de 2 pistas + paradero + buses */}
      <View style={styles.escenaCaja}>
        <Svg width="100%" height={154} viewBox="0 0 320 154">
          {/* Asfalto */}
          <Rect x={0} y={14} width={320} height={124} rx={12} fill="#0f172a" />
          {/* Vereda superior e inferior */}
          <Rect x={0} y={14} width={320} height={8} fill="#1e293b" />
          <Rect x={0} y={130} width={320} height={8} fill="#1e293b" />

          {/* Línea central segmentada entre pistas */}
          <Line
            x1={10}
            y1={76}
            x2={262}
            y2={76}
            stroke="#475569"
            strokeWidth={2}
            strokeDasharray="10 8"
          />

          {/* Etiquetas sutiles de carril */}
          <SvgText x={14} y={35} fill="rgba(129,140,248,0.65)" fontSize={9.5} fontWeight="bold">
            PISTA A · cada {cicloA.cada} min
          </SvgText>
          <SvgText x={14} y={91} fill="rgba(34,211,238,0.65)" fontSize={9.5} fontWeight="bold">
            PISTA B · cada {cicloB.cada} min
          </SvgText>

          {/* Zona del paradero a la derecha */}
          <Rect
            x={268}
            y={22}
            width={44}
            height={108}
            rx={8}
            fill={enMeta ? 'rgba(251,191,36,0.16)' : 'rgba(148,163,184,0.08)'}
            stroke={enMeta ? COLOR_ORO : '#334155'}
            strokeWidth={enMeta ? 2 : 1}
          />
          {/* Línea de detención en el paradero */}
          <Line
            x1={270}
            y1={24}
            x2={270}
            y2={128}
            stroke={enMeta ? COLOR_ORO : '#64748b'}
            strokeWidth={2}
            strokeDasharray="4 4"
          />

          {/* Techo y señal del paradero */}
          <Rect x={278} y={34} width={26} height={84} rx={5} fill="#1e293b" stroke="#475569" strokeWidth={1} />
          <Circle cx={291} cy={52} r={10} fill={enMeta ? COLOR_ORO : '#4f46e5'} />
          <SvgText
            x={291}
            y={56}
            fill={enMeta ? '#0f172a' : '#ffffff'}
            fontSize={12}
            fontWeight="bold"
            textAnchor="middle">
            P
          </SvgText>
          <SvgText x={291} y={77} fill="#cbd5e1" fontSize={8} fontWeight="bold" textAnchor="middle">
            PARA
          </SvgText>
          <SvgText x={291} y={88} fill="#cbd5e1" fontSize={8} fontWeight="bold" textAnchor="middle">
            DERO
          </SvgText>

          {/* Halo dorado pulsante cuando ambos buses coinciden */}
          {enMeta && (
            <>
              <Circle
                cx={248}
                cy={76}
                r={36 + pulso * 10}
                fill="none"
                stroke={COLOR_ORO}
                strokeWidth={2}
                opacity={0.55 - pulso * 0.35}
              />
              <Line
                x1={X_PARADERO + ANCHO_BUS / 2}
                y1={46}
                x2={X_PARADERO + ANCHO_BUS / 2}
                y2={116}
                stroke={COLOR_ORO}
                strokeWidth={2.5}
                strokeDasharray="4 3"
              />
            </>
          )}

          {/* Bus A (arriba) y Bus B (abajo) */}
          <BusSvg x={busA.x} y={39} color={COLOR_A} techo="#4f46e5" letra="A" brillo={busA.enParadero && tiempo > 0} />
          <BusSvg x={busB.x} y={95} color={COLOR_B} techo="#0891b2" letra="B" brillo={busB.enParadero && tiempo > 0} />

          {/* Insignia de encuentro */}
          {enMeta && (
            <G transform="translate(154, 62)">
              <Rect x={0} y={0} width={92} height={24} rx={12} fill={COLOR_ORO} />
              <SvgText x={46} y={15.5} fill="#0f172a" fontSize={10.5} fontWeight="bold" textAnchor="middle">
                ¡JUNTOS! min {minutoEntero}
              </SvgText>
            </G>
          )}
        </Svg>
      </View>

      {/* Línea de tiempo sincronizada debajo */}
      <View style={styles.lineaCaja}>
        <Svg width="100%" height={92} viewBox="0 0 320 92">
          {/* Pista A */}
          <Line x1={pxLinea(0)} y1={24} x2={pxLinea(intro.horizonte)} y2={24} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
          <Line
            x1={pxLinea(0)}
            y1={24}
            x2={pxLinea(Math.min(tiempo, intro.horizonte))}
            y2={24}
            stroke={COLOR_A}
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Pista B */}
          <Line x1={pxLinea(0)} y1={56} x2={pxLinea(intro.horizonte)} y2={56} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
          <Line
            x1={pxLinea(0)}
            y1={56}
            x2={pxLinea(Math.min(tiempo, intro.horizonte))}
            y2={56}
            stroke={COLOR_B}
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Puntos de llegada de cada bus */}
          {intro.ciclos.map((c, i) => {
            const y = i === 0 ? 24 : 56;
            const col = i === 0 ? COLOR_A : COLOR_B;
            return Array.from({ length: Math.floor(intro.horizonte / c.cada) }, (_, k) => (k + 1) * c.cada).map((m) => {
              const visto = tiempo >= m - 0.05;
              const coincide = esCoincidencia(m);
              return (
                <G key={`${i}-${m}`}>
                  {visto && coincide && (
                    <Circle cx={pxLinea(m)} cy={y} r={10 + pulso * 2.5} fill="rgba(251,191,36,0.22)" />
                  )}
                  <Circle
                    cx={pxLinea(m)}
                    cy={y}
                    r={visto && coincide ? 6.5 : 4.5}
                    fill={visto ? (coincide ? COLOR_ORO : col) : '#0f172a'}
                    stroke={visto ? (coincide ? '#fef08a' : col) : '#475569'}
                    strokeWidth={1.6}
                  />
                </G>
              );
            });
          })}

          {/* Aguja viva del reloj */}
          <Line
            x1={pxLinea(Math.min(tiempo, intro.horizonte))}
            y1={8}
            x2={pxLinea(Math.min(tiempo, intro.horizonte))}
            y2={70}
            stroke={COLOR_ORO}
            strokeWidth={2}
            strokeDasharray="3 3"
          />

          {/* Marcas de minutos */}
          {Array.from({ length: intro.horizonte + 1 }, (_, m) => m)
            .filter((m) => m % 2 === 0)
            .map((m) => {
              const resalta = tiempo >= m - 0.05 && esCoincidencia(m);
              return (
                <SvgText
                  key={`t-${m}`}
                  x={pxLinea(m)}
                  y={86}
                  fill={resalta ? COLOR_ORO : '#94a3b8'}
                  fontSize={resalta ? 12 : 10.5}
                  fontWeight="bold"
                  textAnchor="middle">
                  {m}
                </SvgText>
              );
            })}
        </Svg>
      </View>

      {/* Controles táctiles */}
      <View style={styles.controles}>
        <Pressable
          onPress={siguienteLlegada}
          disabled={objetivo >= intro.horizonte}
          style={({ pressed }) => [
            styles.btnPaso,
            { opacity: objetivo >= intro.horizonte ? 0.4 : pressed ? 0.85 : 1 },
          ]}>
          <Ionicons name="play-skip-forward" size={18} color={COLOR_ORO} />
          <Text style={styles.btnPasoTexto}>Siguiente llegada</Text>
        </Pressable>

        <Pressable
          onPress={togglePlay}
          style={({ pressed }) => [styles.btnPlay, { opacity: pressed ? 0.85 : 1 }]}>
          <Ionicons name={reproduciendo ? 'pause' : 'play'} size={18} color="#c4b5fd" />
          <Text style={styles.btnPlayTexto}>{reproduciendo ? 'Pausar' : 'Ver fluido'}</Text>
        </Pressable>

        {tiempo > 0 && (
          <Pressable
            onPress={reiniciar}
            accessibilityLabel="Reiniciar animación"
            style={({ pressed }) => [styles.btnIcono, { opacity: pressed ? 0.75 : 1 }]}>
            <Ionicons name="refresh" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/**
 * Pizarra visual de múltiplos como fichas por bus. Los valores que el estudiante ya descubrió
 * se iluminan en dorado para conectar visualmente la cuenta con el concepto de MCM.
 */
export function PizarraMultiplos({
  datos,
  resaltados,
}: {
  datos: Pick<PizarraCiclos, 'filas'>;
  resaltados: number[];
}) {
  return (
    <View style={styles.pizarraChips}>
      {datos.filas.map((fila) => (
        <View key={fila.nombre} style={styles.filaChips}>
          <View style={styles.filaCabecera}>
            <View style={[styles.puntoBus, { backgroundColor: fila.color }]} />
            <Text style={styles.filaNombre}>{fila.nombre}</Text>
          </View>
          <View style={styles.chipsWrap}>
            {fila.valores.map((v) => {
              const activo = resaltados.includes(v);
              return (
                <View
                  key={v}
                  style={[
                    styles.chip,
                    activo
                      ? { backgroundColor: 'rgba(251,191,36,0.20)', borderColor: COLOR_ORO }
                      : { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: `${fila.color}44` },
                  ]}>
                  <Text style={[styles.chipTexto, activo ? { color: COLOR_ORO } : { color: colors.text }]}>
                    {v}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

/** Visual de verificación (Paso 2): línea de 0 a 24 min con los saltos de 6 del Bus A. */
export function VisualSaltosBus({ resuelto }: { resuelto: boolean }) {
  const px = (m: number) => 22 + (m / 24) * 256;
  const saltos = [0, 6, 12, 18];
  return (
    <Svg width="100%" height={98} viewBox="0 0 300 98">
      <SvgText x={22} y={18} fill={COLOR_A} fontSize={11.5} fontWeight="bold">
        Bus A · cada 6 min hasta el min 24
      </SvgText>
      {/* Arcos de cada vuelta de 6 min */}
      {saltos.map((inicio, idx) => {
        const x1 = px(inicio);
        const x2 = px(inicio + 6);
        const xm = (x1 + x2) / 2;
        return (
          <G key={inicio}>
            <Path
              d={`M ${x1} 58 Q ${xm} 24 ${x2} 58`}
              stroke={resuelto ? COLOR_ORO : COLOR_A}
              strokeWidth={2.2}
              fill="none"
              strokeDasharray={resuelto ? undefined : '4 3'}
            />
            <SvgText
              x={xm}
              y={35}
              fill={resuelto ? COLOR_ORO : '#c7d2fe'}
              fontSize={10}
              fontWeight="bold"
              textAnchor="middle">
              {resuelto ? `#${idx + 1}` : '+6'}
            </SvgText>
          </G>
        );
      })}
      {/* Recta base */}
      <Line x1={px(0)} y1={58} x2={px(24)} y2={58} stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />
      {[0, 6, 12, 18, 24].map((m) => (
        <G key={m}>
          <Circle cx={px(m)} cy={58} r={m === 24 ? 6 : 4} fill={m === 24 ? COLOR_ORO : COLOR_A} />
          <SvgText
            x={px(m)}
            y={82}
            fill={m === 24 ? COLOR_ORO : '#cbd5e1'}
            fontSize={11.5}
            fontWeight="bold"
            textAnchor="middle">
            {m}
          </SvgText>
        </G>
      ))}
    </Svg>
  );
}

function SemaforoSvg({
  x,
  titulo,
  ritmo,
  color,
  resuelto,
}: {
  x: number;
  titulo: string;
  ritmo: string;
  color: string;
  resuelto: boolean;
}) {
  return (
    <G transform={`translate(${x}, 10)`}>
      {/* Poste */}
      <Rect x={27} y={66} width={6} height={22} rx={2} fill="#334155" />
      {/* Carcasa */}
      <Rect
        x={10}
        y={4}
        width={40}
        height={64}
        rx={10}
        fill="#1e293b"
        stroke={resuelto ? '#22c55e' : '#475569'}
        strokeWidth={1.6}
      />
      {/* Luces: roja apagada, amarilla apagada, verde encendida */}
      <Circle cx={30} cy={18} r={6} fill="#3f1d24" />
      <Circle cx={30} cy={36} r={6} fill="#3f3314" />
      <Circle cx={30} cy={54} r={10} fill="rgba(34,197,94,0.22)" />
      <Circle cx={30} cy={54} r={6.5} fill="#22c55e" />
      {/* Etiqueta */}
      <SvgText x={30} y={102} fill={color} fontSize={11} fontWeight="bold" textAnchor="middle">
        {titulo}
      </SvgText>
      <SvgText x={30} y={116} fill="#cbd5e1" fontSize={11.5} fontWeight="bold" textAnchor="middle">
        {ritmo}
      </SvgText>
    </G>
  );
}

/** Visual de práctica independiente (Paso 4): dos semáforos sin tabla de múltiplos. */
export function VisualSemaforos({ resuelto }: { resuelto: boolean }) {
  return (
    <Svg width="100%" height={134} viewBox="0 0 300 134">
      <SemaforoSvg x={50} titulo="Semáforo 1" ritmo="cada 9 s" color={COLOR_A} resuelto={resuelto} />
      <SemaforoSvg x={190} titulo="Semáforo 2" ritmo="cada 12 s" color={COLOR_B} resuelto={resuelto} />
      {resuelto && (
        <G transform="translate(115, 42)">
          <Rect x={0} y={0} width={70} height={24} rx={12} fill="#22c55e" />
          <SvgText x={35} y={16} fill="#0f172a" fontSize={11} fontWeight="bold" textAnchor="middle">
            36 seg
          </SvgText>
        </G>
      )}
    </Svg>
  );
}

/** Gráfico animado de cierre (Bus A cada 6 min, Bus B cada 8 min hasta el 2.º encuentro en 48). */
export function GraficoBusesAnimado() {
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    let raf: number;
    const inicio = Date.now();
    const duracion = 1300;
    const tick = () => {
      const p = Math.min(1, (Date.now() - inicio) / duracion);
      const eased = 1 - Math.pow(1 - p, 3);
      setProgreso(eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const tope = 48;
  const minActual = progreso * tope;
  const px = (min: number) => 22 + min * (256 / tope);

  const fila = (cada: number, y: number, color: string) =>
    Array.from({ length: Math.floor(tope / cada) }, (_, i) => (i + 1) * cada).map((m) => {
      const visible = minActual >= m - 0.5;
      if (!visible) return null;
      const coincide = m % 24 === 0;
      return (
        <G key={`${cada}-${m}`}>
          {coincide && <Circle cx={px(m)} cy={y} r={11} fill="rgba(251,191,36,0.22)" />}
          <Circle cx={px(m)} cy={y} r={coincide ? 6.5 : 4} fill={coincide ? COLOR_ORO : color} />
        </G>
      );
    });

  return (
    <Svg width="100%" height={155} viewBox="0 0 300 155">
      <SvgText x={22} y={22} fill={COLOR_A} fontSize={12} fontWeight="bold">
        Bus A (cada 6 min)
      </SvgText>
      <Line x1={px(0)} y1={42} x2={px(tope)} y2={42} stroke="#334155" strokeWidth={2.5} strokeLinecap="round" />
      <Line x1={px(0)} y1={42} x2={px(minActual)} y2={42} stroke={COLOR_A} strokeWidth={2.5} strokeLinecap="round" />
      {fila(6, 42, COLOR_A)}

      <SvgText x={22} y={82} fill={COLOR_B} fontSize={12} fontWeight="bold">
        Bus B (cada 8 min)
      </SvgText>
      <Line x1={px(0)} y1={102} x2={px(tope)} y2={102} stroke="#334155" strokeWidth={2.5} strokeLinecap="round" />
      <Line x1={px(0)} y1={102} x2={px(minActual)} y2={102} stroke={COLOR_B} strokeWidth={2.5} strokeLinecap="round" />
      {fila(8, 102, COLOR_B)}

      {[24, 48].map((m) =>
        minActual >= m - 0.4 ? (
          <Line
            key={m}
            x1={px(m)}
            y1={32}
            x2={px(m)}
            y2={112}
            stroke={COLOR_ORO}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
        ) : null
      )}

      {[0, 24, 48].map((m) => (
        <SvgText
          key={m}
          x={px(m)}
          y={136}
          fill={m > 0 && minActual >= m - 0.4 ? COLOR_ORO : '#cbd5e1'}
          fontSize={12}
          fontWeight="bold"
          textAnchor="middle">
          {m} min
        </SvgText>
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', gap: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  relojBadge: {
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
  relojBadgeOro: {
    backgroundColor: 'rgba(251,191,36,0.16)',
    borderColor: 'rgba(251,191,36,0.55)',
  },
  relojHora: { color: '#e0e7ff', fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  estadoBadge: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'flex-end',
  },
  estadoBadgeOro: {
    backgroundColor: 'rgba(251,191,36,0.12)',
  },
  estadoTexto: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },
  escenaCaja: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: colors.border,
  },
  lineaCaja: {
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(15,23,42,0.75)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  controles: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnPaso: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 48,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLOR_ORO,
    backgroundColor: 'rgba(251,191,36,0.12)',
  },
  btnPasoTexto: { color: COLOR_ORO, fontSize: 14.5, fontWeight: '800' },
  btnPlay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.45)',
    backgroundColor: 'rgba(124,58,237,0.14)',
  },
  btnPlayTexto: { color: '#ddd6fe', fontSize: 13.5, fontWeight: '700' },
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
  pizarraChips: { width: '100%', gap: 12 },
  filaChips: { gap: 6 },
  filaCabecera: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  puntoBus: { width: 10, height: 10, borderRadius: 5 },
  filaNombre: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    minWidth: 38,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
  },
  chipTexto: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
