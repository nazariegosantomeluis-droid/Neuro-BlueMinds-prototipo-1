// Vistas «Evolución» e «Informe» de #aprendizaje (etapa 8E): centro de seguimiento longitudinal.
// Trayectorias por habilidad y por objetivo, retención tras intervalos definidos, generalización por
// fuente, comparación descriptiva de estrategias e informe con hechos e interpretaciones separados.
import { vacioHTML } from '../diseno/vacio.js';
import { esc } from '../paginas.js';
import { botonOrigenHTML } from '../trazabilidad-pantalla.js';
import { serieHabilidad, tendenciaDe, periodosDe, retencionesDe, generalizacionDe, evolucionObjetivo, compararEstrategias, informeLongitudinal, NATURALEZA } from './longitudinal.js';
import { trayectoriaSVG, chispaSVG } from '../diseno/graficas.js';
import { icono } from '../diseno/iconos.js';

const pct = (x) => (x === null || x === undefined ? '—' : `${Math.round(100 * x)} %`);
const fecha = (t) => (t ? new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const FASE = { familiarizacion: 'Familiarización', fase1: 'Fase 1 (línea base)', fase2: 'Fase 2', fase3: 'Fase 3', cierre: 'Cierre', clinico: 'Modo clínico' };
const ic = (x) => (x?.ic ? `${pct(x.ic[0])} a ${pct(x.ic[1])}` : '—');

export function evolucionHTML({ analisis, mapa, guardado, codigo, params }) {
  const p = analisis.perfil;
  const trabajadas = p.habilidades.filter((h) => (h.n ?? 0) > 0 && h.estado !== 'registro_profesional');
  if (!trabajadas.length) return vacioHTML({ icono: 'evolucion', titulo: 'Todavía no hay trayectorias.', texto: 'Aparecen cuando el niño tiene sesiones con actividades del mapa: una línea por habilidad, con su banda de incertidumbre.', boceto: 'linea', acciones: [{ href: '#inicio?ir=nueva-sesion', texto: 'Preparar una sesión' }] });
  const elegida = trabajadas.find((h) => h.id === params?.get('habilidad')) ?? trabajadas.find((h) => h.n >= 20) ?? trabajadas[0];
  const def = mapa.habilidades.find((x) => x.id === elegida.id);
  const serie = serieHabilidad(def, p.observaciones);
  const t = tendenciaDe(serie);
  const per = periodosDe(serie);
  const ret = retencionesDe(serie);
  const gen = generalizacionDe(def, serie, guardado.registros ?? []);
  const objetivos = guardado.objetivos.map((o) => evolucionObjetivo(o, { obs: p.observaciones, decisiones: guardado.decisiones, plan: guardado.plan, perfil: p }));
  const estrategias = compararEstrategias(guardado.decisiones, analisis.evaluaciones);
  const href = (h) => `#aprendizaje?nino=${encodeURIComponent(codigo)}&vista=evolucion&habilidad=${encodeURIComponent(h)}`;
  return `
    <nav class="evo-habilidades" aria-label="Habilidad">${trabajadas.map((h) => `<a href="${href(h.id)}"${h.id === elegida.id ? ' aria-current="true"' : ''}><span>${esc(h.nombre)}</span>${chispaSVG(serieHabilidad(mapa.habilidades.find((x) => x.id === h.id), p.observaciones))}</a>`).join('')}</nav>
    <section class="nb-panel" aria-labelledby="evo-h"><h2 id="evo-h">${esc(def.nombre)}</h2>
      <div class="nb-kpis">
        <div class="nb-kpi"><span class="nb-kpi-valor" data-contar="${serie.length}">${serie.length}</span><span class="nb-kpi-etiqueta">sesiones</span></div>
        <div class="nb-kpi"><span class="nb-kpi-valor" data-contar="${elegida.n}">${elegida.n}</span><span class="nb-kpi-etiqueta">respuestas sin apoyo</span></div>
        <div class="nb-kpi"><span class="nb-kpi-valor">${esc({ sube: 'Sube', baja: 'Baja', estable: 'Estable', insuficiente: '—' }[t.estado])}</span><span class="nb-kpi-etiqueta">tendencia (${t.n} sesiones)</span></div>
        <div class="nb-kpi"><span class="nb-kpi-valor">${t.variabilidad === null ? '—' : pct(t.variabilidad)}</span><span class="nb-kpi-etiqueta">variabilidad (desviación mediana)</span></div>
        <div class="nb-kpi"><span class="nb-kpi-valor" data-contar="${ret.controles.length}">${ret.controles.length}</span><span class="nb-kpi-etiqueta">controles de retención</span></div>
      </div>
      ${trayectoriaSVG(serie, { titulo: `${def.nombre}: precisión sin apoyo por sesión`, referencia: elegida.criterio?.thetaEstrella ?? null, id: 'evo-tray' })}
      <p class="ayuda">${esc(t.texto)} La banda es el intervalo de 95 % de cada sesión; con pocas respuestas es ancha.</p>
      <h3>Periodos de observación</h3>
      ${botonOrigenHTML(`habilidad|${elegida.id}`, elegida.nombre)}
      <ol class="evo-periodos">${per.map((x) => `<li><strong>${esc(FASE[x.fase] ?? x.fase ?? 'Sin fase')}</strong> · sesiones ${x.desde} a ${x.hasta} · ${pct(x.p)} (IC ${ic(x)}; n ${x.n})</li>`).join('')}</ol>
    </section>
    <div class="evo-rejilla">
      <section class="nb-panel" aria-labelledby="evo-ret"><h2 id="evo-ret">Retención</h2>
        <p class="ayuda">Una sesión cuenta como control de retención solo después de ${ret.intervaloDias} días o más sin práctica. Las ${ret.inmediatas} repeticiones del mismo día o del siguiente no son retención.</p>
        ${ret.controles.length ? `<table><thead><tr><th scope="col">Sesión</th><th scope="col">Días sin práctica</th><th scope="col">Antes</th><th scope="col">Después</th><th scope="col">Lectura</th></tr></thead><tbody>${ret.controles.map((c) => `<tr><td>${esc(c.sesion_id)}</td><td>${c.dias}</td><td>${pct(c.antes)}</td><td>${pct(c.p)} (n ${c.n})</td><td>${c.sostenida ? 'Se sostuvo' : 'No se sostuvo'}</td></tr>`).join('')}</tbody></table>` : `<p>${esc(ret.texto)}</p>`}
      </section>
      <section class="nb-panel" aria-labelledby="evo-gen"><h2 id="evo-gen">Generalización</h2>
        <p class="ayuda">${esc(gen.texto)}</p>
        ${gen.fuentes.length ? `<table><thead><tr><th scope="col">Fuente</th><th scope="col">Tipo</th><th scope="col">Resultado</th></tr></thead><tbody>${gen.fuentes.map((f) => `<tr><td>${esc(f.etiqueta)}</td><td>${esc({ actividad: 'Actividad', modalidad: 'Modalidad', material: 'Material', contexto: `Contexto (${f.fuente === 'familia' ? 'familia' : 'profesional'})` }[f.tipo])}</td><td>${f.n ? `${pct(f.p)} (IC ${ic(f)}; n ${f.n})` : esc(`${f.nivel ?? ''} ${f.texto ?? ''}`.trim())}</td></tr>`).join('')}</tbody></table>` : ''}
      </section>
    </div>
    <section class="nb-panel" aria-labelledby="evo-obj"><h2 id="evo-obj">Objetivos</h2>
      ${objetivos.length ? objetivos.map((o) => `<article class="evo-objetivo"><h3>${esc(o.descripcion)} <span class="etiqueta">${esc(o.estado)}</span></h3><p>Desde ${fecha(o.inicio)} · ${o.sesiones} sesiones · actividades ${esc(o.actividadesUsadas.join(', ') || 'ninguna todavía')} · incertidumbre ${o.incertidumbre}</p><p>Evidencia: ${o.evidencia.n ? `${pct(o.evidencia.p)} (IC ${ic(o.evidencia)}; n ${o.evidencia.n})` : 'sin respuestas'}${o.ultimas ? `. Primeras 3 sesiones ${pct(o.primeras.p)}; últimas 3 ${pct(o.ultimas.p)}` : ''}.</p><details><summary>Cambios del plan (${o.cambios.length})</summary><ol>${o.cambios.map((c) => `<li><time>${fecha(c.fecha)}</time> ${esc(c.texto)}</li>`).join('')}</ol></details></article>`).join('') : '<p>Sin objetivos. Se crean en «Objetivos».</p>'}
    </section>
    <section class="nb-panel" aria-labelledby="evo-est"><h2 id="evo-est">Comparación de estrategias</h2>
      <p class="ayuda">Descriptiva: qué se aplicó, cuándo y qué se observó antes y después. No atribuye causas; para eso, un plan n-de-1 del modo clínico.</p>
      ${estrategias.length ? `<table><thead><tr><th scope="col">Estrategia</th><th scope="col">Cuándo</th><th scope="col">Antes</th><th scope="col">Después</th><th scope="col">Limitaciones</th></tr></thead><tbody>${estrategias.map((e) => `<tr><td>${esc(e.estrategia)}${e.modificacion ? `<br><small>Modificada: ${esc(e.modificacion)}</small>` : ''}</td><td>${fecha(e.cuando)}</td><td>${e.antes ? `${pct(e.antes.precision)} (n ${e.antes.n})` : '—'}</td><td>${e.despues ? `${pct(e.despues.precision)} (n ${e.despues.n})` : '—'}</td><td>${esc(e.limitaciones.join(' '))}</td></tr>`).join('')}</tbody></table>` : '<p>Todavía no hay estrategias aplicadas (decisiones aceptadas o modificadas).</p>'}
    </section>
    <p><a class="boton" href="#aprendizaje?nino=${encodeURIComponent(codigo)}&vista=informe">${icono('informe')} Generar el informe longitudinal</a></p>`;
}

export function informeHTML({ analisis, mapa, guardado, codigo, ahora }) {
  const inf = informeLongitudinal({ codigo, analisis, mapa, guardado, ahora });
  return `
    <article class="informe nb-panel" data-informe>
      <header><p class="nb-supra">Neuro-BlueMinds · AutiPal</p><h2>${esc(inf.titulo)}</h2><p class="meta">Generado el ${fecha(inf.fecha)} con el motor ${esc(inf.version)}. Describe; no diagnostica.</p>
      <p class="informe-claves"><span class="naturaleza" data-naturaleza="hecho">Hecho</span> ${esc(NATURALEZA.hecho)} · <span class="naturaleza" data-naturaleza="interpretacion">Interpretación</span> ${esc(NATURALEZA.interpretacion)}</p></header>
      ${inf.secciones.map((s) => `<section><h3>${esc(s.titulo)}</h3><ul>${s.lineas.map((l) => `<li data-naturaleza="${l.tipo}"><span class="naturaleza" data-naturaleza="${l.tipo}">${l.tipo === 'hecho' ? 'Hecho' : 'Interpretación'}</span> ${esc(l.texto)}</li>`).join('')}</ul></section>`).join('')}
    </article>
    <div class="acciones"><button type="button" data-imprimir>Imprimir o guardar como PDF</button><button type="button" data-descargar-informe>Descargar (HTML)</button></div>`;
}

export function informeDescargable(html, titulo) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#1d1d1f}.naturaleza{font-size:12px;border:1px solid #86868b;border-radius:999px;padding:0 .5rem;margin-right:.25rem}[data-naturaleza=interpretacion].naturaleza{border-style:dashed}h3{margin-top:1.5rem}</style></head><body>${html}</body></html>`;
}
