// Contexto de la sesión al cerrar (lote 3.5, 23 dic 2026). Cuatro preguntas de un toque, todas
// opcionales, que se guardan al elegir. Es una observación del terapeuta: la síntesis «¿Por qué pudo
// cambiar?» la muestra como coincidencia y el motor no la usa. No se pide en el modo de estudio
// (no está en el protocolo) ni sin niño. No se usa ningún sensor.
import { esc, chipHTML } from './paginas.js';
import { LUGARES_SESION, RUIDO_SESION, MOMENTOS_SESION, CAMBIOS_RUTINA } from './inteligencia/almacen-aprendizaje.js';

export const PREGUNTAS_CONTEXTO = Object.freeze([
  ['lugar', '¿Dónde fue?', LUGARES_SESION],
  ['ruido', '¿Cómo estaba el lugar?', RUIDO_SESION],
  ['momento', '¿En qué momento del día?', MOMENTOS_SESION],
  ['cambiosRutina', '¿La familia contó cambios en la rutina?', CAMBIOS_RUTINA],
]);

// Cuántas preguntas tienen respuesta. Son opcionales: el conteo informa, no exige.
export const respondidas = (previo) => PREGUNTAS_CONTEXTO.filter(([k]) => previo?.[k]).length;
export const textoRespondidas = (n) => (n ? `${n} de ${PREGUNTAS_CONTEXTO.length} respondidas` : 'opcional');

export function contextoSesionHTML(previo = null) {
  const n = respondidas(previo);
  return `<section class="panel contexto-sesion" aria-labelledby="contexto-sesion-titulo" data-contexto-sesion>
      <header class="contexto-cabeza"><h2 id="contexto-sesion-titulo">Contexto de la sesión</h2><span class="nb-tono" data-tono="${n ? 'ok' : 'neutro'}" data-contexto-cuenta>${textoRespondidas(n)}</span></header>
      <p class="ayuda">Unos toques que ayudan a leer después por qué una sesión salió distinta. Se guarda al elegir; no cambia lo que se midió ni lo que propone el motor.</p>
      <div class="contexto-preguntas">${PREGUNTAS_CONTEXTO.map(([k, t, opciones]) => `<fieldset class="chips"><legend>${esc(t)}</legend>${Object.entries(opciones).map(([v, l]) => chipHTML(`cx-${k}`, v, l, previo?.[k] === v)).join('')}</fieldset>`).join('')}</div>
      <div class="acciones contexto-pie"><button type="button" data-contexto-borrar${n ? '' : ' hidden'}>Quitar las respuestas</button><p class="meta" role="status" data-contexto-estado></p></div>
    </section>`;
}

// guardar({ campo: valor }) guarda y devuelve el registro; lanza si algo no es válido.
export function enlazarContextoSesion(root, guardar) {
  const zona = root.querySelector('[data-contexto-sesion]');
  if (!zona) return;
  const estado = zona.querySelector('[data-contexto-estado]');
  const cuenta = zona.querySelector('[data-contexto-cuenta]');
  const borrar = zona.querySelector('[data-contexto-borrar]');
  const radios = [...zona.querySelectorAll('input[type=radio]')];
  // Guarda y, solo si se guardó, actualiza la cuenta y el mensaje.
  const intentar = (campos, mensaje) => {
    try {
      const n = respondidas(guardar(campos));
      if (cuenta) (cuenta.textContent = textoRespondidas(n)), (cuenta.dataset.tono = n ? 'ok' : 'neutro');
      if (borrar) borrar.hidden = !n;
      estado.textContent = mensaje;
      return true;
    } catch (err) {
      estado.textContent = `No se guardó: ${err.message}`;
      return false;
    }
  };
  for (const r of radios) r.addEventListener('change', () => intentar({ [r.name.slice(3)]: r.value }, 'Contexto guardado.'));
  // Un toque equivocado se puede deshacer: las cuatro preguntas vuelven a quedar sin respuesta.
  borrar?.addEventListener('click', () => {
    if (!intentar(Object.fromEntries(PREGUNTAS_CONTEXTO.map(([k]) => [k, ''])), 'Respuestas quitadas.')) return;
    for (const r of radios) r.checked = false;
    radios[0]?.focus();
  });
}
