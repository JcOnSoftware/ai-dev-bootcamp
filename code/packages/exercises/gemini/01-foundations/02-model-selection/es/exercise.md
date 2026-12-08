# Exercise 02 — Choosing the right Gemini model

## Concepto

No toda tarea necesita el modelo más caro. Gemini 3 cubre varios tiers de costo (precios del tier estándar a diciembre de 2026):

| Modelo | Input $/1M | Output $/1M | Cuándo usarlo |
|---|---|---|---|
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | Alto volumen, tareas simples (clasificación, extracción, respuestas cortas) |
| `gemini-3.6-flash` | $0.75 (hasta 2026-12-31, luego $1.50) | $3.75 (hasta 2026-12-31, luego $7.50) | Razonamiento más difícil, salidas más largas, trabajo con agentes — escala aquí cuando flash-lite se queda corto |

Un buen hábito de ingeniería: **empieza con el más barato y escala solo cuando la calidad falla**. La forma de construir ese hábito es correr el mismo prompt contra dos tiers y comparar tú mismo las salidas. No puedes calibrar lo que no has visto.

Un detalle de Gemini 3 importa para comparar con justicia: estos modelos **piensan por defecto**, y los tokens de thinking se facturan como output y cuentan contra `maxOutputTokens`. `gemini-3.6-flash` piensa en nivel medio por defecto, mientras que `gemini-3.5-flash-lite` usa `minimal`. Si limitas el output a 128 tokens y dejas el thinking activo, una respuesta corta puede volver vacía o truncada. En este ejercicio configuras `thinkingLevel: "minimal"` en ambas llamadas para que la única variable sea el tier del modelo.

En este ejercicio haces dos llamadas con el mismo prompt exacto, una en `flash-lite` y otra en `flash`, y retornas ambas respuestas lado a lado para inspeccionar.

## Docs & referencias

1. [Lista de modelos Gemini](https://aistudio.google.com/docs/models) — IDs de modelo vigentes, capacidades, context windows
2. [Pricing de Gemini API](https://aistudio.google.com/docs/pricing) — tarifas por 1M de tokens input/output, al día
3. [Guía de thinking de Gemini](https://aistudio.google.com/docs/thinking) — valores de `thinkingLevel` y defaults por modelo
4. [SDK `@google/genai` (README)](https://github.com/googleapis/js-genai) — uso del cliente

## Tu tarea

1. Instancia `GoogleGenAI` con la API key.
2. Define un único prompt — ej. `"Explain what an API is in one sentence."`
3. Haz DOS llamadas a `generateContent` con `config.maxOutputTokens: 128` y `config.thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }` (importa `ThinkingLevel` desde `@google/genai`):
   - Una con `model: "gemini-3.5-flash-lite"`
   - Otra con `model: "gemini-3.6-flash"`
4. Retorna ambas respuestas como `{ flashLite, flash }`.

## Cómo verificar

```bash
aidev verify 02-model-selection
```

Los tests verifican:
- Se hacen exactamente 2 llamadas a la API
- Aparecen ambos modelos (no el mismo dos veces)
- Ambas llamadas usan el mismo prompt (para comparar manzanas con manzanas)
- Ambas llamadas configuran un thinking level
- Ambas respuestas tienen candidates con text
- Ambas respuestas reportan uso de tokens
- El valor de retorno tiene las propiedades `flashLite` y `flash`

## Concepto extra (opcional)

Después de que `aidev verify` pase, prueba:

```bash
aidev run 02-model-selection --solution --full
```

Verás ambas respuestas completas más el total de tokens y el costo. En muchos casos `flash-lite` y `flash` producen respuestas cortas casi idénticas — ahí es cuando DEBERÍAS estar corriendo flash-lite en producción. Cuando el gap de calidad es obvio, ya tienes evidencia para justificar el escalamiento. Luego quita el `thinkingConfig` de la llamada a `flash` y compara `usageMetadata.thoughtsTokenCount`: ese es el razonamiento por el que estabas pagando.
