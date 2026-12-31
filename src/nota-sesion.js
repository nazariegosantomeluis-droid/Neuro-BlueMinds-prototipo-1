// Borrador de la nota de la sesión (v8; docs/design/redesign/v8-apoyo-a-la-decision.md).
//
// Lo escribe la tableta con reglas, sin IA y sin internet, solo con lo que quedó registrado. No interpreta:
// si algo no se registró, no aparece en el texto y se dice aparte, en «Falta». El terapeuta lo corrige, le
// agrega lo que observó y lo copia a su expediente. AutiPal no guarda ese texto: puede llevar nombres (RNF-07).
//
// resultados: false en las fases en que el terapeuta no ve los indicadores (R16): solo cuenta los ensayos.
import { esc } from './html.js';
import { utilizable } from './indicadores/nucleo.js';
import { enLlano, enLista } from './llano.js';

const cuantos = (n, una, varias) => `${n} ${n === 1 ? una : varias}`;
const minutos = (ms) => {
  const m = Math.round(ms / 60000);
  return m < 1 ? 'menos de un minuto' : cuantos(m, 'minuto', 'minutos');
};
const conApoyo = (r) => Boolean(r.apoyo) && r.apoyo !== 'ninguno';
const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const hora = (d) => d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });

// decisiones: las que se tomaron sobre las propuestas desde que empezó la sesión.
export function notaDeSesion({ sesion, ensayos = [], fichas = {}, decisiones = [], resultados = true }) {
  const nombres = Object.fromEntries(Object.values(fichas).map((f) => [f.id, f.nombre]));
  const nombre = (id) => (nombres[id] ? `«${nombres[id]}»` : id);
  const lineas = [];
  const falta = [];

  const inicio = new Date(sesion.inicio);
  if (Number.isFinite(inicio.getTime())) {
    const fin = sesion.fin ? new Date(sesion.fin) : null;
    lineas.push(`Sesión del ${inicio.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}${fin && fin > inicio ? `, de ${hora(inicio)} a ${hora(fin)}` : `, ${hora(inicio)}`}.`);
  }

  // Una actividad puede ocupar varios bloques: se cuenta junta, en el orden en que empezó.
  const porActividad = new Map();
  for (const r of ensayos) porActividad.set(r.actividad, [...(porActividad.get(r.actividad) ?? []), r]);
  if (porActividad.size) lineas.push(`Trabajo en tableta: ${enLista([...porActividad].map(([id, rs]) => `${nombre(id)} (${cuantos(rs.length, 'ensayo', 'ensayos')})`))}.`);
  else falta.push('La sesión no tiene ensayos guardados.');

  if (resultados)
    for (const [id, rs] of porActividad) {
      const validos = rs.filter(utilizable);
      const respuestas = validos.filter((r) => !r.omision && typeof r.acierto === 'boolean');
      const solas = respuestas.filter((r) => !conApoyo(r));
      const sin = validos.filter((r) => r.omision).length;
      const fuera = rs.length - validos.length;
      const bandas = [...new Set(rs.map((r) => r.banda).filter(Boolean))];
      const partes = [
        solas.length ? `${cuantos(solas.filter((r) => r.acierto).length, 'acierto', 'aciertos')} sin apoyo en ${cuantos(solas.length, 'respuesta', 'respuestas')}` : '',
        respuestas.length > solas.length ? `${cuantos(respuestas.length - solas.length, 'respuesta', 'respuestas')} con apoyo` : '',
        sin ? `${cuantos(sin, 'ensayo', 'ensayos')} sin respuesta` : '',
        fuera ? `${cuantos(fuera, 'ensayo', 'ensayos')} sin contar por pausa o falla técnica` : '',
      ].filter(Boolean);
      if (partes.length) lineas.push(`En ${nombre(id)}${bandas.length ? `, ${bandas.length === 1 ? 'banda' : 'bandas'} ${enLista(bandas)}` : ''}: ${partes.join('; ')}.`);
    }

  const cambios = (sesion.adaptacion_propuestas ?? []).filter((p) => p.ejecutada && p.banda_propuesta && p.banda_propuesta !== p.banda_actual);
  if (resultados && cambios.length) lineas.push(`Cambios de banda durante la sesión: ${enLista(cambios.map((p) => `de ${p.banda_actual} a ${p.banda_propuesta} en ${nombre(p.actividad)}`))}.`);

  const niveles = (sesion.nivel_apoyo ?? []).filter((n) => n.nivel);
  const bloques = [...new Set(ensayos.map((r) => r.bloque))];
  if (niveles.length) {
    const distintos = [...new Set(niveles.map((n) => n.nivel))];
    lineas.push(distintos.length === 1 && niveles.length >= bloques.length ? `Nivel de apoyo: ${distintos[0]}.` : `Nivel de apoyo: ${enLista(niveles.map((n) => `${n.nivel} en el bloque ${n.bloque}`))}.`);
  }
  const sinNivel = bloques.filter((b) => !niveles.some((n) => n.bloque === b));
  if (sinNivel.length) falta.push(`El nivel de apoyo ${sinNivel.length === bloques.length ? 'de la sesión' : `del bloque ${enLista(sinNivel.map(String))}`}.`);

  if (Number.isFinite(sesion.participacion)) lineas.push(`Participación: ${sesion.participacion} de 6.`);
  else falta.push('La participación.');

  const pausas = sesion.pausas ?? [];
  if (pausas.length) lineas.push(`${cuantos(pausas.length, 'pausa', 'pausas')}, ${minutos(pausas.reduce((t, p) => t + (p.duracion_ms ?? 0), 0))} en total.`);
  const episodios = (sesion.episodios_confirmados ?? []).filter((e) => e.confirmado).length + (sesion.episodios_no_marcados ?? 0);
  if (episodios) lineas.push(`${cuantos(episodios, 'episodio', 'episodios')} de desregulación.`);
  const eventos = (sesion.eventos_adversos ?? []).length;
  if (eventos) lineas.push(`${cuantos(eventos, 'evento adverso registrado', 'eventos adversos registrados')}.`);
  if (sesion.terminada_antes) {
    lineas.push(`Terminó antes de lo planeado${sesion.motivo_terminacion ? `: ${minuscula(sesion.motivo_terminacion)}` : ''}.`);
    if (!sesion.motivo_terminacion) falta.push('Por qué terminó antes.');
  }

  const desde = inicio.getTime();
  const VERBO = { aceptada: 'de acuerdo', modificada: 'con cambios', rechazada: 'no por ahora' };
  for (const d of resultados ? decisiones.filter((x) => !(x.fecha < desde)) : []) lineas.push(`Propuesta revisada (${VERBO[d.decision]}): ${minuscula(enLlano(d.recomendacion?.que ?? '', nombres)).replace(/\.$/, '')}.${d.modificacion ? ` Cambio: ${d.modificacion.replace(/\.$/, '')}.` : ''}`);

  return { lineas, falta, texto: `${lineas.join('\n')}\n\nLo que observé:\n` };
}

export function notaHTML(nota, { id }) {
  return `<div class="nb-nota" data-nota="${esc(id)}">
    <label class="campo">Borrador para corregir<textarea rows="${Math.min(16, nota.lineas.length + 6)}" data-nota-texto spellcheck="true" lang="es-MX">${esc(nota.texto)}</textarea></label>
    ${nota.falta.length ? `<div class="nb-nota-falta"><p>No quedó registrado:</p><ul>${nota.falta.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}
    <div class="acciones"><button type="button" class="primario" data-nota-copiar>Copiar la nota</button><button type="button" data-nota-descargar>Descargar</button></div>
    <p class="meta">La escribió la tableta con lo registrado, sin IA. Aquí no se guarda: cópiala a tu expediente.</p>
    <p class="meta" role="status" data-nota-estado></p>
  </div>`;
}

export function enlazarNota(raiz, { descargar = () => {}, auditar = () => {}, portapapeles = globalThis.navigator?.clipboard } = {}) {
  for (const caja of raiz.querySelectorAll('[data-nota]')) {
    const texto = caja.querySelector('[data-nota-texto]');
    const estado = caja.querySelector('[data-nota-estado]');
    const id = caja.dataset.nota;
    caja.querySelector('[data-nota-copiar]').addEventListener('click', async () => {
      try {
        await portapapeles.writeText(texto.value);
        estado.textContent = 'Nota copiada.';
        auditar('nota_sesion', { sesion: id, accion: 'copiar' });
      } catch {
        // Sin permiso para copiar: queda seleccionada para copiarla a mano.
        texto.focus();
        texto.select();
        estado.textContent = 'No se pudo copiar. El texto quedó seleccionado: cópialo desde ahí.';
      }
    });
    caja.querySelector('[data-nota-descargar]').addEventListener('click', () => {
      descargar(`nota-${id}.txt`, texto.value, 'text/plain;charset=utf-8');
      estado.textContent = 'Nota descargada.';
      auditar('nota_sesion', { sesion: id, accion: 'descargar' });
    });
  }
}
