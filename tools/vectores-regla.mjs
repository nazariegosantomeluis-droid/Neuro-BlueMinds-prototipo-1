// Genera test/vectores/regla-y-banda.json (revisión integral, MOD-13): casos para reimplementar en
// otro programa (H3.7, en R) la regla de adaptación (Modelo 9.1 y 9.2) y la banda de variación del
// panel (Modelo 6.3; decisión R12), además de los indicadores (test/vectores/indicadores.json).
//
//   node tools/vectores-regla.mjs          escribe el archivo
//   test/vectores-regla.test.js            falla si el archivo no coincide con lo generado
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rng, seedOf } from '../src/engine/selector.js';
import { proponer } from '../src/adaptacion.js';
import { bandaDeVariacion, bandaBinomial, rangoBinomial, ladoFuera } from '../src/panel/panel.js';
import { PARAMETROS, VERSION_INDICADORES } from '../src/indicadores/parametros.js';

export const RUTA_VECTORES_REGLA = new URL('../test/vectores/regla-y-banda.json', import.meta.url);
const BANDAS = ['B1', 'B2', 'B3', 'B4'];
const COLUMNAS = ['ensayo', 'acierto', 'omision', 'anticipatoria', 'interrumpido', 'perdida_foco', 'fallo_tecnico', 'tr_bruto_ms', 'peso_calidad', 'sonda', 'banda'];

// Un bloque de n ensayos: desenlace de cada uno con el generador sembrado; banda fija.
function bloque({ semilla, n = 30, pAcierto, pOmision = 0, pAnticip = 0, banda = 'B2' }) {
  const u = rng(seedOf(semilla));
  return Array.from({ length: n }, (_, i) => {
    const x = u();
    const omision = x < pOmision;
    const anticipatoria = !omision && x < pOmision + pAnticip;
    const acierto = !omision && u() < pAcierto;
    return { ensayo: i + 1, acierto, omision, anticipatoria, interrumpido: false, perdida_foco: false, fallo_tecnico: false, tr_bruto_ms: omision ? null : anticipatoria ? 100 : 900, peso_calidad: anticipatoria ? 0 : 1, sonda: false, banda };
  });
}
const fila = (r) => Object.fromEntries(COLUMNAS.map((c) => [c, r[c] ?? null]));

export function generarVectoresRegla() {
  const regla = [
    { nombre: 'precision-alta', descripcion: 'Precisión cercana a 0.95 sin omisiones: dos ventanas seguidas por arriba de 0.85 proponen subir.', filas: bloque({ semilla: 'r1', pAcierto: 0.95 }) },
    { nombre: 'precision-media', descripcion: 'Precisión cercana a 0.78: mantener.', filas: bloque({ semilla: 'r2', pAcierto: 0.78 }) },
    { nombre: 'precision-baja', descripcion: 'Precisión cercana a 0.5: bajar.', filas: bloque({ semilla: 'r3', pAcierto: 0.5 }) },
    { nombre: 'omisiones-sin-linea-base', descripcion: 'Sin línea base, 3 o más omisiones en una ventana son señal de regulación: pausa y bajar.', filas: bloque({ semilla: 'r4', pAcierto: 0.9, pOmision: 0.3 }) },
  ].map((c) => ({ ...c, filas: c.filas.map(fila), salidas: proponer(c.filas, { bandas: BANDAS }) }));

  const banda = [
    { nombre: 'continua', linea_base: [812.4, 790.1, 845.7, 801.3, 828.9], siguientes: [835.2, 990.4, 1002.8, 640.0] },
    { nombre: 'proporcion-mad-cero', linea_base: [1, 1, 1, 0.9667, 1], siguientes: [0.9667, 0.9333, 1] },
    // Decisión P8: con 3 valores de línea base no hay banda.
    { nombre: 'tres-valores', linea_base: [0.62, 0.71, 0.66], siguientes: [0.9, 0.4] },
  ].map((c) => {
    const b = bandaDeVariacion(c.linea_base);
    return { ...c, banda: b, lados: c.siguientes.map((v) => ladoFuera(v, b)) };
  });
  // Decisión P7: banda binomial de A4 y A5 (eventos y ensayos de las 5 sesiones de la línea base;
  // siguientes: eventos con sus ensayos). Fuera si la cola binomial exacta es menor de alfa / 2.
  const binomial = [
    { nombre: 'omisiones-casi-cero', linea_base: [0, 0, 1, 0, 0].map((e) => ({ eventos: e, ensayos: 30 })), siguientes: [{ eventos: 1, ensayos: 30 }, { eventos: 3, ensayos: 30 }, { eventos: 5, ensayos: 30 }] },
    { nombre: 'prematuras-moderadas', linea_base: [3, 5, 2, 4, 6].map((e) => ({ eventos: e, ensayos: 30 })), siguientes: [{ eventos: 0, ensayos: 30 }, { eventos: 4, ensayos: 25 }, { eventos: 12, ensayos: 30 }] },
  ].map((c) => {
    const b = bandaBinomial(c.linea_base);
    return { ...c, banda: b, rangos: c.siguientes.map((x) => rangoBinomial(b, x.ensayos)), lados: c.siguientes.map((x) => ladoFuera(x.eventos / x.ensayos, b, x.ensayos)) };
  });

  return {
    descripcion: 'Vectores de la regla de adaptación (proponer, Modelo 9.1 y 9.2; señal de regulación con decisión P9) y de la banda de variación del panel (mediana ± k MAD escalada con las 5 sesiones de la línea base, Modelo 6.3, R12 y P8; banda binomial de A4 y A5, P7). Con las entradas, las salidas deben coincidir exactamente.',
    version_indicadores: VERSION_INDICADORES,
    parametros: { adaptacion: PARAMETROS.adaptacion, regulacion: PARAMETROS.regulacion, bandaVariacion: PARAMETROS.bandaVariacion, madEscala: PARAMETROS.madEscala },
    bandas: BANDAS,
    regla,
    banda,
    binomial,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const v = generarVectoresRegla();
  writeFileSync(RUTA_VECTORES_REGLA, JSON.stringify(v, null, 1) + '\n');
  console.log(`Escrito test/vectores/regla-y-banda.json: ${v.regla.length} casos de la regla y ${v.banda.length} de la banda.`);
}
