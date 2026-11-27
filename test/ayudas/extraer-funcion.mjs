// Extrae una función de nivel superior de un archivo fuente para ejecutarla con dobles mínimos.
// Sirve para probar partes de src/app.js, que monta la aplicación al importarse.
import { readFileSync } from 'node:fs';

export function fuenteDeFuncion(archivo, nombre) {
  const src = readFileSync(new URL(archivo, import.meta.url), 'utf8');
  const ini = src.indexOf(`function ${nombre}(`);
  if (ini < 0) throw new Error(`No se encontró ${nombre}`);
  let i = src.indexOf('{', src.indexOf(')', ini));
  for (let d = 0; i < src.length; i++) {
    if (src[i] === '{') d++;
    else if (src[i] === '}' && --d === 0) return src.slice(ini, i + 1);
  }
  throw new Error(`Función ${nombre} sin cierre`);
}

// Ejecuta el código en un módulo (modo estricto): una variable no declarada lanza ReferenceError.
export async function ejecutarModulo(codigo) {
  return import(`data:text/javascript;base64,${Buffer.from(codigo).toString('base64')}`);
}
