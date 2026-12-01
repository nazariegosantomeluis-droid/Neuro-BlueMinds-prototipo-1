// Formato abierto (tanda 11, idea 5 del análisis de novedad). Genera, desde una sola fuente:
// - docs/datos/diccionario.md: cada columna del registro por ensayo, de sesiones, de indicadores y de
//   los lotes, con su tipo, su unidad y su regla;
// - docs/datos/esquemas/*.schema.json: esquemas JSON (2020-12) de esos archivos.
// La descripción de cada columna sale de las tablas del README (para que no haya dos textos que se
// desactualicen); el tipo, de los datos que produce la propia aplicación (simulador con el motor
// real), y la unidad, del nombre de la columna.
//
//   node tools/diccionario.mjs          escribe los archivos
//   test/formato-abierto.test.js        falla si no están al día o si un archivo exportado no cumple
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COLUMNS, SESION_COLUMNS, comoSeExporta } from '../src/engine/logger.js';
import { paraExportar } from '../src/engine/quality.js';
import { INDICADORES_COLUMNS, calcularIndicadores } from '../src/indicadores/exportar.js';
import { registrosDe, armarLote, VERSION_LOTE, FORMATO_LOTE } from '../src/transporte/formato.js';
import { simularSesiones } from './simular-sesiones.mjs';

const RAIZ = new URL('../', import.meta.url);
export const RUTA_DICCIONARIO = new URL('docs/datos/diccionario.md', RAIZ);
export const CARPETA_ESQUEMAS = new URL('docs/datos/esquemas/', RAIZ);

// Descripciones de las tablas del README entre dos encabezados.
function tablaDelReadme(readme, desde, hasta) {
  const i = readme.indexOf(desde);
  const j = hasta ? readme.indexOf(hasta, i + desde.length) : readme.length;
  const out = new Map();
  for (const linea of readme.slice(i, j).split('\n')) {
    const m = linea.match(/^\| ((?:`[^`]+`(?:, | y )?)+) \| (.*) \|$/);
    if (!m) continue;
    for (const [, c] of m[1].matchAll(/`([^`]+)`/g)) if (!out.has(c)) out.set(c, m[2].trim());
  }
  return out;
}

const tipoDe = (v) => (v === null || v === undefined ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'object' ? 'object' : typeof v === 'number' ? 'number' : typeof v === 'boolean' ? 'boolean' : 'string');
function tiposObservados(filas, columnas) {
  const t = Object.fromEntries(columnas.map((c) => [c, new Set(['null'])]));
  for (const f of filas) for (const c of columnas) t[c].add(tipoDe(f[c]));
  return Object.fromEntries(columnas.map((c) => [c, [...t[c]].sort()]));
}
const unidadDe = (c) => (c === 't' || c.startsWith('t_') || c.endsWith('_ms') ? 'ms' : c.endsWith('_hz') ? 'Hz' : c.endsWith('_meses') ? 'meses' : c.endsWith('_min') ? 'min' : '');

async function datosDeMuestra() {
  const h = await simularSesiones({ ninos: 2, semilla: 11, secuencia: [['familiarizacion', 1], ['fase1', 2], ['fase2', 1], ['fase3', 2]] });
  const ensayos = paraExportar(comoSeExporta(h.ensayos), { sinTiempos: [] });
  const indicadores = calcularIndicadores(ensayos, h.sesiones, { fichas: {}, items: [] });
  const dispositivo = 'a'.repeat(32);
  const lote = armarLote({ dispositivo, numero: 1, creado: '2026-11-30T12:00:00.000Z', registros: registrosDe({ ensayos, sesiones: h.sesiones, auditoria: h.auditoria }), huella_auditoria: '0'.repeat(64) });
  return { ensayos, sesiones: h.sesiones, indicadores, lote };
}

const ARCHIVOS = [
  { id: 'ensayo', titulo: 'Registro por ensayo (registro-*.csv o .json; ensayos de los lotes)', columnas: COLUMNS, desde: '### Registro', hasta: '### Sesiones', datos: 'ensayos' },
  { id: 'sesion', titulo: 'Sesiones (sesiones-*.csv o .json; sesiones de los lotes)', columnas: SESION_COLUMNS, desde: '### Sesiones', hasta: '## Indicadores del núcleo', datos: 'sesiones' },
  { id: 'indicador', titulo: 'Indicadores (indicadores-*.csv)', columnas: INDICADORES_COLUMNS, desde: '**indicadores.csv (H3.6).**', hasta: 'Las sesiones de demostración y del modo experto no tienen historia', datos: 'indicadores' },
];

const LOTE_CAMPOS = {
  formato: ['string', `Siempre «${FORMATO_LOTE}».`],
  version: ['string', `Versión del formato del lote (${VERSION_LOTE}).`],
  lote_id: ['string', 'Identificador del lote: el de la tableta, un guion y el número.'],
  dispositivo: ['string', 'Identificador aleatorio de la tableta (32 caracteres hexadecimales); no es el modelo.'],
  numero: ['number', 'Número del lote en la tableta; crece de uno en uno.'],
  creado: ['string', 'Fecha y hora de creación (ISO 8601, UTC).'],
  version_app: ['string|null', 'Versión de la aplicación.'],
  commit: ['string|null', 'Commit publicado, si se conoce.'],
  huella_auditoria: ['string', 'SHA-256 del último eslabón de la cadena de auditoría (copia de la huella, Arquitectura 10.1).'],
  registros: ['array', 'Registros: cada uno con `id` (`E:<sesion_id>:<n>`, `S:<sesion_id>` o `A:<n>:<huella>`), `tipo` (ensayo, sesión o auditoría), `version` del registro, `suma` SHA-256 y `datos` (la fila, con las columnas de este diccionario).'],
  suma: ['string', 'SHA-256 del lote sin este campo.'],
};

export async function generar() {
  const readme = readFileSync(new URL('README.md', RAIZ), 'utf8');
  const muestra = await datosDeMuestra();
  const secciones = [];
  const esquemas = {};
  const sinDescripcion = [];
  for (const a of ARCHIVOS) {
    const desc = tablaDelReadme(readme, a.desde, a.hasta);
    const tipos = tiposObservados(muestra[a.datos], a.columnas);
    const filas = a.columnas.map((c) => {
      if (!desc.has(c)) sinDescripcion.push(`${a.id}.${c}`);
      return `| \`${c}\` | ${tipos[c].filter((t) => t !== 'null').join(' o ') || 'vacío en la muestra'} | ${unidadDe(c)} | ${desc.get(c) ?? 'Sin descripción en el README.'} |`;
    });
    secciones.push(`## ${a.titulo}\n\n| Columna | Tipo (además de vacío) | Unidad | Regla |\n| --- | --- | --- | --- |\n${filas.join('\n')}`);
    esquemas[a.id] = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      $id: `https://github.com/nazariegosantomeluis-droid/Neuro-BlueMinds-prototipo-1/docs/datos/esquemas/${a.id}.schema.json`,
      title: a.titulo,
      type: 'object',
      required: a.columnas,
      additionalProperties: false,
      properties: Object.fromEntries(a.columnas.map((c) => [c, { type: tipos[c].length > 1 ? tipos[c] : tipos[c][0], ...(unidadDe(c) ? { 'x-unidad': unidadDe(c) } : {}), description: desc.get(c) ?? '' }])),
    };
  }
  const loteFilas = Object.entries(LOTE_CAMPOS).map(([c, [t, d]]) => `| \`${c}\` | ${t.replace('|', ' o ')} | | ${d} |`);
  secciones.push(`## Lote (lote-autipal-*.json, antes de cifrar)\n\nEl archivo que sale de la tableta es un sobre cifrado (ECDH P-256, HKDF-SHA-256 y AES-GCM de 256 bits; \`src/transporte/cripto.js\`). Dentro va este objeto:\n\n| Campo | Tipo | Unidad | Regla |\n| --- | --- | --- | --- |\n${loteFilas.join('\n')}`);
  esquemas.lote = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://github.com/nazariegosantomeluis-droid/Neuro-BlueMinds-prototipo-1/docs/datos/esquemas/lote.schema.json',
    title: 'Lote de la tableta, antes de cifrar',
    type: 'object',
    required: Object.keys(LOTE_CAMPOS),
    additionalProperties: false,
    properties: Object.fromEntries(Object.entries(LOTE_CAMPOS).map(([c, [t, d]]) => [c, { type: t.includes('|') ? t.split('|') : t, description: d }])),
  };
  esquemas.lote.properties.formato.const = FORMATO_LOTE;
  esquemas.lote.properties.registros.items = { type: 'object', required: ['id', 'tipo', 'version', 'suma', 'datos'], properties: { id: { type: 'string' }, tipo: { type: 'string' }, version: { type: 'string' }, suma: { type: 'string' }, datos: { type: 'object' } } };
  const md = `# Diccionario de datos de AutiPal

Generado por \`node tools/diccionario.mjs\` desde las tablas del README (la regla de cada columna) y los datos que produce la aplicación (el tipo). No editar a mano. Los esquemas JSON (2020-12) están en [\`esquemas/\`](esquemas/); \`test/formato-abierto.test.js\` valida contra ellos los archivos que exporta la aplicación.

Convenciones: los tiempos van en milisegundos desde el inicio de la página (\`performance.now()\`), redondeados a 0.1 ms; las fechas, en ISO 8601 (UTC). En los CSV, un objeto o una lista va como JSON en su celda y un valor vacío queda vacío. Ninguna columna identifica al niño (RNF-07): \`codigo_nino\` es un código seudónimo aleatorio de 128 bits.

${secciones.join('\n\n')}
`;
  return { md, esquemas, sinDescripcion, muestra };
}

// Validador mínimo de esquemas JSON (type, required, properties, additionalProperties, const, items):
// lo que usan estos esquemas, sin dependencias.
export function validar(esquema, valor, ruta = '$') {
  const errores = [];
  const tipos = [].concat(esquema.type ?? []);
  if (tipos.length && !tipos.includes(tipoDe(valor)) && !(tipos.includes('number') && tipoDe(valor) === 'number')) errores.push(`${ruta}: tipo ${tipoDe(valor)}, se esperaba ${tipos.join(' o ')}`);
  if ('const' in esquema && valor !== esquema.const) errores.push(`${ruta}: debe ser ${esquema.const}`);
  if (tipoDe(valor) === 'object') {
    for (const r of esquema.required ?? []) if (!(r in valor)) errores.push(`${ruta}.${r}: falta`);
    for (const [k, v] of Object.entries(valor)) {
      if (esquema.properties?.[k]) errores.push(...validar(esquema.properties[k], v, `${ruta}.${k}`));
      else if (esquema.additionalProperties === false) errores.push(`${ruta}.${k}: columna no documentada`);
    }
  }
  if (tipoDe(valor) === 'array' && esquema.items) valor.forEach((x, i) => errores.push(...validar(esquema.items, x, `${ruta}[${i}]`)));
  return errores;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { md, esquemas, sinDescripcion } = await generar();
  mkdirSync(CARPETA_ESQUEMAS, { recursive: true });
  writeFileSync(RUTA_DICCIONARIO, md);
  for (const [id, e] of Object.entries(esquemas)) writeFileSync(new URL(`${id}.schema.json`, CARPETA_ESQUEMAS), JSON.stringify(e, null, 1) + '\n');
  console.log(`docs/datos/diccionario.md y ${Object.keys(esquemas).length} esquemas. Sin descripción en el README: ${sinDescripcion.length ? sinDescripcion.join(', ') : 'ninguna'}.`);
}
