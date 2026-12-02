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

export const describirDispositivo = ({ modelo, ua, ancho, alto, escala }) => `modelo ${modelo || 'desconocido'} | ${ua} | ${ancho}x${alto} @${escala}x`;
