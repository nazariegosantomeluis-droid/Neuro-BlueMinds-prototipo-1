// Mapa de habilidades (etapa 7; docs/architecture/skills-graph.md). Lógica pura, sin DOM.
// Valida config/mapa-habilidades.json contra las fichas y calcula qué dominios quedan sin
// actividad (las brechas que guían la biblioteca educativa).

export const MEDIDAS = ['acierto', 'respuesta', 'observacion_profesional'];
export const ESTADOS_VALIDACION = ['propuesta', 'investigacion', 'revisada', 'validada', 'fuera_de_alcance'];
export const PESOS = ['principal', 'secundaria'];
export const CONFIANZAS = ['baja', 'media', 'alta'];

export class MapaError extends Error {}

// Revisa el mapa. fichas: { id: ficha }. Devuelve la lista de problemas (vacía si está bien).
export function validarMapa(mapa, fichas = {}) {
  const p = [];
  if (!mapa?.version) p.push('El mapa no tiene versión.');
  const dominios = new Set((mapa?.dominios ?? []).map((d) => d.id));
  if (dominios.size !== (mapa?.dominios ?? []).length) p.push('Hay dominios repetidos.');
  const ids = new Set();
  for (const h of mapa?.habilidades ?? []) {
    const donde = h.id ?? '(sin id)';
    if (!/^HAB-[A-Z]{2}-\d{2}$/.test(h.id ?? '')) p.push(`${donde}: id con formato distinto de HAB-XX-00.`);
    if (ids.has(h.id)) p.push(`${donde}: id repetido.`);
    ids.add(h.id);
    if (!dominios.has(h.dominio)) p.push(`${donde}: dominio desconocido ${h.dominio}.`);
    if (!h.definicionOperacional) p.push(`${donde}: falta la definición operacional.`);
    if (!MEDIDAS.includes(h.medida)) p.push(`${donde}: medida desconocida ${h.medida}.`);
    if (!ESTADOS_VALIDACION.includes(h.estadoValidacion)) p.push(`${donde}: estado de validación desconocido.`);
    if (!CONFIANZAS.includes(h.confianza)) p.push(`${donde}: confianza desconocida.`);
    if (!h.evidencia) p.push(`${donde}: falta la evidencia (aunque sea «pendiente»).`);
    for (const a of h.actividades ?? []) {
      if (!PESOS.includes(a.peso)) p.push(`${donde}: peso desconocido en ${a.id}.`);
      if (Object.keys(fichas).length && !fichas[a.id]) p.push(`${donde}: la actividad ${a.id} no tiene ficha.`);
    }
    if (h.medida !== 'observacion_profesional' && !(h.actividades ?? []).length && !h.sinActividad) p.push(`${donde}: medida en la tableta sin actividad ni propuesta.`);
  }
  for (const h of mapa?.habilidades ?? [])
    for (const r of h.prerrequisitos ?? []) {
      if (!ids.has(r.id)) p.push(`${h.id}: prerrequisito desconocido ${r.id}.`);
      if (!r.justificacion) p.push(`${h.id}: prerrequisito ${r.id} sin justificación.`);
    }
  if (hayCiclo(mapa)) p.push('Los prerrequisitos forman un ciclo.');
  return p;
}

function hayCiclo(mapa) {
  const sig = new Map((mapa?.habilidades ?? []).map((h) => [h.id, (h.prerrequisitos ?? []).map((r) => r.id)]));
  const estado = new Map();
  const visitar = (id) => {
    if (estado.get(id) === 1) return true;
    if (estado.get(id) === 2) return false;
    estado.set(id, 1);
    for (const s of sig.get(id) ?? []) if (visitar(s)) return true;
    estado.set(id, 2);
    return false;
  };
  return [...sig.keys()].some(visitar);
}

export function cargarMapa(mapa, fichas = {}) {
  const problemas = validarMapa(mapa, fichas);
  if (problemas.length) throw new MapaError(`Mapa de habilidades con problemas:\n${problemas.join('\n')}`);
  return mapa;
}

// Criterio de una habilidad: el suyo sobre el del mapa.
export const criterioDeHabilidad = (mapa, h) => ({ ...mapa.criterioPorDefecto, ...(h.criterio ?? {}) });

// Habilidades que ejercita una actividad.
export const habilidadesDe = (mapa, actividad) => mapa.habilidades.filter((h) => (h.actividades ?? []).some((a) => a.id === actividad));

// Actividades de una habilidad (las principales primero).
export const actividadesDe = (h) => [...(h.actividades ?? [])].sort((a, b) => (a.peso === 'principal' ? -1 : 0) - (b.peso === 'principal' ? -1 : 0));

// Cobertura por dominio: cuántas habilidades tiene y cuántas se miden con una actividad.
export function cobertura(mapa) {
  return mapa.dominios.map((d) => {
    const hs = mapa.habilidades.filter((h) => h.dominio === d.id);
    const conActividad = hs.filter((h) => (h.actividades ?? []).length);
    const fuera = hs.length > 0 && hs.every((h) => h.estadoValidacion === 'fuera_de_alcance');
    return {
      dominio: d.id,
      nombre: d.nombre,
      habilidades: hs.length,
      conActividad: conActividad.length,
      actividades: [...new Set(conActividad.flatMap((h) => h.actividades.map((a) => a.id)))].sort(),
      estado: fuera ? 'fuera_de_alcance' : !hs.length ? 'sin_habilidades' : conActividad.length ? 'cubierto' : 'brecha',
      propuestas: hs.map((h) => h.sinActividad).filter(Boolean),
    };
  });
}

export const brechas = (mapa) => cobertura(mapa).filter((c) => c.estado === 'brecha' || c.estado === 'sin_habilidades');
