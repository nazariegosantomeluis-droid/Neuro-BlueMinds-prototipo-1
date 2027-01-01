// Inicio del terapeuta (v6): la lista de sus niños y, debajo, lo que falta hacer. Lógica pura: app.js reúne
// los datos de la tableta y aquí se decide qué está pendiente y cómo se muestra.
import { esc } from './html.js';
import { invitacionHTML } from './recorrido.js';

const fecha = (iso) => {
  const t = Date.parse(iso ?? '');
  return Number.isFinite(t) ? new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : 'sin fecha';
};

// Lo que una persona debería atender, en orden de prioridad. Cada pendiente dice qué hacer y dónde.
// datos: { sesiones, ninos, salidaAviso, persistente, calibrada, pantallaNino, entorno, escenario, estudio }
// pantallaNino: resultado de aptitudPantallaNino (DISP-07 y DISP-08), si se conoce.
export function pendientesDe({ sesiones = [], ninos = [], salidaAviso = null, persistente = null, calibrada = true, pantallaNino = null, entorno = 'publicacion', escenario = '', estudio = false }) {
  const p = [];
  const sinRegistros = sesiones.filter((s) => s.registros_completos === false);
  if (sinRegistros.length) p.push({ tono: 'atencion', titulo: `${sinRegistros.length === 1 ? 'Una sesión' : `${sinRegistros.length} sesiones`} sin los registros del terapeuta`, detalle: 'Participación, eventos y observaciones de cierre. Sin ellos la sesión queda incompleta.', enlace: '#sesiones', accion: 'Completar' });
  if (salidaAviso) p.push({ tono: 'atencion', titulo: `${salidaAviso.dias} días sin exportar datos de niños`, detalle: 'Exporta un lote cifrado y entrégalo al investigador responsable.', enlace: '#ajustes?seccion=datos', accion: 'Exportar' });
  const suspendidos = ninos.filter((n) => n.consentimiento === 'suspendido');
  if (suspendidos.length) p.push({ tono: 'neutro', titulo: `${suspendidos.length === 1 ? 'Un niño' : `${suspendidos.length} niños`} con el consentimiento suspendido`, detalle: 'No se pueden iniciar sesiones con ellos hasta reactivarlo.', enlace: '#ninos', accion: 'Revisar' });
  if (persistente === false && !estudio) p.push({ tono: 'neutro', titulo: 'El navegador podría borrar los datos si le falta espacio', detalle: 'Instalar la aplicación suele evitarlo. Mientras tanto, exporta seguido.', enlace: '#ajustes?seccion=datos', accion: 'Ver datos' });
  if (!calibrada) p.push({ tono: 'atencion', titulo: 'Pantalla sin calibrar', detalle: 'La pantalla del niño no se abre hasta calibrar esta pantalla con una regla o una tarjeta (un minuto). Los tamaños en centímetros no se suponen.', enlace: '#calibracion', accion: 'Calibrar' });
  else if (pantallaNino && !pantallaNino.apta) p.push({ tono: 'bloqueo', titulo: pantallaNino.clasificacion?.clase === 'telefono' ? 'La pantalla del niño no se usa en teléfonos' : 'La pantalla del niño no está disponible aquí', detalle: pantallaNino.clasificacion?.clase === 'telefono' ? `${pantallaNino.clasificacion.motivo} El espacio del adulto sigue disponible.` : pantallaNino.mensaje, enlace: '#calibracion', accion: 'Ver calibración' });
  if (entorno === 'revision' && !escenario) p.push({ tono: 'neutro', titulo: 'Todavía no cargaste un escenario ficticio', detalle: 'Elige uno abajo, en «Escenarios para la revisión».', enlace: '#inicio?ir=escenarios', accion: 'Elegir' });
  return p;
}

// Las sesiones más recientes, sin datos que identifiquen: fecha, participante por su etiqueta y ensayos.
export function recientesDe(sesiones = [], { etiqueta = (s) => s.codigo_nino ?? 'demostración', n = 4 } = {}) {
  return [...sesiones]
    .sort((a, b) => (Date.parse(b.inicio ?? '') || 0) - (Date.parse(a.inicio ?? '') || 0))
    .slice(0, n)
    .map((s) => ({ id: s.sesion_id, fecha: fecha(s.inicio), quien: etiqueta(s), ensayos: s.ensayos ?? 0, pendiente: s.registros_completos === false }));
}

// datos: { modo, entorno, ninos, sesiones, pendientes, recientes, planHref, persistente }
// Ruta de un niño (lote L4): pasos con icono, texto y aria-current="step"; nunca solo color.
const MARCA_HECHO = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export function rutaHTML(ruta) {
  const actual = ruta.pasos.find((p) => p.estado === 'actual');
  // tabindex: si los pasos no caben, la ruta se desplaza de lado y debe poder hacerlo el teclado.
  return `<ol class="nb-ruta" tabindex="0" aria-label="Ruta: ${actual ? `paso actual, ${esc(actual.nombre)}` : 'todos los pasos hechos'}">${ruta.pasos
    .map((p) => `<li data-paso="${esc(p.id)}" data-estado="${p.estado}"${p.estado === 'actual' ? ' aria-current="step"' : ''}><span class="nb-ruta-punto">${p.estado === 'hecho' ? MARCA_HECHO : ''}</span><span class="nb-ruta-nombre">${esc(p.nombre)}${p.estado === 'hecho' ? '<span class="visualmente-oculto"> (hecho)</span>' : ''}</span></li>`)
    .join('')}</ol>`;
}

// v9 (docs/design/redesign/v9-una-hoja.md): los niños SON el inicio. Cada uno es un campo de su color, con su
// figura dentro de la carátula de su última sesión y su nombre; tocarlo abre su página. Siempre están en el
// mismo orden, por nombre: nadie cambia de lugar de un día a otro. Con cinco o menos se ven todos, y es más
// grande quien tiene algo por completar o, si nadie, quien vino más recientemente. Con más de cinco se ven cinco
// a la vez y los demás se alcanzan arrastrando, con los botones o en la lista.
// filas: [{ codigo, nombre, color, caratulaHTML, ultima, sigue, falta, ejemplo }]; caratulaHTML ya viene escapado.
export const NINOS_A_LA_VISTA = 5;
export const ordenarNinos = (filas = []) => [...filas].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.codigo.localeCompare(b.codigo));
export function destacadoDe(filas = []) {
  return [...filas].sort((a, b) => Number(Boolean(b.falta)) - Number(Boolean(a.falta)) || String(b.ultima ?? '').localeCompare(String(a.ultima ?? '')))[0]?.codigo ?? null;
}
const diceNino = (n) => n.falta || n.sigue || (n.ultima ? `Última sesión el ${fecha(n.ultima)}` : 'Primera sesión');
export const filaNinoHTML = (n, { destacado = false } = {}) => `<li${destacado ? ' data-destacado' : ''}><a class="nb-nino-campo" href="#perfil?nino=${encodeURIComponent(n.codigo)}" data-fila-nino="${esc(n.codigo)}" data-color-nino="${esc(n.color ?? '')}" data-viaja-de="${esc(n.codigo)}" draggable="false">
        <span class="nb-campo-fondo" data-viaja="campo"></span>
        ${n.caratulaHTML ?? ''}
        <span class="nb-nino-texto"><strong data-viaja="nombre">${esc(n.nombre)}</strong><span data-dice${n.falta ? ' class="nb-falta"' : ''}>${esc(diceNino(n))}</span>${n.ejemplo ? '<span class="nb-nino-ejemplo">Niño de ejemplo</span>' : ''}</span>
      </a></li>`;

// La misma lista en renglones, con filtro: para encontrar a alguien entre muchos sin arrastrar.
export function listaNinosHTML(ninos) {
  return `<section class="nb-lista-ninos" data-ver-lista>
      <header><h1>Niños</h1><a class="boton" href="#inicio?ver=campos" data-ver-campos>Ver en grande</a></header>
      <label class="ayuda-buscar"><span>Buscar por nombre</span><input type="search" autocomplete="off" data-filtrar-ninos></label>
      <p class="meta" role="status" data-filtrados>${ninos.length} niños</p>
      <ul class="nb-filas" data-lista-ninos data-cuantos="lista">${ninos.map((n) => `<li data-nino-lista="${esc(n.nombre)}"><a class="nb-fila" href="#perfil?nino=${encodeURIComponent(n.codigo)}" data-fila-nino="${esc(n.codigo)}"><span class="nb-lista-figura" data-color-nino="${esc(n.color ?? '')}">${n.figuraHTML ?? ''}</span><span class="nb-fila-texto"><strong>${esc(n.nombre)}</strong><span>${esc(n.falta ? n.sigue || '' : diceNino(n))}</span></span>${n.falta ? `<span class="nb-fila-valor nb-falta">${esc(n.falta)}</span>` : n.ejemplo ? '<span class="nb-fila-valor">De ejemplo</span>' : ''}</a></li>`).join('')}</ul>
    </section>`;
}
export function enlazarListaNinos(raiz) {
  const campo = raiz.querySelector('[data-filtrar-ninos]');
  const llano = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  campo?.addEventListener('input', () => {
    const q = llano(campo.value.trim());
    let n = 0;
    for (const li of raiz.querySelectorAll('[data-nino-lista]')) n += !(li.hidden = !llano(li.dataset.ninoLista).includes(q));
    raiz.querySelector('[data-filtrados]').textContent = n ? `${n} ${n === 1 ? 'niño' : 'niños'}` : 'Ningún niño con ese nombre.';
  });
}

export function centroHTML({ entorno = 'publicacion', lista = [], pendientes = [], primeros = null, vaciaHTML = '', enLista = false }) {
  const revision = entorno === 'revision';
  const estudio = Boolean(primeros?.estudio);
  const clinico = Boolean(primeros?.clinico);
  const ejemplo = lista.some((n) => n.ejemplo);
  const crear = `<button type="button" ${lista.length ? '' : 'class="primario" '}data-primeros-nino>${revision ? 'Cargar un niño ficticio' : 'Probar con un niño de ejemplo'}</button>`;
  const pasos = primeros && lista.length ? primerosPasosHTML(primeros) : '';
  // La calibración ya está en «Para la primera sesión»: no se repite entre los pendientes.
  const porHacer = pendientes.filter((p) => !(pasos && p.enlace === '#calibracion'));
  const ninos = ordenarNinos(lista);
  const muchos = ninos.length > NINOS_A_LA_VISTA;
  const destacado = muchos ? null : destacadoDe(ninos);
  const accion = estudio ? '' : clinico && !revision ? `<a class="boton${lista.length ? '' : ' primario'}" href="#ninos?ir=inscribir">Agregar niño</a>` : lista.length && !ejemplo ? crear : '';
  // Arrastrar nunca es la única manera: están los botones y la lista (WCAG 2.5.7).
  const mover = muchos
    ? `<div class="nb-mover" data-mover-ninos><button type="button" data-mover="-1" disabled>Anteriores</button><span role="status" data-cuales>1 a ${NINOS_A_LA_VISTA} de ${ninos.length}</span><button type="button" data-mover="1">Siguientes</button><a class="nb-enlace" href="#inicio?ver=lista">Ver en lista</a></div>`
    : '';
  if (enLista && lista.length) return `${listaNinosHTML(ninos)}<div class="nb-bajo-ninos" data-centro-acciones>${accion}</div>`;
  return `
    <h1 class="visualmente-oculto">Niños</h1>
    ${
      lista.length
        ? `<ul class="nb-ninos" data-lista-ninos data-cuantos="${muchos ? 'muchos' : ninos.length}"${muchos ? ' tabindex="0" aria-label="Niños. Se desplaza de lado"' : ''}>${ninos.map((n) => filaNinoHTML(n, { destacado: n.codigo === destacado })).join('')}</ul>`
        : `<div class="nb-bienvenida" data-sin-ninos-inicio>
             ${vaciaHTML}
             <div>
             <p><strong>Aquí verás a los niños con los que trabajas.</strong></p>
             <p>${estudio ? 'La lista llega con la configuración firmada del estudio.' : 'Empieza con uno de ejemplo: trae 12 sesiones inventadas y puedes probar todo sin riesgo.'}</p>
             ${estudio || (clinico && !revision) ? '' : `<div class="acciones">${crear}</div>`}
             <p class="meta" role="status" data-primeros-estado></p>
             </div>
           </div>`
    }
    <div class="nb-bajo-ninos" data-centro-acciones>${mover}${porHacer.length ? `<a class="nb-enlace nb-falta" href="#pendientes-titulo" data-ir-pendientes>Por hacer: ${porHacer.length}</a>` : ''}${accion}</div>
    ${invitacionHTML()}
    ${pasos}
    ${
      porHacer.length
        ? `<section class="nb-seccion" aria-labelledby="pendientes-titulo" data-pendientes>
             <header><h2 id="pendientes-titulo" tabindex="-1">Por hacer</h2></header>
             <ul class="nb-filas">${porHacer.map((p) => `<li><a class="nb-fila" href="${esc(p.enlace)}"><span class="nb-fila-texto"><strong>${esc(p.titulo)}</strong><span>${esc(p.detalle)}</span></span><span class="nb-fila-valor">${esc(p.accion)}</span></a></li>`).join('')}</ul>
           </section>`
        : ''
    }`;
}

// Fase 1 (lote 1.1, TAB-01): primeros pasos hasta la primera sesión. Se marcan solos con lo que ya
// hay en la tableta y desaparecen cuando están hechos. Cada paso pendiente trae su acción; el primero
// pendiente queda marcado como el siguiente. No aparecen en el modo de estudio (la tableta llega
// preparada por el investigador).
export function primerosPasosDe({ entorno = 'publicacion', estudio = false, clinico = false, calibrada = false, conNino = false, conPlan = false, planHref = '#ninos' } = {}) {
  if (estudio) return [];
  const revision = entorno === 'revision';
  const pasos = [
    {
      id: 'nino',
      titulo: revision ? 'Cargar un niño ficticio' : clinico ? 'Inscribir al primer niño' : 'Crear un niño ficticio',
      detalle: revision ? 'Un escenario inventado, con sesiones ya hechas, para recorrer todo el flujo.' : clinico ? 'Solo su edad, su ícono y un código seudónimo.' : 'El niño de demostración, con 12 sesiones ya hechas, para ver el flujo completo.',
      hecho: conNino,
      accion: clinico && !revision ? { href: '#ninos', texto: 'Ir a Niños' } : { boton: 'data-primeros-nino', texto: revision ? 'Cargar y abrir su perfil' : 'Crear y abrir su perfil' },
    },
    { id: 'plan', titulo: 'Elegir un objetivo', detalle: 'Qué habilidad van a trabajar y con qué actividades.', hecho: conPlan, accion: conNino ? { href: planHref, texto: 'Abrir su plan' } : null },
    { id: 'calibrar', titulo: 'Calibrar la pantalla', detalle: 'Un minuto con una regla o una tarjeta. Sin esto no se abre la pantalla del niño.', hecho: calibrada, accion: { href: '#calibracion', texto: 'Calibrar' } },
  ];
  const siguiente = pasos.find((p) => !p.hecho);
  return pasos.map((p) => ({ ...p, estado: p.hecho ? 'hecho' : p === siguiente ? 'actual' : 'pendiente' }));
}

export function primerosPasosHTML(datos = {}) {
  const pasos = primerosPasosDe(datos);
  if (!pasos.length || pasos.every((p) => p.hecho)) return '';
  const hechos = pasos.filter((p) => p.hecho).length;
  const accion = (a, actual) => (!a ? '' : a.boton ? `<button type="button" class="${actual ? 'primario' : ''}" ${a.boton}>${esc(a.texto)}</button>` : `<a class="boton${actual ? ' primario' : ''}" href="${esc(a.href)}">${esc(a.texto)}</a>`);
  return `<section class="nb-seccion nb-primeros" aria-labelledby="primeros-titulo" data-primeros-pasos>
      <header><h2 id="primeros-titulo">Para la primera sesión</h2><span class="meta">${hechos} de ${pasos.length} hechos</span></header>
      <ol class="nb-primeros-lista">${pasos
        .map((p, k) => `<li data-primer-paso="${p.id}" data-estado="${p.estado}"${p.estado === 'actual' ? ' aria-current="step"' : ''}>
          <span class="nb-primeros-numero" aria-hidden="true">${p.hecho ? MARCA_HECHO : k + 1}</span>
          <span class="nb-primeros-texto"><strong>${esc(p.titulo)}</strong>${p.hecho ? '<span class="nb-tono" data-tono="ok">Hecho</span>' : ''}<span class="meta">${esc(p.detalle)}</span></span>
          ${p.hecho ? '' : accion(p.accion, p.estado === 'actual')}
        </li>`)
        .join('')}</ol>
      <p class="meta" role="status" data-primeros-estado></p>
    </section>`;
}
