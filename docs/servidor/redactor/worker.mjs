// Intermediario del redactor con IA en Cloudflare Workers (plan gratuito).
// Misma lógica que servidor.mjs (nucleo.mjs). Las variables sensibles se guardan como secretos del
// Worker (`npx wrangler secret put REDACTOR_API_CLAVE`), nunca en este repositorio. Guía: README.md
// y docs/deployment/cloudflare-preparation.md.
//
// - Sin REDACTOR_MODO, el Worker responde en modo simulado: no llama a ningún proveedor.
// - La IA real exige el Durable Object «REDACTOR_PRESUPUESTO» (gasto compartido y atómico entre
//   instancias; presupuesto-do.mjs). Este Worker también exporta esa clase para la función de Pages.
// - Si ACCESS_EQUIPO y ACCESS_AUD están configurados, exige además el token de Cloudflare Access.
import { crearManejador, faltantes } from './nucleo.mjs';
import { almacenDurable, almacenMemoria } from './uso.mjs';
export { PresupuestoIA } from './presupuesto-do.mjs';
import { crearVerificador, exigirAcceso } from './acceso.mjs';

let manejar = null;
let firma = null;
const verificar = crearVerificador();
const json = (estado, cuerpo) => new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export default {
  async fetch(request, env) {
    const falta = faltantes(env);
    if (falta.length) return json(500, { error: `Falta configurar ${falta.join(', ')} en el Worker.` });
    if (env.ACCESS_EQUIPO || env.ACCESS_AUD) {
      const rechazo = await exigirAcceso(request, env, verificar);
      if (rechazo) return rechazo;
    }
    // Si cambia la configuración (secretos o variables), se rehace el manejador (las cuentas por minuto se reinician).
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
  },
};
