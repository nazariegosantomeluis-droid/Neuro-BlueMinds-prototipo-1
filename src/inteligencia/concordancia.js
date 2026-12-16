// Concordancia de evidencia (etapa 3, lote L12). Lógica pura, sin DOM.
//
// Junto a cada recomendación de dificultad o apoyo (REC-02 a REC-05) dice qué muestran dos componentes
// descriptivos sobre la MISMA serie (precisión sin apoyo por sesión en esa actividad y banda):
//   MOD-07 · tendencia con filtro de Kalman: ¿la serie sube, baja o no tiene dirección clara?
//   MOD-08 · puntos de cambio: ¿hubo un cambio de nivel en las últimas sesiones?
// Y si eso coincide con la dirección que supone la recomendación. Es una SEGUNDA LECTURA para el
// profesional: no cambia la recomendación ni la respalda (los dos componentes son descriptivos; R7).
//
// MOD-03 (curva de adquisición por ítem) y MOD-12 (red bayesiana de la sesión) necesitan datos por ítem
// o por indicador que el motor no tiene en esta vista; se suman cuando se calculen en el mismo hilo.
import { tendencia, puntosDeCambio, MINIMO_TENDENCIA } from '../modelos/longitudinal.js';

export const VERSION_CONCORDANCIA = 'L12 1.0.0';
export const SESIONES_RECIENTES = 3; // un cambio de nivel «reciente» ocurrió en las últimas 3 sesiones
const MINIMO_POR_SESION = 5; // respuestas sin apoyo en la banda para que la sesión cuente en la serie

// Qué dirección supone cada regla: «alto» = el desempeño en la banda es alto; «bajo» = es bajo.
const SUPONE = { 'REC-02': 'bajo', 'REC-03': 'bajo', 'REC-04': 'alto', 'REC-05': 'alto' };

export function serieDeBanda(observaciones, actividad, banda) {
  return observaciones
    .filter((o) => o.actividad === actividad && !o.resumida && Array.isArray(o.secuencia))
    .sort((a, b) => (a.fecha ?? 0) - (b.fecha ?? 0))
    .map((o) => o.secuencia.filter((s) => s.banda === banda))
    .filter((s) => s.length >= MINIMO_POR_SESION)
    .map((s) => s.filter((x) => x.acierto).length / s.length);
}

const media = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

export function concordanciaDe(rec, observaciones = []) {
  const supone = SUPONE[rec?.regla];
  if (!supone || !rec.actividad || !rec.banda) return null;
  const ys = serieDeBanda(observaciones, rec.actividad, rec.banda);
  const lecturas = [];

  const t = tendencia(ys);
  if (!t.disponible) {
    lecturas.push({ componente: 'MOD-07', estado: 'sin_datos', texto: `Tendencia: hacen falta ${MINIMO_TENDENCIA} sesiones con 5 respuestas sin apoyo o más en ${rec.banda}; hay ${ys.length}.` });
  } else {
    const [lo, hi] = t.ultimo.pendienteIC;
    const dir = lo > 0 ? 'sube' : hi < 0 ? 'baja' : 'estable';
    const coincide = dir === 'estable' ? null : (dir === 'sube') === (supone === 'alto');
    lecturas.push({ componente: 'MOD-07', estado: coincide === null ? 'neutra' : coincide ? 'coincide' : 'discrepa', direccion: dir, texto: dir === 'estable' ? `Tendencia (${ys.length} sesiones): sin dirección clara; ni a favor ni en contra.` : `Tendencia (${ys.length} sesiones): la precisión ${dir === 'sube' ? 'sube' : 'baja'}; ${coincide ? 'coincide con' : 'va en contra de'} lo que supone la recomendación.` });
  }

  if (ys.length < 6) {
    lecturas.push({ componente: 'MOD-08', estado: 'sin_datos', texto: `Puntos de cambio: hacen falta 6 sesiones en ${rec.banda}; hay ${ys.length}.` });
  } else {
    const cortes = puntosDeCambio(ys);
    const ultimo = cortes.at(-1);
    if (ultimo === undefined || ys.length - ultimo > SESIONES_RECIENTES) {
      lecturas.push({ componente: 'MOD-08', estado: 'neutra', texto: 'Puntos de cambio: ningún cambio de nivel en las últimas 3 sesiones.' });
    } else {
      const antes = cortes.length > 1 ? ys.slice(cortes.at(-2), ultimo) : ys.slice(0, ultimo);
      const arriba = media(ys.slice(ultimo)) > media(antes);
      const coincide = arriba === (supone === 'alto');
      lecturas.push({ componente: 'MOD-08', estado: coincide ? 'coincide' : 'discrepa', texto: `Puntos de cambio: hace ${ys.length - ultimo} ${ys.length - ultimo === 1 ? 'sesión' : 'sesiones'} el nivel cambió hacia ${arriba ? 'arriba' : 'abajo'}; ${coincide ? 'coincide con' : 'va en contra de'} lo que supone la recomendación.` });
    }
  }

  const coinciden = lecturas.filter((l) => l.estado === 'coincide').length;
  const discrepan = lecturas.filter((l) => l.estado === 'discrepa').length;
  const conDatos = lecturas.filter((l) => l.estado !== 'sin_datos').length;
  const resumen = !conDatos
    ? 'Todavía no hay sesiones suficientes para una segunda lectura.'
    : discrepan
      ? `${discrepan} de ${conDatos} ${conDatos === 1 ? 'lectura va' : 'lecturas van'} en contra: conviene mirar el registro antes de decidir.`
      : coinciden
        ? `${coinciden} de ${conDatos} ${conDatos === 1 ? 'lectura coincide' : 'lecturas coinciden'} con la recomendación; ninguna va en contra.`
        : 'Las lecturas no apuntan en ninguna dirección: ni a favor ni en contra.';
  return { version: VERSION_CONCORDANCIA, supone, serie: ys, lecturas, coinciden, discrepan, conDatos, resumen, limite: 'Segunda lectura con componentes descriptivos: no cambia ni respalda la recomendación.' };
}
