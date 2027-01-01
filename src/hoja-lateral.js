// Panel lateral (v9): lo que se consulta sin salir de la hoja. Un solo <dialog> modal del navegador: lo que
// queda debajo no recibe toques ni foco, Escape cierra y «Atrás» también (cada panel tiene su dirección).
// Aquí solo se abre, se anima y se cierra; app.js decide qué se dibuja dentro. Nunca hay dos.
import { anima, DURACION_PANTALLA } from './diseno/movimiento.js';

const CLASE = 'nb-lateral';
const dialogo = (doc) => doc.querySelector(`dialog.${CLASE}`);
export const lateralAbierto = (doc = globalThis.document) => Boolean(dialogo(doc)?.open);
export const raizLateral = (doc = globalThis.document) => dialogo(doc)?.querySelector('[data-lateral-raiz]') ?? null;

// De la derecha hacia su lugar. Con movimiento reducido, anima() no hace nada y el panel aparece puesto.
const FUERA = { transform: 'translateX(100%)' };
const PUESTO = { transform: 'none' };
const velo = (d, kf, o) => anima(d, kf, { ...o, pseudoElement: '::backdrop' });

// etiqueta: nombre accesible. color: el del niño. amplio: para gráficas y mapas. atras: muestra «Volver» (se venía de otro panel).
// animar: false al cambiar de un panel a otro. Devuelve el elemento donde se dibuja el contenido.
export function abrirLateral({ etiqueta = '', color = '', amplio = false, atras = false, animar = true, alCerrar = () => {}, alVolver = () => {} }, doc = globalThis.document) {
  let d = dialogo(doc);
  if (!d) {
    d = doc.createElement('dialog');
    d.className = CLASE;
    doc.body.append(d);
  }
  d.innerHTML = `<div class="nb-lateral-barra"><button type="button" class="nb-enlace" data-lateral-volver${atras ? '' : ' hidden'}>Volver</button><button type="button" class="nb-lateral-cerrar" data-lateral-cerrar>Cerrar</button></div><div class="nb-lateral-raiz" data-lateral-raiz tabindex="-1" autofocus></div>`;
  d.setAttribute('aria-label', etiqueta);
  d.dataset.colorNino = color;
  d.toggleAttribute('data-amplio', amplio);
  let saliendo = false;
  const salir = async () => {
    if (saliendo) return;
    saliendo = true;
    const ida = anima(d, [PUESTO, FUERA], { duration: 200, easing: 'ease-in', fill: 'forwards' });
    velo(d, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    await ida?.finished?.catch?.(() => {});
    alCerrar();
  };
  d.querySelector('[data-lateral-cerrar]').onclick = salir;
  d.querySelector('[data-lateral-volver]').onclick = alVolver;
  // Escape y el gesto de «Atrás» del sistema.
  d.oncancel = (e) => {
    if (e.target !== d) return;
    e.preventDefault();
    salir();
  };
  // Tocar fuera cierra, pero solo si el toque empezó fuera (arrastrar una selección hasta el velo no cuenta).
  let empezoFuera = false;
  d.onpointerdown = (e) => (empezoFuera = e.target === d);
  d.onclick = (e) => {
    if (e.target === d && empezoFuera) salir();
  };
  for (const a of d.getAnimations?.({ subtree: true }) ?? []) a.cancel(); // la salida anterior no lo deja afuera
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  if (animar) {
    anima(d, [FUERA, PUESTO], { duration: DURACION_PANTALLA });
    velo(d, [{ opacity: 0 }, { opacity: 1 }], { duration: DURACION_PANTALLA });
  }
  return d.querySelector('[data-lateral-raiz]');
}

// El foco va al título del panel cuando ya está dibujado, si la persona no lo movió mientras tanto.
export function enfocarLateral(doc = globalThis.document) {
  const raiz = raizLateral(doc);
  const h = raiz?.querySelector('h1');
  if (!h || (doc.activeElement !== raiz && raiz.contains(doc.activeElement))) return;
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
}

export function cerrarLateral(doc = globalThis.document) {
  const d = dialogo(doc);
  if (!d) return;
  for (const a of d.getAnimations?.({ subtree: true }) ?? []) a.cancel();
  if (d.open) d.close();
  d.innerHTML = '';
}
