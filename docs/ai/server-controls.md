# Controles del servidor de IA (fase 6, parte sin coste)

Fecha: 2026-12-14. Rama: `revision-especialistas`.

**En esta fase no se hizo ninguna llamada real a Anthropic ni a ningún otro proveedor.** Todas las pruebas usan un proveedor falso. Gasto en Claude: 0 USD.

El intermediario está en `docs/servidor/redactor/` y tiene un solo núcleo (`nucleo.mjs`) con tres formas de ejecutarse:

- `servidor.mjs`: Node.
- `worker.mjs`: Cloudflare Workers.
- `docs/servidor/revision/functions/api/redactor.js`: Cloudflare Pages, en el mismo origen que la aplicación.

La tableta nunca tiene la clave del proveedor ni elige el proveedor.

## 1. Modos

| `REDACTOR_MODO` | Qué hace | Necesita clave | Coste |
| --- | --- | --- | --- |
| `simulado` (**por omisión**) | Valida la petición y responde con el mismo esquema que la IA real, marcado **SIMULADO** (`simulado: true`). No llama a nadie | No | 0 |
| `real` | Llama al proveedor, con todos los controles de abajo | Sí | Por uso |
| `apagado` | Rechaza todas las tareas (503) | No | 0 |

**Tener una clave configurada no activa la IA real.** Hace falta `REDACTOR_MODO=real` y todo lo demás. Por eso cambiaron tres pruebas anteriores (`etapa1`, `etapa5` e `ia`): ahora declaran el modo real de forma explícita. Conservan todas sus comprobaciones.

Las respuestas simuladas solo repiten como «dato» hasta tres valores numéricos de la entrada, con la clave de la que salen, y un bloque «generado» que dice que la respuesta es simulada. No proponen ni interpretan nada. Pasan por la misma verificación que la salida real, de modo que un número que no esté en la entrada se rechazaría. La tableta las muestra con el aviso «Respuesta SIMULADA». Si con ellas se crean variantes, quedan con `origen: simulado`.

## 2. Validación y límites por tarea

**Cuerpo de la petición.** Solo se acepta `{ tarea, resumen }`:
- `tarea` es un texto de la lista. Ya no se aceptan claves del prototipo de los objetos, como `constructor` o `toString`, que antes se colaban.
- `resumen` es un objeto.
- Cualquier otro campo da 400.

Después se vuelve a limpiar con las funciones de siempre (`limpiarEducativo` y `limpiar`): sin código del niño, sin fechas y sin texto libre.

**Tokens de entrada.** Se estiman antes de llamar, a razón de 1 token por cada 3 bytes. Es una sobreestimación en español y en JSON. Las instrucciones fijas ocupan unos 450 tokens.

**Tokens de salida.** Son el `maxTokens` de cada tarea, que no cambió su finalidad. Los topes globales opcionales `REDACTOR_MAX_ENTRADA_TOKENS` y `REDACTOR_MAX_SALIDA_TOKENS` solo pueden bajarlos.

Coste máximo de una llamada, calculado con los precios oficiales del 14 de diciembre de 2026 (USD por millón de tokens de entrada / salida):

| Tarea | Entrada máx. (tokens) | Salida máx. (tokens) | Haiku 5.5 (0.10 / 0.50) | Sonnet 5.5 (2 / 10) |
| --- | --- | --- | --- | --- |
| explicar_recomendacion | 1500 | 500 | 0.00040 | 0.0080 |
| resumir_sesiones | 2500 | 600 | 0.00055 | 0.0110 |
| proponer_actividades | 3000 | 700 | 0.00065 | 0.0130 |
| variantes | 3500 | 900 | 0.00080 | 0.0160 |
| adaptar_instrucciones | 1200 | 500 | 0.00037 | 0.0074 |
| apoyos_visuales | 2500 | 500 | 0.00050 | 0.0100 |
| plan_educativo | 3500 | 900 | 0.00080 | 0.0160 |
| oportunidades_generalizacion | 2000 | 600 | 0.00050 | 0.0100 |
| informe_longitudinal | 6000 | 1000 | 0.00110 | 0.0220 |
| interpretar_patrones | 2000 | 700 | 0.00055 | 0.0110 |
| **Las diez, una vez cada una** | | | **0.0062** | **0.1244** |

Las ocho tareas del redactor de la etapa 5 comparten un tope de 4000 tokens de entrada y 900 de salida.

**Son costes máximos.** El coste real es menor, porque las entradas de prueba son pequeñas y la salida rara vez llega al tope.

Con Haiku 5.5, las diez tareas cuestan como máximo unos 0.6 centavos de dólar. Sonnet 5.5 cuesta 20 veces más. Además, con el límite por solicitud recomendado de 0.01 USD, Sonnet rechazaría las tareas más grandes. Por eso **se recomienda Haiku 5.5 para las primeras pruebas**.

La página de precios no da el identificador de API. Las listas de modelos de Anthropic usan `claude-haiku-5-5`; hay que confirmarlo en la consola antes de configurarlo.

## 3. Presupuestos en USD

Para el modo real son obligatorias tres cosas:

- **Precios.** `REDACTOR_PRECIO_ENTRADA_MTOK` y `REDACTOR_PRECIO_SALIDA_MTOK`. Sin precios no se puede calcular el coste, y la IA real no arranca.
- **Presupuestos.** `REDACTOR_MAXIMO_SOLICITUD_USD`, `REDACTOR_PRESUPUESTO_DIA_USD` y `REDACTOR_PRESUPUESTO_MES_USD`, todos números positivos.
- **Almacén persistente del gasto.** En Workers y Pages es el espacio KV `REDACTOR_KV`. En Node es `REDACTOR_USO_ARCHIVO`. Sin él, cada instancia llevaría su propia cuenta y el tope no significaría nada.

Antes de cada llamada:

1. Se calcula el coste **máximo** posible: la entrada estimada más el `max_tokens` de la salida.
2. Si supera el límite por solicitud, se rechaza con 429 y no se llama.
3. Si el gasto del día o del mes más ese máximo supera su presupuesto, se rechaza con 429 y no se llama.
4. Se **reserva** el máximo en el almacén **antes** de llamar.
5. Si el proveedor reporta los tokens (`usage`), se ajusta al coste calculado con ellos.
6. Si la llamada falla, se corta por tiempo o no reporta tokens, la reserva queda completa. El sistema cuenta de más, nunca de menos. La documentación de Anthropic confirma que una llamada que se corta del lado del cliente puede cobrarse igual.

### Límite interno y facturación del proveedor: no son lo mismo

**El presupuesto interno no garantiza por sí solo que el proveedor no cobre más.** Hay cuatro razones:

- KV es «eventualmente consistente»: dos peticiones simultáneas en regiones distintas pueden leer el mismo gasto.
- El tope de tareas por día y el de peticiones por minuto viven en memoria de cada instancia.
- Alguien con la clave podría usarla fuera de este servidor.
- Un error de configuración, como un precio mal escrito, desajustaría el cálculo.

Los controles del lado del proveedor son los que ponen el techo duro:

1. **Créditos prepagados sin recarga automática.** En la API se paga con créditos comprados antes. Según la ayuda de Anthropic, «si te quedas sin créditos, ya no puedes llamar a la API… hasta que agregues más». Con la recarga automática apagada, el saldo es el techo. Para apagarla: Billing (`platform.claude.com/settings/billing`), «Manage auto-reload» y «Turn off». **No se activó nada y no se introdujo ningún método de pago.**
2. **Límites de gasto de la organización** (Spend Limits). Existen en la API, pero para organizaciones de la consola están en acceso anticipado y se piden al equipo de cuentas de Anthropic. Hoy no se pueden dar por disponibles.
3. **Una clave solo para este servidor**, que se revoca en la consola si hace falta.

Recomendación para las primeras pruebas, cuando se autoricen:

- Recarga automática apagada.
- Saldo comprobado en Billing.
- `REDACTOR_MAXIMO_SOLICITUD_USD=0.01`.
- `REDACTOR_PRESUPUESTO_DIA_USD=0.50`.
- `REDACTOR_PRESUPUESTO_MES_USD=1.50`.

Así quedan por debajo de los 2 USD autorizados para pruebas y no tocan la reserva de 0.59 USD.

## 4. Interruptor de emergencia

La IA real solo se usa si se cumplen dos condiciones:

1. `REDACTOR_INTERRUPTOR` vale exactamente `real-activada`.
2. La clave `interruptor` del almacén persistente también vale `real-activada`.

| Para apagarla | Cómo | Cuánto tarda |
| --- | --- | --- |
| Inmediato | `REDACTOR_MODO=apagado` o `simulado`, o borrar `REDACTOR_INTERRUPTOR` (`npx wrangler secret delete …` o el panel). Despliega una versión nueva | Segundos |
| Sin desplegar | En el panel de KV, cambiar la clave `interruptor` a cualquier otro valor | Hasta ~60 s en todas las regiones |
| Último recurso | Revocar la clave en la consola de Anthropic | Inmediato para el proveedor |

Si la clave del almacén no se puede leer, **no se llama**: responde 503 `interruptor_ilegible`. Lo mismo ocurre si no se puede leer o reservar el gasto. Todo esto ocurre en el servidor y no depende de la tableta.

## 5. Tiempo límite y errores

- Hay un `AbortController` por llamada. El tiempo es `REDACTOR_TIEMPO_MS`: 20 s por omisión, entre 1 y 60 s.
  - Si se corta, responde 504.
  - Si el proveedor falla, 502.
- **No hay reintentos automáticos**, ni en el servidor ni en la tableta.
- La tableta muestra el error y ofrece la versión local cuando la hay.

## 6. Trazabilidad

**En el servidor**, cada ejecución, aceptada o rechazada, registra lo siguiente, sin contenido de la petición ni de la respuesta:

- `id` (UUID), `hora`, `tarea`, `modo`, `proveedor`, `modelo`.
- `version_prompt`: huella SHA-256 de 12 caracteres de las instrucciones fijas y del texto de la tarea. Cambia si cambia el prompt.
- `version_app`.
- `tokens_entrada` y `tokens_salida`, cada uno con su `origen`: `estimado`, `proveedor` o «no reportado».
- `coste_usd`: `maximo` reservado, `reportado` y `origen`.
- `estado`, `error`, `ms`, `bytes` y `caracteres`.

En Workers y Pages se ve con `npx wrangler tail` y en los registros del panel.

**En la tableta**, las tareas educativas devuelven la traza pública (sin contenido). El registro local de IA guarda:

- Si la respuesta fue simulada.
- La traza: identificador, modelo, versión del prompt, tokens y coste.
- `revision: 'pendiente'`, el estado de revisión profesional.

Nunca guarda el texto ni los bloques. Lo que se mandó al modelo se puede revisar antes de enviarlo en «Ver lo que se enviaría».

Estos registros no se usan para entrenar modelos.

## 7. Variables

| Variable | Modo | Dónde | Ejemplo |
| --- | --- | --- | --- |
| `REDACTOR_ORIGEN` | todos | variable | `https://autipal-revision.pages.dev` |
| `REDACTOR_MODO` | todos | variable | `simulado` |
| `REDACTOR_CODIGOS` | opcional | **secreto** | códigos largos de consultorio |
| `REDACTOR_MAXIMO_DIA` | opcional | variable | `200` tareas |
| `REDACTOR_TIEMPO_MS` | real | variable | `20000` |
| `REDACTOR_MAX_ENTRADA_TOKENS`, `REDACTOR_MAX_SALIDA_TOKENS` | opcional | variable | solo bajan los de cada tarea |
| `REDACTOR_API_CLAVE` | real | **secreto** | nunca en el repositorio |
| `REDACTOR_MODELO` | real | variable | `claude-haiku-5-5` (confirmar en la consola) |
| `REDACTOR_PROVEEDOR` | real | variable | `anthropic` (u `openai`, compatible) |
| `REDACTOR_PRECIO_ENTRADA_MTOK`, `REDACTOR_PRECIO_SALIDA_MTOK` | real | variable | `0.10`, `0.50` |
| `REDACTOR_MAXIMO_SOLICITUD_USD`, `REDACTOR_PRESUPUESTO_DIA_USD`, `REDACTOR_PRESUPUESTO_MES_USD` | real | variable | `0.01`, `0.50`, `1.50` |
| `REDACTOR_INTERRUPTOR` | real | **secreto** (así no se cambia por descuido) | `real-activada` |
| `REDACTOR_KV` | real (Workers y Pages) | enlace KV | espacio `autipal-…-uso` |
| `REDACTOR_USO_ARCHIVO` | real (Node) | variable | `/var/lib/autipal/uso.json` |

## 8. Pruebas

`test/servidor-controles.test.js` tiene 10 pruebas:

- Las diez tareas en modo simulado, que pasan la verificación de la tableta sin llamar a ningún proveedor.
- Esquema estricto.
- Límites por tarea y globales.
- Modo apagado.
- Configuración real incompleta.
- Interruptor en la variable y en el almacén, incluido el almacén ilegible.
- Presupuestos por solicitud, diario y mensual, con la reserva y el ajuste.
- Tiempo límite sin reintentos.
- Trazabilidad sin contenido.
- Worker real sin KV.

Además, `test/acceso-revision.test.js` comprueba la función de Pages, y las pruebas anteriores de `etapa1`, `etapa5` e `ia` siguen pasando.

## 9. Limitaciones

- La estimación de tokens es una aproximación conservadora: no hay tokenizador en el servidor. El coste final usa los tokens reportados.
- Los topes internos son casi exactos con KV, no exactos. El techo duro son los créditos prepagados sin recarga automática.
- El servidor no puede comprobar el consentimiento por niño: lo exige la tableta. El servidor solo recibe datos sin identificadores. La revisión legal está pendiente (fase 9). **No se debe activar la IA real con perfiles reales hasta completarla.**
- Los precios se configuran a mano. Si Anthropic los cambia, hay que actualizarlos.
