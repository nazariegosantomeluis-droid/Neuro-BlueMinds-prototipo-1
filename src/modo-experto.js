// Modo experto de la aplicación: permite sesiones de revisión sin niño (código de cada ítem y
// botón «Siguiente»). Desde la tanda 15 ya no esconde actividades: las 17 se ven siempre (en el modo
// de estudio, las que no son del piloto solo se abren en la demostración). Se guarda en este dispositivo.
import { esPiloto } from './catalogo.js';
import { esc } from './html.js';

export const CLAVE_MODO_EXPERTO = 'nbm.modoExperto';

let activo = false;
export const modoExpertoActivo = () => activo;
export function fijarModoExperto(valor) {
  activo = Boolean(valor);
}

// prefs: { get(clave, valorPorDefecto) }. Cualquier valor que no sea «1» es «apagado».
export const leerModoExperto = (prefs) => prefs.get(CLAVE_MODO_EXPERTO, '0') === '1';

// Todas las actividades, sus grupos y sus filas se ven siempre (tanda 15).
export const actividadesVisibles = (ids) => ids;
export const gruposVisibles = (grupos) => grupos;
export const filasVisibles = (filas) => filas;
export const esActividadDelPiloto = esPiloto;

export const AYUDA_MODO_EXPERTO = 'Permite sesiones de revisión sin niño: muestra el código de cada ítem y un botón para avanzar.';

// Interruptor del encabezado de las pantallas del adulto.
export const interruptorHTML = (experto = activo) => `
  <label class="modo-experto" title="${esc(AYUDA_MODO_EXPERTO)}">
    <input type="checkbox" data-modo-experto ${experto ? 'checked' : ''}>
    <span>Modo experto</span>
  </label>`;
