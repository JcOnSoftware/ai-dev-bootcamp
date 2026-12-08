# Exercise 02 — Model selection and comparison

## Concepto

OpenAI ofrece varios modelos con distintos balances entre **capacidad, velocidad y costo**. No todos los problemas necesitan el modelo más caro: elegir bien el modelo es una habilidad crucial en producción.

Los dos modelos que vas a comparar hoy:

| Modelo | Costo (entrada/salida por 1M tokens) | Cuándo usarlo |
|--------|--------------------------------------|---------------|
| `gpt-6-luna` | $0.10 / $0.50 | Modelo pequeño de la generación actual: tareas simples, alto volumen, prototipos |
| `gpt-5.4-nano` | $0.20 / $1.25 | Nivel nano de la generación anterior: sigue disponible, pero cuesta 2x en entrada y 2.5x en salida |

Para el mismo prompt vas a obtener respuestas similares. La lección trata de **precio versus nivel**: la etiqueta de tamaño de un modelo (`nano`, `mini`) solo es comparable dentro de la misma generación. Un modelo pequeño más nuevo puede ser a la vez más barato y más capaz que uno antiguo, así que revisa siempre las páginas de precios y de deprecaciones antes de elegir un modelo por defecto.

Ambos modelos son **modelos de razonamiento**: pueden gastar "tokens de razonamiento" ocultos antes de escribir la respuesta visible, y esos tokens cuentan contra `max_completion_tokens` y se cobran como salida. Para una respuesta de una sola frase ese razonamiento es dinero desperdiciado, por eso se usa `reasoning_effort: "none"` (soportado por ambos modelos) para obtener una respuesta directa con costo y latencia predecibles.

## Docs & referencias

1. [SDK Node.js](https://github.com/openai/openai-node) — instalación y configuración del cliente
2. [Chat Completions API](https://platform.openai.com/docs/api-reference/chat/create) — referencia completa del endpoint, incluido `reasoning_effort`
3. [Models](https://platform.openai.com/docs/models) — lista de modelos con capacidades y precios

## Tu tarea

1. Abre `starter.ts`.
2. Crea un cliente OpenAI.
3. Usa el prompt `"Explain what an API is in one sentence."` para hacer **dos llamadas separadas**, ambas con `reasoning_effort: "none"`:
   - Primera llamada: modelo `"gpt-6-luna"`
   - Segunda llamada: modelo `"gpt-5.4-nano"`
4. Retorna ambas respuestas como `{ luna: ChatCompletion, nano: ChatCompletion }`.

Tip: haz las llamadas en secuencia (una después de la otra) con `await`. Las respuestas son independientes.

## Cómo verificar

```bash
aidev verify 02-model-selection
```

Los tests verifican:
- Se hacen exactamente 2 llamadas a la API
- Una usa `gpt-6-luna` y la otra `gpt-5.4-nano`
- Ambas reciben respuesta con contenido no vacío
- Ambas reportan uso de tokens
- Se retorna un objeto con propiedades `luna` y `nano`

## Concepto extra (opcional)

Puedes hacer las dos llamadas **en paralelo** con `Promise.all` para reducir la latencia total:

```typescript
const [luna, nano] = await Promise.all([
  client.chat.completions.create({ model: "gpt-6-luna", reasoning_effort: "none", ... }),
  client.chat.completions.create({ model: "gpt-5.4-nano", reasoning_effort: "none", ... }),
]);
```

Esto es útil cuando las llamadas son independientes entre sí. Si una depende del resultado de la otra, necesitas hacerlas en secuencia.
