// Generador de variantes educativas (etapa 8F; docs/architecture/activity-generator.md). Lógica pura.
//
// Una variante cambia la PRESENTACIÓN de una actividad (estímulos, consigna, contexto cotidiano,
// ejemplos, opciones dentro de los límites de su banda), nunca su CONTRATO de medición: objetivo,
// tipo de respuesta, criterio de corrección, estructura de bandas y registro. `verificarVariante`
// rechaza cualquier propuesta que toque el contrato, use recursos sin licencia o retirados, o se salga
// de los límites; así la IA no puede cambiar en silencio lo que se mide.
//
// Flujo: el profesional elige actividad y objetivo → pide variantes (IA del orquestador o generador
// local por reglas, siempre etiquetado) → verificación automática → revisión del profesional →
// aprobada (versionada) o modificada (nueva versión) → cada uso registra id y versión.
import { sha256 } from '../huella.js';

export const ESTADOS_VARIANTE = { borrador: 'Borrador (generado)', verificada: 'Pasó la verificación', aprobada: 'Aprobada por el profesional', retirada: 'Retirada' };
export const CAMPOS_CONTRATO = ['objetivo', 'tipo', 'correccion', 'registro', 'bandas'];
const PROHIBIDO = /diagn[oó]stic|trastorno|tratamiento|cura|terapia milagro|déficit|capacidad intelectual|\bcoeficiente\b/i;

// Contrato de una actividad prototipo (o de una ficha) que ninguna variante puede cambiar.
export const contratoDe = (act) => ({ id: act.id, version: act.version, objetivo: act.objetivo, tipo: act.tipo ?? act.tipoRespuesta, correccion: act.correccion ?? null, registro: act.registro ?? null, bandas: (act.bandas ?? []).map((b) => ({ ...b })) });
const huellaContrato = (c) => sha256(JSON.stringify(c)).slice(0, 16);

// Solo los prototipos se pueden probar con una variante, y solo en la demostración (DISP-16). Las
// demás actividades usan el banco de ítems revisado: sus variantes son borradores de revisión que no
// entran en ninguna sesión.
export const EJECUTABLES_EN_DEMOSTRACION = ['ACT-18', 'ACT-19'];
export const soloBorrador = (id) => !EJECUTABLES_EN_DEMOSTRACION.includes(id);

// Las 20 actividades del constructor: las 17 del Catálogo (ACT-17, la pausa guiada, viene aparte
// porque no tiene ensayos) y las 3 nuevas. Se usa la ficha tal cual: su contrato no se toca.
export function actividadesParaVariantes({ fichas = {}, pausa = null, prototipos = [] } = {}) {
  const catalogo = [...Object.values(fichas), ...(pausa ? [{ ...pausa, tipo: 'pausa', bandas: [] }] : [])]
    .map((f) => ({ ...f, grupo: 'catalogo' }))
    .sort((a, b) => a.id.localeCompare(b.id, 'es', { numeric: true }));
  const nuevas = prototipos.map((a) => ({ ...a, grupo: 'nueva' }));
  return [...catalogo, ...nuevas];
}

// Contextos cotidianos para programar la generalización (variar lugares, materiales y personas:
// Stokes y Baer, 1977, J Appl Behav Anal 10:349-367). Solo cambian la presentación.
const CONTEXTOS = [
  ['Casa', 'Presentar los mismos estímulos con objetos y fotos de la casa (cocina, baño, su cuarto), con la misma consigna.'],
  ['Escuela', 'Repasar lo trabajado con materiales del salón (útiles, mochila, rincones del aula), con la misma consigna.'],
  ['Comunidad', 'Llevarlo a lugares de todos los días (tienda, parque, transporte) con fotos o materiales reales, con la misma consigna.'],
];

// Generador local por reglas (sin IA): nuevas combinaciones con recursos usables de la biblioteca.
export function generarLocal(act, { recursos = [], categoria = null, cuantas = 3, semilla = 'v' } = {}) {
  if (act.tipo !== 'eleccion' && act.tipo !== 'secuencia') {
    return CONTEXTOS.slice(0, cuantas).map(([lugar, nota]) => ({
      actividad: act.id,
      origen: 'local',
      titulo: `Contexto de generalización: ${lugar}`,
      cambios: { contexto: { lugar, nota } },
      justificacion: 'Variar el contexto ayuda a comprobar si lo aprendido se usa fuera de la tableta (Stokes y Baer, 1977). No cambia los ítems ni lo que se mide. Borrador para revisión de especialistas.',
      semilla,
      generadoPor: 'Generador local por reglas (sin IA)',
    }));
  }
  const usables = recursos.filter((r) => r.usable && r.tipo === 'pictograma' && (!categoria || r.categoria === categoria));
  const out = [];
  for (let k = 0; k < cuantas && usables.length >= 2; k++) {
    const rot = usables.slice((k * 4) % usables.length).concat(usables).slice(0, act.tipo === 'secuencia' ? 4 : 4);
    if (act.tipo === 'eleccion')
      out.push({ actividad: act.id, origen: 'local', titulo: `Elección: ${rot.map((r) => r.nombre).join(', ')}`, cambios: { conjunto: { id: `var-${k + 1}`, nombre: categoria ?? 'Variante', opciones: rot.map((r) => ({ texto: r.nombre, recurso: r.ruta })) } }, justificacion: `Pictogramas usables${categoria ? ` de ${categoria}` : ''} del banco.` });
    else if (act.tipo === 'secuencia')
      out.push({ actividad: act.id, origen: 'local', titulo: `Consigna alternativa ${k + 1}`, cambios: { consigna: ['Toca lo que haces primero, después y al final.', 'Ordena los pasos de tu rutina.', '¿Qué va primero? Toca los pasos en orden.'][k % 3] }, justificacion: 'Variación de la consigna; las rutinas nuevas las define el profesional con su orden real.' });
  }
  return out.map((v) => ({ ...v, semilla, generadoPor: 'Generador local por reglas (sin IA)' }));
}

// Verificación automática contra el contrato. Devuelve la lista de problemas (vacía si pasa).
export function verificarVariante(v, act, { recursos = [] } = {}) {
  const p = [];
  const c = contratoDe(act);
  if (v.actividad !== act.id) p.push('La variante es de otra actividad.');
  for (const campo of CAMPOS_CONTRATO) if (v.cambios && campo in v.cambios) p.push(`Cambia «${campo}», que es parte del contrato de medición: no se permite.`);
  const porRuta = new Map(recursos.map((r) => [r.ruta, r]));
  const rutas = JSON.stringify(v.cambios ?? {}).match(/assets\/[\w./-]+/g) ?? [];
  for (const r of rutas) {
    const rec = porRuta.get(r);
    if (!rec) p.push(`El recurso ${r} no está en la biblioteca.`);
    else if (!rec.usable) p.push(`El recurso ${r} no tiene licencia o está retirado.`);
  }
  const ops = v.cambios?.conjunto?.opciones;
  if (ops) {
    const max = Math.max(...c.bandas.map((b) => b.opciones ?? 0));
    if (ops.length < 2) p.push('Una elección necesita al menos 2 opciones.');
    if (max && ops.length > max) p.push(`La banda más grande tiene ${max} opciones; la variante trae ${ops.length}.`);
  }
  const pasos = v.cambios?.rutina?.pasos;
  if (pasos && (pasos.length < 2 || pasos.length > 6)) p.push('Una rutina tiene de 2 a 6 pasos.');
  const textos = JSON.stringify(v.cambios ?? {}) + (v.titulo ?? '') + (v.justificacion ?? '');
  if (PROHIBIDO.test(textos)) p.push('El texto usa lenguaje clínico o diagnóstico que no corresponde a una actividad.');
  if (textos.length > 4000) p.push('La variante es demasiado larga.');
  return p;
}

// Registra una propuesta: verificada si pasa; borrador con sus problemas si no.
export function nuevaVariante(v, act, { recursos = [], ahora = Date.now() } = {}) {
  const problemas = verificarVariante(v, act, { recursos });
  return {
    id: `V-${sha256(`${act.id}|${JSON.stringify(v.cambios)}|${ahora}`).slice(0, 10)}`,
    actividad: act.id,
    versionActividad: act.version,
    huellaContrato: huellaContrato(contratoDe(act)),
    version: 1,
    titulo: v.titulo,
    cambios: v.cambios,
    justificacion: v.justificacion ?? '',
    origen: v.origen,
    generadoPor: v.generadoPor ?? (v.origen === 'ia' ? 'Asistente de IA (borrador)' : 'Profesional'),
    estado: problemas.length ? 'borrador' : 'verificada',
    problemas,
    historial: [{ fecha: ahora, estado: problemas.length ? 'borrador' : 'verificada', nota: problemas.length ? 'No pasó la verificación automática.' : 'Pasó la verificación automática.' }],
    creada: ahora,
    usos: [],
  };
}

export class VarianteError extends Error {}

// El profesional aprueba (solo si pasó la verificación y el contrato no cambió desde entonces).
export function aprobar(variante, act, { persona = null, ahora = Date.now(), recursos = [] } = {}) {
  if (soloBorrador(variante.actividad)) throw new VarianteError(`Las variantes de ${variante.actividad} son borradores de revisión: no se aprueban para usarse.`);
  if (variante.estado !== 'verificada') throw new VarianteError('Solo se aprueba una variante que pasó la verificación.');
  if (variante.huellaContrato !== huellaContrato(contratoDe(act))) throw new VarianteError('El contrato de la actividad cambió desde que se generó: vuelve a verificarla.');
  if (verificarVariante(variante, act, { recursos }).length) throw new VarianteError('La variante ya no pasa la verificación.');
  return { ...variante, estado: 'aprobada', aprobadaPor: persona, historial: [...variante.historial, { fecha: ahora, estado: 'aprobada', persona }] };
}

// Modificar crea una versión nueva que vuelve a verificarse (nunca hereda la aprobación).
export function modificar(variante, act, cambios, { recursos = [], ahora = Date.now(), persona = null } = {}) {
  const v = { ...variante, cambios: { ...variante.cambios, ...cambios }, version: variante.version + 1, origen: 'profesional' };
  const problemas = verificarVariante(v, act, { recursos });
  return { ...v, estado: problemas.length ? 'borrador' : 'verificada', problemas, aprobadaPor: null, historial: [...variante.historial, { fecha: ahora, estado: problemas.length ? 'borrador' : 'verificada', nota: `Modificada a la versión ${v.version}.`, persona }] };
}

export const retirar = (variante, { ahora = Date.now(), persona = null } = {}) => ({ ...variante, estado: 'retirada', historial: [...variante.historial, { fecha: ahora, estado: 'retirada', persona }] });

// Registro de uso: qué versión se usó en qué ensayo de demostración o sesión.
export const registrarUso = (variante, { donde, ahora = Date.now() }) => ({ ...variante, usos: [...variante.usos, { fecha: ahora, version: variante.version, donde }].slice(-200) });

// Aplica una variante aprobada a la actividad (solo presentación).
export function aplicar(act, variante) {
  if (!variante || variante.estado !== 'aprobada') return act;
  const c = variante.cambios ?? {};
  return {
    ...act,
    consigna: c.consigna ?? act.consigna,
    conjuntos: c.conjunto ? [c.conjunto, ...(act.conjuntos ?? [])] : act.conjuntos,
    rutinas: c.rutina ? [c.rutina, ...(act.rutinas ?? [])] : act.rutinas,
  };
}
