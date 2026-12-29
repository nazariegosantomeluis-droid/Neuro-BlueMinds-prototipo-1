// Perfil del niño (etapa 3, lote L5; docs/propuesta/propuesta.md, A.4). Lógica pura y HTML, sin DOM.
//
// Las pantallas que ya existían (Objetivos, Avance, Modelos del niño, Modo clínico) quedan DENTRO de la
// página del niño porque todas dibujan la misma cabecera, con la misma lista de secciones. Las direcciones
// antiguas siguen funcionando. Solo Resumen y Consentimiento son vistas propias (#perfil).
//
// Las secciones son enlaces que cambian de dirección, así que van en un <nav> con aria-current="page".
//
// En el modo de estudio el motor está apagado: quedan Resumen, Avance (el Panel) y Consentimiento.
import { esc } from './html.js';
import { rutaHTML } from './inicio-centro.js';

const c = (codigo) => encodeURIComponent(codigo);
const apr = (vista) => (codigo) => `#aprendizaje?nino=${c(codigo)}&vista=${vista}`;

// v6 (docs/design/redesign/v6-lista.md): la página del niño es una lista, como Ajustes en una tableta. Todo
// está a un toque; ya no hay pestañas dentro de pestañas. Tres grupos: lo de cada sesión, lo que se comparte
// y «Más», plegado, con lo que se consulta de vez en cuando. linea: qué se encuentra ahí, solo donde el
// nombre no basta. motor: solo fuera del estudio.
export const PESTANAS_NINO = Object.freeze([
  {
    id: 'trabajo',
    nombre: 'Trabajo',
    secciones: [
      { id: 'ruta', nombre: 'Resumen', href: (k) => `#perfil?nino=${c(k)}` },
      { id: 'plan', nombre: 'Objetivos', href: apr('plan'), motor: true },
      { id: 'panel', nombre: 'Avance', href: (k) => `#panel?nino=${c(k)}` },
      { id: 'mapa', nombre: 'Mapa de habilidades', href: apr('mapa'), motor: true },
      { id: 'recomendaciones', nombre: 'Sugerencias', href: apr('recomendaciones'), motor: true },
    ],
  },
  {
    id: 'compartir',
    nombre: 'Compartir y permisos',
    secciones: [
      { id: 'familia', nombre: 'Para la familia', href: apr('familia'), motor: true },
      { id: 'informe', nombre: 'Informe', href: apr('informe'), motor: true },
      { id: 'consentimiento', nombre: 'Consentimiento', href: (k) => `#perfil?nino=${c(k)}&vista=consentimiento` },
    ],
  },
  {
    id: 'mas',
    nombre: 'Más',
    secciones: [
      { id: 'resumen', nombre: 'Perfil de aprendizaje', linea: 'Cómo va en cada habilidad', href: apr('resumen'), motor: true },
      { id: 'evolucion', nombre: 'Avance por periodo', linea: 'Compara dos fechas', href: apr('evolucion'), motor: true },
      { id: 'habilidades', nombre: 'Lista de habilidades', linea: 'El mapa, en texto', href: apr('habilidades'), motor: true },
      { id: 'contexto', nombre: 'Contexto', linea: 'Apoyos y preferencias', href: apr('contexto'), motor: true },
      { id: 'generalizacion', nombre: 'Lo uso en mi día', linea: 'Fuera de la tableta', href: apr('generalizacion'), motor: true },
      { id: 'decisiones', nombre: 'Decisiones', linea: 'Lo que aceptaste o cambiaste', href: apr('decisiones'), motor: true },
      { id: 'modelos', nombre: 'Modelos', linea: 'Cómo se calcula cada cifra', href: (k) => `#modelos?nino=${c(k)}`, motor: true },
      { id: 'clinico', nombre: 'Comparar dos condiciones', linea: 'N-de-1 y segundo observador', href: (k) => `#clinico?nino=${c(k)}`, motor: true },
      { id: 'asistente', nombre: 'Asistente', linea: 'Borradores que tú revisas', href: apr('asistente'), motor: true },
    ],
  },
]);

// Grupos y secciones disponibles en este modo.
export function pestanasDisponibles({ estudio = false } = {}) {
  return PESTANAS_NINO.map((p) => ({ ...p, secciones: p.secciones.filter((s) => !(estudio && s.motor)) })).filter((p) => p.secciones.length);
}

// ¿En qué grupo y sección está una dirección? ruta: 'perfil' | 'aprendizaje' | 'panel' | 'modelos' | 'clinico'.
export function ubicacionEnPerfil(ruta, vista = null) {
  const seccion =
    ruta === 'perfil' ? (vista === 'consentimiento' ? 'consentimiento' : 'ruta')
    : ruta === 'aprendizaje' ? vista || 'resumen'
    : ruta;
  const pestana = PESTANAS_NINO.find((p) => p.secciones.some((s) => s.id === seccion));
  return pestana ? { pestana: pestana.id, seccion } : null;
}

// Cabecera común de todas las pantallas de un niño: quién es, «Empezar sesión» y la lista de secciones con
// la actual marcada. En horizontal queda a la izquierda, siempre a la vista; en vertical, la lista se ve en
// su página y las demás pantallas solo llevan el enlace de regreso con su nombre. valores: { id de la
// sección: texto corto } (conteos ya calculados). empezar: null si no se puede iniciar; motivo dice por qué.
export function cabeceraNinoHTML({ codigo, etiqueta, iconoHTML = '', meta = '', valores = {}, empezar = `#inicio?ir=nueva-sesion&nino=${c(codigo)}`, motivo = '', instrumento = '', ubicacion, estudio = false }) {
  const grupos = pestanasDisponibles({ estudio });
  const activa = ubicacion?.seccion ?? null;
  const fila = (s) => `<li><a class="nb-fila" href="${esc(s.href(codigo))}" data-seccion-nino="${s.id}"${s.id === activa ? ' aria-current="page"' : ''}><span class="nb-fila-texto"><strong>${esc(s.nombre)}</strong>${s.linea ? `<span>${esc(s.linea)}</span>` : ''}</span>${valores[s.id] ? `<span class="nb-fila-valor">${esc(valores[s.id])}</span>` : ''}</a></li>`;
  const grupo = (g) => {
    const filas = `<ul class="nb-filas" data-grupo-nino="${g.id}">${g.secciones.map(fila).join('')}</ul>`;
    return g.id === 'mas' ? `<details class="nb-mas"${g.secciones.some((s) => s.id === activa) ? ' open' : ''}><summary>${esc(g.nombre)}</summary>${filas}</details>` : `<h2 class="${g.id === 'trabajo' ? 'visualmente-oculto' : 'nb-rotulo'}">${esc(g.nombre)}</h2>${filas}`;
  };
  return `<header class="nb-perfil-nino" data-perfil-nino="${esc(codigo)}" data-en-seccion="${esc(activa ?? '')}">
    <a class="nb-volver nb-volver-lista" href="#inicio">Niños</a>
    <a class="nb-volver nb-volver-nino" href="#perfil?nino=${c(codigo)}">${esc(etiqueta)}</a>
    <div class="nb-perfil-id">${iconoHTML}<div><p class="nb-perfil-nombre">${esc(etiqueta)}</p>${meta || estudio ? `<p class="meta">${esc([meta, estudio ? 'modo de estudio' : ''].filter(Boolean).join(', '))}</p>` : ''}</div></div>
    <div class="nb-perfil-empezar">${empezar ? `<a class="boton primario" href="${esc(empezar)}" data-empezar-nino>Empezar sesión</a>` : `<p class="nb-falta" data-sin-empezar>${esc(motivo || 'Ahora no se puede empezar una sesión.')}</p>`}${instrumento}</div>
    <nav class="nb-secciones-nino" aria-label="Página de ${esc(etiqueta)}">${grupos.map(grupo).join('')}</nav>
  </header>`;
}

// ---------- Vista «Resumen» ----------
// datos: { ruta, sesiones, registrosPendientes, objetivosActivos, recientes, estudio }
export function rutaVistaHTML({ codigo, ruta, sesiones = 0, registrosPendientes = 0, objetivosActivos = null, recientes = [], estudio = false }) {
  const cuenta = (n, una, varias) => `${n} ${n === 1 ? una : varias}`;
  const conteos = [
    cuenta(sesiones, 'sesión guardada', 'sesiones guardadas'),
    registrosPendientes ? cuenta(registrosPendientes, 'con registros por completar', 'con registros por completar') : '',
    objetivosActivos === null ? '' : cuenta(objetivosActivos, 'objetivo activo', 'objetivos activos'),
  ].filter(Boolean);
  return `<section class="nb-seccion" aria-labelledby="perfil-ruta" data-vista-ruta>
      <header><h2 id="perfil-ruta">Qué sigue</h2></header>
      <ul class="nb-filas"><li><a class="nb-fila nb-fila-principal" href="${esc(ruta.siguiente.href)}" data-siguiente-paso><span class="nb-fila-texto"><strong>${esc(ruta.siguiente.texto)}</strong></span></a></li></ul>
      <div class="nb-ruta-grande">${rutaHTML(ruta)}</div>
      <p class="meta">${estudio ? 'El Protocolo fija las sesiones.' : 'Los pasos son de tu trabajo con este niño, no un orden de desarrollo. Puedes saltarlos.'}</p>
    </section>
    <section class="nb-seccion" aria-labelledby="perfil-cifras">
      <header><h2 id="perfil-cifras">Últimas sesiones</h2></header>
      ${
        recientes.length
          ? `<ul class="nb-filas">${recientes.map((r) => `<li><a class="nb-fila" href="#sesiones?sesion=${encodeURIComponent(r.id)}"><span class="nb-fila-texto"><strong>${esc(r.fecha)}</strong><span>${cuenta(r.ensayos, 'ensayo', 'ensayos')}</span></span>${r.pendiente ? '<span class="nb-fila-valor nb-falta">Faltan registros</span>' : ''}</a></li>`).join('')}</ul>`
          : '<p class="nb-vacio">Todavía no hay sesiones. Toca «Empezar sesión» para hacer la primera.</p>'
      }
      <p class="meta">${esc(conteos.join(', '))}. Son conteos, no calificaciones del niño.</p>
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
  return `<section class="nb-seccion" aria-label="Consentimientos y lo que se comparte" data-vista-consentimiento>
      ${demostracion ? '<p class="meta">Este niño es ficticio, de demostración.</p>' : ''}
      <ul class="nb-lista">
        ${fila('Participación', estado, `${esc(efecto)} ${estudio ? 'En el estudio lo fija la configuración firmada por el investigador responsable.' : ''}`, estudio ? '' : '<a class="nb-enlace" href="#ninos">Cambiar la participación</a>')}
        ${fila('Video', video ? 'Autorizado' : 'No autorizado', 'Lo marca quien inscribe al niño. AutiPal no graba video.')}
        ${estudio ? fila('Asistente IA', 'No se usa', 'En el modo de estudio el asistente está apagado.') : fila('Asistente IA', consentimientoIA?.otorgado ? 'Registrado' : 'No registrado', consentimientoIA?.otorgado ? `Registrado el ${esc(fechaLarga(consentimientoIA.fecha))}. Permite mandar datos sin identificadores del niño al asistente, si está configurado.` : 'Sin este registro, ninguna tarea del asistente usa los datos de este niño.', `<a class="nb-enlace" href="#aprendizaje?nino=${k}&vista=asistente">${consentimientoIA?.otorgado ? 'Retirarlo en' : 'Registrarlo en'} Asistente IA</a>`)}
        ${estudio ? fila('Resumen para la familia', 'No se usa', 'En el estudio la familia solo ve la participación.') : fila('Resumen para la familia', resumenFamilia ? 'Compartido' : 'Nada compartido', resumenFamilia ? `Compartido el ${esc(fechaLarga(resumenFamilia.fecha))}${resumenFamilia.por ? ` por ${esc(resumenFamilia.por)}` : ''}. La familia ve solo las líneas elegidas.` : 'La familia todavía no ve ningún resumen.', `<a class="nb-enlace" href="#aprendizaje?nino=${k}&vista=familia">Revisar en Para la familia</a>`)}
      </ul>
    </section>`;
}
