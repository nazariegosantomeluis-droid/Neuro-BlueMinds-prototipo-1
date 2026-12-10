// Entrena el modelo de predicción del modo clínico (tanda 15; src/modelos/prediccion.js) con datos
// reales importados, fuera de la tableta.
//
//   node tools/entrenar-prediccion.mjs --sesiones sesiones.csv --indicadores indicadores.csv [--folds 5]
//
// Objetivo: que la SIGUIENTE sesión del mismo niño termine antes de tiempo (terminada_antes). Variables:
// las de la última sesión (src/modelos/prediccion.js, VARIABLES). Valida con k pliegues agrupados
// por niño (un niño nunca está a la vez en entrenamiento y en prueba) y guarda el AUC y el Brier de la
// validación, y su calibración (pendiente e intercepto de la recalibración logística, etapa 4). La aplicación solo usa el modelo con 200 sesiones o más y AUC ≥ 0.70. Se guarda en el
// campo «prediccion» de config/modelos.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parsearCSV } from '../src/compuerta.js';
import { entrenarLogistica, auc, sigmoide, variablesDeSesion, VARIABLES, calibracion } from '../src/modelos/prediccion.js';

export function armarFilas(sesiones, indicadores) {
  const porSesion = new Map();
  for (const x of indicadores) porSesion.set(x.sesion_id, [...(porSesion.get(x.sesion_id) ?? []), { ...x, valor: x.valor === '' ? null : Number(x.valor), disponible: x.disponible === 'true' || x.disponible === true }]);
  const porNino = new Map();
  for (const s of sesiones) porNino.set(s.codigo_nino, [...(porNino.get(s.codigo_nino) ?? []), s]);
  const filas = [];
  for (const [nino, lista] of porNino) {
    const orden = [...lista].sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
    for (let k = 0; k + 1 < orden.length; k++) {
      const s = orden[k];
      const x = variablesDeSesion({ indicadores: porSesion.get(s.sesion_id) ?? [], sesion: { duracion_uso_ms: Number(s.duracion_uso_ms), participacion: s.participacion } });
      filas.push({ ...x, y: String(orden[k + 1].terminada_antes) === 'true' ? 1 : 0, nino });
    }
  }
  return filas;
}

export function entrenar(filas, { folds = 5, fecha = new Date().toISOString().slice(0, 10) } = {}) {
  const ninos = [...new Set(filas.map((f) => f.nino))].sort();
  const pliegue = new Map(ninos.map((n, i) => [n, i % folds]));
  const puntajes = new Array(filas.length);
  for (let k = 0; k < folds; k++) {
    const ent = filas.filter((f) => pliegue.get(f.nino) !== k);
    if (!ent.length) continue;
    const m = entrenarLogistica(ent);
    filas.forEach((f, i) => {
      if (pliegue.get(f.nino) !== k) return;
      const z = m.intercepto + m.variables.reduce((s, v, j) => s + m.coeficientes[j] * (Number.isFinite(f[v]) ? (f[v] - m.medias[j]) / m.desviaciones[j] : 0), 0);
      puntajes[i] = sigmoide(z);
    });
  }
  const y = filas.map((f) => f.y);
  const brier = filas.reduce((s, f, i) => s + (puntajes[i] - f.y) ** 2, 0) / filas.length;
  const final = entrenarLogistica(filas);
  const cal = calibracion(puntajes, y);
  return { version: '1', fecha, objetivo: 'terminada_antes en la sesión siguiente', n: filas.length, ninos: ninos.length, auc_cv: auc(puntajes, y), brier_cv: brier, calibracion_cv: cal ? { pendiente: cal.pendiente, intercepto: cal.intercepto, diferencia_media: cal.diferenciaMedia } : null, ...final };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const op = (n) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : null);
  if (!op('sesiones') || !op('indicadores')) {
    console.error('Uso: node tools/entrenar-prediccion.mjs --sesiones sesiones.csv --indicadores indicadores.csv [--folds 5]');
    process.exit(1);
  }
  const filas = armarFilas(parsearCSV(readFileSync(op('sesiones'), 'utf8')), parsearCSV(readFileSync(op('indicadores'), 'utf8')));
  const modelo = entrenar(filas, { folds: Number(op('folds') ?? 5) });
  const ruta = new URL('../config/modelos.json', import.meta.url);
  const config = JSON.parse(readFileSync(ruta, 'utf8'));
  writeFileSync(ruta, JSON.stringify({ ...config, prediccion: modelo }, null, 1) + '\n');
  console.log(`Modelo con ${modelo.n} sesiones de ${modelo.ninos} niños: AUC de validación ${modelo.auc_cv?.toFixed(3)}, Brier ${modelo.brier_cv.toFixed(3)}. Variables: ${VARIABLES.join(', ')}. Guardado en config/modelos.json.`);
}
