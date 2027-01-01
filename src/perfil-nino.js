// Página del niño (v9, docs/design/redesign/v9-una-hoja.md). Lógica pura y HTML, sin DOM.
//
// Una sola hoja con cinco partes, siempre en el mismo orden y siempre a la vista en el campo de color:
// Resumen, Plan, Avance, Familia y Su ficha. Lo que se consulta (una sesión, un objetivo, el mapa, el informe)
// se abre en un panel al lado, sin salir de la hoja. Las pantallas que ya existían son el contenido de esos
// paneles y conservan sus direcciones.
//
// En el modo de estudio el motor está apagado: quedan Resumen, Avance y Su ficha, sin resultados.
import { esc } from './html.js';
import { rutaHTML } from './inicio-centro.js';
import { COMO_LEER_CARATULA, textoConteo } from './caratula.js';

const c = (codigo) => encodeURIComponent(codigo);
const apr = (vista) => (codigo) => `#aprendizaje?nino=${c(codigo)}&vista=${vista}`;

// Cada sección se abre desde una sola parte. motor: solo fuera del estudio. amplio: el panel se abre ancho.
// juntas: varias maneras de ver lo mismo, que se cambian dentro del panel sin volver a la hoja; pestana es su
// nombre ahí.
export const PARTES_NINO = Object.freeze([
  {
    id: 'resumen',
    nombre: 'Resumen',
    secciones: [
      { id: 'ruta', nombre: 'Resumen', href: (k) => `#perfil?nino=${c(k)}` },
      { id: 'asistente', nombre: 'Preguntas sobre su trabajo', linea: 'Las contesta la tableta con lo registrado', href: apr('asistente'), motor: true },
    ],
  },
  {
    id: 'plan',
    nombre: 'Plan',
    secciones: [
      { id: 'plan', nombre: 'Objetivos', href: apr('plan'), motor: true },
      { id: 'recomendaciones', nombre: 'Todas las propuestas', linea: 'Qué practicar, repasar o cambiar, y por qué', href: apr('recomendaciones'), motor: true },
      { id: 'decisiones', nombre: 'Lo que has decidido', href: apr('decisiones'), motor: true },
    ],
  },
  {
    id: 'avance',
    nombre: 'Avance',
    secciones: [
      { id: 'historia', nombre: 'Su historia', href: (k) => `#perfil?nino=${c(k)}&vista=historia`, motor: true },
      { id: 'habilidades', nombre: 'Cada habilidad', linea: 'En lista, en un mapa o con detalle', href: apr('habilidades'), motor: true, amplio: true, juntas: 'habilidad', pestana: 'Lista' },
      { id: 'mapa', nombre: 'Cada habilidad', href: apr('mapa'), motor: true, amplio: true, juntas: 'habilidad', pestana: 'Mapa' },
      { id: 'resumen', nombre: 'Cada habilidad', href: apr('resumen'), motor: true, amplio: true, juntas: 'habilidad', pestana: 'Detalle' },
      { id: 'evolucion', nombre: 'Comparar', linea: 'Dos fechas o dos condiciones', href: apr('evolucion'), motor: true, amplio: true, juntas: 'comparar', pestana: 'Dos fechas' },
      { id: 'clinico', nombre: 'Comparar', href: (k) => `#clinico?nino=${c(k)}`, motor: true, amplio: true, juntas: 'comparar', pestana: 'Dos condiciones' },
      { id: 'panel', nombre: 'Más gráficas', linea: 'Tiempos, indicadores y nivel por sesión', href: (k) => `#panel?nino=${c(k)}`, amplio: true },
      { id: 'modelos', nombre: 'Cómo se calcula', linea: 'Qué hace cada modelo y qué no puede concluir', href: (k) => `#modelos?nino=${c(k)}`, motor: true, amplio: true },
    ],
  },
  {
    id: 'familia',
    nombre: 'Familia',
    secciones: [
      { id: 'familia', nombre: 'Resumen para su familia', linea: 'Tú eliges qué ve en su espacio', href: apr('familia'), motor: true },
      { id: 'informe', nombre: 'Informe de avance', linea: 'Para imprimir, firmar o descargar', href: apr('informe'), motor: true, amplio: true },
    ],
  },
  {
    id: 'ficha',
    nombre: 'Su ficha',
    secciones: [
      { id: 'consentimiento', nombre: 'Permisos', linea: 'Participar, video, asistente y lo que se comparte', href: (k) => `#perfil?nino=${c(k)}&vista=consentimiento` },
      { id: 'contexto', nombre: 'Contexto', linea: 'Cómo se comunica, qué le gusta y qué le ayuda', href: apr('contexto'), motor: true },
      { id: 'generalizacion', nombre: 'Fuera de la tableta', linea: 'Lo que hace en casa, en el aula o en la calle', href: apr('generalizacion'), motor: true },
    ],
  },
]);

// Partes y secciones disponibles en este modo.
export function partesDisponibles({ estudio = false } = {}) {
  return PARTES_NINO.map((p) => ({ ...p, secciones: p.secciones.filter((s) => !(estudio && s.motor)) })).filter((p) => p.secciones.length);
}
export const seccionDe = (id) => PARTES_NINO.flatMap((p) => p.secciones).find((s) => s.id === id) ?? null;

// ¿En qué parte y sección está una dirección? ruta: 'perfil' | 'aprendizaje' | 'panel' | 'modelos' | 'clinico'.
export function ubicacionEnPerfil(ruta, vista = null) {
  const seccion =
    ruta === 'perfil' ? (['consentimiento', 'historia'].includes(vista) ? vista : 'ruta')
    : ruta === 'aprendizaje' ? vista || 'resumen'
    : ruta;
  const parte = PARTES_NINO.find((p) => p.secciones.some((s) => s.id === seccion));
  return parte ? { parte: parte.id, seccion } : null;
}

// Lo que se abre al lado: una fila con su nombre, una línea que dice qué hay y, si ayuda, un valor.
export const filaHTML = ({ href, titulo, linea = '', valor = '', falta = false, atributos = '' }) =>
  `<li><a class="nb-fila" href="${esc(href)}"${atributos ? ` ${atributos}` : ''}><span class="nb-fila-texto"><strong>${esc(titulo)}</strong>${linea ? `<span>${esc(linea)}</span>` : ''}</span>${valor ? `<span class="nb-fila-valor${falta ? ' nb-falta' : ''}">${esc(valor)}</span>` : ''}</a></li>`;
const filaSeccion = (codigo, id, extra = {}) => {
  const s = seccionDe(id);
  return filaHTML({ href: s.href(codigo), titulo: s.nombre, linea: s.linea, atributos: `data-seccion-nino="${id}"`, ...extra });
};

// El índice: las cinco partes, en el mismo lugar en todos los niños. valores: { id de la parte: texto corto }.
// Son enlaces a la misma página; app.js desplaza la hoja sin recargarla.
export function indiceNinoHTML({ codigo, etiqueta, valores = {}, activa = 'resumen', estudio = false }) {
  return `<nav class="nb-indice-nino" aria-label="Página de ${esc(etiqueta)}"><ul>${partesDisponibles({ estudio })
    .map((p) => `<li><a href="#perfil?nino=${c(codigo)}&amp;parte=${p.id}" data-ir-parte="${p.id}"${p.id === activa ? ' aria-current="true"' : ''}><span>${esc(p.nombre)}</span><small data-valor-parte="${p.id}">${esc(valores[p.id] ?? '')}</small></a></li>`)
    .join('')}</ul></nav>`;
}

// «Preparar la sesión», o por qué ahora no se puede. empezar: null si no se puede iniciar.
export const enlaceEmpezar = (codigo) => `#inicio?ir=nueva-sesion&nino=${c(codigo)}`;
export function empezarHTML({ codigo, empezar = enlaceEmpezar(codigo), motivo = '', instrumento = '', numero = null }) {
  return `<div class="nb-perfil-empezar">${empezar ? `<a class="boton primario" href="${esc(empezar)}" data-empezar-nino>Preparar la sesión${numero ? ` ${numero}` : ''}</a>` : `<p class="nb-falta" data-sin-empezar>${esc(motivo || 'Ahora no se puede empezar una sesión.')}</p>`}${instrumento}</div>`;
}

// El campo del niño: su color, su figura dentro de la carátula de la última sesión, su nombre, «Preparar la
// sesión» y el índice. No cambia mientras se trabaja con él. caratulaHTML ya viene escapada. pie: el conteo de
// la sesión que muestra la carátula.
export function cabeceraNinoHTML({ codigo, etiqueta, color = '', caratulaHTML = '', pie = '', meta = '', valores = {}, empezar, motivo = '', instrumento = '', numero = null, estudio = false }) {
  return `<header class="nb-perfil-nino nb-campo" data-perfil-nino="${esc(codigo)}" data-color-nino="${esc(color)}" data-viaja-de="${esc(codigo)}">
    <span class="nb-campo-fondo" data-viaja="campo"></span>
    <div class="nb-campo-dentro">
    <div class="nb-perfil-id">${caratulaHTML}<div><h1 class="nb-perfil-nombre" data-viaja="nombre">${esc(etiqueta)}</h1>${meta || estudio ? `<p class="meta">${esc([meta, estudio ? 'modo de estudio' : ''].filter(Boolean).join(', '))}</p>` : ''}${pie ? `<p class="nb-caratula-pie" role="status" data-caratula-pie>${esc(pie)}</p>` : ''}</div></div>
    ${empezarHTML({ codigo, empezar, motivo, instrumento, numero })}
    ${indiceNinoHTML({ codigo, etiqueta, valores, estudio })}
    </div>
  </header>`;
}

// Lo primero dentro de un panel: de quién es y, si hay varias maneras de ver lo mismo, el cambio entre ellas.
export function cabeceraPanelHTML({ codigo, etiqueta, seccion, estudio = false }) {
  const s = seccionDe(seccion);
  const juntas = s?.juntas ? PARTES_NINO.flatMap((p) => p.secciones).filter((x) => x.juntas === s.juntas && !(estudio && x.motor)) : [];
  return `<div class="nb-lateral-cabeza"><p class="meta" data-panel-de="${esc(codigo)}">${esc(etiqueta)}</p>${
    juntas.length > 1 ? `<nav class="nb-lateral-vistas" aria-label="Maneras de verlo">${juntas.map((x) => `<a href="${esc(x.href(codigo))}" data-lateral-cambia${x.id === seccion ? ' aria-current="page"' : ''}>${esc(x.pestana)}</a>`).join('')}</nav>` : ''
  }</div>`;
}

// ---------- La hoja ----------
// La gráfica, dicha con sus dos últimos conteos. No dice si subió o bajó: con dos sesiones no se sabe.
const comparacionHTML = (ultimas) => (ultimas.length ? `<p class="nb-dicho">${ultimas.map((x, i) => (i ? `la ${x.numero}, ${x.aciertos} en ${x.respuestas}` : `En la sesión ${x.numero}, ${textoConteo(x)}`)).join('; en ')}.</p>` : '');
const cuenta = (n, una, varias) => `${n} ${n === 1 ? una : varias}`;
const enlaceSesion = (id) => `#sesiones?sesion=${encodeURIComponent(id)}`;

// datos: { codigo, ruta, sesiones, pendientes: [{ id, numero }], recientes, estudio, serie, ultimas, ultimaId,
// ultimoNumero, proxima, permiso ('' | texto), objetivos: [{ descripcion, linea, estado, activo }], decisiones,
// ultimaDecision, porActividad (HTML), historia (HTML), compartido, consentimiento, contexto, usos }
// serie, porActividad e historia ya vienen escapados; vacíos cuando no se muestran resultados.
export function rutaVistaHTML({ codigo, ruta, sesiones = 0, registrosPendientes = 0, pendientes = [], recientes = [], estudio = false, serie = '', ultimas = [], ultimaId = null, ultimoNumero = null, proxima = false, permiso = '', objetivos = [], decisiones = 0, ultimaDecision = '', porActividad = '', historia = '', compartido = '', consentimiento = '', contexto = false, usos = 0 }) {
  // El siguiente paso solo se dice aparte cuando no es hacer la sesión, que ya es el botón.
  const otroPaso = ruta.siguiente.href.includes('ir=nueva-sesion') ? '' : `<span>Lo siguiente en su trabajo: <a class="nb-enlace" href="${esc(ruta.siguiente.href)}" data-siguiente-paso>${esc(ruta.siguiente.texto)}</a></span>`;
  const filaReciente = (r) => filaHTML({ href: enlaceSesion(r.id), titulo: r.fecha, linea: cuenta(r.ensayos, 'ensayo', 'ensayos'), valor: r.pendiente ? 'Faltan registros' : '', falta: true });
  const avisos = [
    permiso ? filaSeccion(codigo, 'consentimiento', { titulo: permiso, linea: 'No se pueden empezar sesiones', valor: 'Revisar', falta: true, atributos: 'data-falta-permiso' }) : '',
    ...pendientes.map((p) => filaHTML({ href: enlaceSesion(p.id), titulo: `Faltan los registros de la sesión ${p.numero}`, linea: 'Cómo participó y si hubo algo que anotar', valor: 'Completar', falta: true, atributos: 'data-falta-registro' })),
  ].join('');
  const contenido = {
    resumen: () => `
      ${avisos ? `<ul class="nb-filas nb-avisos">${avisos}</ul>` : ''}
      ${!avisos && registrosPendientes ? `<p class="nb-sigue"><a class="nb-enlace nb-falta" href="#sesiones">${registrosPendientes === 1 ? 'Una sesión tiene' : `${registrosPendientes} sesiones tienen`} registros por completar</a></p>` : ''}
      ${otroPaso ? `<p class="nb-sigue" data-vista-ruta>${otroPaso}</p>` : ''}
      ${proxima ? '<div data-proxima-sesion></div>' : ''}
      ${
        serie
          ? `<section class="nb-seccion-serie" aria-labelledby="perfil-serie">
        <header><h3 id="perfil-serie">Aciertos por sesión</h3>${ultimaId ? `<a class="nb-enlace" href="${enlaceSesion(ultimaId)}" data-abrir-sesion>Abrir la sesión ${ultimoNumero}</a>` : ''}</header>
        ${comparacionHTML(ultimas)}${serie}
        <p class="meta">Todas las actividades juntas, con su margen de error. Es un conteo, no una calificación del niño ni un diagnóstico. Para comparar una sola actividad, baja a Avance.</p>
        <details class="nb-leyenda"><summary>Cómo leer la carátula</summary><p>${esc(COMO_LEER_CARATULA)}</p></details>
      </section>`
          : sesiones ? (!estudio && recientes.length ? `<ul class="nb-filas">${filaReciente({ ...recientes[0], fecha: `Última sesión: ${recientes[0].fecha}` })}</ul>` : '') : '<p class="nb-vacio">Todavía no hay sesiones. Después de la primera verás aquí cómo le fue y qué sigue.</p>'
      }
      ${estudio ? `<div class="nb-ruta-grande">${rutaHTML(ruta)}</div><p class="meta">El Protocolo fija las sesiones y aquí no se muestran resultados.</p>` : `<ul class="nb-filas">${filaSeccion(codigo, 'asistente')}</ul>`}`,
    plan: () => `
      ${objetivos.length ? '' : '<p class="nb-vacio">Todavía no tiene objetivos. Con uno o dos basta para empezar.</p>'}
      <ul class="nb-filas">${objetivos.map((o) => filaHTML({ href: seccionDe('plan').href(codigo), titulo: o.descripcion, linea: o.linea, valor: o.estado, atributos: 'data-objetivo-hoja' })).join('')}${decisiones ? filaSeccion(codigo, 'decisiones', { linea: ultimaDecision, valor: String(decisiones) }) : ''}${sesiones ? filaSeccion(codigo, 'recomendaciones') : ''}</ul>
      <div class="acciones"><a class="boton" href="${esc(seccionDe('plan').href(codigo))}&amp;ir=nuevo" data-agregar-objetivo>Agregar un objetivo</a></div>
      <details class="nb-pasos-trabajo"><summary>Ver los pasos del trabajo</summary>
        <div class="nb-ruta-grande">${rutaHTML(ruta)}</div>
        <p class="meta">Los pasos son de tu trabajo con este niño, no un orden de desarrollo. Puedes saltarlos.</p>
      </details>`,
    avance: () =>
      estudio
        ? `${recientes.length ? `<ul class="nb-filas">${recientes.map(filaReciente).join('')}${filaSeccion(codigo, 'panel', { titulo: 'Todas sus sesiones', linea: '' })}</ul>` : '<p class="nb-vacio">Todavía no hay sesiones.</p>'}`
        : `${porActividad || `<p class="nb-vacio">${sesiones ? 'Sus sesiones están en su historia. Los aciertos se muestran solo en la fase 3 del Protocolo.' : 'Todavía no hay sesiones. Aquí verás un punto por cada una.'}</p>`}
      ${sesiones ? `<p class="meta">${cuenta(sesiones, 'sesión guardada', 'sesiones guardadas')}. Son conteos, no calificaciones del niño.</p>` : ''}
      ${historia ? `<section class="nb-historia-corta" aria-labelledby="hoja-historia"><h3 id="hoja-historia">Su historia</h3>${historia}<p><a class="nb-enlace" href="${esc(seccionDe('historia').href(codigo))}" data-seccion-nino="historia">Ver toda su historia</a></p></section>` : ''}
      ${sesiones ? `<ul class="nb-filas">${['habilidades', 'evolucion', 'panel', 'modelos'].map((id) => filaSeccion(codigo, id)).join('')}</ul>` : ''}`,
    familia: () => `<ul class="nb-filas">${filaSeccion(codigo, 'familia', { valor: compartido || 'Nada compartido' })}${filaSeccion(codigo, 'informe')}</ul>`,
    ficha: () => `<ul class="nb-filas">${filaSeccion(codigo, 'consentimiento', { valor: consentimiento, falta: consentimiento !== 'Vigente' })}${estudio ? '' : filaSeccion(codigo, 'contexto', { valor: contexto ? 'Con datos' : 'Sin llenar' }) + filaSeccion(codigo, 'generalizacion', { valor: usos ? cuenta(usos, 'observación', 'observaciones') : '' })}</ul>`,
  };
  return partesDisponibles({ estudio })
    .map((p) => `<section class="nb-parte" id="parte-${p.id}" data-parte="${p.id}" aria-labelledby="parte-${p.id}-titulo"><h2 id="parte-${p.id}-titulo" tabindex="-1">${esc(p.nombre)}</h2>${contenido[p.id]()}</section>`)
    .join('');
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
