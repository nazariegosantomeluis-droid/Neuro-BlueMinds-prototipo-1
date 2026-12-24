// Vista «Mapa» de #aprendizaje (etapa 8D): grafo interactivo de habilidades. Funciona con ratón,
// teclado y pantalla táctil (arrastrar, pellizcar, tocar). Cada nodo es un botón con nombre y estado;
// la ficha contextual se abre al lado (o abajo en teléfonos) sin salir de la pantalla. Las animaciones
// explican: aparición del dominio que se abre, relaciones que se iluminan y nodos que cambian de estado
// al mover el periodo. Con movimiento reducido todo pasa sin animación.
import { esc } from '../paginas.js';
import { disponer, relaciones, relacionadas, estadoVisual, filtrar, cambiosEntre, ESTADOS_VISUALES, ANCHO, ALTO } from './grafo.js';
import { serieHabilidad, tendenciaDe, retencionesDe, generalizacionDe } from './longitudinal.js';
import { trayectoriaSVG } from '../diseno/graficas.js';
import { revelar, senalarCambio, movimientoReducido, DURACION } from '../diseno/movimiento.js';
import { icono } from '../diseno/iconos.js';
import { ETIQUETA_PROCEDENCIA } from './aprendizaje-pantalla-comun.js';

const pct = (x) => (x === null || x === undefined ? '—' : `${Math.round(100 * x)} %`);
const fecha = (t) => (t ? new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '—');

// Glifo de un estado: forma propia por estado (relleno, trazo y marca), legible sin color.
// Fase 1 (lote 1.5, TAB-01): el mapa explica en tres pasos cómo se lee y cómo lleva al plan.
export const COMO_LEER_MAPA = Object.freeze([
  'Cada habilidad muestra cuánta evidencia hay en las tareas de la tableta, con una forma y el nombre del estado. No es un nivel ni una etiqueta del niño.',
  'Tócala para abrir su ficha: definición, datos, evolución, incertidumbre y lo que se recomienda.',
  'Si decides trabajarla, la ficha lleva a «Crear un objetivo con esta habilidad» en su plan; de ahí sale la sesión.',
]);
export const comoLeerMapaHTML = () => `<details class="nb-como-funciona" data-mapa-como-leer open><summary>Cómo se lee el mapa</summary><ol>${COMO_LEER_MAPA.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></details>`;

export function glifo(estado, r = 13) {
  const e = ESTADOS_VISUALES[estado];
  const dash = e.trazo === 'discontinuo' ? ' stroke-dasharray="4 3"' : e.trazo === 'punteado' ? ' stroke-dasharray="1.5 3"' : '';
  const interior = e.relleno ? `<circle class="g-relleno" r="${(r - 3) * Math.sqrt(e.relleno)}"/>` : '';
  const marca = e.marca === 'arco' ? `<path class="g-marca" d="M ${r + 4} 0 A ${r + 4} ${r + 4} 0 0 0 0 ${-(r + 4)}"/>` : e.marca === 'anillo' ? `<circle class="g-marca" r="${r + 5}"/>` : '';
  return `<circle class="g-borde" r="${r}"${dash}/>${interior}${marca}`;
}

export function leyendaHTML() {
  return `<ul class="mapa-leyenda" aria-label="Estados de evidencia">${Object.entries(ESTADOS_VISUALES).map(([k, e]) => `<li><svg viewBox="-20 -20 40 40" aria-hidden="true">${glifo(k, 11)}</svg>${esc(e.nombre)}</li>`).join('')}</ul>`;
}

// Rediseño R4: «¿Qué significa cada estado?». La escalera de evidencia con su forma, su nombre y qué
// hace falta para llegar a cada peldaño, en lenguaje claro. No es un orden de desarrollo del niño.
export function escaleraHTML() {
  return `<details class="nb-acordeon mapa-escalera" data-mapa-escalera>
    <summary>¿Qué significa cada estado?</summary>
    <div class="nb-acordeon-cuerpo">
      <p class="ayuda">Cada estado dice cuánta evidencia hay en las actividades de la tableta, de menos a más. No son niveles clínicos ni etiquetas del niño, y una habilidad puede subir o bajar de un periodo a otro.</p>
      <ol class="mapa-peldanos">${Object.entries(ESTADOS_VISUALES).map(([k, e]) => `<li data-estado="${k}"><svg viewBox="-20 -20 40 40" aria-hidden="true">${glifo(k, 11)}</svg><span><strong>${esc(e.nombre)}</strong><span class="meta">${esc(e.descripcion)}</span></span></li>`).join('')}</ol>
    </div>
  </details>`;
}

// Rediseño R4: vista por dominios. Las mismas habilidades del grafo, agrupadas en tarjetas: cada una
// es un botón con su forma de estado, su nombre y el estado escrito. Abre la misma ficha.
export function dominiosHTML({ analisis, mapa, guardado }) {
  const porId = new Map(analisis.perfil.habilidades.map((h) => [h.id, h]));
  const conObjetivo = new Set(guardado.objetivos.filter((o) => o.estado === 'activo').map((o) => o.habilidad));
  return `<div class="mapa-dominios" data-mapa-dominios>${mapa.dominios
    .map((d) => {
      const hs = mapa.habilidades.filter((h) => h.dominio === d.id);
      if (!hs.length) return '';
      const conDatos = hs.filter((h) => estadoVisual(porId.get(h.id)) !== 'sin_informacion').length;
      return `<section class="mapa-dominio" data-dominio="${esc(d.id)}" aria-labelledby="dom-${esc(d.id)}">
        <header><h3 id="dom-${esc(d.id)}">${esc(d.nombre)}</h3><span class="meta">${conDatos} de ${hs.length} con datos</span></header>
        <ul>${hs
          .map((h) => {
            const est = estadoVisual(porId.get(h.id));
            return `<li><button type="button" class="mapa-habilidad" data-habilidad="${esc(h.id)}" data-estado="${est}"${conObjetivo.has(h.id) ? ' data-objetivo' : ''} aria-pressed="false"><svg viewBox="-20 -20 40 40" aria-hidden="true">${glifo(est, 11)}</svg><span class="mapa-habilidad-texto"><span class="mapa-habilidad-nombre">${esc(h.nombre)}</span><span class="mapa-habilidad-estado">${esc(ESTADOS_VISUALES[est].nombre)}${conObjetivo.has(h.id) ? ' · con objetivo activo' : ''}</span></span></button></li>`;
          })
          .join('')}</ul>
      </section>`;
    })
    .join('')}</div>`;
}

const recta = (a, b, curva = 0) => {
  if (!curva) return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  const mx = (a.x + b.x) / 2 + (b.y - a.y) * curva;
  const my = (a.y + b.y) / 2 - (b.x - a.x) * curva;
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
};

export function mapaHTML({ analisis, mapa, guardado, total, periodo }) {
  const disp = disponer(mapa);
  const pos = new Map([...disp.dominios, ...disp.habilidades].map((n) => [n.id, n]));
  const rels = relaciones(mapa);
  const porId = new Map(analisis.perfil.habilidades.map((h) => [h.id, h]));
  const conObjetivo = new Set(guardado.objetivos.filter((o) => o.estado === 'activo').map((o) => o.habilidad));
  const aristas = rels
    .map((r, i) => {
      const a = pos.get(r.de);
      const b = pos.get(r.a);
      if (!a || !b) return '';
      return `<path class="arista arista-${r.tipo}" d="${recta(a, b, r.tipo === 'pertenece' ? 0 : 0.18)}" data-de="${esc(r.de)}" data-a="${esc(r.a)}" data-tipo="${r.tipo}"><title>${esc(r.tipo === 'sugerido' ? `Prerrequisito sugerido (no se exige): ${r.nota}` : r.tipo === 'actividad' ? `Comparten ${r.actividad}` : '')}</title></path>`;
    })
    .join('');
  const dominios = disp.dominios
    .map((d) => {
      const n = mapa.habilidades.filter((h) => h.dominio === d.id).length;
      const ancla = d.x < ANCHO / 2 - 20 ? 'end' : d.x > ANCHO / 2 + 20 ? 'start' : 'middle';
      const dx = ancla === 'end' ? -12 : ancla === 'start' ? 12 : 0;
      return `<g class="nodo-dominio" data-dominio="${esc(d.id)}" transform="translate(${d.x.toFixed(1)} ${d.y.toFixed(1)})" tabindex="0" role="button" aria-label="Dominio ${esc(d.nombre)}: ${n} habilidades. Abrir.">
        <circle class="zona-toque" r="22"/><circle r="7"/><text class="dom-corto" x="${dx}" y="5" text-anchor="${ancla}">${esc(d.corto)}</text><text class="dom-largo" x="${dx}" y="5" text-anchor="${ancla}">${esc(d.nombre)}</text></g>`;
    })
    .join('');
  const nodos = disp.habilidades
    .map((n) => {
      const h = porId.get(n.id);
      const est = estadoVisual(h);
      return `<g class="nodo" data-habilidad="${esc(n.id)}" data-dominio="${esc(n.dominio)}" data-estado="${est}"${conObjetivo.has(n.id) ? ' data-objetivo' : ''} transform="translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(n.nombre)}: ${esc(ESTADOS_VISUALES[est].nombre)}${conObjetivo.has(n.id) ? ', con objetivo activo' : ''}.">
        <circle class="zona-toque" r="24"/><g class="glifo">${glifo(est)}</g>${conObjetivo.has(n.id) ? '<circle class="halo-objetivo" r="21"/>' : ''}<text class="etiqueta-nodo" x="${n.dx}" y="${n.dy}" text-anchor="${n.ancla}">${esc(n.nombre.length > 30 ? `${n.nombre.slice(0, 28)}…` : n.nombre)}</text></g>`;
    })
    .join('');
  const conteo = Object.fromEntries(Object.keys(ESTADOS_VISUALES).map((k) => [k, analisis.perfil.habilidades.filter((h) => estadoVisual(h) === k).length]));
  return `
  <div class="mapa" data-mapa>
    ${comoLeerMapaHTML()}
    <div class="nb-herramientas" role="toolbar" aria-label="Filtros y vista del mapa">
      ${Object.entries(ESTADOS_VISUALES).map(([k, e]) => `<button type="button" class="nb-filtro" aria-pressed="false" data-filtro-estado="${k}">${esc(e.nombre)} <span class="cuenta">${conteo[k]}</span></button>`).join('')}
      <button type="button" class="nb-filtro" aria-pressed="false" data-filtro-objetivo>Con objetivo activo <span class="cuenta">${conObjetivo.size}</span></button>
    </div>
    <div class="mapa-vistas" role="group" aria-label="Cómo ver el mapa">
      <button type="button" class="nb-filtro" data-mapa-vista="dominios" aria-pressed="true">Por dominios</button>
      <button type="button" class="nb-filtro" data-mapa-vista="red" aria-pressed="false">Red de relaciones</button>
    </div>
    ${escaleraHTML()}
    ${total > 1 ? `<label class="mapa-periodo"><span>Periodo: hasta la sesión <output data-periodo-valor>${periodo}</output> de ${total}</span><input type="range" min="1" max="${total}" value="${periodo}" step="1" data-periodo></label>` : ''}
    <div class="mapa-cuerpo" data-mapa-modo="dominios">
      ${dominiosHTML({ analisis, mapa, guardado })}
      <div class="nb-instrumento mapa-lienzo">
        <div class="mapa-controles">
          <button type="button" class="nb-boton-icono" data-zoom="1" aria-label="Acercar">${icono('acercar')}</button>
          <button type="button" class="nb-boton-icono" data-zoom="-1" aria-label="Alejar">${icono('alejar')}</button>
          <button type="button" class="nb-boton-icono" data-zoom="0" aria-label="Ver todo el mapa">${icono('centrar')}</button>
        </div>
        <svg class="grafo" viewBox="0 0 ${ANCHO} ${ALTO}" data-grafo role="group" aria-label="Mapa de ${mapa.habilidades.length} habilidades en ${mapa.dominios.length} dominios. Arrastra para mover, pellizca o usa los botones para acercar; toca una habilidad para ver su ficha.">
          <defs><radialGradient id="g-centro"><stop offset="0" stop-color="#84b3ce" stop-opacity="0.18"/><stop offset="1" stop-color="#84b3ce" stop-opacity="0"/></radialGradient></defs>
          <circle cx="${ANCHO / 2}" cy="${ALTO / 2}" r="${ALTO * 0.24}" fill="url(#g-centro)"/>
          <g class="aristas">${aristas}</g><g class="dominios">${dominios}</g><g class="nodos">${nodos}</g>
        </svg>
      </div>
      <aside class="nb-contexto mapa-ficha" data-ficha data-abierto="true" aria-label="Ficha de la habilidad" tabindex="-1">
        <div class="nb-vacio">${icono('mapa')}<p><strong>Explora el mapa.</strong> Toca una habilidad para ver su definición, sus datos, su evolución y lo que se recomienda. En «Red de relaciones», toca un dominio para abrirlo.</p><p class="ayuda">Los estados describen cuánta evidencia hay en las tareas de la tableta. No son niveles clínicos ni etiquetas del niño.</p></div>
      </aside>
    </div>
    <p class="mapa-aviso" role="status" aria-live="polite" data-aviso-mapa></p>
    ${leyendaHTML()}
  </div>`;
}

// Ficha contextual con las nueve partes del plan.
export function fichaHTML({ id, analisis, mapa, guardado, fichas, codigo }) {
  const def = mapa.habilidades.find((x) => x.id === id);
  const h = analisis.perfil.habilidades.find((x) => x.id === id);
  if (!def || !h) return '';
  const est = estadoVisual(h);
  const serie = serieHabilidad(def, analisis.perfil.observaciones);
  const t = tendenciaDe(serie);
  const ret = retencionesDe(serie);
  const gen = generalizacionDe(def, serie, guardado.registros ?? []);
  const objetivos = guardado.objetivos.filter((o) => o.habilidad === id);
  const acts = (def.actividades ?? []).map((a) => a.id);
  const recs = [...analisis.recomendaciones, ...(analisis.oportunidades?.alternativas ?? [])].filter((r) => r.habilidad === id || acts.includes(r.actividad));
  const decisiones = guardado.decisiones.filter((d) => d.recomendacion.habilidad === id || acts.includes(d.recomendacion.actividad));
  const registros = (guardado.registros ?? []).filter((r) => r.habilidad === id);
  const dominio = mapa.dominios.find((d) => d.id === def.dominio);
  const href = (vista, extra = '') => `#aprendizaje?nino=${encodeURIComponent(codigo)}&vista=${vista}${extra}`;
  return `
    <div class="ficha-cabecera">
      <p class="nb-supra">${esc(dominio?.nombre ?? '')}</p>
      <h2 tabindex="-1" data-ficha-titulo>${esc(def.nombre)}</h2>
      <p class="nb-estado"><svg viewBox="-20 -20 40 40" aria-hidden="true">${glifo(est, 11)}</svg>${esc(ESTADOS_VISUALES[est].nombre)}</p>
      <button type="button" class="nb-boton-icono ficha-cerrar" data-cerrar-ficha aria-label="Cerrar la ficha">${icono('cerrar')}</button>
    </div>
    <h3>1 · Definición operacional</h3><p>${esc(def.definicionOperacional)}</p>
    <h3>2 · Objetivos relacionados</h3>${objetivos.length ? `<ul>${objetivos.map((o) => `<li>${esc(o.descripcion)} <span class="etiqueta">${esc(o.estado)}</span></li>`).join('')}</ul>` : `<p>Ninguno. <a href="${href('plan', `&habilidad=${encodeURIComponent(id)}`)}">Crear un objetivo con esta habilidad</a></p>`}
    <h3>3 · Actividades</h3>${acts.length ? `<ul>${(def.actividades ?? []).map((a) => `<li>${esc(a.id)} ${esc(fichas[a.id]?.nombre ?? '')} <span class="etiqueta">${a.peso}</span></li>`).join('')}</ul>` : `<p>La tableta no la mide.${def.sinActividad ? ` ${esc(def.sinActividad)}` : ''}</p>`}
    <h3>4 · Datos observados</h3>${h.datos?.length ? `<ul class="datos-motor">${h.datos.map((d) => `<li class="dato-motor"><span class="dato-etiqueta">${esc(d.etiqueta)}</span><span class="dato-valor">${esc(d.valor)}</span><span class="procedencia" data-procedencia="${esc(d.tipo)}">${esc(ETIQUETA_PROCEDENCIA[d.tipo])}</span></li>`).join('')}</ul>` : '<p>Sin datos todavía.</p>'}
    <h3>5 · Evidencia disponible</h3><p>${esc(def.evidencia)} <span class="nb-validacion" data-nivel="${esc(def.estadoValidacion)}">${esc(def.estadoValidacion === 'propuesta' ? 'Propuesta sin revisión' : def.estadoValidacion)}</span></p>
    <h3>6 · Evolución</h3>${serie.length ? `${trayectoriaSVG(serie, { titulo: `${def.nombre}: precisión sin apoyo`, referencia: h.criterio?.thetaEstrella ?? null, alto: 200, id: `tray-${id}` })}<p>${esc(t.texto)} ${esc(ret.texto)} ${esc(gen.texto)}</p><p><a href="${href('evolucion', `&habilidad=${encodeURIComponent(id)}`)}">Abrir en el seguimiento longitudinal</a></p>` : '<p>Sin sesiones con esta habilidad.</p>'}
    <h3>7 · Incertidumbre</h3><p>${h.ic ? `Precisión ${pct(h.a / h.n)} con IC 95 % de ${pct(h.ic[0])} a ${pct(h.ic[1])} (n ${h.n}).` : 'Sin datos para estimarla.'} ${h.bkt?.disponible ? `Seguimiento por ensayo P(L) ${pct(h.bkt.pL)}, sensibilidad de ${pct(h.bkt.sensibilidad[0])} a ${pct(h.bkt.sensibilidad[1])} (parámetros declarados).` : ''}</p>
    <h3>8 · Recomendaciones</h3>${recs.length ? `<ul>${recs.map((r) => `<li>${esc(r.que)} <a href="${href(r.regla === 'OPO-01' ? 'resumen' : 'recomendaciones')}">Ver y decidir</a> · <a href="${href('asistente', `&tarea=explicar_recomendacion&recomendacion=${encodeURIComponent(r.id)}`)}" data-asistente-contexto>Explicar con el asistente</a></li>`).join('')}</ul>` : '<p>Ninguna ahora.</p>'}
    <h3>9 · Historial</h3>${serie.length || registros.length || decisiones.length ? `<ol class="historial">${[...serie.map((s) => ({ t: s.fecha, txt: `Sesión ${s.k}: ${s.aciertos} de ${s.n}${s.bandas.length ? ` en ${s.bandas.join(', ')}` : ''}${s.calidadBaja ? ' (calidad baja)' : ''}` })), ...registros.map((r) => ({ t: r.fecha, txt: `Registro del profesional: ${r.nivel ?? ''} ${r.texto ?? r.observacion ?? ''}` })), ...decisiones.map((d) => ({ t: d.fecha, txt: `Decisión ${d.decision}: ${d.recomendacion.que}` }))].sort((a, b) => (b.t ?? 0) - (a.t ?? 0)).slice(0, 12).map((x) => `<li><time>${fecha(x.t)}</time> ${esc(x.txt)}</li>`).join('')}</ol>` : '<p>Sin historial.</p>'}`;
}

// Interacción. ctx: { analisis, mapa, guardado, fichas, codigo, reanalizar(k) → análisis }.
export function enlazarMapa(root, ctx) {
  const svg = root.querySelector('[data-grafo]');
  if (!svg) return;
  const ficha = root.querySelector('[data-ficha]');
  const aviso = root.querySelector('[data-aviso-mapa]');
  const rels = relaciones(ctx.mapa);
  const disp = disponer(ctx.mapa);
  let analisis = ctx.analisis;
  let vb = { x: 0, y: 0, w: ANCHO, h: ALTO };
  let seleccion = null;
  const filtros = { estados: [], conObjetivo: false };

  const ponerVista = (v, animar = true) => {
    const desde = { ...vb };
    vb = { ...v, w: Math.max(160, Math.min(ANCHO * 1.4, v.w)), h: Math.max(160 * (ALTO / ANCHO), Math.min(ALTO * 1.4, v.h)) };
    const escribir = (o) => svg.setAttribute('viewBox', `${o.x.toFixed(1)} ${o.y.toFixed(1)} ${o.w.toFixed(1)} ${o.h.toFixed(1)}`);
    svg.dataset.zoom = vb.w < ANCHO * 0.75 ? 'cerca' : 'lejos';
    if (!animar || movimientoReducido(root.ownerDocument) || !globalThis.requestAnimationFrame) return escribir(vb);
    const t0 = performance.now();
    const fin = { ...vb };
    const paso = (t) => {
      const f = Math.min(1, (t - t0) / DURACION.lento);
      const e = 1 - (1 - f) ** 3;
      escribir({ x: desde.x + (fin.x - desde.x) * e, y: desde.y + (fin.y - desde.y) * e, w: desde.w + (fin.w - desde.w) * e, h: desde.h + (fin.h - desde.h) * e });
      if (f < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const zoom = (factor, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2, animar = true) => ponerVista({ x: cx - (cx - vb.x) * factor, y: cy - (cy - vb.y) * factor, w: vb.w * factor, h: vb.h * factor }, animar);

  const aplicarFiltros = () => {
    const pasan = filtrar(analisis.perfil.habilidades, { ...filtros, objetivos: ctx.guardado.objetivos });
    const activo = filtros.estados.length || filtros.conObjetivo;
    for (const n of svg.querySelectorAll('.nodo')) n.toggleAttribute('data-atenuado', Boolean(activo) && !pasan.has(n.dataset.habilidad));
    for (const b of root.querySelectorAll('.mapa-habilidad')) b.toggleAttribute('data-atenuado', Boolean(activo) && !pasan.has(b.dataset.habilidad));
    aviso.textContent = activo ? `${pasan.size} habilidades cumplen el filtro.` : '';
  };

  const seleccionar = (id, { enfocar = true, anunciar = true } = {}) => {
    seleccion = id;
    const rel = new Set(id ? [id, ...relacionadas(id, rels)] : []);
    for (const n of svg.querySelectorAll('.nodo')) {
      n.toggleAttribute('data-seleccionado', n.dataset.habilidad === id);
      n.toggleAttribute('data-relacionado', Boolean(id) && rel.has(n.dataset.habilidad) && n.dataset.habilidad !== id);
      n.setAttribute('aria-pressed', String(n.dataset.habilidad === id));
    }
    for (const a of svg.querySelectorAll('.arista')) a.toggleAttribute('data-activa', Boolean(id) && (a.dataset.de === id || a.dataset.a === id));
    svg.toggleAttribute('data-con-seleccion', Boolean(id));
    for (const b of root.querySelectorAll('.mapa-habilidad')) {
      b.setAttribute('aria-pressed', String(b.dataset.habilidad === id));
      b.toggleAttribute('data-relacionado', Boolean(id) && rel.has(b.dataset.habilidad) && b.dataset.habilidad !== id);
    }
    if (!id) return;
    ficha.innerHTML = fichaHTML({ id, analisis, mapa: ctx.mapa, guardado: ctx.guardado, fichas: ctx.fichas, codigo: ctx.codigo });
    ficha.dataset.abierto = 'true';
    revelar(ficha.querySelectorAll('h3, h3 + *'), { paso: 25 });
    ficha.querySelector('[data-cerrar-ficha]')?.addEventListener('click', () => {
      seleccionar(null);
      ficha.innerHTML = mapaHTMLVacio;
      (root.querySelector('[data-mapa-modo="dominios"]') ? root.querySelector(`.mapa-habilidad[data-habilidad="${CSS.escape(id)}"]`) : svg.querySelector(`[data-habilidad="${CSS.escape(id)}"]`))?.focus();
    });
    if (enfocar && globalThis.matchMedia?.('(max-width: 56rem)').matches) ficha.scrollIntoView({ behavior: movimientoReducido(root.ownerDocument) ? 'auto' : 'smooth', block: 'start' });
    if (anunciar) aviso.textContent = `Ficha de ${ctx.mapa.habilidades.find((h) => h.id === id)?.nombre}. ${rel.size - 1} habilidades relacionadas resaltadas.`;
  };
  const mapaHTMLVacio = ficha.innerHTML;

  const abrirDominio = (id) => {
    const nodos = disp.habilidades.filter((h) => h.dominio === id);
    const d = disp.dominio(id);
    const xs = [d.x, ...nodos.map((n) => n.x)];
    const ys = [d.y, ...nodos.map((n) => n.y)];
    const m = 110;
    const w = Math.max(...xs) - Math.min(...xs) + 2 * m;
    const h = Math.max(...ys) - Math.min(...ys) + 2 * m;
    const lado = Math.max(w, h * (ANCHO / ALTO));
    ponerVista({ x: (Math.min(...xs) + Math.max(...xs)) / 2 - lado / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 - (lado * ALTO) / ANCHO / 2, w: lado, h: (lado * ALTO) / ANCHO });
    revelar(nodos.map((n) => svg.querySelector(`[data-habilidad="${CSS.escape(n.id)}"] .glifo`)).filter(Boolean), { paso: 70, desde: 0 });
    for (const g of svg.querySelectorAll('.nodo-dominio')) g.toggleAttribute('data-abierto', g.dataset.dominio === id);
    aviso.textContent = `Dominio ${ctx.mapa.dominios.find((x) => x.id === id)?.nombre}: ${nodos.length} habilidades.`;
  };

  // Nodos y dominios: clic, Enter o espacio.
  const activar = (e, fn) => {
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    fn();
  };
  for (const n of svg.querySelectorAll('.nodo')) for (const t of ['click', 'keydown']) n.addEventListener(t, (e) => activar(e, () => seleccionar(n.dataset.habilidad)));
  for (const d of svg.querySelectorAll('.nodo-dominio')) for (const t of ['click', 'keydown']) d.addEventListener(t, (e) => activar(e, () => abrirDominio(d.dataset.dominio)));
  // Vista por dominios (R4): botones normales, abren la misma ficha.
  for (const b of root.querySelectorAll('.mapa-habilidad')) b.addEventListener('click', () => seleccionar(b.dataset.habilidad));
  const cuerpo = root.querySelector('.mapa-cuerpo');
  for (const b of root.querySelectorAll('[data-mapa-vista]'))
    b.addEventListener('click', () => {
      const modo = b.dataset.mapaVista;
      const cambiar = () => {
        cuerpo.dataset.mapaModo = modo;
        for (const o of root.querySelectorAll('[data-mapa-vista]')) o.setAttribute('aria-pressed', String(o === b));
      };
      const doc = root.ownerDocument;
      if (doc?.startViewTransition && !movimientoReducido(doc)) doc.startViewTransition(cambiar);
      else cambiar();
      aviso.textContent = modo === 'red' ? 'Red de relaciones: arrastra para mover y pellizca para acercar.' : 'Vista por dominios.';
      if (modo === 'red') revelar(svg.querySelectorAll('.nodo .glifo'), { paso: 12, desde: 0 });
    });

  // Zoom con botones, rueda y teclado.
  for (const b of root.querySelectorAll('[data-zoom]')) b.addEventListener('click', () => (b.dataset.zoom === '0' ? ponerVista({ x: 0, y: 0, w: ANCHO, h: ALTO }) : zoom(b.dataset.zoom === '1' ? 0.7 : 1 / 0.7)));
  const aSVG = (ev) => {
    const r = svg.getBoundingClientRect();
    return { x: vb.x + ((ev.clientX - r.left) / r.width) * vb.w, y: vb.y + ((ev.clientY - r.top) / r.height) * vb.h };
  };
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = aSVG(e);
    zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, p.x, p.y, false);
  }, { passive: false });
  root.addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return;
    if (e.key === '+' || e.key === '=') zoom(0.8);
    else if (e.key === '-') zoom(1.25);
    else if (e.key === '0') ponerVista({ x: 0, y: 0, w: ANCHO, h: ALTO });
    else if (e.key === 'Escape' && seleccion) ficha.querySelector('[data-cerrar-ficha]')?.click();
  });

  // Arrastrar para mover y pellizcar para acercar (pointer events: ratón, lápiz y dedos).
  const punteros = new Map();
  let distancia = null;
  svg.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.nodo, .nodo-dominio')) return;
    svg.setPointerCapture(e.pointerId);
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  svg.addEventListener('pointermove', (e) => {
    if (!punteros.has(e.pointerId)) return;
    const r = svg.getBoundingClientRect();
    const antes = punteros.get(e.pointerId);
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (distancia) zoom(distancia / d, undefined, undefined, false);
      distancia = d;
      return;
    }
    vb = { ...vb, x: vb.x - ((e.clientX - antes.x) / r.width) * vb.w, y: vb.y - ((e.clientY - antes.y) / r.height) * vb.h };
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  });
  const soltar = (e) => {
    punteros.delete(e.pointerId);
    if (punteros.size < 2) distancia = null;
  };
  svg.addEventListener('pointerup', soltar);
  svg.addEventListener('pointercancel', soltar);

  // Filtros.
  for (const b of root.querySelectorAll('[data-filtro-estado]'))
    b.addEventListener('click', () => {
      const k = b.dataset.filtroEstado;
      filtros.estados = filtros.estados.includes(k) ? filtros.estados.filter((x) => x !== k) : [...filtros.estados, k];
      b.setAttribute('aria-pressed', String(filtros.estados.includes(k)));
      aplicarFiltros();
    });
  root.querySelector('[data-filtro-objetivo]')?.addEventListener('click', (e) => {
    filtros.conObjetivo = !filtros.conObjetivo;
    e.currentTarget.setAttribute('aria-pressed', String(filtros.conObjetivo));
    aplicarFiltros();
  });

  // Periodo: el mapa transiciona entre los estados de la sesión elegida.
  const rango = root.querySelector('[data-periodo]');
  rango?.addEventListener('input', () => {
    const k = Number(rango.value);
    root.querySelector('[data-periodo-valor]').textContent = String(k);
    const nuevo = ctx.reanalizar(k);
    const cambios = cambiosEntre(analisis.perfil, nuevo.perfil);
    analisis = nuevo;
    for (const h of nuevo.perfil.habilidades) {
      const n = svg.querySelector(`[data-habilidad="${CSS.escape(h.id)}"]`);
      if (!n) continue;
      const est = estadoVisual(h);
      n.dataset.estado = est;
      n.querySelector('.glifo').innerHTML = glifo(est);
      n.setAttribute('aria-label', `${h.nombre}: ${ESTADOS_VISUALES[est].nombre}.`);
      const b = root.querySelector(`.mapa-habilidad[data-habilidad="${CSS.escape(h.id)}"]`);
      if (b) {
        b.dataset.estado = est;
        b.querySelector('svg').innerHTML = glifo(est, 11);
        b.querySelector('.mapa-habilidad-estado').textContent = `${ESTADOS_VISUALES[est].nombre}${b.hasAttribute('data-objetivo') ? ' · con objetivo activo' : ''}`;
      }
    }
    for (const c of cambios) senalarCambio(root.querySelector(`.mapa-habilidad[data-habilidad="${CSS.escape(c.id)}"] svg`));
    for (const c of cambios) senalarCambio(svg.querySelector(`[data-habilidad="${CSS.escape(c.id)}"] .glifo`));
    aviso.textContent = `Hasta la sesión ${k}: ${cambios.length ? `${cambios.length} habilidades cambiaron de estado` : 'sin cambios de estado'}.`;
    if (seleccion) seleccionar(seleccion, { enfocar: false, anunciar: false });
    aplicarFiltros();
    if (!filtros.estados.length && !filtros.conObjetivo) aviso.textContent = `Hasta la sesión ${k}: ${cambios.length ? `${cambios.length} habilidades cambiaron de estado` : 'sin cambios de estado'}.`;
  });

  revelar(svg.querySelectorAll('.nodo .glifo'), { paso: 12, desde: 0 });
}
