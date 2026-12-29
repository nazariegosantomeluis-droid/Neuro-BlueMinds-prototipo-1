// Fase 1 (lote 1.3, TAB-01, P-27): «Nueva sesión» paso a paso.
//
// El formulario de siempre sigue completo en el documento (las pruebas, el arnés y lo ya elegido
// dependen de él); la guía solo muestra un grupo a la vez, con una barra de pasos arriba y los botones
// «Atrás» y «Siguiente» abajo. «Ver todo en una página» vuelve al formulario de una sola vista.
//
//   1. Niño       ¿con quién? (participante; con un niño inscrito se ve su plan)
//   2. Actividad  ¿qué actividad? (solo en la demostración: con un niño, la decide su plan)
//   3. Ajustes    banda, modalidad y número de ensayos
//   4. Empezar    resumen de lo elegido y el botón «Empezar», con la compuerta de calibración
//
// resumen() devuelve texto plano; aquí se escapa.
//
// La guía no decide nada: no cambia el participante, la actividad ni los ajustes, y la compuerta
// (DISP-07, DISP-08) sigue en el botón «Empezar» y en app.js, igual que antes.

import { esc } from './html.js';

export const PASOS_GUIA = Object.freeze([
  { id: 'nino', titulo: 'Niño', pregunta: '¿Con quién es la sesión?' },
  { id: 'actividad', titulo: 'Actividad', pregunta: '¿Qué actividad?' },
  { id: 'ajustes', titulo: 'Ajustes', pregunta: '¿Con qué ajustes?' },
  { id: 'empezar', titulo: 'Empezar', pregunta: 'Revisa lo elegido y empieza.' },
]);

// Con un niño inscrito y un plan de sesión, la actividad y los ajustes los decide su plan.
export const pasosAplicables = ({ conNino = false } = {}) => (conNino ? ['nino', 'empezar'] : PASOS_GUIA.map((p) => p.id));

// Estado de la guía mientras dura la página: el paso actual sobrevive a los redibujos del Inicio
// (al cambiar de actividad se vuelve a dibujar todo) y vuelve al primero al entrar de nuevo.
// directo (v6): se llega desde la página de un niño, con él ya elegido. No hay pasos: su plan y «Empezar»
// van juntos en una sola pantalla.
const estado = { guiado: true, paso: 'nino', dentro: false, directo: false };
export const estadoGuia = () => ({ ...estado });

// Llamar en cada dibujo del Inicio, con la vista que se va a mostrar.
export function alEntrarVista(vista, { directo = false } = {}) {
  estado.directo = vista === 'sesion' && directo;
  if (vista !== 'sesion') estado.dentro = false;
  else if (!estado.dentro) {
    estado.dentro = true;
    estado.paso = 'nino';
  }
}

export function guiaActiva() {
  return estado.guiado;
}

export function barraGuiaHTML() {
  if (estado.directo) return '';
  if (!estado.guiado) return '<div class="acciones nb-guia-todo"><button type="button" data-guia-volver>Volver a los pasos</button></div>';
  return `<nav class="nb-guia" aria-label="Pasos de la nueva sesión">
      <div class="nb-guia-progreso" aria-hidden="true"><span data-guia-barra></span></div>
      <ol>${PASOS_GUIA.map((p, k) => `<li data-guia-indice="${p.id}"><button type="button" data-guia-ir="${p.id}"><span class="nb-guia-num" aria-hidden="true">${k + 1}</span>${p.titulo}</button></li>`).join('')}</ol>
    </nav>
    <p class="nb-guia-pregunta" data-guia-pregunta tabindex="-1"></p>`;
}

export function pieGuiaHTML() {
  if (!estado.guiado || estado.directo) return '';
  return `<div class="nb-guia-pie" data-guia-pie>
      <button type="button" data-guia-atras>Atrás</button>
      <button type="button" class="primario" data-guia-siguiente>Siguiente</button>
      <button type="button" class="nb-guia-enlace" data-guia-todo>Ver todo junto</button>
    </div>`;
}

// form: el formulario #inicio. Opciones:
//   conNino(): true si hay un niño inscrito con plan elegido (los pasos 2 y 3 no aplican)
//   validar(paso): true si se puede salir de ese paso; si no, ella misma explica por qué
//   resumen(): [{ etiqueta, valor }] para el paso «Revisar y empezar»
//   redibujar(): vuelve a dibujar el Inicio (para cambiar entre guía y página completa)
export function enlazarGuia(form, { conNino = () => false, validar = () => true, resumen = () => [], redibujar = () => {} } = {}) {
  const raiz = form.closest('[data-vista-inicio]') ?? form.parentElement;
  raiz.querySelector('[data-guia-volver]')?.addEventListener('click', () => {
    estado.guiado = true;
    redibujar();
  });
  const grupos = [...form.querySelectorAll('[data-guia]')];
  if (estado.directo) {
    // Con el niño elegido solo aplican su plan (grupo «nino») y «Empezar».
    form.classList.add('directo');
    raiz.dataset.guiaPaso = 'directo';
    for (const g of grupos) g.hidden = !['nino', 'empezar'].includes(g.dataset.guia) || g.hasAttribute('data-guia-resumen');
    // Bloqueada: el aviso y su botón van primero, también para el teclado y el lector de pantalla.
    const barra = form.querySelector('.barra-empezar');
    if (barra?.querySelector('[data-pantalla-nino-bloqueada]')) form.prepend(barra);
    return { mostrar: () => {}, paso: () => 'directo' };
  }
  if (!estado.guiado) return null;
  form.classList.add('guiado');
  const pregunta = raiz.querySelector('[data-guia-pregunta]');
  const pie = form.querySelector('[data-guia-pie]');
  const atras = pie?.querySelector('[data-guia-atras]');
  const siguiente = pie?.querySelector('[data-guia-siguiente]');
  const lista = () => pasosAplicables({ conNino: conNino() });

  const mostrar = (id, { enfocar = false } = {}) => {
    const ids = lista();
    if (!ids.includes(id)) id = ids.includes(estado.paso) ? estado.paso : ids[0];
    estado.paso = id;
    const k = ids.indexOf(id);
    for (const g of grupos) g.hidden = g.dataset.guia !== id;
    form.dataset.guiaPaso = id;
    raiz.dataset.guiaPaso = id;
    for (const li of raiz.querySelectorAll('[data-guia-indice]')) {
      const j = ids.indexOf(li.dataset.guiaIndice);
      li.dataset.estado = j < 0 ? 'no-aplica' : j < k ? 'hecho' : j === k ? 'actual' : 'pendiente';
      const b = li.querySelector('button');
      b.disabled = j < 0 || j > k; // se vuelve a cualquier paso anterior; no se salta hacia adelante
      if (j === k) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    }
    const barra = raiz.querySelector('[data-guia-barra]');
    if (barra) barra.style.inlineSize = `${((k + 1) / ids.length) * 100}%`;
    const p = PASOS_GUIA.find((x) => x.id === id);
    if (pregunta) pregunta.textContent = `Paso ${k + 1} de ${ids.length}. ${p.pregunta}`;
    if (atras) atras.hidden = k === 0;
    if (siguiente) siguiente.hidden = k === ids.length - 1;
    if (id === 'empezar') {
      const dl = form.querySelector('[data-guia-resumen]');
      if (dl) dl.innerHTML = resumen().map((r) => `<div><dt>${esc(r.etiqueta)}</dt><dd>${esc(r.valor)}</dd></div>`).join('');
    }
    if (enfocar) pregunta?.focus();
  };

  siguiente?.addEventListener('click', () => {
    if (!validar(estado.paso)) return;
    const ids = lista();
    mostrar(ids[ids.indexOf(estado.paso) + 1] ?? estado.paso, { enfocar: true });
  });
  atras?.addEventListener('click', () => {
    const ids = lista();
    mostrar(ids[Math.max(0, ids.indexOf(estado.paso) - 1)], { enfocar: true });
  });
  for (const b of raiz.querySelectorAll('[data-guia-ir]')) b.addEventListener('click', () => mostrar(b.dataset.guiaIr, { enfocar: true }));
  pie?.querySelector('[data-guia-todo]')?.addEventListener('click', () => {
    estado.guiado = false;
    redibujar();
  });
  mostrar(estado.paso);
  // Si cambia el participante (con niño ↔ demostración), cambian los pasos que aplican.
  form.participante?.addEventListener('change', () => mostrar(estado.paso));
  return { mostrar, paso: () => estado.paso };
}
