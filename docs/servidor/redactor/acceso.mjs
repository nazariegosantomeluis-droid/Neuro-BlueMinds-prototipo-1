// Verificación del token de Cloudflare Access (fase 2: entorno de revisión con acceso restringido).
//
// Cloudflare Access pide la identidad ANTES de que la petición llegue al sitio. Esto es una segunda
// barrera, dentro del propio sitio: cada petición (páginas, archivos y API) debe traer el token
// firmado por Access en la cabecera Cf-Access-Jwt-Assertion, y aquí se comprueba con las llaves
// públicas del equipo de Cloudflare One. Si la aplicación de Access se borrara o se configurara mal,
// el sitio seguiría cerrado. Sin configuración, el sitio responde 503: falla cerrado.
//
// Comprobaciones (docs de Cloudflare, «Validate JWTs»): RS256, firma con la llave del kid publicada en
// https://<equipo>.cloudflareaccess.com/cdn-cgi/access/certs, iss igual al dominio del equipo, aud que
// contiene la etiqueta AUD de la aplicación, exp en el futuro y nbf en el pasado.
// No hay credenciales en el código: el equipo y la etiqueta AUD son identificadores públicos.
//
// Fase 3 (riesgo «política de Access demasiado amplia»): además, el correo del token debe estar en la
// lista ACCESS_CORREOS del propio sitio. Aunque la política de Access se abriera a «Everyone» o a un
// dominio entero, solo entran los correos de la lista. Sin lista, el sitio responde 503 (cerrado). La
// lista son datos personales: se guarda como secreto del proyecto, nunca en el repositorio.

const MARGEN_S = 30;

const deB64url = (s) => {
  const b = String(s).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b.padEnd(Math.ceil(b.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
};
const json = (s) => JSON.parse(new TextDecoder().decode(deB64url(s)));

// Lista de correos autorizados: separados por comas, en minúsculas; solo direcciones con forma válida.
export const correosDe = (env) => new Set(String(env?.ACCESS_CORREOS ?? '').split(',').map((c) => c.trim().toLowerCase()).filter((c) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(c)));

export function configuracionAcceso(env) {
  const equipo = String(env?.ACCESS_EQUIPO ?? '').trim();
  const aud = String(env?.ACCESS_AUD ?? '').trim();
  if (!/^[a-z0-9-]{1,63}$/i.test(equipo) || !/^[a-f0-9]{32,128}$/i.test(aud)) return null;
  const emisor = `https://${equipo}.cloudflareaccess.com`;
  return { equipo, aud, emisor, certs: `${emisor}/cdn-cgi/access/certs`, correos: correosDe(env) };
}

// Devuelve verificar(token, cfg) → { ok, motivo?, claims? }. Guarda las llaves una hora y, si el kid
// no está (rotación de llaves), las vuelve a pedir una vez.
export function crearVerificador({ fetch = globalThis.fetch, ahora = () => Date.now(), cacheMs = 3600_000 } = {}) {
  let cache = { url: null, en: 0, llaves: [] };
  const llaves = async (cfg, forzar = false) => {
    if (forzar || cache.url !== cfg.certs || ahora() - cache.en > cacheMs) {
      const r = await fetch(cfg.certs);
      if (!r.ok) throw new Error(`certs ${r.status}`);
      const j = await r.json();
      cache = { url: cfg.certs, en: ahora(), llaves: Array.isArray(j?.keys) ? j.keys : [] };
    }
    return cache.llaves;
  };
  return async function verificar(token, cfg) {
    if (!cfg) return { ok: false, motivo: 'sin_configuracion' };
    const partes = String(token ?? '').split('.');
    if (partes.length !== 3) return { ok: false, motivo: 'sin_token' };
    let cab, claims;
    try {
      cab = json(partes[0]);
      claims = json(partes[1]);
    } catch {
      return { ok: false, motivo: 'token_ilegible' };
    }
    if (cab?.alg !== 'RS256' || !cab.kid) return { ok: false, motivo: 'algoritmo' };
    let jwk;
    try {
      jwk = (await llaves(cfg)).find((k) => k.kid === cab.kid) ?? (await llaves(cfg, true)).find((k) => k.kid === cab.kid);
    } catch {
      return { ok: false, motivo: 'llaves_no_disponibles' };
    }
    if (!jwk) return { ok: false, motivo: 'llave_desconocida' };
    let valida = false;
    try {
      const llave = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
      valida = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', llave, deB64url(partes[2]), new TextEncoder().encode(`${partes[0]}.${partes[1]}`));
    } catch {
      valida = false;
    }
    if (!valida) return { ok: false, motivo: 'firma' };
    const s = ahora() / 1000;
    if (claims?.iss !== cfg.emisor) return { ok: false, motivo: 'emisor' };
    const auds = Array.isArray(claims?.aud) ? claims.aud : [claims?.aud];
    if (!auds.includes(cfg.aud)) return { ok: false, motivo: 'audiencia' };
    if (typeof claims?.exp !== 'number' || claims.exp + MARGEN_S < s) return { ok: false, motivo: 'caducado' };
    if (typeof claims?.nbf === 'number' && claims.nbf - MARGEN_S > s) return { ok: false, motivo: 'aun_no_valido' };
    return { ok: true, claims };
  };
}

const LOCALES = new Set(['localhost', '127.0.0.1', '[::1]']);

// null si la petición puede pasar; si no, la respuesta que la rechaza (sin decir más de lo necesario).
// REVISION_ACCESO_LOCAL=1 solo deja pasar peticiones a localhost (wrangler pages dev), nunca a un dominio.
export async function exigirAcceso(request, env, verificar) {
  const host = new URL(request.url).hostname;
  if (env?.REVISION_ACCESO_LOCAL === '1' && LOCALES.has(host)) return null;
  const cfg = configuracionAcceso(env);
  const texto = (estado, msg) => new Response(msg, { status: estado, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive' } });
  if (!cfg) return texto(503, 'Entorno de revisión sin configurar: falta la protección de Cloudflare Access (ACCESS_EQUIPO y ACCESS_AUD).');
  if (!cfg.correos.size) return texto(503, 'Entorno de revisión sin configurar: falta la lista de correos autorizados (ACCESS_CORREOS).');
  const r = await verificar(request.headers.get('cf-access-jwt-assertion'), cfg);
  if (r.ok) {
    const correo = String(r.claims?.email ?? '').trim().toLowerCase();
    if (correo && cfg.correos.has(correo)) return null;
    return texto(403, 'Acceso restringido: tu cuenta no está en la lista de esta revisión.');
  }
  return texto(r.motivo === 'llaves_no_disponibles' ? 503 : 403, 'Acceso restringido. Entra con la cuenta autorizada para la revisión.');
}

// Cabeceras de todas las respuestas del entorno de revisión. noindex es una capa extra, no la barrera.
export const CABECERAS_REVISION = Object.freeze({
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  // La aplicación no usa cámara, micrófono ni sensores (no hay getUserMedia): se bloquean.
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
});
