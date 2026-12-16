// Registros de ACT-18 y ACT-19 hechos en la demostración (etapa 8B) y en los escenarios ficticios del
// entorno de revisión (fase 2). Siempre marcados como de demostración: no son datos clínicos y nunca
// entran en el registro del Protocolo ni en sus lotes. Esta tabla es solo para que el profesional o el
// especialista revise lo que quedó registrado y cómo.
import { esc } from '../paginas.js';
import { MODALIDADES_RESPUESTA } from './ejecutor.js';

export const CLAVE_REGISTROS_PROTOTIPO = 'neuro-blueminds.prototipos.registros';

export function leerRegistrosPrototipo(storage) {
  try {
    const v = JSON.parse(storage?.getItem(CLAVE_REGISTROS_PROTOTIPO) ?? '[]');
    return Array.isArray(v) ? v.filter((r) => r && r.demostracion === true) : [];
  } catch {
    return [];
  }
}

const fecha = (ms) => (Number.isFinite(ms) ? new Date(ms).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '—');
const si = (x) => (x === true ? 'sí' : x === false ? 'no' : '—');

export function registrosPrototipoHTML(filas) {
  const rutinas = filas.filter((r) => r.actividad === 'ACT-18');
  const elecciones = filas.filter((r) => r.actividad === 'ACT-19');
  if (!filas.length) return '<p class="meta" data-sin-registros-prototipo>Todavía no hay registros de ACT-18 ni de ACT-19 en esta tableta.</p>';
  const tabla = (titulo, cab, cuerpo) => `<div class="tabla-ancha" tabindex="0" role="region" aria-label="${titulo}; se desplaza a los lados"><table class="catalogo"><caption>${titulo}</caption><thead><tr>${cab.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${cuerpo}</tbody></table></div>`;
  return `
    <p class="meta">Registros de demostración${filas.some((r) => r.escenario) ? ' y de escenarios ficticios' : ''}: no son datos clínicos. Detener la actividad no es un error.</p>
    ${rutinas.length ? tabla('ACT-18 «Mi rutina»', ['Fecha', 'Rutina', 'Banda', 'Orden esperado', 'Orden tocado', 'Completa', 'Igual a la rutina', 'Apoyo del primer paso', 'Detenida'], rutinas.map((r) => `<tr><td>${fecha(r.fecha)}</td><td>${esc(r.rutina)}</td><td>${esc(r.banda)}</td><td>${esc(r.orden_esperado)}</td><td>${esc(r.orden_tocado || '—')}</td><td>${si(r.completada)}</td><td>${si(r.correcta)}${r.primer_error ? ` (difiere en el paso ${esc(String(r.primer_error))})` : ''}</td><td>${si(r.apoyo)}</td><td>${si(r.detenida)}</td></tr>`).join('')) : ''}
    ${elecciones.length ? tabla('ACT-19 «Elige y pide» (sin respuesta correcta)', ['Fecha', 'Conjunto', 'Banda', 'Opciones', 'Elegido', 'Modalidad', 'Entregado', 'Detenida'], elecciones.map((r) => `<tr><td>${fecha(r.fecha)}</td><td>${esc(r.conjunto)}</td><td>${esc(r.banda)}</td><td>${esc(r.opciones)}</td><td>${esc(r.elegido ?? '—')}</td><td>${esc(MODALIDADES_RESPUESTA[r.modalidad] ?? r.modalidad ?? '—')}</td><td>${si(r.entregado)}</td><td>${si(r.detenida)}</td></tr>`).join('')) : ''}`;
}
