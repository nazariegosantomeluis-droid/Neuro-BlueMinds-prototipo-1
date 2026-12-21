// Resumen del consultorio (rediseño R3): lo que necesita quien coordina la clínica. Solo cuentas de
// uso de esta tableta: cuántos niños, cuántas sesiones por semana y qué actividades se usan. Nada de
// desempeño y nada que identifique a un niño (no hay nombres, códigos ni comparaciones entre niños).
import { esc } from './html.js';

const SEMANA_MS = 7 * 24 * 3600 * 1000;
const r1 = (x) => Math.round(x * 10) / 10;

// Lunes 00:00 (hora local) de la semana de t.
export function inicioDeSemana(t) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export function resumenConsultorio({ sesiones = [], ninos = [], ensayos = [], ahora = Date.now(), semanas = 8 }) {
  const fechadas = sesiones.map((s) => ({ s, t: Date.parse(s.inicio ?? '') })).filter((x) => Number.isFinite(x.t));
  const lunes = inicioDeSemana(ahora);
  const porSemana = Array.from({ length: semanas }, (_, i) => {
    const desde = lunes - (semanas - 1 - i) * SEMANA_MS;
    return { desde, n: fechadas.filter((x) => x.t >= desde && x.t < desde + SEMANA_MS).length };
  });
  const hace30 = ahora - 30 * 24 * 3600 * 1000;
  const recientes = fechadas.filter((x) => x.t >= hace30);
  const minutos = recientes.reduce((a, x) => a + (Number(x.s.duracion_uso_ms) > 0 ? Number(x.s.duracion_uso_ms) / 60000 : 0), 0);
  const usos = new Map();
  for (const r of ensayos) if (r.actividad && !r.sonda) usos.set(r.actividad, (usos.get(r.actividad) ?? 0) + 1);
  return {
    ninos: ninos.filter((n) => n.consentimiento !== 'retirado').length,
    activos: new Set(recientes.map((x) => x.s.codigo_nino).filter(Boolean)).size,
    sesiones30: recientes.length,
    minutos30: Math.round(minutos),
    porSemana,
    actividades: [...usos.entries()].map(([actividad, n]) => ({ actividad, n })).sort((a, b) => b.n - a.n || a.actividad.localeCompare(b.actividad)),
  };
}

const corta = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });

// Sesiones por semana: barras de un solo color con su número encima (la medida es la misma).
export function semanasSVG(porSemana) {
  const W = 360;
  const H = 130;
  const base = 104;
  const max = Math.max(1, ...porSemana.map((s) => s.n));
  const paso = (W - 20) / porSemana.length;
  const ancho = Math.min(24, paso * 0.55);
  const g = [`<line class="g-rejilla" x1="10" x2="${W - 10}" y1="${base}" y2="${base}"/>`];
  porSemana.forEach((s, i) => {
    const x = 10 + i * paso + (paso - ancho) / 2;
    const h = s.n ? Math.max(3, (s.n / max) * 80) : 0;
    if (h) g.push(`<rect class="nb-barra-dato" x="${r1(x)}" y="${r1(base - h)}" width="${r1(ancho)}" height="${r1(h)}" rx="4"><title>Semana del ${esc(corta(s.desde))}: ${s.n} sesiones</title></rect>`);
    g.push(`<text class="g-tick nb-barra-n" x="${r1(x + ancho / 2)}" y="${r1(base - h - 5)}" text-anchor="middle">${s.n}</text>`);
    if (i % 2 === 0 || porSemana.length <= 6) g.push(`<text class="g-tick" x="${r1(x + ancho / 2)}" y="${base + 16}" text-anchor="middle">${esc(corta(s.desde))}</text>`);
  });
  const etiqueta = `Sesiones por semana, de la más antigua a la actual: ${porSemana.map((s) => s.n).join(', ')}.`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiqueta)}">${g.join('')}</svg>`;
}

export function consultorioHTML(r, { fichas = {} } = {}) {
  const kpi = (etq, valor) => `<div class="nb-kpi"><dt class="nb-kpi-etiqueta">${esc(etq)}</dt><dd class="nb-kpi-valor">${esc(valor)}</dd></div>`;
  const top = r.actividades.slice(0, 6);
  const totalUsos = r.actividades.reduce((a, x) => a + x.n, 0);
  const otras = r.actividades.slice(6).reduce((a, x) => a + x.n, 0);
  const max = Math.max(1, ...top.map((a) => a.n));
  const nombre = (a) => (fichas[a]?.nombre ? `${a} ${fichas[a].nombre}` : a);
  const actividades = top.length
    ? `<ul class="nb-uso-actividades">${top.map((a) => `<li><span class="nb-uso-nombre">${esc(nombre(a.actividad))}</span><span class="nb-uso-barra" aria-hidden="true"><span style="inline-size: ${r1((100 * a.n) / max)}%"></span></span><span class="nb-uso-n">${a.n} ensayos</span></li>`).join('')}${otras ? `<li><span class="nb-uso-nombre">Otras actividades</span><span class="nb-uso-barra" aria-hidden="true"><span style="inline-size: ${r1((100 * otras) / max)}%"></span></span><span class="nb-uso-n">${otras} ensayos</span></li>` : ''}</ul>`
    : '<p class="nb-vacio">Todavía no hay ensayos registrados.</p>';
  return `<details class="nb-acordeon nb-consultorio" data-consultorio open>
      <summary>Resumen del consultorio</summary>
      <div class="nb-acordeon-cuerpo">
        <p class="ayuda">Uso de esta tableta, sin nombres ni códigos y sin resultados de ningún niño. Sirve para organizar la agenda, no para evaluar.</p>
        <dl class="nb-kpis">${kpi('Niños inscritos', String(r.ninos))}${kpi('Niños con sesiones (30 días)', String(r.activos))}${kpi('Sesiones (30 días)', String(r.sesiones30))}${kpi('Minutos de sesión (30 días)', String(r.minutos30))}</dl>
        <div class="nb-tablero-rejilla">
          <figure class="grafica nb-tablero-grafica" data-grafica="semanas"><figcaption><strong>Sesiones por semana</strong><span class="g-n"> · últimas ${r.porSemana.length}</span><span class="nb-tablero-pregunta">¿Cómo va la agenda? Cada barra es una semana, de lunes a domingo.</span></figcaption>${semanasSVG(r.porSemana)}</figure>
          <figure class="grafica nb-tablero-grafica" data-grafica="uso-actividades"><figcaption><strong>Actividades más usadas</strong><span class="g-n"> · ${totalUsos} ensayos</span><span class="nb-tablero-pregunta">¿Qué materiales se usan más? Cuenta ensayos, no resultados.</span></figcaption>${actividades}</figure>
        </div>
      </div>
    </details>`;
}
