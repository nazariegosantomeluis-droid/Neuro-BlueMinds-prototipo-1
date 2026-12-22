// Panel del niño · «Modelos interpretables» (rediseño R6). Dibuja MOD-30 y MOD-31 con su pregunta, su
// lectura en lenguaje claro, su supuesto y lo que no pueden concluir. Un solo color de dato: las
// formas (círculo hueco = porcentaje bruto, círculo lleno = estimación) distinguen sin depender del
// color. Cada gráfica trae su tabla. Describen; no recomiendan.
import { esc } from '../html.js';
import { prestamoEntreActividades, rachasPorSesion } from '../modelos/interpretables.js';
import { aciertosPorActividad } from './tablero.js';

const r1 = (x) => Math.round(x * 10) / 10;
const pct = (x) => `${Math.round(100 * x)} %`;

export function prestamoSVG(res) {
  const filas = res.actividades;
  const W = 360;
  const fila = 28;
  const izq = 64;
  const der = W - 16;
  const H = filas.length * fila + 26;
  const x = (p) => izq + p * (der - izq);
  const g = [0, 0.5, 1].map((t) => `<line class="g-rejilla" x1="${r1(x(t))}" x2="${r1(x(t))}" y1="4" y2="${H - 20}"/><text class="g-tick" x="${r1(x(t))}" y="${H - 6}" text-anchor="middle">${Math.round(100 * t)}</text>`);
  g.push(`<line class="nb-prestamo-media" x1="${r1(x(res.media))}" x2="${r1(x(res.media))}" y1="4" y2="${H - 20}"><title>Promedio del niño: ${pct(res.media)}</title></line>`);
  filas.forEach((f, i) => {
    const y = 14 + i * fila;
    g.push(`<text class="g-tick nb-barra-rotulo" x="${izq - 8}" y="${y + 4}" text-anchor="end">${esc(f.actividad)}</text>`);
    g.push(`<line class="nb-barra-ic" x1="${r1(x(f.ic[0]))}" x2="${r1(x(f.ic[1]))}" y1="${y}" y2="${y}"/>`);
    g.push(`<line class="nb-prestamo-flecha" x1="${r1(x(f.bruta))}" x2="${r1(x(f.estimada))}" y1="${y}" y2="${y}"/>`);
    g.push(`<circle class="nb-prestamo-bruta" cx="${r1(x(f.bruta))}" cy="${y}" r="5"><title>${esc(f.actividad)}: ${f.aciertos} de ${f.n} (${pct(f.bruta)})</title></circle>`);
    g.push(`<circle class="nb-prestamo-estimada" cx="${r1(x(f.estimada))}" cy="${y}" r="5"><title>${esc(f.actividad)}: estimación ${pct(f.estimada)} (${pct(f.ic[0])} a ${pct(f.ic[1])})</title></circle>`);
  });
  const etiqueta = `Estimación con préstamo entre actividades: ${filas.map((f) => `${f.actividad} de ${pct(f.bruta)} a ${pct(f.estimada)} con ${f.n} respuestas`).join('; ')}.`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiqueta)}">${g.join('')}</svg>`;
}

export function rachasSVG(res) {
  const filas = res.sesiones.filter((s) => s.disponible).slice(-12);
  const W = 360;
  const fila = 22;
  const izq = 44;
  const der = W - 16;
  const H = filas.length * fila + 26;
  const lim = 4;
  const x = (z) => izq + ((Math.max(-lim, Math.min(lim, z)) + lim) / (2 * lim)) * (der - izq);
  const g = [`<rect class="nb-rachas-azar" x="${r1(x(-1.96))}" y="2" width="${r1(x(1.96) - x(-1.96))}" height="${H - 22}" rx="4"/>`];
  for (const t of [-4, -1.96, 0, 1.96, 4]) g.push(`<text class="g-tick" x="${r1(x(t))}" y="${H - 6}" text-anchor="middle">${t === -1.96 ? '−2' : t === 1.96 ? '2' : String(t).replace('-', '−')}</text>`);
  filas.forEach((s, i) => {
    const y = 12 + i * fila;
    g.push(`<text class="g-tick nb-barra-rotulo" x="${izq - 8}" y="${y + 4}" text-anchor="end">S${s.numero}</text>`);
    g.push(`<line class="nb-rachas-tallo" x1="${r1(x(0))}" x2="${r1(x(s.z))}" y1="${y}" y2="${y}"/>`);
    g.push(`<circle class="${s.patron === 'agrupados' ? 'nb-prestamo-estimada' : 'nb-prestamo-bruta'}" cx="${r1(x(s.z))}" cy="${y}" r="5"><title>Sesión ${s.numero}: ${s.rachas} rachas (se esperaban ${r1(s.esperado)}); z = ${r1(s.z)}</title></circle>`);
  });
  const etiqueta = `Rachas por sesión: ${filas.map((s) => `sesión ${s.numero}, z ${r1(s.z)}`).join('; ')}. La franja va de −1,96 a 1,96.`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiqueta)}">${g.join('')}</svg>`;
}

// Rediseño R7: atajos al asistente desde donde surge la pregunta (abren la tarea ya elegida).
export const atajosAsistenteHTML = (codigo) => {
  if (!codigo) return '';
  const a = (tarea, texto) => `<a class="boton" href="#aprendizaje?nino=${encodeURIComponent(codigo)}&vista=asistente&tarea=${tarea}" data-asistente-contexto>${esc(texto)}</a>`;
  return `<div class="nb-atajos-asistente" data-atajos-asistente><p class="meta">¿Quieres un borrador para revisar? El asistente usa estos mismos datos, sin el código del niño, y todo lo que propone pasa por ti.</p><div class="acciones">${a('resumir_sesiones', 'Resumir las sesiones')}${a('interpretar_patrones', 'Ayuda para interpretar patrones')}${a('informe_longitudinal', 'Borrador del informe')}</div></div>`;
};

export function modelosInterpretablesHTML(historial, { codigo = null } = {}) {
  if (!historial.length) return '';
  const p = prestamoEntreActividades(aciertosPorActividad(historial));
  const r = rachasPorSesion(historial);
  const ficha = (id, titulo, pregunta, cuerpo) => `<figure class="grafica nb-tablero-grafica" data-modelo-panel="${id}"><figcaption><strong>${esc(titulo)}</strong><span class="g-n"> · <a href="#modelos?modelo=${id}">${id}</a></span><span class="nb-tablero-pregunta">${esc(pregunta)}</span></figcaption>${cuerpo}</figure>`;
  const prestamo = p.disponible
    ? `${prestamoSVG(p)}
      <ul class="nb-tablero-leyenda nb-leyenda-fila"><li><span class="nb-forma nb-forma-hueca" aria-hidden="true"></span><span class="nb-tablero-nombre">Porcentaje bruto</span></li><li><span class="nb-forma nb-forma-llena" aria-hidden="true"></span><span class="nb-tablero-nombre">Estimación con préstamo y su intervalo de 95 %</span></li><li><span class="nb-forma nb-forma-linea" aria-hidden="true"></span><span class="nb-tablero-nombre">Promedio del niño</span></li></ul>
      <p class="g-nota"><strong>Cómo leerlo.</strong> ${esc(p.lectura)} ${esc(p.supuesto)}</p>
      <details class="g-tabla"><summary>Ver los datos</summary><div class="nb-tabla-desplazable" tabindex="0" role="region" aria-label="Datos de la gráfica"><table><thead><tr><th scope="col">Actividad</th><th scope="col">Respuestas</th><th scope="col">Bruto</th><th scope="col">Estimación</th><th scope="col">Intervalo de 95 %</th><th scope="col">Cuánto se acercó al promedio</th></tr></thead><tbody>${p.actividades.map((f) => `<tr><td>${esc(f.actividad)}</td><td>${f.n}</td><td>${pct(f.bruta)}</td><td>${pct(f.estimada)}</td><td>${pct(f.ic[0])} a ${pct(f.ic[1])}</td><td>${pct(f.peso)}</td></tr>`).join('')}</tbody></table></div></details>`
    : `<p class="g-vacio">${esc(p.motivo)}</p>`;
  const rachas = r.calculadas
    ? `${rachasSVG(r)}
      <ul class="nb-tablero-leyenda nb-leyenda-fila"><li><span class="nb-forma nb-forma-llena" aria-hidden="true"></span><span class="nb-tablero-nombre">Errores agrupados (z menor que −1,96)</span></li><li><span class="nb-forma nb-forma-hueca" aria-hidden="true"></span><span class="nb-tablero-nombre">Dentro de lo esperable al azar o alternados</span></li></ul>
      <p class="g-nota"><strong>Cómo leerlo.</strong> En ${r.agrupadas} de ${r.calculadas} sesiones los errores vinieron más juntos de lo esperable al azar. ${esc(r.limite)}</p>
      <details class="g-tabla"><summary>Ver los datos</summary><div class="nb-tabla-desplazable" tabindex="0" role="region" aria-label="Datos de la gráfica"><table><thead><tr><th scope="col">Sesión</th><th scope="col">Respuestas</th><th scope="col">Rachas</th><th scope="col">Esperadas al azar</th><th scope="col">z</th></tr></thead><tbody>${r.sesiones.filter((s) => s.disponible).map((s) => `<tr><td>${s.numero}</td><td>${s.n}</td><td>${s.rachas}</td><td>${r1(s.esperado)}</td><td>${r1(s.z)}</td></tr>`).join('')}</tbody></table></div></details>`
    : '<p class="g-vacio">Faltan datos: cada sesión necesita al menos 10 respuestas con algún acierto y algún error.</p>';
  return `<section class="nb-seccion nb-tablero" aria-labelledby="interpretables-titulo" data-modelos-interpretables>
    <header><h2 id="interpretables-titulo">Modelos interpretables</h2></header>
    <p class="ayuda">Dos modelos matemáticos que se pueden leer sin estadística: dicen su pregunta, su supuesto y lo que no pueden concluir. Son <span class="nb-naturaleza" data-naturaleza="inferencia">Inferencia</span>: describen y no recomiendan; ninguno está validado con niños.</p>
    <div class="nb-tablero-rejilla">
      ${ficha('MOD-30', 'Préstamo entre actividades', '¿Qué porcentaje es más estable cuando una actividad tiene pocas respuestas?', prestamo)}
      ${ficha('MOD-31', 'Rachas de aciertos y errores', '¿Los errores de cada sesión se reparten al azar o vienen juntos?', rachas)}
    </div>
    ${atajosAsistenteHTML(codigo)}
  </section>`;
}
