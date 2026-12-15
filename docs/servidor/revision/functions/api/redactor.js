// Cloudflare Pages Functions · /api/redactor del entorno de revisión (fase 2 y fase 6).
// El mismo núcleo que el Worker y el servidor Node, en el MISMO origen que la aplicación: la política
// de seguridad del contenido (connect-src 'self') no cambia y Cloudflare Access protege ambos.
// El middleware (functions/_middleware.js) ya exigió el token de Access antes de llegar aquí.
// Por omisión responde en modo simulado: no llama a ningún proveedor ni gasta créditos.
import { crearManejador, faltantes } from '../../../redactor/nucleo.mjs';
import { almacenDurable, almacenMemoria } from '../../../redactor/uso.mjs';

let manejar = null;
let firma = null;
const json = (estado, cuerpo) => new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function onRequest({ request, env }) {
  const falta = faltantes(env);
  if (falta.length) return json(500, { error: `Falta configurar ${falta.join(', ')} en el proyecto de Pages.` });
  const actual = JSON.stringify(Object.entries(env ?? {}).filter(([, v]) => typeof v === 'string').sort());
  if (!manejar || firma !== actual) {
    try {
      manejar = crearManejador({ env, almacen: env.REDACTOR_PRESUPUESTO ? almacenDurable(env.REDACTOR_PRESUPUESTO) : almacenMemoria(), requierePersistencia: true });
      firma = actual;
    } catch (e) {
      manejar = null;
      return json(500, { error: e.message });
    }
  }
  return manejar(request, request.headers.get('cf-connecting-ip') ?? '');
}
