// Espacio de la familia (etapa 3, lotes L3 y L8). Solo el niño ligado a su PIN. Lo que se ve:
//   - Siempre: participación (fechas, duración y si la sesión terminó antes).
//   - Fuera del modo de estudio, más adelante (L8): resumen en lenguaje sencillo con plantillas cerradas.
// Nunca: otros niños, comparaciones, cifras sin explicación, modelos, recomendaciones, IA sin revisar.
import { esc, marcaHTML } from './paginas.js';
import { participacion } from './perfiles.js';
import { iconoSVG } from './ninos-pantalla.js';
import { preferenciasHTML, enlazarPreferencias } from './personas-pantalla.js';
import { CONTEXTOS, APOYOS } from './inteligencia/almacen-aprendizaje.js';
import { hoyLocal } from './fecha-local.js';
import { icono } from './diseno/iconos.js';

const opciones = (obj) => Object.entries(obj).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');

// Resumen que el terapeuta revisó y compartió (L8). Nunca uno generado sin revisar.
export function resumenFamiliaHTML(compartido) {
  if (!compartido) return '';
  return `<section class="nb-seccion" aria-labelledby="fam-resumen" data-familia-resumen><header><h2 id="fam-resumen">Lo que te cuenta el terapeuta</h2></header>
      <p class="meta">Compartido el ${esc(fecha(compartido.fecha))}${compartido.por ? ` por ${esc(compartido.por)}` : ''}.</p>
      <ul>${compartido.lineas.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      ${compartido.nota ? `<p><strong>Nota del terapeuta:</strong> ${esc(compartido.nota)}</p>` : ''}
      <p class="ayuda">${esc(compartido.pie)}</p>
    </section>`;
}

// ACT-20 «Lo uso en mi día» para la familia: solo con su compuerta (prototipo bloqueado para niños reales)
// y solo con las habilidades de los objetivos activos. Es una observación de la familia, no una medición.
export function usoEnElDiaHTML({ permitido, motivo, habilidades = [], registros = [] }) {
  const hoy = hoyLocal();
  const lista = registros.length
    ? `<ul class="nb-lista">${registros.map((g) => `<li><span class="nb-lista-titulo">${esc(g.nombreHabilidad ?? g.habilidad)} · ${esc(CONTEXTOS[g.contexto] ?? g.contexto)}</span><span class="meta">${esc(fecha(g.fecha))} · ${esc(g.situacion)}</span></li>`).join('')}</ul>`
    : '<p class="nb-vacio">Todavía no registras ningún uso.</p>';
  if (!permitido) return `<section class="nb-seccion" aria-labelledby="fam-uso"><header><h2 id="fam-uso">Lo uso en mi día</h2></header><p class="nb-info">${esc(motivo)}</p></section>`;
  if (!habilidades.length) return `<section class="nb-seccion" aria-labelledby="fam-uso"><header><h2 id="fam-uso">Lo uso en mi día</h2></header><p class="nb-info">Cuando el terapeuta defina objetivos, aquí podrás contar cuándo los viste en casa o fuera de la tableta.</p></section>`;
  return `<section class="nb-seccion" aria-labelledby="fam-uso" data-familia-uso><header><h2 id="fam-uso">Lo uso en mi día</h2></header>
      <p class="ayuda">Cuéntale al terapeuta cuándo viste en tu día algo que se trabaja en las sesiones. Es tu observación: no es una medición ni una calificación.</p>
      ${motivo ? `<p class="meta">${esc(motivo)}</p>` : ''}
      <form class="formulario-motor" data-familia-uso-form>
        <label class="campo">Qué viste<select name="habilidad" required>${habilidades.map((h) => `<option value="${esc(h.id)}">${esc(h.nombre)}</option>`).join('')}</select></label>
        <label class="campo">Dónde<select name="contexto" required>${opciones(CONTEXTOS)}</select></label>
        <label class="campo">Qué pasó<input name="situacion" required maxlength="300" placeholder="Por ejemplo: pidió agua en la comida señalando la imagen"></label>
        <label class="campo">Con qué ayuda<select name="apoyo" required>${opciones(APOYOS)}</select></label>
        <label class="campo">Fecha<input type="date" name="fecha" required value="${hoy}" max="${hoy}"></label>
        <p class="error-campo" role="alert" hidden></p>
        <div class="acciones"><button type="submit" class="primario">Guardar</button></div>
      </form>
      <h3>Lo que has contado</h3>${lista}
    </section>`;
}

const fecha = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
};

// Rediseño R1: la participación en cifras sencillas y una gráfica de minutos por sesión. Solo hechos
// registrados (fecha, minutos, ejercicios): nada de aciertos ni comparaciones con otros niños.
export function cifrasFamiliaHTML(filas) {
  const conMin = filas.filter((f) => f.minutos !== null);
  const total = conMin.reduce((a, f) => a + f.minutos, 0);
  const ultima = filas[0]?.fecha ?? null;
  const cifra = (ic, valor, rotulo) => `<div class="fam-cifra"><span class="fam-cifra-icono">${icono(ic)}</span><span class="fam-cifra-valor">${valor}</span><span class="fam-cifra-rotulo">${rotulo}</span></div>`;
  return `<div class="fam-cifras" data-familia-cifras>
      ${cifra('calendario', String(filas.length), filas.length === 1 ? 'sesión registrada' : 'sesiones registradas')}
      ${cifra('tiempo', conMin.length ? `${total} min` : '—', 'en sesiones, en total')}
      ${cifra('plan', ultima ? esc(fecha(ultima)) : '—', 'última sesión')}
    </div>`;
}

// Minutos de cada sesión, de la más antigua a la más reciente (las últimas 12). Barras con su número
// escrito encima: no hace falta distinguir colores. Es la duración, no un resultado.
export function graficaMinutosHTML(filas) {
  const datos = filas.filter((f) => f.minutos !== null).slice(0, 12).reverse();
  if (datos.length < 2) return '';
  const max = Math.max(...datos.map((f) => f.minutos), 1);
  const ancho = 320, alto = 120, base = 100, paso = ancho / datos.length, barra = Math.min(16, paso * 0.5);
  const corta = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }); };
  const barras = datos.map((f, i) => {
    const h = Math.max(2, Math.round((f.minutos / max) * 78));
    const x = Math.round(i * paso + (paso - barra) / 2);
    return `<g><rect class="fam-barra" x="${x}" y="${base - h}" width="${Math.round(barra)}" height="${h}" rx="4"></rect><text class="fam-barra-num" x="${Math.round(x + barra / 2)}" y="${base - h - 5}" text-anchor="middle">${f.minutos}</text>${datos.length <= 8 || i % 2 === 0 ? `<text class="fam-barra-eje" x="${Math.round(x + barra / 2)}" y="${base + 14}" text-anchor="middle">${esc(corta(f.fecha))}</text>` : ''}</g>`;
  }).join('');
  const resumen = `Minutos de las últimas ${datos.length} sesiones: entre ${Math.min(...datos.map((f) => f.minutos))} y ${max} minutos.`;
  return `<figure class="fam-grafica" data-familia-grafica>
      <svg viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="${esc(resumen)}"><line class="fam-base" x1="0" y1="${base}" x2="${ancho}" y2="${base}"></line>${barras}</svg>
      <figcaption class="meta">Minutos que duró cada sesión. Más minutos no quiere decir que fuera mejor: cada niño tiene su ritmo y las sesiones pueden terminar antes cuando él lo necesita.</figcaption>
    </figure>`;
}

export function familiaHTML({ persona, nino, sesiones, estudio = false, resumen = null, uso = null, preferencias = null, movimiento = null }) {
  if (!persona?.codigo || !nino) {
    return `<div class="adulto medio familia" id="contenido">${marcaHTML({ sinInterruptor: true, espacio: 'familia' })}
      <h1 tabindex="-1">Espacio de la familia</h1>
      <p class="nb-aviso" role="status">Este PIN no está ligado a ningún niño de esta tableta. Pide al terapeuta que lo revise.</p>
      <div class="acciones"><button type="button" data-salir-familia>Cerrar</button></div></div>`;
  }
  const filas = participacion(sesiones, nino.codigo);
  const tabla = filas.length
    ? `<details class="nb-acordeon fam-acordeon" data-familia-tabla><summary>Ver todas las sesiones (${filas.length})</summary>
        <div class="nb-acordeon-cuerpo"><table class="tabla-compacta"><caption>Sesiones registradas en esta tableta</caption>
        <thead><tr><th scope="col">Fecha</th><th scope="col">Duración</th><th scope="col">Ejercicios</th><th scope="col">¿Terminó antes?</th></tr></thead>
        <tbody>${filas.map((f) => `<tr><td>${esc(fecha(f.fecha))}</td><td>${f.minutos === null ? '—' : `${f.minutos} min`}</td><td>${f.ensayos ?? '—'}</td><td>${f.terminoAntes ? 'Sí' : 'No'}</td></tr>`).join('')}</tbody></table></div></details>`
    : '<p class="nb-vacio">Todavía no hay sesiones registradas en esta tableta.</p>';
  return `<div class="adulto medio familia" id="contenido" data-familia="${esc(nino.codigo)}">
    ${marcaHTML({ sinInterruptor: true, espacio: 'familia' })}
    <header class="fam-portada" data-color-nino="${esc(nino.color ?? '')}">
      <span class="fam-portada-icono">${iconoSVG(nino)}</span>
      <div>
        <p class="nb-supra">Sesiones con el terapeuta</p>
        <h1 tabindex="-1" class="familia-titulo"><span>${esc(nino.codigo)}</span></h1>
        <p class="nb-descripcion">Lo que se ha trabajado en las sesiones con el terapeuta. AutiPal es una herramienta de apoyo y medición para el terapeuta: no es una evaluación ni un diagnóstico.</p>
      </div>
    </header>
    <section class="nb-seccion fam-seccion" aria-labelledby="fam-participacion"><header><h2 id="fam-participacion">Participación</h2></header>
      ${filas.length ? cifrasFamiliaHTML(filas) : ''}${graficaMinutosHTML(filas)}${tabla}</section>
    ${estudio ? '<p class="nb-info" data-familia-estudio>Durante el estudio solo se muestra la participación. Los resultados los comparte el equipo al terminar, como dice el consentimiento.</p>' : resumen ? resumenFamiliaHTML(resumen) : '<p class="nb-info" data-familia-sin-resumen>Cuando el terapeuta comparta un resumen en lenguaje sencillo, lo verás aquí.</p>'}
    ${estudio ? '' : usoEnElDiaHTML(uso ?? { permitido: false, motivo: 'No disponible.' })}
    <details class="nb-acordeon fam-acordeon" data-familia-lectura><summary>Cómo prefieres leer</summary><div class="nb-acordeon-cuerpo">${preferencias ? preferenciasHTML({ preferencias, movimiento }) : ''}</div></details>
    <div class="acciones fam-salir"><button type="button" data-salir-familia>Cerrar y bloquear la tableta</button></div>
  </div>`;
}

export function renderFamilia(app, ctx) {
  app.innerHTML = familiaHTML(ctx);
  app.querySelector('[data-salir-familia]')?.addEventListener('click', () => ctx.salir?.());
  enlazarPreferencias(app, ctx);
  const form = app.querySelector('[data-familia-uso-form]');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = form.querySelector('.error-campo');
    try {
      ctx.registrarUso?.(Object.fromEntries(new FormData(form)));
      renderFamilia(app, ctx.recargar?.() ?? ctx);
    } catch (err) {
      msg.hidden = false;
      msg.textContent = err.message;
    }
  });
  app.querySelector('h1')?.focus({ preventScroll: true });
}
