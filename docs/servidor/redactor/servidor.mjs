// Servidor intermediario de referencia del redactor con IA de AutiPal (etapa 1, hallazgo E-01),
// versión para un servidor propio con Node 20 o más. La versión gratuita en Cloudflare Workers
// (worker.mjs) usa el mismo núcleo (nucleo.mjs).
//
// La tableta nunca tiene la clave del servicio de IA: le manda a este servidor una tarea y un resumen
// numérico. El servidor vuelve a limpiar el resumen, pone las instrucciones fijas, llama al servicio
// de IA con su clave (variable de entorno) y devuelve solo el texto. No guarda el contenido.
//
// Variables de entorno:
//   REDACTOR_API_CLAVE   clave del servicio de IA (obligatoria; nunca en el repositorio)
//   REDACTOR_MODELO      modelo del servicio (obligatorio)
//   REDACTOR_ORIGEN      origen de la aplicación que puede llamarlo, p. ej. https://usuario.github.io
//   REDACTOR_CODIGOS     códigos de acceso de consultorios separados por comas (opcional)
//   REDACTOR_API_URL     dirección de la API de mensajes (por omisión, la de Anthropic)
//   PUERTO               puerto (por omisión, 8787)
// Debe servirse por HTTPS (detrás de un proxy inverso con certificado).
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { crearManejador, LIMITE_BYTES, POR_MINUTO } from './nucleo.mjs';

export { LIMITE_BYTES, POR_MINUTO };

export function crearServidor({ env = process.env, fetch = globalThis.fetch, registrar, ahora } = {}) {
  const manejar = crearManejador({ env, fetch, registrar, ahora });
  return createServer(async (req, res) => {
    const partes = [];
    let bytes = 0;
    for await (const p of req) {
      bytes += p.length;
      if (bytes <= LIMITE_BYTES + 1) partes.push(p); // lo que pase del límite se descarta; el núcleo responde 413
    }
    const tieneCuerpo = !['GET', 'HEAD'].includes(req.method);
    const cabeceras = Object.entries(req.headers).filter(([, v]) => typeof v === 'string');
    const request = new Request(`http://localhost${req.url}`, { method: req.method, headers: cabeceras.filter(([k]) => k !== 'content-length'), body: tieneCuerpo ? Buffer.concat(partes) : undefined });
    const r = await manejar(request, req.socket.remoteAddress ?? '', { bytesLeidos: bytes });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const puerto = Number(process.env.PUERTO ?? 8787);
  crearServidor().listen(puerto, () => console.log(`Intermediario del redactor escuchando en el puerto ${puerto}.`));
}
