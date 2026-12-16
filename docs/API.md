# API — CalculaPromedio.cl (Laravel)

Contratos de la API REST que consume la app. Backend: `pagina_con_laravel` (Laravel 12 + Sanctum).

- **Base URL (producción):** `https://calculapromedio.cl/api/v1`
- **Base URL (desarrollo local):** `http://<ip-del-pc>/pagina_con_laravel/public/api/v1` (ver `.env` → `EXPO_PUBLIC_API_URL`)
- **Auth:** token Bearer de Sanctum, **sin vencimiento**. Se invalida al cerrar sesión, eliminar la cuenta o cambiar la contraseña.
- **Formato:** JSON siempre. Enviar `Accept: application/json` y `Content-Type: application/json`.
- **Errores de validación:** HTTP 422 con el formato estándar de Laravel (`{ "message": "...", "errors": { "campo": ["..."] } }`).
- **Sin token / token revocado:** HTTP 401 `{ "message": "Unauthenticated." }` → la app debe cerrar sesión local y volver a login.
- **Rate limit login/register:** 5 intentos por minuto (HTTP 429 al superarlo).

## Convenciones

- Un token por dispositivo. Al registrar/loguear se puede enviar `device_name` (string, default `"app"`) para identificar el dispositivo.
- Los usuarios admin (`perfil_id = 1`) pueden usar la app como cualquier usuario; la API no expone funciones de admin.
- `avatar` llega como **URL completa** (no hay que prefijar nada).

## Objeto `user`

```json
{
  "id": 55,
  "nombre": "Prueba Curl",
  "email": "prueba.curl@test.com",
  "avatar": "https://calculapromedio.cl/avatars/astronaut_owl_avatar.png",
  "google": false,
  "is_premium": true,
  "premium_until": "2026-10-19T22:25:51-03:00",
  "racha": 3,
  "xp": 120,
  "telefono": null,
  "como_nos_conociste": null
}
```

- `is_premium`: `true` solo si el premium está vigente (ya calculado en el servidor).
- `premium_until`: fecha ISO 8601 o `null` si nunca tuvo premium.
- `racha`: días consecutivos de actividad (`current_streak`).
- `xp`: XP total de actividades interactivas (`SUM(xp_ganada)`). Solo lectura por ahora.
- `telefono`, `como_nos_conociste`: pueden venir `null` (son opcionales en la app).

Nota sobre el envoltorio: en `register`/`login` el `user` viene directo junto al `token`; en `GET/PATCH /me` viene bajo la clave `data` (JsonResource). Ejemplos abajo.

---

## POST /register

Crea la cuenta. Teléfono y "cómo nos conociste" son **opcionales** (se completan después en el perfil). El usuario nuevo recibe 5 días de premium de prueba.

**Request:**

```json
{
  "nombre": "Ana Pérez",
  "email": "ana@test.com",
  "password": "password123",
  "password_confirmation": "password123",
  "telefono": "987654321",
  "como_nos_conociste": "Google",
  "device_name": "Pixel 7"
}
```

(`telefono`, `como_nos_conociste` y `device_name` opcionales. `password` mínimo 8 caracteres, requiere `password_confirmation`.)

**Response 201:**

```json
{
  "token": "1|7LMmU1zspY2aXMzWodqxbJeKEigmxOVfimh95KNI89c6fc5c",
  "user": { "...": "objeto user (sin envoltorio data)" }
}
```

Correo duplicado → 422 con `errors.email`.

## POST /login

**Request:**

```json
{ "email": "ana@test.com", "password": "password123", "device_name": "Pixel 7" }
```

**Response 200:** mismo formato que register (`{ token, user }`).

Credenciales incorrectas → 422:

```json
{
  "message": "Credenciales Incorrectas",
  "errors": { "email": ["Las credenciales no coinciden con nuestros registros."] }
}
```

## POST /forgot-password

Envía al correo un enlace para restablecer la contraseña. No requiere token. El enlace abre la web (`/reset-password/{token}`): la contraseña nueva se escribe allí, la app no la maneja. Mismo servicio que la web (`PasswordResetService`).

**Request:**

```json
{ "email": "ana@test.com" }
```

**Response 200:** `{ "message": "Hemos enviado un enlace de recuperación a tu correo electrónico." }`

Correo sin cuenta o con formato inválido → 422 con `errors.email` (igual que la web, avisa si no existe la cuenta):

```json
{
  "message": "No existe ninguna cuenta con este correo electrónico.",
  "errors": { "email": ["No existe ninguna cuenta con este correo electrónico."] }
}
```

Rate limit: 5 intentos por minuto (HTTP 429 al superarlo).

## POST /reset-password

Cambia la contraseña con el token del correo de recuperación. No requiere token de sesión. El token del correo **vence a los 60 minutos** y es de **un solo uso**. Al cambiar la contraseña se revocan todos los tokens de sesión de la app (hay que volver a iniciar sesión).

**Request:**

```json
{
  "email": "ana@test.com",
  "token": "<token del enlace /reset-password/{token}>",
  "password": "nueva-clave-123",
  "password_confirmation": "nueva-clave-123"
}
```

**Response 200:** `{ "message": "Contraseña actualizada exitosamente." }`

Token incorrecto, vencido o ya usado → 422 con `errors.token`:

```json
{
  "message": "El enlace de recuperación no es válido o ha expirado.",
  "errors": { "token": ["El enlace de recuperación no es válido o ha expirado."] }
}
```

Contraseña de menos de 8 caracteres o sin coincidir con la confirmación → 422 con `errors.password`. Rate limit: 5 intentos por minuto.

Pantalla de la app: `src/app/(auth)/reset-password/[token].tsx`. Su ruta coincide con la URL del enlace del correo (`/reset-password/{token}?email=...`) para que, cuando estén configurados los enlaces de Android (ver `docs/MOBILE-LOGIN.md`), el mismo enlace abra la app.

## GET /me

Requiere `Authorization: Bearer <token>`.

**Response 200** (con envoltorio `data`):

```json
{ "data": { "...": "objeto user" } }
```

## PATCH /me

Actualiza nombre, teléfono y/o "cómo nos conociste". Todos los campos opcionales; enviar solo lo que cambie. Requiere token.

**Request:**

```json
{ "nombre": "Ana P.", "telefono": "987654321", "como_nos_conociste": "TikTok" }
```

**Response 200:** `{ "data": { "...": "objeto user actualizado" } }`

## POST /logout

Revoca **solo** el token usado en la petición. Requiere token.

**Response 200:** `{ "message": "Se cerró la sesión exitosamente" }`

Después de esto el mismo token responde 401.

## DELETE /account

Elimina la cuenta de verdad (usuario, metadatos y datos en cascada; todos los tokens quedan inválidos). Irreversible. Requiere token.

**Response 200:** `{ "message": "Cuenta eliminada exitosamente" }`

---

## POST /resolver-foto

Lee y resuelve un ejercicio a partir de una foto recortada, o recalcula con un texto corregido. Requiere token y tiene **cupo diario por usuario** (ver más abajo). Throttle: 10 por minuto.

**Request (JSON), una de dos formas:**

```json
{ "imagen": "<base64 de un JPG/PNG, sin prefijo data:>" }
```
```json
{ "expresion": "3/4 + 5/6" }
```

- `imagen`: máximo ~6 MB en base64. La app la envía ya recortada y a ≤1.600 px de ancho (JPEG, calidad 0,8).
- `expresion`: texto de hasta 800 caracteres. Se usa cuando el estudiante corrige lo que la IA leyó; no lleva imagen.

**Response 200:**

```json
{
  "expresion": "En la figura, ¿cuál es el valor de x? A) 5 B) √7 C) 7 D) 12",
  "pasos": ["De la figura leo: catetos 3 y 4.", "x² = 3² + 4²", "x = √25 = 5"],
  "resultado": "5",
  "alternativa": "A",
  "conceptos": ["Teorema de Pitágoras: hipotenusa² = cateto1² + cateto2²"],
  "restantes": 9,
  "modelo": "anthropic/claude-haiku-5.5",
  "costo_clp": 0.38
}
```

- Todo el texto viene en **texto plano** (fracciones `3/4`, símbolos `²`, `√`); no hay LaTeX.
- `alternativa`: letra A–E solo si el ejercicio trae alternativas; si no, `null`.
- `restantes`: fotos que le quedan al usuario hoy. Es `null` cuando la consulta fue solo de texto.
- `costo_clp`: referencial, para ver el gasto durante las pruebas.

**Errores:**

| Status | Cuándo | Qué hace la app |
|--------|--------|-----------------|
| 401 | Sin token o token inválido | Pide iniciar sesión |
| 422 | Falta `imagen`/`expresion` o la imagen no es JPG/PNG válida | Mensaje de `message` |
| 429 | Cupo diario agotado o throttle por minuto | Muestra `message` |
| 502 | El proveedor del modelo falló | "No se pudo analizar la foto" |
| 503 | Servicio sin configurar (falta la clave en el servidor) | Mensaje de `message` |
| 504 | El modelo no respondió a tiempo | "El análisis tardó demasiado" |

**Cupos por día (por usuario):** 15 fotos mientras rige la fase gratuita (`PREMIUM_GRATIS_HASTA`); 3 después, sin suscripción; 15 con premium individual (igual al gratuito hasta que exista la versión premium del móvil). Las correcciones de texto tienen un cupo aparte de 30. Solo se descuenta cuando el análisis sale bien.

**Privacidad:** la foto no se guarda en nuestro servidor; se reenvía al proveedor del modelo (OpenRouter). La app borra sus archivos temporales al terminar. Declarado en la política de privacidad (§1.3 y §4.6).

---

## Pendientes (no implementados aún)

| Endpoint | Estado |
|----------|--------|
| `POST /api/v1/auth/google` | Etapa 3 — login con Google (id_token) |
| Sincronización de progreso (favoritos, historial, XP) | Fase 4, fuera de la 1.1 |
| `GET /api/v1/novedades` (público) | Propuesto: avisos publicados desde `/admin` para la campana de la app. Ver `docs/NOTIFICACIONES.md` §2, capa A |
| `GET /api/v1/notificaciones` (con token) | Propuesto: notificaciones personales de la cuenta (`InAppNotification` de la web). Ver `docs/NOTIFICACIONES.md` §2, capa B |

## Ejemplos curl

```bash
# Registro
curl -X POST https://calculapromedio.cl/api/v1/register \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"nombre":"Ana","email":"ana@test.com","password":"password123","password_confirmation":"password123"}'

# Login
curl -X POST https://calculapromedio.cl/api/v1/login \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"ana@test.com","password":"password123"}'

# Me
curl https://calculapromedio.cl/api/v1/me \
  -H "Authorization: Bearer <token>" -H "Accept: application/json"
```

---

## Banco de ejercicios (requiere token, sin premium)

Mismo banco e historial (`user_responses`) que la web: serie A, ejes, dificultad y nivel M1/M2. Enunciado y solución llegan como **HTML** (tablas, SVG, exponentes) para mostrarlos en un WebView; las alternativas llegan como **texto plano** (exponentes en Unicode) para botones nativos.

### GET /banco/temas?nivel=M1|M2

```json
{ "data": [
  { "eje": "Álgebra", "total": 293,
    "dificultad": { "facil": 90, "medio": 120, "dificil": 83 },
    "respondidas": 12, "correctas": 9 }
] }
```

`nivel` es opcional (sin él cuenta todo el banco).

### GET /banco/temas/{eje}/practica?dificultad=facil|medio|dificil&nivel=M1|M2&cantidad=10

`cantidad` de 1 a 20 (por defecto 10). Primero entrega preguntas que el usuario no ha respondido, al azar; si faltan, completa con las ya respondidas. 404 si el eje no tiene preguntas con ese filtro. **No incluye solución ni cuál es la correcta.**

```json
{ "data": [
  { "id": 89638, "eje": "Álgebra", "subtema": "Ecuaciones lineales", "dificultad": "facil", "nivel": "M1",
    "enunciado_html": "<p>Se tiene la siguiente ecuación…</p>",
    "imagen_svg": null, "imagen_url": null,
    "alternativas": [ { "id": 362344, "texto": "x²" } ] }
] }
```

`imagen_svg` (SVG en línea) e `imagen_url` (URL absoluta) son excluyentes; ambos pueden ser `null`.

### POST /banco/respuesta

```json
{ "question_id": 89638, "option_id": 362344 }
```

Corrige, guarda (una respuesta por pregunta, se reescribe al responder de nuevo) y devuelve:

```json
{ "is_correct": false, "correct_option_id": 362345,
  "pista_html": "…explicación inicial…", "solucion_html": "<p>Paso 1…</p>", "video_url": null }
```

`pista_html`, `solucion_html` y `video_url` pueden ser `null`. 404 si la alternativa no pertenece a la pregunta. Límite 120 por minuto.

---

## Tutor IA del banco (requiere token)

Reutiliza la lógica del tutor de la web (DeepSeek, solo en el servidor): modo guía mientras la pregunta no se ha respondido (pistas, sin revelar la respuesta), teoría de la lección como referencia, cupo diario compartido con la web y registro de uso. **Solo acepta preguntas del banco**; no es un chat libre.

### POST /tutor/explicar

```json
{
  "question_id": 89638,
  "user_answer": "2x + 14",
  "messages": [
    { "role": "user", "content": "No entendí, ¿me lo explicas de otra forma?" }
  ]
}
```

- `question_id` (obligatorio): id de una pregunta del banco. 422 si no existe o falta.
- `user_answer` (opcional): texto de la alternativa que marcó el estudiante.
- `messages` (opcional): historial. Sin mensajes devuelve la explicación inicial (o la guía si aún no respondió); con mensajes, responde el último del usuario. El servidor recorta historiales largos.

```json
{ "explanation": "…", "remaining": 4, "log_id": 321, "is_guest": false }
```

`429` con `{ "error": "limite", "message": "…" }` al agotar el cupo diario; `503` si el tutor no está disponible. Límite de 20 por minuto.

### POST /tutor/feedback

```json
{ "log_id": 321, "helpful": false }
```

Valora una respuesta del tutor con el `log_id` que devolvió `/tutor/explicar`. `helpful: false` también sirve para **reportar** una respuesta (política de contenido generado por IA de Google Play). Solo se puede valorar un registro propio (404 si es de otro usuario); valorar dos veces no cambia el resultado.

## Desafío diario

Requieren sesión. 5 preguntas del banco (serie A), iguales para todos el mismo día. Comparte
registro (`ensayo_resultados`, eje «Desafío Diario») y racha (`StreakService`) con la web.

- `GET /desafio-diario` → `{ fecha, racha, mejor_racha, completado, resultado, detalle, preguntas }`.
  Si falta, `preguntas` trae las 5 sin solución. Si ya lo completó, `preguntas` va vacío y
  `detalle` trae por pregunta lo elegido, la correcta y la solución.
- `POST /desafio-diario` con `{ respuestas: [{ question_id, option_id }] }` (throttle 10/min).
  Corrige todo junto, guarda y responde con la misma forma que el GET ya completado.
  Un segundo envío el mismo día responde 409. Las preguntas que no son del día se ignoran.

## Errores pendientes

- `GET /banco/errores` → `{ total, por_eje: [{ eje, total }], metricas }`: preguntas cuya última respuesta fue incorrecta, más
  `metricas { respondidas, correctas, acierto, por_eje[], por_dificultad[], subtemas_debiles[] }` (última respuesta por pregunta).
- `GET /banco/errores/practica?eje=&cantidad=10&excluir=1,2` → `{ data: [pregunta] }` al azar, sin solución.
  404 si no hay errores (y no se pidió «más»). Al acertar una con `POST /banco/respuesta` deja de contarse.

## Ruta de aprendizaje (teoría)

Requieren sesión. Lecciones publicadas de la tabla `teoria`; el progreso es el mismo de la web
(`usuario_lectura_teorias`). Las rutas relativas de imágenes del HTML se devuelven absolutas.

- `GET /teoria` → `{ data: [{ id, eje, titulo, descripcion, nivel (M1|M2|bonus), etapa, orden, duracion, completada }] }`.
  `eje` usa los mismos nombres que el banco («Álgebra», «Probabilidad y Estadística»…). Sin contenido.
- `GET /teoria/{id}` → la lección: `contenido_html`, `formulas[]`, `ejemplos[{ titulo, contenido_html }]`,
  `tips[]`, `completada`, `anterior_id`, `siguiente_id` (mismo eje). 404 si no está publicada.
  Para el modo paso a paso también trae `secciones[{ titulo, html }]` (el contenido partido por `<h2>`, o `<h3>`
  en las lecciones que lo usan para sus apartados; las secciones cortas se juntan hasta ~3.500 caracteres) y
  `preguntas[{ id, enunciado, opciones, correcta, explicacion_html }]`: hasta 8, sacadas de las flashcards de la
  lección con 2 o más alternativas, mezcladas en cada llamada.
- `POST /teoria/{id}/completar` → `{ completada: true }`. Repetirlo no cambia nada.

## GET /videos (requiere token)

Videos de las lecciones publicadas (los mismos de «Videos explicativos» en la web), en el orden de la ruta. Solo YouTube: el mp4 de L8 queda fuera.

```json
{ "data": [ { "id": 34, "eje": "Probabilidad y Estadística", "titulo": "Medidas de Dispersión", "descripcion": "…",
  "nivel": "M2", "duracion": 6, "youtube_id": "QleDvZp_5sk", "completada": true } ] }
```

`GET /teoria/{id}` también trae `youtube_id` (o `null`) para el botón «Ver el video de la lección».
