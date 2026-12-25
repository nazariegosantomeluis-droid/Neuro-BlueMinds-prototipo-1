// Pantalla #biblioteca (etapa 8F): actividades con su nivel de validación, recursos multimodales con
// sus metadatos y el constructor de variantes con verificación y aprobación del profesional.
import { esc, navHTML } from '../paginas.js';
import { parsearCSV } from '../compuerta.js';
import { EN_UNA_LINEA, esPiloto, INVESTIGACION } from '../catalogo.js';
import { NOMBRE_NIVEL, nivelDe } from './compuerta-prototipos.js';
import { bibliotecaDeRecursos, filtrarRecursos, resumenRecursos, TIPOS_RECURSO, ESTADOS_REVISION } from './recursos.js';
import { generarLocal, nuevaVariante, aprobar, modificar, retirar, ESTADOS_VARIANTE, VarianteError, actividadesParaVariantes, soloBorrador } from './variantes.js';
import { icono } from '../diseno/iconos.js';
import { revelar } from '../diseno/movimiento.js';
import { leerRegistrosPrototipo, registrosPrototipoHTML } from './registros-prototipo.js';

export const CLAVE_VARIANTES = 'neuro-blueminds.biblioteca.variantes';
export const VISTAS_BIBLIOTECA = [['actividades', 'Actividades', 'biblioteca'], ['recursos', 'Recursos', 'recurso'], ['variantes', 'Constructor de variantes', 'ia']];

let cache = null;
export async function cargarBiblioteca(fetcher = globalThis.fetch) {
  if (cache) return cache;
  const [prot, lic, con] = await Promise.all([fetcher('config/actividades-prototipo.json').then((r) => r.json()), fetcher('items/licencias.csv').then((r) => r.text()), fetcher('items/conceptos.json').then((r) => r.json())]);
  cache = { prototipos: prot, recursos: bibliotecaDeRecursos(parsearCSV(lic), con) };
  return cache;
}

export const leerVariantes = (storage) => {
  try {
    return JSON.parse(storage.getItem(CLAVE_VARIANTES) ?? '[]') ?? [];
  } catch {
    return [];
  }
};
const guardarVariantes = (storage, vs) => storage.setItem(CLAVE_VARIANTES, JSON.stringify(vs));

const nivelHTML = (nivel) => `<span class="nb-validacion" data-nivel="${esc(nivel)}">${esc(NOMBRE_NIVEL[nivel] ?? nivel)}</span>`;

function actividadesHTML({ fichas, prototipos, registros = [] }) {
  const ids = Object.keys(fichas).sort();
  const fila = (id, nombre, linea, nivel, extra = '') => `<li class="bib-actividad nb-panel nb-panel-interactivo"><p class="nb-supra">${esc(id)}</p><h3>${esc(nombre)}</h3><p>${esc(linea)}</p><p>${nivel}</p>${extra}</li>`;
  return `
    <p class="entradilla">Las 17 actividades del Catálogo y las 3 nuevas. Cada una dice su nivel de validación; ninguna está validada con niños.</p>
    <section aria-labelledby="bib-nuevas"><h2 id="bib-nuevas">Nuevas (prototipos para revisión)</h2>
      <div class="nb-compuerta"><strong>Compuerta de revisión</strong><span>ACT-18, ACT-19 y ACT-20 se pueden probar en la demostración para que los especialistas las revisen. Con niños reales quedan bloqueadas hasta que los dos especialistas (revisión clínica y revisión de medición) registren su aprobación.</span></div>
      <ul class="bib-rejilla">${prototipos.actividades.map((a) => fila(a.id, a.nombre, a.objetivo, nivelHTML(nivelDe(a)), a.tipo === 'registro' ? '<p class="meta">Se usa desde el plan de aprendizaje de cada niño («Lo uso en mi día»).</p>' : `<a class="boton primario" href="#prototipo?actividad=${esc(a.id)}">${icono('cubo')} Probar en demostración</a>`)).join('')}</ul>
      <details class="nb-panel" data-registros-prototipo><summary>Registros de ACT-18 y ACT-19 en esta tableta (${registros.length})</summary>${registrosPrototipoHTML(registros)}</details>
    </section>
    <section aria-labelledby="bib-catalogo"><h2 id="bib-catalogo">Catálogo</h2>
      <ul class="bib-rejilla">${ids.map((id) => fila(id, fichas[id].nombre, EN_UNA_LINEA[id] ?? fichas[id].objetivo ?? '', nivelHTML(esPiloto(id) ? 'probada' : 'prototipo'), `<p class="meta">${esPiloto(id) ? 'Piloto del Protocolo (en estudio de validación).' : INVESTIGACION.includes(id) ? 'Investigación.' : 'Uso posterior: contenido propuesto, revisión clínica pendiente (D8).'}</p>`)).join('')}</ul>
    </section>`;
}

function recursosHTML({ recursos, params }) {
  const f = { tipo: params.get('tipo') || null, estado: params.get('estado') || null, texto: params.get('q') ?? '' };
  const visibles = filtrarRecursos(recursos, f);
  const res = resumenRecursos(recursos);
  const opt = (obj, sel, todos) => `<option value="">${todos}</option>${Object.entries(obj).filter(([k]) => res.porTipo[k] || res.porEstado[k]).map(([k, l]) => `<option value="${k}"${sel === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}`;
  return `
    <p class="entradilla">${res.total} recursos con licencia, procedencia, versión y estado de revisión, tomados del registro del banco (items/licencias.csv). Los generados o propios se marcan aparte y nunca como aprobados.</p>
    <form class="nb-herramientas bib-filtros" data-filtros-recursos>
      <label class="campo">Tipo<select name="tipo">${opt(TIPOS_RECURSO, f.tipo, 'Todos')}</select></label>
      <label class="campo">Revisión<select name="estado">${opt(ESTADOS_REVISION, f.estado, 'Todas')}</select></label>
      <label class="campo">Buscar<input name="q" value="${esc(f.texto)}" placeholder="Concepto, licencia o autor"></label>
      <button type="submit">Filtrar</button>
    </form>
    <p class="meta" role="status">${visibles.length} de ${res.total}</p>
    <ul class="bib-recursos">${visibles.slice(0, 120).map((r) => `<li class="bib-recurso">
      <div class="bib-recurso-media">${r.tipo === 'audio' ? icono('recurso') : `<img src="${esc(r.ruta)}" alt="" loading="lazy">`}</div>
      <div><p class="bib-recurso-nombre">${esc(r.nombre)}</p><p class="meta">${esc(TIPOS_RECURSO[r.tipo])}${r.categoria ? ` · ${esc(r.categoria)}` : ''}</p>
      <dl class="bib-meta"><div><dt>Licencia</dt><dd>${esc(r.licencia)}</dd></div><div><dt>Procedencia</dt><dd>${esc(r.procedencia || '—')}</dd></div><div><dt>Versión</dt><dd>${esc(r.version)}</dd></div><div><dt>Revisión</dt><dd>${esc(ESTADOS_REVISION[r.estado])}</dd></div></dl></div></li>`).join('')}</ul>
    ${visibles.length > 120 ? `<p class="meta">Se muestran 120; usa los filtros para ver el resto.</p>` : ''}`;
}

function variantesHTML({ actividades, variantes, asistente }) {
  const grupo = (g, titulo) => `<optgroup label="${titulo}">${actividades.filter((a) => a.grupo === g).map((a) => `<option value="${esc(a.id)}">${esc(a.id)} ${esc(a.nombre)}${soloBorrador(a.id) ? ' · solo borrador' : ' · se prueba en la demostración'}</option>`).join('')}</optgroup>`;
  return `
    <p class="entradilla">Pide variantes de una actividad (otros estímulos, consignas o contextos). Ninguna puede cambiar lo que se mide: la verificación automática rechaza cualquier cambio al objetivo, al tipo de respuesta, a la corrección, al registro o a las bandas. Tú apruebas; cada versión queda registrada.</p>
    <form class="formulario-motor" data-generar>
      <label class="campo">Actividad<select name="actividad">${grupo('catalogo', `Catálogo (${actividades.filter((a) => a.grupo === 'catalogo').length})`)}${grupo('nueva', `Nuevas (${actividades.filter((a) => a.grupo === 'nueva').length})`)}</select></label>
      <p class="ayuda" id="var-borrador">Solo ACT-18 y ACT-19 se pueden probar con una variante, y solo en la demostración. En las demás, la variante es un borrador para que lo revisen los especialistas: no cambia la actividad ni entra en ninguna sesión. ACT-18, ACT-19 y ACT-20 siguen cerradas para niños reales.</p>
      <label class="campo">Objetivo de la variante (con tus palabras)<input name="objetivo" maxlength="200" required placeholder="Por ejemplo: elegir entre alimentos de su lonche"></label>
      <label class="campo">Categoría de pictogramas (opcional)<input name="categoria" maxlength="60" placeholder="Alimentos, Animales, Transporte…"></label>
      <p class="error-campo" role="alert" hidden></p>
      <div class="acciones"><button type="submit" class="primario" name="origen" value="local">Generar con reglas (sin IA)</button><button type="submit" name="origen" value="ia"${asistente ? '' : ' disabled aria-describedby="sin-ia"'}>${icono('ia')} Pedir al asistente IA</button></div>
      ${asistente ? '' : '<p class="ayuda" id="sin-ia">El asistente IA no está configurado o está apagado en Ajustes. El generador por reglas funciona sin conexión.</p>'}
    </form>
    <section aria-labelledby="var-lista"><h2 id="var-lista">Variantes (${variantes.length})</h2>
      ${variantes.length ? `<ul class="bib-variantes">${[...variantes].reverse().map((v) => `<li class="nb-panel" data-variante="${esc(v.id)}">
        <p class="nb-supra">${esc(v.actividad)} · versión ${v.version} · ${esc(v.generadoPor)}</p>
        <h3>${esc(v.titulo)}</h3>
        <p><span class="nb-validacion" data-nivel="${v.estado === 'aprobada' ? 'revisada' : 'prototipo'}">${esc(ESTADOS_VARIANTE[v.estado])}</span> <span class="meta">Contenido generado: no está validado.</span></p>
        ${v.problemas?.length ? `<ul class="problemas">${v.problemas.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        <details><summary>Cambios propuestos</summary><pre>${esc(JSON.stringify(v.cambios, null, 2))}</pre><p>${esc(v.justificacion)}</p></details>
        <details><summary>Historial y usos (${v.historial.length} · ${v.usos.length})</summary><ol>${v.historial.map((h) => `<li>${new Date(h.fecha).toLocaleString('es-MX')}: ${esc(h.estado)} ${esc(h.nota ?? '')}</li>`).join('')}</ol></details>
        ${soloBorrador(v.actividad) ? '<p class="nb-info" data-solo-borrador>Borrador de revisión: no cambia la actividad ni entra en ninguna sesión.</p>' : ''}
        <div class="acciones">${v.estado === 'verificada' && !soloBorrador(v.actividad) ? `<button type="button" class="primario" data-aprobar="${esc(v.id)}">Aprobar</button>` : ''}${v.estado !== 'retirada' ? `<button type="button" data-retirar="${esc(v.id)}">Retirar</button>` : ''}${v.estado === 'aprobada' && !soloBorrador(v.actividad) ? `<a class="boton" href="#prototipo?actividad=${esc(v.actividad)}&variante=${esc(v.id)}">Probar en demostración</a>` : ''}</div>
      </li>`).join('')}</ul>` : `<div class="nb-vacio">${icono('ia')}<p>Todavía no hay variantes.</p></div>`}
    </section>`;
}

// ctx: { modo, fichas, storage, persona, auditar, params, asistente: async (tarea, datos) → resultado | null }
export async function renderBiblioteca(app, ctx) {
  const vista = VISTAS_BIBLIOTECA.some(([v]) => v === ctx.params?.get('vista')) ? ctx.params.get('vista') : 'actividades';
  const datos = await cargarBiblioteca();
  const variantes = leerVariantes(ctx.storage);
  datos.actividades = actividadesParaVariantes({ fichas: ctx.fichas, pausa: ctx.pausa, prototipos: datos.prototipos.actividades });
  const cuerpo = { actividades: () => actividadesHTML({ fichas: ctx.fichas, prototipos: datos.prototipos, registros: leerRegistrosPrototipo(ctx.storage) }), recursos: () => recursosHTML({ recursos: datos.recursos, params: ctx.params }), variantes: () => variantesHTML({ actividades: datos.actividades, variantes, asistente: Boolean(ctx.asistente) }) }[vista]();
  app.innerHTML = `<div class="adulto ancho aprendizaje biblioteca">${navHTML('biblioteca')}
    <div class="nb-cabecera nb-cabecera-pagina"><p class="nb-supra">Biblioteca educativa</p><h1>Biblioteca</h1></div>
    <nav class="segmentos" aria-label="Secciones de la biblioteca">${VISTAS_BIBLIOTECA.map(([id, l, ic]) => `<a href="#biblioteca?vista=${id}"${id === vista ? ' aria-current="page"' : ''}>${icono(ic)}<span>${l}</span></a>`).join('')}</nav>
    <div id="contenido" class="vista-motor">${cuerpo}</div></div>`;
  revelar(app.querySelectorAll('.bib-actividad, .bib-recurso, .bib-variantes > li'), { paso: 20 });
  enlazar(app, { ctx, datos, vista });
}

function enlazar(app, { ctx, datos, vista }) {
  const volver = (extra = '') => renderBiblioteca(app, { ...ctx, params: new URLSearchParams(`vista=${vista}${extra}`) });
  app.querySelector('[data-filtros-recursos]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    location.hash = `#biblioteca?vista=recursos&tipo=${encodeURIComponent(f.get('tipo') ?? '')}&estado=${encodeURIComponent(f.get('estado') ?? '')}&q=${encodeURIComponent(f.get('q') ?? '')}`;
  });
  const form = app.querySelector('[data-generar]');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const origen = e.submitter?.value ?? 'local';
    const act = datos.actividades.find((a) => a.id === f.get('actividad'));
    const msg = form.querySelector('.error-campo');
    let propuestas = [];
    try {
      if (origen === 'ia') {
        const r = await ctx.asistente?.('variantes', { actividad: act, objetivo: f.get('objetivo'), categoria: f.get('categoria'), recursos: datos.recursos.filter((x) => x.usable && x.tipo === 'pictograma').map((x) => ({ ruta: x.ruta, nombre: x.nombre, categoria: x.categoria })) });
        if (!r?.ok) throw new Error(r?.motivo ?? 'El asistente no respondió.');
        propuestas = r.propuestas.map((p) => ({ ...p, actividad: act.id, origen: 'ia', generadoPor: `Asistente IA (${r.proveedor}), borrador` }));
      } else propuestas = generarLocal(act, { recursos: datos.recursos, categoria: f.get('categoria')?.trim() || null });
    } catch (err) {
      msg.hidden = false;
      msg.textContent = `No se generaron variantes: ${err.message} El generador por reglas sigue disponible.`;
      return;
    }
    if (!propuestas.length) {
      msg.hidden = false;
      msg.textContent = 'No hay recursos suficientes para esa categoría.';
      return;
    }
    const nuevas = propuestas.map((p) => ({ ...nuevaVariante({ ...p, titulo: `${p.titulo} · ${f.get('objetivo')}` }, act, { recursos: datos.recursos }), objetivoProfesional: String(f.get('objetivo')).slice(0, 200), soloBorrador: soloBorrador(act.id) }));
    guardarVariantes(ctx.storage, [...leerVariantes(ctx.storage), ...nuevas]);
    ctx.auditar?.('biblioteca_variantes', { actividad: act.id, origen, n: nuevas.length, verificadas: nuevas.filter((v) => v.estado === 'verificada').length });
    volver();
  });
  const cambiar = (id, fn, evento) => {
    const vs = leerVariantes(ctx.storage);
    const k = vs.findIndex((v) => v.id === id);
    const act = datos.actividades.find((a) => a.id === vs[k].actividad);
    try {
      vs[k] = fn(vs[k], act);
    } catch (err) {
      if (!(err instanceof VarianteError)) throw err;
      alert(err.message);
      return;
    }
    guardarVariantes(ctx.storage, vs);
    ctx.auditar?.(evento, { variante: id, version: vs[k].version, actividad: vs[k].actividad });
    volver();
  };
  for (const b of app.querySelectorAll('[data-aprobar]')) b.addEventListener('click', () => cambiar(b.dataset.aprobar, (v, act) => aprobar(v, act, { persona: ctx.persona, recursos: datos.recursos }), 'biblioteca_aprobar'));
  for (const b of app.querySelectorAll('[data-retirar]')) b.addEventListener('click', () => cambiar(b.dataset.retirar, (v) => retirar(v, { persona: ctx.persona }), 'biblioteca_retirar'));
}

export { modificar };
