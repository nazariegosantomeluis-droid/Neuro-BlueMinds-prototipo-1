// Ruta de cada niño (etapa 3, lote L4; docs/propuesta/propuesta.md, A.4 y A.5). Lógica pura.
//
// La ruta describe EL TRABAJO DEL PROFESIONAL con ese niño, no un orden de desarrollo ni un itinerario
// educativo. Cada paso se calcula con una regla determinista sobre datos que ya existen; ningún modelo ni
// la IA intervienen. El «siguiente paso» se puede ignorar y la ruta nunca bloquea otra pantalla.
//
//   Inscrito     el niño está en el padrón (con su consentimiento, que exige Niños).
//   Plan         tiene al menos un objetivo activo.
//   Actividades  algún objetivo activo tiene actividades asignadas.
//   Sesión       tiene al menos una sesión guardada.
//   Registro     todas sus sesiones tienen los registros del terapeuta completos.
//   Revisión     el profesional decidió sobre alguna recomendación (aceptar, modificar o rechazar).
//   Evolución    tiene sesiones suficientes para leer su evolución (MINIMO_EVOLUCION).
//
// En el modo de estudio el Protocolo fija las sesiones y el motor está apagado: la ruta solo tiene
// Inscrito, Sesión y Registro.
export const MINIMO_EVOLUCION = 3;

export const PASOS_RUTA = Object.freeze([
  ['inscrito', 'Inscrito'],
  ['plan', 'Plan'],
  ['actividades', 'Actividades'],
  ['sesion', 'Sesión'],
  ['registro', 'Registro'],
  ['revision', 'Revisión'],
  ['evolucion', 'Evolución'],
]);
const PASOS_ESTUDIO = new Set(['inscrito', 'sesion', 'registro']);

const verdadero = (v) => v === true || v === 'true' || v === 1 || v === '1';

export function rutaDelNino({ codigo, objetivos = [], sesiones = [], decisiones = [], estudio = false }) {
  const activos = objetivos.filter((o) => o.codigo === codigo && o.estado === 'activo');
  const propias = sesiones.filter((s) => s.codigo_nino === codigo);
  const hecho = {
    inscrito: true,
    plan: activos.length > 0,
    actividades: activos.some((o) => (o.actividades ?? []).length > 0),
    sesion: propias.length > 0,
    registro: propias.length > 0 && propias.every((s) => verdadero(s.registros_completos)),
    revision: decisiones.some((d) => d.codigo === codigo),
    evolucion: propias.length >= MINIMO_EVOLUCION,
  };
  const pasos = PASOS_RUTA.filter(([id]) => !estudio || PASOS_ESTUDIO.has(id)).map(([id, nombre]) => ({ id, nombre, hecho: hecho[id] }));
  const actual = pasos.find((p) => !p.hecho)?.id ?? null;
  return { codigo, pasos: pasos.map((p) => ({ ...p, estado: p.hecho ? 'hecho' : p.id === actual ? 'actual' : 'pendiente' })), actual, siguiente: siguientePaso(actual, codigo, propias.length, { estudio }) };
}

export function siguientePaso(actual, codigo, nSesiones = 0, { estudio = false } = {}) {
  const c = encodeURIComponent(codigo);
  const plan = `#aprendizaje?nino=${c}&vista=plan`;
  const sesion = `#inicio?ir=nueva-sesion&nino=${c}`; // v6: con el niño ya elegido
  switch (actual) {
    case 'plan':
      return { texto: 'Definir sus objetivos', href: plan };
    case 'actividades':
      return { texto: 'Asignar actividades a sus objetivos', href: plan };
    case 'sesion':
      return { texto: 'Preparar su primera sesión', href: sesion };
    case 'registro':
      return { texto: 'Completar los registros pendientes', href: '#sesiones' };
    case 'revision':
      return { texto: 'Revisar las recomendaciones', href: `#aprendizaje?nino=${c}&vista=recomendaciones` };
    case 'evolucion': {
      const faltan = Math.max(0, MINIMO_EVOLUCION - nSesiones);
      return { texto: `Seguir con las sesiones (faltan ${faltan} para leer su evolución)`, href: sesion };
    }
    default:
      // En el estudio no hay plan ni evolución del motor: el siguiente paso es la sesión que fija el Protocolo.
      return estudio ? { texto: 'Preparar su siguiente sesión', href: sesion } : { texto: 'Ver su evolución', href: `#aprendizaje?nino=${c}&vista=evolucion` };
  }
}
