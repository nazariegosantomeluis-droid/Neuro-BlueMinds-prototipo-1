// Guion de la voz grabada (H1.2; tanda 13). Lee las consignas habladas del banco (items/items.json e
// items/items-posteriores.json) y escribe la lista de lo que hay que grabar: un archivo por clave, con
// su texto, las actividades que lo usan y si ya existe. Las del piloto (ACT-01, ACT-02 y ACT-07) van
// primero. Uso: node tools/guion-voz.mjs → docs/voz/guion.csv y docs/voz/guion.md.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './build-items.mjs';

export const PILOTO = ['ACT-01', 'ACT-02', 'ACT-07'];
const csv = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

export function guion(root = ROOT) {
  const claves = new Map();
  for (const f of ['items/items.json', 'items/items-posteriores.json']) {
    for (const it of JSON.parse(readFileSync(join(root, f), 'utf8')).items) {
      for (const c of it.ensayos ? it.ensayos.map((e) => e.consigna) : [it.consigna]) {
        // silencio.mp3 no se graba: es un archivo sin sonido para los pasos de las secuencias.
        if (!c?.audio || c.audio === 'silencio') continue;
        const x = claves.get(c.audio) ?? { clave: c.audio, texto: c.texto ?? '', actividades: new Set() };
        if (!x.texto && c.texto) x.texto = c.texto;
        x.actividades.add(it.actividad);
        claves.set(c.audio, x);
      }
    }
  }
  return [...claves.values()]
    .map((x) => ({
      archivo: `assets/audio/${x.clave}.mp3`,
      clave: x.clave,
      texto: x.texto,
      actividades: [...x.actividades].sort().join(' '),
      piloto: [...x.actividades].some((a) => PILOTO.includes(a)),
      existe: existsSync(join(root, `assets/audio/${x.clave}.mp3`)),
    }))
    .sort((a, b) => Number(b.piloto) - Number(a.piloto) || a.actividades.localeCompare(b.actividades) || a.clave.localeCompare(b.clave));
}

export function escribir(root = ROOT) {
  const g = guion(root);
  const columnas = ['numero', 'archivo', 'texto', 'actividades', 'piloto', 'existe'];
  const filas = g.map((x, i) => ({ numero: i + 1, ...x, piloto: x.piloto ? 'si' : 'no', existe: x.existe ? 'si' : 'no' }));
  writeFileSync(join(root, 'docs/voz/guion.csv'), [columnas.join(','), ...filas.map((f) => columnas.map((c) => csv(f[c])).join(','))].join('\n') + '\n');
  const piloto = g.filter((x) => x.piloto);
  const md = `# Guion de la voz grabada

Generado por \`node tools/guion-voz.mjs\` desde el banco de ítems. No editar a mano: si cambia el banco, se vuelve a generar.

**${g.length} frases**: ${piloto.length} del piloto (ACT-01, ACT-02 y ACT-07; graba estas primero) y ${g.length - piloto.length} de las actividades de uso posterior. Ya grabadas: ${g.filter((x) => x.existe).length}. La lista completa, con las actividades de cada frase, está en [\`guion.csv\`](guion.csv).

## Cómo grabar

1. **Una sola voz para todo**, adulta, cálida y clara, en español de México; la misma persona en todas las sesiones de grabación.
2. **Lugar:** un cuarto pequeño con muebles, cortinas o ropa colgada (absorben el eco), lejos de ventanas, refrigerador y aire acondicionado. Celular en modo avión.
3. **Equipo:** un celular sirve. Ponlo a 20 o 30 cm de la boca, un poco de lado (para que las «p» no golpeen el micrófono). Graba en el formato de mejor calidad que tenga (WAV o M4A, no compresión de mensajería).
4. **Forma de decirlo:** tono neutro y amable, sin exagerar, a un ritmo un poco más lento que el normal; la misma entonación de pregunta en todas («¿Dónde está…?»). Sin «muy bien» ni nada que no esté en el texto.
5. **Un archivo por frase**, con el nombre de la columna «archivo» sin la carpeta ni la extensión (por ejemplo, \`donde-esta-el-perro.wav\`). Deja medio segundo de silencio antes y después; el recorte lo hace la herramienta.
6. **Toma de prueba:** graba 3 frases, escúchalas con audífonos y corrige el lugar o la distancia antes de grabar todo.
7. **Procesar:** pon los archivos en una carpeta y corre \`node tools/voz.mjs <carpeta> --autor "Nombre de quien grabó"\` (necesita ffmpeg). Quita el silencio inicial (menos de 50 ms, como pide H1.2), deja la misma sonoridad en todas, las guarda en \`assets/audio/\` en MP3 y agrega su fila en \`items/licencias.csv\`. Después, \`npm run check-items\` debe decir que no falta ningún audio del piloto.
8. **Permiso:** quien preste la voz firma una cesión de derechos de uso de su grabación para el proyecto (también para un uso comercial posterior).

## Frases del piloto

| # | Archivo | Texto |
| --- | --- | --- |
${piloto.map((x, i) => `| ${i + 1} | \`${x.clave}\` | ${x.texto}${x.existe ? ' (ya grabada)' : ''} |`).join('\n')}
`;
  writeFileSync(join(root, 'docs/voz/guion.md'), md);
  return { total: g.length, piloto: piloto.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(escribir());
