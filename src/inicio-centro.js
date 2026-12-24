// Centro de orientación del inicio (fase 3). Lógica pura: app.js reúne los datos de la tableta y
// aquí se decide qué está pendiente y cómo se muestra. Sin saturar: tres datos de estado, lo pendiente
// (solo si hay algo), la actividad reciente (cuatro sesiones) y seis accesos.
import { vacioHTML } from './diseno/vacio.js';
import { esc } from './html.js';
import { NOMBRE_MODO } from './modo-uso.js';
import { icono } from './diseno/iconos.js';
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

// Franja «Rutas de los niños» (lote L4). rutas: [{ etiqueta, iconoHTML, ruta }]; ya escapado lo que haga falta.
export function rutasHTML(rutas = [], { total = rutas.length } = {}) {
  if (!rutas.length) return '';
  return `<section class="nb-seccion" aria-labelledby="rutas-titulo" data-rutas>
      <header><h2 id="rutas-titulo">Rutas de los niños</h2>${total > rutas.length ? `<a class="nb-enlace" href="#ninos">Ver los ${total}</a>` : ''}</header>
      <p class="ayuda">Dónde va el trabajo con cada niño. No es un orden de desarrollo: el siguiente paso se puede saltar.</p>
      <ul class="nb-rutas">${rutas
        .map((r) => `<li class="nb-ruta-fila" data-ruta-nino="${esc(r.ruta.codigo)}">
          <div class="nb-ruta-nino">${r.iconoHTML ?? ''}<strong>${esc(r.etiqueta)}</strong></div>
          ${rutaHTML(r.ruta)}
          <a class="boton" href="${esc(r.ruta.siguiente.href)}" data-siguiente-paso>${esc(r.ruta.siguiente.texto)}</a>
        </li>`)
        .join('')}</ul>
    </section>`;
}

// Franja «Todas las actividades» (lote L4): las del catálogo y los prototipos, con su estado.
export function actividadesFranjaHTML(actividades = []) {
  if (!actividades.length) return '';
  return `<section class="nb-seccion" aria-labelledby="todas-actividades-titulo" data-todas-actividades>
      <header><h2 id="todas-actividades-titulo">Todas las actividades</h2><a class="nb-enlace" href="#galeria">Abrir Actividades</a></header>
      <ul class="nb-franja">${actividades
        .map((a) => `<li><a href="${esc(a.href)}" class="nb-chip-actividad" data-actividad-franja="${esc(a.id)}"><strong>${esc(a.id)}</strong> ${esc(a.nombre)}${a.estado ? ` <span class="nb-tono" data-tono="atencion">${esc(a.estado)}</span>` : ''}</a></li>`)
        .join('')}</ul>
    </section>`;
}

export function centroHTML({ modo = 'prototipo', entorno = 'publicacion', ninos = 0, sesiones = 0, pendientes = [], recientes = [], planHref = '#ninos', rutas = [], totalRutas = rutas.length, actividades = [], primeros = null }) {
  const estado = [
    ['Modo de uso', NOMBRE_MODO[modo] ?? modo],
    ['Niños', ninos ? String(ninos) : 'ninguno'],
    ['Sesiones guardadas', String(sesiones)],
  ];
  const accesos = [
    ['#inicio?ir=nueva-sesion', 'cubo', 'Nueva sesión', 'Prepara un bloque o la sesión de un niño.'],
    ['#ninos', 'lista', 'Niños', 'Padrón, consentimiento y fase.'],
    [planHref, 'plan', 'Plan de aprendizaje', 'Perfil, mapa, recomendaciones y evolución.'],
    ['#galeria', 'biblioteca', 'Actividades', 'Biblioteca educativa con su estado de revisión.'],
    ['#biblioteca', 'recurso', 'Recursos y variantes', 'Materiales con licencia y prototipos.'],
    ['#modelos', 'evolucion', 'Modelos', 'Qué calcula cada modelo y qué no puede concluir.'],
  ];
  return `
    <header class="nb-cabecera nb-cabecera-pagina">
      <p class="nb-supra">${entorno === 'revision' ? 'Entorno de revisión · datos ficticios' : 'Centro de orientación'}</p>
      <h1>Inicio</h1>
      <p class="nb-descripcion">Qué hay en esta tableta, qué falta atender y por dónde seguir.</p>
      <div class="acciones nb-cabecera-acciones" data-centro-acciones><a class="boton primario" href="#inicio?ir=nueva-sesion">${icono('cubo')}Preparar una sesión</a><a class="boton" href="#ninos">${icono('lista')}Niños inscritos</a></div>
    </header>
    ${invitacionHTML()}
    <div class="nb-centro">
    <div class="nb-centro-principal">
    ${primeros ? primerosPasosHTML(primeros) : ''}
    ${rutasHTML(rutas, { total: totalRutas })}
    ${
      pendientes.length
        ? `<section class="nb-seccion" aria-labelledby="pendientes-titulo" data-pendientes>
             <header><h2 id="pendientes-titulo">Pendiente</h2></header>
             <ul class="nb-lista">${pendientes
               .map((p) => `<li><span class="nb-lista-titulo">${p.tono === 'atencion' ? '<span class="nb-tono" data-tono="atencion">Atender</span> ' : ''}${esc(p.titulo)}</span><span class="meta">${esc(p.detalle)}</span><a class="boton nb-lista-accion" href="${esc(p.enlace)}">${esc(p.accion)}</a></li>`)
               .join('')}</ul>
           </section>`
        : '<p class="nb-info" data-sin-pendientes>No hay nada pendiente en esta tableta.</p>'
    }
    </div>
    <div class="nb-centro-lateral">
    <dl class="nb-kpis nb-kpis-lateral" data-centro-estado>
      ${estado.map(([k, v]) => `<div class="nb-kpi"><dt class="nb-kpi-etiqueta">${esc(k)}</dt><dd class="nb-kpi-valor">${esc(v)}</dd></div>`).join('')}
    </dl>
    <section class="nb-seccion" aria-labelledby="recientes-titulo" data-recientes>
      <header><h2 id="recientes-titulo">Actividad reciente</h2>${recientes.length ? '<a class="nb-enlace" href="#sesiones">Todas las sesiones</a>' : ''}</header>
      ${
        recientes.length
          ? `<ul class="nb-lista">${recientes
              .map((r) => `<li><span class="nb-lista-titulo">${esc(r.fecha)} · ${esc(r.quien)}</span><span class="meta">Sesión ${esc(r.id)} · ${r.ensayos} ensayos${r.pendiente ? ' · <span class="nb-tono" data-tono="atencion">faltan registros</span>' : ''}</span></li>`)
              .join('')}</ul>`
          : vacioHTML({ icono: 'calendario', titulo: 'Todavía no hay sesiones.', texto: 'Las cuatro más recientes aparecerán aquí, con su fecha, el niño y sus ensayos.', boceto: 'lista', acciones: [{ href: '#inicio?ir=nueva-sesion', texto: 'Preparar una sesión' }] })
      }
    </section>
    </div>
    </div>
    ${actividadesFranjaHTML(actividades)}
    <section class="nb-seccion" aria-labelledby="accesos-titulo">
      <header><h2 id="accesos-titulo">Ir a</h2></header>
      <ul class="nb-mosaico" data-accesos>${accesos.map(([href, ic, t, d]) => `<li><a class="nb-tesela" href="${esc(href)}">${icono(ic)}<strong>${esc(t)}</strong><span>${esc(d)}</span></a></li>`).join('')}</ul>
    </section>`;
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
    { id: 'plan', titulo: 'Elegir un objetivo en su plan', detalle: 'En el plan de aprendizaje: qué habilidad trabajar, con qué actividades y cómo se sabrá que se logró.', hecho: conPlan, accion: conNino ? { href: planHref, texto: 'Abrir su plan' } : null },
    { id: 'calibrar', titulo: 'Calibrar la pantalla', detalle: 'Un minuto con una regla o una tarjeta. Sin calibrar no se abre la pantalla del niño.', hecho: calibrada, accion: { href: '#calibracion', texto: 'Calibrar' } },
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
      <header><h2 id="primeros-titulo">Primeros pasos</h2><span class="meta">${hechos} de ${pasos.length} hechos</span></header>
      <p class="ayuda">Lo necesario para llegar a la primera sesión. Se marcan solos y este recuadro desaparece al terminar.</p>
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

// Recorrido de una sesión (fase 3). aqui: los pasos que se hacen en esta pantalla.
export const PASOS_SESION = Object.freeze(['Perfil', 'Objetivo', 'Actividad', 'Adaptaciones', 'Ejecución', 'Registro', 'Revisión', 'Cierre']);
export const pasosHTML = (aqui = []) => `<ol class="nb-pasos" aria-label="Recorrido de una sesión">${PASOS_SESION.map((p, k) => `<li${aqui.includes(k) ? ' data-paso="aqui"' : ''}>${esc(p)}</li>`).join('')}</ol>`;
