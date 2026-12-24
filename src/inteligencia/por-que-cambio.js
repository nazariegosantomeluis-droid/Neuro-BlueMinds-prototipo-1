// Síntesis explicable «¿Por qué pudo cambiar?» (copiloto de síntesis, 23 dic 2026).
//
// Cuando la última sesión de una actividad sale claramente distinta de las anteriores, lista lo que
// también fue distinto en esa sesión, con el dato que lo muestra y qué se podría revisar. Todo sale de
// los registros por ensayo (trazable a la sesión), sin IA y sin red.
//
// No dice por qué cambió: dice qué coincidió. Una coincidencia no es una causa, y una sola sesión puede
// variar por el día, el sueño o el entorno. Nunca interpreta emociones, atención ni intención.
import { mediana } from '../indicadores/estadistica.js';
import { LUGARES_SESION, RUIDO_SESION, MOMENTOS_SESION } from './almacen-aprendizaje.js';

export const CAMBIO_MINIMO = 0.15; // 15 puntos de precisión sin apoyo respecto de la mediana anterior
export const SESIONES_PREVIAS = 5;
export const AVISO_COINCIDENCIA = 'Son coincidencias con la sesión en que cambió el resultado, no causas comprobadas. Una sola sesión puede variar por el día, el sueño o el entorno; conviene esperar la siguiente antes de concluir.';

const pct = (x) => `${Math.round(100 * x)} %`;
const prop = (o) => o.aciertosSinApoyo / o.nSinApoyo;
const dias = (a, b) => (a && b ? Math.round((new Date(b) - new Date(a)) / 86400000) : null);

// obs: observaciones de UNA actividad, en orden de sesión.
// contextos: Map sesion_id → contexto registrado por el terapeuta (lote 3.5); opcional.
export function porQueCambio(obs = [], { contextos = new Map() } = {}) {
  const usables = obs.filter((o) => !o.resumida && o.nSinApoyo >= 5);
  if (usables.length < 4) return null;
  const ultima = usables.at(-1);
  const previas = usables.slice(-1 - SESIONES_PREVIAS, -1);
  const antes = mediana(previas.map(prop));
  const ahora = prop(ultima);
  const cambio = ahora - antes;
  if (Math.abs(cambio) < CAMBIO_MINIMO) return { actividad: ultima.actividad, direccion: 'estable', ahora, antes, factores: [] };
  const f = [];
  const comun = (xs) => {
    const c = new Map();
    for (const x of xs) c.set(x, (c.get(x) ?? 0) + 1);
    return [...c].sort((a, b) => b[1] - a[1])[0]?.[0];
  };
  const bandaAntes = comun(previas.map((o) => o.banda));
  if (ultima.banda && bandaAntes && ultima.banda !== bandaAntes)
    f.push({ id: 'banda', tipo: 'observacion', texto: `Cambió la banda: antes ${bandaAntes}, en esta sesión ${ultima.banda}.`, revisar: 'Ver en «Qué tendría que pasar» cuándo el motor sugeriría sostener o volver a la banda anterior.' });
  const om = (o) => (o.ensayos ? o.omisiones / o.ensayos : 0);
  const omAntes = mediana(previas.map(om));
  if (om(ultima) - omAntes >= 0.1)
    f.push({ id: 'omisiones', tipo: 'medido', texto: `Más ensayos sin respuesta: ${pct(om(ultima))} (antes, mediana ${pct(omAntes)}).`, revisar: 'Anotar si hubo distracciones, ruido o cansancio. Sin respuesta no significa que no sepa.' });
  if (ultima.mitades && ultima.mitades.omisionesSegunda - ultima.mitades.omisionesPrimera >= 0.2)
    f.push({ id: 'fatiga', tipo: 'medido', texto: `Las respuestas faltaron sobre todo en la segunda mitad: ${pct(ultima.mitades.omisionesPrimera)} en la primera y ${pct(ultima.mitades.omisionesSegunda)} en la segunda.`, revisar: 'Probar bloques más cortos o una pausa a mitad de la sesión.' });
  const calAntes = mediana(previas.map((o) => o.calidad).filter((c) => c !== null && c !== undefined));
  if (ultima.calidad !== null && ultima.calidad !== undefined && calAntes !== null && calAntes - ultima.calidad >= 0.1)
    f.push({ id: 'calidad', tipo: 'medido', texto: `La calidad del dato bajó: ${ultima.calidad.toFixed(2)} (antes, mediana ${calAntes.toFixed(2)}).`, revisar: 'Revisar la calibración y el entorno de la sesión; con calidad baja la sesión pesa menos.' });
  const apoyo = (o) => (o.n ? o.conApoyo / o.n : 0);
  if (ultima.apoyoMarcado && Math.abs(apoyo(ultima) - mediana(previas.map(apoyo))) >= 0.15)
    f.push({ id: 'apoyo', tipo: 'medido', texto: `Cambió el apoyo marcado: ${pct(apoyo(ultima))} de los ensayos (antes, mediana ${pct(mediana(previas.map(apoyo)))}).`, revisar: 'Comparar solo respuestas sin apoyo; el porcentaje de arriba ya las separa.' });
  const gaps = previas.slice(1).map((o, k) => dias(previas[k].fecha, o.fecha)).filter((d) => d !== null);
  const gap = dias(previas.at(-1)?.fecha, ultima.fecha);
  if (gap !== null && gap >= 7 && (!gaps.length || gap >= 2 * (mediana(gaps) || 1)))
    f.push({ id: 'intervalo', tipo: 'observacion', texto: `Pasaron ${gap} días desde la sesión anterior${gaps.length ? ` (lo habitual, ${mediana(gaps)})` : ''}.`, revisar: 'Puede ser olvido tras el intervalo: la retención se mide en la sesión siguiente.' });
  const rtAntes = mediana(previas.map((o) => o.rtMediana).filter(Number.isFinite));
  if (Number.isFinite(ultima.rtMediana) && rtAntes && ultima.rtMediana >= 1.3 * rtAntes)
    f.push({ id: 'tiempo', tipo: 'medido', texto: `Respondió más despacio: mediana de ${Math.round(ultima.rtMediana)} ms (antes, ${Math.round(rtAntes)} ms).`, revisar: 'La velocidad no decide nada en AutiPal; solo acompaña a lo demás.' });
  const modAntes = comun(previas.flatMap((o) => o.modalidades ?? []));
  if ((ultima.modalidades ?? []).length && modAntes && !ultima.modalidades.includes(modAntes))
    f.push({ id: 'modalidad', tipo: 'observacion', texto: `Cambió la modalidad: antes ${modAntes}, en esta sesión ${ultima.modalidades.join(', ')}.`, revisar: 'Comparar cada modalidad por separado en el panel.' });
  // Contexto registrado por el terapeuta al cerrar (observación con fuente, no medición).
  const cx = contextos.get(ultima.sesion_id);
  if (cx) {
    const previosCx = previas.map((o) => contextos.get(o.sesion_id)).filter(Boolean);
    const habitual = (k) => comun(previosCx.map((c) => c[k]).filter(Boolean));
    const etiquetas = { lugar: LUGARES_SESION, ruido: RUIDO_SESION, momento: MOMENTOS_SESION };
    for (const k of ['lugar', 'momento']) {
      const h = habitual(k);
      if (cx[k] && h && cx[k] !== h) f.push({ id: `contexto-${k}`, tipo: 'observacion', texto: `Fue en otro ${k === 'lugar' ? 'lugar' : 'momento del día'}: ${etiquetas[k][cx[k]]} (lo habitual, ${etiquetas[k][h]}). Lo registró el terapeuta.`, revisar: 'Comparar con la siguiente sesión en las condiciones de siempre.' });
    }
    if (cx.ruido === 'alto' && habitual('ruido') !== 'alto') f.push({ id: 'contexto-ruido', tipo: 'observacion', texto: 'Hubo mucho ruido durante la sesión. Lo registró el terapeuta.', revisar: 'Si se puede, repetir en un lugar más tranquilo antes de concluir.' });
    if (cx.cambiosRutina === 'si') f.push({ id: 'contexto-rutina', tipo: 'observacion', texto: 'La familia contó cambios en la rutina de esos días. Lo registró el terapeuta.', revisar: 'Esperar a que la rutina se estabilice antes de cambiar el plan.' });
  }
  if (ultima.terminadaAntes)
    f.push({ id: 'terminada', tipo: 'observacion', texto: `La sesión terminó antes de tiempo${ultima.motivoTerminacion ? ` (${ultima.motivoTerminacion})` : ''}.`, revisar: 'Con menos ensayos el porcentaje es menos estable.' });
  return { actividad: ultima.actividad, direccion: cambio < 0 ? 'bajo' : 'subio', ahora, antes, sesion: ultima.sesion_id, previas: previas.length, factores: f };
}

export function porQueCambioHTML(lista, esc, nombre = (id) => id) {
  const con = lista.filter((x) => x && x.direccion !== 'estable');
  if (!con.length) return '';
  return `<section aria-labelledby="ap-cambio" data-por-que-cambio><h2 id="ap-cambio">¿Por qué pudo cambiar?</h2>
      <p class="ayuda">${esc(AVISO_COINCIDENCIA)}</p>
      ${con
        .map(
          (x) => `<article class="nb-panel por-que-cambio" data-cambio="${esc(x.direccion)}">
        <h3>${esc(nombre(x.actividad))}: ${x.direccion === 'bajo' ? 'bajó' : 'subió'} de ${pct(x.antes)} a ${pct(x.ahora)} sin apoyo</h3>
        <p class="meta">Sesión ${esc(x.sesion)} comparada con la mediana de las ${x.previas} anteriores.</p>
        ${x.factores.length ? `<ul>${x.factores.map((f) => `<li data-factor="${esc(f.id)}"><strong>${esc(f.texto)}</strong> <span class="etiqueta">${f.tipo === 'medido' ? 'medido' : 'observación'}</span><br><span class="meta">Qué revisar: ${esc(f.revisar)}</span></li>`).join('')}</ul>` : '<p>No hubo nada distinto en los registros de esta sesión (banda, omisiones, calidad, apoyo, intervalo, tiempo ni modalidad). Puede ser la variación de un día.</p>'}
      </article>`,
        )
        .join('')}
    </section>`;
}
