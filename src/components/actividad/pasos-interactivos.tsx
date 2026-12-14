import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { AyudaTutorPaso } from '@/components/actividad/ayuda-tutor-paso';
import { Colors } from '@/constants/theme';
import { consultaPorQue } from '@/lib/tutor-paso';
import type {
  PasoClasificar,
  PasoCompletarHueco,
  PasoEmparejar,
  PasoGuiado,
  PasoOrdenar,
  PasoVerdaderoFalso,
} from '@/lib/actividades';

const colors = Colors.dark;

/** Flashcard rápida Verdadero / Falso con dos botones táctiles grandes. */
export function PasoVerdaderoFalsoVista({
  paso,
  elegida,
  acertado,
  onElegir,
}: {
  paso: PasoVerdaderoFalso;
  elegida: boolean | null;
  acertado: boolean;
  onElegir: (valor: boolean) => void;
}) {
  const botones: { valor: boolean; etiqueta: string; icono: 'checkmark-circle' | 'close-circle'; color: string }[] = [
    { valor: true, etiqueta: 'Verdadero', icono: 'checkmark-circle', color: '#4ade80' },
    { valor: false, etiqueta: 'Falso', icono: 'close-circle', color: '#f87171' },
  ];

  return (
    <View style={{ gap: 12 }}>
      <View style={[styles.flashcard, acertado && styles.flashcardOk]}>
        <Text style={styles.flashcardTexto}>{paso.afirmacion}</Text>
      </View>

      <View style={styles.vfFila}>
        {botones.map((b) => {
          const seleccionada = elegida === b.valor;
          const esCorrectaMostrada = acertado && paso.esVerdadero === b.valor;
          return (
            <Pressable
              key={b.etiqueta}
              disabled={acertado}
              onPress={() => onElegir(b.valor)}
              style={({ pressed }) => [
                styles.vfBtn,
                seleccionada && !acertado && { borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.18)' },
                esCorrectaMostrada && { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.16)' },
                pressed && { opacity: 0.85 },
              ]}>
              <Ionicons
                name={b.icono}
                size={24}
                color={esCorrectaMostrada ? '#4ade80' : seleccionada ? '#c4b5fd' : b.color}
              />
              <Text style={styles.vfTexto}>{b.etiqueta}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Conecta parejas tipo Duolingo: el estudiante toca un elemento a la izquierda y su par
 * a la derecha. Al completar todas las parejas se marca automáticamente como acertado.
 */
export function PasoEmparejarVista({
  paso,
  acertado,
  onError,
  onCompletado,
}: {
  paso: PasoEmparejar;
  acertado: boolean;
  onError: (mensaje: string) => void;
  onCompletado: () => void;
}) {
  const [selIzq, setSelIzq] = useState<number | null>(null);
  const [emparejados, setEmparejados] = useState<number[]>(() =>
    acertado ? paso.pares.map((_, i) => i) : []
  );

  const listaEmp = acertado ? paso.pares.map((_, i) => i) : emparejados;

  const tocarIzq = (idx: number) => {
    if (acertado || listaEmp.includes(idx)) return;
    setSelIzq((prev) => (prev === idx ? null : idx));
  };

  const tocarDer = (idxOriginal: number) => {
    if (acertado || listaEmp.includes(idxOriginal)) return;
    if (selIzq === null) {
      onError('Primero toca una tarjeta de la columna izquierda y luego su pareja a la derecha.');
      return;
    }
    if (selIzq === idxOriginal) {
      const nuevos = [...listaEmp, idxOriginal];
      setEmparejados(nuevos);
      setSelIzq(null);
      if (nuevos.length === paso.pares.length) {
        onCompletado();
      }
    } else {
      setSelIzq(null);
      onError(paso.pares[selIzq].pistaError ?? 'Esa pareja no coincide. Fíjate si sube (más de 1) o baja (menos de 1).');
    }
  };

  const filaAlto = 54;
  const filaGap = 10;
  const totalAlto = paso.pares.length * filaAlto + Math.max(0, paso.pares.length - 1) * filaGap;
  const centroY = (fila: number) => fila * (filaAlto + filaGap) + filaAlto / 2;

  return (
    <View style={styles.emparejarGrid}>
      <View style={styles.columna}>
        {paso.pares.map((par, i) => {
          const listo = listaEmp.includes(i);
          const activo = selIzq === i;
          return (
            <Pressable
              key={`izq-${i}`}
              disabled={listo || acertado}
              onPress={() => tocarIzq(i)}
              style={({ pressed }) => [
                styles.parBtn,
                activo && styles.parBtnActivo,
                listo && styles.parBtnOk,
                pressed && { opacity: 0.85 },
              ]}>
              <Text style={[styles.parTexto, listo && { color: '#86efac' }]} numberOfLines={2}>
                {par.izquierda}
              </Text>
              {listo && <Ionicons name="checkmark-circle" size={16} color="#4ade80" />}
            </Pressable>
          );
        })}
      </View>

      {/* Conectores SVG con puntos y curvas Bézier brillantes */}
      <Svg width={44} height={totalAlto} viewBox={`0 0 44 ${totalAlto}`}>
        {/* Curvas de parejas conectadas */}
        {listaEmp.map((idxOrig) => {
          const filaDer = paso.ordenDerecha.indexOf(idxOrig);
          if (filaDer < 0) return null;
          const y1 = centroY(idxOrig);
          const y2 = centroY(filaDer);
          return (
            <Path
              key={`curva-${idxOrig}`}
              d={`M 5 ${y1} C 22 ${y1}, 22 ${y2}, 39 ${y2}`}
              stroke={acertado ? '#4ade80' : '#a78bfa'}
              strokeWidth={2.6}
              fill="none"
              strokeLinecap="round"
            />
          );
        })}
        {/* Puntos ancla izquierdos */}
        {paso.pares.map((_, i) => {
          const listo = listaEmp.includes(i);
          const activo = selIzq === i;
          return (
            <Circle
              key={`dot-l-${i}`}
              cx={5}
              cy={centroY(i)}
              r={activo ? 5 : 4}
              fill={listo ? (acertado ? '#4ade80' : '#a78bfa') : activo ? '#c4b5fd' : '#475569'}
            />
          );
        })}
        {/* Puntos ancla derechos */}
        {paso.ordenDerecha.map((idxOrig, filaDer) => {
          const listo = listaEmp.includes(idxOrig);
          return (
            <Circle
              key={`dot-r-${idxOrig}`}
              cx={39}
              cy={centroY(filaDer)}
              r={4}
              fill={listo ? (acertado ? '#4ade80' : '#a78bfa') : '#475569'}
            />
          );
        })}
      </Svg>

      <View style={styles.columna}>
        {paso.ordenDerecha.map((idxOriginal) => {
          const par = paso.pares[idxOriginal];
          if (!par) return null;
          const listo = listaEmp.includes(idxOriginal);
          return (
            <Pressable
              key={`der-${idxOriginal}`}
              disabled={listo || acertado}
              onPress={() => tocarDer(idxOriginal)}
              style={({ pressed }) => [
                styles.parBtn,
                listo && styles.parBtnOk,
                pressed && { opacity: 0.85 },
              ]}>
              <Text style={[styles.parTexto, listo && { color: '#86efac' }]} numberOfLines={2}>
                {par.derecha}
              </Text>
              {listo && <Ionicons name="checkmark-circle" size={16} color="#4ade80" />}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Armador de fórmulas / secuencias tipo Duolingo: toca fichas del banco inferior para
 * colocarlas en la bandeja superior; toca una ficha puesta para devolverla al banco.
 */
export function PasoOrdenarVista({
  paso,
  elegidos,
  acertado,
  onCambio,
}: {
  paso: PasoOrdenar;
  elegidos: number[];
  acertado: boolean;
  onCambio: (nuevos: number[]) => void;
}) {
  const colocar = (idxBanco: number) => {
    if (acertado || elegidos.includes(idxBanco) || elegidos.length >= paso.solucion.length) return;
    onCambio([...elegidos, idxBanco]);
  };

  const quitar = (posSlot: number) => {
    if (acertado) return;
    onCambio(elegidos.filter((_, i) => i !== posSlot));
  };

  return (
    <View style={{ gap: 14 }}>
      {/* Bandeja de armado */}
      <View style={[styles.bandeja, acertado && styles.bandejaOk]}>
        {paso.solucion.map((_, slotIdx) => {
          const idxBanco = elegidos[slotIdx];
          const tiene = idxBanco !== undefined;
          return (
            <Pressable
              key={`slot-${slotIdx}`}
              disabled={!tiene || acertado}
              onPress={() => quitar(slotIdx)}
              style={[
                styles.slot,
                tiene && styles.slotLleno,
                acertado && styles.slotOk,
              ]}>
              <Text style={[styles.slotTexto, !tiene && styles.slotVacioTexto]}>
                {tiene ? paso.banco[idxBanco] : '?'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Banco de fichas */}
      {!acertado && (
        <View style={styles.bancoFila}>
          {paso.banco.map((ficha, idx) => {
            const usada = elegidos.includes(idx);
            return (
              <Pressable
                key={`${ficha}-${idx}`}
                disabled={usada}
                onPress={() => colocar(idx)}
                style={({ pressed }) => [
                  styles.fichaBanco,
                  usada && styles.fichaUsada,
                  pressed && { opacity: 0.8 },
                ]}>
                <Text style={[styles.fichaBancoTexto, usada && { opacity: 0.3 }]}>{ficha}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

/**
 * Mazo de clasificación rápida en 2 categorías (tipo swipe/tap Duolingo):
 * el estudiante clasifica una tarjeta a la vez hasta completar todo el mazo.
 */
export function PasoClasificarVista({
  paso,
  acertado,
  onError,
  onCompletado,
}: {
  paso: PasoClasificar;
  acertado: boolean;
  onError: (mensaje: string) => void;
  onCompletado: () => void;
}) {
  const [posicion, setPosicion] = useState(0);
  const actual = paso.items[posicion];
  const completados = acertado ? paso.items.length : posicion;

  const clasificar = (cat: 0 | 1) => {
    if (acertado || !actual) return;
    if (actual.categoria === cat) {
      const sig = posicion + 1;
      setPosicion(sig);
      if (sig >= paso.items.length) {
        onCompletado();
      }
    } else {
      onError(actual.pistaError);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      {/* Barra de progreso del mazo */}
      <View style={styles.clasifProgresoFila}>
        {paso.items.map((it, i) => (
          <View
            key={`${it.texto}-${i}`}
            style={[
              styles.clasifPunto,
              i < completados && styles.clasifPuntoOk,
              i === posicion && !acertado && styles.clasifPuntoActual,
            ]}
          />
        ))}
      </View>

      {/* Tarjeta activa del mazo */}
      {!acertado && actual ? (
        <View style={styles.clasifTarjeta}>
          <Text style={styles.clasifContador}>
            Tarjeta {posicion + 1} de {paso.items.length}
          </Text>
          <Text style={styles.clasifExpresion}>{actual.texto}</Text>
        </View>
      ) : (
        <View style={[styles.clasifTarjeta, styles.flashcardOk]}>
          <Ionicons name="checkmark-circle" size={28} color="#4ade80" />
          <Text style={[styles.clasifContador, { color: '#86efac' }]}>¡Mazo clasificado completo!</Text>
        </View>
      )}

      {/* Dos cajas destino */}
      {!acertado && (
        <View style={styles.vfFila}>
          <Pressable
            onPress={() => clasificar(0)}
            style={({ pressed }) => [styles.clasifBtn, styles.clasifBtnIzq, pressed && { opacity: 0.85 }]}>
            <Ionicons name="arrow-down-circle-outline" size={20} color="#22d3ee" />
            <Text style={[styles.clasifBtnTxt, { color: '#bae6fd' }]}>{paso.categorias[0]}</Text>
          </Pressable>
          <Pressable
            onPress={() => clasificar(1)}
            style={({ pressed }) => [styles.clasifBtn, styles.clasifBtnDer, pressed && { opacity: 0.85 }]}>
            <Ionicons name="arrow-up-circle-outline" size={20} color="#fbbf24" />
            <Text style={[styles.clasifBtnTxt, { color: '#fde68a' }]}>{paso.categorias[1]}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

/**
 * Completa la propiedad / hueco inline (estilo Brilliant): muestra la fórmula grande con un
 * hueco punteado y fichas cortas abajo que encajan dentro de la igualdad al tocarlas.
 */
export function PasoCompletarHuecoVista({
  paso,
  elegida,
  acertado,
  onElegir,
}: {
  paso: PasoCompletarHueco;
  elegida: number | null;
  acertado: boolean;
  onElegir: (idx: number) => void;
}) {
  const textoHueco = elegida !== null ? paso.opciones[elegida]?.texto ?? '?' : '?';

  return (
    <View style={{ gap: 14 }}>
      <View style={[styles.huecoCard, acertado && styles.flashcardOk]}>
        {paso.etiqueta && (
          <View style={styles.huecoEtiqueta}>
            <Text style={styles.huecoEtiquetaTxt}>{paso.etiqueta}</Text>
          </View>
        )}
        <View style={styles.huecoEcuacionFila}>
          <Text style={styles.huecoEcuacionTxt}>{paso.antes}</Text>
          <View
            style={[
              styles.huecoSlot,
              elegida !== null && !acertado && styles.slotLleno,
              acertado && styles.slotOk,
            ]}>
            <Text style={[styles.huecoSlotTxt, elegida === null && { color: '#64748b' }]}>{textoHueco}</Text>
          </View>
          {!!paso.despues && <Text style={styles.huecoEcuacionTxt}>{paso.despues}</Text>}
        </View>
      </View>

      <View style={styles.huecoOpcionesFila}>
        {paso.opciones.map((op, i) => {
          const seleccionada = elegida === i;
          const ok = acertado && !!op.correcta;
          return (
            <Pressable
              key={op.texto}
              disabled={acertado}
              onPress={() => onElegir(i)}
              style={({ pressed }) => [
                styles.huecoChip,
                seleccionada && !acertado && styles.huecoChipActiva,
                ok && styles.huecoChipOk,
                pressed && { opacity: 0.84 },
              ]}>
              <Text style={[styles.huecoChipTxt, ok && { color: '#86efac' }]}>{op.texto}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Resolución paso a paso guiada: el estudiante completa sub-pasos cortos en cadena;
 * cada sub-paso acertado queda fijo en verde y desbloquea automáticamente el siguiente.
 */
export function PasoGuiadoVista({
  paso,
  acertado,
  onError,
  onCompletado,
  leccionId,
}: {
  paso: PasoGuiado;
  acertado: boolean;
  onError: (mensaje: string) => void;
  onCompletado: () => void;
  /** Lección de la ruta: habilita «Que me lo explique el Tutor» en el «¿Por qué?» de cada sub-paso. */
  leccionId?: number;
}) {
  const [subIdx, setSubIdx] = useState(0);
  // Sub-paso resuelto cuyo «¿Por qué?» está abierto (uno a la vez)
  const [abierto, setAbierto] = useState<number | null>(null);
  const hechos = acertado ? paso.subpasos.length : subIdx;
  const actual = paso.subpasos[subIdx];

  const elegirOpcion = (i: number) => {
    if (acertado || !actual) return;
    const op = actual.opciones[i];
    if (!op) return;
    if (op.correcta) {
      const sig = subIdx + 1;
      setSubIdx(sig);
      if (sig >= paso.subpasos.length) {
        onCompletado();
      }
    } else {
      onError(op.pista ?? 'Revisa este paso e intenta de nuevo.');
    }
  };

  return (
    <View style={{ gap: 10 }}>
      {/* Desarrollo completado hasta ahora */}
      {hechos > 0 && (
        <View style={styles.guiadoHechos}>
          {paso.subpasos.slice(0, hechos).map((sp, i) => {
            const abiertoAqui = abierto === i;
            const correcta = sp.opciones.find((o) => o.correcta);
            const otras = sp.opciones.filter((o) => !o.correcta);
            return (
              <View key={sp.resumenOk} style={styles.guiadoHechoBloque}>
                <View style={styles.guiadoHechoFila}>
                  <Ionicons name="checkmark-circle" size={18} color="#4ade80" />
                  <Text style={styles.guiadoHechoTxt}>{sp.resumenOk}</Text>
                  <Pressable
                    onPress={() => setAbierto(abiertoAqui ? null : i)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={abiertoAqui ? 'Cerrar la explicación' : `Por qué: ${sp.resumenOk}`}
                    style={[styles.porQue, abiertoAqui && styles.porQueActivo]}>
                    <Text style={styles.porQueTxt}>{abiertoAqui ? 'Cerrar' : '¿Por qué?'}</Text>
                  </Pressable>
                </View>
                {abiertoAqui && (
                  <View style={styles.porQueCaja}>
                    <Text style={styles.porQuePregunta}>{sp.instruccion}</Text>
                    {correcta && (
                      <View style={styles.porQueFila}>
                        <Ionicons name="checkmark" size={16} color="#4ade80" />
                        <Text style={styles.porQueTexto}>
                          <Text style={styles.porQueOpcionOk}>{correcta.texto}</Text>
                          {sp.resumenOk.includes(correcta.texto) ? '' : ` → ${sp.resumenOk}`}
                        </Text>
                      </View>
                    )}
                    {otras.length > 0 && <Text style={styles.porQueSub}>Por qué no las otras</Text>}
                    {otras.map((o) => (
                      <View key={o.texto} style={styles.porQueFila}>
                        <Ionicons name="close" size={16} color="#f87171" />
                        <Text style={styles.porQueTexto}>
                          <Text style={styles.porQueOpcionMal}>{o.texto}</Text>
                          {o.pista ? `: ${o.pista}` : ''}
                        </Text>
                      </View>
                    ))}
                    {leccionId !== undefined && (
                      <AyudaTutorPaso
                        key={`porque-${i}`}
                        leccionId={leccionId}
                        consulta={consultaPorQue({
                          problema: paso.pregunta,
                          instruccion: sp.instruccion,
                          correcta: correcta?.texto ?? sp.resumenOk,
                          resumen: sp.resumenOk,
                          otras: otras.map((o) => o.texto),
                        })}
                        seguimiento="No me quedó claro. Explícamelo de otra forma, más simple y con un ejemplo cotidiano."
                        titulo="Que me lo explique el Tutor"
                        subtitulo="Usa 1 consulta de tu cupo diario"
                        nota="Es un ejemplo resuelto: el Tutor puede usar el resultado para explicarlo."
                        otraVez="No me quedó claro, explícalo de otra forma"
                      />
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* Sub-paso activo */}
      {!acertado && actual && (
        <View style={styles.guiadoCard}>
          <Text style={styles.guiadoInstruccion}>{actual.instruccion}</Text>
          <View style={styles.guiadoOpciones}>
            {actual.opciones.map((op, i) => (
              <Pressable
                key={op.texto}
                onPress={() => elegirOpcion(i)}
                style={({ pressed }) => [styles.guiadoChip, pressed && { opacity: 0.84 }]}>
                <Text style={styles.guiadoChipTxt}>{op.texto}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flashcard: {
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#1e293b',
    borderWidth: 1.4,
    borderColor: 'rgba(139,92,246,0.4)',
  },
  flashcardOk: { borderColor: 'rgba(74,222,128,0.55)', backgroundColor: 'rgba(34,197,94,0.08)' },
  flashcardTexto: { color: '#ffffff', fontSize: 17, fontWeight: '700', lineHeight: 24, textAlign: 'center' },
  vfFila: { flexDirection: 'row', gap: 10 },
  vfBtn: {
    flex: 1,
    height: 60,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  vfTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  emparejarGrid: { flexDirection: 'row', alignItems: 'center' },
  columna: { flex: 1, gap: 10 },
  parBtn: {
    height: 54,
    paddingHorizontal: 11,
    borderRadius: 13,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  parBtnActivo: { borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.18)' },
  parBtnOk: { borderColor: 'rgba(74,222,128,0.55)', backgroundColor: 'rgba(34,197,94,0.12)' },
  parTexto: { color: '#ffffff', fontSize: 14.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  bandeja: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#334155',
    justifyContent: 'center',
  },
  bandejaOk: { borderColor: 'rgba(74,222,128,0.55)', backgroundColor: 'rgba(34,197,94,0.08)' },
  slot: {
    minWidth: 74,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(30,41,59,0.55)',
  },
  slotLleno: {
    borderStyle: 'solid',
    borderColor: '#8b5cf6',
    backgroundColor: 'rgba(139,92,246,0.2)',
  },
  slotOk: { borderStyle: 'solid', borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.18)' },
  slotTexto: { color: '#ffffff', fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
  slotVacioTexto: { color: '#64748b' },
  bancoFila: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, justifyContent: 'center' },
  fichaBanco: {
    minWidth: 68,
    height: 46,
    paddingHorizontal: 15,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fichaUsada: { backgroundColor: '#0f172a', borderColor: '#1e293b' },
  fichaBancoTexto: { color: '#e0e7ff', fontSize: 15.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  clasifProgresoFila: { flexDirection: 'row', gap: 6 },
  clasifPunto: { flex: 1, height: 6, borderRadius: 999, backgroundColor: '#1e293b' },
  clasifPuntoActual: { backgroundColor: '#8b5cf6' },
  clasifPuntoOk: { backgroundColor: '#4ade80' },
  clasifTarjeta: {
    paddingVertical: 22,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#1e293b',
    borderWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.45)',
    alignItems: 'center',
    gap: 6,
  },
  clasifContador: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  clasifExpresion: { color: '#ffffff', fontSize: 28, fontWeight: '900', fontVariant: ['tabular-nums'] },
  clasifBtn: {
    flex: 1,
    minHeight: 56,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  clasifBtnIzq: { backgroundColor: 'rgba(34,211,238,0.1)', borderColor: 'rgba(34,211,238,0.45)' },
  clasifBtnDer: { backgroundColor: 'rgba(251,191,36,0.1)', borderColor: 'rgba(251,191,36,0.45)' },
  clasifBtnTxt: { fontSize: 13.5, fontWeight: '800' },
  huecoCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#131b2e',
    borderWidth: 1.5,
    borderColor: 'rgba(139,92,246,0.45)',
    alignItems: 'center',
    gap: 14,
  },
  huecoEtiqueta: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(124,58,237,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.45)',
  },
  huecoEtiquetaTxt: { color: '#ede9fe', fontSize: 12.5, fontWeight: '800' },
  huecoEcuacionFila: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  huecoEcuacionTxt: { color: '#ffffff', fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  huecoSlot: {
    minWidth: 68,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.8,
    borderStyle: 'dashed',
    borderColor: '#8b5cf6',
    backgroundColor: 'rgba(139,92,246,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  huecoSlotTxt: { color: '#ffffff', fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
  huecoOpcionesFila: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  huecoChip: {
    minWidth: '46%',
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  huecoChipActiva: { borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.2)' },
  huecoChipOk: { borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.18)' },
  huecoChipTxt: { color: '#ffffff', fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
  guiadoHechos: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.35)',
    gap: 8,
  },
  guiadoHechoBloque: { gap: 8 },
  guiadoHechoFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  porQue: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.5)',
    backgroundColor: 'rgba(124,58,237,0.12)',
  },
  porQueActivo: { backgroundColor: 'rgba(124,58,237,0.3)' },
  porQueTxt: { color: '#ddd6fe', fontSize: 12, fontWeight: '800' },
  porQueCaja: {
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#0f1629',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
  },
  porQuePregunta: { color: '#e2e8f0', fontSize: 13.5, fontWeight: '800' },
  porQueSub: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.4 },
  porQueFila: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  porQueTexto: { flex: 1, color: '#cbd5e1', fontSize: 13.5, lineHeight: 19, fontWeight: '600' },
  porQueOpcionOk: { color: '#86efac', fontWeight: '900' },
  porQueOpcionMal: { color: '#fca5a5', fontWeight: '900' },
  guiadoHechoTxt: { color: '#bbf7d0', fontSize: 13.5, fontWeight: '700', flex: 1 },
  guiadoCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#131b2e',
    borderWidth: 1.4,
    borderColor: 'rgba(139,92,246,0.45)',
    gap: 12,
  },
  guiadoInstruccion: { color: '#ffffff', fontSize: 15.5, fontWeight: '800', lineHeight: 22 },
  guiadoOpciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  guiadoChip: {
    minWidth: '30%',
    flexGrow: 1,
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1.4,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guiadoChipTxt: { color: '#e0e7ff', fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
