// Sistema de movimiento (etapa 8; docs/design/motion-system.md). Solo pantallas del profesional.
//
// Reglas: cada animación explica una relación, una transición o una acción; dura de 150 a 450 ms;
// nunca se repite en bucle; nunca bloquea (usa la Web Animations API, que corre fuera del hilo de
// estilo cuando puede, y no espera a que termine para cambiar el estado); y no ocurre si el sistema
// pide movimiento reducido o si el profesional lo desactivó en Ajustes. Este módulo no lo importa la
// pantalla del niño ni el motor de ensayos (prueba en test/diseno.test.js).

export const DURACION = Object.freeze({ rapido: 150, medio: 240, lento: 360, maximo: 450 });
export const CURVA = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
export const CLAVE_MOVIMIENTO = 'nbm.movimiento';

// ¿Hay que reducir el movimiento? Preferencia del sistema o de Ajustes (html[data-movimiento]).
export function movimientoReducido(doc = globalThis.document, win = globalThis) {
  if (doc?.documentElement?.dataset?.movimiento === 'reducido') return true;
  try {
    return Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

// Aplica la preferencia guardada al documento (se llama al arrancar y al cambiarla en Ajustes).
export function aplicarPreferencia(valor, doc = globalThis.document) {
  if (!doc?.documentElement) return;
  if (valor === 'reducido') doc.documentElement.dataset.movimiento = 'reducido';
  else delete doc.documentElement.dataset.movimiento;
}

const anima = (el, frames, opciones) => {
  if (!el?.animate || movimientoReducido(el.ownerDocument)) return null;
  return el.animate(frames, { duration: DURACION.medio, easing: CURVA, fill: 'backwards', ...opciones, iterations: 1 });
};

// Aparición escalonada: el contenido entra en el orden en que se lee (contexto, no decoración).
export function revelar(elementos, { paso = 40, desde = 8 } = {}) {
  [...elementos].slice(0, 24).forEach((el, k) => anima(el, [{ opacity: 0, transform: `translateY(${desde}px)` }, { opacity: 1, transform: 'none' }], { delay: Math.min(k * paso, 360) }));
}

// Contador: el número llega a su valor (el texto final se pone antes, para lectores de pantalla).
export function contar(el, final, { decimales = 0, sufijo = '' } = {}) {
  if (!el) return;
  const texto = `${Number(final).toFixed(decimales)}${sufijo}`;
  el.textContent = texto;
  if (movimientoReducido(el.ownerDocument) || !globalThis.requestAnimationFrame || !Number.isFinite(final)) return;
  const inicio = performance.now();
  const paso = (t) => {
    const f = Math.min(1, (t - inicio) / DURACION.lento);
    const e = 1 - (1 - f) ** 3;
    el.textContent = f < 1 ? `${(final * e).toFixed(decimales)}${sufijo}` : texto;
    if (f < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

// Línea que se dibuja (gráficas de evolución): muestra la dirección del tiempo.
export function dibujar(path) {
  if (!path?.getTotalLength || movimientoReducido(path.ownerDocument)) return;
  const L = path.getTotalLength();
  anima(path, [{ strokeDasharray: `${L}`, strokeDashoffset: `${L}` }, { strokeDasharray: `${L}`, strokeDashoffset: '0' }], { duration: DURACION.maximo, fill: 'none' });
}

// Cambio de estado: un pulso breve en el elemento que cambió (una sola vez).
export function senalarCambio(el) {
  anima(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: DURACION.lento, fill: 'none' });
}

// Transición entre vistas de una pantalla (View Transitions si existe; si no, cambio directo).
export function transicion(cambiar, doc = globalThis.document) {
  if (doc?.startViewTransition && !movimientoReducido(doc)) return doc.startViewTransition(cambiar);
  cambiar();
  return null;
}
