// Biblioteca multimodal de recursos (etapa 8F; docs/architecture/multimodal-platform.md). Lógica pura.
//
// Fuente única: items/licencias.csv (cada archivo del banco con su origen, autor, licencia y estado)
// y items/conceptos.json (categoría de cada concepto). No se duplica nada: la biblioteca es una vista
// con metadatos normalizados. Cada recurso tiene tipo, licencia, procedencia, versión (huella del
// registro) y estado de revisión. Los recursos generados o propios del profesional se agregan aparte,
// marcados «generado» o «propio» y «sin revisión», nunca mezclados con los aprobados.
export const TIPOS_RECURSO = { pictograma: 'Pictograma', imagen: 'Imagen o fotografía', audio: 'Audio', escena: 'Escena', secuencia: 'Secuencia', tarjeta: 'Tarjeta', plantilla: 'Plantilla', generado: 'Material generado' };
export const ESTADOS_REVISION = { verificado: 'Verificado', aprobado: 'Aprobado', propuesta: 'Propuesta sin revisión', revisar: 'Por revisar', retirado: 'Retirado', sin_revision: 'Sin revisión' };

const tipoDe = (fila) => (fila.archivo?.startsWith('assets/escenas/') ? 'escena' : fila.tipo === 'imagen' || fila.tipo === 'pictograma' || fila.tipo === 'audio' ? fila.tipo : null);

// filas: objetos de licencias.csv; conceptos: items/conceptos.json.
export function bibliotecaDeRecursos(filas, conceptos = { conceptos: [], categorias: [] }) {
  const cat = new Map(conceptos.conceptos.map((c) => [c.id, c]));
  const nombreCat = new Map(conceptos.categorias.map((c) => [c.id, c.nombre]));
  return filas
    .map((f) => {
      const tipo = tipoDe(f);
      if (!tipo) return null;
      const c = cat.get(f.concepto);
      const estado = ESTADOS_REVISION[f.estado] ? f.estado : 'sin_revision';
      return {
        id: f.archivo,
        ruta: f.archivo,
        tipo,
        concepto: f.concepto || null,
        nombre: c?.nombre ?? f.concepto ?? f.archivo.split('/').pop(),
        categoria: c ? nombreCat.get(c.categoria) ?? c.categoria : null,
        ejemplar: f.ejemplar || null,
        licencia: f.licencia || 'Sin licencia registrada',
        procedencia: [f.origen, f.autor].filter(Boolean).join(' · '),
        url: f.url_origen || null,
        version: `${f.id_origen || 'propio'}`,
        estado,
        notas: f.notas || '',
        usable: !!f.licencia && estado !== 'retirado',
      };
    })
    .filter(Boolean);
}

export function filtrarRecursos(recursos, { tipo = null, estado = null, categoria = null, texto = '' } = {}) {
  const q = texto.trim().toLowerCase();
  return recursos.filter((r) => (!tipo || r.tipo === tipo) && (!estado || r.estado === estado) && (!categoria || r.categoria === categoria) && (!q || `${r.nombre} ${r.concepto ?? ''} ${r.licencia} ${r.procedencia}`.toLowerCase().includes(q)));
}

export function resumenRecursos(recursos) {
  const por = (k) => Object.fromEntries([...new Set(recursos.map((r) => r[k]))].map((v) => [v, recursos.filter((r) => r[k] === v).length]));
  return { total: recursos.length, porTipo: por('tipo'), porEstado: por('estado'), porLicencia: por('licencia') };
}
