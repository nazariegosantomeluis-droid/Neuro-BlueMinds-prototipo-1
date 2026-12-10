// Servidor intermediario de referencia del redactor con IA de AutiPal (etapa 1, hallazgo E-01).
//
// La tableta nunca tiene la clave del servicio de IA: le manda a este servidor una tarea y un resumen
// numérico. El servidor vuelve a limpiar el resumen, pone las instrucciones fijas, llama al servicio
// de IA con su clave (variable de entorno) y devuelve solo el texto. No guarda el contenido: en su
// registro quedan la hora, la tarea, el tamaño y el resultado.
//
// Sin dependencias (Node 20 o más). Variables de entorno:
//   REDACTOR_API_CLAVE   clave del servicio de IA (obligatoria; nunca en el repositorio)
//   REDACTOR_MODELO      modelo del servicio (obligatorio)
//   REDACTOR_ORIGEN      origen de la aplicación que puede llamarlo, p. ej. https://usuario.github.io
//   REDACTOR_CODIGOS     códigos de acceso de consultorios separados por comas (opcional; si se da,
//                        cada petición debe traer uno en la cabecera X-Codigo-Consultorio)
//   REDACTOR_API_URL     dirección de la API de mensajes (por omisión, la de Anthropic)
//   PUERTO               puerto (por omisión, 8787)
// Debe servirse por HTTPS (detrás de un proxy inverso con certificado).
//
//   REDACTOR_API_CLAVE=… REDACTOR_MODELO=… REDACTOR_ORIGEN=https://… node docs/servidor/redactor/servidor.mjs
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { INSTRUCCIONES, TAREAS, limpiar } from '../../../src/modelos/redactor.js';

export const LIMITE_BYTES = 32 * 1024;
export const POR_MINUTO = 20;
const API_POR_OMISION = 'https://api.anthropic.com/v1/messages';

export function crearServidor({ env = process.env, fetch = globalThis.fetch, registrar = (x) => console.log(JSON.stringify(x)), ahora = () => Date.now() } = {}) {
  for (const v of ['REDACTOR_API_CLAVE', 'REDACTOR_MODELO', 'REDACTOR_ORIGEN']) if (!env[v]) throw new Error(`Falta la variable de entorno ${v}.`);
  const codigos = new Set((env.REDACTOR_CODIGOS ?? '').split(',').map((c) => c.trim()).filter(Boolean));
  const usos = new Map();
  const cabeceras = { 'Access-Control-Allow-Origin': env.REDACTOR_ORIGEN, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type, X-Codigo-Consultorio', Vary: 'Origin', 'Cache-Control': 'no-store' };
  const responder = (res, estado, cuerpo) => {
    res.writeHead(estado, { ...cabeceras, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(cuerpo));
  };
  return createServer(async (req, res) => {
    const inicio = ahora();
    const fin = (estado, cuerpo, extra = {}) => {
      responder(res, estado, cuerpo);
      registrar({ hora: new Date(inicio).toISOString(), estado, ms: ahora() - inicio, ...extra });
    };
    if (req.method === 'OPTIONS') return res.writeHead(204, cabeceras).end();
    if (req.method !== 'POST') return fin(405, { error: 'Solo POST.' });
    if (req.headers.origin && req.headers.origin !== env.REDACTOR_ORIGEN) return fin(403, { error: 'Origen no autorizado.' });
    if (codigos.size && !codigos.has(req.headers['x-codigo-consultorio'])) return fin(401, { error: 'Código de consultorio no válido.' });
    const ip = req.socket.remoteAddress ?? '';
    const recientes = (usos.get(ip) ?? []).filter((t) => inicio - t < 60_000);
    if (recientes.length >= POR_MINUTO) return fin(429, { error: 'Demasiadas peticiones; espera un minuto.' });
    usos.set(ip, [...recientes, inicio]);
    let bytes = 0;
    const partes = [];
    for await (const p of req) {
      bytes += p.length;
      if (bytes > LIMITE_BYTES) return fin(413, { error: 'Resumen demasiado grande.' }, { bytes });
      partes.push(p);
    }
    let cuerpo;
    try {
      cuerpo = JSON.parse(Buffer.concat(partes).toString('utf8'));
    } catch {
      return fin(400, { error: 'JSON inválido.' }, { bytes });
    }
    if (!TAREAS[cuerpo?.tarea]) return fin(400, { error: 'Tarea desconocida.' }, { bytes });
    const resumen = limpiar(cuerpo.resumen ?? {});
    try {
      const r = await fetch(env.REDACTOR_API_URL || API_POR_OMISION, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': env.REDACTOR_API_CLAVE, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: env.REDACTOR_MODELO, max_tokens: 700, temperature: 0.2, system: INSTRUCCIONES, messages: [{ role: 'user', content: JSON.stringify(resumen) }] }),
      });
      if (!r.ok) return fin(502, { error: `El servicio de IA respondió ${r.status}.` }, { tarea: cuerpo.tarea, bytes });
      const j = await r.json();
      const texto = Array.isArray(j?.content) ? j.content.filter((c) => c.type === 'text').map((c) => c.text).join('') : '';
      if (!texto.trim()) return fin(502, { error: 'El servicio de IA no devolvió texto.' }, { tarea: cuerpo.tarea, bytes });
      return fin(200, { texto: texto.trim() }, { tarea: cuerpo.tarea, bytes, caracteres: texto.length });
    } catch {
      return fin(502, { error: 'No se pudo contactar al servicio de IA.' }, { tarea: cuerpo.tarea, bytes });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const puerto = Number(process.env.PUERTO ?? 8787);
  crearServidor().listen(puerto, () => console.log(`Intermediario del redactor escuchando en el puerto ${puerto}.`));
}
