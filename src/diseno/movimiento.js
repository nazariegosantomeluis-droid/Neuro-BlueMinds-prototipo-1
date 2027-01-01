// Sistema de movimiento (etapa 8; docs/design/motion-system.md). Solo pantallas del profesional.
//
// Reglas: cada animación explica una relación, una transición o una acción; dura de 150 a 450 ms;
// nunca se repite en bucle; nunca bloquea (usa la Web Animations API, que corre fuera del hilo de
// estilo cuando puede, y no espera a que termine para cambiar el estado); y no ocurre si el sistema
// pide movimiento reducido o si el profesional lo desactivó en Ajustes. Este módulo no lo importa la
// pantalla del niño ni el motor de ensayos (prueba en test/diseno.test.js).
import { mismaHoja } from '../lugares.js';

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

export const anima = (el, frames, opciones) => {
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

// ---------- La entrada (v7; docs/design/redesign/v7-caratula.md) ----------
// Al abrir AutiPal, el símbolo de la pantalla de carga recibe su nombre, espera un instante y viaja,
// haciéndose pequeño, hasta el logo de la esquina superior derecha. La aplicación ya está dibujada y
// funcionando debajo: el velo no recibe toques y cualquier toque o tecla termina la entrada en el acto.
// Son piezas de 250 a 450 ms encadenadas (950 ms en total), una sola vez por apertura. Con movimiento
// reducido, sin la pantalla de carga o sin destino, la pantalla aparece directamente. Nunca en la pantalla
// del niño, que no lleva la marca.
export const ENTRADA = Object.freeze({ nombre: 250, viajeDesde: 500, viaje: 450, veloDesde: 650, velo: 300 });
const DESTINO_MARCA = '.adulto .marca-firma';
export async function entradaDeMarca(dibujar, doc = globalThis.document, win = globalThis) {
  const marca = doc?.querySelector?.('[data-carga-inicial] [data-carga-marca]');
  if (!marca?.animate || movimientoReducido(doc, win)) return dibujar();
  const antes = marca.getBoundingClientRect();
  const velo = doc.createElement('div');
  velo.className = 'nb-entrada';
  velo.setAttribute('aria-hidden', 'true');
  const copia = marca.cloneNode(true);
  Object.assign(copia.style, { position: 'absolute', margin: '0', left: `${antes.left}px`, top: `${antes.top}px`, width: `${antes.width}px`, height: `${antes.height}px` });
  velo.append(copia);
  doc.body.append(velo);
  try {
    await dibujar();
  } catch (e) {
    velo.remove();
    throw e;
  }
  const destino = doc.querySelector(DESTINO_MARCA);
  const b = destino?.getBoundingClientRect();
  if (!b?.width || !antes.width) return velo.remove();
  const nombre = copia.querySelector('[data-carga-nombre]');
  const k = b.width / antes.width;
  const viajes = [
    nombre && anima(nombre, [{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { duration: ENTRADA.nombre, fill: 'both' }),
    anima(copia, [{ transformOrigin: '0 0', transform: 'none' }, { transformOrigin: '0 0', transform: `translate(${b.left - antes.left}px, ${b.top + (b.height - antes.height * k) / 2 - antes.top}px) scale(${k})` }], { duration: ENTRADA.viaje, delay: ENTRADA.viajeDesde, easing: 'cubic-bezier(0.6, 0, 0.2, 1)', fill: 'both' }),
    // El velo se levanta mientras el logo llega: el fondo se va y queda la pantalla ya puesta.
    anima(velo, [{ backgroundColor: 'var(--campo-tinta)' }, { backgroundColor: 'transparent' }], { duration: ENTRADA.velo, delay: ENTRADA.veloDesde, fill: 'both' }),
    // El logo de verdad se ve en cuanto llega la copia, no antes: no hay dos a la vez.
    anima(destino, [{ opacity: 0 }, { opacity: 0 }], { duration: ENTRADA.viaje, delay: ENTRADA.viajeDesde, fill: 'backwards' }),
  ].filter(Boolean);
  const terminar = () => viajes.forEach((a) => a.finish());
  win.addEventListener?.('pointerdown', terminar, { once: true, capture: true });
  win.addEventListener?.('keydown', terminar, { once: true, capture: true });
  await Promise.allSettled(viajes.map((a) => a.finished));
  win.removeEventListener?.('pointerdown', terminar, { capture: true });
  win.removeEventListener?.('keydown', terminar, { capture: true });
  velo.remove();
}

// La carátula gira a la sesión que se tocó.
export function girar(el) {
  anima(el, [{ opacity: 0, transform: 'rotate(-24deg) scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, fill: 'none' });
}

// Los campos de los niños suben uno tras otro al entrar con el PIN (una vez, no en cada regreso).
export function subirCampos(raiz) {
  [...(raiz?.querySelectorAll?.('.nb-nino-campo') ?? [])].slice(0, 9).forEach((el, k) => anima(el, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: DURACION.maximo, delay: k * 60 }));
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
  // v9: abrir, cambiar o cerrar un panel sobre la misma hoja no es cambiar de pantalla.
  if (mismaHoja(hashActual, href)) return false;
  return pantallaDe(href) !== pantallaDe(hashActual);
}

// Lo que está en las dos pantallas viaja de un sitio al otro: el campo de color del niño, su carátula, su
// figura y su nombre ([data-viaja], dentro de un [data-viaja-de] con el código del niño). Así se ve que la
// columna que se tocó ES la página que se abre. Los nombres se ponen solo durante el cambio.
const DE_VIAJE = ['campo', 'caratula', 'figura', 'nombre'];
const visible = (el) => Boolean(el?.getClientRects?.().length);
export function viajeros(origen) {
  const pares = [];
  for (const nombre of DE_VIAJE) {
    const el = [...(origen?.querySelectorAll?.(`[data-viaja="${nombre}"]`) ?? [])].find(visible);
    if (el) pares.push([nombre, el]);
  }
  return pares;
}
const marcar = (pares, puesto = true) => pares.forEach(([nombre, el]) => (el.style.viewTransitionName = puesto ? `nb-${nombre}` : ''));
const campoDe = (doc, codigo) => {
  const todos = [...doc.querySelectorAll('.adulto [data-viaja-de]')].filter(visible);
  return codigo ? (todos.find((x) => x.dataset.viajaDe === codigo) ?? null) : todos.length === 1 ? todos[0] : null;
};

function cambiarDePantalla(href, win, doc, enlace = null) {
  const origen = enlace?.closest?.('[data-viaja-de]') ?? campoDe(doc, null);
  const codigo = origen?.dataset?.viajaDe || null;
  marcar(viajeros(origen));
  let llegados = [];
  const vt = doc.startViewTransition(
    () =>
      new Promise((listo) => {
        // La aplicación dibuja la pantalla en su propio «hashchange», registrado antes que este.
        const fin = () =>
          win.requestAnimationFrame(() => {
            llegados = viajeros(campoDe(doc, codigo) ?? campoDe(doc, null));
            marcar(llegados);
            listo();
          });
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
  vt.finished?.finally?.(() => marcar(llegados, false));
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

// Los puntos de «Aciertos por sesión» aparecen de la primera a la última, una vez por niño, 450 ms.
const trazasVistas = new Set();
function trazarUnaVez(el) {
  const clave = `${pantallaDe(globalThis.location?.hash)}|${el.textContent}|${el.closest?.('.adulto')?.querySelector?.('[data-perfil-nino]')?.dataset.perfilNino ?? ''}`;
  if (trazasVistas.has(clave)) return;
  trazasVistas.add(clave);
  anima(el, [{ clipPath: 'inset(-12px 100% -12px -12px)' }, { clipPath: 'inset(-12px -12px -12px -12px)' }], { duration: DURACION.maximo, delay: 150 });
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
    cambiarDePantalla(enlace.getAttribute('href'), win, doc, enlace);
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
    for (const t of nodo.matches?.('[data-traza]') ? [nodo] : nodo.querySelectorAll?.('[data-traza]') ?? []) trazarUnaVez(t);
    const rutas = nodo.matches?.('.nb-ruta') ? [nodo] : nodo.querySelectorAll?.('.nb-ruta') ?? [];
    for (const r of rutas) rellenarRutaUnaVez(r);
  };
  new win.MutationObserver((cambios) => {
    if (movimientoReducido(doc, win)) return;
    for (const c of cambios) for (const n of c.addedNodes) if (n.nodeType === 1) revisar(n);
  }).observe(raiz, { childList: true, subtree: true });
}
