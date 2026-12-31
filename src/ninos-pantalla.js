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

// Las figuras se dibujaron con la mano del logotipo: por fuera redondas, por dentro casi en pico y sin
// simetría perfecta. Son las mismas ocho de siempre: el niño y el terapeuta las reconocen igual.
const FORMAS = {
  circulo: 'M50.5 5C76.5 4.2 95.8 24.5 95.5 50.8C95.2 77 75.8 95.6 49.4 95.3C23.4 95 4.6 75.6 4.8 49.4C5 23.8 24.6 5.8 50.5 5Z',
  cuadrado: 'M26.0 7.8Q50.0 9.0 74.0 10.1C85.2 10.7 91.7 17.8 91.3 29.0Q90.5 53.0 89.6 77.0C89.2 86.9 82.9 92.7 73.0 92.2Q48.5 91.0 24.0 89.9C12.8 89.3 6.3 82.2 6.9 71.0Q8.0 47.0 9.2 23.0C9.7 13.1 16.1 7.3 26.0 7.8Z',
  triangulo: 'M66.5 21.9Q80.9 45.0 91.5 70.1C99.3 84.9 93.8 93.5 77.0 92.7Q50.4 93.6 24.0 90.3C7.2 89.5 2.4 80.3 11.3 66.1Q23.7 42.4 39.7 20.9C48.6 6.7 58.7 7.1 66.5 21.9Z',
  estrella: 'M59.7 10.8Q62.8 19.0 65.9 27.2C66.6 28.9 68.1 30.1 70.0 30.2Q78.6 30.6 87.3 31.0C98.9 31.6 100.7 37.3 92.1 45.9Q85.6 52.4 79.1 58.9C77.8 60.2 77.3 62.1 77.8 63.9Q80.2 73.4 82.7 82.8C86.0 95.3 81.1 99.0 69.8 92.4Q61.2 87.5 52.6 82.5C51.0 81.6 49.0 81.6 47.4 82.5Q38.6 87.7 29.7 93.0C18.1 99.8 13.4 96.2 17.2 83.4Q20.2 73.6 23.1 63.9C23.7 62.1 23.2 60.2 21.8 59.0Q15.1 53.0 8.4 47.0C-0.5 38.9 1.5 33.3 13.7 32.1Q22.8 31.2 32.0 30.3C33.9 30.1 35.5 29.0 36.3 27.3Q40.3 19.0 44.4 10.8C49.7 -0.3 55.6 -0.3 59.7 10.8Z',
  rombo: 'M65.2 8.8Q78.5 24.0 91.8 39.2C98.7 47.1 98.3 56.4 90.5 63.6Q75.0 78.0 59.5 92.4C51.7 99.6 42.7 99.1 35.8 91.2Q22.0 75.5 8.2 59.8C1.3 51.9 1.8 42.7 9.7 35.7Q25.5 21.5 41.3 7.3C49.2 0.3 58.3 0.9 65.2 8.8Z',
  corazon: 'M50.8 27.5C52.2 27.5 53 25.8 54.6 23.6C60.4 15.4 69.6 10.6 79 12.4C90.6 14.6 97.4 25.4 96 39C94 58.6 75.4 76.6 57.4 91.4C52.8 95.2 48.6 95 44.2 91.2C26.4 76 6.4 57.4 4.6 37.4C3.4 23.8 11.4 13 23.4 11.4C32.6 10.2 41 15 46.6 23.2C48.2 25.6 49.4 27.5 50.8 27.5Z',
  luna: 'M41.6 6.2C47.4 4.4 51.6 9.4 48.8 14.6C38.6 33.6 46 59.8 74.4 63.4C79.4 64 83.8 63.4 88 62.4C93.6 61 97 65.8 94.4 70.8C86.4 86.4 70.6 95.8 52.4 95.4C25.8 94.8 5.2 74.8 5 48.6C4.8 28.8 19.4 13 41.6 6.2Z',
  hexagono: 'M58.8 4.9Q72.0 11.5 85.2 18.1C91.3 21.1 94.8 27.2 94.6 34.0Q94.0 49.5 93.4 65.0C93.2 71.8 89.4 78.1 83.5 81.6Q72.5 88.0 61.5 94.4C55.6 97.9 48.3 98.1 42.2 95.1Q29.0 88.5 15.8 81.9C9.7 78.9 6.1 72.8 6.2 66.0Q6.5 51.0 6.8 36.0C6.9 29.2 10.6 22.9 16.5 19.4Q28.0 12.5 39.5 5.6C45.4 2.1 52.7 1.9 58.8 4.9Z',
};

export function iconoSVG(nino, px = 36) {
  const hex = COLORES.find((c) => c.id === nino.color)?.hex ?? '#888888';
  return `<svg class="nino-icono" viewBox="0 0 100 100" width="${px}" height="${px}" role="img" aria-label="${esc(nombreNino(nino))}"><g fill="${hex}" stroke="#1d2226" stroke-width="4" stroke-linejoin="round"><path d="${FORMAS[nino.icono] ?? ''}"/></g></svg>`;
}

// Solo un número y una casilla: sin campos de texto, de correo, de teléfono ni de fecha.
export function inscripcionHTML() {
  return `
    <form data-inscribir class="panel" id="inscribir" novalidate>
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
      <td data-etiqueta="Ir a"><div class="acciones"><a class="boton primario" href="#perfil?nino=${c}" data-abrir-perfil>Abrir el perfil</a><a class="boton" href="#panel?nino=${encodeURIComponent(n.codigo)}">Avance</a></div></td>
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
  '«Ir a» abre su página: los objetivos, el avance, el mapa de habilidades y los modelos.',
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
        <a class="nb-volver" href="#inicio">Niños</a>
        ${cabeceraHTML({ titulo: 'Inscribir y administrar' })}
        ${filas.length ? '' : `<div class="nb-vacio" data-sin-ninos><p><strong>Todavía no hay niños inscritos.</strong> ${estudio ? 'El padrón llega con la configuración firmada del estudio.' : clinico ? 'Inscribe al primero con el formulario de abajo.' : 'Empieza con un niño ficticio: un toque y se abre su página.'}</p>${estudio || clinico ? '' : pruebaHTML({ revision })}</div>`}
        ${ninos.stored ? '' : '<p class="mensaje">No se pudo guardar en el dispositivo. Los cambios se pierden al cerrar esta página.</p>'}
        ${
          filas.length
            ? `<div class="panel"><table class="nino-tabla nb-tabla-apilable">
                <thead><tr><th scope="col">Niño</th><th scope="col">Edad</th><th scope="col">Video</th><th scope="col">Consentimiento</th><th scope="col">Fase</th><th scope="col">Ir a</th></tr></thead>
                <tbody>${filas.map((n) => filaHTML(n, fichas, estudio)).join('')}</tbody></table>
                </div>`
            : ''
        }
        ${
          estudio
            ? '<p class="mensaje meta" role="status" id="ninos-msg"></p>'
            : clinico
              ? `<section><h2>Inscribir un niño</h2>${inscripcionHTML()}</section>`
              : `<section><h2>Inscribir un niño</h2><p class="aviso" data-sin-configuracion>${esc(SIN_CONFIGURACION)}</p>${filas.length ? pruebaHTML({ hayDemo: filas.some((n) => n.codigo === NINO_DEMO), revision }) : ''}<p class="mensaje meta" role="status" id="ninos-msg"></p></section>`
        }
        <details class="nb-como-funciona" data-como-funciona${filas.length ? '' : ' open'}><summary>Cómo funciona esta sección</summary>
          <ol>${COMO_FUNCIONA.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
          <p class="meta" id="sin-identidad">${esc(LINEA_SIN_IDENTIDAD)}</p>
          <p class="meta" data-aviso-padron>${esc(estudio ? AVISO_ESTUDIO(estudio.numero) : AVISO_PADRON)}</p>
          ${estudio || !filas.length ? '' : `<p class="meta">${esc(AVISO_FASE)}</p>`}
        </details>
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
      <div class="adulto nb-confirmar" data-color-nino="${esc(nino.color)}">
        <span class="nb-campo-fondo"></span>
        ${iconoSVG(nino, 160)}
        <div class="nino-confirmar">
          <h1>¿Es este niño?</h1>
          <p class="nino-nombre grande">${esc(nombreNino(nino))}</p>
          <p class="meta">Código ${esc(abreviar(nino.codigo))}, ${esc(nino.edad_meses)} meses</p>
          <div class="acciones">
            <button type="button" class="primario" data-r="si">Sí, es este niño</button>
            <button type="button" data-r="no">No, volver</button>
          </div>
        </div>
      </div>`;
    for (const b of app.querySelectorAll('[data-r]')) b.onclick = () => resolve(b.dataset.r === 'si');
  });
}
