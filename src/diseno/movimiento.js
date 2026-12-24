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

// Cifras: se muestran directamente con su valor final, sin contar desde cero. Un contador animado
// enseña valores intermedios que nunca se midieron (etapa 2, decisión E2-05). La función se conserva
// para que las pantallas que la llaman sigan igual.
export function contar(el, final, { decimales = 0, sufijo = '' } = {}) {
  if (!el) return;
  el.textContent = Number.isFinite(Number(final)) ? `${Number(final).toFixed(decimales)}${sufijo}` : `${final}${sufijo}`;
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

// ---------- Fase 2 (lote 2.1, P-01): el isotipo pasa de la pantalla de carga a la esquina ----------
// La primera vez que se dibuja la aplicación, el isotipo de la pantalla de carga se desplaza hasta el
// de la cabecera con View Transitions (el navegador interpola posición y tamaño). Solo si la pantalla
// de carga sigue a la vista y el destino es una pantalla del adulto con la marca; sin soporte o con
// movimiento reducido, el cambio es instantáneo. Nunca en la pantalla del niño (no lleva la marca).
export const NOMBRE_ISOTIPO = 'autipal-isotipo';
export function entradaDeMarca(dibujar, doc = globalThis.document) {
  const origen = doc?.querySelector?.('[data-carga-inicial] img');
  if (!origen || !doc.startViewTransition || movimientoReducido(doc)) return dibujar();
  origen.style.viewTransitionName = NOMBRE_ISOTIPO;
  let destino = null;
  const vt = doc.startViewTransition(() => {
    dibujar();
    destino = doc.querySelector('.adulto .marca-logo img, .marca .marca-logo img');
    if (destino) destino.style.viewTransitionName = NOMBRE_ISOTIPO;
  });
  vt.finished?.finally?.(() => {
    if (destino) destino.style.viewTransitionName = '';
  });
  return vt;
}

// ---------- Lote L9 (docs/propuesta/propuesta.md, B.5) ----------
// Todo lo que sigue lo instala instalarMovimiento() una vez, al arrancar; app.js no anima nada.

// Nombre de la pantalla de una dirección (#perfil?nino=x → «perfil»).
const pantallaDe = (hash) => String(hash ?? '').replace(/^#/, '').split('?')[0];

// Cambio de pantalla: fundido y 8 px de desplazamiento con View Transitions, 280 ms. Solo al seguir un
// enlace del espacio del adulto que cambia de pantalla (entre pestañas de una misma pantalla ya hay
// un fundido del contenido). Sin soporte o con movimiento reducido, el cambio es instantáneo. Nunca en
// la pantalla del niño: sus enlaces no están dentro de .adulto.
export const DURACION_PANTALLA = 280;
export function debeTransicionar(enlace, { hashActual, doc = globalThis.document } = {}) {
  if (!enlace?.closest?.('.adulto') || !doc?.startViewTransition || movimientoReducido(doc)) return false;
  const href = enlace.getAttribute('href') ?? '';
  if (!href.startsWith('#') || href === hashActual || enlace.target === '_blank' || enlace.hasAttribute('download')) return false;
  // Un enlace a un elemento de la misma página («Saltar al contenido», #contenido) no es otra pantalla.
  if (enlace.classList?.contains('saltar') || doc.getElementById?.(href.slice(1).split('?')[0])) return false;
  return pantallaDe(href) !== pantallaDe(hashActual);
}

function cambiarDePantalla(href, win, doc) {
  const vt = doc.startViewTransition(
    () =>
      new Promise((listo) => {
        // La aplicación dibuja la pantalla en su propio «hashchange», registrado antes que este.
        const fin = () => win.requestAnimationFrame(() => listo());
        win.addEventListener('hashchange', fin, { once: true });
        win.setTimeout(listo, 600); // si la dirección no cambia, no se queda esperando
        win.location.hash = href;
      }),
  );
  vt.ready
    ?.then(() => {
      const raiz = doc.documentElement;
      anima(raiz, [{ opacity: 1 }, { opacity: 0 }], { duration: DURACION.rapido, fill: 'none', pseudoElement: '::view-transition-old(root)' });
      anima(raiz, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: DURACION_PANTALLA, fill: 'none', pseudoElement: '::view-transition-new(root)' });
    })
    .catch(() => {});
  return vt;
}

// Gráficas: la línea se dibuja de izquierda a derecha la PRIMERA vez que entra en la vista, 400 ms;
// las siguientes veces (al volver a la pantalla o redibujarla) aparece completa. Con movimiento
// reducido aparece completa siempre.
export const DURACION_GRAFICA = 400;
const LINEAS = 'svg[role="img"] polyline.g-linea, svg[role="img"] path.g-escalon, [data-linea]';
const yaVistas = new Set();
export function claveDeGrafica(linea, hash = globalThis.location?.hash ?? '') {
  const svg = linea.closest?.('svg');
  return `${pantallaDe(hash)}|${svg?.getAttribute('aria-label') ?? linea.getAttribute?.('d') ?? linea.getAttribute?.('points') ?? ''}`;
}
// Antes del primer cuadro (en el observador de cambios, que corre antes de pintar) se esconde la línea
// nueva; al entrar en la vista se dibuja. Así nunca se ve completa, desaparece y vuelve a dibujarse.
function prepararLinea(linea) {
  const clave = claveDeGrafica(linea);
  if (yaVistas.has(clave) || !linea.getTotalLength) return false;
  yaVistas.add(clave);
  const L = linea.getTotalLength();
  linea.style.strokeDasharray = `${L}`;
  linea.style.strokeDashoffset = `${L}`;
  return true;
}
function dibujarLinea(linea) {
  const L = linea.getTotalLength();
  const fin = () => {
    linea.style.strokeDasharray = '';
    linea.style.strokeDashoffset = '';
  };
  const a = movimientoReducido(linea.ownerDocument) ? null : anima(linea, [{ strokeDashoffset: `${L}` }, { strokeDashoffset: '0' }], { duration: DURACION_GRAFICA, fill: 'none' });
  if (a) a.finished.then(fin, fin);
  else fin();
}

// Ruta del niño: el tramo hecho se rellena hasta el paso actual, una vez por niño, 280 ms.
const rutasVistas = new Set();
function rellenarRutaUnaVez(ruta) {
  const clave = ruta.closest?.('[data-ruta-nino]')?.dataset.rutaNino ?? ruta.closest?.('[data-perfil-nino]')?.dataset.perfilNino ?? ruta.getAttribute('aria-label');
  if (rutasVistas.has(clave)) return;
  rutasVistas.add(clave);
  const tramos = ruta.querySelectorAll("li[data-estado='hecho'] + li[data-estado='hecho'], li[data-estado='hecho'] + li[data-estado='actual']");
  tramos.forEach((li, k) => anima(li, [{ transform: 'scaleX(0)', transformOrigin: 'left center' }, { transform: 'scaleX(1)', transformOrigin: 'left center' }], { duration: DURACION_PANTALLA, delay: Math.min(k * 40, 160), fill: 'backwards', pseudoElement: '::before' }));
}

// Instala los tres comportamientos. raiz: el contenedor de la aplicación. Solo mira los nodos que se
// agregan (no recorre toda la pantalla en cada cambio) y no hace nada con movimiento reducido.
export function instalarMovimiento(raiz, win = globalThis, doc = globalThis.document) {
  if (!raiz || !doc) return;
  doc.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const enlace = e.target?.closest?.('a[href^="#"]');
    if (!debeTransicionar(enlace, { hashActual: win.location.hash, doc })) return;
    e.preventDefault();
    cambiarDePantalla(enlace.getAttribute('href'), win, doc);
  });
  if (!win.MutationObserver || !win.IntersectionObserver) return;
  const vista = new win.IntersectionObserver((entradas) => {
    for (const x of entradas) {
      if (!x.isIntersecting) continue;
      vista.unobserve(x.target);
      dibujarLinea(x.target);
    }
  });
  const revisar = (nodo) => {
    const lineas = nodo.matches?.(LINEAS) ? [nodo] : nodo.querySelectorAll?.(LINEAS) ?? [];
    for (const l of lineas) if (prepararLinea(l)) vista.observe(l);
    const rutas = nodo.matches?.('.nb-ruta') ? [nodo] : nodo.querySelectorAll?.('.nb-ruta') ?? [];
    for (const r of rutas) rellenarRutaUnaVez(r);
  };
  new win.MutationObserver((cambios) => {
    if (movimientoReducido(doc, win)) return;
    for (const c of cambios) for (const n of c.addedNodes) if (n.nodeType === 1) revisar(n);
  }).observe(raiz, { childList: true, subtree: true });
}
