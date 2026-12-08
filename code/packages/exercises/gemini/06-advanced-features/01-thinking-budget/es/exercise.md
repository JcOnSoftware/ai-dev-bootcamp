# Exercise 01 — Thinking tokens and thinkingLevel

## Concepto

Los modelos Gemini 3 pueden generar **tokens de razonamiento** internamente antes de emitir la respuesta visible. Piénsalo como el trabajo en papel borrador que el modelo hace pero no muestra. Mejora la calidad en matemáticas de varios pasos, lógica y generación de código — a costa de tokens de output extra (invisibles).

En Gemini 3 la superficie de control es `config.thinkingConfig.thinkingLevel`:

| Nivel | Significado |
|---|---|
| `MINIMAL` | Thinking casi apagado — lo más rápido y barato (el default de `gemini-3.5-flash-lite`) |
| `LOW` | Razonamiento ligero |
| `MEDIUM` | Balanceado (el default de `gemini-3.6-flash` y `gemini-3.8-flash`) |
| `HIGH` | Razonamiento más profundo — más lento, más tokens de thinking |

No todos los modelos aceptan todos los niveles: `gemini-3.8-flash`, por ejemplo, rechaza `MINIMAL`. El `thinkingBudget` numérico (tokens; `0` = apagado, `-1` = dinámico) es el control de Gemini 2.5. Algunos modelos Gemini 3 todavía lo aceptan, pero `gemini-3.5-flash-lite` rechaza `thinkingBudget: 0` con un error 400, así que prefiere `thinkingLevel`.

Cuando el thinking está activo, `response.usageMetadata.thoughtsTokenCount` reporta cuántos tokens se "gastaron" internamente. **Los tokens de thinking se facturan a la tarifa de output y cuentan contra `maxOutputTokens`** — inclúyelos en tus estimaciones de costo y deja espacio para ellos en el tope.

En este ejercicio resuelves un problema de palabras de varios pasos donde el thinking ayuda de verdad, e inspeccionas el desglose de uso para ver thinking vs output visible.

## Docs & referencias

1. [Guía de thinking](https://aistudio.google.com/docs/thinking) — cuándo ayuda el thinking, niveles por modelo, matemática de costos
2. [`ThinkingConfig`](https://aistudio.google.com/api-reference/generate-content#ThinkingConfig) — referencia de campos
3. [`UsageMetadata.thoughtsTokenCount`](https://aistudio.google.com/api-reference/generate-content#UsageMetadata) — dónde leer el uso de thinking

## Tu tarea

1. Llama a `generateContent` con:
   - `model`: `"gemini-3.5-flash-lite"`
   - `contents`: un problema de palabras de varios pasos que se beneficie de razonamiento (el starter incluye uno sobre trenes que se encuentran)
   - `config.thinkingConfig.thinkingLevel`: `ThinkingLevel.LOW` (importa `ThinkingLevel` desde `@google/genai`)
   - `config.maxOutputTokens`: `2048` (los tokens de thinking cuentan contra este tope)
2. Lee `response.usageMetadata`. Extrae:
   - `thoughtsTokenCount`
   - `candidatesTokenCount`
3. Retorna `{ thoughtsTokenCount, candidatesTokenCount, answer: response.text }`.

## Cómo verificar

```bash
aidev verify 01-thinking-budget
```

Los tests verifican:
- Exactamente 1 llamada a `generateContent`
- `config.thinkingConfig.thinkingLevel` del request es `LOW`, `MEDIUM` o `HIGH`
- El modelo es `gemini-3.*`
- El retorno tiene los tres campos con los tipos correctos
- **`thoughtsTokenCount > 0`** — el thinking se usó de verdad
- `candidatesTokenCount > 0` y `answer` no está vacío

## Concepto extra (opcional)

Una trampa: la gente ve que `candidatesTokenCount + promptTokenCount < totalTokenCount` y asume que le cobran doble. No es así — la diferencia es `thoughtsTokenCount`. Tu modelo de costos debe contemplar el thinking o subcontará en silencio.

¿Cuándo vale la pena el thinking? Regla aproximada:
- **Sí**: razonamiento matemático, código de varios pasos, generación de hipótesis, decisiones basadas en reglas.
- **No**: resumen simple, extracción de keywords, clasificación, tareas de formato.

Prueba el mismo prompt en `MINIMAL`, `LOW`, `MEDIUM` y `HIGH` y compara `thoughtsTokenCount` — en un problema como este pasa de cero a unos dos mil tokens. Si es consistentemente alto en tareas donde no lo necesitas, baja el nivel para esos prompts.

En loops de agentes, el thinking en el paso de planificación (p. ej., ejercicio 03 del track 05) suele valer la pena; en los turnos hoja de tool-calls suele ser desperdicio.
