// Durable Object «PresupuestoIA»: libro de gasto de la IA real (fase 3, corrección
// del riesgo de topes aproximados). Cloudflare ejecuta UNA instancia con este nombre en todo el mundo
// y entrega sus peticiones de una en una mientras espera su almacenamiento («input gates»), así que
// «comprobar el gasto y sumarlo» no puede intercalarse con otra petición. Almacenamiento SQLite
// (obligatorio para clases nuevas: migración new_sqlite_classes; disponible en el plan gratuito).
//
// Solo lo alcanza el Worker o la función que lo tiene enlazado (REDACTOR_PRESUPUESTO): no tiene ruta
// pública. No guarda contenido de peticiones: solo importes en USD.
import { operarSincrono } from './uso.mjs';

export class PresupuestoIA {
  constructor(state) {
    this.storage = state.storage;
  }

  async fetch(request) {
    let a;
    try {
      a = await request.json();
    } catch {
      return Response.json({ ok: false, motivo: 'json' }, { status: 400 });
    }
    // Se leen las claves que la operación necesita y se escriben juntas; entre leer y escribir no hay
    // otra espera que la del propio almacenamiento (input gates).
    const claves = [a?.dia, a?.mes].filter((k) => typeof k === 'string');
    const actuales = await this.storage.get(claves);
    const leer = (k) => (actuales instanceof Map ? actuales.get(k) : actuales?.[k]);
    let pendiente = null;
    const r = operarSincrono(leer, (o) => (pendiente = o), a);
    if (pendiente) await this.storage.put(pendiente);
    return Response.json(r);
  }
}
