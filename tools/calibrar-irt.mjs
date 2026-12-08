// Calibra el banco de ítems con el modelo de Rasch (tanda 15; Documento Maestro M14.2), fuera de la
// tableta, con los registros por ensayo de muchos niños, y lo guarda en el campo «banco» de
// config/modelos.json.
//
//   node tools/calibrar-irt.mjs registro-*.csv [--minimo-ninos 30]
//
// Por actividad: solo ensayos con respuesta, sin sondas ni interrupciones. Los ítems con menos de 10
// respuestas se dejan fuera. La aplicación usa estos parámetros para estimar θ por niño.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parsearCSV } from '../src/compuerta.js';
import { calibrarRasch } from '../src/modelos/irt.js';

const verdadero = (v) => v === true || v === 'true';

export function calibrar(filas, { minimoNinos = 30, minimoRespuestas = 10, fecha = new Date().toISOString().slice(0, 10) } = {}) {
  const actividades = {};
  for (const act of [...new Set(filas.map((f) => f.actividad))].sort()) {
    const deAct = filas.filter((f) => f.actividad === act && !verdadero(f.sonda) && !verdadero(f.omision) && !verdadero(f.interrumpido) && f.opcion_elegida_id);
    const porItem = new Map();
    for (const f of deAct) porItem.set(f.item, (porItem.get(f.item) ?? 0) + 1);
    const personas = {};
    for (const f of deAct) if (porItem.get(f.item) >= minimoRespuestas) (personas[f.codigo_nino] ??= []).push({ item: f.item, acierto: verdadero(f.acierto) });
    if (Object.keys(personas).length < minimoNinos) continue;
    actividades[act] = { version: fecha, ninos: Object.keys(personas).length, items: calibrarRasch(personas) };
  }
  return { modelo: 'Rasch (3PL con a = 1 y g = 1/opciones al estimar θ)', fecha, actividades };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--minimo-ninos');
  const minimoNinos = i >= 0 ? Number(args[i + 1]) : 30;
  const archivos = args.filter((a, k) => !a.startsWith('--') && args[k - 1] !== '--minimo-ninos');
  if (!archivos.length) {
    console.error('Uso: node tools/calibrar-irt.mjs registro-*.csv [--minimo-ninos 30]');
    process.exit(1);
  }
  const banco = calibrar(archivos.flatMap((a) => parsearCSV(readFileSync(a, 'utf8'))), { minimoNinos });
  const ruta = new URL('../config/modelos.json', import.meta.url);
  const config = JSON.parse(readFileSync(ruta, 'utf8'));
  writeFileSync(ruta, JSON.stringify({ ...config, banco }, null, 1) + '\n');
  console.log(`Actividades calibradas: ${Object.keys(banco.actividades).join(', ') || 'ninguna (faltan niños)'}. Guardado en config/modelos.json.`);
}
