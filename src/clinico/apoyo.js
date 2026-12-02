// Apoyo por ensayo (tanda 11, idea 3 del análisis de novedad). Un toque opcional y discreto del
// terapeuta marca el nivel de apoyo de cada ensayo; el panel muestra el desempeño con y sin apoyo y,
// con dos observadores, su acuerdo. Opcional y desactivado por defecto en modo de estudio: el
// Protocolo 5.4 pide el mismo tipo de apoyo en todas las sesiones de una fase y registra el nivel de
// apoyo por bloque (`nivel_apoyo` de sesiones.csv), que no cambia.
import { wilson } from '../indicadores/estadistica.js';

export const NIVELES = ['ninguno', 'gestual', 'verbal', 'fisico'];
// En modo de estudio está apagado aunque se pida (hasta que el Protocolo lo incluya).
export const activoEn = ({ estudio, pedido = false }) => !estudio && Boolean(pedido);

// Columna `apoyo` del registro: null si no se marcó; si se marcó, uno de NIVELES.
export const valorDeApoyo = (nivel) => (NIVELES.includes(nivel) ? nivel : null);

// Desempeño con y sin apoyo: aciertos sobre ensayos con respuesta (R3), con intervalo de Wilson.
export function desempenoPorApoyo(filas) {
  const con = filas.filter((r) => !r.omision && !r.interrumpido && !r.sonda && r.apoyo);
  const grupo = (fs) => {
    const a = fs.filter((r) => r.acierto).length;
    return { aciertos: a, n: fs.length, proporcion: fs.length ? a / fs.length : null, ic: wilson(a, fs.length) };
  };
  return { sinApoyo: grupo(con.filter((r) => r.apoyo === 'ninguno')), conApoyo: grupo(con.filter((r) => r.apoyo !== 'ninguno')), sinMarcar: filas.filter((r) => !r.apoyo).length };
}

// Acuerdo entre dos observadores sobre los mismos ensayos: proporción de acuerdo y kappa de Cohen.
export function acuerdo(a, b) {
  const pares = a.map((x, i) => [x, b[i]]).filter(([x, y]) => NIVELES.includes(x) && NIVELES.includes(y));
  const n = pares.length;
  if (!n) return null;
  const po = pares.filter(([x, y]) => x === y).length / n;
  const pe = NIVELES.reduce((s, k) => s + (pares.filter(([x]) => x === k).length / n) * (pares.filter(([, y]) => y === k).length / n), 0);
  return { n, acuerdo: po, kappa: pe === 1 ? null : (po - pe) / (1 - pe) };
}

// ---------- Marcas por ensayo (pantalla del niño y #clinico; tanda 12) ----------

// El terapeuta marca durante el bloque con un botón discreto: queda en la columna `apoyo` del registro.
// Un segundo observador anota después en #clinico: sus marcas van en la fila de la sesión
// (sesiones.csv, `apoyo_segundo_observador`: [{ bloque, ensayo, nivel }]).

// Filas con la columna `apoyo` del segundo observador (null si no anotó ese ensayo).
export const filasDelSegundo = (filas, marcas = []) =>
  filas.map((r) => ({ ...r, apoyo: valorDeApoyo(marcas.find((m) => m.bloque === r.bloque && m.ensayo === r.ensayo)?.nivel) }));

// Reemplaza las marcas del segundo observador en un bloque.
export const conMarcas = (todas, nuevas, bloque) => [...(todas ?? []).filter((m) => m.bloque !== bloque), ...nuevas];
