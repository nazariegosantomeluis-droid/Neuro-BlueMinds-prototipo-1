# Servidor intermediario del redactor con IA

AutiPal funciona completa sin conexión y sin IA. El redactor es una capa opcional: pide un borrador en prosa de los modelos de un niño. Para que la clave del servicio de IA nunca esté en la tableta ni en el navegador, la tableta solo habla con este servidor, que:

- guarda la clave en una variable de entorno (nunca en el repositorio);
- acepta solo peticiones del origen de la aplicación (`REDACTOR_ORIGEN`) y, si se configura, con el código de acceso del consultorio (`X-Codigo-Consultorio`);
- vuelve a limpiar el resumen (la misma función `limpiar` de `src/modelos/redactor.js`: sin código del niño, fechas ni texto libre);
- pone las instrucciones fijas (`INSTRUCCIONES`) y el modelo; la tableta no puede cambiarlos;
- limita a 32 KB por petición y a 20 peticiones por minuto por dirección;
- no guarda el contenido: registra hora, tarea, tamaño, caracteres devueltos y estado.

La versión de referencia usa la API de mensajes de Anthropic (Claude). Otra API compatible se indica con `REDACTOR_API_URL`.

## Ponerlo en marcha

1. Un servidor con Node 20 o más y HTTPS (por ejemplo, detrás de un proxy inverso con certificado). Copia el repositorio o al menos `docs/servidor/redactor/` y `src/modelos/redactor.js`.
2. Variables de entorno:

   ```bash
   export REDACTOR_API_CLAVE=…            # la clave del servicio de IA
   export REDACTOR_MODELO=…               # el modelo que se usará
   export REDACTOR_ORIGEN=https://nazariegosantomeluis-droid.github.io
   export REDACTOR_CODIGOS=codigo-largo-del-consultorio-1,codigo-2   # opcional
   node docs/servidor/redactor/servidor.mjs
   ```

3. Publica su dirección en la aplicación: `node tools/redactor-origen.mjs https://ia.tu-dominio.mx/borrador`, luego `node tools/generar-sw.mjs`, `npm test`, commit y pull request. Eso escribe `config/redactor.json` y autoriza solo ese origen en la política de seguridad del contenido.
4. En cada tableta, el administrador entra a Ajustes → Personas y tableta → Redactor con IA, lo activa y, si el servidor pide código, lo escribe.

Para quitarlo: `node tools/redactor-origen.mjs --quitar`.
