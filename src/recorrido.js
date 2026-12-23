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

export const PASOS_INICIO = Object.freeze([
  { selector: '.nav', titulo: 'Las seis secciones del terapeuta', texto: 'Van en el orden del trabajo: Inicio, Niños, Nueva sesión, Sesiones, Actividades y Modelos. La sección abierta queda marcada.' },
  { selector: '[data-centro-acciones]', titulo: 'Preparar una sesión', texto: 'El botón «Preparar una sesión» abre la vista Nueva sesión: eliges la actividad, sus ajustes y el participante. La pantalla del niño solo se abre en una tableta calibrada.' },
  { selector: '[data-rutas]', titulo: 'La ruta de cada niño', texto: 'Siete pasos por niño: inscrito, plan, actividades, sesión, registro, revisión y evolución. Los pasos hechos llevan palomita y el botón de la derecha lleva al siguiente.' },
  { selector: '[data-espacio-etiqueta="terapeuta"]', titulo: 'Estás en el espacio del terapeuta', texto: 'La familia entra con su propio PIN a un espacio aparte, donde solo ve la participación de su niño y lo que tú le compartas.' },
  { selector: '[data-ayuda-enlace]', titulo: 'Ayuda y glosario', texto: 'Todas las abreviaturas (ACT, B1, TR, IC 95 %…) explicadas en lenguaje claro. Desde ahí puedes repetir este recorrido.' },
  { selector: '[data-ajustes-enlace]', titulo: 'Ajustes', texto: 'Reducir el movimiento, contraste alto y tamaño de texto; también privacidad, calibración y copias de seguridad.' },
]);

export const invitacionHTML = () => `<aside class="nb-invitacion" data-recorrido-invitacion aria-labelledby="invitacion-titulo">
    <div><h2 id="invitacion-titulo">¿Primera vez en AutiPal?</h2><p>Un recorrido de seis pasos por el espacio del terapeuta. Tarda un minuto y lo puedes repetir desde Ayuda.</p></div>
    <div class="acciones"><button type="button" class="primario" data-recorrido-empezar>Empezar el recorrido</button><button type="button" data-recorrido-omitir>Ahora no</button></div>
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
    objetivo.scrollIntoView({ block: 'center', behavior: movimientoReducido(doc) ? 'auto' : 'smooth' });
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
