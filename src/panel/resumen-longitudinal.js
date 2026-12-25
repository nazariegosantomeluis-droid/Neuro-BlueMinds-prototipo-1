// Resumen longitudinal del panel (fase 3). Reúne lo que el motor ya calcula (src/inteligencia/), sin
// cálculos nuevos: el estado de cada habilidad trabajada (inferencia), la tendencia por sesión y su
// variabilidad, la retención tras 7 días o más, la generalización y la calidad del dato. Nunca en el
// modo de estudio (el motor se apaga ahí). Lógica sin pantalla: panel-pantalla.js la dibuja.
import { analizar } from '../inteligencia/motor.js';
import { serieHabilidad, tendenciaDe, retencionesDe } from '../inteligencia/longitudinal.js';
import { ESTADOS_HABILIDAD } from '../inteligencia/perfil.js';
import { leerTodo } from '../inteligencia/almacen-aprendizaje.js';

const GENERALIZACION = { observada: 'Observada', no_observada: 'No observada', sin_comprobar: 'Sin comprobar', no_aplica: 'No aplica' };
const TENDENCIA = { sube: 'Sube', baja: 'Baja', estable: 'Sin cambio claro', insuficiente: 'Datos insuficientes' };

// mapa: config/mapa-habilidades.json (lo carga quien llama). storage: el almacén cifrado.
export function resumenLongitudinal({ historial, fichas, mapa, nino, storage = null, estudio = false, ahora = Date.now() }) {
  if (estudio) return { desactivado: true };
  const r = analizar({ historial, fichas, mapa, nino, guardado: storage ? leerTodo(storage, nino.codigo) : {}, estudio: false, ahora });
  const obs = r.perfil.observaciones ?? [];
  const calidades = obs.map((o) => o.calidad).filter((c) => Number.isFinite(c));
  const habilidades = r.perfil.habilidades
    .filter((h) => (h.n ?? 0) > 0)
    .map((h) => {
      const def = mapa.habilidades.find((x) => x.id === h.id);
      const serie = def ? serieHabilidad(def, obs) : [];
      const t = tendenciaDe(serie);
      const ret = retencionesDe(serie);
      return {
        id: h.id,
        def: def ?? null, // para listar sus ensayos (src/trazabilidad.js)
        nombre: def?.nombre ?? h.id,
        estado: h.estado,
        estadoTexto: ESTADOS_HABILIDAD[h.estado] ?? h.estado,
        n: h.n,
        aciertos: h.a ?? null,
        ic: h.ic ?? null,
        tendencia: t.estado,
        tendenciaTexto: TENDENCIA[t.estado] ?? t.estado,
        variabilidad: t.variabilidad ?? null,
        retencion: h.retencion ? { dias: h.retencion.dias, sostenida: h.retencion.sostenida } : null,
        controlesRetencion: ret?.controles?.length ?? 0,
        generalizacion: h.generalizacion?.estado ?? 'sin_comprobar',
        generalizacionTexto: GENERALIZACION[h.generalizacion?.estado] ?? 'Sin comprobar',
      };
    });
  return {
    sesiones: historial.length,
    calidad: calidades.length ? { media: calidades.reduce((a, b) => a + b, 0) / calidades.length, minima: Math.min(...calidades), n: calidades.length } : null,
    habilidades,
    version: r.version ?? null,
  };
}
