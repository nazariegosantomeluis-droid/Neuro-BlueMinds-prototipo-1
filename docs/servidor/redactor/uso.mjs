// Dónde guarda el intermediario lo que gastó en IA real (fase 6; corrección de la fase 3).
//
// Interfaz común, asíncrona:
//   { global, leer({ dia, mes }), reservar({ dia, mes, usd, limiteDia, limiteMes }) → { ok, motivo? },
//     ajustar({ dia, mes, usd }) }
// reservar COMPRUEBA Y SUMA EN UN SOLO PASO: dos peticiones simultáneas no pueden ver el mismo gasto.
// global: el gasto es el mismo para todas las instancias del servicio. La IA real lo exige.
//
// - memoria: un proceso; se pierde al reiniciar; global = false. Solo pruebas y modo simulado.
// - Durable Object (Cloudflare, presupuesto-do.mjs): una sola instancia mundial con consistencia fuerte;
//   global = true. Sustituye a KV, que era «eventualmente consistente» (riesgo corregido en la fase 3).
// - archivo: el servidor Node (servidor.mjs; Workers no tiene node:fs). Un proceso: global = true.
// Nunca se guarda contenido de las peticiones: solo importes en USD.
//
// El interruptor de emergencia NO está aquí: es el secreto REDACTOR_INTERRUPTOR del servidor
// (nucleo.mjs). Borrarlo apaga la IA real en segundos y no necesita ninguna ruta de administración.

export const INTERRUPTOR_ACTIVADO = 'real-activada';

export const clavesDeGasto = (ms) => {
  const d = new Date(ms).toISOString();
  return { dia: `gasto:dia:${d.slice(0, 10)}`, mes: `gasto:mes:${d.slice(0, 7)}` };
};

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

// Operaciones del libro de gasto sobre un almacén clave → valor SÍNCRONO (Map, archivo leído en el
// momento). Al no haber esperas entre leer y escribir, cada operación es atómica en su proceso.
export function operarSincrono(leer, escribir, a) {
  switch (a?.op) {
    case 'leer':
      return { dia: num(leer(a.dia)), mes: num(leer(a.mes)) };
    case 'reservar': {
      const usd = Number(a.usd);
      if (!Number.isFinite(usd) || usd < 0) return { ok: false, motivo: 'importe' };
      const d = num(leer(a.dia));
      const m = num(leer(a.mes));
      if (d + usd > a.limiteDia) return { ok: false, motivo: 'presupuesto_dia' };
      if (m + usd > a.limiteMes) return { ok: false, motivo: 'presupuesto_mes' };
      escribir({ [a.dia]: d + usd, [a.mes]: m + usd });
      return { ok: true, dia: d + usd, mes: m + usd };
    }
    case 'ajustar': {
      const usd = Number(a.usd);
      if (!Number.isFinite(usd)) return { ok: false, motivo: 'importe' };
      escribir({ [a.dia]: Math.max(0, num(leer(a.dia)) + usd), [a.mes]: Math.max(0, num(leer(a.mes)) + usd) });
      return { ok: true };
    }
    default:
      return { ok: false, motivo: 'operacion' };
  }
}

// Adaptador común: convierte una función operar(a) → resultado en la interfaz del intermediario.
export function almacenDe(operar, { global }) {
  return {
    global,
    leer: async (claves) => operar({ op: 'leer', ...claves }),
    reservar: async (a) => operar({ op: 'reservar', ...a }),
    ajustar: async (a) => operar({ op: 'ajustar', ...a }),
  };
}

export function almacenMemoria(inicial = {}) {
  const m = new Map(Object.entries(inicial));
  const a = almacenDe(async (x) => operarSincrono((k) => m.get(k), (o) => Object.entries(o).forEach(([k, v]) => m.set(k, v)), x), { global: false });
  // Solo para pruebas: fijar un gasto previo.
  a.poner = async (k, v) => void m.set(k, v);
  return a;
}

// Durable Object de Cloudflare (ver presupuesto-do.mjs). ns: el enlace REDACTOR_PRESUPUESTO.
// Una sola instancia con nombre fijo: todo el gasto pasa por ella, en serie.
export function almacenDurable(ns) {
  const stub = ns.get(ns.idFromName('presupuesto-global'));
  const operar = async (a) => {
    const r = await stub.fetch('https://presupuesto.interno/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(a) });
    if (!r.ok) throw new Error(`presupuesto ${r.status}`);
    return r.json();
  };
  return almacenDe(operar, { global: true });
}

export async function gastado(almacen, clave) {
  const c = clave.startsWith('gasto:dia:') ? { dia: clave, mes: '-' } : { dia: '-', mes: clave };
  const r = await almacen.leer(c);
  return clave.startsWith('gasto:dia:') ? r.dia : r.mes;
}
