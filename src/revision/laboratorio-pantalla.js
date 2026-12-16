// F1 · Pantalla del laboratorio de reglas (solo en el entorno de revisión de especialistas).
import { esc, navHTML } from '../paginas.js';
import { AJUSTABLES, valorActual, compararEscenario, resumenTexto, LaboratorioError } from './laboratorio.js';

const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2));
const margen = (d) => (d.margen === null ? '—' : `${d.margen} (${d.firmeza === 'estrecho' ? 'estrecho' : 'amplio'})`);

export function filasHTML(filas) {
  if (!filas.length) return '<p class="nb-vacio">Ningún escenario tiene decisiones de dificultad.</p>';
  const cambian = filas.filter((f) => f.cambia).length;
  return `<p role="status" data-lab-cuenta>${cambian ? `${cambian} de ${filas.length} decisiones cambiarían.` : `Ninguna de las ${filas.length} decisiones cambia.`}</p>
    <div class="nb-tabla-desplazable"><table class="tabla-compacta" data-lab-tabla><caption>Decisión de dificultad (MOD-20) y margen (MOD-28), hoy y con los cambios</caption>
      <thead><tr><th scope="col">Escenario</th><th scope="col">Actividad y banda</th><th scope="col">Hoy</th><th scope="col">Con los cambios</th><th scope="col">Margen hoy → con cambios</th></tr></thead>
      <tbody>${filas.map((f) => `<tr${f.cambia ? ' data-cambia' : ''}><td>${esc(f.escenario)}</td><td>${esc(f.actividad)} ${esc(f.banda)}</td><td>${esc(f.antes.nombre)}</td><td>${f.cambia ? '<strong>⇄ ' : ''}${esc(f.despues.nombre)}${f.cambia ? '</strong>' : ''}</td><td>${esc(margen(f.antes))} → ${esc(margen(f.despues))}</td></tr>`).join('')}</tbody>
    </table></div>`;
}

export function laboratorioHTML(cambios = {}) {
  return `<div class="adulto ancho laboratorio" id="contenido">${navHTML('laboratorio')}
    <header class="nb-cabecera nb-cabecera-pagina">
      <p class="nb-supra">Entorno de revisión · DATOS FICTICIOS DE DEMOSTRACIÓN</p>
      <h1 tabindex="-1">Laboratorio de reglas</h1>
      <p class="nb-descripcion">Mueve los umbrales de la decisión de dificultad y mira qué cambiaría en los escenarios ficticios. Es una copia de prueba: el motor no cambia y nada se guarda. Para proponer un cambio, copia el resumen y anótalo en el paquete de revisión.</p>
    </header>
    <form class="nb-seccion" data-lab-form>
      ${AJUSTABLES.map((aj) => {
        const v = aj.id in cambios ? Number(cambios[aj.id]) : valorActual(aj);
        return `<label class="lab-ajuste">${esc(aj.nombre)} <span class="meta">(hoy ${fmt(valorActual(aj))})</span>
          <input type="range" name="${aj.id}" min="${aj.min}" max="${aj.max}" step="${aj.paso}" value="${v}" aria-describedby="lab-v-${aj.id}">
          <output id="lab-v-${aj.id}" data-lab-valor="${aj.id}">${fmt(v)}</output></label>`;
      }).join('')}
      <div class="acciones"><button type="button" data-lab-restablecer>Volver a los valores del motor</button><button type="button" data-lab-copiar>Copiar el resumen</button></div>
      <p class="nb-aviso" role="alert" data-lab-error hidden></p>
    </form>
    <section class="nb-seccion" aria-labelledby="lab-res"><header><h2 id="lab-res">Resultado</h2></header><div data-lab-resultado><p aria-busy="true">Cargando los escenarios ficticios…</p></div></section>
  </div>`;
}

export async function renderLaboratorio(app, ctx) {
  app.innerHTML = laboratorioHTML();
  app.querySelector('h1')?.focus({ preventScroll: true });
  const form = app.querySelector('[data-lab-form]');
  const salida = app.querySelector('[data-lab-resultado]');
  const error = app.querySelector('[data-lab-error]');
  let escenarios = [];
  try {
    escenarios = await ctx.cargarEscenarios();
  } catch {
    salida.innerHTML = '<p class="nb-aviso">No se pudieron cargar los escenarios ficticios.</p>';
    return;
  }
  let ultimo = { cambios: {}, filas: [] };
  const calcular = () => {
    const cambios = Object.fromEntries(AJUSTABLES.map((aj) => [aj.id, Number(form[aj.id].value)]));
    for (const aj of AJUSTABLES) app.querySelector(`[data-lab-valor="${aj.id}"]`).textContent = fmt(cambios[aj.id]);
    try {
      const filas = escenarios.flatMap((e) => compararEscenario(e, ctx.fichas, cambios));
      error.hidden = true;
      salida.innerHTML = filasHTML(filas);
      ultimo = { cambios, filas };
    } catch (e) {
      if (!(e instanceof LaboratorioError)) throw e;
      error.textContent = e.message;
      error.hidden = false;
    }
  };
  form.addEventListener('input', calcular);
  app.querySelector('[data-lab-restablecer]').addEventListener('click', () => {
    for (const aj of AJUSTABLES) form[aj.id].value = valorActual(aj);
    calcular();
  });
  app.querySelector('[data-lab-copiar]').addEventListener('click', async () => {
    const texto = resumenTexto(ultimo.cambios, ultimo.filas);
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      /* sin portapapeles: el texto queda en la auditoría */
    }
    ctx.auditar?.('laboratorio_resumen', { cambios: ultimo.cambios, cambian: ultimo.filas.filter((f) => f.cambia).length });
  });
  calcular();
}
