// Pantalla «Personas y tableta» (#ajustes; tanda 13). Cada persona que usa la tableta abre con su
// propio PIN (src/almacen.js). El administrador da de alta y de baja; cada quien cambia su PIN. Abajo,
// el resultado de la autoprueba de la tableta (src/autoprueba.js) y el botón para repetirla.
import { latenciaHTML } from './latencia.js';
import { modoUsoHTML } from './modo-uso.js';

// Redactor con IA (tanda 15; etapa 1, E-01): solo aparece si la publicación trae un servidor
// intermediario (config/redactor.json). La tableta no guarda la clave del servicio de IA: el
// administrador solo lo activa y, si el servidor lo pide, escribe el código de acceso del consultorio.
function redactorHTML(servicio, c, admin) {
  const activo = Boolean(c?.activo);
  return `
      <section class="panel" aria-labelledby="redactor-titulo">
        <h2 id="redactor-titulo">Redactor con IA</h2>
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

import { esc, navHTML, tituloHTML } from './paginas.js';
import { PIN_MINIMO, NOMBRE_MAXIMO, ROLES, generarPin } from './almacen.js';
import { pinGeneradoHTML } from './bloqueo.js';

const NOMBRE_ROL = { administrador: 'Administrador', terapeuta: 'Terapeuta' };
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
      ${tituloHTML('Personas y tableta', 'Cada persona abre la tableta con su propio PIN, que genera la tableta. El administrador da de alta y de baja; nadie puede ver el PIN de otra persona ni recuperarlo.')}
      <p class="${mensaje ? 'estado-ok' : 'mensaje'}" role="status" data-personas-mensaje>${esc(mensaje)}</p>
      ${pinNuevo ? `<section class="panel">${pinGeneradoHTML(pinNuevo.pin, pinNuevo.nombre)}<div class="acciones"><button type="button" class="primario" data-pin-entregado>Ya lo anoté</button></div></section>` : ''}
      <section class="panel" aria-labelledby="personas-titulo">
        <h2 id="personas-titulo">Personas registradas</h2>
        <p class="meta">Abriste la tableta como <strong>${esc(yo?.nombre ?? '—')}</strong> (${esc(NOMBRE_ROL[yo?.rol] ?? '—')}). La auditoría registra quién hace cada cosa.</p>
        <ul class="resumen" data-lista-personas>
          ${personas
            .map(
              (p) => `<li>${esc(p.nombre)} · ${esc(NOMBRE_ROL[p.rol])}${p.id === yo?.id ? ' (tú)' : ''}${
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
                 ${campoPin('admin', 'Tu PIN (administrador)')}
                 <div class="acciones"><button type="submit" class="primario">Dar de alta</button></div>
               </form>`
            : '<p class="meta">Solo un administrador da de alta o de baja a las personas.</p>'
        }
      </section>
      <section class="panel" aria-labelledby="mi-pin-titulo">
        <h2 id="mi-pin-titulo">Cambiar mi PIN</h2>
        <form data-cambiar-pin autocomplete="off">
          <p class="ayuda">La tableta genera un PIN nuevo y lo muestra una sola vez.</p>
          ${campoPin('actual', 'PIN actual')}
          <div class="acciones"><button type="submit">Generar un PIN nuevo para mí</button></div>
        </form>
      </section>
      ${ctx.modo ? modoUsoHTML(ctx.modo, { admin, revision: Boolean(ctx.revision) }, esc) : ''}
      ${ctx.redactor?.servicio && ctx.modo !== 'estudio' ? redactorHTML(ctx.redactor.servicio, redactorActual, admin) : ''}
      <section class="panel" aria-labelledby="tableta-titulo">
        <h2 id="tableta-titulo">Autoprueba de la tableta</h2>
        <p class="ayuda">Mide cómo dibuja la pantalla (menos de 2 % de cuadros perdidos, 50 Hz o más) y la precisión del reloj. Se repite sola si cambia la versión de la aplicación o del navegador. El retraso del dedo a la pantalla se mide una vez por modelo de tableta con la prueba de latencia y una cámara lenta o un Arduino.</p>
        ${autopruebaHTML(ctx.autoprueba())}
        ${latenciaHTML(ctx.latencias, ctx.modelo, ctx.sistema)}
        <div class="acciones"><button type="button" data-repetir-autoprueba>Repetir la autoprueba</button> <a class="boton" href="#latencia">Prueba de latencia</a></div>
      </section>
      <section class="panel" aria-labelledby="revision-titulo">
        <h2 id="revision-titulo">Revisión clínica de ítems</h2>
        <p class="ayuda">Para registrar lo que decidan los especialistas sobre cada ítem e imagen. Lo aprobado deja de ser «propuesta».</p>
        <div class="acciones"><a class="boton" href="#revision">Ronda 1: la muestra</a> <a class="boton" href="#revision?ronda=2">Ronda 2: el resto del banco</a></div>
      </section>
      <section class="panel" aria-labelledby="pantalla-titulo">
        <h2 id="pantalla-titulo">Pantalla y créditos</h2>
        <p class="ayuda">Calibra la pantalla para que los tamaños en centímetros sean reales, y consulta quién hizo AutiPal y de dónde vienen las imágenes y los sonidos.</p>
        <div class="acciones"><a class="boton" href="#calibracion">Calibrar la pantalla</a> <a class="boton" href="#creditos">Créditos y licencias</a></div>
      </section>
      ${
        ctx.movimiento
          ? `<section class="panel" aria-labelledby="movimiento-titulo">
        <h2 id="movimiento-titulo">Movimiento</h2>
        <p class="ayuda">Las pantallas del profesional usan transiciones breves para mostrar cambios (cifras, trayectorias, el mapa). Puedes quitarlas. La pantalla del niño nunca tiene animaciones. Si el sistema pide reducir el movimiento, ya están quitadas.</p>
        <label class="chip"><input type="checkbox" data-reducir-movimiento${ctx.movimiento.valor === 'reducido' ? ' checked' : ''}><span>Reducir el movimiento</span></label>
      </section>`
          : ''
      }
    </div>`;
  // Los avisos que se dicen desde aquí son problemas (el éxito llega como «mensaje» al volver a dibujar).
  const decir = (m) => {
    const p = app.querySelector('[data-personas-mensaje]');
    p.className = 'mensaje';
    p.textContent = m;
  };
  const ocupado = (form, si) => form.querySelectorAll('button').forEach((b) => (b.disabled = si));
  const alta = app.querySelector('[data-alta]');
  if (alta) {
    alta.onsubmit = async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(alta));
      const pin = generarPin();
      ocupado(alta, true);
      decir('Un momento…');
      try {
        const p = await almacen.agregarPersona({ nombre: f.nombre, rol: f.rol, pin }, { pinAdministrador: f.admin });
        ctx.auditar('persona', { accion: 'alta', id: p.id, nombre: p.nombre, rol: p.rol });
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
  app.querySelector('[data-reducir-movimiento]')?.addEventListener('change', (e) => ctx.movimiento.fijar(e.target.checked ? 'reducido' : ''));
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
