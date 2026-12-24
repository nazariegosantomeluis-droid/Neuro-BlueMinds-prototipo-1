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

export function contextoSesionHTML(previo = null) {
  return `<section class="panel contexto-sesion" aria-labelledby="contexto-sesion-titulo" data-contexto-sesion>
      <h2 id="contexto-sesion-titulo">Contexto de la sesión <span class="etiqueta">opcional</span></h2>
      <p class="ayuda">Unos toques que ayudan a leer después por qué una sesión salió distinta. Se guarda al elegir; no cambia lo que se midió ni lo que propone el motor.</p>
      ${PREGUNTAS_CONTEXTO.map(([k, t, opciones]) => `<fieldset class="chips"><legend>${esc(t)}</legend>${Object.entries(opciones).map(([v, l]) => chipHTML(`cx-${k}`, v, l, previo?.[k] === v)).join('')}</fieldset>`).join('')}
      <p class="meta" role="status" data-contexto-estado></p>
    </section>`;
}

// guardar({ campo: valor }) guarda y devuelve el registro; lanza si algo no es válido.
export function enlazarContextoSesion(root, guardar) {
  const zona = root.querySelector('[data-contexto-sesion]');
  if (!zona) return;
  const estado = zona.querySelector('[data-contexto-estado]');
  for (const r of zona.querySelectorAll('input[type=radio]')) {
    r.addEventListener('change', () => {
      try {
        guardar({ [r.name.slice(3)]: r.value });
        estado.textContent = 'Contexto guardado.';
      } catch (err) {
        estado.textContent = `No se guardó: ${err.message}`;
      }
    });
  }
}
