// Compuerta del modo de estudio (revisión integral, CLI-04 y CLI-05). Con un niño real en modo de
// estudio, una actividad no arranca si:
// - su ficha no tiene revisión clínica registrada (Arquitectura 4.4; Catálogo 1), o
// - alguna de sus imágenes (incluidas las de las sondas) está en estado «propuesta» (dibujos
//   provisionales hechos con IA) o es un «marcador» en items/licencias.csv. La decisión R11
//   (fotografías a color para ACT-02) sigue vigente.
// Fuera del modo de estudio (prototipo, demostración y modo experto) solo se avisa.
import { revisadaClinicamente } from './revision-estado.js';

export const AVISO_IMAGENES_PROVISIONALES = 'Imágenes provisionales hechas con IA; se reemplazarán por fotografías';
export const ESTADOS_NO_APTOS = new Set(['propuesta', 'marcador']);

export const avisoImagenesHTML = () => `<p class="aviso" data-imagenes-provisionales>${AVISO_IMAGENES_PROVISIONALES}.</p>`;

// CSV con encabezado (RFC 4180: comillas dobles, comas y saltos de línea dentro de un campo).
export function parsearCSV(texto) {
  const filas = [];
  let fila = [];
  let campo = '';
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') (campo += '"'), i++;
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') fila.push(campo), (campo = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(campo), (campo = '');
      if (fila.some((x) => x !== '')) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  if (campo !== '' || fila.length) fila.push(campo), filas.push(fila);
  const [encabezado, ...resto] = filas;
  return resto.map((f) => Object.fromEntries(encabezado.map((k, j) => [k, f[j] ?? ''])));
}

export const estadosDeArchivos = (filas) => new Map(filas.map((r) => [r.archivo, r.estado]));

// Todas las imágenes que puede mostrar una actividad (consigna, muestra y opciones de todos sus ítems).
export function imagenesDeActividad(items, actividad) {
  const srcs = new Set();
  for (const it of items) {
    if (it.actividad !== actividad) continue;
    for (const k of ['consigna', 'muestra']) if (it[k]?.src) srcs.add(it[k].src);
    for (const o of it.opciones ?? []) {
      if (o.src) srcs.add(o.src);
      for (const s of Object.values(o.srcEjemplares ?? {})) srcs.add(s); // ejemplares de las sondas
    }
  }
  return [...srcs].filter((s) => s.startsWith('assets/img/')).reduce((a, s) => a.add(s), new Set());
}

// estados: Map archivo → estado (de licencias.csv), o null si no se pudo leer (entonces nada con
// imágenes del banco se considera apto). Devuelve [{ actividad, motivo }].
export function bloqueosDeEstudio({ plan, fichas, items, estados }) {
  const actividades = [...new Set(plan.filter((x) => x.actividad).map((x) => x.actividad))];
  const out = [];
  for (const id of actividades) {
    if (!revisadaClinicamente(fichas[id])) {
      out.push({ actividad: id, motivo: 'su ficha no tiene revisión clínica registrada (Arquitectura 4.4)' });
      continue;
    }
    const imgs = [...imagenesDeActividad(items, id)];
    const noAptas = imgs.filter((s) => !estados || ESTADOS_NO_APTOS.has(estados.get(s) ?? 'marcador'));
    if (noAptas.length) out.push({ actividad: id, motivo: `${noAptas.length} de sus imágenes son provisionales (${AVISO_IMAGENES_PROVISIONALES.toLowerCase()}) o marcadores` });
  }
  return out;
}
