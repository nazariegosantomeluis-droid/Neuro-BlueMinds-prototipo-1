// Biblioteca educativa (fase 3): la galería deja de ser solo un visor de ítems y abre con el catálogo
// de actividades. Cada actividad dice qué habilidad trabaja, su objetivo, su complejidad (bandas), sus
// adaptaciones (modalidades y apoyo), sus materiales (ítems), sus variantes, su estado de revisión y
// su procedencia. Lo experimental se distingue de lo revisado con texto y con forma (borde discontinuo),
// no solo con color. Las compuertas no cambian: ACT-18 y ACT-19 solo en la demostración y ACT-20 desde
// el plan de cada niño (src/biblioteca/compuerta-prototipos.js).
import { esc } from './html.js';
import { EN_UNA_LINEA, ESQUEMAS, esPiloto, INVESTIGACION } from './catalogo.js';
import { revisadaClinicamente } from './revision-estado.js';
import { nivelDe, NOMBRE_NIVEL } from './biblioteca/compuerta-prototipos.js';

export const ESTADOS_CATALOGO = Object.freeze({
  piloto: 'Piloto del Protocolo (en estudio de validación)',
  posterior: 'Uso posterior: propuesta en revisión',
  investigacion: 'En investigación',
  prototipo: 'Prototipo para revisión de especialistas',
});

const MODALIDAD = { V: 'solo visual', AV: 'visual con voz' };

export function estadoDe(id) {
  if (esPiloto(id)) return 'piloto';
  if (INVESTIGACION.includes(id)) return 'investigacion';
  return 'posterior';
}

// Fichas del catálogo, listas para filtrar. mapa: config/mapa-habilidades.json (puede faltar).
export function actividadesDelCatalogo({ ids, fichas, items = [], mapa = null, prototipos = [], variantes = [] }) {
  const habilidadesDe = (id) =>
    (mapa?.habilidades ?? [])
      .filter((h) => (h.actividades ?? []).some((a) => a.id === id))
      .sort((a, b) => Number((b.actividades.find((x) => x.id === id)?.peso ?? '') === 'principal') - Number((a.actividades.find((x) => x.id === id)?.peso ?? '') === 'principal'))
      .map((h) => ({ id: h.id, nombre: h.nombre, dominio: mapa.dominios?.find((d) => d.id === h.dominio)?.nombre ?? h.dominio }));
  const aprobadas = (id) => variantes.filter((v) => v.actividad === id && v.estado === 'aprobada').length;
  const delCatalogo = ids.map((id) => {
    const f = fichas[id];
    const hs = habilidadesDe(id);
    const nItems = items.filter((i) => i.actividad === id).length;
    return {
      id,
      nombre: f.nombre,
      objetivo: EN_UNA_LINEA[id] ?? f.objetivo ?? '',
      estado: estadoDe(id),
      experimental: !esPiloto(id),
      habilidades: hs,
      dominios: [...new Set(hs.map((h) => h.dominio))],
      complejidad: f.bandas?.length ? `${f.bandas.length} ${f.bandas.length === 1 ? 'banda' : 'bandas'} (${f.bandas.map((b) => b.id).join(', ')})` : 'Sin bandas: no mide',
      adaptaciones: [...(f.modalidades ?? []).map((m) => `modalidad ${MODALIDAD[m] ?? m}`), 'apoyo del terapeuta marcado por ensayo'].join('; '),
      materiales: nItems ? `${nItems} ítems del banco (licencias en items/licencias.csv)` : 'Dibujos generados por código',
      variantes: aprobadas(id),
      revision: revisadaClinicamente(f) ? `Revisada por ${f.revisionClinica.revisor} (${f.revisionClinica.fecha})` : 'Sin revisión clínica registrada',
      procedencia: `Ficha ${f.version} del Catálogo de actividades`,
      // DISP-18: ver la actividad (adulto, siempre) e iniciarla con un niño (pasa por la compuerta).
      enlace: `#galeria?actividad=${encodeURIComponent(id)}&ver=items`,
      accion: 'Ver la actividad',
      iniciar: `#inicio?ir=nueva-sesion&actividad=${encodeURIComponent(id)}`,
    };
  });
  const nuevas = prototipos.map((a) => {
    const hs = (a.habilidades ?? []).map((hid) => mapa?.habilidades?.find((h) => h.id === hid)).filter(Boolean).map((h) => ({ id: h.id, nombre: h.nombre, dominio: mapa.dominios?.find((d) => d.id === h.dominio)?.nombre ?? h.dominio }));
    return {
      id: a.id,
      nombre: a.nombre,
      objetivo: a.objetivo,
      estado: 'prototipo',
      experimental: true,
      habilidades: hs,
      dominios: [...new Set(hs.map((h) => h.dominio))],
      complejidad: a.bandas?.length ? `${a.bandas.length} bandas (${a.bandas.map((b) => b.id).join(', ')})` : 'Registro, sin bandas',
      adaptaciones: a.tipo === 'registro' ? 'Contexto, tipo de apoyo y fuente de la información' : 'Tocar, dos interruptores o registrado por el adulto; sin temporizador',
      materiales: a.tipo === 'registro' ? 'No usa materiales' : 'Pictogramas del banco con licencia',
      variantes: aprobadas(a.id),
      revision: `${NOMBRE_NIVEL[nivelDe(a)] ?? nivelDe(a)}: sin aprobación de los revisores`,
      procedencia: `Contrato ${a.version ?? ''} en config/actividades-prototipo.json`,
      enlace: a.tipo === 'registro' ? '#ninos' : `#prototipo?actividad=${encodeURIComponent(a.id)}`,
      accion: a.tipo === 'registro' ? 'Se usa desde el plan de cada niño' : 'Ver la actividad',
      iniciar: null,
    };
  });
  return [...delCatalogo, ...nuevas];
}

export function catalogoEducativoHTML(acts) {
  const dominios = [...new Set(acts.flatMap((a) => a.dominios))].sort((a, b) => a.localeCompare(b, 'es'));
  // v7: la lista son nombres; el que se toca se abre ahí mismo (y su dibujo pasa al campo). El estado y la
  // revisión van siempre junto al objetivo, nunca dentro de «Ficha completa».
  const ficha = (a, k) => `
    <li class="nb-ficha nb-ficha-actividad" data-actividad-catalogo="${esc(a.id)}" data-estado="${a.estado}" data-dominios="${esc(a.dominios.join('|'))}" data-texto="${esc(`${a.id} ${a.nombre} ${a.objetivo} ${a.habilidades.map((h) => h.nombre).join(' ')}`.toLowerCase())}"${a.experimental ? ' data-experimental' : ''}>
      <h3><button type="button" data-elegir-actividad aria-expanded="${k === 0}" aria-controls="act-${esc(a.id)}">${esc(a.nombre)}</button></h3>
      <div class="nb-ficha-cuerpo" id="act-${esc(a.id)}"${k === 0 ? '' : ' hidden'}>
      <div class="nb-ficha-cabeza">${ESQUEMAS[a.id] ? `<span class="nb-ficha-esquema" aria-hidden="true">${ESQUEMAS[a.id]}</span>` : ''}<p>${esc(a.objetivo)}</p></div>
      <dl class="nb-ficha-estado"><dt>Estado</dt><dd><span class="nb-tono" data-tono="${a.estado === 'piloto' ? 'ok' : 'neutro'}">${esc(ESTADOS_CATALOGO[a.estado])}</span></dd><dt>Revisión</dt><dd>${esc(a.revision)}</dd></dl>
      <details class="nb-ficha-mas"><summary>Ficha completa</summary><dl>
        <dt>Código</dt><dd>${esc(a.id)}, ${a.experimental ? 'experimental' : 'del Protocolo'}</dd>
        <dt>Habilidad</dt><dd>${a.habilidades.length ? esc(a.habilidades.map((h) => h.nombre).join('; ')) : 'Sin habilidad del mapa asignada'}</dd>
        <dt>Complejidad</dt><dd>${esc(a.complejidad)}</dd>
        <dt>Dominio</dt><dd>${a.dominios.length ? esc(a.dominios.join('; ')) : '—'}</dd>
        <dt>Adaptaciones</dt><dd>${esc(a.adaptaciones)}</dd>
        <dt>Materiales</dt><dd>${esc(a.materiales)}</dd>
        <dt>Variantes</dt><dd>${a.variantes ? `${a.variantes} aprobadas` : 'Ninguna aprobada'} · <a href="#biblioteca?vista=variantes">Biblioteca</a></dd>
        <dt>Procedencia</dt><dd>${esc(a.procedencia)}</dd>
      </dl></details>
      <div class="acciones"><a class="boton" href="${esc(a.enlace)}" data-ver-actividad>${esc(a.accion)}</a>${a.iniciar ? `<a class="boton primario" href="${esc(a.iniciar)}" data-iniciar-con-nino>Iniciar con un niño</a>` : ''}</div>
      </div>
    </li>`;
  return `
    <form class="nb-filtros" data-filtros-catalogo role="search" aria-label="Filtrar actividades">
      <label>Estado
        <select name="estado"><option value="">Todas</option><option value="revisadas">Protocolo (piloto)</option><option value="experimentales">Experimentales</option>${Object.entries(ESTADOS_CATALOGO).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
      <label>Dominio
        <select name="dominio"><option value="">Todos</option>${dominios.map((d) => `<option>${esc(d)}</option>`).join('')}</select></label>
      <label>Buscar
        <input name="q" type="search" placeholder="Nombre o habilidad" autocomplete="off"></label>
      <p class="meta" role="status" data-cuenta-catalogo>${acts.length} actividades.</p>
    </form>
    <ul class="nb-catalogo" data-catalogo>${acts.map(ficha).join('')}</ul>`;
}

// Abre una actividad y cierra la que estaba abierta. Su dibujo pasa al campo de la izquierda.
export function elegirActividad(root, li, { abrir = true } = {}) {
  for (const x of root.querySelectorAll('[data-actividad-catalogo]')) {
    const si = x === li && abrir;
    x.querySelector('[data-elegir-actividad]')?.setAttribute('aria-expanded', String(si));
    const cuerpo = x.querySelector('.nb-ficha-cuerpo');
    if (cuerpo) cuerpo.hidden = !si;
  }
  const campo = root.querySelector('[data-dibujo-actividad]');
  if (campo && li) campo.innerHTML = li.querySelector('.nb-ficha-esquema')?.innerHTML ?? '';
}

// Filtra en la misma pantalla, sin volver a dibujar (el foco se queda en el filtro).
export function enlazarCatalogo(root) {
  elegirActividad(root, root.querySelector('[data-actividad-catalogo]'));
  for (const b of root.querySelectorAll('[data-elegir-actividad]')) {
    b.addEventListener('click', () => elegirActividad(root, b.closest('[data-actividad-catalogo]'), { abrir: b.getAttribute('aria-expanded') !== 'true' }));
  }
  const form = root.querySelector('[data-filtros-catalogo]');
  if (!form) return;
  const aplicar = () => {
    const estado = form.estado.value;
    const dominio = form.dominio.value;
    const q = form.q.value.trim().toLowerCase();
    let n = 0;
    for (const li of root.querySelectorAll('[data-actividad-catalogo]')) {
      const okEstado = !estado || (estado === 'revisadas' ? li.dataset.estado === 'piloto' : estado === 'experimentales' ? li.dataset.estado !== 'piloto' : li.dataset.estado === estado);
      const ok = okEstado && (!dominio || li.dataset.dominios.split('|').includes(dominio)) && (!q || li.dataset.texto.includes(q));
      li.hidden = !ok;
      n += ok ? 1 : 0;
    }
    form.querySelector('[data-cuenta-catalogo]').textContent = n ? `${n} ${n === 1 ? 'actividad' : 'actividades'}.` : 'Ninguna actividad cumple esos filtros.';
  };
  form.addEventListener('input', aplicar);
  form.addEventListener('submit', (e) => e.preventDefault());
}
