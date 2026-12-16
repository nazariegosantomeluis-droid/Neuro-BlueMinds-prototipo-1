// Espacio de la familia (etapa 3, lotes L3 y L8). Solo el niño ligado a su PIN. Lo que se ve:
//   - Siempre: participación (fechas, duración y si la sesión terminó antes).
//   - Fuera del modo de estudio, más adelante (L8): resumen en lenguaje sencillo con plantillas cerradas.
// Nunca: otros niños, comparaciones, cifras sin explicación, modelos, recomendaciones, IA sin revisar.
import { esc, marcaHTML } from './paginas.js';
import { participacion } from './perfiles.js';
import { iconoSVG } from './ninos-pantalla.js';

const fecha = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
};

export function familiaHTML({ persona, nino, sesiones, estudio = false }) {
  if (!persona?.codigo || !nino) {
    return `<div class="adulto medio familia" id="contenido">${marcaHTML({ sinInterruptor: true })}
      <h1 tabindex="-1">Espacio de la familia</h1>
      <p class="nb-aviso" role="status">Este PIN no está ligado a ningún niño de esta tableta. Pide al terapeuta que lo revise.</p>
      <div class="acciones"><button type="button" data-salir-familia>Cerrar</button></div></div>`;
  }
  const filas = participacion(sesiones, nino.codigo);
  const tabla = filas.length
    ? `<table class="tabla-compacta"><caption>Sesiones registradas en esta tableta</caption>
        <thead><tr><th scope="col">Fecha</th><th scope="col">Duración</th><th scope="col">Ejercicios</th><th scope="col">¿Terminó antes?</th></tr></thead>
        <tbody>${filas.map((f) => `<tr><td>${esc(fecha(f.fecha))}</td><td>${f.minutos === null ? '—' : `${f.minutos} min`}</td><td>${f.ensayos ?? '—'}</td><td>${f.terminoAntes ? 'Sí' : 'No'}</td></tr>`).join('')}</tbody></table>`
    : '<p class="nb-vacio">Todavía no hay sesiones registradas en esta tableta.</p>';
  return `<div class="adulto medio familia" id="contenido" data-familia="${esc(nino.codigo)}">
    ${marcaHTML({ sinInterruptor: true })}
    <header class="nb-cabecera nb-cabecera-pagina">
      <p class="nb-supra">Espacio de la familia</p>
      <h1 tabindex="-1" class="familia-titulo">${iconoSVG(nino)} <span>${esc(nino.codigo)}</span></h1>
      <p class="nb-descripcion">Lo que se ha trabajado en las sesiones con el terapeuta. AutiPal es una herramienta de apoyo y medición para el terapeuta: no es una evaluación ni un diagnóstico.</p>
    </header>
    <section class="nb-seccion" aria-labelledby="fam-participacion"><header><h2 id="fam-participacion">Participación</h2></header>${tabla}</section>
    ${estudio ? '<p class="nb-info" data-familia-estudio>Durante el estudio solo se muestra la participación. Los resultados los comparte el equipo al terminar, como dice el consentimiento.</p>' : '<p class="nb-info">Pronto verás aquí un resumen en lenguaje sencillo, revisado por el terapeuta antes de mostrarse.</p>'}
    <div class="acciones"><button type="button" data-salir-familia>Cerrar y bloquear la tableta</button></div>
  </div>`;
}

export function renderFamilia(app, ctx) {
  app.innerHTML = familiaHTML(ctx);
  app.querySelector('[data-salir-familia]')?.addEventListener('click', () => ctx.salir?.());
  app.querySelector('h1')?.focus({ preventScroll: true });
}
