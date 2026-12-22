// Mapa de habilidades como grafo (etapa 8D; docs/architecture/skills-graph.md). Lógica pura, sin DOM.
// Disposición determinista (sin simulación de fuerzas: el mismo mapa da siempre el mismo dibujo y
// la memoria espacial del profesional se conserva), estados visuales de evidencia, relaciones y filtros.

// Estados visuales del mapa. NO son niveles clínicos ni etiquetas de capacidad: describen cuánta
// evidencia hay en las tareas. Cada uno tiene forma propia (no solo color).
export const ESTADOS_VISUALES = Object.freeze({
  sin_informacion: { nombre: 'Sin información suficiente', relleno: 0, trazo: 'discontinuo', marca: null, descripcion: 'Todavía no hay respuestas de esta habilidad en las actividades de la tableta. No dice nada del niño: solo que no se ha medido.' },
  observacion: { nombre: 'En observación', relleno: 0.15, trazo: 'punteado', marca: null, descripcion: 'Hay menos de 12 respuestas o solo registros del terapeuta: muy poco para leer una tendencia.' },
  practica: { nombre: 'En práctica', relleno: 0.35, trazo: 'continuo', marca: null, descripcion: 'Hay respuestas suficientes y la proporción de aciertos todavía es baja o varía mucho entre sesiones.' },
  emergente: { nombre: 'Evidencia emergente', relleno: 0.6, trazo: 'continuo', marca: null, descripcion: 'Los aciertos empiezan a sostenerse, pero el intervalo de 95 % todavía no supera el criterio de la habilidad.' },
  consistente: { nombre: 'Evidencia consistente', relleno: 1, trazo: 'continuo', marca: null, descripcion: 'El intervalo de 95 % supera el criterio en la tarea. Es dominio en la tarea de la tableta, no competencia en la vida diaria.' },
  retencion: { nombre: 'Retención observada', relleno: 1, trazo: 'continuo', marca: 'arco', descripcion: 'Además se mantuvo tras 7 días o más sin practicarla.' },
  generalizacion: { nombre: 'Generalización observada', relleno: 1, trazo: 'continuo', marca: 'anillo', descripcion: 'Además apareció con otro material, otra actividad, otra modalidad o en otro contexto (por ejemplo, registrado por la familia).' },
});

export function estadoVisual(h) {
  if (!h) return 'sin_informacion';
  if (h.estado === 'registro_profesional') return h.registros?.length ? 'observacion' : 'sin_informacion';
  if (h.estado === 'sin_datos') return 'sin_informacion';
  if ((h.n ?? 0) < 12) return 'observacion';
  if (h.estado === 'consolidada') return h.generalizacion?.estado === 'observada' ? 'generalizacion' : 'retencion';
  if (h.estado === 'dominio_estadistico') return h.generalizacion?.estado === 'observada' ? 'generalizacion' : h.retencion?.sostenida ? 'retencion' : 'consistente';
  if (h.estado === 'emergente') return 'emergente';
  return 'practica';
}

// Nombres cortos para la vista general (el completo va en la etiqueta accesible y al acercar).
export const CORTOS = Object.freeze({
  comunicacion_receptiva: 'Receptiva', comunicacion_expresiva: 'Expresiva', atencion_conjunta: 'At. conjunta', atencion_participacion: 'Participación',
  memoria_trabajo: 'Memoria', discriminacion_visual: 'Visual', discriminacion_auditiva: 'Auditiva', asociacion: 'Asociación', clasificacion: 'Clasificación',
  secuenciacion: 'Secuencias', resolucion_problemas: 'Problemas', flexibilidad_cognitiva: 'Flexibilidad', funciones_ejecutivas: 'F. ejecutivas', imitacion: 'Imitación',
  habilidades_adaptativas: 'Adaptativas', autonomia: 'Autonomía', comprension_instrucciones: 'Instrucciones', aprendizaje_funcional: 'Funcional',
  social_comunicacion_funcional: 'Social', academicas_iniciales: 'Académicas',
});

export const ANCHO = 1000;
export const ALTO = 760;

// Disposición: dominios en una elipse; habilidades hacia afuera de su dominio, en abanico.
export function disponer(mapa, { ancho = ANCHO, alto = ALTO } = {}) {
  const cx = ancho / 2;
  const cy = alto / 2;
  const rx = ancho * 0.29;
  const ry = alto * 0.29;
  const D = mapa.dominios.length;
  const dominios = mapa.dominios.map((d, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / D;
    return { id: d.id, nombre: d.nombre, corto: CORTOS[d.id] ?? d.nombre, angulo: a, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
  const porId = new Map(dominios.map((d) => [d.id, d]));
  const habilidades = [];
  for (const d of dominios) {
    const hs = mapa.habilidades.filter((h) => h.dominio === d.id);
    hs.forEach((h, j) => {
      const abanico = (j - (hs.length - 1) / 2) * 0.22;
      const a = d.angulo + abanico;
      const r = 1.38 + (j % 2) * 0.16;
      const x = cx + rx * r * Math.cos(a);
      const y = cy + ry * r * Math.sin(a);
      // Etiqueta hacia afuera del centro (al lado del nodo), así las habilidades hermanas no se enciman.
      const ancla = x < cx - 30 ? 'end' : x > cx + 30 ? 'start' : 'middle';
      habilidades.push({ id: h.id, nombre: h.nombre, dominio: d.id, x, y, ancla, dx: ancla === 'end' ? -24 : ancla === 'start' ? 24 : 0, dy: ancla === 'middle' ? (y < cy ? -26 : 34) : 5 });
    });
  }
  return { dominios, habilidades, centro: { x: cx, y: cy }, dominio: (id) => porId.get(id) };
}

// Relaciones: pertenencia (dominio → habilidad), prerrequisito sugerido y actividad compartida.
export function relaciones(mapa) {
  const out = [];
  for (const h of mapa.habilidades) out.push({ tipo: 'pertenece', de: h.dominio, a: h.id });
  for (const h of mapa.habilidades) for (const r of h.prerrequisitos ?? []) out.push({ tipo: 'sugerido', de: r.id, a: h.id, nota: r.justificacion });
  const porAct = new Map();
  for (const h of mapa.habilidades) for (const a of h.actividades ?? []) porAct.set(a.id, [...(porAct.get(a.id) ?? []), h.id]);
  for (const [act, hs] of porAct) for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) out.push({ tipo: 'actividad', de: hs[i], a: hs[j], actividad: act });
  return out;
}

// Habilidades relacionadas con una (para iluminarlas al seleccionarla).
export function relacionadas(id, rels) {
  return [...new Set(rels.filter((r) => r.tipo !== 'pertenece' && (r.de === id || r.a === id)).map((r) => (r.de === id ? r.a : r.de)))];
}

// Filtros: estados visuales, dominio, solo con objetivo activo. Devuelve el conjunto que cumple.
export function filtrar(habilidades, { estados = [], dominio = null, conObjetivo = false, objetivos = [] } = {}) {
  const conObj = new Set(objetivos.filter((o) => o.estado === 'activo').map((o) => o.habilidad));
  return new Set(
    habilidades
      .filter((h) => (!estados.length || estados.includes(estadoVisual(h))) && (!dominio || h.dominio === dominio) && (!conObjetivo || conObj.has(h.id)))
      .map((h) => h.id),
  );
}

// Cambios de estado visual entre dos análisis (para la transición entre periodos).
export function cambiosEntre(antes, despues) {
  const a = new Map((antes?.habilidades ?? []).map((h) => [h.id, estadoVisual(h)]));
  return (despues?.habilidades ?? []).filter((h) => a.has(h.id) && a.get(h.id) !== estadoVisual(h)).map((h) => ({ id: h.id, de: a.get(h.id), a: estadoVisual(h) }));
}
