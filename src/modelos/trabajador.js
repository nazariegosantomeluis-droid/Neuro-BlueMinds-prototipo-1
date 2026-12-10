// Web Worker de los modelos del niño (etapa 1, hallazgo E-03): los cálculos (bootstrap, máxima
// verosimilitud) corren fuera del hilo de la interfaz. Recibe los argumentos de `modelosDelNino` y
// devuelve { ok, m } o { ok: false, error }. No toca el registro ni el almacén.
import { modelosDelNino } from './datos.js';

self.onmessage = (e) => {
  try {
    self.postMessage({ ok: true, m: modelosDelNino(e.data) });
  } catch (err) {
    self.postMessage({ ok: false, error: String(err?.message ?? err) });
  }
};
