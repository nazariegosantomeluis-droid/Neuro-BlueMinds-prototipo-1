// Fase 1 (lote 1.2, TAB-01): estados vacíos diseñados. Cada sección sin datos dice qué irá ahí,
// muestra un boceto atenuado de cómo se verá (decorativo: aria-hidden, nunca datos inventados) y ofrece
// la acción que la llena. Un solo componente para que todas las páginas usen la misma variante.
import { esc } from '../html.js';
import { icono as iconoDe } from './iconos.js';

// Bocetos: formas grises, sin números ni etiquetas, para que no se lean como datos.
const BOCETOS = {
  lista: '<svg viewBox="0 0 160 72" aria-hidden="true" focusable="false"><rect x="0" y="4" width="160" height="16" rx="6"/><rect x="0" y="28" width="132" height="16" rx="6"/><rect x="0" y="52" width="148" height="16" rx="6"/></svg>',
  barras: '<svg viewBox="0 0 160 72" aria-hidden="true" focusable="false"><rect x="8" y="40" width="22" height="32" rx="4"/><rect x="44" y="22" width="22" height="50" rx="4"/><rect x="80" y="32" width="22" height="40" rx="4"/><rect x="116" y="10" width="22" height="62" rx="4"/></svg>',
  linea: '<svg viewBox="0 0 160 72" aria-hidden="true" focusable="false"><path d="M4 60 C 40 52, 52 30, 80 34 S 124 14, 156 10" fill="none" stroke-width="6" stroke-linecap="round"/><rect x="0" y="68" width="160" height="4" rx="2"/></svg>',
  archivos: '<svg viewBox="0 0 160 72" aria-hidden="true" focusable="false"><rect x="6" y="6" width="40" height="60" rx="6"/><rect x="60" y="6" width="40" height="60" rx="6"/><rect x="114" y="6" width="40" height="60" rx="6"/></svg>',
};
export const TIPOS_BOCETO = Object.freeze(Object.keys(BOCETOS));

// acciones: [{ href, texto, primario }] o [{ boton: 'data-x', texto, primario }].
export function vacioHTML({ icono = 'vacio', titulo, texto = '', boceto = '', acciones = [], atributos = '' } = {}) {
  const accion = (a) => (a.boton ? `<button type="button"${a.primario ? ' class="primario"' : ''} ${a.boton}>${esc(a.texto)}</button>` : `<a class="boton${a.primario ? ' primario' : ''}" href="${esc(a.href)}">${esc(a.texto)}</a>`);
  return `<div class="nb-vacio nb-vacio-guia"${atributos ? ` ${atributos}` : ''}>
      <div class="nb-vacio-cuerpo">
        <span class="nb-vacio-icono">${iconoDe(icono)}</span>
        <div class="nb-vacio-texto"><p><strong>${esc(titulo)}</strong></p>${texto ? `<p>${esc(texto)}</p>` : ''}</div>
      </div>
      ${BOCETOS[boceto] ? `<figure class="nb-vacio-boceto" aria-hidden="true">${BOCETOS[boceto]}<figcaption>Así se verá</figcaption></figure>` : ''}
      ${acciones.length ? `<div class="acciones">${acciones.map(accion).join('')}</div>` : ''}
    </div>`;
}
