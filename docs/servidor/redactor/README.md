# Servidor intermediario del redactor con IA

AutiPal funciona completa sin conexión y sin IA: mide, guarda, calcula los indicadores y los modelos en la tableta. El redactor es una capa opcional que pide un borrador en prosa de resultados que ya están calculados. Nunca decide nada de la sesión. Para que la clave del servicio de IA nunca esté en la tableta ni en el navegador, la tableta solo habla con este intermediario, que:

- guarda la clave como secreto (nunca en el repositorio ni en la aplicación);
- acepta solo peticiones del origen de la aplicación (`REDACTOR_ORIGEN`) y, si se configura, con el código de acceso del consultorio (`X-Codigo-Consultorio`);
- vuelve a limpiar el resumen con la misma función `limpiar` de `src/modelos/redactor.js` (sin código del niño, fechas ni texto libre);
- pone las instrucciones fijas (`INSTRUCCIONES`) y el modelo; la tableta no puede cambiarlos;
- limita a 32 KB por petición y a unas 20 peticiones por minuto por dirección;
- no guarda el contenido: registra hora, tarea, tamaño, caracteres devueltos y estado.

> **Fase 6 (14 dic 2026): por omisión el intermediario responde en modo SIMULADO**, sin llamar a ningún proveedor ni gastar créditos. Tener la clave configurada ya no activa la IA real: hace falta `REDACTOR_MODO=real` más precios, presupuestos en USD, el interruptor de emergencia y un almacén persistente del gasto. Variables, límites, costes y procedimiento: `docs/ai/server-controls.md`. Despliegue privado con Cloudflare: `docs/deployment/cloudflare-preparation.md`. Los pasos de abajo describen la IA real y **no deben seguirse sin autorización y sin esos controles**.

La lógica está en `nucleo.mjs`. Hay dos formas de correrla:

| Archivo | Dónde corre | Costo del servidor |
|---|---|---|
| `worker.mjs` + `wrangler.toml` | Cloudflare Workers | Gratis (plan Free: 100 000 peticiones al día) |
| `servidor.mjs` | Un servidor propio con Node 20 o más y HTTPS | El del servidor |

La versión de referencia usa la API de mensajes de Anthropic (Claude). Otra API compatible se indica con `REDACTOR_API_URL`.

**El servidor es gratis; el servicio de IA no.** La API de Claude no tiene plan gratuito: se compran créditos en la consola (mínimo 5 USD) y se cobra por uso. Un borrador manda unos 2 000 tokens y recibe unos 400; con Claude Sonnet 5.5 (2 USD por millón de tokens de entrada y 10 USD por millón de salida) cuesta alrededor de un centavo de dólar. Revisa los precios vigentes antes de activarlo.

## Opción gratuita: Cloudflare Workers

Necesitas una computadora con Node 20 o más y este repositorio clonado. No hace falta tarjeta para el plan gratuito de Cloudflare.

1. **Crea la cuenta de Cloudflare** en <https://dash.cloudflare.com/sign-up> y confirma tu correo.
2. **Consigue la clave de la API.** En <https://platform.claude.com> crea una cuenta, compra créditos en Billing y crea una clave en API keys. Cópiala; no la pegues en ningún archivo.
3. **Entra a la carpeta del intermediario e inicia sesión en Cloudflare** (se abre el navegador para autorizar):

   ```bash
   cd docs/servidor/redactor
   npx wrangler login
   ```

4. **Guarda los secretos.** Cada comando te pide el valor; escríbelo y pulsa Enter:

   ```bash
   npx wrangler secret put REDACTOR_API_CLAVE     # la clave del paso 2
   npx wrangler secret put REDACTOR_MODELO        # por ejemplo: claude-sonnet-5-5
   npx wrangler secret put REDACTOR_CODIGOS       # opcional: códigos largos de consultorio, separados por comas
   ```

   El origen de la aplicación ya está en `wrangler.toml` (`REDACTOR_ORIGEN = "https://nazariegosantomeluis-droid.github.io"`). Si la aplicación se publica en otro dominio, cámbialo ahí.

5. **Publica el Worker:**

   ```bash
   npx wrangler deploy
   ```

   Al terminar muestra una dirección como `https://autipal-redactor.TU-SUBDOMINIO.workers.dev`. Ese es el intermediario.

6. **Conéctalo a la aplicación** desde la raíz del repositorio:

   ```bash
   cd ../../..
   node tools/redactor-origen.mjs https://autipal-redactor.TU-SUBDOMINIO.workers.dev
   node tools/generar-sw.mjs
   npm test
   ```

   Haz commit y pull request. Eso escribe `config/redactor.json` y autoriza solo ese origen en la política de seguridad del contenido.

7. **Actívalo en cada tableta.** El administrador entra a Ajustes → Personas y tableta → Redactor con IA, lo activa y, si configuraste códigos, escribe el del consultorio. En el modo de estudio no aparece.

Para ver el registro del Worker: `npx wrangler tail`. Para cambiar la clave, repite `npx wrangler secret put REDACTOR_API_CLAVE`. Para quitar el redactor de la aplicación: `node tools/redactor-origen.mjs --quitar`.

## Opción con servidor propio

```bash
export REDACTOR_API_CLAVE=…            # la clave del servicio de IA
export REDACTOR_MODELO=…               # el modelo que se usará
export REDACTOR_ORIGEN=https://nazariegosantomeluis-droid.github.io
export REDACTOR_CODIGOS=codigo-largo-del-consultorio-1,codigo-2   # opcional
node docs/servidor/redactor/servidor.mjs
```

Debe quedar detrás de un proxy inverso con certificado (HTTPS). Luego sigue los pasos 6 y 7.
