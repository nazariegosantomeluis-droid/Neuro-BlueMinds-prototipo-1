// Cuándo se puede abrir la pausa guiada (ACT-17). En el modo de estudio: solo en una sesión en modo
// experto y nunca durante un bloque del piloto (el Catálogo 7.1 la ofrece fuera del piloto). Fuera
// del modo de estudio (tanda 15): en cualquier sesión, salvo durante un bloque de una actividad del
// piloto en una sesión del estudio.
import { esPiloto } from './catalogo.js';

export const PAUSA_SOLO_EXPERTO =
  'La pausa guiada (ACT-17) solo se abre en una sesión en modo experto, y nunca durante una sesión del piloto ni en un bloque de una actividad del piloto.';

// sesion: la sesión en curso (o null). ficha: la del bloque en curso, si hay uno.
export function pausaGuiadaPermitida({ sesion = null, ficha = null, estudio = true } = {}) {
  if (!sesion) return false;
  if (!estudio) return true;
  if (!sesion.experto) return false;
  return !(ficha && esPiloto(ficha.id));
}
