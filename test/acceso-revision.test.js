// Fase 2: acceso restringido del entorno de revisión. Las llaves RSA se generan aquí; no hay ninguna
// credencial real. Se prueba la verificación del token de Cloudflare Access, el middleware de Pages
// (todo el sitio y la API) y la función /api/redactor en el mismo origen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearVerificador, exigirAcceso, configuracionAcceso, CABECERAS_REVISION } from '../docs/servidor/redactor/acceso.mjs';
import { crearMiddleware } from '../docs/servidor/revision/functions/_middleware.js';
import { onRequest as api } from '../docs/servidor/revision/functions/api/redactor.js';
import { readFileSync } from 'node:fs';

const EQUIPO = 'equipo-prueba';
const AUD = 'a'.repeat(64);
const ENV = { ACCESS_EQUIPO: EQUIPO, ACCESS_AUD: AUD, ACCESS_CORREOS: 'especialista@ejemplo.mx, Otra.Persona@Ejemplo.mx' };
const EMISOR = `https://${EQUIPO}.cloudflareaccess.com`;
const AHORA = Date.parse('2026-12-14T18:00:00Z');

const b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const par = () => crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
async function firmar(llave, claims, cab = { alg: 'RS256', kid: 'k1', typ: 'JWT' }) {
  const datos = `${b64(cab)}.${b64(claims)}`;
  const firma = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', llave.privateKey, new TextEncoder().encode(datos));
  return `${datos}.${Buffer.from(firma).toString('base64url')}`;
}
const claimsValidos = (extra = {}) => ({ iss: EMISOR, aud: [AUD], exp: AHORA / 1000 + 600, nbf: AHORA / 1000 - 10, iat: AHORA / 1000 - 10, email: 'especialista@ejemplo.mx', ...extra });

async function preparar() {
  const llave = await par();
  const otra = await par();
  const jwk = { ...(await crypto.subtle.exportKey('jwk', llave.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
  let pedidos = 0;
  let disponible = true;
  const fetch = async (url) => {
    pedidos++;
    assert.equal(url, `${EMISOR}/cdn-cgi/access/certs`);
    if (!disponible) return { ok: false, status: 500, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ keys: [jwk] }) };
  };
  const verificar = crearVerificador({ fetch, ahora: () => AHORA });
  return { llave, otra, verificar, pedidos: () => pedidos, caer: () => (disponible = false) };
}

test('configuración: equipo y etiqueta AUD válidos; sin ellos no hay configuración', () => {
  assert.equal(configuracionAcceso({}), null);
  assert.equal(configuracionAcceso({ ACCESS_EQUIPO: 'x', ACCESS_AUD: 'corta' }), null);
  assert.equal(configuracionAcceso({ ACCESS_EQUIPO: 'mal/dominio', ACCESS_AUD: AUD }), null);
  assert.equal(configuracionAcceso(ENV).emisor, EMISOR);
});

test('token de Access: firma, emisor, audiencia, caducidad, algoritmo y llave', async () => {
  const p = await preparar();
  const cfg = configuracionAcceso(ENV);
  assert.equal((await p.verificar(await firmar(p.llave, claimsValidos()), cfg)).ok, true, 'token válido');
  const casos = [
    [await firmar(p.otra, claimsValidos()), 'firma', 'firmado con otra llave'],
    [await firmar(p.llave, claimsValidos({ iss: 'https://otro.cloudflareaccess.com' })), 'emisor', 'otro equipo'],
    [await firmar(p.llave, claimsValidos({ aud: ['b'.repeat(64)] })), 'audiencia', 'otra aplicación'],
    [await firmar(p.llave, claimsValidos({ exp: AHORA / 1000 - 120 })), 'caducado', 'caducado'],
    [await firmar(p.llave, claimsValidos({ nbf: AHORA / 1000 + 600 })), 'aun_no_valido', 'todavía no válido'],
    [await firmar(p.llave, claimsValidos(), { alg: 'HS256', kid: 'k1' }), 'algoritmo', 'algoritmo simétrico'],
    [`${b64({ alg: 'none', kid: 'k1' })}.${b64(claimsValidos())}.`, 'algoritmo', 'sin firma'],
    [await firmar(p.llave, claimsValidos(), { alg: 'RS256', kid: 'k9' }), 'llave_desconocida', 'kid desconocido'],
    ['', 'sin_token', 'sin token'],
    ['a.b.c', 'token_ilegible', 'basura'],
  ];
  for (const [token, motivo, nombre] of casos) assert.equal((await p.verificar(token, cfg)).motivo, motivo, nombre);
  // Carga útil alterada con la firma original.
  const bueno = await firmar(p.llave, claimsValidos());
  const [c, , f] = bueno.split('.');
  assert.equal((await p.verificar(`${c}.${b64(claimsValidos({ email: 'intruso@x.mx' }))}.${f}`, cfg)).motivo, 'firma');
  assert.ok(p.pedidos() <= 3, 'las llaves se guardan; solo se vuelven a pedir si falta el kid');
});

test('exigirAcceso: sin configuración 503; sin token 403; llaves caídas 503; atajo local solo en localhost', async () => {
  const p = await preparar();
  const req = (url = 'https://autipal-revision.pages.dev/', token = null) => new Request(url, { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} });
  assert.equal((await exigirAcceso(req(), {}, p.verificar)).status, 503, 'falla cerrado sin configuración');
  assert.equal((await exigirAcceso(req(), ENV, p.verificar)).status, 403);
  assert.equal(await exigirAcceso(req(undefined, await firmar(p.llave, claimsValidos())), ENV, p.verificar), null);
  assert.equal(await exigirAcceso(req('http://localhost:8788/'), { REVISION_ACCESO_LOCAL: '1' }, p.verificar), null, 'wrangler pages dev');
  assert.equal((await exigirAcceso(req('https://autipal-revision.pages.dev/'), { REVISION_ACCESO_LOCAL: '1' }, p.verificar)).status, 503, 'el atajo local no abre un dominio real');
  // Fase 3: lista de correos del propio sitio, aunque la política de Access se abra de más.
  const sinLista = await exigirAcceso(req(undefined, await firmar(p.llave, claimsValidos())), { ACCESS_EQUIPO: EQUIPO, ACCESS_AUD: AUD }, p.verificar);
  assert.equal(sinLista.status, 503, 'sin lista de correos: cerrado');
  assert.equal((await exigirAcceso(req(undefined, await firmar(p.llave, claimsValidos({ email: 'cualquiera@gmail.com' }))), ENV, p.verificar)).status, 403, 'token válido de Access pero correo fuera de la lista (política «Everyone»)');
  assert.equal((await exigirAcceso(req(undefined, await firmar(p.llave, claimsValidos({ email: undefined }))), ENV, p.verificar)).status, 403, 'token sin correo');
  assert.equal(await exigirAcceso(req(undefined, await firmar(p.llave, claimsValidos({ email: 'OTRA.persona@ejemplo.MX' }))), ENV, p.verificar), null, 'mayúsculas y espacios no importan');
  assert.equal((await exigirAcceso(req(undefined, await firmar(p.llave, claimsValidos())), { ...ENV, ACCESS_CORREOS: 'no-es-correo, ,@x' }, p.verificar)).status, 503, 'una lista sin correos válidos cuenta como vacía');
  assert.equal((await exigirAcceso(req('https://localhost.evil.mx/'), { ...ENV, REVISION_ACCESO_LOCAL: '1' }, p.verificar)).status, 403);
  const q = await preparar();
  q.caer();
  assert.equal((await exigirAcceso(req(undefined, await firmar(q.llave, claimsValidos())), ENV, q.verificar)).status, 503);
});

test('middleware de Pages: protege páginas, archivos y API, y añade noindex y cabeceras de privacidad', async () => {
  const p = await preparar();
  const mw = crearMiddleware({ verificar: p.verificar });
  let siguientes = 0;
  const next = async () => {
    siguientes++;
    return new Response('<!doctype html>', { status: 200, headers: { 'Content-Type': 'text/html' } });
  };
  for (const ruta of ['/', '/index.html', '/src/app.js', '/config/escenarios-revision.json', '/api/redactor']) {
    const r = await mw({ request: new Request(`https://autipal-revision.pages.dev${ruta}`), env: ENV, next });
    assert.equal(r.status, 403, `${ruta} sin token`);
    assert.equal(r.headers.get('x-robots-tag'), CABECERAS_REVISION['X-Robots-Tag']);
  }
  assert.equal(siguientes, 0, 'sin token nunca se sirve nada');
  const ok = await mw({ request: new Request('https://autipal-revision.pages.dev/', { headers: { 'Cf-Access-Jwt-Assertion': await firmar(p.llave, claimsValidos()) } }), env: ENV, next });
  assert.equal(ok.status, 200);
  assert.equal(siguientes, 1);
  for (const [k, v] of Object.entries(CABECERAS_REVISION)) assert.equal(ok.headers.get(k), v, k);
  assert.match(ok.headers.get('permissions-policy'), /camera=\(\), microphone=\(\)/);
});

test('función /api/redactor del entorno de revisión: mismo origen y simulada por omisión', async () => {
  const ORIGEN = 'https://autipal-revision.pages.dev';
  const r = await api({ request: new Request(`${ORIGEN}/api/redactor`, { method: 'POST', headers: { Origin: ORIGEN }, body: JSON.stringify({ tarea: 'resumir_sesiones', resumen: { sesiones: [{ sesion: 1, respuestas: 10 }] } }) }), env: { REDACTOR_ORIGEN: ORIGEN } });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.simulado, true);
  assert.match(j.texto, /SIMULADO/);
  const real = await api({ request: new Request(`${ORIGEN}/api/redactor`, { method: 'POST', body: '{}' }), env: { REDACTOR_ORIGEN: ORIGEN, REDACTOR_MODO: 'real' } });
  assert.equal(real.status, 500, 'la IA real sin su configuración completa no arranca');
});

test('configuración de Cloudflare: sin secretos en el repositorio y vistas previas con el asistente apagado', () => {
  const pages = readFileSync(new URL('../docs/servidor/revision/wrangler.toml', import.meta.url), 'utf8');
  const worker = readFileSync(new URL('../docs/servidor/redactor/wrangler.toml', import.meta.url), 'utf8');
  for (const t of [pages, worker]) {
    assert.doesNotMatch(t, /^\s*REDACTOR_API_CLAVE\s*=/m, 'la clave nunca va en el archivo');
    assert.doesNotMatch(t, /^\s*REDACTOR_MODO\s*=\s*"real"/m, 'la IA real no se activa desde el repositorio');
    assert.doesNotMatch(t, /^\s*ACCESS_CORREOS\s*=/m, 'la lista de correos (datos personales) va como secreto');
    assert.doesNotMatch(t, /^\s*REDACTOR_DATOS_NINO_EXTERNO\s*=/m, 'la autorización de datos del niño no se da desde el repositorio');
  }
  assert.match(pages, /\[env\.preview\.vars\][^[]*REDACTOR_MODO = "apagado"/);
  assert.match(pages, /pages_build_output_dir = "\.\.\/\.\.\/\.\.\/dist-revision"/);
  assert.match(worker, /REDACTOR_MODO = "simulado"/);
  const ignorados = readFileSync(new URL('../.gitignore', import.meta.url), 'utf8');
  for (const x of ['dist-revision/', '.dev.vars']) assert.ok(ignorados.includes(x), x);
});
