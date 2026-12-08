// PIN del terapeuta y bloqueo por inactividad (H6.2; Arquitectura 9.3). Las pantallas que leen los
// registros del dispositivo (inicio, sesiones, niños inscritos y panel) piden el PIN; la galería,
// la revisión clínica, el formulario F3, los créditos y la calibración no tienen datos de niños y
// se abren sin él. El modo del terapeuta se bloquea tras 5 minutos sin uso, pero nunca durante la
// pantalla del niño: la sesión no se interrumpe y el bloqueo llega al volver al adulto.
import { esc, marcaHTML, tituloHTML } from './paginas.js';
import { PIN_MINIMO, PIN_MINIMO_ANTERIOR, pinValido, NOMBRE_MAXIMO, nombreValido, generarPin } from './almacen.js';

// PIN generado por la tableta (tanda 14): se muestra una sola vez, en dos grupos de 4 para leerlo y
// anotarlo sin errores. No se guarda en ningún lado ni entra a la auditoría.
export const pinAgrupado = (pin) => String(pin).replace(/(\d{4})(?=\d)/g, '$1 ');
export const pinGeneradoHTML = (pin, nombre) => `<div class="pin-generado" role="status">
    <p>PIN de <strong>${esc(nombre)}</strong>:</p>
    <p class="pin" data-pin-generado>${esc(pinAgrupado(pin))}</p>
    <p class="ayuda">Anótalo en papel y guárdalo aparte de la tableta. No se vuelve a mostrar y no se puede recuperar; si se pierde, un administrador genera uno nuevo.</p>
  </div>`;

export const INACTIVIDAD_MS = 5 * 60 * 1000;
// Pantallas sin datos de niños: se abren sin PIN. Todas las demás lo piden.
export const RUTAS_SIN_DATOS = new Set(['galeria', 'revision', 'formulario', 'opinion', 'creditos', 'calibracion', 'pausa']);

// Temporizador de inactividad. puedeBloquear(): false mientras se ve la pantalla del niño.
export function crearInactividad({ limiteMs = INACTIVIDAD_MS, ahora = () => Date.now(), puedeBloquear = () => true, alBloquear }) {
  let ultimo = ahora();
  return {
    tocar() {
      ultimo = ahora();
    },
    // Revisa si toca bloquear; durante la pantalla del niño la cuenta vuelve a empezar.
    revisar() {
      if (!puedeBloquear()) {
        ultimo = ahora();
        return false;
      }
      if (ahora() - ultimo < limiteMs) return false;
      alBloquear();
      return true;
    },
  };
}

// Pantalla del PIN: crear (primer uso, con el nombre del administrador) o escribirlo. Con varias
// personas registradas (tanda 13), primero se elige quién es. alCrear(pin, nombre) y
// alDesbloquear(pin, personaId) devuelven un mensaje de error o null.
export function renderBloqueo(app, { configurado, personas = [], alCrear, alDesbloquear, mensaje = '' }) {
  const elegir = configurado && personas.length > 1;
  app.innerHTML = `
    <div class="adulto bloqueo">
      ${marcaHTML()}
      ${tituloHTML(configurado ? 'Escribe tu PIN' : 'Crea el PIN del administrador', configurado ? 'Los registros de este dispositivo están cifrados. Se bloquean tras 5 minutos sin uso.' : `Los registros de los niños se guardan cifrados (${PIN_MINIMO} dígitos o más). Sin un PIN no se pueden leer: no hay forma de recuperarlo. Después, el administrador da de alta a cada terapeuta con su propio PIN.`)}
      <form class="panel" id="form-pin" autocomplete="off">
        ${
          elegir
            ? `<label>¿Quién eres? <select name="persona" required><option value="">Elige tu nombre</option>${personas.map((p) => `<option value="${esc(p.id)}">${esc(p.nombre)}${p.rol === 'administrador' ? ' (administrador)' : ''}</option>`).join('')}</select></label>`
            : configurado && personas.length === 1
              ? `<p class="meta">PIN de ${esc(personas[0].nombre)}</p>`
              : ''
        }
        ${configurado ? '' : `<label>Tu nombre o iniciales <input name="nombre" maxlength="${NOMBRE_MAXIMO}" required autocomplete="off"></label><p class="ayuda">La tableta genera tu PIN de ${PIN_MINIMO} dígitos; nadie lo elige.</p>`}
        ${configurado ? `<label>PIN <input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="${PIN_MINIMO_ANTERIOR}" required autocomplete="off"></label>` : ''}
        <p class="aviso" role="alert" id="pin-mensaje" ${mensaje ? '' : 'hidden'}>${esc(mensaje)}</p>
        <div class="acciones"><button type="submit" class="primario">${configurado ? 'Desbloquear' : 'Generar mi PIN'}</button></div>
        <p class="ayuda">Sin PIN puedes abrir la galería, la revisión clínica, el formulario F3, la opinión de expertos, los créditos y la calibración.</p>
      </form>
    </div>`;
  const form = app.querySelector('#form-pin');
  const aviso = app.querySelector('#pin-mensaje');
  const mostrar = (m) => {
    aviso.hidden = !m;
    aviso.textContent = m ?? '';
  };
  // Primer uso: la tableta genera el PIN del administrador, lo muestra y pide escribirlo una vez para
  // comprobar que quedó anotado; solo entonces lo crea.
  if (!configurado) {
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!nombreValido(form.nombre.value)) return mostrar(`Escribe tu nombre o iniciales (hasta ${NOMBRE_MAXIMO} caracteres).`);
      const nombre = form.nombre.value.trim();
      const pin = generarPin();
      form.innerHTML = `${pinGeneradoHTML(pin, nombre)}
        <label>Escribe el PIN que anotaste <input name="confirmar" type="password" inputmode="numeric" pattern="[0-9]*" required autocomplete="off"></label>
        <p class="aviso" role="alert" id="pin-mensaje" hidden></p>
        <div class="acciones"><button type="submit" class="primario">Ya lo anoté: crear el PIN</button></div>`;
      const aviso2 = form.querySelector('#pin-mensaje');
      const decir = (m) => ((aviso2.hidden = !m), (aviso2.textContent = m ?? ''));
      form.confirmar.focus();
      form.onsubmit = async (ev) => {
        ev.preventDefault();
        if (form.confirmar.value.replace(/\s/g, '') !== pin) return decir('No coincide con el PIN de arriba. Revisa lo que anotaste.');
        form.querySelector('button').disabled = true;
        decir('Un momento…');
        const error = await alCrear(pin, nombre);
        form.querySelector('button').disabled = false;
        if (error) decir(error);
      };
    };
    form.nombre.focus();
    return;
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const pin = form.pin.value;
    // Al crear, 8 dígitos o más (decisión P12); al abrir, también sirve un PIN de 6 o 7 creado antes.
    if (!pinValido(pin, { minimo: configurado ? PIN_MINIMO_ANTERIOR : PIN_MINIMO })) return mostrar(`El PIN debe tener al menos ${configurado ? PIN_MINIMO_ANTERIOR : PIN_MINIMO} dígitos.`);
    if (elegir && !form.persona.value) return mostrar('Elige tu nombre.');
    form.querySelector('button').disabled = true;
    mostrar('Un momento…');
    const error = configurado ? await alDesbloquear(pin, elegir ? form.persona.value : (personas[0]?.id ?? null)) : await alCrear(pin, form.nombre.value.trim());
    form.querySelector('button').disabled = false;
    if (error) {
      mostrar(error);
      form.pin.value = '';
      form.pin.focus();
    }
  };
  (elegir ? form.persona : form.pin).focus();
}
