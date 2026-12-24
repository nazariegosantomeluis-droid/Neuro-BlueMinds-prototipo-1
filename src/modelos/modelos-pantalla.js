// Pantalla #modelos?nino=CÓDIGO (tanda 15): los modelos del niño, por actividad, cada uno con su
// incertidumbre, su n y, si no está disponible, por qué. Solo fuera del modo de estudio. Describe; no
// decide nada ni cambia la sesión. El redactor con IA, si está configurado, pide un borrador aparte.
import { esc, navHTML, cabeceraHTML } from '../paginas.js';
import { MODELOS, ESTADOS_MODELO } from '../inteligencia/registro-modelos.js';

// ---------- Fase 3: catálogo de modelos (sin niño elegido) ----------
// Una ficha por componente del registro (src/inteligencia/registro-modelos.js). Ninguno está validado
// con niños: lo dice cada ficha. El uso dice qué puede hacer: respaldar recomendaciones (nivel 2),
// solo describir, o nada (no implementado o descartado).
export const USO_MODELO = Object.freeze({
  recomendaciones: 'Puede respaldar recomendaciones del motor',
  descriptivo: 'Solo describe: no recomienda',
  ninguno: 'No se usa (no implementado o descartado)',
});
const TIPO_MODELO = { educativo: 'Educativo', exploratorio: 'Exploratorio' };

// Lote L7 (propuesta aprobada, D): la vista de los usuarios muestra solo los componentes EN USO
// (respaldan el motor o están implementados y describen). Los que esperan datos del piloto, los no
// implementados y el descartado no quedan expuestos sin uso: en el entorno de revisión de especialistas
// aparecen aparte, plegados, con lo que los desbloquearía. Todos siguen en docs/models/catalogo-ampliado.md.
export const enUso = (m) => m.estado === 'motor' || m.estado === 'implementado';

export function catalogoModelosHTML(todos = MODELOS, { revision = false } = {}) {
  const modelos = todos.filter(enUso);
  const pendientes = todos.filter((m) => !enUso(m));
  const cuenta = (f) => modelos.filter(f).length;
  const ficha = (m) => `
    <li class="nb-ficha" data-modelo="${esc(m.id)}" data-uso="${esc(m.uso)}" data-tipo="${esc(m.tipo)}"${m.tipo === 'exploratorio' || m.uso !== 'recomendaciones' ? ' data-experimental' : ''}>
      <p class="nb-supra">${esc(m.id)} · ${esc(TIPO_MODELO[m.tipo] ?? m.tipo)}</p>
      <h3>${esc(m.nombre)}</h3>
      <p><span class="nb-tono" data-tono="${m.uso === 'recomendaciones' ? 'ok' : m.uso === 'descriptivo' ? 'neutro' : 'atencion'}">${esc(USO_MODELO[m.uso] ?? m.uso)}</span></p>
      <dl>
        <dt>Propósito</dt><dd>${esc(m.problema)}</dd>
        <dt>No puede concluir</dt><dd>${esc(m.limitaciones)}</dd>
        <dt>Validación</dt><dd>No validado con niños. Plan: ${esc(m.validacion)}</dd>
      </dl>
      <details class="nb-ficha-mas"><summary>Ficha completa</summary><dl>
        <dt>Datos</dt><dd>${esc(m.datos)}</dd>
        <dt>Requisitos</dt><dd>Mínimo: ${esc(m.minimo)}. Supuestos: ${esc(m.supuestos)}</dd>
        <dt>Funcionamiento</dt><dd>${esc(m.entrenamiento)} ${esc(m.fundamento)}</dd>
        <dt>Resultado</dt><dd>${esc(m.incertidumbre)}</dd>
        <dt>Implementación</dt><dd>${esc(ESTADOS_MODELO[m.estado] ?? m.estado)}</dd>
      </dl></details>
    </li>`;
  return `
    <dl class="nb-kpis">
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Componentes en uso</dt><dd class="nb-kpi-valor">${modelos.length}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Respaldan recomendaciones</dt><dd class="nb-kpi-valor">${cuenta((m) => m.uso === 'recomendaciones')}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Solo describen</dt><dd class="nb-kpi-valor">${cuenta((m) => m.uso === 'descriptivo')}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Validados con niños</dt><dd class="nb-kpi-valor">0</dd></div>
    </dl>
    <p class="nb-info">Ningún modelo está validado con niños. Los exploratorios solo describen y nunca deciden: la regla R7 del motor bloquea cualquier recomendación que cite un componente que no esté habilitado para recomendar.</p>
    <form class="nb-filtros" data-filtros-modelos role="search" aria-label="Filtrar modelos">
      <label>Uso<select name="uso"><option value="">Todos</option>${Object.entries(USO_MODELO).filter(([k]) => k !== 'ninguno').map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
      <label>Tipo<select name="tipo"><option value="">Todos</option>${Object.entries(TIPO_MODELO).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
      <p class="meta" role="status" data-cuenta-modelos>${modelos.length} componentes.</p>
    </form>
    <ul class="nb-catalogo" data-catalogo-modelos>${modelos.map(ficha).join('')}</ul>
    ${
      revision && pendientes.length
        ? `<details class="nb-seccion" data-modelos-pendientes><summary>Esperan datos del piloto o están en diseño (${pendientes.length}): para los especialistas</summary>
        <p class="ayuda">No se usan en la aplicación. Cada uno dice qué lo desbloquearía.</p>
        <ul class="nb-lista">${pendientes.map((m) => `<li data-modelo-pendiente="${esc(m.id)}"><span class="nb-lista-titulo">${esc(m.id)} · ${esc(m.nombre)}</span><span class="meta">${esc(ESTADOS_MODELO[m.estado] ?? m.estado)}. Necesita: ${esc(m.minimo)}. ${esc(m.limitaciones)}</span></li>`).join('')}</ul>
      </details>`
        : pendientes.length
          ? `<p class="meta" data-modelos-fuera>${pendientes.length} componentes más esperan datos del piloto o están en diseño; no se usan en la aplicación y los revisan los especialistas.</p>`
          : ''
    }
    <p class="meta">Detalle y referencias: docs/models/catalogo-ampliado.md.</p>`;
}

function enlazarCatalogoModelos(root) {
  const form = root.querySelector('[data-filtros-modelos]');
  if (!form) return;
  form.addEventListener('input', () => {
    let n = 0;
    for (const li of root.querySelectorAll('[data-modelo]')) {
      const ok = (!form.uso.value || li.dataset.uso === form.uso.value) && (!form.tipo.value || li.dataset.tipo === form.tipo.value);
      li.hidden = !ok;
      n += ok ? 1 : 0;
    }
    form.querySelector('[data-cuenta-modelos]').textContent = n ? `${n} componentes.` : 'Ningún componente cumple esos filtros.';
  });
}
import { INDICADORES_SERIE } from './datos.js';
import { resumenParaRedactar, pedirBorrador, configuracionValida, DEFINICION_TAREAS, tareasDisponibles, condicionesParaRedactar } from './redactor.js';
import { seriesDelNino } from '../panel/panel.js';
import { redSVG } from './red-grafica.js';
import { NOMBRES } from '../indicadores/parametros.js';
import { PREGUNTAS, resultadoDelPlan } from '../clinico/n-de-1.js';
import { modelosDelNino as calcularEnEsteHilo } from './datos.js';
import { PARAMETROS_RED, VERSION_RED } from './estado.js';

export const NOMBRE_INDICADOR = { A1: 'precisión ajustada', A2: 'latencia', A3: 'variabilidad', A4: 'anticipatorias', A5: 'sin respuesta' };

const num = (x, d = 1) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : x.toLocaleString('es-MX', { maximumFractionDigits: d, minimumFractionDigits: 0 }));
const ic = (v, d = 1, u = '') => (v?.ic ? `<span class="ic">IC 95 %: ${num(v.ic[0], d)} a ${num(v.ic[1], d)}${u}</span>` : '<span class="ic">sin intervalo</span>');
const valor = (etiqueta, v, d = 1, u = '') => `<div class="dato"><span class="dato-etiqueta">${esc(etiqueta)}</span><span class="dato-valor">${num(v?.valor, d)}${u}</span>${ic(v, d, u)}</div>`;
const noDisponible = (r) => `<p class="no-disponible" data-no-disponible>No disponible. ${esc(r?.motivo ?? '')}</p>`;
// disponible = false: el modelo no tiene datos suficientes; va a la lista de «sin datos todavía».
const tarjeta = (titulo, cuerpo, nota = '', id = '', disponible = true) =>
  `<article class="modelo"${id ? ` data-modelo="${id}"` : ''}${disponible ? '' : ' data-vacio'}><h3>${esc(titulo)}</h3>${cuerpo}${nota ? `<p class="nota-modelo">${esc(nota)}</p>` : ''}</article>`;

// Las tarjetas con datos van en la rejilla; las que no, en una lista breve con su motivo.
function rejillaHTML(tarjetas) {
  const con = tarjetas.filter((h) => !h.includes(' data-vacio>'));
  const sin = tarjetas.filter((h) => h.includes(' data-vacio>'));
  const motivo = (h) =>
    [...h.matchAll(/<p class="no-disponible" data-no-disponible>No disponible\. ([^<]*)<\/p>/g)].map((m) => m[1]).join(' ') ||
    (/class="no-disponible">([^<]*)</.exec(h)?.[1] ?? '');
  const titulo = (h) => /<h3>([^<]*)<\/h3>/.exec(h)[1];
  return `${con.length ? `<div class="modelos-rejilla">${con.join('')}</div>` : ''}${
    sin.length
      ? `<details class="sin-datos"${con.length ? '' : ' open'}><summary>Sin datos suficientes todavía (${sin.length})</summary><ul>${sin.map((h) => `<li data-vacio-modelo><strong>${titulo(h)}.</strong> ${motivo(h)}</li>`).join('')}</ul></details>`
      : ''
  }`;
}
const pct = (p) => `${num(100 * p, 0)} %`;
// Cuánto movió una señal cada probabilidad (lo que cambia si se quita), en puntos porcentuales.
const puntos = (x) => `${x >= 0 ? '+' : '−'}${num(Math.abs(100 * x), 0)}`;
const contribucion = (c) => (c ? `Cansancio ${puntos(c.cansancio)} y desregulación ${puntos(c.desregulacion)} puntos.` : '');

function actividadHTML(act, r, ficha) {
  const t = [];
  t.push(
    tarjeta(
      'Forma de los tiempos de respuesta',
      r.exgauss.disponible ? `<div class="datos">${valor('μ (parte central)', r.exgauss.mu, 0, ' ms')}${valor('σ', r.exgauss.sigma, 0, ' ms')}${valor('τ (cola lenta)', r.exgauss.tau, 0, ' ms')}</div><p class="n">${r.exgauss.n} tiempos válidos de la banda ${esc(r.bandaTiempos ?? '')}</p>` : noDisponible(r.exgauss),
      'Ex-Gaussiana (anexo M2.1). τ resume las respuestas muy lentas; se asocia con momentos de distracción, pero no mide un solo proceso.',
      'exgauss',
      r.exgauss.disponible,
    ),
  );
  t.push(
    tarjeta(
      'Decisión (difusión EZ)',
      r.ez.disponible ? `<div class="datos">${valor('Deriva v', r.ez.v, 3)}${valor('Separación a', r.ez.a, 3)}${valor('Tiempo no decisional', r.ez.ter, 3, ' s')}</div><p class="n">${r.ez.n} ensayos de dos opciones de la banda ${esc(r.bandaDecision ?? '')}</p>` : noDisponible(r.ez),
      'Wagenmakers et al. (2007). v: rapidez para acumular evidencia; a: cautela; tiempo no decisional: percibir y mover la mano.',
      'ez',
      r.ez.disponible,
    ),
  );
  t.push(
    tarjeta(
      'Curva de aprendizaje de los ítems',
      r.curva.disponible ? `<div class="datos">${valor('Techo λ', r.curva.lambda, 2)}${valor('Ritmo α (por presentación)', r.curva.alfa, 2)}</div><p class="n">${r.curva.n} presentaciones de ${r.curva.items} ítems</p>` : noDisponible(r.curva),
      'Anexo M4.1: P = g + (λ − g)(1 − e^(−α·t)), con g el azar de cada ítem.',
      'curva',
      r.curva.disponible,
    ),
  );
  t.push(
    tarjeta(
      'Retención entre sesiones',
      r.retencion.disponible
        ? `<p>${Object.entries(r.retencion.porDemora)
            .map(([d, x]) => `A ${d} ${Number(d) === 1 ? 'sesión' : 'sesiones'}: ${x.aciertos} de ${x.n}`)
            .join(' · ')}</p><div class="datos">${valor('Nivel a largo plazo R∞', r.retencion.rinf, 2)}${valor('Constante T (sesiones)', r.retencion.T, 1)}</div>`
        : noDisponible(r.retencion),
      'Anexo M4.5, con las reapariciones a 1, 3 y 7 sesiones de los conceptos ya dominados.',
      'retencion',
      r.retencion.disponible,
    ),
  );
  t.push(
    tarjeta(
      'Habilidad en la actividad (IRT)',
      r.irt.disponible ? `<div class="datos"><div class="dato"><span class="dato-etiqueta">θ</span><span class="dato-valor">${num(r.irt.theta, 2)}</span><span class="ic">IC 95 %: ${num(r.irt.ic[0], 2)} a ${num(r.irt.ic[1], 2)}</span></div></div><p class="n">${r.irt.n} respuestas a ítems calibrados</p>` : noDisponible(r.irt),
      'Anexo M14. θ está en la escala del banco calibrado (0 = ítem de dificultad media).',
      'irt',
      r.irt.disponible,
    ),
  );
  if (r.refuerzo)
    t.push(
      tarjeta(
        'Aprendizaje con la recompensa',
        r.refuerzo.disponible
          ? `<div class="datos">${valor('α⁺ (tras encontrar la estrella)', r.refuerzo.alfaMas, 2)}${valor('α⁻ (tras un cofre vacío)', r.refuerzo.alfaMenos, 2)}${valor('β (constancia al elegir)', r.refuerzo.beta, 2)}</div><p class="n">${r.refuerzo.n} elecciones · ajuste frente al azar (R² de McFadden): ${num(r.refuerzo.pseudoR2, 2)}</p>`
          : noDisponible(r.refuerzo),
        'Rescorla–Wagner con dos tasas (anexo M4.3). ACT-12 está en investigación: lectura exploratoria.',
        'refuerzo',
        r.refuerzo.disponible,
      ),
    );
  if (r.emociones)
    t.push(
      tarjeta(
        'Emociones: qué eligió ante cada una',
        r.emociones.disponible
          ? (() => {
              const filas = Object.keys(r.emociones.matriz).sort();
              const cols = [...new Set(filas.flatMap((f) => Object.keys(r.emociones.matriz[f])))].sort();
              return `<table class="matriz"><thead><tr><th>Rostro</th>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map((f) => `<tr><th>${esc(f)}</th>${cols.map((c) => `<td>${r.emociones.matriz[f][c] ?? 0}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="n">${r.emociones.n} respuestas</p>`;
            })()
          : noDisponible(r.emociones),
        'Matriz de confusión (anexo M7.3).',
        'emociones',
        r.emociones.disponible,
      ),
    );
  const filasT = INDICADORES_SERIE.map((id) => {
    const x = r.tendencias[id];
    if (!x.disponible) return `<tr><th>${id} · ${esc(NOMBRE_INDICADOR[id])}</th><td colspan="3" class="no-disponible">${esc(x.motivo)}</td></tr>`;
    const u = x.ultimo;
    const d = id === 'A2' || id === 'A3' ? 0 : 3;
    return `<tr><th>${id} · ${esc(NOMBRE_INDICADOR[id])}</th><td>${num(u.nivel, d)} <span class="ic">(${num(u.nivelIC[0], d)} a ${num(u.nivelIC[1], d)})</span></td><td>${num(u.pendiente, d)} <span class="ic">(${num(u.pendienteIC[0], d)} a ${num(u.pendienteIC[1], d)})</span></td><td>${x.cambios.length ? `en la sesión ${x.cambios.map((c) => c + 1).join(', ')}` : 'ninguno'}</td></tr>`;
  }).join('');
  t.push(
    tarjeta(
      'Trayectoria entre sesiones',
      `<table class="tabla-modelo"><thead><tr><th>Indicador</th><th>Nivel actual</th><th>Pendiente por sesión</th><th>Tramo nuevo desde</th></tr></thead><tbody>${filasT}</tbody></table>`,
      'Tendencia lineal local con filtro de Kalman (M8.1) y puntos de cambio (M8.4). Un tramo nuevo puede venir de otra tableta, una pausa larga o un cambio de banda: revísalo antes de leerlo como cambio del niño.',
      'tendencia',
      INDICADORES_SERIE.some((id) => r.tendencias[id].disponible),
    ),
  );
  const cambio = ['A1', 'A2'].map((id) => (r.cambio[id].disponible ? `<p>${id}: RCI = ${num(r.cambio[id].rci, 2)}${r.cambio[id].fiable ? ' (supera el error de medición)' : ' (dentro del error de medición)'}</p>` : `<p class="no-disponible" data-no-disponible>No disponible. ${id}: ${esc(r.cambio[id].motivo)}</p>`)).join('');
  t.push(tarjeta('Cambio fiable', cambio, 'Índice de cambio fiable (M8.2) entre la línea base y la última sesión.', 'rci', ['A1', 'A2'].some((id) => r.cambio[id].disponible)));
  t.push(
    tarjeta(
      'Estado en la última sesión',
      r.estado.disponible
        ? `<div class="datos"><div class="dato"><span class="dato-etiqueta">Cansancio</span><span class="dato-valor">${pct(r.estado.cansancio)}</span></div><div class="dato"><span class="dato-etiqueta">Desregulación</span><span class="dato-valor">${pct(r.estado.desregulacion)}</span></div></div><ul class="senales">${Object.entries(r.estado.senales)
            .map(([k, v]) => `<li data-senal="${k}">${v ? 'Sí' : 'No'}: ${esc(PARAMETROS_RED.senales[k].texto)}. <span class="contribucion">${contribucion(r.estado.contribuciones?.[k])}</span></li>`)
            .join('')}</ul>`
        : noDisponible(r.estado),
      `Red bayesiana ${VERSION_RED}: parámetros propuestos, sin validar con datos. Probabilidades orientativas; no deciden nada. Es una señal para mirar la sesión, no un estado del niño.`,
      'estado',
      r.estado.disponible,
    ),
  );
  const apoyo = r.conApoyo ? `<p class="meta" data-con-apoyo>${r.conApoyo} ensayos con apoyo del terapeuta no entran en estos modelos: describen lo que el niño hizo sin ayuda.</p>` : '';
  return `<section class="modelos-actividad" aria-labelledby="mod-${act}"><h2 id="mod-${act}">${esc(act)} · ${esc(ficha?.nombre ?? '')}</h2>${apoyo}${rejillaHTML(t)}</section>`;
}

export function globalHTML(m) {
  // Lote L6: la red dibujada (grosor = magnitud, estilo = signo) y, debajo, la tabla equivalente.
  const red = m.red.disponible
    ? `${redSVG(m.red, { nombre: (id) => NOMBRES[id] ?? id })}<table class="tabla-modelo"><caption class="visualmente-oculto">Pares de indicadores de la red</caption><thead><tr><th>Par</th><th>Correlación parcial</th><th>IC 95 %</th></tr></thead><tbody>${m.red.aristas
        .filter((a) => a.estable)
        .map((a) => `<tr><td>${a.a} — ${a.b}</td><td>${num(a.peso, 2)}</td><td>${a.ic ? `${num(a.ic[0], 2)} a ${num(a.ic[1], 2)}` : '—'}</td></tr>`)
        .join('') || '<tr><td colspan="3">Ningún par con intervalo que deje fuera el 0.</td></tr>'}</tbody></table><p class="n">${m.red.n} sesiones</p>`
    : noDisponible(m.red);
  // Lote L6 (propuesta B.6): la predicción entrenada se dice como frecuencia y con su calibración; sin un
  // modelo entrenado con datos reales no se muestra la tarjeta, solo una línea que dice cuándo aparecerá.
  const deDiez = (p) => Math.round(p * 10);
  const pred = m.prediccion.disponible
    ? `<div class="datos"><div class="dato"><span class="dato-etiqueta">Terminar antes la próxima sesión</span><span class="dato-valor">${pct(m.prediccion.probabilidad)}</span><span class="ic">Modelo de ${esc(m.prediccion.fecha ?? '')}: AUC ${num(m.prediccion.auc, 2)}, Brier ${num(m.prediccion.brier, 3)}, ${m.prediccion.n} sesiones</span></div></div><p class="g-lectura" data-frecuencia>De cada 10 sesiones con señales parecidas, en unas ${deDiez(m.prediccion.probabilidad)} se terminó antes. Es una señal para mirar la sesión, no un estado del niño.</p>`
    : '';
  return `<section class="modelos-actividad" aria-labelledby="mod-global"><h2 id="mod-global">Entre actividades</h2>${rejillaHTML([
    tarjeta('Red de indicadores', red, 'Correlaciones parciales con contracción (M13), solo los pares estables. Exploratoria: con un solo niño es inestable y no indica causa.', 'red', m.red.disponible),
    ...(m.prediccion.disponible ? [tarjeta('Predicción entrenada', pred, 'Regresión logística entrenada fuera de la tableta con datos reales (M8.3). Orientativa.', 'prediccion', true)] : []),
  ])}${m.prediccion.disponible ? '' : '<p class="meta" data-prediccion-oculta>La predicción de terminar antes (MOD-13) aparecerá cuando haya un modelo entrenado y calibrado con datos reales.</p>'}</section>`;
}

// ctx: { state, nino, historial, modo, banco, modeloPrediccion, fiabilidad, servicio (config/redactor.json),
// redactor ({ activo, codigo } del almacén), calcular (en un Web Worker; etapa 1, E-03), vigente()
// (si la pantalla sigue abierta al terminar el cálculo), auditar, fetch }
export async function renderModelos(app, ctx) {
  const { nino, historial, modo } = ctx;
  // Lote L5: con un niño, Modelos es una pestaña de su perfil.
  const cabecera = nino && ctx.cabeceraNino
    ? `${navHTML('ninos')}${ctx.cabeceraNino}${cabeceraHTML({ supra: 'Modelos del niño', titulo: 'Modelos del niño', descripcion: 'Resultados de cada modelo con su intervalo y su n. Describen; no diagnostican ni deciden.', acciones: '<a class="boton" href="#modelos">Catálogo de modelos</a>' })}`
    : nino
    ? `${navHTML('modelos')}${cabeceraHTML({ supra: 'Modelos del niño', titulo: 'Modelos del niño', descripcion: 'Resultados de cada modelo con su intervalo y su n. Describen; no diagnostican ni deciden.', acciones: `<a class="boton" href="#panel?nino=${encodeURIComponent(nino.codigo)}">Panel</a><a class="boton" href="#modelos">Catálogo de modelos</a>` })}`
    : `${navHTML('modelos')}${cabeceraHTML({ supra: 'Ciencia de la plataforma', titulo: 'Catálogo de modelos', descripcion: 'Qué hace cada modelo, qué datos usa, qué no puede concluir y en qué estado está. Para ver los resultados de un niño, ábrelo desde su panel.' })}`;
  if (modo === 'estudio') {
    app.innerHTML = `<div class="adulto ancho modelos">${cabecera}<p class="mensaje">En el modo de estudio los modelos no se muestran: el estudio usa solo los indicadores del Protocolo.</p></div>`;
    return null;
  }
  if (!nino) {
    app.innerHTML = `<div class="adulto ancho modelos">${cabecera}${catalogoModelosHTML(MODELOS, { revision: ctx.entorno === 'revision' })}</div>`;
    enlazarCatalogoModelos(app);
    return null;
  }
  app.innerHTML = `<div class="adulto ancho modelos">${cabecera}<p class="cargando" role="status" data-calculando>Calculando los modelos de ${historial.length} sesiones…</p></div>`;
  const calcular = ctx.calcular ?? (async (args) => calcularEnEsteHilo(args));
  let m;
  try {
    m = await calcular({ historial, items: ctx.state.items, banco: ctx.banco, modeloPrediccion: ctx.modeloPrediccion, fiabilidad: ctx.fiabilidad, semilla: nino.codigo });
  } catch (e) {
    app.querySelector('[data-calculando]').textContent = `No se pudieron calcular los modelos: ${e.message}`;
    return null;
  }
  if (ctx.vigente && !ctx.vigente()) return null;
  const actividades = Object.keys(m.actividades).sort();
  const redactor = configuracionValida(ctx.servicio, ctx.redactor);
  const host = redactor ? new URL(ctx.servicio, globalThis.location?.href ?? 'https://local.invalid/').host : '';
  // Etapa 5: fuentes del redactor y sus tareas fijas. Solo salen las partes que la tarea usa.
  const fuentes = redactor
    ? { resultados: m.actividades, series: seriesDelNino(historial, { config: ctx.state.sesion }), condiciones: condicionesParaRedactar(ctx.planes ?? [], { preguntas: PREGUNTAS, resultadoDe: resultadoDelPlan }) }
    : null;
  const disponibles = fuentes ? tareasDisponibles(fuentes) : {};
  const primera = Object.keys(DEFINICION_TAREAS).find((k) => disponibles[k]?.disponible) ?? 'informe';
  const resumenDe = (tarea) => resumenParaRedactar({ edadMeses: nino.edad_meses, sesiones: m.sesiones, ...fuentes, tarea });
  app.innerHTML = `
    <div class="adulto ancho modelos">
      ${cabecera}
      <p class="entradilla">Lo que describen los modelos del registro de este niño, con su incertidumbre. Describen; no diagnostican ni deciden nada. Los que dicen «propuesta» no están validados.</p>
      <p class="meta">${m.sesiones} sesiones${m.resumidas ? ` (${m.resumidas} ya exportadas: de ellas solo queda el resumen, sin ensayos)` : ''}. <a href="#panel?nino=${encodeURIComponent(nino.codigo)}">Volver al panel</a></p>
      ${actividades.length ? actividades.map((a) => actividadHTML(a, m.actividades[a], ctx.state.fichas[a])).join('') : '<p class="mensaje">Todavía no hay ensayos de este niño.</p>'}
      ${globalHTML(m)}
      ${
        ctx.servicio
          ? `<section class="modelos-actividad redactor" aria-labelledby="mod-ia">
        <h2 id="mod-ia">Borrador asistido por IA</h2>
        ${
          redactor
            ? `<p class="ayuda">Manda al servidor de tu consultorio (${esc(host)}) solo los números que la tarea necesita, sin el código del niño, fechas ni notas, y muestra un borrador para que lo revises. No se guarda en el registro y no cambia nada de las sesiones.</p>
               <label class="campo">Qué redactar
                 <select data-tarea>${Object.entries(DEFINICION_TAREAS)
                   .map(([k, t]) => `<option value="${k}"${disponibles[k]?.disponible ? '' : ' disabled'}${k === primera ? ' selected' : ''}>${esc(t.nombre)}${disponibles[k]?.disponible ? '' : ` (${esc(disponibles[k]?.motivo ?? '')})`}</option>`)
                   .join('')}</select></label>
               <details><summary>Ver lo que se manda</summary><pre class="enviar" data-enviar>${esc(JSON.stringify(resumenDe(primera), null, 1))}</pre></details>
               <div class="acciones"><button type="button" class="primario" data-redactar>Redactar un borrador</button></div>
               <div class="borrador" data-borrador hidden></div>`
            : '<p class="ayuda">Apagado. Un administrador lo activa en Ajustes → Personas y tableta.</p>'
        }
      </section>`
          : ''
      }
    </div>`;
  // DISP-20: «Red de indicadores» desde el panel o la sesión lleva directo a esa tarjeta.
  if (ctx.ir === 'red') (app.querySelector('[data-modelo="red"]') ?? app.querySelector('#mod-global'))?.scrollIntoView({ block: 'start' });
  ctx.auditar?.('modelos', { codigo_nino: nino.codigo, sesiones: m.sesiones });
  const boton = app.querySelector('[data-redactar]');
  const selector = app.querySelector('[data-tarea]');
  if (selector) selector.onchange = () => (app.querySelector('[data-enviar]').textContent = JSON.stringify(resumenDe(selector.value), null, 1));
  if (boton)
    boton.onclick = async () => {
      const caja = app.querySelector('[data-borrador]');
      boton.disabled = true;
      caja.hidden = false;
      caja.textContent = 'Redactando…';
      const tarea = selector?.value ?? 'informe';
      const resumen = resumenDe(tarea);
      try {
        const { texto } = await pedirBorrador({ servicio: ctx.servicio, local: ctx.redactor, resumen, tarea, modo, fetch: ctx.fetch, consentimiento: Boolean(ctx.consentimientoIA?.(nino.codigo)) });
        caja.innerHTML = `<p class="aviso">Borrador asistido por IA (${esc(DEFINICION_TAREAS[tarea].nombre.toLowerCase())}) a partir de estos resultados. Revísalo: puede equivocarse. No sustituye tu juicio clínico.</p>${texto
          .split(/\n{2,}/)
          .map((p) => `<p>${esc(p)}</p>`)
          .join('')}`;
        ctx.auditar?.('redactor', { codigo_nino: nino.codigo, tarea, caracteres_enviados: JSON.stringify(resumen).length, servicio: host });
      } catch (e) {
        caja.textContent = `No se pudo redactar: ${e.message}`;
      } finally {
        boton.disabled = false;
      }
    };
  return m;
}
