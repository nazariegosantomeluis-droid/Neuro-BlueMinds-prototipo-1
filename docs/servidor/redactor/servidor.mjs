// Servidor intermediario de referencia del redactor con IA de AutiPal (etapa 1, hallazgo E-01),
// versión para un servidor propio con Node 20 o más. La versión gratuita en Cloudflare Workers
// (worker.mjs) usa el mismo núcleo (nucleo.mjs).
//
// La tableta nunca tiene la clave del servicio de IA: le manda a este servidor una tarea y un resumen
// numérico. El servidor vuelve a limpiar el resumen, pone las instrucciones fijas, llama al servicio
// de IA con su clave (variable de entorno) y devuelve solo el texto. No guarda el contenido.
//
// Variables de entorno (lista completa y valores sugeridos: docs/ai/server-controls.md):
//   REDACTOR_ORIGEN      origen de la aplicación que puede llamarlo, p. ej. https://usuario.github.io
//   REDACTOR_MODO        simulado (por omisión) | real | apagado
//   Solo en modo real: REDACTOR_API_CLAVE (nunca en el repositorio), REDACTOR_MODELO, precios
//   (REDACTOR_PRECIO_ENTRADA_MTOK, REDACTOR_PRECIO_SALIDA_MTOK), presupuestos en USD
//   (REDACTOR_PRESUPUESTO_DIA_USD, REDACTOR_PRESUPUESTO_MES_USD, REDACTOR_MAXIMO_SOLICITUD_USD),
//   REDACTOR_INTERRUPTOR=real-activada, REDACTOR_USO_ARCHIVO (JSON donde se guarda el gasto) y, para
//   tareas con datos de un niño, REDACTOR_DATOS_NINO_EXTERNO tras la revisión legal.
//   REDACTOR_CODIGOS     códigos de acceso de consultorios separados por comas (opcional)
//   REDACTOR_API_URL     dirección de la API de mensajes (por omisión, la de Anthropic)
//   PUERTO               puerto (por omisión, 8787)
// Debe servirse por HTTPS (detrás de un proxy inverso con certificado).
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crearManejador, LIMITE_BYTES, POR_MINUTO } from './nucleo.mjs';
import { almacenMemoria, almacenDe, operarSincrono } from './uso.mjs';

export { LIMITE_BYTES, POR_MINUTO };

// Gasto en un archivo JSON (solo importes en USD; nunca contenido). Lectura y escritura síncronas:
// cada operación es atómica dentro del proceso del servidor (global para un solo proceso).
export function almacenArchivo(ruta) {
  const leer = () => (existsSync(ruta) ? JSON.parse(readFileSync(ruta, 'utf8') || '{}') : {});
  return almacenDe(async (a) => operarSincrono((k) => leer()[k], (o) => writeFileSync(ruta, JSON.stringify({ ...leer(), ...o }, null, 1)), a), { global: true });
}

// almacen: se inyecta en pruebas. Sin él, la IA real exige REDACTOR_USO_ARCHIVO (el gasto sobrevive
// a un reinicio del proceso).
export function crearServidor({ env = process.env, fetch = globalThis.fetch, registrar, ahora, almacen } = {}) {
  const propio = almacen ?? (env.REDACTOR_USO_ARCHIVO ? almacenArchivo(env.REDACTOR_USO_ARCHIVO) : almacenMemoria());
  const manejar = crearManejador({ env, fetch, registrar, ahora, almacen: propio, requierePersistencia: !almacen });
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
