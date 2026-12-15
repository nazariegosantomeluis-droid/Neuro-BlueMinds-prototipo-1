// Huella de las medidas físicas de los estímulos (etapa 3, lote L1). Recoge cada declaración CSS que
// depende de var(--cm), con su selector, de las hojas que dibujan la pantalla del niño y la tarea de
// referencia. test/estimulos-cm.test.js la compara con test/fixtures/estimulos-cm.json: si el
// rediseño cambia un tamaño en centímetros, la prueba falla. Para cambiar uno a propósito hace falta
// una decisión clínica documentada y regenerar la huella con
//   node test/ayudas/medidas-cm.mjs --escribir
import { readFileSync, writeFileSync } from 'node:fs';

export const HOJAS = ['src/styles.css', 'src/actividades.css', 'src/referencia.css'];

export function medidasCm(raiz = new URL('../../', import.meta.url)) {
  const salida = {};
  for (const hoja of HOJAS) {
    const css = readFileSync(new URL(hoja, raiz), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const lista = [];
    let selector = '';
    let profundidad = 0;
    let declaracion = '';
    for (const linea of css.split('\n')) {
      const t = linea.trim();
      if (t.endsWith('{')) { profundidad += 1; selector = t.slice(0, -1).trim(); continue; }
      if (t === '}') { profundidad -= 1; continue; }
      declaracion += (declaracion ? ' ' : '') + t;
      if (!t.endsWith(';')) continue; // declaraciones de varias líneas
      if (declaracion.includes('var(--cm)')) lista.push(`${selector} { ${declaracion.replace(/\s+/g, ' ')} }`);
      declaracion = '';
    }
    salida[hoja] = lista;
  }
  return salida;
}

if (process.argv.includes('--escribir')) {
  const destino = new URL('../fixtures/estimulos-cm.json', import.meta.url);
  writeFileSync(destino, `${JSON.stringify(medidasCm(), null, 1)}\n`);
  console.log('Huella escrita en test/fixtures/estimulos-cm.json');
}
