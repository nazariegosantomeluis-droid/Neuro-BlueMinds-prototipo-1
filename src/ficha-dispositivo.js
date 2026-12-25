// Ficha del dispositivo para las pruebas físicas (fase 4, docs/testing/physical-devices/protocol.md,
// paso P-02). Reúne lo que hay que registrar de cada dispositivo sin escribirlo a mano. Solo describe
// el equipo y el navegador: no lleva personas, niños, PIN ni datos de sesiones. No se envía a ningún
// lado; se copia al portapapeles para pegarla en results.md.
import { hoyLocal } from './fecha-local.js';
import { esc } from './html.js';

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

// e: lo leído del navegador (leerEntorno). Una sola lista de datos para el texto que se copia y para la
// ficha dibujada: no pueden decir cosas distintas.
function lineasDe(e) {
  return [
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
}

// El texto de la ficha, una línea por dato: es lo que se copia y se pega en results.md.
export const fichaDispositivo = (e) => lineasDe(e).map(([k, v]) => `- ${k}: ${v}`).join('\n');

// ---------- Ficha dibujada (v5) ----------
const GRUPOS = [
  ['Equipo', /^(Modelo|Sistema|Puntero)/],
  ['Pantalla', /^(Pantalla|Escala|Ventana|Orientación|Píxeles)/],
  ['Aplicación y navegador', /./],
];
export function gruposDeFicha(e) {
  const quedan = lineasDe(e);
  return GRUPOS.map(([titulo, patron]) => {
    const datos = quedan.filter(([k]) => patron.test(k));
    for (const d of datos) quedan.splice(quedan.indexOf(d), 1);
    return { titulo, datos };
  });
}

// La pantalla a escala, con sus lados. En centímetros solo si está calibrada; si no, en píxeles CSS: la
// estimación nunca se dibuja como si fuera una medida.
function croquisSVG(e) {
  const { ancho, alto } = e.ventana.ancho > 0 && e.ventana.alto > 0 ? e.ventana : e.pantalla;
  if (!(ancho > 0 && alto > 0)) return '';
  const lado = 120 / Math.max(ancho, alto);
  const [w, h] = [ancho, alto].map((x) => Math.max(24, Math.round(x * lado)));
  const medida = (px) => (e.calibrada ? `${(px / e.cmPx).toFixed(1).replace('.', ',')} cm` : `${px} px`);
  const texto = `Ventana de ${medida(ancho)} por ${medida(alto)}${e.calibrada ? ', con la calibración de este equipo' : ', sin calibrar'}`;
  return `<svg class="nb-croquis" viewBox="0 0 ${w + 78} ${h + 34}" width="${w + 78}" height="${h + 34}" role="img" aria-label="${texto}"><rect class="nb-croquis-marco" x="4" y="4" width="${w}" height="${h}" rx="7"/><path class="nb-croquis-cota" d="M4 ${h + 13}h${w}M4 ${h + 9}v8M${w + 4} ${h + 9}v8M${w + 13} 4v${h}M${w + 9} 4h8M${w + 9} ${h + 4}h8"/><text x="${w / 2 + 4}" y="${h + 30}" text-anchor="middle">${medida(ancho)}</text><text x="${w + 21}" y="${h / 2 + 8}">${medida(alto)}</text></svg>`;
}

export function fichaVisualHTML(e) {
  const nombre = e.manual?.modelo || e.modelo || 'Equipo sin nombre';
  const a = e.aptitud;
  const nino = !a ? ['neutro', 'Pantalla del niño: sin confirmar'] : a.apta ? ['ok', 'Pantalla del niño: disponible'] : ['bloqueo', 'Pantalla del niño: bloqueada'];
  const cal = e.calibrada ? ['ok', `Calibrada: ${Number(e.cmPx).toFixed(1).replace('.', ',')} px por cm`] : ['atencion', 'Sin calibrar'];
  const tono = ([t, x]) => `<li class="nb-tono" data-tono="${t}">${esc(x)}</li>`;
  return `<div class="nb-equipo">
      <div class="nb-equipo-cabeza">
        ${croquisSVG(e)}
        <div><p class="nb-equipo-nombre">${esc(nombre)}</p><ul class="nb-tonos">${tono(cal)}${tono(nino)}</ul>${e.calibrada ? '' : '<p class="meta"><a href="#calibracion">Calibrar la pantalla</a> con una regla o una tarjeta.</p>'}</div>
      </div>
      <div class="nb-equipo-grupos">${gruposDeFicha(e)
        .map((g) => `<section><h4>${g.titulo}</h4><dl>${g.datos.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`)
        .join('')}</div>
    </div>`;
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
