// Aptitud de la pantalla para la pantalla del niño (fase 4, DISP-07 y DISP-08).
//
// El navegador no sabe cuánto mide físicamente una pantalla: ni el agente de usuario ni los píxeles
// CSS lo dicen. El único dato físico es la CALIBRACIÓN que hace el adulto con una regla o una
// tarjeta (cuántos píxeles CSS son un centímetro real). Con ella:
//   1. la calibración tiene que existir, estar en rango y corresponder a este dispositivo (huella:
//      resolución sin importar la orientación y escala; si cambian, por ejemplo con el zoom del
//      navegador, deja de valer);
//   2. la diagonal física = diagonal en píxeles CSS ÷ píxeles por cm ÷ 2,54. Por debajo del umbral es
//      un teléfono;
//   3. dos comprobaciones independientes deben estar de acuerdo con «tableta»: el lado corto de la
//      pantalla (en píxeles CSS) y que el navegador no se declare móvil. Si alguna dice «teléfono»,
//      se bloquea (no se puede confirmar que cumple).
// Si algo falta o no cuadra, la pantalla del niño queda BLOQUEADA. El espacio del adulto no cambia.
// Este módulo no toca tamaños de estímulos ni criterios de medición: solo decide si se puede empezar.

export const VERSION_CALIBRACION = 1;
// PROVISIONAL: pendiente de validación física (docs/testing/physical-devices/issues.md, DISP-08).
export const UMBRAL_DIAGONAL_PULGADAS = 7;
// Comprobación independiente: ninguna tableta común tiene un lado corto menor (los teléfonos, 360-430).
export const LADO_CORTO_MIN_CSS = 500;
// El mismo rango que el control de la página de calibración.
export const PX_POR_CM_MIN = 20;
export const PX_POR_CM_MAX = 120;
// Tolerancias de la huella: redondeos del navegador, no cambios reales.
const TOL_PX = 1;
const TOL_ESCALA = 0.01;
const TOL_ZOOM = 0.02;

// Huella de la pantalla: igual en vertical y en horizontal.
export function huellaPantalla({ ancho, alto, escala }) {
  const a = Math.round(Number(ancho) || 0);
  const b = Math.round(Number(alto) || 0);
  return { ladoCorto: Math.min(a, b), ladoLargo: Math.max(a, b), escala: Math.round((Number(escala) || 0) * 1000) / 1000 };
}

export function pxPorCmValido(px) {
  return Number.isFinite(px) && px >= PX_POR_CM_MIN && px <= PX_POR_CM_MAX;
}

// Registro que se guarda en el dispositivo al calibrar. Lanza un error con un mensaje para el adulto
// si no se puede guardar.
export function crearCalibracion({ pxPorCm, huella, confirmada, fecha = new Date().toISOString() }) {
  if (!confirmada) throw new Error('Marca la casilla cuando hayas comprobado la medida con una regla o una tarjeta real.');
  if (!pxPorCmValido(pxPorCm)) throw new Error(`El ajuste tiene que estar entre ${PX_POR_CM_MIN} y ${PX_POR_CM_MAX} px por centímetro.`);
  if (!(huella?.ladoCorto > 0 && huella?.ladoLargo > 0 && huella?.escala > 0)) throw new Error('No se pudo leer el tamaño de esta pantalla; la calibración no se guardó.');
  return { version: VERSION_CALIBRACION, pxPorCm, huella, metodo: 'regla-o-tarjeta', fecha };
}

// Lee el registro guardado (texto JSON). Devuelve null si no hay o si no se puede leer.
export function leerCalibracion(texto) {
  if (!texto) return null;
  try {
    const r = JSON.parse(texto);
    return r && typeof r === 'object' ? r : null;
  } catch {
    return null;
  }
}

// ¿Vale la calibración guardada aquí y ahora?
// estado: 'valida' | 'sin_calibrar' | 'invalida' | 'zoom'
export function estadoCalibracion(registro, huellaActual, { zoom = 1, legado = false } = {}) {
  if (!registro) {
    return legado
      ? { estado: 'invalida', motivo: 'La calibración guardada es de una versión anterior y no registra este dispositivo. Vuelve a calibrar.' }
      : { estado: 'sin_calibrar', motivo: 'Esta pantalla no está calibrada.' };
  }
  if (registro.version !== VERSION_CALIBRACION) return { estado: 'invalida', motivo: 'La calibración guardada tiene otro formato. Vuelve a calibrar.' };
  if (!pxPorCmValido(registro.pxPorCm)) return { estado: 'invalida', motivo: 'La calibración guardada está fuera de rango. Vuelve a calibrar.' };
  const h = registro.huella ?? {};
  if (!(huellaActual?.ladoCorto > 0 && huellaActual?.ladoLargo > 0 && huellaActual?.escala > 0)) {
    return { estado: 'invalida', motivo: 'No se pudo leer el tamaño de esta pantalla.' };
  }
  if (Math.abs(h.ladoCorto - huellaActual.ladoCorto) > TOL_PX || Math.abs(h.ladoLargo - huellaActual.ladoLargo) > TOL_PX) {
    return { estado: 'invalida', motivo: 'Cambió la resolución de la pantalla desde que se calibró (otro dispositivo, otra pantalla o el zoom del navegador). Vuelve a calibrar.' };
  }
  if (Math.abs(h.escala - huellaActual.escala) > TOL_ESCALA) {
    return { estado: 'invalida', motivo: 'Cambió el zoom del navegador o la escala de la pantalla desde que se calibró. Vuelve al zoom de entonces o calibra de nuevo.' };
  }
  if (Math.abs((Number(zoom) || 1) - 1) > TOL_ZOOM) {
    return { estado: 'zoom', motivo: 'La página está ampliada con los dedos. Vuelve al tamaño normal (pellizca hacia dentro) antes de empezar.' };
  }
  return { estado: 'valida', motivo: '', pxPorCm: registro.pxPorCm };
}

// Clasificación explícita del dispositivo. huella: la actual. movil: navigator.userAgentData.mobile
// (true, false o undefined si el navegador no lo da).
// clase: 'tableta' (apta) | 'telefono' | 'desconocido'
export function clasificarDispositivo(calibracion, huella, { movil } = {}) {
  if (calibracion.estado !== 'valida') return { clase: 'desconocido', diagonalPulgadas: null, motivo: calibracion.motivo };
  const diagonalPulgadas = Math.hypot(huella.ladoCorto, huella.ladoLargo) / calibracion.pxPorCm / 2.54;
  const d = Math.round(diagonalPulgadas * 10) / 10;
  if (diagonalPulgadas < UMBRAL_DIAGONAL_PULGADAS) {
    return { clase: 'telefono', diagonalPulgadas: d, motivo: `La pantalla mide unas ${fmt(d)} pulgadas de diagonal según la calibración; la pantalla del niño necesita al menos ${UMBRAL_DIAGONAL_PULGADAS}.` };
  }
  if (huella.ladoCorto < LADO_CORTO_MIN_CSS) {
    return { clase: 'telefono', diagonalPulgadas: d, motivo: `La calibración da ${fmt(d)} pulgadas, pero el lado corto de la pantalla (${huella.ladoCorto} px) es de teléfono. Revisa la calibración: no coincide con esta pantalla.` };
  }
  if (movil === true) {
    return { clase: 'telefono', diagonalPulgadas: d, motivo: 'El navegador indica que este dispositivo es un teléfono.' };
  }
  return { clase: 'tableta', diagonalPulgadas: d, motivo: '' };
}

const fmt = (x) => String(x).replace('.', ',');

// Decisión final para la pantalla del niño. Igual en todos los modos (demostración, clínico, estudio).
export function aptitudPantallaNino({ registro, legado = false, ancho, alto, escala, zoom = 1, movil }) {
  const huella = huellaPantalla({ ancho, alto, escala });
  const calibracion = estadoCalibracion(registro, huella, { zoom, legado });
  const clasificacion = clasificarDispositivo(calibracion, huella, { movil });
  const apta = calibracion.estado === 'valida' && clasificacion.clase === 'tableta';
  let mensaje = '';
  if (!apta) {
    if (clasificacion.clase === 'telefono') mensaje = `La pantalla del niño no se puede usar en un teléfono. ${clasificacion.motivo} El espacio del adulto sigue disponible.`;
    else if (calibracion.estado === 'zoom') mensaje = calibracion.motivo;
    else mensaje = `Antes de empezar hay que calibrar esta pantalla con una regla o una tarjeta (un minuto). ${calibracion.motivo}`;
  }
  return { apta, mensaje, huella, calibracion, clasificacion };
}
