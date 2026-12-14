// Ejecutores de las actividades prototipo ACT-18 y ACT-19 (etapa 8B). Lógica pura, sin DOM ni
// temporizadores: no hay límite de respuesta, no hay castigo y detenerse no penaliza (el ensayo queda
// «detenido», no «fallado»). No usan el motor de ensayos del Protocolo y no escriben en su registro.
import { rng, seedOf, shuffle } from '../engine/selector.js';

export const MODALIDADES_RESPUESTA = Object.freeze({
  tocar: 'Toca el pictograma',
  interruptores: 'Dos interruptores: pasar y elegir (sin temporizador)',
  adulto: 'El adulto registra lo que el niño indicó (señalar, hablar, señas o su dispositivo)',
});

// ---------- ACT-18 «Mi rutina» ----------

export function nuevoEnsayoRutina(rutina, banda, { distractores = [], semilla = 'rutina', variante = null } = {}) {
  const pasos = rutina.pasos.length > banda.pasos ? [rutina.pasos[0], ...rutina.pasos.slice(1, banda.pasos - 1), rutina.pasos.at(-1)].slice(0, banda.pasos) : rutina.pasos.slice(0, banda.pasos);
  const esperado = pasos.map((p, i) => ({ ...p, id: `p${i + 1}`, orden: i + 1 }));
  const extra = distractores.slice(0, banda.distractores ?? 0).map((d, i) => ({ ...d, id: `d${i + 1}`, orden: null }));
  const r = rng(seedOf(`${semilla}|${rutina.id}|${banda.id}`));
  let tarjetas = shuffle([...esperado, ...extra], r);
  // Nunca se muestran ya en orden (no sería una tarea de ordenar).
  if (tarjetas.filter((t) => t.orden).map((t) => t.orden).join() === esperado.map((t) => t.orden).join() && esperado.length > 1) tarjetas = [...tarjetas.slice(1), tarjetas[0]];
  return { tipo: 'secuencia', rutina: rutina.id, nombre: rutina.nombre, banda: banda.id, esperado: esperado.map((p) => p.id), tarjetas, tocados: [], primerError: null, apoyo: false, completada: false, detenida: false, variante };
}

// Toca una tarjeta. Una tarjeta ya puesta no cuenta dos veces. El error no detiene el ensayo: se
// registra la primera posición distinta y el niño sigue (sin señal de error, retroalimentación neutra).
export function tocarPaso(e, id) {
  if (e.completada || e.detenida || e.tocados.includes(id)) return e;
  const tocados = [...e.tocados, id];
  const k = tocados.length - 1;
  const primerError = e.primerError ?? (tocados[k] !== e.esperado[k] ? k + 1 : null);
  return { ...e, tocados, primerError, completada: tocados.length >= e.esperado.length };
}

export const mostrarPrimerPaso = (e) => ({ ...e, apoyo: true });
export const quitarUltimo = (e) => (e.completada || e.detenida ? e : { ...e, tocados: e.tocados.slice(0, -1) });
export const detener = (e) => ({ ...e, detenida: true });

export function resultadoRutina(e) {
  const correcta = e.completada && e.tocados.join() === e.esperado.join();
  return { rutina: e.rutina, banda: e.banda, orden_esperado: e.esperado.join(' '), orden_tocado: e.tocados.join(' '), primer_error: e.primerError, completada: e.completada, correcta, apoyo: e.apoyo, detenida: e.detenida, variante: e.variante };
}

// ---------- ACT-19 «Elige y pide» ----------

export function nuevoEnsayoEleccion(conjunto, banda, { semilla = 'eleccion', variante = null, modalidad = 'tocar' } = {}) {
  if (!MODALIDADES_RESPUESTA[modalidad]) throw new Error(`Modalidad desconocida: ${modalidad}.`);
  const r = rng(seedOf(`${semilla}|${conjunto.id}|${banda.id}`));
  const opciones = shuffle(conjunto.opciones, r).slice(0, banda.opciones).map((o, i) => ({ ...o, id: `o${i + 1}` }));
  return { tipo: 'eleccion', conjunto: conjunto.id, banda: banda.id, frase: Boolean(banda.frase), opciones, cursor: 0, quiero: false, elegido: null, modalidad, entregado: null, detenida: false, variante };
}

// Dos interruptores: «pasar» mueve el cursor; «elegir» elige donde está. Sin temporizador.
export const pasar = (e) => (e.elegido ? e : { ...e, cursor: (e.cursor + 1) % e.opciones.length });
export const tocarQuiero = (e) => (e.frase ? { ...e, quiero: true } : e);

export function elegir(e, id = null, { registradoPorAdulto = false } = {}) {
  if (e.elegido || e.detenida) return e;
  const op = id ? e.opciones.find((o) => o.id === id) : e.opciones[e.cursor];
  if (!op) return e;
  return { ...e, elegido: op.id, modalidad: registradoPorAdulto ? 'adulto' : e.modalidad, fraseCompleta: e.frase ? e.quiero : null };
}

export const confirmarEntrega = (e, entregado) => ({ ...e, entregado: Boolean(entregado) });
export const detenerEleccion = (e) => ({ ...e, detenida: true });

export function resultadoEleccion(e) {
  const op = e.opciones.find((o) => o.id === e.elegido);
  return { conjunto: e.conjunto, banda: e.banda, opciones: e.opciones.map((o) => o.texto).join(' | '), elegido: op?.texto ?? null, modalidad: e.modalidad, frase_completa: e.fraseCompleta ?? null, entregado: e.entregado, detenida: e.detenida, variante: e.variante };
}

// Texto de la petición (para la voz opcional): «Quiero manzana».
export const peticion = (e) => {
  const op = e.opciones.find((o) => o.id === e.elegido);
  return op ? `Quiero ${op.texto}` : '';
};
