# Exercise 02 — Parámetros del request: longitud, corte y esfuerzo

## Concepto

Los parámetros de `messages.create` no son cosméticos: **cambian el comportamiento del modelo y lo que pagas**. Cuatro importan desde el primer día:

1. **`max_tokens`** — tope duro de tokens de salida. Cuando el modelo lo alcanza, se corta a mitad de la respuesta y `stop_reason` es `"max_tokens"`. Tómalo como defensa contra costos descontrolados y **revisa siempre `stop_reason`**: una respuesta truncada se ve igual que una normal.
2. **`stop_sequences`** — cadenas que hacen que el modelo se detenga justo antes de emitirlas. La coincidencia NO se incluye en la salida, `stop_reason` pasa a `"stop_sequence"` y `response.stop_sequence` te dice cuál se activó. Sirve para delimitadores y formatos estructurados.
3. **`system`** — instrucciones de rol, tono y formato, separadas del mensaje del usuario.
4. **`output_config.effort`** (`"low" | "medium" | "high" | "xhigh" | "max"`) — cuánto trabajo dedica el modelo a la respuesta. Claude Haiku 5.5 usa **adaptive thinking por defecto** (esfuerzo por defecto: `medium`), así que decide por sí mismo cuándo razonar antes de responder. Menos esfuerzo significa menos tokens de razonamiento, menor latencia y menor costo; más esfuerzo es para problemas difíciles.

**¿Por qué ya no hay `temperature`, `top_p` ni `top_k`?** Los tutoriales antiguos (incluida la versión anterior de este ejercicio) usaban `temperature: 0` para "determinista" y `0.9` para "creativo". Los modelos y la versión actual de la API **rechazan estos parámetros de muestreo con un error 400**, incluso con su valor por defecto. No existe un reemplazo directo: orientas la salida con el prompt, `system` y `effort`, no ajustando el muestreador. Si portas código viejo, elimínalos.

Los tokens de razonamiento se cobran como tokens de salida y cuentan contra `max_tokens`. Por eso un `max_tokens` muy pequeño combinado con un esfuerzo alto puede dejarte sin texto. Además, el `content` de la respuesta puede traer bloques `thinking` antes del bloque `text`, así que **busca el bloque de texto por `.type`** en lugar de asumir `content[0]`.

## Docs & referencias

1. **Messages API reference** — `max_tokens`, `stop_sequences`, `system`, `stop_reason`:
   → https://platform.claude.com/docs/en/api/messages
2. **Effort** — qué hace `output_config.effort` y cómo interactúa con thinking:
   → https://platform.claude.com/docs/en/build-with-claude/effort
3. **SDK README (TypeScript)** — cómo pasar parámetros a la llamada:
   → https://github.com/anthropics/anthropic-sdk-typescript
4. **Models overview** — IDs de modelo, salida máxima y precios:
   → https://platform.claude.com/docs/en/models/overview

> Tip: el SDK trae tipos de TS. Pasa el cursor sobre el objeto que le das a `messages.create` y verás todos los parámetros opcionales tipados.

## Tu tarea

Abre `starter.ts`. La función `run` debe hacer **CUATRO llamadas** a `claude-haiku-5-5`:

1. **`truncated`**: pasa un prompt `system` y un `max_tokens` pequeño (≤ 50) mientras pides una respuesta larga, de modo que el modelo se corte. Usa `output_config: { effort: "low" }` para no gastar tokens en razonamiento.
2. **`stopped`**: pasa `stop_sequences: ["5"]` y pide al modelo que cuente del 1 al 10 con dígitos separados por comas. Debe detenerse antes del `5`.
3. **`lowEffort`**: haz una pregunta de razonamiento pequeña (por ejemplo, el problema del bate y la pelota) con `output_config: { effort: "low" }`.
4. **`highEffort`**: haz la MISMA pregunta con `output_config: { effort: "high" }`. Usa un `max_tokens` holgado (unos miles) para que el razonamiento nunca deje sin espacio a la respuesta.

**No** envíes `temperature`, `top_p` ni `top_k`. Retorna `{ truncated, stopped, lowEffort, highEffort }`.

## Cómo verificar

```bash
# Desde code/, con ANTHROPIC_API_KEY configurada:
aidev verify 02-params
```

Los tests validan:
- Hiciste exactamente CUATRO llamadas al API, todas con un modelo Claude Haiku.
- Ninguna envía `temperature`, `top_p` ni `top_k`.
- Una llamada tiene `max_tokens ≤ 50` y terminó con `stop_reason: "max_tokens"`.
- Una llamada usa un prompt `system`.
- Una llamada usa `stop_sequences` y terminó con `stop_reason: "stop_sequence"`.
- Una llamada usa esfuerzo `low` y otra esfuerzo `high`.
- Cada llamada tiene un mensaje `user` no vacío y reporta uso de tokens.
- Las llamadas de esfuerzo devolvieron un bloque de texto.

## Concepto extra (opcional)

Imprime `usage.output_tokens` y `usage.output_tokens_details.thinking_tokens` de `lowEffort` y `highEffort`. En una pregunta fácil la diferencia es pequeña, porque adaptive thinking solo razona cuando decide que lo necesita. Prueba con una pregunta más difícil y compara costo y latencia.

Otro experimento: usa `max_tokens: 30` junto con `effort: "high"` en una pregunta difícil. Mira el `stop_reason` y qué tipos de bloque volvieron.
