// Pantalla «Personas y tableta» (#ajustes; tanda 13). Cada persona que usa la tableta abre con su
// propio PIN (src/almacen.js). El administrador da de alta y de baja; cada quien cambia su PIN. Abajo,
// el resultado de la autoprueba de la tableta (src/autoprueba.js) y el botón para repetirla.
import { latenciaHTML } from './latencia.js';
import { modoUsoHTML } from './modo-uso.js';
import { fichaDispositivo, fichaVisualHTML, CAMPOS_MANUALES, limpiarManual } from './ficha-dispositivo.js';

// Redactor con IA (tanda 15; etapa 1, E-01): solo aparece si la publicación trae un servidor
// intermediario (config/redactor.json). La tableta no guarda la clave del servicio de IA: el
// administrador solo lo activa y, si el servidor lo pide, escribe el código de acceso del consultorio.
function redactorHTML(servicio, c, admin) {
  const activo = Boolean(c?.activo);
  return `
      <section class="panel" aria-labelledby="redactor-titulo">
        <h3 id="redactor-titulo">Redactor con IA</h3>
        <p class="ayuda">Redacta un borrador de los modelos de un niño para que lo revises. Pasa por el servidor de tu consultorio (${esc(new URL(servicio, globalThis.location?.href ?? 'https://local.invalid/').host)}), que guarda la clave del servicio de IA; la tableta manda solo números, sin el código del niño, fechas ni notas. Nunca se usa en el modo de estudio, y AutiPal funciona igual sin él.</p>
        <p data-redactor-estado><strong>${activo ? 'Activado' : 'Apagado'}.</strong></p>
        ${
          admin
            ? `<form data-redactor novalidate>
                 <label class="casilla"><input type="checkbox" name="activo" value="1" ${activo ? 'checked' : ''}> Activar el redactor</label>
                 <label>Código de acceso del consultorio (si el servidor lo pide; no es la clave del servicio de IA)<input name="codigo" type="password" autocomplete="off" placeholder="${c?.codigo ? 'Guardado (escribe otro para cambiarlo)' : ''}"></label>
                 <div class="acciones"><button type="submit">Guardar</button></div>
               </form>`
            : '<p class="meta">Solo un administrador lo activa.</p>'
        }
      </section>`;
}

import { esc, navHTML, cabeceraHTML } from './paginas.js';
import { interruptorHTML, AYUDA_MODO_EXPERTO } from './modo-experto.js';
import { PIN_MINIMO, NOMBRE_MAXIMO, ROLES, generarPin } from './almacen.js';
import { pinGeneradoHTML } from './bloqueo.js';

const NOMBRE_ROL = { administrador: 'Administrador', terapeuta: 'Terapeuta', familia: 'Familia' };
const fecha = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
};
const campoPin = (name, label) => `<label>${label} <input name="${name}" type="password" inputmode="numeric" pattern="[0-9]*" minlength="${PIN_MINIMO}" required autocomplete="off"></label>`;

// HTML del resultado de la autoprueba (o de que todavía no se hizo).
export function autopruebaHTML(registro) {
  if (!registro) return '<p class="meta" data-autoprueba="ninguna">Esta tableta todavía no hace la autoprueba: se hace sola al iniciar la primera sesión.</p>';
  const r = registro.resultado;
  const datos = [
    r.periodo_ms ? `pantalla a ${Math.round(1000 / r.periodo_ms)} Hz` : null,
    r.proporcion_perdidos !== null && r.proporcion_perdidos !== undefined ? `${(100 * r.proporcion_perdidos).toFixed(1)} % de cuadros perdidos` : null,
    r.resolucion_ms !== null && r.resolucion_ms !== undefined ? `reloj de ${r.resolucion_ms} ms` : null,
    r.audio_ms !== null && r.audio_ms !== undefined ? `retraso del audio que reporta el navegador: ${r.audio_ms} ms` : 'el navegador no reporta el retraso del audio',
  ].filter(Boolean);
  return `<p class="${r.apta ? 'meta' : 'aviso'}" data-autoprueba="${r.apta ? 'apta' : 'no-apta'}">${r.apta ? 'Pasó la autoprueba' : `No pasó la autoprueba: ${esc(r.motivos.join('; '))}. Sus sesiones no tendrán indicadores de tiempo`} (${esc(fecha(registro.fecha))}).</p>
    <p class="meta">${esc(datos.join(' · '))}.</p>`;
}

// ---------- Fase 3: Ajustes organizados por grupos, con índice ----------
export const GRUPOS_AJUSTES = Object.freeze([
  ['preferencias', 'Preferencias y accesibilidad'],
  ['personas', 'Personas y seguridad'],
  ['modo', 'Modo de uso'],
  ['privacidad', 'Privacidad y consentimiento'],
  ['ia', 'Asistente de IA'],
  ['datos', 'Datos: exportar e importar'],
  ['tableta', 'Tableta y revisión'],
]);
export const CLAVE_CONTRASTE = 'nbm.contraste';
export const CLAVE_TEXTO = 'nbm.texto';
const CONTRASTES = [['', 'Normal'], ['alto', 'Alto']];
const TAMANOS = [['', 'Normal'], ['grande', 'Grande'], ['muy-grande', 'Muy grande']];

// Aplica las preferencias del adulto al documento (las lee styles/sistema.css bajo .adulto).
export function aplicarPreferenciasVisuales({ contraste = '', texto = '' } = {}, raiz = globalThis.document?.documentElement) {
  if (!raiz) return;
  if (contraste === 'alto') raiz.dataset.contraste = 'alto';
  else delete raiz.dataset.contraste;
  if (texto === 'grande' || texto === 'muy-grande') raiz.dataset.texto = texto;
  else delete raiz.dataset.texto;
}

const opcionesHTML = (nombre, opciones, actual) =>
  opciones.map(([v, l]) => `<label class="chip"><input type="radio" name="${nombre}" value="${v}" data-preferencia="${nombre}"${(actual ?? '') === v ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('');

// Lote L8: también las usa el espacio de la familia (contraste, tamaño del texto y movimiento).
export function enlazarPreferencias(root, ctx) {
  root.querySelector('[data-reducir-movimiento]')?.addEventListener('change', (e) => ctx.movimiento?.fijar(e.target.checked ? 'reducido' : ''));
  for (const r of root.querySelectorAll('[data-preferencia]')) r.addEventListener('change', () => ctx.preferencias?.[r.dataset.preferencia]?.fijar(r.value));
}

export function preferenciasHTML(ctx) {
  const p = ctx.preferencias ?? {};
  return `
      <section class="panel" aria-labelledby="accesibilidad-titulo">
        <h3 id="accesibilidad-titulo">Accesibilidad de estas pantallas</h3>
        <p class="ayuda">Cambian solo las pantallas del profesional. La pantalla del niño conserva sus tamaños calibrados en centímetros, que forman parte de la medición; sus preferencias (audio, animación) se registran por niño en su plan de aprendizaje.</p>
        <fieldset class="chips" data-ajuste-contraste><legend>Contraste</legend>${opcionesHTML('contraste', CONTRASTES, p.contraste?.valor)}</fieldset>
        <fieldset class="chips" data-ajuste-texto><legend>Tamaño del texto</legend>${opcionesHTML('texto', TAMANOS, p.texto?.valor)}</fieldset>
      </section>
      ${
        ctx.movimiento
          ? `<section class="panel" aria-labelledby="movimiento-titulo">
        <h3 id="movimiento-titulo">Movimiento</h3>
        <p class="ayuda">Las pantallas del profesional usan transiciones breves para mostrar cambios (cifras, trayectorias, el mapa). Puedes quitarlas. La pantalla del niño nunca tiene animaciones. Si el sistema pide reducir el movimiento, ya están quitadas.</p>
        <label class="chip"><input type="checkbox" data-reducir-movimiento${ctx.movimiento.valor === 'reducido' ? ' checked' : ''}><span>Reducir el movimiento</span></label>
      </section>`
          : ''
      }`;
}

function privacidadHTML(ctx) {
  const pr = ctx.privacidad ?? {};
  return `
      <section class="panel" aria-labelledby="privacidad-titulo" data-privacidad>
        <h3 id="privacidad-titulo">Qué guarda esta tableta y cómo se borra</h3>
        <ul class="resumen">
          <li>Los registros de los niños viven <strong>cifrados</strong> en esta tableta con el PIN de cada persona. No se envían a ningún servidor.</li>
          <li>Esta tableta no guarda quién es cada niño: solo un ícono y un código seudónimo.</li>
          <li>El asistente de IA, si está activado, necesita el <strong>consentimiento específico</strong> de cada niño, y el servidor no envía datos de niños a un proveedor externo hasta completar la revisión legal.${Number.isFinite(pr.consentimientosIA) ? ` Consentimientos para IA registrados: ${pr.consentimientosIA}.` : ''}</li>
          <li>Para retirar el consentimiento de un niño: <a href="#ninos">Niños inscritos</a> → Consentimiento → Cambiar. Para borrar datos: «Datos: exportar e importar», abajo.</li>
        </ul>
      </section>`;
}

// ctx: { almacen, latencias (config/latencias.json), modelo, sistema, autoprueba() (registro guardado o null), repetirAutoprueba(), auditar }.
// pinNuevo: { nombre, pin } para mostrar una sola vez el PIN que la tableta acaba de generar (tanda 14).
export async function renderPersonas(app, ctx, mensaje = '', pinNuevo = null) {
  const redactorActual = ctx.redactor ? await ctx.redactor.leer() : null;
  const { almacen } = ctx;
  const yo = almacen.persona;
  const personas = await almacen.personas();
  const admin = yo?.rol === 'administrador';
  app.innerHTML = `
    <div class="adulto medio personas" id="contenido">
      ${navHTML('ajustes')}
      ${cabeceraHTML({ supra: 'Configuración', titulo: 'Ajustes', descripcion: 'Accesibilidad, personas y seguridad, privacidad, asistente de IA y datos de esta tableta.' })}
      <p class="${mensaje ? 'estado-ok' : 'mensaje'}" role="status" data-personas-mensaje>${esc(mensaje)}</p>
      ${pinNuevo ? `<section class="panel">${pinGeneradoHTML(pinNuevo.pin, pinNuevo.nombre)}<div class="acciones"><button type="button" class="primario" data-pin-entregado>Ya lo anoté</button></div></section>` : ''}
      <div class="nb-ajustes">
      <nav class="nb-indice" aria-label="Secciones de ajustes"><ol>${GRUPOS_AJUSTES.map(([id, t]) => `<li><a href="#ajustes?seccion=${id}" data-ir-ajuste="${id}">${esc(t)}</a></li>`).join('')}</ol></nav>
      <div class="nb-ajustes-cuerpo">
      <div class="nb-grupo-ajustes" id="ajustes-preferencias"><h2>Preferencias y accesibilidad</h2>${preferenciasHTML(ctx)}</div>
      <div class="nb-grupo-ajustes" id="ajustes-personas"><h2>Personas y seguridad</h2>
      <p class="ayuda">Cada persona abre la tableta con su propio PIN, que genera la tableta. El administrador da de alta y de baja; nadie puede ver el PIN de otra persona ni recuperarlo.</p>
      <section class="panel" aria-labelledby="personas-titulo">
        <h3 id="personas-titulo">Personas registradas</h3>
        <p class="meta">Abriste la tableta como <strong>${esc(yo?.nombre ?? '—')}</strong> (${esc(NOMBRE_ROL[yo?.rol] ?? '—')}). La auditoría registra quién hace cada cosa.</p>
        <ul class="resumen" data-lista-personas>
          ${personas
            .map(
              (p) => `<li>${esc(p.nombre)} · ${esc(NOMBRE_ROL[p.rol])}${p.rol === 'familia' ? ` de ${esc(p.codigo ?? '—')}` : ''}${p.id === yo?.id ? ' (tú)' : ''}${
                admin && p.id !== yo?.id ? ` <button type="button" data-restablecer="${esc(p.id)}" data-nombre="${esc(p.nombre)}">Generar PIN nuevo</button> <button type="button" class="peligro" data-quitar="${esc(p.id)}" data-nombre="${esc(p.nombre)}">Dar de baja</button>` : ''
              }</li>`,
            )
            .join('')}
        </ul>
        ${
          admin
            ? `<form data-alta autocomplete="off">
                 <h3>Dar de alta a una persona</h3>
                 <p class="ayuda">La tableta genera su PIN de ${PIN_MINIMO} dígitos y lo muestra una sola vez para que se lo entregues. Para confirmar, escribe el tuyo.</p>
                 <label>Nombre o iniciales <input name="nombre" maxlength="${NOMBRE_MAXIMO}" required autocomplete="off"></label>
                 <label>Rol <select name="rol">${ROLES.map((r) => `<option value="${r}" ${r === 'terapeuta' ? 'selected' : ''}>${NOMBRE_ROL[r]}</option>`).join('')}</select></label>
                 <label data-solo-familia>Niño de esta familia <select name="codigo"><option value="">Elige el código del niño</option>${(ctx.codigosNinos ?? []).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label>
                 <p class="ayuda" data-solo-familia>Un PIN de familia abre solo el espacio de ese niño: participación y, fuera del estudio, un resumen en lenguaje sencillo. No abre la pantalla del niño ni los datos de otros niños. Registra en Niños el consentimiento de la familia antes de dárselo.</p>
                 ${campoPin('admin', 'Tu PIN (administrador)')}
                 <div class="acciones"><button type="submit" class="primario">Dar de alta</button></div>
               </form>`
            : '<p class="meta">Solo un administrador da de alta o de baja a las personas.</p>'
        }
      </section>
      <section class="panel" aria-labelledby="mi-pin-titulo">
        <h3 id="mi-pin-titulo">Cambiar mi PIN</h3>
        <form data-cambiar-pin autocomplete="off">
          <p class="ayuda">La tableta genera un PIN nuevo y lo muestra una sola vez.</p>
          ${campoPin('actual', 'PIN actual')}
          <div class="acciones"><button type="submit">Generar un PIN nuevo para mí</button></div>
        </form>
      </section>
      </div>
      <div class="nb-grupo-ajustes" id="ajustes-modo"><h2>Modo de uso</h2>${ctx.modo ? modoUsoHTML(ctx.modo, { admin, revision: Boolean(ctx.revision) }, esc) : ''}
      <section class="panel" aria-labelledby="experto-titulo" data-ajuste-experto>
        <h3 id="experto-titulo">Modo experto</h3>
        <p>${esc(AYUDA_MODO_EXPERTO)} Sirve para revisar actividades y escenarios sin niño; no cambia cómo se mide con un niño, y sus registros llevan un código que empieza con EXP-.</p>
        <p class="ayuda">Casi nadie lo necesita en el día a día. Mientras está encendido, la cabecera lo avisa.</p>
        ${interruptorHTML()}
      </section></div>
      <div class="nb-grupo-ajustes" id="ajustes-privacidad"><h2>Privacidad y consentimiento</h2>${privacidadHTML(ctx)}</div>
      <div class="nb-grupo-ajustes" id="ajustes-ia"><h2>Asistente de IA</h2>${ctx.redactor?.servicio && ctx.modo !== 'estudio' ? redactorHTML(ctx.redactor.servicio, redactorActual, admin) : `<p class="nb-info" data-ia-no-disponible>${ctx.modo === 'estudio' ? 'En el modo de estudio el asistente de IA no se usa.' : 'Esta publicación no tiene servidor de IA configurado. AutiPal funciona completa sin él; las tareas con versión local siguen disponibles.'}</p>`}</div>
      <div class="nb-grupo-ajustes" id="ajustes-datos"><h2>Datos: exportar e importar</h2>${ctx.registroHTML ? ctx.registroHTML() : '<p class="meta">Los datos se exportan desde el inicio.</p>'}</div>
      <div class="nb-grupo-ajustes" id="ajustes-tableta"><h2>Tableta y revisión</h2>
      <section class="panel" aria-labelledby="tableta-titulo">
        <h3 id="tableta-titulo">Autoprueba de la tableta</h3>
        <p class="ayuda">Mide cómo dibuja la pantalla (menos de 2 % de cuadros perdidos, 50 Hz o más) y la precisión del reloj. Se repite sola si cambia la versión de la aplicación o del navegador. El retraso del dedo a la pantalla se mide una vez por modelo de tableta con la prueba de latencia y una cámara lenta o un Arduino.</p>
        ${autopruebaHTML(ctx.autoprueba())}
        ${latenciaHTML(ctx.latencias, ctx.modelo, ctx.sistema)}
        <div class="acciones"><button type="button" data-repetir-autoprueba>Repetir la autoprueba</button> <a class="boton" href="#latencia">Prueba de latencia</a></div>
      </section>
      <section class="panel" aria-labelledby="revision-titulo">
        <h3 id="revision-titulo">Revisión clínica de ítems</h3>
        <p class="ayuda">Para registrar lo que decidan los especialistas sobre cada ítem e imagen. Lo aprobado deja de ser «propuesta».</p>
        <div class="acciones"><a class="boton" href="#revision">Ronda 1: la muestra</a> <a class="boton" href="#revision?ronda=2">Ronda 2: el resto del banco</a></div>
      </section>
      ${ctx.fichaDispositivo ? `<section class="panel" aria-labelledby="ficha-titulo" data-ficha>
        <h3 id="ficha-titulo">Ficha del dispositivo para pruebas</h3>
        <p class="ayuda">Para registrar las pruebas en dispositivos físicos: modelo, sistema, navegador, pantalla y calibración. Solo describe este equipo, sin personas ni niños, y no se envía a ningún lado.</p>
        <div data-ficha-visual aria-live="off"><p class="nb-cargando">Leyendo el equipo…</p></div>
        <details class="nb-certificado nb-ficha-plegable" data-ficha-anotar><summary><span class="nb-certificado-titulo">Anotar lo que el navegador no da</span></summary>
          <fieldset class="ficha-manual" data-ficha-manual>
            <legend class="visualmente-oculto">Datos del equipo escritos a mano</legend>
            ${CAMPOS_MANUALES.map(([k, etiqueta, ejemplo]) => `<label class="campo">${etiqueta}<input name="${k}" maxlength="80" autocomplete="off" aria-describedby="ficha-ej-${k}" value="${esc(ctx.fichaManual?.leer?.()[k] ?? '')}"><span class="ayuda" id="ficha-ej-${k}">${ejemplo}</span></label>`).join('')}
            <p class="ayuda">Se guarda solo en esta tableta y entra al copiar la ficha. Es del dispositivo, no de personas.</p>
          </fieldset>
        </details>
        <details class="nb-certificado nb-ficha-plegable" data-ficha-plano><summary><span class="nb-certificado-titulo">Ver la ficha como texto</span></summary>
          <pre class="ficha-dispositivo" data-ficha-texto tabindex="0" aria-label="Ficha del dispositivo">Leyendo el dispositivo…</pre>
        </details>
        <div class="acciones"><button type="button" class="primario" data-ficha-copiar>Copiar la ficha</button> <span class="meta" data-ficha-estado role="status"></span></div>
      </section>` : ''}
      <section class="panel" aria-labelledby="pantalla-titulo">
        <h3 id="pantalla-titulo">Pantalla y créditos</h3>
        <p class="ayuda">Calibra la pantalla para que los tamaños en centímetros sean reales, y consulta quién hizo AutiPal y de dónde vienen las imágenes y los sonidos.</p>
        <div class="acciones"><a class="boton" href="#calibracion">Calibrar la pantalla</a> <a class="boton" href="#creditos">Créditos y licencias</a></div>
      </section>
      </div>
      </div>
      </div>
    </div>`;
  // Ficha del dispositivo (fase 4): se lee después de dibujar, porque algunos datos tardan.
  const ficha = app.querySelector('[data-ficha-texto]');
  const visual = app.querySelector('[data-ficha-visual]');
  if (ficha) {
    const pintar = () =>
      Promise.resolve(ctx.fichaDispositivo())
        .then((e) => {
          if (!ficha.isConnected) return;
          ficha.textContent = fichaDispositivo(e);
          visual.innerHTML = fichaVisualHTML(e);
        })
        .catch(() => {
          if (!ficha.isConnected) return;
          ficha.textContent = 'No se pudo leer el dispositivo. Anota los datos a mano.';
          visual.innerHTML = `<p class="aviso">${ficha.textContent}</p>`;
          app.querySelector('[data-ficha-anotar]').open = true;
        });
    pintar();
    // DISP-15: lo que se escribe se guarda en el dispositivo y entra en la ficha al momento.
    for (const campo of app.querySelectorAll('[data-ficha-manual] input')) {
      campo.addEventListener('input', () => {
        const datos = Object.fromEntries([...app.querySelectorAll('[data-ficha-manual] input')].map((c) => [c.name, limpiarManual(c.value)]));
        ctx.fichaManual?.guardar?.(datos);
        pintar();
      });
    }
    app.querySelector('[data-ficha-copiar]').onclick = async () => {
      const estado = app.querySelector('[data-ficha-estado]');
      try {
        await navigator.clipboard.writeText(ficha.textContent);
        estado.textContent = 'Copiada.';
      } catch {
        // Sin permiso de portapapeles: se selecciona el texto para copiarlo a mano.
        app.querySelector('[data-ficha-plano]').open = true;
        getSelection()?.selectAllChildren(ficha);
        estado.textContent = 'Seleccionada: cópiala con el menú del sistema.';
      }
    };
  }
  // Los avisos que se dicen desde aquí son problemas (el éxito llega como «mensaje» al volver a dibujar).
  const decir = (m) => {
    const p = app.querySelector('[data-personas-mensaje]');
    p.className = 'mensaje';
    p.textContent = m;
  };
  const ocupado = (form, si) => form.querySelectorAll('button').forEach((b) => (b.disabled = si));
  const alta = app.querySelector('[data-alta]');
  if (alta) {
    // El niño solo se pide para un PIN de familia (lote L3).
    const verFamilia = () => alta.querySelectorAll('[data-solo-familia]').forEach((el) => (el.hidden = alta.rol.value !== 'familia'));
    alta.rol.addEventListener('change', verFamilia);
    verFamilia();
    alta.onsubmit = async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(alta));
      const pin = generarPin();
      ocupado(alta, true);
      decir('Un momento…');
      try {
        const p = await almacen.agregarPersona({ nombre: f.nombre, rol: f.rol, pin, codigo: f.rol === 'familia' ? f.codigo : null }, { pinAdministrador: f.admin });
        ctx.auditar('persona', { accion: 'alta', id: p.id, nombre: p.nombre, rol: p.rol, ...(p.rol === 'familia' ? { codigo: p.codigo } : {}) });
        await renderPersonas(app, ctx, `${p.nombre} quedó dada de alta. Entrégale su PIN en persona.`, { nombre: p.nombre, pin });
      } catch (err) {
        ocupado(alta, false);
        decir(err.message);
      }
    };
  }
  const entregado = app.querySelector('[data-pin-entregado]');
  if (entregado) entregado.onclick = () => renderPersonas(app, ctx, 'Listo. El PIN ya no se muestra.');
  for (const b of app.querySelectorAll('[data-restablecer]')) {
    b.onclick = async () => {
      const admin = globalThis.prompt?.(`Para generar un PIN nuevo para ${b.dataset.nombre}, escribe tu PIN de administrador. Su PIN anterior dejará de abrir la tableta.`);
      if (!admin) return;
      const pin = generarPin();
      try {
        await almacen.restablecerPin(b.dataset.restablecer, { pinAdministrador: admin, pin });
        ctx.auditar('persona', { accion: 'pin_restablecido', id: b.dataset.restablecer });
        await renderPersonas(app, ctx, `${b.dataset.nombre} tiene un PIN nuevo. Entrégaselo en persona.`, { nombre: b.dataset.nombre, pin });
      } catch (err) {
        decir(err.message);
      }
    };
  }
  for (const b of app.querySelectorAll('[data-quitar]')) {
    b.onclick = async () => {
      const pin = globalThis.prompt?.(`Para dar de baja a ${b.dataset.nombre}, escribe tu PIN de administrador.`);
      if (!pin) return;
      try {
        await almacen.quitarPersona(b.dataset.quitar, { pinAdministrador: pin });
        ctx.auditar('persona', { accion: 'baja', id: b.dataset.quitar });
        await renderPersonas(app, ctx, `${b.dataset.nombre} quedó dada de baja: su PIN ya no abre la tableta.`);
      } catch (err) {
        decir(err.message);
      }
    };
  }
  const cambio = app.querySelector('[data-cambiar-pin]');
  cambio.onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(cambio));
    const pin = generarPin();
    ocupado(cambio, true);
    decir('Un momento…');
    try {
      await almacen.cambiarPin(f.actual, pin);
      ctx.auditar('persona', { accion: 'cambio_pin', id: yo.id });
      await renderPersonas(app, ctx, 'Tu PIN cambió. Desde ahora abres la tableta con el nuevo.', { nombre: yo.nombre, pin });
    } catch (err) {
      ocupado(cambio, false);
      decir(err.message);
    }
  };
  const formRedactor = app.querySelector('[data-redactor]');
  if (formRedactor) {
    formRedactor.onsubmit = async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(formRedactor));
      const activo = f.activo === '1';
      if (activo && !globalThis.confirm?.('Al pedir un borrador, se mandarán al servidor de tu consultorio los números de los modelos del niño (sin su código, fechas ni notas). ¿Activar el redactor con IA?')) return;
      ctx.redactor.guardar({ activo, codigo: f.codigo ? f.codigo : (redactorActual?.codigo ?? '') });
      await renderPersonas(app, ctx, activo ? 'Redactor con IA activado.' : 'Redactor con IA apagado.');
    };
  }
  enlazarPreferencias(app, ctx);
  // Datos (exportar, importar recibos o la configuración): el mismo componente del inicio.
  ctx.bindRegistro?.(app, () => renderPersonas(app, ctx));
  const seccion = ctx.seccion && GRUPOS_AJUSTES.some(([id]) => id === ctx.seccion) ? app.querySelector(`#ajustes-${ctx.seccion}`) : null;
  if (seccion) {
    seccion.scrollIntoView({ block: 'start' });
    const h = seccion.querySelector('h2');
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }
  const modo = app.querySelector('[data-modo-clinico]');
  if (modo) {
    modo.onclick = async () => {
      const activar = modo.dataset.modoClinico === '1';
      const texto = activar
        ? '¿Activar el modo clínico? Podrás inscribir a tus pacientes con un código seudónimo y su consentimiento. Sus registros quedan cifrados en esta tableta.'
        : '¿Volver a la demostración? Los pacientes inscritos se conservan, pero no se pueden hacer sesiones con ellos hasta activar otra vez el modo clínico.';
      if (!globalThis.confirm?.(texto)) return;
      ctx.fijarModoClinico(activar);
      await renderPersonas(app, { ...ctx, modo: activar ? 'clinico' : 'prototipo' }, activar ? 'Modo clínico activado.' : 'La tableta volvió a la demostración.');
    };
  }
  app.querySelector('[data-repetir-autoprueba]').onclick = async () => {
    await ctx.repetirAutoprueba();
    await renderPersonas(app, ctx, 'Autoprueba repetida.');
  };
}
