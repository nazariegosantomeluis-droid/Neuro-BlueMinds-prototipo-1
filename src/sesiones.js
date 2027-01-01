// Página «Sesiones»: las sesiones guardadas en este dispositivo, con el resumen de cada bloque
// y la descarga de cada sesión. Solo lee el registro; no cambia nada de lo medido.
import { vacioHTML } from './diseno/vacio.js';
import { consultorioHTML, resumenConsultorio } from './consultorio.js';
import { filasVisibles } from './modo-experto.js';
import { toCSV, download } from './engine/logger.js';
import { paraExportar } from './engine/quality.js';
import { lineasDelBloque } from './resumen.js';
import { REF_MIN_VALIDOS } from './engine/referencia.js';
import { nombreNino, abreviar } from './ninos.js';
import { PANTALLAS } from './catalogo.js';
import { esc, navHTML, cabeceraHTML } from './paginas.js';
import { utilizable } from './indicadores/nucleo.js';
import { iconoSVG } from './ninos-pantalla.js';
import { certificadoDeSesion, certificadoHTML, enlazarCertificados } from './certificado.js';
import { tiraHTML } from './caratula.js';
import { registrosPendientes } from './registros-terapeuta.js';


const fechaLocal = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
};
const plural = (n, uno, varios) => (n === 1 ? `1 ${uno}` : `${n} ${varios}`);
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const duracion = (ms) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
};

// Tipo de sesión según el prefijo de su identificador: S- (niño inscrito), DN- (niño de
// demostración), DEMO- (demostración) o EXP- (modo experto).
export const tipoDeSesion = (id) => (String(id).startsWith('EXP-') ? 'experto' : String(id).startsWith('DEMO-') ? 'demo' : String(id).startsWith('DN-') ? 'demo-nino' : 'nino');
const ETIQUETA_TIPO = { experto: 'Modo experto', demo: 'Demostración', 'demo-nino': 'Niño de demostración' };

// De quién es la sesión, sin nada que identifique al niño: su ícono y su color (si sigue en el
// padrón de este dispositivo) y el código abreviado. El registro guarda el código completo.
export function participanteDeSesion(sesion, padron = []) {
  if (tipoDeSesion(sesion.sesion_id) === 'demo-nino') {
    // La etiqueta «Niño de demostración» va al lado: con el padrón a la mano basta su nombre.
    const demo = padron.find((n) => n.codigo === sesion.codigo_nino);
    return demo ? nombreNino(demo) : 'niño de demostración (ficticio)';
  }
  if (tipoDeSesion(sesion.sesion_id) !== 'nino') return 'sin niño';
  const codigo = String(sesion.codigo_nino ?? '');
  const nino = padron.find((n) => n.codigo === codigo);
  if (nino) return `${nombreNino(nino)} · ${abreviar(codigo)}`;
  // Código de 128 bits de un niño que ya no está en el padrón, o un código de una versión anterior.
  return `código ${/^[0-9a-f]{32}$/.test(codigo) ? abreviar(codigo) : codigo}`;
}

// Referencia motora de la sesión, tal como quedó en sesiones.csv. Solo describe lo registrado:
// la mediana se reporta junto a los tiempos de las actividades y no se resta (Modelo 3.1).
export function lineaReferencia(sesion) {
  const n = sesion.referencia_motora_n;
  if (n == null) return ''; // modo experto, o una sesión anterior a la referencia motora
  const anticipados = sesion.referencia_motora_anticipados
    ? `; ${plural(sesion.referencia_motora_anticipados, 'toque anticipado', 'toques anticipados')}, que no ${sesion.referencia_motora_anticipados === 1 ? 'cuenta' : 'cuentan'}`
    : '';
  return sesion.referencia_motora_ms == null
    ? `referencia motora no disponible (${plural(n, 'toque válido', 'toques válidos')} de los ${REF_MIN_VALIDOS} necesarios${anticipados})`
    : `referencia motora: mediana de ${Math.round(sesion.referencia_motora_ms)} ms en ${plural(n, 'toque válido', 'toques válidos')}${anticipados}`;
}

// Agrupa los ensayos de una sesión por bloque, en orden.
export function bloquesDeSesion(rows) {
  const porBloque = new Map();
  for (const r of rows) {
    if (!porBloque.has(r.bloque)) porBloque.set(r.bloque, []);
    porBloque.get(r.bloque).push(r);
  }
  return [...porBloque.entries()].sort(([a], [b]) => a - b).map(([bloque, filas]) => ({ bloque, filas }));
}

// Índice del banco por código de ensayo. Algunos ítems agrupan varios ensayos: las secuencias de
// «Cambia la regla», los pasos de «Ordena la secuencia» y «Forma la palabra», y los programas de
// «Elige y descubre» y «Espera la señal». Ahí el registro guarda el código de cada ensayo.
export function indiceDeItems(items) {
  const indice = new Map();
  for (const it of items) {
    if (it.ensayos) for (const e of it.ensayos) indice.set(e.codigo, { ...e, secuencia: it.codigo });
    else indice.set(it.codigo, it);
  }
  return indice;
}

// Lo que el resumen de un bloque necesita y el registro no guarda: en qué ensayos cambió la
// regla (ACT-07) y las líneas propias de la actividad (ACT-14: por emoción). Se reconstruye con
// el banco de ítems; si algún ítem ya no está en el banco, esas líneas se omiten.
export function contextoDeBloque(filas, ficha, indice, { previas = [] } = {}) {
  const reglas = filas.map((r) => indice.get(r.item)?.regla ?? null);
  const cambiaron = new Set(filas.filter((r, k) => k > 0 && reglas[k] && reglas[k - 1] && reglas[k] !== reglas[k - 1]));
  const completo = filas.every((r) => indice.has(r.item));
  const extra = (completo && PANTALLAS[ficha.pantalla]?.resumenExtra?.(filas, indice, ficha, { previas })) || [];
  return { cambio: (r) => cambiaron.has(r), extra };
}

// Las líneas del resumen de un bloque guardado. Una pantalla con resumen propio solo lo usa si
// todos sus ítems siguen en el banco; si no, quedan las líneas del motor.
export function lineasDeBloque(filas, ficha, indice, { previas = [] } = {}) {
  const mod = PANTALLAS[ficha.pantalla];
  const completo = filas.every((r) => indice.has(r.item));
  if (completo && mod?.resumen) return lineasDelBloque(filas, ficha, mod, indice);
  const { cambio, extra } = contextoDeBloque(filas, ficha, indice, { previas });
  return [...lineasDelBloque(filas, ficha, null, indice, { cambio }), ...extra];
}

// Decisión R16 (Protocolo 3.1): en los modos de fase en que el terapeuta no ve los indicadores
// (familiarización, fases 1 y 2, cierre: «panel»: "resumen" en fichas/sesion.json), el resumen de
// cada bloque solo cuenta los ensayos; aciertos, omisiones y tiempos de respuesta no se muestran.
// Las sesiones sin modo de fase (demostración y modo experto) muestran el resumen completo.
export const muestraIndicadores = (modo, config) => !modo || config?.modos?.[modo]?.panel === 'completo';
// Decisión R16 también en la descarga de indicadores (revisión integral, PRO-06): solo las sesiones
// cuyo modo de fase muestra indicadores en el panel (la fase 3) y las de demostración o modo experto.
// Un ensayo sin su sesión en el registro no sale.
export function filasConIndicadoresVisibles(filas, sesiones, config) {
  const visibles = sesiones.filter((s) => muestraIndicadores(s.modo_fase, config));
  const ids = new Set(visibles.map((s) => s.sesion_id));
  return { filas: filas.filter((r) => ids.has(r.sesion_id)), sesiones: visibles };
}

// Líneas del resumen de un bloque en la pantalla «Sesiones». Sin la ficha (por ejemplo, un registro
// de otra versión) solo se cuentan los ensayos. El historial resumido (src/historia.js) las guarda.
export function lineasDeBloqueEnSesion({ filas }, sesion, fichas, indice, previas = [], config = null) {
  const ficha = fichas[filas[0].actividad];
  if (ficha && muestraIndicadores(sesion.modo_fase, config)) return lineasDeBloque(filas, ficha, indice, { previas });
  return [plural(filas.length, 'ensayo registrado', 'ensayos registrados')];
}

function bloqueHTML({ bloque, filas, lineas: guardadas = null }, sesion, fichas, indice, previas = [], config = null) {
  const [r] = filas;
  const ficha = fichas[r.actividad];
  const nivel = sesion.nivel_apoyo?.find((n) => n.bloque === bloque)?.nivel;
  const lineas = guardadas ?? lineasDeBloqueEnSesion({ filas }, sesion, fichas, indice, previas, config);
  return `
    <li class="sesion-bloque">
      <p class="sesion-bloque-titulo"><strong>${esc(ficha?.nombre ?? r.actividad)}</strong> <span class="meta">bloque ${bloque}, banda ${esc(r.banda)}, modalidad ${esc(r.modalidad)}${nivel ? `, apoyo ${esc(nivel)}` : ''}, ${esc(r.actividad)}</span></p>
      ${guardadas ? '' : tiraHTML(filas, { leyenda: !previas.length, neutra: !muestraIndicadores(sesion.modo_fase, config) })}
      <ul class="resumen">${lineas.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    </li>`;
}

// Fase 3: lo que se ve sin abrir la sesión: qué se midió, con cuántos ensayos válidos, si hubo apoyo
// marcado y qué falta. Solo cuenta lo registrado; no califica la sesión.
export function resumenSesionHTML(sesion, rows, { abierta = false, resumida = false, fichas = {} } = {}) {
  const tonos = [];
  if (rows.length) {
    const acts = [...new Set(rows.map((r) => r.actividad))];
    const validos = rows.filter((r) => utilizable(r) && !r.omision).length;
    const apoyo = rows.filter((r) => r.apoyo && r.apoyo !== 'ninguno').length;
    tonos.push(['neutro', `Midió ${acts.map((a) => fichas[a]?.nombre ?? a).join(', ')}`]);
    tonos.push(['neutro', `${validos} de ${rows.length} ensayos con respuesta válida`]);
    tonos.push(['neutro', apoyo ? `Apoyo marcado en ${apoyo} ${apoyo === 1 ? 'respuesta' : 'respuestas'}` : 'Sin apoyo marcado']);
  } else if (resumida) tonos.push(['neutro', 'Solo el resumen: los ensayos los tiene el investigador']);
  if (!abierta) tonos.push(registrosPendientes(sesion) ? ['atencion', 'Faltan los registros del terapeuta'] : sesion.registros_completos === true ? ['ok', 'Registros completos'] : ['neutro', 'Sin registros del terapeuta']);
  return `<ul class="nb-tonos" data-resumen-sesion>${tonos.map(([t, x]) => `<li class="nb-tono" data-tono="${t}">${esc(x)}</li>`).join('')}</ul>`;
}

// Dónde va el certificado de medición dentro de cada sesión (renderSesiones lo pone o lo quita).
const LUGAR_CERTIFICADO = '<!--certificado-->';
const LUGAR_NOTA = '<!--nota-->'; // y dónde va el borrador de su nota

// bloquesResumidos: los de una sesión que ya salió con recibo (historial resumido, src/historia.js);
// entonces rows está vacío y cada bloque trae sus líneas guardadas.
function sesionHTML(sesion, rows, fichas, indice, abierta, padron, config = null, descargable = rows.length > 0, bloquesResumidos = null, sola = false) {
  const bloques = bloquesResumidos
    ? bloquesResumidos.map((b) => ({ bloque: b.bloque, filas: [{ actividad: b.actividad, banda: b.banda, modalidad: b.modalidad }], lineas: b.lineas }))
    : bloquesDeSesion(rows);
  const nEnsayos = bloquesResumidos ? bloquesResumidos.reduce((t, b) => t + b.ensayos, 0) : rows.length;
  const tipo = ETIQUETA_TIPO[tipoDeSesion(sesion.sesion_id)];
  const nino = padron.find((n) => n.codigo === sesion.codigo_nino);
  const pausas = sesion.pausas ?? [];
  const guiadas = pausas.filter((p) => p.pausa_guiada_ms);
  const notas = [
    lineaReferencia(sesion),
    pausas.length ? `${plural(pausas.length, 'pausa', 'pausas')} (${duracion(pausas.reduce((t, p) => t + (p.duracion_ms ?? 0), 0))})` : '',
    guiadas.length ? `${plural(guiadas.length, 'pausa guiada', 'pausas guiadas')} (${duracion(guiadas.reduce((t, p) => t + p.pausa_guiada_ms, 0))})` : '',
    sesion.terminada_antes ? `terminó antes de tiempo${sesion.motivo_terminacion ? `: ${sesion.motivo_terminacion}` : ''}` : '',
    sesion.advertencia_frecuencia ? 'se continuó con aviso de frecuencia de pantalla' : '',
  ].filter(Boolean);
  return `
    <article class="panel sesion" data-sesion="${esc(sesion.sesion_id)}">
      ${sola ? '' : `<header class="sesion-cabeza">
        ${nino ? `<span class="sesion-figura" data-color-nino="${esc(nino.color)}" aria-hidden="true">${iconoSVG(nino, 28)}</span>` : ''}
        <div>
          <h2>${esc(fechaLocal(sesion.inicio) || sesion.sesion_id)}</h2>
          <p class="meta">${esc(participanteDeSesion(sesion, padron))}, ${plural(nEnsayos, 'ensayo', 'ensayos')} en ${plural(bloques.length, 'bloque', 'bloques')}. Sesión <strong>${esc(sesion.sesion_id)}</strong></p>
        </div>
        <p class="sesion-etiquetas">
          ${abierta ? '<span class="etiqueta">En curso</span>' : ''}
          ${tipo ? `<span class="etiqueta">${tipo}</span>` : ''}
          ${!abierta && registrosPendientes(sesion) ? '<span class="etiqueta incompleta">Incompleta</span>' : ''}
        </p>
      </header>`}
      ${resumenSesionHTML(sesion, rows, { abierta, resumida: Boolean(bloquesResumidos), fichas })}
      ${!abierta && registrosPendientes(sesion) ? `<div class="acciones"><button type="button" class="primario" data-completar="${esc(sesion.sesion_id)}">Completar los registros</button></div>` : ''}
      ${sola ? '<div class="sesion-todo">' : '<details class="sesion-todo"><summary>Ver la sesión</summary>'}
      ${notas.length ? `<p class="meta">${esc(mayuscula(notas.join(', ')))}.</p>` : ''}
      ${
        bloques.length
          ? `<details class="sesion-detalle"${sola ? ' open' : ''}>
               <summary>Ver el resumen de ${bloques.length === 1 ? 'su bloque' : `sus ${bloques.length} bloques`}</summary>
               <ol class="sesion-bloques">${bloques.map((b, k) => bloqueHTML(b, sesion, fichas, indice, bloques.slice(0, k).flatMap((x) => x.filas), config)).join('')}</ol>
               <p class="ayuda">Describe lo registrado. No es un puntaje ni una interpretación clínica.${bloquesResumidos ? ' Los ensayos ya los tiene el investigador responsable (recibo cargado): aquí queda el resumen.' : ''}</p>
             </details>`
          : '<p class="meta">Esta sesión no tiene ensayos guardados.</p>'
      }
      ${LUGAR_NOTA}
      ${LUGAR_CERTIFICADO}
      <details class="sesion-mas">
        <summary>Más acciones</summary>
        <div class="acciones">
          ${!abierta && sesion.registros_completos === true ? `<button type="button" data-completar="${esc(sesion.sesion_id)}">Agregar un evento adverso posterior</button>` : ''}
          <button type="button" data-descargar-sesion="${esc(sesion.sesion_id)}" ${descargable ? '' : 'disabled'}>Descargar esta sesión (CSV)</button>
        </div>
      </details>
      ${sola ? '</div>' : '</details>'}
    </article>`;
}

// ctx: { state, log, sesiones, padron, registroHTML, bindRegistro, completarRegistros, ensayos, resumenes,
// puedeDescargar }. puedeDescargar(id): en modo de estudio, solo las sesiones ficticias (D6).
export function renderSesiones(app, ctx) {
  const { state, log, sesiones, padron = [], registroHTML, bindRegistro } = ctx;
  const todas = [...sesiones.rows()].reverse(); // la más reciente primero
  // Lo que se muestra incluye el historial de lo que ya salió en un lote con recibo (decisión D6);
  // la descarga de una sesión, solo lo que sigue completo en el registro.
  const ensayos = ctx.ensayos ? ctx.ensayos() : log.rows();
  const deSesion = (id) => ensayos.filter((r) => r.sesion_id === id);
  const enRegistro = (id) => log.rows().filter((r) => r.sesion_id === id);
  const descargable = (id) => enRegistro(id).length > 0 && (ctx.puedeDescargar?.(id) ?? true);
  // Sesiones que ya salieron con recibo: su resumen (historial resumido, src/historia.js).
  const resumidas = new Map((ctx.resumenes?.() ?? []).map((r) => [r.sesion_id, r]));
  const bloquesResumidos = (id) => (resumidas.has(id) ? filasVisibles(resumidas.get(id).bloques ?? []) : null);
  const suma = (bs) => bs.reduce((t, b) => t + b.ensayos, 0);
  // Sin modo experto, solo los bloques de las actividades del piloto. La descarga de cada
  // sesión sigue completa: nada se pierde del registro.
  const visibles = (id) => filasVisibles(deSesion(id));
  const ocultas = ensayos.length - filasVisibles(ensayos).length + [...resumidas.values()].reduce((t, r) => t + suma(r.bloques ?? []) - suma(filasVisibles(r.bloques ?? [])), 0);
  const conBloques = todas.filter((s) =>
    resumidas.has(s.sesion_id) ? !(resumidas.get(s.sesion_id).bloques ?? []).length || bloquesResumidos(s.sesion_id).length : !deSesion(s.sesion_id).length || visibles(s.sesion_id).length,
  );
  const indice = indiceDeItems(state.items);
  // Certificado de medición (propuesta 1), con todos los ensayos de la sesión. Fuera del modo de estudio.
  const certificado = (s) => (ctx.certificados ? certificadoDeSesion(s, deSesion(s.sesion_id), { ...ctx.certificados, resumen: resumidas.get(s.sesion_id) ?? null }) : null);
  // v7: el campo de la izquierda muestra al niño y la carátula de la sesión que se está viendo.
  const primera = conBloques.find((s) => s.sesion_id === ctx.pedida) ?? conBloques[0] ?? null;
  const cara = (s) => (s && ctx.caratula ? ctx.caratula(s) : null);
  const campoHTML = (c) => (c ? `<div class="nb-campo-dentro"><div class="nb-perfil-id">${c.html}<div><p class="nb-perfil-nombre">${esc(c.nombre)}</p><p class="nb-caratula-pie">${esc(c.pie)}</p></div></div></div>` : '');
  const c0 = cara(primera);
  // Cada sesión, con su nota y su certificado en su sitio.
  const conTodo = (s, sola = false) =>
    sesionHTML(s, visibles(s.sesion_id), state.fichas, indice, state.session?.id === s.sesion_id, padron, state.sesion, descargable(s.sesion_id), bloquesResumidos(s.sesion_id), sola)
      .replace(LUGAR_NOTA, () => (ctx.nota && s.codigo_nino && deSesion(s.sesion_id).length ? `<details class="sesion-nota" data-nota-de="${esc(s.sesion_id)}"${sola ? ' open' : ''}><summary>Nota de la sesión</summary></details>` : ''))
      .replace(LUGAR_CERTIFICADO, () => (ctx.certificados ? certificadoHTML(certificado(s), { descargar: descargable(s.sesion_id) }) : ''));
  // v9: una sola sesión, en el panel de la página de su niño. ctx.sola: { id, titulo, cabeceraHTML, tiraHTML }.
  const sola = ctx.sola ? todas.find((s) => s.sesion_id === ctx.sola.id) : null;
  if (ctx.sola)
    app.innerHTML = `<div class="adulto medio sesion-sola">${ctx.sola.cabeceraHTML ?? ''}<h1>${esc(ctx.sola.titulo)}</h1>
      ${sola ? `<p class="meta">${esc(fechaLocal(sola.inicio) || '')}</p>${ctx.sola.tiraHTML ?? ''}${conTodo(sola, true)}` : '<p class="nb-vacio">Esta sesión ya no está en la tableta.</p>'}</div>`;
  else
  app.innerHTML = `
    <div class="adulto medio">
      ${navHTML('sesiones', { campo: campoHTML(c0), color: c0?.color ?? '', codigo: c0?.codigo ?? '' })}
      ${cabeceraHTML({ titulo: 'Sesiones' })}
      <div class="inicio-columnas">
        <div class="sesiones-lista">
          ${ocultas ? `<p class="meta">Hay ${ocultas} ensayos de actividades fuera del piloto. Se ven con el modo experto encendido.</p>` : ''}
          ${
            conBloques.length
              ? conBloques.map((s) => conTodo(s)).join('')
              : vacioHTML({ icono: 'calendario', titulo: 'Todavía no hay sesiones guardadas.', texto: 'Aquí aparecerá cada sesión en cuanto termines el primer bloque: qué midió, cuántos ensayos fueron válidos, qué apoyo se marcó y si faltan registros.', boceto: 'lista', acciones: [{ href: '#inicio?ir=nueva-sesion', texto: 'Preparar una sesión', primario: true }], atributos: 'data-sesiones-vacio' })
          }
        </div>
        <details class="nb-panel datos-tableta"${state.estudio ? ' open' : ''}><summary>Registro y descargas</summary>${registroHTML({ enlaceSesiones: false })}</details>
        ${sesiones.rows().length ? consultorioHTML(resumenConsultorio({ sesiones: sesiones.rows(), ninos: padron, ensayos, ahora: Date.now() }), { fichas: state.fichas }) : '' /* Fase 1 (lote 1.2): sin sesiones, el resumen solo mostraría ceros */}
      </div>
    </div>`;
  const estado = app.querySelector('.estado');
  for (const b of app.querySelectorAll('[data-descargar-sesion]')) {
    b.onclick = () => {
      const id = b.dataset.descargarSesion;
      if (!descargable(id)) return;
      const nombre = `sesion-${id}.csv`;
      download(nombre, toCSV(paraExportar(enRegistro(id))), 'text/csv;charset=utf-8');
      if (estado) estado.textContent = `Se descargó ${nombre}.`;
    };
  }
  if (ctx.certificados) enlazarCertificados(app, { certificado: (id) => certificado(todas.find((s) => s.sesion_id === id)), ensayos: (id) => paraExportar(enRegistro(id)), descargar: download });
  // v8: el borrador de la nota se escribe al abrirlo, con lo que haya registrado en ese momento.
  for (const d of app.querySelectorAll('[data-nota-de]'))
    d.addEventListener('toggle', () => {
      if (!d.open || d.querySelector('[data-nota]')) return;
      d.insertAdjacentHTML('beforeend', ctx.nota(d.dataset.notaDe) ?? '<p class="meta">Esta sesión no tiene datos para una nota.</p>');
      ctx.enlazarNotas?.(d);
    });
  for (const b of app.querySelectorAll('[data-completar]')) b.onclick = () => ctx.completarRegistros?.(b.dataset.completar);
  if (ctx.sola) return;
  bindRegistro(app, () => renderSesiones(app, ctx));
  // Abrir una sesión la lleva al campo: su color, su carátula y su conteo.
  const mirar = (id) => {
    const campo = app.querySelector('.nb-campo-pagina');
    const c = cara(todas.find((s) => s.sesion_id === id));
    if (!campo || !c || campo.dataset.sesionVista === id) return;
    campo.dataset.sesionVista = id;
    campo.dataset.colorNino = c.color;
    campo.dataset.viajaDe = c.codigo;
    campo.querySelector('.nb-campo-dentro')?.remove();
    campo.insertAdjacentHTML('beforeend', campoHTML(c));
    ctx.girar?.(campo.querySelector('[data-gira]'));
  };
  for (const d of app.querySelectorAll('.sesion-todo')) d.addEventListener('toggle', () => d.open && mirar(d.closest('[data-sesion]').dataset.sesion));
  // v6: desde la página de un niño se llega a una sesión concreta (#sesiones?sesion=…), ya abierta.
  const pedida = ctx.pedida ? [...app.querySelectorAll('[data-sesion]')].find((x) => x.dataset.sesion === ctx.pedida) : null;
  if (pedida) {
    pedida.querySelector('.sesion-todo').open = true;
    requestAnimationFrame(() => pedida.scrollIntoView({ block: 'center' }));
  }
}
