// Modo simulado del intermediario (fase 6). No llama a ningún proveedor, no necesita clave y no
// gasta créditos. Devuelve lo mismo que la IA real (el mismo esquema que espera la tableta), pero
// todo dice «SIMULADO» y la respuesta lleva simulado: true. Sirve para probar las diez tareas, la
// verificación de la tableta y la trazabilidad sin coste.
//
// Las respuestas educativas repiten, como «dato», hasta tres valores numéricos de la entrada, con la
// clave de la que salen. Así recorren la misma verificación que la salida real (un número que no
// está en la entrada se rechazaría). Nunca inventan contenido educativo: no proponen ni interpretan.
import { TAREAS_EDUCATIVAS } from '../../../src/ia/tareas.js';

export const MARCA = 'SIMULADO';

// Hojas numéricas de la entrada, con una ruta sin índices (los índices son números ajenos a los datos).
function hojasNumericas(v, ruta = [], out = []) {
  if (out.length >= 3) return out;
  if (typeof v === 'number' && Number.isFinite(v)) out.push({ ruta: ruta.join('.'), valor: v });
  else if (Array.isArray(v)) {
    const r = ruta.length ? [...ruta.slice(0, -1), ruta.at(-1).replace(/(\[\])?$/, '[]')] : ['[]'];
    v.forEach((x) => hojasNumericas(x, r, out));
  }
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) hojasNumericas(x, [...ruta, k], out);
  return out;
}

const vacia = (v) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.every(vacia)) || (typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(vacia));

export function respuestaSimulada(tarea, entrada) {
  const educativa = TAREAS_EDUCATIVAS[tarea];
  if (!educativa) return `${MARCA} — Borrador de prueba del servidor para la tarea «${tarea}». No lo escribió ningún modelo de IA; no lo uses para decidir.`;
  if (vacia(entrada)) return JSON.stringify({ suficiente: false, motivo: `${MARCA}: la entrada no trae datos suficientes para esta tarea.` });
  const bloques = [
    { tipo: 'generado', texto: `${MARCA} — Respuesta de prueba del servidor para «${educativa.titulo}». No la generó ningún modelo de IA y no debe usarse para decidir.`, apoyo: [] },
    ...hojasNumericas(entrada).map((h) => ({ tipo: 'dato', texto: `${MARCA} · ${h.ruta}: ${h.valor}`, apoyo: [h.ruta] })),
  ];
  const propuestas = tarea === 'variantes' ? [{ titulo: `${MARCA} — variante de prueba`, cambios: { consigna: `${MARCA}: consigna de prueba.` }, justificacion: `${MARCA}: no cambia el objetivo, la corrección, el registro ni las bandas.` }] : undefined;
  return JSON.stringify({ suficiente: true, bloques, ...(propuestas ? { propuestas } : {}) });
}
