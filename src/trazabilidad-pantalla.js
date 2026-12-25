// Botón «¿De dónde sale?» y su ventana con los ensayos (src/trazabilidad.js). Solo en el espacio del
// adulto y fuera del modo de estudio. <dialog> modal: el navegador maneja el foco, Escape y el regreso.
import { esc } from './html.js';
import { icono } from './diseno/iconos.js';
import { resolverOrigen } from './trazabilidad.js';

export const POR_PAGINA = 40;

export const botonOrigenHTML = (ref, sobre = '') =>
  `<button type="button" class="nb-origen" data-origen="${esc(ref)}" aria-haspopup="dialog">${icono('oportunidad')}<span>¿De dónde sale?</span>${sobre ? `<span class="visualmente-oculto"> ${esc(sobre)}</span>` : ''}</button>`;

const fecha = (iso) => {
  const t = Date.parse(iso ?? '');
  return Number.isFinite(t) ? new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
};
const COLUMNAS = ['Fecha', 'Ítem', 'Respuesta', 'Tiempo', 'Apoyo', 'Calidad'];

const filaHTML = (f) => `<tr>
    <td data-etiqueta="Fecha">${esc(fecha(f.inicio))}<span class="nb-origen-sesion">sesión ${f.numero}, bloque ${esc(f.bloque)}, ensayo ${esc(f.ensayo)}</span></td>
    <td data-etiqueta="Ítem"><code>${esc(f.item)}</code></td>
    <td data-etiqueta="Respuesta">${esc(f.respuesta)}</td>
    <td data-etiqueta="Tiempo">${f.tiempo === null ? '—' : `${f.tiempo} ms`}</td>
    <td data-etiqueta="Apoyo">${esc(f.apoyo ?? 'sin marcar')}</td>
    <td data-etiqueta="Calidad">${f.calidad === null ? 'no registrada' : f.calidad.toFixed(2).replace('.', ',')}</td>
  </tr>`;

// Una cifra con su regla y sus ensayos, del más reciente al más antiguo.
export function parteHTML(p, k = 0, { hasta = POR_PAGINA } = {}) {
  const filas = [...p.filas].reverse();
  const quedan = filas.length - hasta;
  return `<section class="nb-origen-parte" data-origen-parte="${k}" aria-labelledby="origen-parte-${k}">
      <h3 id="origen-parte-${k}">${esc(p.titulo)}</h3>
      <p class="nb-origen-cifra">${esc(p.cifra)}</p>
      <p>${esc(p.regla)}</p>
      ${
        p.coincide
          ? ''
          : `<p class="aviso" role="alert" data-origen-no-coincide>En pantalla: ${esc(p.enPantalla)}. Aquí se ${p.n === 1 ? 'lista 1 ensayo' : `listan ${p.n} ensayos`}, que no reproduce${p.n === 1 ? '' : 'n'} esa cifra. ${p.resumidas ? 'La diferencia puede venir de sesiones que ya salieron con recibo.' : 'Revísala antes de usarla.'}</p>`
      }
      ${p.excluidos.length ? `<p class="meta">No entran: ${esc(p.excluidos.map((x) => `${x.n} ${x.motivo}`).join('; '))}.</p>` : ''}
      ${p.resumidas ? `<p class="meta">${p.resumidas === 1 ? 'Una sesión ya salió' : `${p.resumidas} sesiones ya salieron`} con recibo y solo conserva${p.resumidas === 1 ? '' : 'n'} su resumen: sus ensayos no se pueden listar.</p>` : ''}
      ${
        filas.length
          ? `<div class="nb-tabla-desplazable" tabindex="0" role="region" aria-label="Ensayos de ${esc(p.titulo)}"><table class="tabla-compacta nb-tabla-apilable nb-origen-tabla"><caption>${filas.length} ${filas.length === 1 ? 'ensayo' : 'ensayos'}, del más reciente al más antiguo</caption><thead><tr>${COLUMNAS.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.slice(0, hasta).map(filaHTML).join('')}</tbody></table></div>
      ${quedan > 0 ? `<div class="acciones"><button type="button" data-origen-mas="${k}">Mostrar ${Math.min(quedan, POR_PAGINA)} ensayos más</button></div>` : ''}`
          : '<p class="mensaje">Esta cifra no tiene ensayos guardados en esta tableta.</p>'
      }
    </section>`;
}

export const origenHTML = (partes, hasta = []) => `
    <header class="nb-origen-cabeza"><h2 id="origen-titulo">¿De dónde sale este número?</h2><button type="button" data-origen-cerrar aria-label="Cerrar">${icono('cerrar')}</button></header>
    ${partes.length ? partes.map((p, k) => parteHTML(p, k, { hasta: hasta[k] ?? POR_PAGINA })).join('') : '<p class="mensaje">Esta propuesta no sale de ensayos: se basa en lo que falta registrar.</p>'}
    <p class="ayuda">El tiempo es el corregido con la latencia de la tableta cuando está medida; si no, el que registró la aplicación. La calidad va de 0 a 1. Ver los ensayos no cambia ningún cálculo.</p>`;

// Enlaza los botones de root. contexto(): lo que necesita resolverOrigen, leído al tocar.
export function enlazarOrigen(root, contexto, doc = globalThis.document) {
  for (const b of root.querySelectorAll('[data-origen]')) {
    if (b.dataset.origenListo) continue;
    b.dataset.origenListo = '1';
    b.addEventListener('click', () => abrirOrigen(resolverOrigen(b.dataset.origen, contexto()), doc));
  }
}

export function abrirOrigen(partes, doc = globalThis.document) {
  let d = doc.querySelector('dialog.nb-origen-dialogo');
  if (!d) {
    d = doc.createElement('dialog');
    d.className = 'adulto nb-origen-dialogo';
    d.setAttribute('aria-labelledby', 'origen-titulo');
    // Los ensayos del niño no se quedan en la página cuando la ventana ya no está a la vista.
    d.addEventListener('close', () => (d.innerHTML = ''));
    doc.body.append(d);
  }
  const hasta = partes.map(() => POR_PAGINA);
  const dibujar = () => (d.innerHTML = origenHTML(partes, hasta));
  dibujar();
  d.onclick = (e) => {
    if (e.target === d || e.target.closest('[data-origen-cerrar]')) return d.close();
    const mas = e.target.closest('[data-origen-mas]');
    if (!mas) return;
    const k = Number(mas.dataset.origenMas);
    hasta[k] += POR_PAGINA;
    dibujar();
    // El botón que se tocó ya no existe: el foco va al siguiente, o a la tabla si era el último.
    (d.querySelector(`[data-origen-mas="${k}"]`) ?? d.querySelector(`[data-origen-parte="${k}"] [role=region]`))?.focus();
  };
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}

// Ninguna ventana del adulto sobrevive al bloqueo por PIN ni a un cambio de pantalla: un <dialog> modal
// cuelga de <body>, encima de todo, y dejaría a la vista los datos del niño. Lo llama app.js.
export function cerrarVentanas(doc = globalThis.document) {
  for (const d of doc.querySelectorAll('dialog')) {
    if (d.open) d.close();
    d.innerHTML = '';
  }
}
