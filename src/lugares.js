// Dónde está cada cosa (v9; docs/design/redesign/v9-una-hoja.md). Lógica pura: no toca el documento.
//
// Dos pantallas son «hojas»: la página de un niño y Ajustes. Lo que se consulta desde ellas se abre en un
// panel al lado, sin salir de la hoja. Cada panel conserva su dirección de siempre (#aprendizaje?…, #panel?…,
// #modelos?nino=…), así que los enlaces viejos, el botón «Atrás» y volver a cargar la página siguen sirviendo.

// Rutas que, con un niño, se abren sobre su hoja.
const DEL_NINO = ['panel', 'aprendizaje', 'modelos', 'clinico'];
// Vistas de #perfil que también van en el panel.
const VISTAS_PERFIL = ['consentimiento', 'historia'];

// → { hoja, panel, codigo?, base } o null si la dirección no es de una hoja. hoja identifica la hoja («nino:X»
// o «ajustes»); base es la dirección de la hoja sola.
export function lugarDe(hash) {
  const [ruta, query = ''] = String(hash ?? '').replace(/^#/, '').split('?');
  const p = new URLSearchParams(query);
  if (ruta === 'ajustes') return { hoja: 'ajustes', panel: p.has('seccion'), base: '#ajustes' };
  const codigo = p.get('nino');
  if (!codigo) return null;
  const base = `#perfil?nino=${encodeURIComponent(codigo)}`;
  if (DEL_NINO.includes(ruta)) return { hoja: `nino:${codigo}`, panel: true, codigo, base };
  if (ruta === 'perfil') return { hoja: `nino:${codigo}`, panel: p.has('sesion') || VISTAS_PERFIL.includes(p.get('vista')), codigo, base };
  return null;
}

// ¿Ir de una dirección a la otra deja la misma hoja debajo? Entonces no hay cambio de pantalla: solo se abre,
// se cambia o se cierra el panel. «#sesiones?sesion=…» se abre sobre la hoja del niño de esa sesión.
export function mismaHoja(desde, hacia) {
  const a = lugarDe(desde);
  if (!a) return false;
  if (a.codigo && /^#sesiones\?sesion=/.test(String(hacia))) return true;
  return lugarDe(hacia)?.hoja === a.hoja;
}

// Cuántos pasos hay desde la hoja hasta el panel abierto, para que «Cerrar» regrese por el mismo camino.
// anterior: { hoja, panel, pasos } de la dirección de antes. 0: se llegó directo al panel (desde el buscador o
// un enlace guardado); entonces cerrar pone la hoja en su lugar.
export function pasosDelPanel(lugar, anterior) {
  if (!lugar?.panel || anterior?.hoja !== lugar.hoja) return 0;
  if (!anterior.panel) return 1;
  return anterior.pasos > 0 ? anterior.pasos + 1 : 0;
}
