// Pantalla del modo clínico (#clinico?nino=CÓDIGO; tanda 12): la comparación n-de-1 (idea 2) y el
// apoyo marcado por ensayo (idea 3). Fuera de las sesiones de estudio hasta que el Protocolo las
// incluya: en modo de estudio la pantalla solo lo dice. Los textos de resultados salen de las
// plantillas fijas de src/clinico/plantillas.json.
import { esc, navHTML, tituloHTML } from '../paginas.js';
import { nombreNino, abreviar } from '../ninos.js';
import { PREGUNTAS, NO_DISPONIBLE, BLOQUES_POSIBLES, PLANES_KEY, actividadesPara, nuevoPlan, bloquesDelNino, avanzarPlan, resultadoDelPlan } from './n-de-1.js';
import { NIVELES, desempenoPorApoyo, acuerdo, filasDelSegundo, conMarcas } from './apoyo.js';

export const APOYO_PREF = 'nbm.apoyoPorEnsayo';
const NOMBRE_NIVEL = { ninguno: 'Ninguno', gestual: 'Gestual', verbal: 'Verbal', fisico: 'Físico' };

const rellenar = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => String(v?.[k] ?? '—'));
const r2 = (x) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : x.toFixed(2));

// Planes guardados (almacén cifrado). storage: getItem/setItem.
export function leerPlanes(storage) {
  try {
    return JSON.parse(storage.getItem(PLANES_KEY) ?? '[]') ?? [];
  } catch {
    return [];
  }
}
export const guardarPlanes = (storage, planes) => storage.setItem(PLANES_KEY, JSON.stringify(planes));

// Nombre de la condición c (0 o 1) de una pregunta.
export const condicion = (pregunta, c) => PREGUNTAS.find((p) => p.id === pregunta)?.condiciones[c] ?? '—';

// HTML del resultado de un plan con las plantillas NDE.
export function resultadoHTML(plan, P) {
  const t = (id, v) => `<p data-plantilla="${id}">${esc(rellenar(P[id].texto, v))}</p>`;
  const partes = [
    t('NDE-01'),
    t('NDE-05', { n: plan.n, orden: plan.plan.map((c) => condicion(plan.pregunta, c)).join(', ') }),
    t('NDE-06', { k: plan.hechos.length, n: plan.n }),
  ];
  const r = resultadoDelPlan(plan);
  if (r.disponible) {
    const [a, b] = PREGUNTAS.find((p) => p.id === plan.pregunta).condiciones;
    partes.push(t('NDE-02', { a, b, d: r2(r.diferencia), i: r2(r.ic?.[0]), s: r2(r.ic?.[1]), n: r.bloques }));
    partes.push(t('NDE-03', { p: r2(r.p), k: r.asignaciones }));
  } else if (r.faltan === undefined) partes.push(t('NDE-04'));
  return partes.join('');
}

// HTML del desempeño con y sin apoyo de unas filas (ya con la columna apoyo) y del acuerdo.
export function apoyoHTML(filas, filas2, P) {
  const t = (id, v) => `<p data-plantilla="${id}">${esc(rellenar(P[id].texto, v))}</p>`;
  const d = desempenoPorApoyo(filas);
  const grupo = (id, g) => t(id, { aciertos: g.aciertos, n: g.n, a: r2(g.ic?.[0]), b: r2(g.ic?.[1]) });
  const partes = [`<h4 data-plantilla="APO-01">${esc(P['APO-01'].texto)}</h4>`, grupo('APO-02', d.sinApoyo), grupo('APO-03', d.conApoyo)];
  const ac = filas2 ? acuerdo(filas.map((r) => r.apoyo), filas2.map((r) => r.apoyo)) : null;
  if (ac) partes.push(t('APO-04', { p: r2(ac.acuerdo), k: r2(ac.kappa), n: ac.n }));
  partes.push(`<p class="ayuda" data-plantilla="APO-05">${esc(P['APO-05'].texto)}</p>`);
  return partes.join('');
}

// ctx: { estudio, ninos (filas del padrón), fichas, sesiones (registro de sesiones), ensayos() (filas
// del registro), storage, prefs, editSesion, plantillas (las del modo clínico), params, preparar(form),
// ahora() }.
export function renderClinico(app, ctx) {
  const { estudio, ninos, fichas, sesiones, storage, prefs, editSesion, plantillas, params } = ctx;
  const ninoActual = estudio ? null : (ninos.find((n) => n.codigo === params.get('nino')) ?? null);
  // Lote L5: con un niño, el modo clínico es una sección de «Evolución» en su perfil.
  const perfil = ninoActual && ctx.cabeceraNino ? ctx.cabeceraNino(ninoActual) : '';
  const cabecera = `${navHTML(perfil ? 'ninos' : '')}${perfil}${tituloHTML('Comparar dos condiciones', 'Comparación n-de-1 y apoyo marcado por ensayo. Fuera de las sesiones de estudio.')}`;
  if (estudio || !plantillas) {
    app.innerHTML = `<div class="adulto medio">${cabecera}<p class="aviso" data-clinico-apagado>${
      estudio ? 'En modo de estudio estas funciones están apagadas: el Protocolo todavía no las incluye (3.7 y 5.4).' : 'No se pudieron cargar las plantillas del modo clínico (src/clinico/plantillas.json).'
    }</p></div>`;
    return;
  }
  const P = plantillas.plantillas;
  const nino = ninos.find((n) => n.codigo === params.get('nino')) ?? null;
  const planes = leerPlanes(storage);
  const ensayos = ctx.ensayos();
  // Avanza cada plan del niño con los bloques que ya hizo y guarda lo asignado.
  const vistos = planes.map((p) => {
    if (p.codigo !== nino?.codigo) return { plan: p, fuera: [], esperan: [] };
    return avanzarPlan(p, bloquesDelNino({ sesiones: sesiones.rows(), ensayos, codigo: p.codigo, actividad: p.actividad, desde: p.creado }));
  });
  if (vistos.some((v, i) => v.plan.hechos.length !== planes[i].hechos.length)) guardarPlanes(storage, vistos.map((v) => v.plan));
  const nivelApoyo = prefs.get(APOYO_PREF, '');
  const pilotoPara = (pregunta) => actividadesPara(pregunta, fichas);
  const delNino = vistos.filter((v) => v.plan.codigo === nino?.codigo);
  // Sesiones del niño con apoyo marcado por ensayo (columna apoyo del registro).
  const conMarcasDeApoyo = nino ? sesiones.rows().filter((s) => s.codigo_nino === nino.codigo && ensayos.some((r) => r.sesion_id === s.sesion_id && r.apoyo)) : [];

  app.innerHTML = `
    <div class="adulto medio clinico" id="contenido">
      ${cabecera}
      <section class="panel" aria-labelledby="apoyo-titulo">
        <h2 id="apoyo-titulo">Apoyo por ensayo</h2>
        <p class="ayuda">Durante el bloque, un botón discreto abajo a la izquierda marca el ensayo en curso con este nivel de apoyo; los ensayos sin marca quedan como «ninguno». No cambia nada de lo que mide el bloque.</p>
        <label>Nivel que marca el botón
          <select data-apoyo-nivel>
            <option value="" ${nivelApoyo ? '' : 'selected'}>Apagado</option>
            ${NIVELES.filter((n) => n !== 'ninguno').map((n) => `<option value="${n}" ${nivelApoyo === n ? 'selected' : ''}>${NOMBRE_NIVEL[n]}</option>`).join('')}
          </select>
        </label>
        <p class="mensaje" role="status" data-apoyo-estado></p>
      </section>
      <section class="panel" aria-labelledby="nino-titulo">
        <h2 id="nino-titulo">Niño</h2>
        <label>Niño inscrito
          <select data-clinico-nino>
            <option value="">Elige un niño</option>
            ${ninos.map((n) => `<option value="${esc(n.codigo)}" ${n.codigo === nino?.codigo ? 'selected' : ''}>${esc(nombreNino(n))}, ${esc(abreviar(n.codigo))}</option>`).join('')}
          </select>
        </label>
      </section>
      ${
        nino
          ? `<section class="panel" aria-labelledby="nde-titulo">
               <h2 id="nde-titulo">Comparación n-de-1</h2>
               <p class="ayuda" data-plantilla="NDE-01">${esc(P['NDE-01'].texto)}. Las dos condiciones se alternan al azar entre bloques, con no más de 2 seguidos de la misma.</p>
               <form data-nuevo-plan>
                 <fieldset class="chips"><legend>Pregunta</legend>
                   ${PREGUNTAS.map((q) => `<label class="chip"><input type="radio" name="pregunta" value="${q.id}" ${NO_DISPONIBLE[q.id] ? 'disabled' : ''} ${q.id === 'audio' ? 'checked' : ''}><span>${esc(q.texto)}</span></label>${NO_DISPONIBLE[q.id] ? `<p class="meta">${esc(NO_DISPONIBLE[q.id])}</p>` : ''}`).join('')}
                 </fieldset>
                 <label>Actividad
                   <select name="actividad">${pilotoPara('apoyo').map((id) => `<option value="${id}">${esc(id)} ${esc(fichas[id]?.nombre ?? '')}</option>`).join('')}</select>
                 </label>
                 <label>Bloques del plan
                   <select name="bloques">${BLOQUES_POSIBLES.map((n) => `<option value="${n}" ${n === 6 ? 'selected' : ''}>${n}</option>`).join('')}</select>
                 </label>
                 <div class="acciones"><button type="submit" class="primario">Crear el plan</button></div>
                 <p class="mensaje" role="alert" data-plan-mensaje></p>
               </form>
               ${delNino
                 .map((v) => {
                   const p = v.plan;
                   const k = planes.findIndex((x) => x.id === p.id);
                   const siguiente = p.hechos.length < p.n ? p.plan[p.hechos.length] : null;
                   return `<article class="panel" data-plan="${esc(p.id)}">
                     <h3>${esc(PREGUNTAS.find((q) => q.id === p.pregunta)?.texto ?? p.pregunta)}, ${esc(p.actividad)}</h3>
                     ${resultadoHTML(p, P)}
                     ${siguiente !== null ? `<p>Siguiente bloque: <strong data-siguiente>${esc(condicion(p.pregunta, siguiente))}</strong>${p.pregunta === 'apoyo' ? '. Al terminarlo, marca su nivel de apoyo en el resumen del bloque.' : '.'}</p>` : ''}
                     ${v.esperan.length ? '<p class="aviso">El último bloque espera su nivel de apoyo: márcalo en los registros de la sesión o en el resumen del bloque.</p>' : ''}
                     ${v.fuera.length ? `<ul class="resumen">${v.fuera.map((b) => `<li>Sesión ${esc(abreviar(b.sesion_id))}, bloque ${b.bloque}: fuera del plan (${esc(b.motivo)}).</li>`).join('')}</ul>` : ''}
                     <div class="acciones">
                       ${siguiente !== null && p.pregunta === 'audio' ? `<button type="button" class="primario" data-preparar="${k}">Preparar ese bloque</button>` : ''}
                       ${siguiente !== null && p.pregunta === 'apoyo' ? `<button type="button" class="primario" data-preparar="${k}">Preparar el bloque</button>` : ''}
                       <button type="button" class="peligro" data-borrar-plan="${k}">Borrar el plan</button>
                     </div>
                   </article>`;
                 })
                 .join('')}
             </section>
             <section class="panel" aria-labelledby="apoyo-nino-titulo">
               <h2 id="apoyo-nino-titulo">Apoyo marcado en sus sesiones</h2>
               ${
                 conMarcasDeApoyo.length
                   ? conMarcasDeApoyo
                       .map((s) => {
                         const filas = ensayos.filter((r) => r.sesion_id === s.sesion_id && r.apoyo);
                         const marcas = s.apoyo_segundo_observador ?? [];
                         const obs2 = marcas.length ? filasDelSegundo(filas, marcas) : null;
                         const bloques = [...new Set(filas.map((r) => r.bloque))];
                         return `<article class="panel" data-apoyo-sesion="${esc(s.sesion_id)}">
                           <h3>Sesión ${esc(abreviar(s.sesion_id))}</h3>
                           ${apoyoHTML(filas, obs2, P)}
                           <details><summary>Segundo observador</summary>
                             ${bloques
                               .map((b) => `<form data-observador2 data-sesion="${esc(s.sesion_id)}" data-bloque="${b}">
                                 <p class="meta">Bloque ${b}</p>
                                 ${filas
                                   .filter((r) => r.bloque === b)
                                   .map((r) => {
                                     const actual = obs2?.find((x) => x.ensayo === r.ensayo && x.bloque === b)?.apoyo ?? '';
                                     return `<label>Ensayo ${r.ensayo} <select name="e-${r.ensayo}"><option value=""></option>${NIVELES.map((n) => `<option value="${n}" ${actual === n ? 'selected' : ''}>${NOMBRE_NIVEL[n]}</option>`).join('')}</select></label>`;
                                   })
                                   .join('')}
                                 <div class="acciones"><button type="submit">Guardar lo del segundo observador</button></div>
                               </form>`)
                               .join('')}
                           </details>
                         </article>`;
                       })
                       .join('')
                   : '<p class="meta">Todavía no hay sesiones de este niño con el apoyo marcado por ensayo.</p>'
               }
             </section>`
          : ''
      }
    </div>`;

  const volver = () => renderClinico(app, ctx);
  app.querySelector('[data-apoyo-nivel]').onchange = (e) => {
    prefs.set(APOYO_PREF, e.target.value);
    app.querySelector('[data-apoyo-estado]').textContent = e.target.value ? `El botón marcará apoyo ${NOMBRE_NIVEL[e.target.value].toLowerCase()}.` : 'Apoyo por ensayo apagado.';
  };
  app.querySelector('[data-clinico-nino]').onchange = (e) => {
    location.hash = e.target.value ? `#clinico?nino=${encodeURIComponent(e.target.value)}` : '#clinico';
  };
  const form = app.querySelector('[data-nuevo-plan]');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      const msg = form.querySelector('[data-plan-mensaje]');
      if (!pilotoPara(f.pregunta).includes(f.actividad)) {
        msg.textContent = 'Esa actividad no tiene las dos condiciones de la pregunta.';
        return;
      }
      try {
        const plan = nuevoPlan({ codigo: nino.codigo, pregunta: f.pregunta, actividad: f.actividad, bloques: Number(f.bloques), creado: new Date(ctx.ahora()).toISOString() });
        guardarPlanes(storage, [...leerPlanes(storage), plan]);
        volver();
      } catch (err) {
        msg.textContent = err.message;
      }
    };
  }
  for (const b of app.querySelectorAll('[data-borrar-plan]')) {
    b.onclick = () => {
      guardarPlanes(storage, leerPlanes(storage).filter((_, i) => i !== Number(b.dataset.borrarPlan)));
      volver();
    };
  }
  for (const b of app.querySelectorAll('[data-preparar]')) {
    b.onclick = () => {
      const p = leerPlanes(storage)[Number(b.dataset.preparar)];
      const siguiente = p.plan[p.hechos.length];
      ctx.preparar({ participante: p.codigo, actividad: p.actividad, ...(p.pregunta === 'audio' ? { modalidad: condicion('audio', siguiente) } : {}) });
    };
  }
  for (const f of app.querySelectorAll('[data-observador2]')) {
    f.onsubmit = (e) => {
      e.preventDefault();
      const bloque = Number(f.dataset.bloque);
      const nuevas = [...new FormData(f).entries()].filter(([, v]) => NIVELES.includes(v)).map(([k, v]) => ({ bloque, ensayo: Number(k.slice(2)), nivel: v }));
      editSesion(f.dataset.sesion, (r) => (r.apoyo_segundo_observador = conMarcas(r.apoyo_segundo_observador, nuevas, bloque)));
      volver();
    };
  }
}
