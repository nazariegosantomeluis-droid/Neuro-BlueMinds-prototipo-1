// Recorrido guiado del espacio del terapeuta (rediseño R5; revisión de Josesito: «un tutorial dentro de
// la aplicación, para que la interfaz no tenga que cambiar tanto»). Sigue la guía de recorridos
// persistentes (modern-web-guidance, persistent-app-tours):
//   - popover="manual" con role="dialog" y aria-labelledby a su título; no se cierra al tocar fuera.
//   - se coloca en el documento justo antes del elemento que explica y se ata a él con anchor
//     positioning (con @supports; si el navegador no lo tiene, queda como tarjeta fija abajo).
//   - el foco entra al recorrido solo porque la persona lo pidió (nunca al cargar la página) y al
//     terminar vuelve a lo que se estaba explicando. Desde la fase 1 (decisión R-09) el recorrido se
//     abre solo la primera vez, pero con enfocar: false: queda visible y el foco no se mueve hasta que
//     la persona toca un botón del recorrido.
//   - cada paso se entiende solo, sin depender de lo que se ve alrededor.
// Nunca aparece en la pantalla del niño. Solo se guarda que ya se vio (preferencia del dispositivo).
import { esc } from './html.js';
import { movimientoReducido } from './diseno/movimiento.js';

// v6: tres pasos (eran siete). Con la lista de niños al abrir, la pantalla se explica sola y la evidencia
// sobre recorridos largos es mala; se conserva corto porque la decisión R-09 pidió que saliera solo.
export const PASOS_INICIO = Object.freeze([
  { selector: '[data-lista-ninos] strong, [data-sin-ninos-inicio] [data-caratula]', titulo: 'Empieza por un niño', texto: 'Cada niño tiene su página, con el botón «Preparar la sesión», sus objetivos y su avance. Se abre tocando su nombre.' },
  { selector: '.nav', titulo: 'Dos lugares', texto: 'Niños es el principio de todo: en la página de cada uno están sus sesiones, su plan y su avance. Actividades muestra cada tarea antes de usarla.' },
  { selector: '[data-buscar-abrir]', titulo: 'Si no encuentras algo', texto: 'Escríbelo con tus palabras: «reporte», «calibrar», el nombre de un niño o lo que quieres hacer. Ahí están también la Ayuda y este recorrido.' },
]);

// v9: para quien ya usaba la versión anterior. Sale una sola vez, en el mismo formato, y dice dónde quedó cada cosa.
export const PASOS_CAMBIO = Object.freeze([
  { selector: '.nav', titulo: 'Las cosas cambiaron de lugar', texto: 'Todo lo de un niño está ahora en su página, en cinco partes: Resumen, Plan, Avance, Familia y Su ficha. Sus sesiones también están ahí, en Avance.' },
  { selector: '[data-buscar-abrir]', titulo: 'Busca con el nombre de antes', texto: 'Escribe «Sugerencias», «Mapa de habilidades» o «Sesiones» y te lleva a su nuevo lugar. Asistente y Ayuda también están en el buscador.' },
]);

export const invitacionHTML = () => `<aside class="nb-invitacion" data-recorrido-invitacion aria-labelledby="invitacion-titulo">
    <div><h2 id="invitacion-titulo">¿Primera vez en AutiPal?</h2><p>Tres pasos y menos de un minuto.</p></div>
    <div class="acciones"><button type="button" data-recorrido-empezar>Empezar el recorrido</button><button type="button" data-recorrido-omitir>Ahora no</button></div>
  </aside>`;

export function pasoHTML(paso, i, total) {
  return `<p class="nb-recorrido-cuenta">Paso ${i + 1} de ${total}</p>
    <h2 id="recorrido-titulo">${esc(paso.titulo)}</h2>
    <p>${esc(paso.texto)}</p>
    <div class="acciones">
      ${i > 0 ? '<button type="button" data-recorrido-anterior>Anterior</button>' : ''}
      <button type="button" class="primario" data-recorrido-siguiente>${i + 1 === total ? 'Terminar' : 'Siguiente'}</button>
      ${i + 1 < total ? '<button type="button" class="nb-enlace-boton" data-recorrido-salir>Salir del recorrido</button>' : ''}
    </div>`;
}

const conPopover = () => typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

// Arranca el recorrido sobre root. alTerminar se llama al acabar o salir (para guardar que se vio).
export function iniciarRecorrido(root, { pasos = PASOS_INICIO, alTerminar = () => {}, enfocar = true } = {}) {
  const doc = root.ownerDocument;
  const visibles = pasos.filter((p) => {
    const el = root.querySelector(p.selector);
    return el && el.getClientRects().length > 0;
  });
  if (!visibles.length) return null;
  const pop = doc.createElement('div');
  pop.className = 'nb-recorrido';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-labelledby', 'recorrido-titulo');
  if (conPopover()) pop.setAttribute('popover', 'manual');
  else pop.dataset.sinPopover = '';
  let i = 0;
  let objetivo = null;
  let conFoco = enfocar;
  const soltar = () => {
    if (!objetivo) return;
    objetivo.removeAttribute('data-recorrido-objetivo');
    objetivo.style.removeProperty('anchor-name');
  };
  const mostrar = () => {
    soltar();
    objetivo = root.querySelector(visibles[i].selector);
    objetivo.setAttribute('data-recorrido-objetivo', '');
    objetivo.style.setProperty('anchor-name', '--recorrido');
    if (pop.matches?.(':popover-open')) pop.hidePopover();
    objetivo.before(pop);
    pop.innerHTML = pasoHTML(visibles[i], i, visibles.length);
    objetivo.scrollIntoView({ block: 'nearest', behavior: movimientoReducido(doc) ? 'auto' : 'smooth' });
    if (pop.hasAttribute('popover')) pop.showPopover();
    if (conFoco) pop.querySelector('[data-recorrido-siguiente]').focus();
  };
  const terminar = () => {
    const volver = objetivo;
    soltar();
    if (pop.matches?.(':popover-open')) pop.hidePopover();
    pop.remove();
    doc.removeEventListener('keydown', tecla);
    alTerminar();
    const enfocable = volver?.matches?.('a, button, [tabindex]') ? volver : volver?.querySelector?.('a, button, [tabindex]');
    enfocable?.focus();
  };
  const tecla = (e) => {
    if (e.key === 'Escape') terminar();
  };
  pop.addEventListener('click', (e) => {
    conFoco = true; // la persona ya interactuó: desde aquí el foco acompaña al recorrido
    if (e.target.closest('[data-recorrido-siguiente]')) {
      if (i + 1 < visibles.length) {
        i += 1;
        mostrar();
      } else terminar();
    } else if (e.target.closest('[data-recorrido-anterior]')) {
      i -= 1;
      mostrar();
    } else if (e.target.closest('[data-recorrido-salir]')) terminar();
  });
  doc.addEventListener('keydown', tecla);
  mostrar();
  return { terminar, paso: () => i, total: visibles.length, abierto: () => pop.isConnected };
}
