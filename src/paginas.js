// Páginas para el adulto y el panel de expertos: galería de ítems y créditos.
import { figuraSVG, simboloSVG, nombreFigura } from './activities/cambia-regla.js';
import { ESQUEMAS, PANTALLAS, esPiloto, INVESTIGACION } from './catalogo.js';
import { esc } from './html.js';
import { avisoImagenesHTML } from './compuerta.js';
import { actividadesVisibles, modoExpertoActivo } from './modo-experto.js';
import { NOMBRE_MODO } from './modo-uso.js';
import { ETIQUETAS_REVISION, revisadaClinicamente, filtrarPorEstado, notasDe, textoFiguras } from './revision-estado.js';
import { caratulaHTML } from './caratula.js';
import { actividadesDelCatalogo, catalogoEducativoHTML, enlazarCatalogo } from './catalogo-educativo.js';
import { icono } from './diseno/iconos.js';

export { esc };

// Isotipo y logotipo de AutiPal: versión positiva en tema claro e invertida (blanca) en tema
// oscuro, las versiones autorizadas por el Manual de marca. El nombre se muestra con el
// logotipo oficial (letra More Sugar), no con texto. Solo en las pantallas del adulto.
const FIRMA = `
  <span class="marca-firma">
    <picture class="marca-logo">
      <source srcset="assets/marca/isotipo-invertido.svg" media="(prefers-color-scheme: dark)">
      <img src="assets/marca/isotipo.svg" alt="" width="40" height="40">
    </picture>
    <picture class="marca-logotipo">
      <source srcset="assets/marca/logotipo-invertido.svg" media="(prefers-color-scheme: dark)">
      <img src="assets/marca/logotipo.svg" alt="AutiPal" width="101" height="28">
    </picture>
  </span>`;

// Encabezado de todas las pantallas del adulto (tanda 15): una barra translúcida con el isotipo y el
// logotipo de AutiPal, el modo de uso de la tableta (demostración, clínico o estudio) y el interruptor
// del modo experto. Debajo, la línea que describe la herramienta y el aviso de que no diagnostica,
// siempre visibles.
export const LINEA_HERRAMIENTA = 'Herramienta de apoyo y medición para el terapeuta';
// Calibración: límites del ajuste fino (DISP-21). La regla de 5 cm siempre cabe en la pantalla.
export const CAL_MIN = 20;
export const CAL_MAX = 120;
export const TARJETA_CM = 8.56;
export const REGLA_CM = 5;
export function limiteDelAjuste(anchoPx) {
  const max = Math.floor((anchoPx / (REGLA_CM + 0.2)) * 10) / 10;
  return Math.max(CAL_MIN, Math.min(CAL_MAX, Number.isFinite(max) ? max : CAL_MAX));
}

export const AVISO_PROTOTIPO = 'No es una herramienta diagnóstica.';
let modoVisible = 'prototipo';
export const fijarModoVisible = (modo) => (modoVisible = NOMBRE_MODO[modo] ? modo : 'prototipo');
// sinInterruptor (lote L3): el espacio de la familia no muestra el «Modo experto».
// Fase 1 (lote 1.5, P-01): el interruptor del modo experto vive en Ajustes → Modo de uso; la cabecera
// solo avisa cuando está encendido, con un enlace para apagarlo.
// Rediseño R1: cada espacio dice dónde estás (terapeuta o familia) con icono y texto, no solo color.
const ESPACIOS = Object.freeze({ terapeuta: 'Espacio del terapeuta', familia: 'Espacio de la familia' });
// v6: el lema, el modo y el aviso van juntos en un renglón discreto (.marca-pie), no repartidos en la cabecera.
export const marcaHTML = ({ sinInterruptor = false, espacio = '' } = {}) => `
  <header class="marca">
    ${FIRMA}
    <div class="marca-pie">
    ${espacio in ESPACIOS ? `<span class="nb-espacio" data-espacio-etiqueta="${espacio}">${icono(espacio)}<span>${ESPACIOS[espacio]}</span></span>` : ''}
    <span class="marca-etiqueta" data-modo-uso-etiqueta="${modoVisible}">${NOMBRE_MODO[modoVisible]}</span>
    ${sinInterruptor || !modoExpertoActivo() ? '' : '<a class="marca-etiqueta nb-experto-activo" href="#ajustes?seccion=experto" data-experto-activo>Modo experto activo</a>'}
    <p class="marca-linea">${LINEA_HERRAMIENTA}</p>
    <p class="aviso marca-aviso">${AVISO_PROTOTIPO}</p>
    </div>
  </header>`;

// Título de cada pantalla con una línea que dice para qué sirve. Recibe texto ya escapado.
export const tituloHTML = (titulo, subtitulo = '') => `
  <div class="titulo-pagina">
    <h1>${titulo}</h1>
    ${subtitulo ? `<p class="subtitulo">${subtitulo}</p>` : ''}
  </div>`;

// Entorno de revisión para especialistas (fase 2): una banda fija en todas las pantallas del adulto.
// Las pantallas del niño no usan navHTML: no llevan la banda (sin estímulos de más).
let entornoActual = 'publicacion';
export const fijarEntorno = (e) => (entornoActual = e === 'revision' ? 'revision' : 'publicacion');
export const bandaRevisionHTML = () =>
  entornoActual === 'revision'
    ? '<p class="banda-ficticia" role="note" data-banda-ficticia><strong>DATOS FICTICIOS DE DEMOSTRACIÓN</strong> · Entorno de revisión para especialistas. No es un entorno clínico: no introduzcas datos de niños reales.</p>'
    : '';

// Navegación (v9, docs/design/redesign/v9-una-hoja.md): dos lugares con su nombre siempre a la vista. Todo lo
// de un niño, sus sesiones también, está en su página; lo de la tableta, en Ajustes (ahí siguen «Todas las
// sesiones»). Para lo demás está el buscador. [id, nombre, grupo, enlace].
export const NAVEGACION = Object.freeze([
  ['inicio', 'Niños', 'principal', '#inicio'],
  ['galeria', 'Actividades', 'principal', '#galeria'],
]);
// Rutas que se señalan con otro destino de la barra (la biblioteca es parte de Actividades).
const DESTINO_DE = { biblioteca: 'galeria', prototipo: 'galeria', sesiones: 'ajustes', ayuda: 'ajustes', creditos: 'ajustes', modelos: 'ajustes', revision: 'ajustes', latencia: 'ajustes', ninos: 'inicio', panel: 'inicio', aprendizaje: 'inicio', clinico: 'inicio', perfil: 'inicio', 'nueva-sesion': 'inicio' };

// Estado del instrumento (v5): si la pantalla está calibrada, el marco lo dice y dibuja un centímetro que
// se puede comprobar con una regla. Sin calibración válida no se dibuja ninguna medida.
let instrumento = { calibrada: false, ajustando: false };
export const fijarInstrumento = (e) => (instrumento = { calibrada: Boolean(e?.calibrada), ajustando: Boolean(e?.ajustando) });
export const estadoInstrumento = () => (!instrumento.calibrada ? 'sin-calibrar' : instrumento.ajustando ? 'ajustando' : 'calibrada');
export const instrumentoHTML = () =>
  estadoInstrumento() === 'ajustando'
    ? '<a class="nb-instrumento-estado" href="#calibracion" data-instrumento="ajustando"><span class="nb-instrumento-texto"><strong>Ajuste sin guardar</strong><span>Todavía no mide 1 cm</span></span></a>'
    : estadoInstrumento() === 'calibrada'
    ? '<a class="nb-instrumento-estado" href="#calibracion" data-instrumento="calibrada"><span class="nb-un-cm" aria-hidden="true"></span><span class="nb-instrumento-texto"><strong>Pantalla calibrada</strong><span>Esta barra mide 1 cm</span></span></a>'
    : '<a class="nb-instrumento-estado" href="#calibracion" data-instrumento="sin-calibrar"><span class="nb-instrumento-texto"><strong>Pantalla sin calibrar</strong><span>Calibrarla toma un minuto</span></span></a>';

// «Saltar al contenido» lleva el foco al título de la pantalla (app.js lo atiende sin cambiar la ruta).
// v7: a la izquierda, sobre el campo de color, van las secciones; el logo va arriba a la derecha. campo: lo
// que se dibuja dentro del campo en las pantallas que no son de un niño (las de un niño traen el suyo,
// cabeceraNinoHTML); color: el del niño al que se refiere, si hay uno.
//
// Dentro de un panel (src/hoja-lateral.js) la pantalla de siempre se dibuja sin barra ni campo: ya están en la
// hoja de abajo.
let enPanel = false;
export const fijarEnPanel = (si) => (enPanel = Boolean(si));
const LUPA = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.4 15.4 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
export const navHTML = (actual, { campo = '', color = '', codigo = '' } = {}) => enPanel ? '' : `
  <a class="saltar" href="#contenido">Saltar al contenido</a>
  ${bandaRevisionHTML()}
  <div class="nb-campo nb-campo-pagina" data-color-nino="${esc(color)}" data-viaja-de="${esc(codigo)}"><span class="nb-campo-fondo" data-viaja="campo"></span>${campo}</div>
  <div class="nb-barra">
  ${marcaHTML({ espacio: 'terapeuta' })}
  <nav class="nav" aria-label="Secciones">
    ${NAVEGACION.map(([id, label, grupo, href]) => `<a href="${href}" data-nav="${grupo}" data-destino="${id}" ${id === (DESTINO_DE[actual] ?? actual) ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
  </nav>
  <div class="nb-enlaces-cabecera"><button type="button" class="nb-buscar-abrir" data-buscar-abrir aria-haspopup="dialog">${LUPA}<span class="nb-buscar-largo">Busca o pregunta</span><span class="nb-buscar-corto">Buscar</span></button><a class="nb-ajustes-enlace" href="#ajustes" data-ajustes-enlace ${(DESTINO_DE[actual] ?? actual) === 'ajustes' ? 'aria-current="page"' : ''}>Ajustes</a></div>
  </div>`;

// Cabecera de página (fase 3): rótulo pequeño, título, una línea que dice para qué sirve y, si hace
// falta, acciones. Todo el texto llega ya escapado. «Saltar al contenido» enfoca este h1 (app.js).
export const cabeceraHTML = ({ supra = '', titulo, descripcion = '', acciones = '' }) => `
  <header class="nb-cabecera nb-cabecera-pagina">
    ${supra ? `<p class="nb-supra">${supra}</p>` : ''}
    <h1>${titulo}</h1>
    ${descripcion ? `<p class="nb-descripcion">${descripcion}</p>` : ''}
    ${acciones ? `<div class="acciones">${acciones}</div>` : ''}
  </header>`;

// ---------- Galería ----------

// La galería se vuelve a dibujar con cada filtro; el foco regresa al filtro que se cambió.
let focoFiltro = null;

// Filtros en el enlace: #galeria?actividad=ACT-02&banda=B3&todos=1&pareja=1&estado=retirado
// extra: { variantes } (las del almacén, para contar las aprobadas de cada actividad).
export function renderGaleria(app, { items, fichas, conceptos, catalogo = [], revision, mapa = null, prototipos = null }, params, extra = {}) {
  // ACT-01, ACT-02…, sin depender del orden de carga. Sin modo experto, solo las del piloto.
  const ids = actividadesVisibles(Object.keys(fichas).sort());
  const posteriores = ids.filter((id) => !esPiloto(id) && !INVESTIGACION.includes(id));
  const enInvestigacion = ids.filter((id) => INVESTIGACION.includes(id));
  const actividad = ids.includes(params.get('actividad')) ? params.get('actividad') : ids.includes('ACT-02') ? 'ACT-02' : ids[0];
  const ficha = fichas[actividad];
  const banda = ficha.bandas.some((b) => b.id === params.get('banda')) ? params.get('banda') : 'todas';
  const todos = params.get('todos') === '1';
  const pareja = ficha.parejas ? Number(params.get('pareja')) % ficha.parejas.length || 0 : 0;
  const nombre = new Map(conceptos.map((c) => [c.id, c]));
  const deActividad = items.filter((i) => i.actividad === actividad && (banda === 'todas' || i.banda === banda));
  // Solo los ítems con imágenes del piloto llevan estado de revisión clínica (items/revision.json).
  const conEstado = deActividad.some((i) => i.estadoRevision);
  const estado = conEstado && params.get('estado') in ETIQUETAS_REVISION ? params.get('estado') : 'todos';
  const visibles = filtrarPorEstado(deActividad.filter((i) => todos || i.muestraExpertos), estado);
  const revisada = revisadaClinicamente(ficha);
  // Las tarjetas se agrupan por banda, en el orden de la ficha, y dentro de cada banda por código.
  const bandas = banda === 'todas' ? ficha.bandas : ficha.bandas.filter((b) => b.id === banda);
  // La etiqueta «Muestra» solo distingue algo cuando se ven todos los ítems.
  const mod = PANTALLAS[ficha.pantalla];
  const tarjeta = (it) =>
    mod?.galeriaHTML
      ? itemPropioHTML(it, { mod, ficha, nombre, todos })
      : it.ensayos
      ? secuenciaHTML(it, ficha.parejas[pareja], todos)
      : mod?.consignaHTML
        ? itemPosteriorHTML(it, { mod, ficha, nombre, todos })
        : itemHTML(it, nombre, todos, revision?.items?.[it.codigo]);
  const cuantos = (n) => (n === 1 ? '1 ítem' : `${n} ítems`);
  const conEseEstado = estado === 'todos' ? '' : ` con estado «${ETIQUETAS_REVISION[estado].toLowerCase()}»`;
  // DISP-18 y DISP-19: «Ver la actividad» abre una vista solo de esa actividad (sin el catálogo ni las
  // demás), siempre permitida porque es para el adulto. Iniciarla con un niño va al inicio, donde
  // está la compuerta de la pantalla del niño (DISP-07 y DISP-08).
  const enfocada = params.get('ver') === 'items';
  const bandaVacia = conEseEstado
    ? `No hay ítems${conEseEstado} en esta banda.`
    : 'No hay ítems de la muestra en esta banda. Marca «Mostrar todos los ítems» para ver el banco completo.';

  app.innerHTML = `
    <div class="adulto ancho">
      ${navHTML('galeria', { campo: `<div class="nb-campo-dentro nb-campo-dibujo" aria-hidden="true">${caratulaHTML({ figuraHTML: `<span class="nb-dibujo" data-dibujo-actividad>${enfocada ? (ESQUEMAS[ficha.id] ?? '') : ''}</span>` })}</div>` })}
      ${
        enfocada
          ? `${cabeceraHTML({ titulo: `${ficha.nombre}`, })}
             <div class="acciones galeria-enfocada-acciones" data-galeria-enfocada>
               <a class="boton" href="#galeria" data-volver-actividades>${'\u2190'} Volver a Actividades</a>
               <a class="boton primario" href="#inicio?ir=nueva-sesion&amp;actividad=${encodeURIComponent(ficha.id)}" data-iniciar-con-nino>Iniciar con un niño</a>
             </div>
             <p class="ayuda">«Iniciar con un niño» lleva a Nueva sesión con esta actividad elegida. La pantalla del niño solo se abre en una tableta calibrada.</p>`
          : `${cabeceraHTML({ titulo: 'Actividades' })}
      <section class="nb-seccion" aria-labelledby="catalogo-titulo">
        <h2 id="catalogo-titulo" class="visualmente-oculto">Catálogo de actividades</h2>
        ${catalogoEducativoHTML(actividadesDelCatalogo({ ids, fichas, items, mapa, prototipos: prototipos?.actividades ?? [], variantes: extra.variantes ?? [] }))}
      </section>`
      }
      ${enfocada ? '' : '<ul class="nb-filas nb-seccion"><li><a class="nb-fila" href="#biblioteca"><span class="nb-fila-texto"><strong>Recursos, variantes y prototipos</strong></span></a></li></ul>'}
      <details class="nb-seccion galeria-items" data-ir="items"${enfocada || params.has('actividad') || params.has('banda') || params.has('estado') ? ' open' : ''}>
      <summary><h2 id="items-titulo">Ítems de ${esc(ficha.id)} · ${esc(ficha.nombre)}</h2></summary>
      <p class="meta">Cada ítem con su código, la consigna, las opciones y la respuesta correcta marcada.</p>
      ${avisoImagenesHTML()}
      <form class="panel filtros" id="filtros">
        ${enfocada ? `<input type="hidden" name="actividad" value="${esc(ficha.id)}"><input type="hidden" name="ver" value="items">` : ''}
        ${enfocada ? '' : `<fieldset class="chips">
          <legend>${posteriores.length || enInvestigacion.length ? 'Actividades del piloto' : 'Actividad'}</legend>
          ${ids.filter(esPiloto).map((id) => chipHTML('actividad', id, `${id}, ${fichas[id].nombre}`, id === actividad)).join('')}
        </fieldset>`}
        ${
          !enfocada && posteriores.length
            ? `<fieldset class="chips">
                <legend>En preparación: uso posterior</legend>
                ${posteriores.map((id) => chipHTML('actividad', id, `${id}, ${fichas[id].nombre}`, id === actividad)).join('')}
              </fieldset>`
            : ''
        }
        ${
          !enfocada && enInvestigacion.length
            ? `<fieldset class="chips">
                <legend>En investigación</legend>
                ${enInvestigacion.map((id) => chipHTML('actividad', id, `${id}, ${fichas[id].nombre}`, id === actividad)).join('')}
              </fieldset>`
            : ''
        }
        <fieldset class="chips">
          <legend>Banda</legend>
          ${chipHTML('banda', 'todas', 'Todas', banda === 'todas')}
          ${ficha.bandas.map((b) => chipHTML('banda', b.id, b.id, b.id === banda)).join('')}
        </fieldset>
        <p class="ayuda ayuda-banda">${banda === 'todas' ? 'Todas las bandas de la actividad, en orden.' : esc(bandas[0].descripcion)}</p>
        ${
          ficha.parejas
            ? `<label>Pareja de cajas
                <select name="pareja">${ficha.parejas.map((p, k) => `<option value="${k}" ${k === pareja ? 'selected' : ''}>${p.map((c) => nombreFigura(c.forma, c.color)).join(' y ')}</option>`).join('')}</select>
              </label>`
            : ''
        }
        ${
          conEstado
            ? `<label>Revisión clínica
                <select name="estado">
                  <option value="todos">Todos</option>
                  ${Object.entries(ETIQUETAS_REVISION).map(([k, v]) => `<option value="${k}" ${k === estado ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </label>`
            : ''
        }
        <label class="casilla"><input type="checkbox" name="todos" value="1" ${todos ? 'checked' : ''}> Mostrar todos los ítems, no solo la muestra para expertos</label>
      </form>
      ${
        esPiloto(ficha.id)
          ? ''
          : INVESTIGACION.includes(ficha.id)
            ? '<p class="nota-pantalla">Actividad en investigación: sus indicadores propios están en definición. Su contenido clínico es una propuesta que revisan los especialistas. No forma parte del estudio de validación.</p>'
            : '<p class="nota-pantalla">Actividad fuera del estudio de validación. Su contenido clínico es una propuesta que revisan los especialistas.</p>'
      }
      <details class="panel ficha">
        <summary>Ficha técnica de ${esc(ficha.id)} (versión ${esc(ficha.version)}), ${revisada ? `revisada por ${esc(ficha.revisionClinica.revisor)}, ${esc(ficha.revisionClinica.fecha)}` : 'sin revisión clínica'}</summary>
        ${fichaHTML(ficha)}
      </details>
      ${catalogo.length > 3 && !enfocada ? catalogoHTML(catalogo) : ''}
      ${ficha.parejas ? `<p class="meta">${esc(textoFiguras(revision))}</p>` : ''}
      <p class="meta">Mostrando ${visibles.length} de ${deActividad.length} ítems${todos ? '' : ' (solo la muestra para expertos)'}${conEseEstado}.</p>
      ${bandas
        .map((b) => {
          const deBanda = visibles.filter((i) => i.banda === b.id);
          return `
            <section>
              <h2 class="banda-titulo">${esc(b.id)} <span class="meta">${esc(b.descripcion)}, ${cuantos(deBanda.length)}</span></h2>
              ${deBanda.length ? `<div class="galeria">${deBanda.map(tarjeta).join('')}</div>` : `<p class="vacio">${bandaVacia}</p>`}
            </section>`;
        })
        .join('')}
      </details>
    </div>`;
  enlazarCatalogo(app);

  const form = app.querySelector('#filtros');
  form.onchange = (e) => {
    focoFiltro = e.target.name;
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(form)) p.set(k, v);
    if (form.actividad?.value !== actividad) p.delete('banda');
    location.hash = `#galeria?${p}`;
  };
  if (focoFiltro) {
    const nombreFiltro = focoFiltro;
    focoFiltro = null;
    (form.querySelector(`[name="${nombreFiltro}"]:checked`) ?? form.querySelector(`[name="${nombreFiltro}"]`))?.focus();
  }
}

function fichaHTML(f) {
  const lista = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `
    <dl>
      ${f.estado ? `<dt>Estado</dt><dd>${esc(f.estado)}</dd>` : ''}
      <dt>Objetivo</dt><dd>${esc(f.objetivo)}</dd>
      <dt>Paradigma</dt><dd>${esc(f.paradigma)}</dd>
      ${f.evidencia ? `<dt>Evidencia</dt><dd>${esc(f.evidencia)}</dd>` : ''}
      ${f.mecanica ? `<dt>Mecánica</dt><dd>${esc(f.mecanica)}</dd>` : ''}
      ${f.fases ? `<dt>Fases</dt><dd>${esc(f.fases)}</dd>` : ''}
      <dt>Bandas</dt><dd>${lista([...f.bandas.map((b) => `${b.id}: ${b.descripcion}`), ...(f.bandasPendientes ?? []).map((b) => `Sin prototipo. ${b}`)])}</dd>
      <dt>Lecturas permitidas</dt><dd>${lista(f.lecturasPermitidas)}</dd>
      <dt>Lecturas no permitidas</dt><dd>${lista(f.lecturasNoPermitidas)}</dd>
      <dt>Contraindicaciones</dt><dd>${lista(f.contraindicaciones)}</dd>
      <dt>Tiempos</dt><dd>Intervalo ${f.intervaloMs} ms, consigna V ${f.consignaVMs} ms, límite de respuesta ${f.limiteRespuestaMs} ms, retroalimentación ${f.retroalimentacionMs} ms</dd>
      ${f.notaPrototipo ? `<dt>Nota del prototipo</dt><dd>${esc(f.notaPrototipo)}</dd>` : ''}
    </dl>`;
}

// Las 17 actividades del Catálogo: cuáles son del piloto, cuáles tienen prototipo y qué falta en las demás.
function catalogoHTML(catalogo) {
  const con = catalogo.filter((a) => a.prototipo).length;
  return `
    <details class="panel ficha">
      <summary>Las ${catalogo.length} actividades del Catálogo, ${con} con prototipo</summary>
      <div class="tabla-ancha" tabindex="0" role="region" aria-label="Actividades del Catálogo; se desplaza a los lados">
        <table class="catalogo">
          <thead><tr><th scope="col">Actividad</th><th scope="col">Paradigma</th><th scope="col">Estado</th><th scope="col">En este prototipo</th></tr></thead>
          <tbody>
            ${catalogo
              .map(
                (a) => `<tr>
                  <th scope="row">${esc(a.id)} ${esc(a.nombre)}</th>
                  <td>${esc(a.paradigma)}</td>
                  <td>${esc(a.estado)}</td>
                  <td>${a.prototipo ? 'Sí' : `No. Falta: ${esc(a.falta)}`}</td>
                </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <p class="ayuda">El estado es el del Catálogo de actividades, versión 1. Las de uso posterior se habilitan después del piloto y de la validez de contenido; las de investigación no se usan todavía.</p>
    </details>`;
}

// Pastilla: un botón de opción con su texto visible (filtros de la galería, modalidad y nivel de apoyo).
export const chipHTML = (name, value, label, checked) =>
  `<label class="chip"><input type="radio" name="${name}" value="${esc(value)}" ${checked ? 'checked' : ''}><span>${esc(label)}</span></label>`;

// Etiquetas del ítem: si es de la muestra (solo distingue algo cuando se ven todos los ítems), su
// estado de revisión clínica y, mientras no se revise, si tiene puntos que los clínicos deben confirmar.
const estadoHTML = (it, todos) => `
  ${todos && it.muestraExpertos ? '<span class="etiqueta">Muestra</span>' : ''}
  ${it.estadoRevision ? `<span class="etiqueta ${it.estadoRevision}">${ETIQUETAS_REVISION[it.estadoRevision]}</span>` : ''}
  ${(it.estadoRevision ?? 'sin-revisar') === 'sin-revisar' && it.revisionPendiente ? '<span class="etiqueta pendiente">Puntos por revisar</span>' : ''}`;

const notasClinicasHTML = (entrada) => {
  const notas = notasDe(entrada);
  return notas.length ? `<p class="ayuda">Revisión clínica (${esc(entrada.fecha)}):</p><ul class="motivos">${notas.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : '';
};

const motivosHTML = (it) =>
  it.motivosRevision.length ? `<ul class="motivos">${it.motivosRevision.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : '';

function itemHTML(it, nombre, todos, clinica) {
  const c = nombre.get(it.concepto);
  const consigna = it.consigna.tipo === 'pictograma' ? 'Pictograma' : 'Muestra';
  return `
    <article class="item">
      <header><strong class="codigo">${esc(it.codigo)}</strong> ${estadoHTML(it, todos)}</header>
      <div class="item-consigna">
        <img src="${esc(it.consigna.src)}" alt="" loading="lazy">
        <p>${consigna}: <strong>${esc(c.articulo)} ${esc(c.nombre)}</strong>${it.mitad ? `, mitad ${it.mitad}` : ''}<br>
           <span class="ayuda">Voz en AV: «${esc(it.consigna.texto)}»</span></p>
      </div>
      <ul class="item-opciones">
        ${it.opciones
          .map((o) => {
            const oc = nombre.get(o.concepto);
            return `<li class="${o.correcta ? 'correcta' : ''}">
              <img src="${esc(o.src)}" alt="" loading="lazy">
              <span>${esc(oc.nombre)}</span>
              <span class="item-ejemplar">ejemplar ${o.ejemplar}</span>
              ${o.correcta ? '<strong class="correcta-etiqueta">Correcta</strong>' : ''}
            </li>`;
          })
          .join('')}
      </ul>
      ${motivosHTML(it)}
      ${notasClinicasHTML(clinica)}
    </article>`;
}

// Tarjeta de un ítem de las actividades de uso posterior. Cada pantalla dice cómo se dibujan su
// consigna y sus opciones (consignaHTML y opcionHTML) y cómo se describen con palabras.
function itemPosteriorHTML(it, { mod, ficha, nombre, todos }) {
  const banda = ficha.bandas.find((b) => b.id === it.banda);
  const articulo = (id) => `${nombre.get(id).articulo} ${nombre.get(id).nombre}`;
  // En ACT-05 la consigna es un sonido y en ACT-15 la voz ya va en la descripción.
  const conVoz = ficha.modalidades.includes('AV') && it.consigna.texto && !['sonido', 'palabra'].includes(it.consigna.tipo);
  const voz = conVoz ? `<br><span class="ayuda">Voz en AV: «${esc(it.consigna.texto)}»</span>` : '';
  return `
    <article class="item">
      <header><strong class="codigo">${esc(it.codigo)}</strong> ${estadoHTML(it, todos)}</header>
      <div class="item-consigna item-consigna-${esc(it.consigna.tipo)}">
        <span class="item-estimulo">${mod.consignaHTML(it.consigna)}</span>
        <p>${esc(mod.consignaTexto(it, { ficha, banda, nombre: articulo }))}${voz}</p>
      </div>
      ${mod.escucharHTML?.(it) ?? ''}
      <ul class="item-opciones ${it.opciones.length > 4 ? 'muchas' : ''}">
        ${it.opciones
          .map(
            (o) => `<li class="${o.correcta ? 'correcta' : ''}">
              <span class="item-opcion">${mod.opcionHTML(o, { ficha })}</span>
              <span>${esc(mod.opcionTexto?.(o) ?? nombre.get(o.concepto).nombre)}</span>
              ${o.ejemplar ? `<span class="item-ejemplar">ejemplar ${o.ejemplar}</span>` : ''}
              ${o.correcta ? '<strong class="correcta-etiqueta">Correcta</strong>' : ''}
            </li>`,
          )
          .join('')}
      </ul>
      ${motivosHTML(it)}
    </article>`;
}

// Tarjeta de un ítem que su pantalla describe a su manera: un programa de premios, una serie de
// presentaciones, una secuencia o una escena.
function itemPropioHTML(it, { mod, ficha, nombre, todos }) {
  const banda = ficha.bandas.find((b) => b.id === it.banda);
  const articulo = (id) => `${nombre.get(id).articulo} ${nombre.get(id).nombre}`;
  return `
    <article class="item item-propio">
      <header><strong class="codigo">${esc(it.codigo)}</strong> ${estadoHTML(it, todos)}</header>
      ${mod.galeriaHTML(it, { ficha, banda, nombre: articulo })}
      ${motivosHTML(it)}
    </article>`;
}

function secuenciaHTML(it, pareja, todos) {
  return `
    <article class="item">
      <header><strong class="codigo">${esc(it.codigo)}</strong> <span class="meta">${esc(it.tipo)}</span> ${estadoHTML(it, todos)}</header>
      <ol class="secuencia">
        ${it.ensayos
          .map((e) => {
            const tarjeta = { forma: pareja[e.tarjeta.forma - 1].forma, color: pareja[e.tarjeta.color - 1].color };
            return `<li>
              <span class="cod">${esc(e.codigo.slice(-5))}</span>
              <span class="mini">${simboloSVG(e.regla, tarjeta.forma)}</span>
              <span class="mini tarjeta-mini">${figuraSVG(tarjeta.forma, tarjeta.color)}</span>
              <span class="mini-cajas">${pareja
                .map((c, k) => `<span class="mini caja-mini ${k + 1 === e.caja ? 'correcta' : ''}">${figuraSVG(c.forma, c.color)}</span>`)
                .join('')}</span>
              <span class="ayuda">por ${esc(e.regla)}, caja ${e.caja === 1 ? 'izquierda' : 'derecha'}</span>
            </li>`;
          })
          .join('')}
      </ol>
      ${motivosHTML(it)}
    </article>`;
}

// ---------- Calibración ----------

// Regla de 5 cm dibujada con --cm. El adulto la compara con una regla física y ajusta
// los px por centímetro; el valor se guarda solo en este dispositivo.
// volver (v6): de dónde venía la persona (la página del niño o su sesión); al guardar, un botón la regresa.
export function renderCalibracion(app, { estimated, saved, preview, save, reset, aptitud = null, volver = '#inicio' }) {
  let px = saved ?? estimated;
  // DISP-07 y DISP-08 (fase 4): la calibración es obligatoria para la pantalla del niño y la usa para
  // saber si el dispositivo es una tableta. Se confirma que se midió con algo físico.
  app.innerHTML = `
    <div class="adulto">
      ${navHTML('calibracion')}
      ${tituloHTML('Calibrar la pantalla', 'Una vez en cada tableta, y otra si cambias el zoom. Sin ella, la pantalla del niño no se abre.')}
      <p class="nb-info" data-cal-estado role="status"></p>
      <div class="panel">
        <ol class="cal-pasos">
          <li>Ten a la mano una <strong>regla</strong> o una <strong>tarjeta</strong> de tamaño estándar (bancaria, de transporte o credencial: 8,56 cm de ancho en todo el mundo).</li>
          <li>Apóyala sobre la pantalla, encima de la regla o del rectángulo de abajo.</li>
          <li>Mueve el ajuste hasta que coincidan: las marcas de 0 y 5 cm, o el ancho de la tarjeta.</li>
          <li>Marca la casilla de confirmación y toca «Guardar».</li>
        </ol>
        <div class="regla" role="img" aria-label="Regla de 5 centímetros">
          ${[0, 1, 2, 3, 4, 5].map((i) => `<span style="left: calc(var(--cm) * ${i})">${i}</span>`).join('')}
        </div>
        <div class="cal-tarjeta" role="img" aria-label="Rectángulo del tamaño de una tarjeta estándar, 8,56 por 5,4 centímetros (cm)"><span>8,56 cm</span></div>
        <p class="meta" data-tarjeta-no-cabe hidden>Con este ajuste la tarjeta ya no cabe en la pantalla: compara con la regla de 5 cm (centímetros) de arriba.</p>
        <label>Ajuste fino <input type="range" min="20" max="120" step="0.1" value="${px}" id="cm-ajuste"></label>
        <div class="acciones">
          <button type="button" data-paso="-0.1" aria-label="Restar 0.1 píxeles por centímetro">− 0.1</button>
          <button type="button" data-paso="0.1" aria-label="Sumar 0.1 píxeles por centímetro">+ 0.1</button>
        </div>
        <p class="meta" id="cm-valor"></p>
        <label class="casilla cal-confirmar"><input type="checkbox" id="cm-confirmo"> Comprobé con una regla o una tarjeta real que la medida coincide</label>
        <div class="acciones">
          <button type="button" class="primario" id="cm-guardar">Guardar</button>
          <button type="button" id="cm-estimado">Borrar la calibración</button>
        </div>
        <p class="meta" id="cm-estado" role="status"></p>
        <div class="acciones" data-cal-seguir hidden><a class="boton primario" href="#inicio">Seguir</a></div>
      </div>
      <details class="nb-panel">
        <summary>Tamaño mínimo de las opciones</summary>
        <p>Cada opción mide al menos 2 cm de lado y hay al menos 0.5 cm entre opciones. Con la pantalla calibrada, estos dos cuadros miden 2 cm y están separados por 0.5 cm.</p>
        <div class="muestra-minima"><span></span><span></span></div>
      </details>
    </div>`;

  const ajuste = app.querySelector('#cm-ajuste');
  const estado = app.querySelector('#cm-estado');
  const confirmo = app.querySelector('#cm-confirmo');
  const mostrarAptitud = () => {
    const nodo = app.querySelector('[data-cal-estado]');
    const a = aptitud?.();
    if (!a) {
      nodo.textContent = saved ? 'Hay una calibración guardada.' : 'Esta pantalla no está calibrada.';
      return;
    }
    const d = a.clasificacion.diagonalPulgadas;
    const diagonal = d ? ` Diagonal según la calibración: ${String(d).replace('.', ',')} pulgadas.` : '';
    nodo.dataset.apta = a.apta ? 'si' : 'no';
    nodo.textContent = a.apta ? `Calibrada. La pantalla del niño está disponible en este dispositivo.${diagonal}` : `${a.mensaje}${diagonal}`;
  };
  const show = () => {
    app.querySelector('#cm-valor').textContent =
      `${px.toFixed(1)} px (píxeles) por centímetro, valor estimado para este dispositivo: ${estimated.toFixed(1)}` + (saved ? ', hay un valor guardado' : '');
  };
  // Hallazgo de la revisión (DISP-21): con el ajuste al máximo la tarjeta salía de la pantalla. El
  // máximo es lo que deja caber la regla de 5 cm; si la tarjeta de 8,56 cm ya no cabe, se oculta y se
  // dice que se compare con la regla (nunca se compara con algo cortado).
  const tarjeta = app.querySelector('.cal-tarjeta');
  const ancho = () => tarjeta.parentElement.clientWidth || globalThis.innerWidth || 800;
  const ajustarLimites = () => {
    const max = limiteDelAjuste(ancho());
    ajuste.max = String(max);
    const cabe = px * TARJETA_CM <= ancho();
    tarjeta.hidden = !cabe;
    app.querySelector('[data-tarjeta-no-cabe]').hidden = cabe;
    return max;
  };
  const set = (v) => {
    px = Math.min(120, Math.max(20, Math.round(v * 10) / 10));
    px = Math.min(px, ajustarLimites()); // DISP-21: además, que la regla de 5 cm quepa en esta pantalla
    ajuste.value = px;
    preview(px);
    estado.textContent = '';
    confirmo.checked = false; // cada ajuste nuevo hay que volver a comprobarlo
    ajustarLimites();
    show();
  };
  globalThis.addEventListener?.('resize', () => app.contains(ajuste) && set(px));
  ajuste.oninput = () => set(Number(ajuste.value));
  for (const b of app.querySelectorAll('[data-paso]')) b.onclick = () => set(px + Number(b.dataset.paso));
  app.querySelector('#cm-guardar').onclick = () => {
    try {
      save(px, confirmo.checked);
    } catch (e) {
      estado.textContent = `No se guardó. ${e.message}`;
      estado.dataset.error = '';
      return;
    }
    delete estado.dataset.error;
    saved = px;
    show();
    mostrarAptitud();
    estado.textContent = 'Calibración guardada en este dispositivo.';
    const seguir = app.querySelector('[data-cal-seguir]');
    if (seguir) {
      seguir.hidden = false;
      seguir.querySelector('a').setAttribute('href', volver);
    }
  };
  app.querySelector('#cm-estimado').onclick = () => {
    reset();
    saved = null;
    set(estimated);
    mostrarAptitud();
    estado.textContent = 'Calibración borrada. La pantalla del niño queda bloqueada hasta calibrar de nuevo.';
  };
  ajustarLimites();
  show();
  mostrarAptitud();
}

// ---------- Créditos ----------

// Quién hizo el prototipo. Luis Nazariego Santome es el fundador y CEO de Neuro-BlueMinds, y
// José Miguel Fausto Tapia, cofundador y co-CEO. El rol es el que cada persona declaró en el
// documento de contribuciones del proyecto, y el rol secundario, el que sumó después; el aporte
// describe su trabajo en este repositorio.
export const FUNDADOR = 'Luis Nazariego Santome';
export const COFUNDADOR = 'José Miguel Fausto Tapia';
export const EQUIPO = [
  {
    nombre: 'Luis Nazariego Santome',
    rol: 'Fundador y CEO · líder de proyecto · calidad y verificación',
    aporte: 'Catálogo de actividades y fichas técnicas, motor de medición y registro, banco de ítems y revisión clínica.',
  },
  {
    nombre: 'José Miguel Fausto Tapia',
    rol: 'Cofundador y co-CEO · líder de proyecto · diseño de experiencia y accesibilidad',
    rolSecundario: 'Apoyo en el desarrollo de las actividades',
    aporte: 'Interfaz del terapeuta y del niño, marca AutiPal en la aplicación, diseño de los dibujos del banco de imágenes, página de producto y prototipos de las actividades de uso posterior y de investigación.',
  },
];

export function renderCreditos(app, { conceptos }) {
  app.innerHTML = `
    <div class="adulto">
      ${navHTML('creditos')}
      ${tituloHTML('Créditos y licencias', 'Origen y licencia de la marca, los pictogramas, las imágenes y la aplicación.')}
      <section class="panel">
        <h2>Equipo</h2>
        <p><span class="nombre-marca">AutiPal</span> es un proyecto de Neuro-BlueMinds, que fundó ${esc(FUNDADOR)} (fundador y CEO) junto con ${esc(COFUNDADOR)} (cofundador y co-CEO). Este prototipo lo hicieron:</p>
        <dl class="equipo">
          ${EQUIPO.map((p) => `
          <div>
            <dt>${esc(p.nombre)}</dt>
            <dd class="equipo-rol">${esc(p.rol)}</dd>
            ${p.rolSecundario ? `<dd class="equipo-rol">Rol secundario: ${esc(p.rolSecundario.charAt(0).toLowerCase() + p.rolSecundario.slice(1))}</dd>` : ''}
            <dd>${esc(p.aporte)}</dd>
          </div>`).join('')}
        </dl>
      </section>
      <section class="panel">
        <h2>Marca</h2>
        <picture class="logotipo">
          <source srcset="assets/marca/logotipo-invertido.svg" media="(prefers-color-scheme: dark)">
          <img src="assets/marca/logotipo.svg" alt="AutiPal" width="174" height="48">
        </picture>
        <p class="lema">Amabilidad para cada mente</p>
        <p><span class="nombre-marca">AutiPal</span> es la aplicación de Neuro-BlueMinds. El isotipo, el logotipo y el Manual de marca de <span class="nombre-marca">AutiPal</span> son propiedad de Neuro-BlueMinds. Todos los derechos reservados.</p>
        <p>Las tipografías del Manual de marca son Roca Two, en los títulos, y More Sugar, en el logotipo y en el nombre <span class="nombre-marca">AutiPal</span>. En este prototipo se usan solo para pruebas y no vienen en el repositorio; antes de vender la aplicación se compran sus licencias comerciales. El texto de las pantallas del adulto usa Atkinson Hyperlegible, del Braille Institute of America, elegida porque distingue I, l, 1, O y 0 en los códigos (<a href="assets/fonts/OFL-atkinson-hyperlegible.txt">licencia SIL Open Font License 1.1</a>). Noto Sans y Noto Serif, de The Noto Project Authors, quedan como respaldo, con la misma licencia (<a href="assets/fonts/OFL.txt">texto de la licencia</a>). Ninguna tipografía se carga de un servidor externo.</p>
      </section>
      <section class="panel">
        <h2>Pictogramas</h2>
        <p>Los ${conceptos.length + 1} pictogramas de <span class="nombre-marca">AutiPal</span> son dibujos propios de Neuro-BlueMinds, hechos para esta aplicación con un mismo estilo: contorno oscuro, colores planos, fondo blanco y sin texto. No dependen de ningún banco externo. Todos los derechos reservados.</p>
        <p data-pictogramas-propios>Están en revisión: los especialistas del proyecto comprueban que cada uno se reconozca y coincida con las fotografías de su concepto antes de usarlos con niños en un estudio.</p>
      </section>
      <section class="panel">
        <h2>Imágenes y audio</h2>
        <p>Las imágenes de los ejemplares 1 y 2 son dibujos provisionales hechos con IA (estado «propuesta») y las del ejemplar 3 son marcadores; se reemplazarán por fotografías con licencia y revisión clínica, y en modo de estudio no se usan con niños. Mientras no haya archivos de audio, las consignas usan la voz del navegador. El origen y la licencia de cada archivo están en <a href="items/licencias.csv">items/licencias.csv</a>.</p>
        <p>Las escenas de «Oración e imagen» se dibujan con código, con recortes que están en <code>assets/escenas</code>. Los sonidos de «Sonido e imagen» son grabaciones de <a href="https://freesound.org">Freesound</a> incluidas en el conjunto ESC-50 (Karol J. Piczak, 2015), recortadas y con volumen normalizado; autor, enlace y licencia de cada una están en <a href="items/licencias.csv">items/licencias.csv</a>.</p>
        <p data-credito-cc-by>Casi todas son CC0. Una lleva licencia Creative Commons Atribución 3.0 (CC BY 3.0) y pide citarla: «sonido-pajaro-2», grabación «1-38560-A-14» de <a href="http://www.freesound.org/people/digifishmusic/sounds/38560/">digifishmusic en Freesound</a>, recortada y con volumen normalizado.</p>
      </section>
      <section class="panel">
        <h2>Aplicación</h2>
        <p>© 2026 Luis Nazariego Santome y equipo Neuro-BlueMinds. Todos los derechos reservados.</p>
        <p>Incluye el código, las fichas técnicas, el banco de ítems, los pictogramas y las figuras de la actividad «Cambia la regla».</p>
        <p>Los íconos de las pantallas del adulto son de Phosphor Icons (© 2023 Phosphor Icons), con licencia MIT.</p>
      </section>
    </div>`;
}
