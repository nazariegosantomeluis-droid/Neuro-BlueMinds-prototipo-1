// Cloudflare Pages Functions · entorno de revisión para especialistas (fase 2).
// Corre ANTES de cada petición del sitio: páginas, archivos estáticos y /api/redactor. Exige el token
// de Cloudflare Access (segunda barrera, dentro del sitio) y añade cabeceras de privacidad. Si el
// entorno no tiene configurado Access, responde 503: nunca queda abierto por omisión.
import { crearVerificador, exigirAcceso, CABECERAS_REVISION } from '../../redactor/acceso.mjs';

export function crearMiddleware({ verificar = crearVerificador() } = {}) {
  return async function onRequest({ request, env, next }) {
    const rechazo = await exigirAcceso(request, env, verificar);
    const res = rechazo ?? (await next());
    const r = new Response(res.body, res);
    for (const [k, v] of Object.entries(CABECERAS_REVISION)) r.headers.set(k, v);
    return r;
  };
}

export const onRequest = crearMiddleware();
