// Entorno de revisión para especialistas (fase 2). Lógica pura y pequeña.
//
// En ese entorno (config/entorno.json → «revision», que solo escribe tools/construir-revision.mjs):
// - toda la aplicación muestra la banda «DATOS FICTICIOS DE DEMOSTRACIÓN»;
// - el modo de uso es siempre la demostración: no se activa el modo clínico, no se carga una
//   configuración de estudio y no hay salida de datos;
// - el inicio ofrece escenarios ficticios (docs/review/escenarios/, generados por
//   tools/escenarios-revision.mjs) que se cargan sobre el niño de demostración.
// Las compuertas de siempre siguen igual: ACT-18 y ACT-19 solo en la demostración, el motor apagado
// en el modo de estudio y ningún niño real fuera del modo clínico.
import { NINO_DEMO, PREFIJO_DEMO_NINO } from '../ninos.js';

export const ENTORNOS = Object.freeze(['publicacion', 'revision']);
export const MARCA_FICTICIA = 'DATOS FICTICIOS DE DEMOSTRACIÓN';
export const CLAVE_ESCENARIO = 'nbm.revision.escenario';

export const entornoDe = (config) => (config?.entorno === 'revision' ? 'revision' : 'publicacion');

export class EscenarioError extends Error {}

// Un escenario solo se acepta si todo en él es del niño de demostración y está marcado como ficticio.
export function validarEscenario(e) {
  if (!e || e.ficticio !== true || e.marca !== MARCA_FICTICIA) throw new EscenarioError('El archivo no está marcado como datos ficticios de demostración.');
  const h = e.historia;
  if (!h?.nino || h.nino.codigo !== NINO_DEMO) throw new EscenarioError('El escenario no es del niño de demostración.');
  const deDemo = (r) => r.codigo_nino === NINO_DEMO && String(r.sesion_id).startsWith(`${PREFIJO_DEMO_NINO}-`);
  if (!(h.sesiones ?? []).every(deDemo) || !(h.ensayos ?? []).every(deDemo)) throw new EscenarioError('El escenario trae sesiones o ensayos que no son del niño de demostración.');
  if (!(e.prototipos ?? []).every((r) => r.demostracion === true && ['ACT-18', 'ACT-19'].includes(r.actividad))) throw new EscenarioError('Registros de prototipos no válidos.');
  if (!(e.generalizacion ?? []).every((g) => g.codigo === NINO_DEMO && g.actividad === 'ACT-20' && g.ficticio === true)) throw new EscenarioError('Registros de ACT-20 no válidos.');
  return e;
}

// Reemplaza al niño de demostración y sus registros por los del escenario. Las funciones de borrado
// y creación son las mismas del inicio (src/demo.js); aquí solo se ordenan y se comprueban.
// ops: { borrarDemo, crearDemo, borrarAprendizaje, guardarGeneralizacion, guardarPrototipos }
export function cargarEscenario(e, { entorno, estudio }, ops) {
  if (entorno !== 'revision') throw new EscenarioError('Los escenarios ficticios solo se cargan en el entorno de revisión.');
  if (estudio) throw new EscenarioError('En el modo de estudio no se cargan escenarios.');
  validarEscenario(e);
  const antes = ops.borrarDemo();
  ops.borrarAprendizaje(NINO_DEMO);
  const r = ops.crearDemo(e.historia);
  for (const g of e.generalizacion ?? []) ops.guardarGeneralizacion(g);
  ops.guardarPrototipos((e.prototipos ?? []).map((p) => ({ ...p, escenario: e.id })));
  return { id: e.id, titulo: e.titulo, sesiones: r.sesiones, ensayos: r.ensayos, prototipos: e.prototipos?.length ?? 0, generalizacion: e.generalizacion?.length ?? 0, borrados: antes };
}
