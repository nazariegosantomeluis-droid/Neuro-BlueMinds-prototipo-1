// Perfil del niño (etapa 3, lote L5; docs/propuesta/propuesta.md, A.4). Lógica pura y HTML, sin DOM.
//
// Seis pestañas: Ruta · Plan · Evolución · Mapa · Modelos · Consentimiento. No hay un renderizador nuevo
// para cada una: las pantallas que ya existían (Plan de aprendizaje, Panel, Modelos del niño, Modo
// clínico) quedan DENTRO del perfil porque todas dibujan la misma cabecera, con la misma ruta y las mismas
// pestañas. Así las direcciones antiguas siguen funcionando y nada se duplica. Solo Ruta y Consentimiento
// son vistas nuevas (#perfil).
//
// Las pestañas son enlaces que cambian de dirección, así que van en un <nav> con aria-current="page"
// (no role=tablist, que es para paneles en la misma página).
//
// En el modo de estudio el motor está apagado (Plan, Mapa y Modelos no se usan) y el modo clínico
// tampoco: quedan Ruta, Evolución (el Panel) y Consentimiento.
import { esc } from './html.js';
import { rutaHTML } from './inicio-centro.js';

const c = (codigo) => encodeURIComponent(codigo);
const apr = (vista) => (codigo) => `#aprendizaje?nino=${c(codigo)}&vista=${vista}`;

// Cada sección: [id, nombre, href(codigo), condiciones]. motor: solo fuera del estudio.
export const PESTANAS_NINO = Object.freeze([
  {
    id: 'ruta',
    nombre: 'Ruta',
    secciones: [
      { id: 'ruta', nombre: 'Ruta', href: (k) => `#perfil?nino=${c(k)}` },
      { id: 'resumen', nombre: 'Perfil de aprendizaje', href: apr('resumen'), motor: true },
      { id: 'recomendaciones', nombre: 'Recomendaciones', href: apr('recomendaciones'), motor: true },
      { id: 'decisiones', nombre: 'Decisiones', href: apr('decisiones'), motor: true },
    ],
  },
  {
    id: 'plan',
    nombre: 'Plan',
    secciones: [
      { id: 'plan', nombre: 'Objetivos y plan', href: apr('plan'), motor: true },
      { id: 'contexto', nombre: 'Contexto', href: apr('contexto'), motor: true },
      { id: 'generalizacion', nombre: 'Lo uso en mi día', href: apr('generalizacion'), motor: true },
      { id: 'familia', nombre: 'Para la familia', href: apr('familia'), motor: true },
    ],
  },
  {
    id: 'evolucion',
    nombre: 'Evolución',
    secciones: [
      { id: 'panel', nombre: 'Panel longitudinal', href: (k) => `#panel?nino=${c(k)}` },
      { id: 'evolucion', nombre: 'Por periodo', href: apr('evolucion'), motor: true },
      { id: 'informe', nombre: 'Informe', href: apr('informe'), motor: true },
      { id: 'clinico', nombre: 'N-de-1 y apoyo', href: (k) => `#clinico?nino=${c(k)}`, motor: true },
    ],
  },
  {
    id: 'mapa',
    nombre: 'Mapa',
    secciones: [
      { id: 'mapa', nombre: 'Mapa de habilidades', href: apr('mapa'), motor: true },
      { id: 'habilidades', nombre: 'Lista', href: apr('habilidades'), motor: true },
    ],
  },
  {
    id: 'modelos',
    nombre: 'Modelos',
    secciones: [
      { id: 'modelos', nombre: 'Modelos del niño', href: (k) => `#modelos?nino=${c(k)}`, motor: true },
      { id: 'asistente', nombre: 'Asistente IA', href: apr('asistente'), motor: true },
    ],
  },
  {
    id: 'consentimiento',
    nombre: 'Consentimiento',
    secciones: [{ id: 'consentimiento', nombre: 'Consentimiento', href: (k) => `#perfil?nino=${c(k)}&vista=consentimiento` }],
  },
]);

// Pestañas y secciones disponibles en este modo.
export function pestanasDisponibles({ estudio = false } = {}) {
  return PESTANAS_NINO.map((p) => ({ ...p, secciones: p.secciones.filter((s) => !(estudio && s.motor)) })).filter((p) => p.secciones.length);
}

// ¿En qué pestaña y sección está una dirección? ruta: 'perfil' | 'aprendizaje' | 'panel' | 'modelos' | 'clinico'.
export function ubicacionEnPerfil(ruta, vista = null) {
  const seccion =
    ruta === 'perfil' ? (vista === 'consentimiento' ? 'consentimiento' : 'ruta')
    : ruta === 'aprendizaje' ? vista || 'resumen'
    : ruta;
  const pestana = PESTANAS_NINO.find((p) => p.secciones.some((s) => s.id === seccion));
  return pestana ? { pestana: pestana.id, seccion } : null;
}

// Cabecera común del perfil: quién es (solo el código y el icono), dónde va su ruta, las pestañas y,
// si la pestaña tiene más de una, sus secciones. etiqueta e iconoHTML llegan ya preparados.
export function cabeceraNinoHTML({ codigo, etiqueta, iconoHTML = '', ruta = null, ubicacion, estudio = false }) {
  const pestanas = pestanasDisponibles({ estudio });
  const activa = pestanas.find((p) => p.id === ubicacion?.pestana) ?? null;
  const pestanasHTML = pestanas
    .map((p) => `<a href="${esc(p.secciones[0].href(codigo))}" data-pestana-nino="${p.id}"${p.id === activa?.id ? ' aria-current="page"' : ''}>${esc(p.nombre)}</a>`)
    .join('');
  const secciones =
    activa && activa.secciones.length > 1
      ? `<nav class="nb-subpestanas" aria-label="${esc(activa.nombre)}: secciones">${activa.secciones
          .map((s) => `<a href="${esc(s.href(codigo))}" data-seccion-nino="${s.id}"${s.id === ubicacion.seccion ? ' aria-current="page"' : ''}>${esc(s.nombre)}</a>`)
          .join('')}</nav>`
      : '';
  return `<header class="nb-perfil-nino" data-perfil-nino="${esc(codigo)}">
    <div class="nb-perfil-id">${iconoHTML}<div><p class="nb-supra">Perfil del niño${estudio ? ' · modo de estudio' : ''}</p><p class="nb-perfil-nombre">${esc(etiqueta)}</p></div></div>
    ${ruta ? `<div class="nb-perfil-ruta">${rutaHTML(ruta)}</div>` : ''}
    <nav class="nb-pestanas-nino" aria-label="Perfil de ${esc(etiqueta)}">${pestanasHTML}</nav>
    ${secciones}
  </header>`;
}

// ---------- Vista «Ruta» ----------
// datos: { ruta, sesiones, registrosPendientes, objetivosActivos, porDecidir|null, estudio }
export function rutaVistaHTML({ codigo, ruta, sesiones = 0, registrosPendientes = 0, objetivosActivos = null, porDecidir = null, estudio = false }) {
  const cifra = (valor, etiqueta) => `<li class="nb-kpi"><span class="nb-kpi-valor">${valor}</span><span class="nb-kpi-etiqueta">${esc(etiqueta)}</span></li>`;
  const cifras = [
    cifra(sesiones, sesiones === 1 ? 'sesión guardada' : 'sesiones guardadas'),
    cifra(registrosPendientes, registrosPendientes === 1 ? 'sesión con registros por completar' : 'sesiones con registros por completar'),
    objetivosActivos === null ? '' : cifra(objetivosActivos, objetivosActivos === 1 ? 'objetivo activo' : 'objetivos activos'),
    porDecidir === null ? '' : cifra(porDecidir, porDecidir === 1 ? 'propuesta por decidir' : 'propuestas por decidir'),
  ].join('');
  return `<section class="nb-seccion" aria-labelledby="perfil-ruta" data-vista-ruta>
      <header><h2 id="perfil-ruta">Dónde va el trabajo</h2></header>
      <p class="ayuda">La ruta describe el trabajo del profesional con este niño, no un orden de desarrollo. Cada paso sale de una regla sobre datos guardados; ningún modelo lo decide y el siguiente paso se puede saltar.${estudio ? ' En el modo de estudio el Protocolo fija las sesiones: la ruta solo tiene Inscrito, Sesión y Registro.' : ''}</p>
      <div class="nb-ruta-grande">${rutaHTML(ruta)}</div>
      <div class="acciones"><a class="boton primario" href="${esc(ruta.siguiente.href)}" data-siguiente-paso>${esc(ruta.siguiente.texto)}</a></div>
    </section>
    <section class="nb-seccion" aria-labelledby="perfil-cifras">
      <header><h2 id="perfil-cifras">Lo que hay guardado</h2></header>
      <ul class="nb-kpis">${cifras}</ul>
      <p class="meta">Son conteos de lo registrado, no calificaciones del niño.</p>
    </section>`;
}

// ---------- Vista «Consentimiento» ----------
// Solo lectura: cada consentimiento se cambia en un único lugar, el que ya existía. Esta vista reúne su
// estado para no tener que buscarlo.
const PARTICIPACION = {
  vigente: ['Vigente', 'Se pueden iniciar sesiones.'],
  suspendido: ['Suspendido', 'No se pueden iniciar sesiones mientras esté suspendido.'],
  retirado: ['Retirado', 'La familia lo retiró. No se puede revertir en la tableta.'],
};
const fechaLarga = (ms) => {
  const d = new Date(ms);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
};

export function consentimientoVistaHTML({ codigo, consentimiento, video = false, consentimientoIA = null, resumenFamilia = null, estudio = false, demostracion = false }) {
  const [estado, efecto] = PARTICIPACION[consentimiento] ?? ['Desconocido', 'El estado no es válido: no se pueden iniciar sesiones.'];
  const fila = (titulo, valor, detalle, accion = '') => `<li class="nb-consentimiento" data-consentimiento="${esc(titulo)}"><div><span class="nb-lista-titulo">${esc(titulo)}</span><span class="nb-consentimiento-valor">${esc(valor)}</span></div><p class="meta">${detalle}</p>${accion}</li>`;
  const k = c(codigo);
  return `<section class="nb-seccion" aria-labelledby="perfil-consentimiento" data-vista-consentimiento>
      <header><h2 id="perfil-consentimiento">Consentimientos y lo que se comparte</h2></header>
      <p class="ayuda">Resumen de solo lectura. Cada consentimiento se registra donde siempre, después de informar a la familia; aquí se ve su estado en un solo lugar.${demostracion ? ' Este niño es ficticio, de demostración.' : ''}</p>
      <ul class="nb-lista">
        ${fila('Participación', estado, `${esc(efecto)} ${estudio ? 'En el estudio lo fija la configuración firmada por el investigador responsable.' : ''}`, estudio ? '' : '<a class="nb-enlace" href="#ninos">Cambiar en Niños inscritos</a>')}
        ${fila('Video', video ? 'Autorizado' : 'No autorizado', 'Lo marca quien inscribe al niño. AutiPal no graba video.')}
        ${estudio ? fila('Asistente IA', 'No se usa', 'En el modo de estudio el asistente está apagado.') : fila('Asistente IA', consentimientoIA?.otorgado ? 'Registrado' : 'No registrado', consentimientoIA?.otorgado ? `Registrado el ${esc(fechaLarga(consentimientoIA.fecha))}. Permite mandar datos sin identificadores del niño al asistente, si está configurado.` : 'Sin este registro, ninguna tarea del asistente usa los datos de este niño.', `<a class="nb-enlace" href="#aprendizaje?nino=${k}&vista=asistente">${consentimientoIA?.otorgado ? 'Retirarlo en' : 'Registrarlo en'} Asistente IA</a>`)}
        ${estudio ? fila('Resumen para la familia', 'No se usa', 'En el estudio la familia solo ve la participación.') : fila('Resumen para la familia', resumenFamilia ? 'Compartido' : 'Nada compartido', resumenFamilia ? `Compartido el ${esc(fechaLarga(resumenFamilia.fecha))}${resumenFamilia.por ? ` por ${esc(resumenFamilia.por)}` : ''}. La familia ve solo las líneas elegidas.` : 'La familia todavía no ve ningún resumen.', `<a class="nb-enlace" href="#aprendizaje?nino=${k}&vista=familia">Revisar en Para la familia</a>`)}
      </ul>
    </section>`;
}
