---
name: didactica-paes
description: >-
  Guía didáctica, motor de diseño de experiencias interactivas y auditoría matemática para redactar
  explicaciones, Cuadernos, ejemplos resueltos, pistas progresivas, interactivos y ejercicios tipo
  PAES M1/M2 (DEMRE 2027) en CalculaPromedio.cl (web Laravel y app móvil Expo/RN). Activar siempre
  al crear, rediseñar o revisar contenido educativo matemático.
---

# Didáctica PAES — CalculaPromedio.cl

Estándar pedagógico y matemático para que cualquier estudiante chileno de enseñanza media (14–18 años), incluso con vacíos en matemática básica, comprenda el concepto desde cero y pueda resolver ejercicios tipo PAES por sí mismo.

---

## 1. Principio rector

Antes de aprobar cualquier explicación, visual o ejercicio, responde:

> **¿Esto ayuda realmente a que un estudiante con dificultades matemáticas comprenda y resuelva el problema por sí mismo?**

Si solo lo entretiene, le regala la respuesta o le exige memorizar una fórmula sin entender de dónde sale, **replantea el diseño**.

---

## 2. Público, tono y contexto chileno

- **Público:** Estudiantes chilenos de 14 a 18 años preparándose para PAES M1 y M2. No presupongas dominio previo de potencias, álgebra ni porcentajes.
- **Lenguaje:** Español claro, directo y cercano. Bloques breves (máximo 2–3 líneas por párrafo; cero muros de texto).
- **Contexto local:** Usa pesos chilenos (`$40.000`, `$80 millones`) y contextos cotidianos reconocibles en Chile (boletas con IVA 19%, créditos, pasajes, descuentos, escala sísmica, decibeles).
- **Simulaciones educativas:** Todo precio, tasa, crédito o sueldo ficticio debe etiquetarse explícitamente como **«Simulación educativa»**, declarando todas las condiciones (sin costos ni supuestos ocultos).

---

## 3. Secuencia obligatoria para enseñar un concepto nuevo (A → F)

Nunca partas tirando la fórmula. Construye el concepto en este orden:

1. **A. Comprender la situación:** Parte de una situación cotidiana sencilla y concreta con números redondos.
2. **B. Identificar los elementos:** Muestra visualmente los datos clave (con colores consistentes cuando corresponda) y qué significa cada uno en palabras simples.
3. **C. Construir el procedimiento:** Explica *de dónde sale* la operación o fórmula paso a paso, sin saltarte transformaciones (ej. pasar `20%` a `0,20`, o pasar de multiplicación repetida a potencia).
4. **D. Interpretar el resultado:** Explica qué significa el número obtenido dentro de la historia (no solo «da 16», sino «`$16 millones` corresponden al pie»).
5. **E. Comparar situaciones:** Cambia una variable y muestra qué ocurre (ej. subir la tasa, duplicar el plazo, aumentar el pie).
6. **F. Resolver de manera autónoma:** Cierra con un ejercicio nuevo (transferencia) sin el andamiaje visual del inicio.

---

## 4. Plantilla para Ejemplos Resueltos (Cuaderno / Ejemplos)

Todo ejemplo desarrollado debe incluir los **10 elementos** sin saltarse operaciones:

1. **Enunciado** claro y sin ambigüedades.
2. **Datos conocidos** listados.
3. **Qué se necesita calcular** (la incógnita exacta).
4. **Concepto matemático** que se aplica.
5. **Fórmula** (solo si aporta y tras explicar de dónde viene).
6. **Sustitución** de valores (mostrando conversiones de `%` a decimal o unidades).
7. **Desarrollo paso a paso** de cada operación aritmética.
8. **Resultado** destacado con su unidad (`$`, `cm²`, `%`, `dB`, etc.).
9. **Interpretación** en el contexto del problema.
10. **Comprobación** rápida (operación inversa o chequeo de sentido).

---

## 5. Retroalimentación y pistas progresivas (Cero Spoilers)

- **Nunca uses pistas genéricas** como *«Incorrecto, intenta de nuevo»*.
- **1.er error:** Diagnostica el error matemático específico detrás del número o alternativa elegida (ej. sumó descuentos `20% + 10% = 30%`, dividió en vez de buscar el exponente, olvidó el gasto operacional).
- **2.º error (Guía progresiva — «Cómo pensarlo»):**
  - *Nivel 1 (`metodo`):* Recuerda la estrategia y cómo partir el procedimiento.
  - *Nivel 2 (`metodoExtra`):* Descompone el primer paso o da una analogía **sin calcular el resultado intermedio ni revelar la respuesta final**.
- **Regla anti-spoiler visual:** Antes de que el estudiante responda, ningún gráfico, tarjeta o badge puede revelar el número buscado ni colorear en verde/rojo las opciones.

---

## 6. Estándar para ejercicios tipo PAES (DEMRE Admisión 2027)

- **Fidelidad curricular:** Diferencia siempre entre **contenido explícito M1**, **contenido explícito M2**, **previo necesario** y **profundización complementaria**. No atribuyas al DEMRE fórmulas o contenidos que no estén en el temario oficial 2027.
- **Habilidades PAES:** Etiqueta y ejercita *Resolver problemas*, *Modelar*, *Representar* y *Argumentar*.
- **4 alternativas (A, B, C, D) en banco/simulacro PAES:**
  - Una única respuesta correcta.
  - Longitudes equilibradas (±10 caracteres) y posición correcta rotada entre preguntas.
  - **Cada distractor debe ser un error real** de estudiante (valor parcial, trámite incompleto, signo invertido, suma de porcentajes), nunca un relleno absurdo.
  - Explica siempre **por qué cada alternativa incorrecta falla**.

---

## 7. Criterios UX/UI Mobile (396 px — CalculaPromedio.cl)

- **Identidad visual:** Fondo navy oscuro (`#0B1020`), tarjetas slate (`#171F33` / `#0f172a`), acentos violetas (`#8B5CF6`), alto contraste y botones táctiles grandes.
- **Una sola tarea protagonista por pantalla:** Evita tablas anchas, textos largos y listas acumuladas de pasos anteriores que empujen el teclado fuera de la vista.
- **Gráficos SVG limpios (Android/iOS):** Mantén etiquetas cortas dentro de `<SvgText>`, sin textos solapados ni líneas cruzando palabras; usa Flexbox nativo para tarjetas con texto largo.

---

## 8. Auditoría matemática obligatoria (Checklist antes de entregar)

Antes de dar por terminada cualquier lección, seeder o ejercicio, verifica explícitamente:

- [ ] **Aritmética 100% exacta:** Recalcula cada operación, porcentaje, cuota, raíz y logaritmo.
- [ ] **Condiciones de existencia declaradas:** No enseñes propiedades sin sus condiciones en ℝ (ej. en $\log_b(a)$: $a > 0$, $b > 0$, $b \neq 1$; en fracciones: denominador $\neq 0$; en raíces pares: radicando $\ge 0$).
- [ ] **Cero spoilers:** Ni en `metodoExtra`, ni en gráficos previos, ni en el texto de las opciones.
- [ ] **Honestidad científica:** Si citas estudios educativos, distingue siempre `[EVIDENCIA]` de `[HIPÓTESIS DE DISEÑO]` y jamás inventes muestras ni resultados.
- [ ] **Verificación técnica:** En web (`php -l` + seeder), en móvil (`npx tsc --noEmit` + `npx eslint`).

---

## 9. Motor de diseño de experiencias interactivas

### 9.1 Principio fundamental

Un interactivo no es un ejercicio tradicional al que se le agregaron botones, tarjetas o animaciones.

Debe constituir una experiencia de aprendizaje donde el estudiante pueda descubrir, manipular, representar, comprobar y comprender un concepto matemático.

La interacción debe tener una finalidad pedagógica.

Antes de programar, determina qué debe descubrir el estudiante y cuál es la mejor manera de conseguirlo.

### 9.2 Fase obligatoria: diseñar antes de programar

Antes de escribir código, realiza este análisis:

1. **Concepto:** ¿Qué contenido matemático se quiere enseñar?
2. **Dificultad:** ¿Qué parte suele generar confusión?
3. **Conocimiento previo:** ¿Qué necesita saber el estudiante?
4. **Error frecuente:** ¿Qué equivocación se busca corregir?
5. **Descubrimiento:** ¿Qué debería descubrir por sí mismo?
6. **Representación:** ¿Qué recurso visual ayuda a comprenderlo?
7. **Mecánica:** ¿Qué acción realizará físicamente en la pantalla?
8. **Transferencia:** ¿Cómo comprobará que puede aplicar lo aprendido en otro ejercicio?

No programes hasta tener definida una experiencia coherente con estos ocho puntos.

### 9.3 Elegir la mecánica según el concepto

No reutilices automáticamente la misma mecánica en todas las lecciones.

Selecciona la interacción que mejor represente el concepto:

- Manipular objetos matemáticos.
- Construir expresiones.
- Transformar elementos.
- Equilibrar cantidades.
- Dividir y recomponer figuras.
- Comparar representaciones.
- Descubrir patrones.
- Completar procedimientos.
- Modificar variables y observar consecuencias.
- Ordenar secuencias matemáticas.
- Construir relaciones entre diferentes representaciones.
- Detectar y corregir errores.

Puedes combinar mecánicas cuando aporten valor pedagógico.

### 9.4 Biblioteca de representaciones matemáticas

Utiliza representaciones que tengan sentido para cada contenido.

**Álgebra**

- Fichas algebraicas positivas y negativas.
- Bloques para representar coeficientes y variables.
- Modelos de área para productos de binomios.
- Balanza para comprender equivalencias.
- Descomposición visual de expresiones.

**Potencias y raíces**

- Áreas y cuadrados geométricos.
- Descomposición en factores.
- Agrupaciones y patrones.
- Relación inversa entre potencia y raíz.

**Logaritmos**

- Relación entre base, exponente y resultado.
- Construcción de potencias.
- Escalas multiplicativas.
- Transformación entre forma exponencial y logarítmica.

**Porcentajes**

- Barras de cantidades.
- Transformaciones de valores.
- Comparación antes y después.
- Multiplicadores sucesivos.

**Funciones**

- Máquinas de entrada y salida.
- Modificación de parámetros.
- Tablas de valores conectadas con gráficos.
- Comparación de comportamientos.

**Geometría**

- Construcción y transformación de figuras.
- Descomposición de áreas.
- Manipulación de ángulos y medidas.
- Visualización de relaciones espaciales.

Esta biblioteca es orientativa. Puedes proponer representaciones nuevas cuando sean mejores para el aprendizaje.

### 9.5 Progresión didáctica de cada actividad

Cada interactivo debe seguir una progresión adecuada al contenido:

**Fase 1 — Descubrir**

Presenta una situación sencilla y permite explorar el concepto sin exigir conocimientos avanzados.

**Fase 2 — Manipular**

El estudiante realiza una acción: agrupa, mueve, transforma, construye, compara o modifica.

**Fase 3 — Comprender**

Explica qué ocurrió matemáticamente y por qué ocurrió.

**Fase 4 — Aplicar**

Presenta una situación diferente donde deba utilizar lo aprendido.

**Fase 5 — Transferir**

Propone un desafío breve sin ayudas visuales excesivas para comprobar si realmente comprendió.

No todas las fases necesitan pantallas independientes. Prioriza una experiencia fluida y compacta.

### 9.6 Sistema de retroalimentación pedagógica

Cada actividad debe anticipar errores concretos.

Para cada error importante define:

- Qué respuesta o acción incorrecta podría realizar.
- Qué confusión matemática representa.
- Qué pista específica debería recibir.
- Qué nueva oportunidad tiene para intentarlo.

La retroalimentación debe enseñar a pensar, no limitarse a indicar si acertó.

No revelar resultados ni procedimientos completos antes de que el estudiante tenga oportunidad de resolver.

### 9.7 Originalidad y diversidad

Prohibido generar sistemáticamente actividades basadas en:

- Cuatro tarjetas y un botón de confirmar.
- Seleccionar una alternativa.
- Arrastrar elementos sin una finalidad matemática clara.
- Completar huecos sin comprensión conceptual.
- Simulaciones que solo cambian números.
- Animaciones decorativas que no representan operaciones.

Estas mecánicas pueden utilizarse si son realmente apropiadas, pero nunca deben ser la solución automática.

Cada nueva actividad debe justificar por qué su mecánica es adecuada para enseñar ese contenido.

### 9.8 Requisitos mobile

Diseñar primero para teléfonos de aproximadamente 396 px de ancho.

- Una tarea protagonista por pantalla.
- Interacciones táctiles cómodas.
- Objetos y controles claramente diferenciados.
- Instrucciones cortas y visibles.
- Sin necesidad de hacer zoom.
- Sin desplazamientos horizontales innecesarios.
- Respuesta visual inmediata a las acciones.
- Animaciones breves y funcionales.
- Compatibilidad con Android e iOS.
- Estados claros de selección, error, éxito y ayuda.

Evitar trasladar directamente interfaces educativas de escritorio a una pantalla móvil.

### 9.9 Auditoría de calidad didáctica

Antes de aprobar un interactivo, comprobar:

- [ ] ¿Enseña un concepto específico?
- [ ] ¿La interacción es necesaria para aprender?
- [ ] ¿El estudiante comprende qué debe hacer?
- [ ] ¿Puede descubrir algo por sí mismo?
- [ ] ¿Existe una explicación matemática detrás de cada acción?
- [ ] ¿Los errores tienen retroalimentación específica?
- [ ] ¿Existe progresión de dificultad?
- [ ] ¿Se comprueba la transferencia del aprendizaje?
- [ ] ¿La actividad es cómoda en un teléfono?
- [ ] ¿La mecánica es apropiada para el contenido y no una plantilla repetida?

Si falla en comprensión, interacción significativa o transferencia, rediseñar antes de entregar.
