// Dónde guarda el intermediario lo que gastó y el estado del interruptor (fase 6).
//
// Interfaz común, asíncrona: { persistente, obtener(clave) → texto|null, poner(clave, texto) }.
// - memoria: un proceso; se pierde al reiniciar. Solo para pruebas y para el modo simulado.
// - kv: Cloudflare KV (plan gratuito). Persiste entre instancias; es «eventualmente consistente»
//   (un cambio puede tardar hasta ~60 s en verse en otras regiones), así que el tope es casi exacto,
//   no exacto: por eso el presupuesto interno se fija por debajo del saldo y del límite de la consola.
// - archivo: el servidor Node guarda un JSON en disco (está en servidor.mjs: Workers no tiene node:fs).
// Nunca se guarda contenido de las peticiones: solo importes en USD y el interruptor.

export function almacenMemoria() {
  const m = new Map();
  return {
    persistente: false,
    obtener: async (k) => (m.has(k) ? m.get(k) : null),
    poner: async (k, v) => void m.set(k, String(v)),
  };
}

// Las claves de gasto diario caducan a los 40 días y las mensuales a los 400 (no se acumulan).
export function almacenKV(kv) {
  const ttl = (k) => (k.startsWith('gasto:dia:') ? 40 * 86400 : k.startsWith('gasto:mes:') ? 400 * 86400 : undefined);
  return {
    persistente: true,
    obtener: async (k) => kv.get(k),
    poner: async (k, v) => kv.put(k, String(v), ttl(k) ? { expirationTtl: ttl(k) } : undefined),
  };
}

export const CLAVE_INTERRUPTOR = 'interruptor';
export const INTERRUPTOR_ACTIVADO = 'real-activada';

export const clavesDeGasto = (ms) => {
  const d = new Date(ms).toISOString();
  return { dia: `gasto:dia:${d.slice(0, 10)}`, mes: `gasto:mes:${d.slice(0, 7)}` };
};

export async function gastado(almacen, clave) {
  const n = Number(await almacen.obtener(clave));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export async function sumarGasto(almacen, ms, usd) {
  const c = clavesDeGasto(ms);
  for (const k of [c.dia, c.mes]) await almacen.poner(k, (await gastado(almacen, k)) + usd);
}
