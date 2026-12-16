// Ficha del dispositivo para las pruebas físicas (fase 4, docs/testing/physical-devices/protocol.md,
// paso P-02). Reúne lo que hay que registrar de cada dispositivo sin escribirlo a mano. Solo describe
// el equipo y el navegador: no lleva personas, niños, PIN ni datos de sesiones. No se envía a ningún
// lado; se copia al portapapeles para pegarla en results.md.
import { hoyLocal } from './fecha-local.js';

const si = (v) => (v === null || v === undefined ? 'desconocido' : v ? 'sí' : 'no');

const CLASE = { tableta: 'tableta', telefono: 'teléfono', desconocido: 'sin confirmar' };
const pantallaNino = (a) => {
  if (!a) return 'desconocido';
  const d = a.clasificacion?.diagonalPulgadas;
  const clase = `${CLASE[a.clasificacion?.clase] ?? 'sin confirmar'}${d ? `, ${String(d).replace('.', ',')}" según la calibración` : ''}`;
  return a.apta ? `disponible (${clase})` : `BLOQUEADA (${clase}; calibración: ${a.calibracion?.estado ?? '?'})`;
};

// Datos que escribe el adulto (DISP-15): Chrome recorta el agente de usuario («Android 10; K») y a veces
// no da el modelo ni el sistema. Texto corto, de una línea; nunca datos de personas.
export const CAMPOS_MANUALES = [
  ['modelo', 'Modelo', 'Por ejemplo: Samsung Galaxy Tab A9+ (SM-X210)'],
  ['sistema', 'Sistema y versión', 'Por ejemplo: Android 14, One UI 6.1'],
  ['navegador', 'Navegador y versión', 'Por ejemplo: Chrome 131'],
];
export const limpiarManual = (v) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 80);
export function leerManual(texto) {
  try {
    const o = JSON.parse(texto || '{}');
    return Object.fromEntries(CAMPOS_MANUALES.map(([k]) => [k, limpiarManual(o?.[k])]));
  } catch {
    return Object.fromEntries(CAMPOS_MANUALES.map(([k]) => [k, '']));
  }
}

// e: lo leído del navegador (leerEntorno). Devuelve el texto de la ficha, una línea por dato.
export function fichaDispositivo(e) {
  const lineas = [
    ['Fecha', e.fecha],
    ['Versión de AutiPal', e.version],
    ['Modelo (anotado a mano)', e.manual?.modelo || 'sin anotar'],
    ['Modelo (según el navegador)', e.modelo || 'no lo da'],
    ['Sistema (anotado a mano)', e.manual?.sistema || 'sin anotar'],
    ['Sistema, versión mayor (según el navegador)', e.sistema || 'no la da'],
    ['Navegador (anotado a mano)', e.manual?.navegador || 'sin anotar'],
    ['Navegador (agente de usuario)', e.ua],
    ['Pantalla en píxeles CSS', `${e.pantalla.ancho} × ${e.pantalla.alto}`],
    ['Escala (devicePixelRatio)', e.escala],
    ['Pantalla en píxeles físicos (aprox.)', `${Math.round(e.pantalla.ancho * e.escala)} × ${Math.round(e.pantalla.alto * e.escala)}`],
    ['Ventana visible', `${e.ventana.ancho} × ${e.ventana.alto}`],
    ['Orientación', e.orientacion],
    ['Píxeles CSS por cm', `${Number(e.cmPx).toFixed(2)} (${e.calibrada ? 'calibrado en este dispositivo' : 'ESTIMADO: calibrar antes de medir estímulos'})`],
    ['Pantalla en cm (con ese valor)', `${(e.ventana.ancho / e.cmPx).toFixed(1)} × ${(e.ventana.alto / e.cmPx).toFixed(1)}`],
    ['Pantalla del niño (DISP-07 y DISP-08)', pantallaNino(e.aptitud)],
    ['Puntero principal', e.tactil ? 'táctil (grueso)' : 'fino (ratón o lápiz)'],
    ['Contexto seguro', si(e.seguro)],
    ['Trabajador de servicio activo', si(e.trabajador)],
    ['Almacenamiento persistente', si(e.persistente)],
    ['Reducir movimiento (sistema)', si(e.reducirMovimiento)],
    ['Tema del sistema', e.oscuro ? 'oscuro' : 'claro'],
    ['Idioma del navegador', e.idioma],
  ];
  return lineas.map(([k, v]) => `- ${k}: ${v}`).join('\n');
}

// Lee el navegador. extra: { version, modelo, sistema, cmPx, calibrada, persistente }.
export async function leerEntorno(extra, w = globalThis) {
  const mm = (q) => Boolean(w.matchMedia?.(q).matches);
  let persistente = extra.persistente ?? null;
  if (persistente === null) {
    try {
      persistente = (await w.navigator?.storage?.persisted?.()) ?? null;
    } catch {
      persistente = null;
    }
  }
  return {
    fecha: hoyLocal(),
    version: extra.version,
    modelo: extra.modelo ?? '',
    sistema: extra.sistema ?? '',
    ua: w.navigator?.userAgent ?? '',
    pantalla: { ancho: w.screen?.width ?? 0, alto: w.screen?.height ?? 0 },
    escala: w.devicePixelRatio ?? 1,
    ventana: { ancho: w.innerWidth ?? 0, alto: w.innerHeight ?? 0 },
    orientacion: mm('(orientation: portrait)') ? 'vertical' : 'horizontal',
    cmPx: extra.cmPx,
    calibrada: Boolean(extra.calibrada),
    aptitud: extra.aptitud ?? null,
    manual: extra.manual ?? null,
    tactil: mm('(pointer: coarse)'),
    seguro: w.isSecureContext ?? null,
    trabajador: Boolean(w.navigator?.serviceWorker?.controller),
    persistente,
    reducirMovimiento: mm('(prefers-reduced-motion: reduce)'),
    oscuro: mm('(prefers-color-scheme: dark)'),
    idioma: w.navigator?.language ?? '',
  };
}
