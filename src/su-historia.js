// «Su historia» (v9): todo lo que tiene fecha de un niño, en una sola lista: sus sesiones, lo que decidiste, los
// objetivos, lo que contó su familia y lo que compartiste. No calcula nada nuevo ni interpreta: junta registros
// que ya existen y dice de dónde sale cada uno. Lógica pura y HTML; las fechas son las locales de la tableta.
import { esc } from './html.js';
import { enLlano } from './llano.js';
import { textoConteo } from './caratula.js';

export const FILTROS_HISTORIA = Object.freeze([
  ['todo', 'Todo'],
  ['sesion', 'Sesiones'],
  ['plan', 'Plan y decisiones'],
  ['familia', 'Familia y fuera de la tableta'],
]);
const DECIDISTE = { aceptada: 'De acuerdo con la propuesta', modificada: 'Propuesta con cambios', rechazada: 'Propuesta que dejaste para después' };
const OBJETIVO = { logrado: 'Objetivo logrado', pausado: 'Objetivo en pausa', retirado: 'Objetivo retirado' };
const PLAN = { aprobado: 'Aprobaste el plan', en_curso: 'Plan en curso', evaluado: 'Evaluaste el plan' };
const punto = (s) => String(s ?? '').trim().replace(/[.\s]+$/, '');

// sesiones: [{ id, numero, inicio, ensayos, conteo (null si no se muestran resultados), pendiente }]
// → [{ tipo, fecha (ms), titulo, detalle, href, pendiente }], de la más reciente a la más antigua.
export function historiaDelNino({ codigo, sesiones = [], objetivos = [], decisiones = [], plan = null, registros = [], compartido = null, permisoIA = null, nombres = {} }) {
  const ver = (vista) => `#aprendizaje?nino=${encodeURIComponent(codigo)}&vista=${vista}`;
  const xs = [
    ...sesiones.map((s) => ({ tipo: 'sesion', fecha: Date.parse(s.inicio ?? ''), titulo: `Sesión ${s.numero}`, detalle: s.conteo ? textoConteo(s.conteo) : `${s.ensayos} ${s.ensayos === 1 ? 'ensayo' : 'ensayos'}`, href: `#sesiones?sesion=${encodeURIComponent(s.id)}`, pendiente: Boolean(s.pendiente) })),
    ...decisiones.map((d) => ({ tipo: 'plan', fecha: d.fecha, titulo: DECIDISTE[d.decision] ?? 'Decisión', detalle: punto(enLlano(d.modificacion || d.recomendacion?.que, nombres)), href: ver('decisiones') })),
    ...objetivos.flatMap((o) => [
      { tipo: 'plan', fecha: o.creado, titulo: 'Objetivo nuevo', detalle: punto(o.descripcion), href: ver('plan') },
      ...(OBJETIVO[o.estado] && o.actualizado > o.creado ? [{ tipo: 'plan', fecha: o.actualizado, titulo: OBJETIVO[o.estado], detalle: punto(o.descripcion), href: ver('plan') }] : []),
    ]),
    ...(plan?.historial ?? []).filter((p) => PLAN[p.estado]).map((p) => ({ tipo: 'plan', fecha: p.fecha, titulo: PLAN[p.estado], detalle: '', href: ver('plan') })),
    ...registros.filter((r) => r.tipo === 'generalizacion').map((r) => ({ tipo: 'familia', fecha: r.fecha, titulo: punto(r.situacion) || 'Fuera de la tableta', detalle: [r.contexto, { familia: 'lo contó su familia', docente: 'lo contó su docente', profesional: 'lo observaste tú' }[r.fuente]].filter(Boolean).join(', '), href: ver('generalizacion') })),
    ...(compartido ? [{ tipo: 'familia', fecha: compartido.fecha, titulo: 'Compartiste un resumen con su familia', detalle: '', href: ver('familia') }] : []),
    ...(permisoIA?.otorgado ? [{ tipo: 'familia', fecha: permisoIA.fecha, titulo: 'Registraste el permiso para el asistente', detalle: '', href: `#perfil?nino=${encodeURIComponent(codigo)}&vista=consentimiento` }] : []),
  ];
  // Lo que no trae una fecha válida no se coloca en una fecha inventada: no aparece aquí, sigue en su sección.
  return xs.filter((x) => Number.isFinite(x.fecha)).sort((a, b) => b.fecha - a.fecha);
}

const MES = (ms) => new Date(ms).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
const DIA = (ms) => new Date(ms).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '');
const entradaHTML = (x) => `<li data-entrada="${x.tipo}"><a class="nb-fila" href="${esc(x.href)}"><time datetime="${new Date(x.fecha).toISOString()}">${esc(DIA(x.fecha))}</time><span class="nb-fila-texto"><strong>${esc(x.titulo)}</strong>${x.detalle ? `<span>${esc(x.detalle)}</span>` : ''}</span>${x.pendiente ? '<span class="nb-fila-valor nb-falta">Faltan registros</span>' : ''}</a></li>`;

// Las últimas, para la hoja.
export const historiaCortaHTML = (entradas, n = 4) => (entradas.length ? `<ul class="nb-filas nb-historia">${entradas.slice(0, n).map(entradaHTML).join('')}</ul>` : '');

// Toda, por mes y con filtro, para el panel.
export function historiaHTML(entradas) {
  if (!entradas.length) return '<p class="nb-vacio">Todavía no hay nada con fecha. Aquí aparecerán sus sesiones, lo que decidas y lo que cuente su familia.</p>';
  const meses = [];
  for (const x of entradas) {
    const m = MES(x.fecha);
    if (meses.at(-1)?.m !== m) meses.push({ m, xs: [] });
    meses.at(-1).xs.push(x);
  }
  const hay = new Set(entradas.map((x) => x.tipo));
  const filtros = FILTROS_HISTORIA.filter(([id]) => id === 'todo' || hay.has(id));
  return `${filtros.length > 2 ? `<div class="nb-lateral-vistas" role="group" aria-label="Qué mostrar">${filtros.map(([id, t]) => `<button type="button" data-filtro-historia="${id}" aria-pressed="${id === 'todo'}">${esc(t)}</button>`).join('')}</div>` : ''}
    <div data-historia>${meses.map(({ m, xs }) => `<section data-mes><h2 class="nb-mes">${esc(m[0].toUpperCase() + m.slice(1))}</h2><ul class="nb-filas nb-historia">${xs.map(entradaHTML).join('')}</ul></section>`).join('')}</div>`;
}

export function enlazarHistoria(raiz) {
  const botones = [...raiz.querySelectorAll('[data-filtro-historia]')];
  for (const b of botones)
    b.addEventListener('click', () => {
      const f = b.dataset.filtroHistoria;
      for (const x of botones) x.setAttribute('aria-pressed', String(x === b));
      for (const mes of raiz.querySelectorAll('[data-mes]')) {
        let ve = 0;
        for (const li of mes.querySelectorAll('[data-entrada]')) ve += !(li.hidden = f !== 'todo' && li.dataset.entrada !== f);
        mes.hidden = !ve;
      }
    });
}
