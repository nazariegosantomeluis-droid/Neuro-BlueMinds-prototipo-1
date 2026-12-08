// Descripción del dispositivo para el registro (Arquitectura 4.3, punto 5: modelo de la tableta en
// cada sesión; revisión integral, TIE-04). Chrome para Android ya no trae el modelo en
// navigator.userAgent («Android 10; K»); se pide a navigator.userAgentData.

export async function modeloDelDispositivo(nav = globalThis.navigator) {
  try {
    const v = await nav?.userAgentData?.getHighEntropyValues?.(['model']);
    return v?.model ?? '';
  } catch {
    return '';
  }
}

// Versión mayor del sistema (Android 13 → «13»). El userAgent de Chrome la deja fija en «10»; la
// verdadera está en userAgentData (platformVersion). Un cambio de versión mayor obliga a repetir la
// medición de la latencia (Arquitectura 5.3). '' si el navegador no la da.
export async function sistemaDelDispositivo(nav = globalThis.navigator) {
  try {
    const v = await nav?.userAgentData?.getHighEntropyValues?.(['platformVersion']);
    return String(v?.platformVersion ?? '').split('.')[0];
  } catch {
    return '';
  }
}

export const describirDispositivo = ({ modelo, ua, ancho, alto, escala }) => `modelo ${modelo || 'desconocido'} | ${ua} | ${ancho}x${alto} @${escala}x`;

// La tableta, sin el navegador: modelo y pantalla de la descripción (tanda 13). Si el navegador se
// actualiza, la tableta sigue siendo la misma; si cambia el modelo o la pantalla, es otra.
export function tabletaDe(descripcion) {
  const partes = String(descripcion ?? '').split(' | ');
  return partes.length >= 3 ? `${partes[0]} | ${partes.at(-1)}` : String(descripcion ?? '');
}
