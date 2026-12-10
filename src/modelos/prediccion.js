// Predicción entrenada (Documento Maestro M8.3; tanda 15, modo clínico).
//
// Un modelo logístico que estima la probabilidad de que la PRÓXIMA sesión termine antes de tiempo, a
// partir de los indicadores de la última. La aplicación NO trae un modelo: todavía no hay datos para
// entrenarlo. Se entrena fuera de la tableta con `node tools/entrenar-prediccion.mjs` sobre datos
// importados del estudio o de consultorios con consentimiento, y se publica en
// config/modelos.json (campo prediccion). La aplicación solo lo usa si su validación cruzada lo respalda
// (AUC ≥ 0.70 con 200 sesiones o más) y siempre muestra esas cifras junto a la probabilidad. Nunca
// decide nada.
export const VARIABLES = ['A1', 'A3', 'A4', 'A5', 'duracion_min', 'participacion'];
export const REQUISITOS = { sesiones: 200, auc: 0.7 };

export const sigmoide = (x) => 1 / (1 + Math.exp(-x));

// Variables de una sesión: indicadores promedio entre actividades, duración y participación.
export function variablesDeSesion({ indicadores = [], sesion = {} }) {
  const prom = (id) => {
    const v = indicadores.filter((x) => x.indicador === id && x.disponible && Number.isFinite(x.valor)).map((x) => x.valor);
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  };
  const dur = Number.isFinite(sesion.duracion_uso_ms) ? sesion.duracion_uso_ms / 60000 : null;
  const part = Number.isFinite(Number(sesion.participacion)) && sesion.participacion !== null && sesion.participacion !== '' ? Number(sesion.participacion) : null;
  return { A1: prom('A1'), A3: prom('A3'), A4: prom('A4'), A5: prom('A5'), duracion_min: dur, participacion: part };
}

// modelo: el JSON de tools/entrenar-prediccion.mjs. Variables faltantes se imputan con la media de
// entrenamiento (z = 0) y se dicen.
export function predecir(modelo, x) {
  if (!modelo) return { disponible: false, motivo: 'No hay un modelo entrenado. Se entrena con datos reales, fuera de la tableta.' };
  if (!(modelo.n >= REQUISITOS.sesiones && modelo.auc_cv >= REQUISITOS.auc))
    return { disponible: false, motivo: `El modelo no cumple los requisitos (${REQUISITOS.sesiones} sesiones y AUC de validación cruzada ≥ ${REQUISITOS.auc}).` };
  let z = modelo.intercepto;
  const faltantes = [];
  modelo.variables.forEach((v, i) => {
    const valor = x[v];
    if (valor === null || valor === undefined || !Number.isFinite(valor)) faltantes.push(v);
    else z += modelo.coeficientes[i] * ((valor - modelo.medias[i]) / modelo.desviaciones[i]);
  });
  return { disponible: true, probabilidad: sigmoide(z), faltantes, auc: modelo.auc_cv, brier: modelo.brier_cv, n: modelo.n, fecha: modelo.fecha };
}

// Entrenamiento: regresión logística con penalización L2 por descenso de gradiente sobre variables
// estandarizadas. filas: [{ ...variables, y: 0|1 }].
export function entrenarLogistica(filas, { variables = VARIABLES, l2 = 1, iteraciones = 3000, paso = 0.1 } = {}) {
  const medias = variables.map((v) => {
    const xs = filas.map((f) => f[v]).filter(Number.isFinite);
    return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0;
  });
  const desviaciones = variables.map((v, i) => {
    const xs = filas.map((f) => f[v]).filter(Number.isFinite);
    const s = xs.length > 1 ? Math.sqrt(xs.reduce((a, x) => a + (x - medias[i]) ** 2, 0) / (xs.length - 1)) : 1;
    return s || 1;
  });
  const X = filas.map((f) => variables.map((v, i) => (Number.isFinite(f[v]) ? (f[v] - medias[i]) / desviaciones[i] : 0)));
  const y = filas.map((f) => f.y);
  let w = new Array(variables.length).fill(0);
  let b = 0;
  const n = filas.length;
  for (let it = 0; it < iteraciones; it++) {
    const gw = new Array(variables.length).fill(0);
    let gb = 0;
    for (let k = 0; k < n; k++) {
      const p = sigmoide(b + X[k].reduce((s, x, j) => s + x * w[j], 0));
      const e = p - y[k];
      gb += e;
      for (let j = 0; j < w.length; j++) gw[j] += e * X[k][j];
    }
    b -= (paso * gb) / n;
    w = w.map((wj, j) => wj - paso * (gw[j] / n + (l2 * wj) / n));
  }
  return { variables, medias, desviaciones, coeficientes: w, intercepto: b };
}

// AUC (área bajo la curva ROC) por el estadístico de Mann–Whitney.
export function auc(puntajes, y) {
  const pos = puntajes.filter((_, i) => y[i] === 1);
  const neg = puntajes.filter((_, i) => y[i] === 0);
  if (!pos.length || !neg.length) return null;
  let s = 0;
  for (const p of pos) for (const q of neg) s += p > q ? 1 : p === q ? 0.5 : 0;
  return s / (pos.length * neg.length);
}

// Calibración (etapa 4 de la evolución). Recalibración logística y = a + b·logit(p) por máxima
// verosimilitud (Newton): b es la pendiente (1 = bien calibrado; menor de 1, probabilidades
// demasiado extremas) y a el intercepto con b libre. También la diferencia media (predicho menos
// observado) y el Brier. Se calcula con los puntajes de la validación cruzada, nunca con los de
// entrenamiento. Con menos de 2 casos de cada clase no hay calibración.
export function calibracion(puntajes, y) {
  const pares = puntajes.map((p, i) => [p, y[i]]).filter(([p, v]) => Number.isFinite(p) && (v === 0 || v === 1));
  const unos = pares.filter(([, v]) => v === 1).length;
  if (unos < 2 || pares.length - unos < 2) return null;
  const eps = 1e-6;
  const x = pares.map(([p]) => Math.log(Math.min(1 - eps, Math.max(eps, p)) / (1 - Math.min(1 - eps, Math.max(eps, p)))));
  const v = pares.map(([, t]) => t);
  let a = 0;
  let b = 1;
  for (let it = 0; it < 50; it++) {
    let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0;
    for (let k = 0; k < x.length; k++) {
      const q = sigmoide(a + b * x[k]);
      const w = q * (1 - q);
      g0 += v[k] - q;
      g1 += (v[k] - q) * x[k];
      h00 += w;
      h01 += w * x[k];
      h11 += w * x[k] * x[k];
    }
    const det = h00 * h11 - h01 * h01;
    if (!(Math.abs(det) > 1e-12)) break;
    const da = (h11 * g0 - h01 * g1) / det;
    const db = (h00 * g1 - h01 * g0) / det;
    a += da;
    b += db;
    if (Math.abs(da) + Math.abs(db) < 1e-9) break;
  }
  const n = pares.length;
  return {
    n,
    pendiente: b,
    intercepto: a,
    diferenciaMedia: pares.reduce((s, [p]) => s + p, 0) / n - unos / n,
    brier: pares.reduce((s, [p, t]) => s + (p - t) ** 2, 0) / n,
  };
}
