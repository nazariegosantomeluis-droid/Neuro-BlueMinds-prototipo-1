// Intermediario del redactor con IA en Cloudflare Workers (plan gratuito).
// Misma lógica que servidor.mjs (nucleo.mjs). Las variables se guardan como secretos del Worker
// (`npx wrangler secret put REDACTOR_API_CLAVE`), nunca en este repositorio. Guía: README.md.
import { crearManejador, faltantes } from './nucleo.mjs';

let manejar = null;
let clave = null;

export default {
  async fetch(request, env) {
    const falta = faltantes(env);
    if (falta.length) {
      return new Response(JSON.stringify({ error: `Falta configurar ${falta.join(', ')} en el Worker.` }), { status: 500, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    // Si cambian los secretos, se rehace el manejador (las cuentas por minuto se reinician).
    const firma = [env.REDACTOR_ORIGEN, env.REDACTOR_MODELO, env.REDACTOR_CODIGOS ?? '', env.REDACTOR_API_URL ?? ''].join('|');
    if (!manejar || clave !== firma) {
      manejar = crearManejador({ env });
      clave = firma;
    }
    return manejar(request, request.headers.get('cf-connecting-ip') ?? '');
  },
};
