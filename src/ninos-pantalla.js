// Pantallas del padrón local de niños (#ninos) y confirmación del niño antes de empezar (R6).
// La lógica está en ninos.js; aquí solo se dibuja. No hay ningún campo de texto: el padrón no puede
// recibir un nombre ni otro dato que identifique al niño.
import { esc, navHTML, cabeceraHTML } from './paginas.js';
import { COLORES, EDAD_MIN, EDAD_MAX, MODOS_FASE, SIN_CONFIGURACION, NINO_DEMO, abreviar, nombreNino, crearNino, cambiarConsentimiento, modoDe, cambiarModo, fijarBanda } from './ninos.js';

// Nombre de cada modo de fase (Arquitectura 14).
export const NOMBRE_MODO = { familiarizacion: 'Familiarización', fase1: 'Fase 1', fase2: 'Fase 2', fase3: 'Fase 3', cierre: 'Cierre' };
// Actividades con banda fija por niño: las del piloto después de la familiarización.
export const CON_BANDA = ['ACT-02', 'ACT-07'];

export const LINEA_SIN_IDENTIDAD =
  'Esta tableta no guarda quién es cada niño: el investigador lleva la relación entre el código y el niño fuera de la aplicación (Arquitectura 9.1).';
const AVISO_PADRON =
  'Padrón de esta tableta. En el estudio lo entrega la configuración firmada por el investigador responsable y el terapeuta no cambia el consentimiento ni el modo de fase (Arquitectura 9.6; decisión D6). Inscribe solo a niños cuya familia ya firmó el consentimiento.';

const FORMAS = {
  circulo: '<circle cx="12" cy="12" r="9"/>',
  cuadrado: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
  triangulo: '<polygon points="12,3 22,21 2,21"/>',
  estrella: '<polygon points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6"/>',
  rombo: '<polygon points="12,2 22,12 12,22 2,12"/>',
  corazon: '<path d="M12 21s-8-5.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.4-8 11-8 11z"/>',
  luna: '<path d="M20 14.5A9 9 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  hexagono: '<polygon points="12,2 21,7 21,17 12,22 3,17 3,7"/>',
};

export function iconoSVG(nino, px = 36) {
  const hex = COLORES.find((c) => c.id === nino.color)?.hex ?? '#888888';
  return `<svg class="nino-icono" viewBox="0 0 24 24" width="${px}" height="${px}" role="img" aria-label="${esc(nombreNino(nino))}"><g fill="${hex}" stroke="#1d2226" stroke-width="1.5" stroke-linejoin="round">${FORMAS[nino.icono] ?? ''}</g></svg>`;
}

// Solo un número y una casilla: sin campos de texto, de correo, de teléfono ni de fecha.
export function inscripcionHTML() {
  return `
    <form class="panel" id="inscribir" novalidate>
      <label>Edad en meses al inscribirlo
        <input type="number" name="edad" min="${EDAD_MIN}" max="${EDAD_MAX}" step="1" inputmode="numeric" required>
        <span class="ayuda">De ${EDAD_MIN} a ${EDAD_MAX} meses (4 a 10 años).</span>
      </label>
      <label class="casilla"><input type="checkbox" name="video" value="1"> La familia autorizó el video</label>
      <p class="mensaje" role="alert" id="ninos-msg"></p>
      <div class="acciones"><button type="submit" class="primario">Inscribir</button></div>
    </form>`;
}

const ETIQUETA_CONSENTIMIENTO = { vigente: 'Vigente', suspendido: 'Suspendido', retirado: 'Retirado' };

// Modo de fase y banda fija de cada actividad: los fija el investigador responsable.
function faseHTML(n, fichas, estudio = null) {
  const modo = modoDe(n);
  const bandas = CON_BANDA.filter((id) => fichas[id])
    .map((id) => {
      const actual = n.bandas?.[id] ?? fichas[id].bandas[0].id;
      return `<label>${esc(id)}
        <select data-banda="${esc(id)}" data-codigo="${esc(n.codigo)}" ${estudio ? 'disabled' : ''}>${fichas[id].bandas.map((b) => `<option ${b.id === actual ? 'selected' : ''}>${esc(b.id)}</option>`).join('')}</select></label>`;
    })
    .join('');
  return `
    <label>Modo de fase
      <select data-modo data-codigo="${esc(n.codigo)}" ${estudio ? 'disabled' : ''}>${MODOS_FASE.map((m) => `<option value="${m}" ${m === modo ? 'selected' : ''}>${esc(NOMBRE_MODO[m])}</option>`).join('')}</select></label>
    <details class="nino-bandas"><summary>Banda fija</summary><div class="nino-bandas-campos">${bandas}</div></details>`;
}

const TONO_CONSENTIMIENTO = { vigente: 'ok', suspendido: 'atencion', retirado: 'bloqueo' };

// Fase 3: navegar (panel, plan, modelos) va aparte de cambiar el consentimiento, para que «Retirar» no
// quede junto a «Panel». En el teléfono la tabla se apila y cada celda dice qué es (data-etiqueta).
export function filaHTML(n, fichas, estudio = null) {
  const cambios = estudio
    ? ''
    : n.consentimiento === 'vigente'
      ? `<button type="button" data-cambiar="suspendido" data-codigo="${esc(n.codigo)}">Suspender</button>
         <button type="button" class="peligro" data-cambiar="retirado" data-codigo="${esc(n.codigo)}">Retirar</button>`
      : n.consentimiento === 'suspendido'
        ? `<button type="button" data-cambiar="vigente" data-codigo="${esc(n.codigo)}">Reanudar</button>
           <button type="button" class="peligro" data-cambiar="retirado" data-codigo="${esc(n.codigo)}">Retirar</button>`
        : '<span class="ayuda">No se revierte en la tableta</span>';
  const c = encodeURIComponent(n.codigo);
  return `
    <tr>
      <th scope="row" data-etiqueta=""><div class="nino-celda">${iconoSVG(n)}<span class="nino-nombre">${esc(nombreNino(n))}</span> <strong>${esc(abreviar(n.codigo))}</strong></div>
        <details><summary>Código completo</summary><code>${esc(n.codigo)}</code></details></th>
      <td data-etiqueta="Edad">${esc(n.edad_meses)} meses</td>
      <td data-etiqueta="Video">${n.video ? 'Autorizado' : 'No'}</td>
      <td data-etiqueta="Consentimiento"><span class="nb-tono" data-tono="${TONO_CONSENTIMIENTO[n.consentimiento] ?? 'neutro'}">${esc(ETIQUETA_CONSENTIMIENTO[n.consentimiento] ?? n.consentimiento)}</span>${cambios ? `<details class="nino-consentimiento"><summary>Cambiar</summary><div class="acciones">${cambios}</div></details>` : ''}</td>
      <td class="nino-fase" data-etiqueta="Fase">${faseHTML(n, fichas, estudio)}</td>
      <td data-etiqueta="Ir a"><div class="acciones"><a class="boton primario" href="#perfil?nino=${c}" data-abrir-perfil>Abrir el perfil</a><a class="boton" href="#panel?nino=${encodeURIComponent(n.codigo)}">Panel</a></div></td>
    </tr>`;
}

// Resumen del padrón: cuántos niños y en qué estado de consentimiento (sin más datos).
export function resumenPadronHTML(filas) {
  const cuenta = (c) => filas.filter((n) => n.consentimiento === c).length;
  return `<dl class="nb-kpis" data-resumen-padron>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Inscritos</dt><dd class="nb-kpi-valor">${filas.length}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Consentimiento vigente</dt><dd class="nb-kpi-valor">${cuenta('vigente')}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Suspendido</dt><dd class="nb-kpi-valor">${cuenta('suspendido')}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Retirado</dt><dd class="nb-kpi-valor">${cuenta('retirado')}</dd></div>
    </dl>`;
}

export const AVISO_FASE =
  'El modo de fase y la banda fija de cada niño los fija el investigador responsable (Arquitectura 14). En el estudio vienen de la configuración firmada; en el modo clínico se fijan aquí. La banda fija se usa en las fases 1, 2, 3 y en el cierre. En la familiarización, una escalera de 10 ensayos por banda propone la banda inicial de la fase 1; el terapeuta la confirma o la cambia al cerrar y queda aquí.';

// Modo de estudio (decisión D6): el padrón, el consentimiento y el modo de fase vienen de la
// configuración firmada por el investigador; el terapeuta no los cambia ni inscribe niños.
export const AVISO_ESTUDIO = (numero) =>
  `Modo de estudio: el padrón, el consentimiento y el modo de fase vienen de la configuración ${numero}, firmada por el investigador responsable (Arquitectura 9.6 y 14). No se cambian en la tableta; para cambiarlos, el investigador emite una configuración nueva.`;

// Fase 1 (lote 1.1, TAB-01): la sección explica en tres líneas cómo funciona.
export const COMO_FUNCIONA = Object.freeze([
  'Cada fila es un niño, con su ícono y un código seudónimo; la tableta no guarda su nombre.',
  '«Ir a» abre su perfil: el plan de aprendizaje, el mapa de habilidades, el panel y los modelos.',
  'Inscribir niños reales requiere el modo clínico o una configuración firmada del estudio; para probar, usa un niño ficticio.',
]);

// Fase 1 (lote 1.1, TAB-01): sin modo clínico, un toque crea un niño ficticio y abre su perfil.
// crearPrueba: función de app.js (carga un escenario en el entorno de revisión o crea el niño de demostración).
export function pruebaHTML({ hayDemo = false, revision = false } = {}) {
  if (hayDemo) return `<div class="acciones"><a class="boton primario" href="#aprendizaje?nino=${encodeURIComponent(NINO_DEMO)}" data-abrir-prueba>Abrir el perfil del niño ficticio</a></div>`;
  return `<div class="acciones"><button type="button" class="primario" data-crear-prueba>${revision ? 'Cargar un escenario ficticio y abrir su perfil' : 'Crear el niño de demostración y abrir su perfil'}</button></div>`;
}

export function renderNinos(app, { ninos, fichas = {}, estudio = null, clinico = false, revision = false, crearPrueba = null }) {
  let msg = '';
  let exito = false; // el aviso de éxito no usa el estilo rojo de los errores
  const dibujar = () => {
    const filas = ninos.rows();
    app.innerHTML = `
      <div class="adulto ancho ninos">
        ${navHTML('ninos')}
        ${cabeceraHTML({ supra: 'Padrón de esta tableta', titulo: 'Niños inscritos', descripcion: 'Cada niño con su ícono y un código seudónimo. Desde aquí se abre su panel, su plan de aprendizaje y sus modelos.' })}
        ${filas.length ? '' : `<div class="nb-vacio" data-sin-ninos><p><strong>Todavía no hay niños inscritos.</strong> ${estudio ? 'El padrón llega con la configuración firmada del estudio.' : clinico ? 'Inscribe al primero con el formulario de abajo.' : 'Para conocer el flujo completo, empieza con un niño ficticio: un toque y se abre su perfil.'}</p>${estudio || clinico ? '' : pruebaHTML({ revision })}</div>`}
        <details class="nb-como-funciona" data-como-funciona${filas.length ? '' : ' open'}><summary>Cómo funciona esta sección</summary><ol>${COMO_FUNCIONA.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></details>
        ${filas.length ? resumenPadronHTML(filas) : ''}
        <p class="nb-info" id="sin-identidad">${esc(LINEA_SIN_IDENTIDAD)}</p>
        <p class="meta" data-aviso-padron>${esc(estudio ? AVISO_ESTUDIO(estudio.numero) : AVISO_PADRON)}</p>
        ${ninos.stored ? '' : '<p class="mensaje">No se pudo guardar en el dispositivo. Los cambios se pierden al cerrar esta página.</p>'}
        ${
          filas.length
            ? `<div class="panel"><table class="nino-tabla nb-tabla-apilable">
                <thead><tr><th scope="col">Niño</th><th scope="col">Edad</th><th scope="col">Video</th><th scope="col">Consentimiento</th><th scope="col">Fase</th><th scope="col">Ir a</th></tr></thead>
                <tbody>${filas.map((n) => filaHTML(n, fichas, estudio)).join('')}</tbody></table>
                ${estudio ? '' : `<p class="ayuda">${esc(AVISO_FASE)}</p>`}</div>`
            : ''
        }
        ${
          estudio
            ? '<p class="mensaje meta" role="status" id="ninos-msg"></p>'
            : clinico
              ? `<section><h2>Inscribir un niño</h2>${inscripcionHTML()}</section>`
              : `<section><h2>Inscribir un niño</h2><p class="aviso" data-sin-configuracion>${esc(SIN_CONFIGURACION)}</p>${filas.length ? pruebaHTML({ hayDemo: filas.some((n) => n.codigo === NINO_DEMO), revision }) : ''}<p class="mensaje meta" role="status" id="ninos-msg"></p></section>`
        }
      </div>`;
    const mensaje = app.querySelector('#ninos-msg');
    mensaje.textContent = msg;
    if (exito) mensaje.className = 'meta';

    // Fase 1 (lote 1.1): el niño ficticio se crea aquí mismo y se abre su perfil.
    for (const b of app.querySelectorAll('[data-crear-prueba]')) {
      if (!crearPrueba) continue;
      b.onclick = async () => {
        b.disabled = true;
        try {
          await crearPrueba();
          location.hash = `#aprendizaje?nino=${encodeURIComponent(NINO_DEMO)}`;
        } catch (err) {
          msg = `No se pudo preparar el niño ficticio: ${err.message}`;
          exito = false;
          dibujar();
        }
      };
    }

    const form = app.querySelector('#inscribir');
    if (form) form.onsubmit = (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        const n = crearNino({ edad_meses: Number(f.edad.value), video: f.video.checked }, ninos.rows());
        ninos.add(n);
        msg = `Inscrito: ${nombreNino(n)}, código ${abreviar(n.codigo)}. Código completo (anótalo fuera de la aplicación): ${n.codigo}`;
        exito = true;
      } catch (err) {
        msg = err.message;
        exito = false;
      }
      dibujar();
    };
    const editar = (codigo, fn) =>
      ninos.edit((rows) => {
        const r = rows.find((x) => x.codigo === codigo);
        if (r) fn(r);
      });
    for (const s of app.querySelectorAll('[data-modo]')) {
      if (estudio) continue;
      s.onchange = () => {
        editar(s.dataset.codigo, (r) => (r.modo_fase = cambiarModo(s.value)));
        msg = `Modo de fase: ${NOMBRE_MODO[s.value]}.`;
        exito = true;
        dibujar();
      };
    }
    for (const s of app.querySelectorAll('[data-banda]')) {
      if (estudio) continue; // la banda fija viene de la configuración firmada (INV-7; revisión integral, PRO-01)
      s.onchange = () => {
        editar(s.dataset.codigo, (r) => (r.bandas = fijarBanda(r.bandas, fichas[s.dataset.banda], s.value)));
        msg = `Banda fija de ${s.dataset.banda}: ${s.value}.`;
        exito = true;
        dibujar();
      };
    }
    for (const b of app.querySelectorAll('[data-cambiar]')) {
      b.onclick = () => {
        const nuevo = b.dataset.cambiar;
        if (nuevo === 'retirado' && !confirm('El consentimiento retirado no se puede revertir en la tableta. ¿Continuar?')) return;
        try {
          ninos.edit((rows) => {
            const r = rows.find((x) => x.codigo === b.dataset.codigo);
            if (r) r.consentimiento = cambiarConsentimiento(r.consentimiento, nuevo);
          });
          msg = '';
        } catch (err) {
          msg = err.message;
          exito = false;
        }
        dibujar();
      };
    }
  };
  dibujar();
}

// R6: antes del primer bloque, el terapeuta confirma que el ícono y el color son los del niño que
// tiene enfrente. Devuelve true si confirma.
export function confirmarNino(app, nino) {
  return new Promise((resolve) => {
    app.innerHTML = `
      <div class="adulto ninos">
        <h1>¿Es este niño?</h1>
        <div class="panel nino-confirmar">
          ${iconoSVG(nino, 160)}
          <p class="nino-nombre grande">${esc(nombreNino(nino))}</p>
          <p class="meta">Código ${esc(abreviar(nino.codigo))} · ${esc(nino.edad_meses)} meses</p>
          <div class="acciones">
            <button type="button" class="primario" data-r="si">Sí, es este niño</button>
            <button type="button" data-r="no">No, volver</button>
          </div>
        </div>
      </div>`;
    for (const b of app.querySelectorAll('[data-r]')) b.onclick = () => resolve(b.dataset.r === 'si');
  });
}
