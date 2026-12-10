// Núcleo del intermediario del redactor con IA: la misma lógica para el servidor Node
// (servidor.mjs) y para la versión gratuita en Cloudflare Workers (worker.mjs).
//
// Usa solo Request y Response estándar. No guarda el contenido: el registro lleva hora, estado,
// milisegundos, tarea, bytes y caracteres devueltos.
import { INSTRUCCIONES, TAREAS, limpiar } from '../../../src/modelos/redactor.js';

export const LIMITE_BYTES = 32 * 1024;
export const POR_MINUTO = 20;
export const API_POR_OMISION = 'https://api.anthropic.com/v1/messages';
export const OBLIGATORIAS = ['REDACTOR_API_CLAVE', 'REDACTOR_MODELO', 'REDACTOR_ORIGEN'];

export function faltantes(env) {
  return OBLIGATORIAS.filter((v) => !env?.[v]);
}

// Devuelve manejar(request, ip, { bytesLeidos }) → Promise<Response>. bytesLeidos lo da el
// servidor Node, que deja de guardar el cuerpo al pasar el límite. Las cuentas por minuto viven en memoria:
// en Workers cada instancia lleva las suyas, así que el límite es aproximado.
export function crearManejador({ env, fetch = globalThis.fetch, registrar = (x) => console.log(JSON.stringify(x)), ahora = () => Date.now() } = {}) {
  const falta = faltantes(env);
  if (falta.length) throw new Error(`Falta la variable de entorno ${falta[0]}.`);
  const codigos = new Set((env.REDACTOR_CODIGOS ?? '').split(',').map((c) => c.trim()).filter(Boolean));
  const usos = new Map();
  const cabeceras = {
    'Access-Control-Allow-Origin': env.REDACTOR_ORIGEN,
    'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Content-Type, X-Codigo-Consultorio',
    Vary: 'Origin',
    'Cache-Control': 'no-store',
  };

  return async function manejar(request, ip = '', { bytesLeidos = 0 } = {}) {
    const inicio = ahora();
    const fin = (estado, cuerpo, extra = {}) => {
      registrar({ hora: new Date(inicio).toISOString(), estado, ms: ahora() - inicio, ...extra });
      return new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cabeceras, 'Content-Type': 'application/json; charset=utf-8' } });
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cabeceras });
    if (request.method !== 'POST') return fin(405, { error: 'Solo POST.' });
    const origen = request.headers.get('origin');
    if (origen && origen !== env.REDACTOR_ORIGEN) return fin(403, { error: 'Origen no autorizado.' });
    if (codigos.size && !codigos.has(request.headers.get('x-codigo-consultorio'))) return fin(401, { error: 'Código de consultorio no válido.' });
    const recientes = (usos.get(ip) ?? []).filter((t) => inicio - t < 60_000);
    if (recientes.length >= POR_MINUTO) return fin(429, { error: 'Demasiadas peticiones; espera un minuto.' });
    usos.set(ip, [...recientes, inicio]);
    const declarado = Math.max(bytesLeidos, Number(request.headers.get('content-length') ?? 0));
    if (declarado > LIMITE_BYTES) return fin(413, { error: 'Resumen demasiado grande.' }, { bytes: declarado });
    const crudo = new Uint8Array(await request.arrayBuffer());
    const bytes = crudo.byteLength;
    if (bytes > LIMITE_BYTES) return fin(413, { error: 'Resumen demasiado grande.' }, { bytes });
    let cuerpo;
    try {
      cuerpo = JSON.parse(new TextDecoder().decode(crudo));
    } catch {
      return fin(400, { error: 'JSON inválido.' }, { bytes });
    }
    if (!TAREAS[cuerpo?.tarea]) return fin(400, { error: 'Tarea desconocida.' }, { bytes });
    const resumen = limpiar(cuerpo.resumen ?? {});
    const tarea = cuerpo.tarea;
    try {
      const r = await fetch(env.REDACTOR_API_URL || API_POR_OMISION, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': env.REDACTOR_API_CLAVE, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({
          model: env.REDACTOR_MODELO,
          max_tokens: 900,
          temperature: 0.2,
          system: INSTRUCCIONES,
          messages: [{ role: 'user', content: JSON.stringify({ tarea: TAREAS[tarea], resumen }) }],
        }),
      });
      if (!r.ok) return fin(502, { error: `El servicio de IA respondió ${r.status}.` }, { tarea, bytes });
      const j = await r.json();
      const texto = Array.isArray(j?.content) ? j.content.filter((c) => c.type === 'text').map((c) => c.text).join('') : '';
      if (!texto.trim()) return fin(502, { error: 'El servicio de IA no devolvió texto.' }, { tarea, bytes });
      return fin(200, { texto: texto.trim() }, { tarea, bytes, caracteres: texto.length });
    } catch {
      return fin(502, { error: 'No se pudo contactar al servicio de IA.' }, { tarea, bytes });
    }
  };
}
