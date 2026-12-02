// Lista de fotografías que faltan para ACT-02 (decisión R11; tanda 13). Para cada concepto del banco,
// sus tres ejemplares: el 1 y el 2 se usan en la práctica; el 3 solo en las sondas de generalización
// y debe ser un objeto distinto del mismo concepto (no la misma foto recoloreada). Escribe
// docs/imagenes/fotografias.csv con el archivo de destino, qué buscar, palabras para buscar en los
// bancos de imágenes (en inglés, que es como están etiquetados) y el estado actual en
// items/licencias.csv. Uso: node tools/lista-fotos.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './build-items.mjs';

// Palabras de búsqueda en inglés (Unsplash, Pexels y Wikimedia Commons etiquetan en inglés).
export const EN_INGLES = {
  perro: 'dog', gato: 'cat', pajaro: 'bird sparrow', caballo: 'horse', pollito: 'baby chick', pato: 'duck', vaca: 'cow', arana: 'spider', mariposa: 'butterfly', conejo: 'rabbit',
  leche: 'glass of milk', galleta: 'cookie', pan: 'mexican sweet bread concha', platano: 'banana', paleta: 'lollipop', tortilla: 'corn tortillas', manzana: 'red apple', huevo: 'egg', naranja: 'orange fruit', pastel: 'birthday cake',
  cuchara: 'spoon', vaso: 'drinking glass', peine: 'comb', plato: 'plate', llaves: 'keys', telefono: 'smartphone', jabon: 'bar of soap', escoba: 'broom', almohada: 'pillow', 'cepillo-de-dientes': 'toothbrush',
  zapato: 'shoe', calcetin: 'sock', pantalon: 'trousers jeans', sueter: 'sweater', sombrero: 'hat', lentes: 'eyeglasses', playera: 't-shirt', vestido: 'dress', short: 'shorts', falda: 'skirt',
  carro: 'car', avion: 'airplane', carreola: 'baby stroller', bicicleta: 'bicycle', tren: 'train', moto: 'motorcycle', barco: 'boat', camion: 'city bus', 'camion-de-bomberos': 'fire truck', helicoptero: 'helicopter',
  boca: 'mouth lips', mano: 'hand', cabeza: 'head', ojo: 'eye', pie: 'foot', pelo: 'hair', dientes: 'teeth', nariz: 'nose', panza: 'belly', oreja: 'ear',
};
const QUE_BUSCAR = {
  1: 'El objeto típico, solo, completo y centrado, de frente o de tres cuartos, sobre fondo liso y claro, a color, sin texto ni marcas visibles.',
  2: 'Otro ejemplar típico del mismo objeto (otra foto, otra pieza), con las mismas reglas que el 1.',
  3: 'Para las sondas: un objeto distinto del mismo concepto (otra forma, otro color u otra raza), que un niño reconozca como el mismo concepto. No la foto del 1 o del 2 recoloreada.',
};
const csv = (v) => (/[",\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''));

export function lista(root = ROOT) {
  const { conceptos } = JSON.parse(readFileSync(join(root, 'items/conceptos.json'), 'utf8'));
  const lic = new Map(
    readFileSync(join(root, 'items/licencias.csv'), 'utf8')
      .split('\n')
      .slice(1)
      .filter(Boolean)
      .map((l) => [l.split(',')[0], l]),
  );
  const out = [];
  for (const c of conceptos) {
    const dir = join(root, 'assets/img', c.id);
    const enDisco = existsSync(dir) ? readdirSync(dir) : [];
    for (const n of [1, 2, 3]) {
      const actual = enDisco.find((f) => f.startsWith(`${n}.`));
      const ruta = actual ? `assets/img/${c.id}/${actual}` : null;
      const fila = ruta ? lic.get(ruta) ?? '' : '';
      const estado = !ruta ? 'falta' : /,marcador,/.test(fila) ? 'marcador' : /Generada con IA/.test(fila) ? 'dibujo provisional (IA)' : /,verificado,/.test(fila) ? 'fotografía verificada' : 'revisar';
      out.push({ concepto: c.id, nombre: `${c.articulo} ${c.nombre}`, categoria: c.categoria, ejemplar: n, archivo_destino: `assets/img/${c.id}/${n}.jpg`, que_buscar: QUE_BUSCAR[n], buscar_en_ingles: EN_INGLES[c.id] ?? '', notas: c.notas ?? '', estado_actual: estado, archivo_actual: ruta ?? '' });
    }
  }
  return out;
}

export function escribir(root = ROOT) {
  const filas = lista(root);
  const cols = Object.keys(filas[0]);
  writeFileSync(join(root, 'docs/imagenes/fotografias.csv'), [cols.join(','), ...filas.map((f) => cols.map((c) => csv(f[c])).join(','))].join('\n') + '\n');
  return { total: filas.length, porReemplazar: filas.filter((f) => f.estado_actual !== 'fotografía verificada').length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(escribir());
