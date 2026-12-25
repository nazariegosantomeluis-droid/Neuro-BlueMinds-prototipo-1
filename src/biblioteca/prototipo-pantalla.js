// Pantalla #prototipo?actividad=ACT-18|ACT-19 (etapa 8B). Primero el adulto configura (rutina o
// conjunto, banda, modalidad de respuesta, voz); después la pantalla del niño: neutra, sin marca, sin
// animaciones, sin temporizador y sin señales de acierto o error. El adulto termina cuando quiera con
// dos toques (sin penalización). Solo en la demostración (compuerta): los registros se guardan aparte,
// marcados como de demostración, y nunca entran en el registro del Protocolo ni en sus lotes.
import { esc, navHTML } from '../paginas.js';
import { cargarBiblioteca, leerVariantes, CLAVE_VARIANTES } from './biblioteca-pantalla.js';
import { puedeUsarse, nivelDe, NOMBRE_NIVEL } from './compuerta-prototipos.js';
import { aplicar, registrarUso } from './variantes.js';
import * as E from './ejecutor.js';

import { CLAVE_REGISTROS_PROTOTIPO } from './registros-prototipo.js';

export { CLAVE_REGISTROS_PROTOTIPO };

const leer = (s, k) => {
  try {
    return JSON.parse(s.getItem(k) ?? '[]') ?? [];
  } catch {
    return [];
  }
};

export function guardarResultado(storage, fila) {
  storage.setItem(CLAVE_REGISTROS_PROTOTIPO, JSON.stringify([...leer(storage, CLAVE_REGISTROS_PROTOTIPO), { ...fila, demostracion: true }].slice(-500)));
}

const opciones = (xs, sel) => xs.map((x) => `<option value="${esc(x.id)}"${x.id === sel ? ' selected' : ''}>${esc(x.nombre ?? x.descripcion ?? x.id)}</option>`).join('');

export async function renderPrototipo(app, ctx) {
  const { prototipos } = await cargarBiblioteca();
  const base = prototipos.actividades.find((a) => a.id === ctx.params.get('actividad') && a.tipo !== 'registro');
  const cab = (h) => `<div class="adulto ancho aprendizaje">${navHTML('biblioteca')}${h}</div>`;
  if (!base) return (app.innerHTML = cab('<p class="mensaje">Elige una actividad prototipo en la biblioteca.</p>'));
  const gate = puedeUsarse(base, { modo: ctx.modo, conNino: false });
  // DISP-18: ver la actividad como adulto siempre se puede; lo que se bloquea es abrir la pantalla.
  const vistaAdulto = `<section class="nb-panel" aria-labelledby="proto-ver"><h2 id="proto-ver">La actividad</h2><dl class="proto-ficha">
      <dt>Objetivo</dt><dd>${esc(base.objetivo)}</dd>
      <dt>Instrucciones</dt><dd>${esc(Array.isArray(base.instrucciones) ? base.instrucciones.join(' ') : base.instrucciones ?? '')}</dd>
      <dt>Bandas</dt><dd>${(base.bandas ?? []).map((b) => esc(`${b.id}: ${b.descripcion ?? b.nombre ?? ''}`)).join(' · ')}</dd>
      <dt>Revisión</dt><dd>${esc(NOMBRE_NIVEL[nivelDe(base)])}: sin aprobación de los revisores. Cerrada para niños reales.</dd>
    </dl><p class="acciones"><a class="boton" href="#galeria">${'\u2190'} Volver a Actividades</a></p></section>`;
  if (!gate.permitido) return (app.innerHTML = cab(`<div class="nb-cabecera nb-cabecera-pagina"><p class="nb-supra">${esc(base.id)}</p><h1>${esc(base.nombre)}</h1></div><div class="nb-compuerta"><strong>Pantalla del niño bloqueada</strong><span>${esc(gate.motivo)}</span></div>${vistaAdulto}`));
  // La pantalla del prototipo es una pantalla para el niño: pasa por la misma compuerta (DISP-07 y DISP-08).
  const bloqueo = ctx.motivoPantallaNino?.() ?? null;
  const variante = leerVariantes(ctx.storage).find((v) => v.id === ctx.params.get('variante') && v.estado === 'aprobada' && v.actividad === base.id) ?? null;
  const act = aplicar(base, variante);
  const items = act.tipo === 'secuencia' ? act.rutinas : act.conjuntos;
  app.innerHTML = cab(`
    <div class="nb-cabecera nb-cabecera-pagina"><p class="nb-supra">${esc(act.id)} · ${esc(NOMBRE_NIVEL[nivelDe(act)])}</p><h1>${esc(act.nombre)}</h1></div>
    <div class="nb-compuerta"><strong>Prototipo para revisión</strong><span>${esc(gate.motivo)} ${variante ? `Variante ${esc(variante.id)} versión ${variante.version}.` : ''}</span></div>
    <form class="formulario-motor" data-configurar>
      <p>${esc(act.objetivo)}</p>
      <label class="campo">${act.tipo === 'secuencia' ? 'Rutina' : 'Opciones'}<select name="item">${opciones(items)}</select></label>
      <label class="campo">Banda<select name="banda">${opciones(act.bandas)}</select></label>
      <label class="campo">Cómo responde el niño<select name="modalidad">${Object.entries(E.MODALIDADES_RESPUESTA).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
      ${act.tipo === 'eleccion' ? '<label class="chip"><input type="checkbox" name="voz" value="1"><span>Decir la petición en voz alta</span></label>' : ''}
      ${bloqueo ? `<p class="nb-compuerta" role="note" id="proto-bloqueo" data-pantalla-nino-bloqueada><strong>La pantalla del niño está bloqueada en este dispositivo.</strong> ${esc(bloqueo)} <a href="#calibracion">Ir a la calibración</a></p>` : ''}
      <div class="acciones"><button type="submit" class="primario"${bloqueo ? ' disabled aria-describedby="proto-bloqueo"' : ''}>Empezar</button></div>
    </form>
    ${vistaAdulto}`);
  app.querySelector('[data-configurar]').addEventListener('submit', (e) => {
    e.preventDefault();
    if (ctx.pantallaNino?.()) return renderPrototipo(app, ctx); // vuelve a mostrar el motivo
    const f = new FormData(e.currentTarget);
    const item = items.find((x) => x.id === f.get('item'));
    const banda = act.bandas.find((b) => b.id === f.get('banda'));
    const conf = { act, item, banda, modalidad: f.get('modalidad'), voz: f.get('voz') === '1', variante };
    ctx.auditar?.('prototipo_inicio', { actividad: act.id, banda: banda.id, modalidad: conf.modalidad, variante: variante?.id ?? null });
    if (variante) {
      const vs = leerVariantes(ctx.storage).map((v) => (v.id === variante.id ? registrarUso(v, { donde: `demostración ${act.id} ${banda.id}` }) : v));
      ctx.storage.setItem(CLAVE_VARIANTES, JSON.stringify(vs));
    }
    correr(app, ctx, conf);
  });
}

// ---------- Pantalla del niño ----------
function correr(app, ctx, conf) {
  const { act, item, banda, modalidad, voz, variante } = conf;
  const semilla = `${Date.now()}`;
  let e = act.tipo === 'secuencia' ? E.nuevoEnsayoRutina(item, banda, { distractores: act.distractores ?? [], semilla, variante: variante?.id ?? null }) : E.nuevoEnsayoEleccion(item, banda, { semilla, variante: variante?.id ?? null, modalidad: modalidad === 'adulto' ? 'tocar' : modalidad });
  const porAdulto = modalidad === 'adulto';
  let terminarArmado = false;

  const tarjeta = (t, extra = '') => `<button type="button" class="proto-tarjeta" data-id="${esc(t.id)}"${extra}><img src="${esc(t.recurso)}" alt=""><span>${esc(t.texto)}</span></button>`;
  const dibujar = () => {
    const fin = act.tipo === 'secuencia' ? e.completada || e.detenida : Boolean(e.elegido) || e.detenida;
    const cuerpo =
      act.tipo === 'secuencia'
        ? `<p class="proto-consigna">${esc(act.consigna ?? 'Toca los pasos en orden.')}</p>
           <ol class="proto-orden" aria-label="Pasos puestos">${e.esperado.map((_, k) => { const id = e.tocados[k]; const t = id && e.tarjetas.find((x) => x.id === id); return `<li>${t ? `<img src="${esc(t.recurso)}" alt=""><span>${esc(t.texto)}</span>` : `<span class="proto-hueco">${k + 1}</span>`}</li>`; }).join('')}</ol>
           <div class="proto-opciones">${e.tarjetas.map((t) => tarjeta(t, e.tocados.includes(t.id) ? ' disabled' : '')).join('')}</div>
           ${e.apoyo ? `<p class="proto-apoyo">Primero: ${esc(e.tarjetas.find((t) => t.id === e.esperado[0]).texto)}</p>` : ''}`
        : `${e.frase ? `<button type="button" class="proto-quiero" data-quiero aria-pressed="${e.quiero}">Quiero</button>` : ''}
           <div class="proto-opciones">${e.opciones.map((o, k) => tarjeta(o, `${modalidad === 'interruptores' && k === e.cursor ? ' data-cursor' : ''}${e.elegido === o.id ? ' data-elegido' : ''}${e.elegido ? ' disabled' : ''}`)).join('')}</div>
           ${modalidad === 'interruptores' && !e.elegido ? '<div class="proto-interruptores"><button type="button" data-pasar>Pasar</button><button type="button" data-elegir>Elegir</button></div>' : ''}
           ${e.elegido ? `<p class="proto-peticion" role="status">${esc(E.peticion(e))}</p>` : ''}`;
    app.innerHTML = `<div class="proto-nino" data-proto="${esc(act.id)}">${cuerpo}
      <div class="proto-adulto" aria-label="Controles del adulto">
        ${act.tipo === 'secuencia' && !fin ? '<button type="button" data-apoyo>Mostrar el primer paso</button><button type="button" data-deshacer>Quitar el último</button>' : ''}
        ${act.tipo === 'eleccion' && e.elegido && e.entregado === null ? '<button type="button" data-entregar="1">Entregado</button><button type="button" data-entregar="0">No se entregó</button>' : ''}
        ${porAdulto && !fin ? '<span class="proto-nota">Toca la opción que el niño indicó.</span>' : ''}
        <button type="button" data-terminar>${terminarArmado ? 'Toca otra vez para terminar' : 'Terminar'}</button>
      </div></div>`;
    enlazarNino();
  };

  const cerrar = (motivo) => {
    const fila = act.tipo === 'secuencia' ? E.resultadoRutina(e) : E.resultadoEleccion(e);
    guardarResultado(ctx.storage, { actividad: act.id, version: act.version, fecha: Date.now(), motivo, ...fila });
    ctx.auditar?.('prototipo_resultado', { actividad: act.id, banda: banda.id, detenida: Boolean(fila.detenida), variante: fila.variante });
    const res = act.tipo === 'secuencia' ? `Rutina «${item.nombre}»: ${fila.completada ? `orden ${fila.correcta ? 'igual al de la rutina' : `distinto desde el paso ${fila.primer_error}`}` : 'detenida antes de terminar (sin penalización)'}${fila.apoyo ? ', con apoyo del primer paso' : ''}.` : fila.elegido ? `Eligió «${fila.elegido}» (${E.MODALIDADES_RESPUESTA[fila.modalidad]}); ${fila.entregado ? 'se entregó' : fila.entregado === false ? 'no se entregó' : 'entrega sin registrar'}.` : 'Sin elección (se detuvo; está bien).';
    app.innerHTML = `<div class="adulto ancho aprendizaje">${navHTML('biblioteca')}<div class="nb-cabecera nb-cabecera-pagina"><p class="nb-supra">${esc(act.id)} · demostración</p><h1>Registro guardado</h1></div>
      <div class="nb-panel"><p>${esc(res)}</p><p class="meta">Registro de demostración: no es un dato clínico y no entra en los lotes del estudio.</p>
      <div class="acciones"><a class="boton primario" href="#prototipo?actividad=${esc(act.id)}${variante ? `&variante=${esc(variante.id)}` : ''}">Otra vez</a><a class="boton" href="#biblioteca">Volver a la biblioteca</a></div></div></div>`;
  };

  const enlazarNino = () => {
    const root = app.querySelector('.proto-nino');
    for (const b of root.querySelectorAll('.proto-tarjeta:not([disabled])'))
      b.addEventListener('click', () => {
        if (act.tipo === 'secuencia') {
          e = E.tocarPaso(e, b.dataset.id);
          return e.completada ? cerrar('completada') : dibujar();
        }
        if (modalidad === 'interruptores') return;
        e = E.elegir(e, b.dataset.id, { registradoPorAdulto: porAdulto });
        if (voz && globalThis.speechSynthesis && globalThis.SpeechSynthesisUtterance) globalThis.speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(E.peticion(e)), { lang: 'es-MX' }));
        dibujar();
      });
    root.querySelector('[data-quiero]')?.addEventListener('click', () => ((e = E.tocarQuiero(e)), dibujar()));
    root.querySelector('[data-pasar]')?.addEventListener('click', () => ((e = E.pasar(e)), dibujar()));
    root.querySelector('[data-elegir]')?.addEventListener('click', () => ((e = E.elegir(e)), dibujar()));
    root.querySelector('[data-apoyo]')?.addEventListener('click', () => ((e = E.mostrarPrimerPaso(e)), dibujar()));
    root.querySelector('[data-deshacer]')?.addEventListener('click', () => ((e = E.quitarUltimo(e)), dibujar()));
    for (const b of root.querySelectorAll('[data-entregar]')) b.addEventListener('click', () => ((e = E.confirmarEntrega(e, b.dataset.entregar === '1')), cerrar('elegida')));
    root.querySelector('[data-terminar]').addEventListener('click', () => {
      if (!terminarArmado) {
        terminarArmado = true;
        return dibujar();
      }
      e = act.tipo === 'secuencia' ? E.detener(e) : e.elegido ? e : E.detenerEleccion(e);
      cerrar('terminada por el adulto');
    });
  };
  dibujar();
}
