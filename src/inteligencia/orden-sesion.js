// Fase 3 (lote 3.1, P-12a): orden propuesto para la próxima sesión, intercalando bloques cortos de
// mantenimiento (lo que el motor ve fácil) con los bloques de aprendizaje (lo que está en práctica).
//
// Respaldo: intercalar tareas de mantenimiento con tareas nuevas mejoró la respuesta de niños autistas
// (Charlop et al., 1992, doi:10.1901/jaba.1992.25-795); es práctica común con muchas variantes
// (Bottini y Gillis, 2019, doi:10.1007/s40617-018-0229-9). Esos estudios intercalan ENSAYO A ENSAYO;
// aquí se intercala por BLOQUES, porque intercalar dentro de un bloque cambiaría cómo se arma y se mide
// (decisión F3-01). Los bloques de mantenimiento van en su propia banda, así que el motor los separa
// solo: no inflan el acierto de la banda en práctica.
//
// PROTOTIPO: es una propuesta para leer; no arma ni empieza ninguna sesión, y no se aplica a niños
// reales hasta la revisión de los especialistas.

export const PROPORCIONES = Object.freeze({ '1:1': 1, '1:2': 2, '1:3': 3 }); // mantenimiento : aprendizaje
export const ENSAYOS_MANTENIMIENTO = 4;
export const ESTADO_PROTOTIPO = 'Prototipo pendiente de revisión de especialistas: no se aplica a niños reales.';

// dificultad: la lista p.dificultad del motor ({ actividad, banda, estado }).
export function ordenSesion(dificultad = [], { proporcion = '1:2', objetivosActividades = [] } = {}) {
  const cada = PROPORCIONES[proporcion] ?? 2;
  const enPractica = dificultad.filter((d) => ['adecuada', 'demasiado_dificil'].includes(d.estado));
  const prioritarias = [...enPractica].sort((a, b) => Number(objetivosActividades.includes(b.actividad)) - Number(objetivosActividades.includes(a.actividad)));
  const mantenimiento = dificultad.filter((d) => d.estado === 'demasiado_facil');
  if (!prioritarias.length) return { bloques: [], motivo: 'Ninguna actividad está en práctica todavía: el motor necesita más sesiones para proponer un orden.' };
  const bloques = [];
  let m = 0;
  const mant = () => {
    if (!mantenimiento.length) return;
    const d = mantenimiento[m++ % mantenimiento.length];
    bloques.push({ papel: 'mantenimiento', actividad: d.actividad, banda: d.banda, ensayos: ENSAYOS_MANTENIMIENTO, razon: 'El motor la ve fácil: un bloque corto de algo que ya sale bien.' });
  };
  mant(); // empieza con algo que sale bien
  prioritarias.forEach((d, k) => {
    bloques.push({ papel: 'aprendizaje', actividad: d.actividad, banda: d.banda, ensayos: null, razon: d.estado === 'demasiado_dificil' ? 'En práctica; el motor la ve difícil en esta banda.' : 'En práctica en su banda actual.' });
    if ((k + 1) % cada === 0 && k < prioritarias.length - 1) mant();
  });
  mant(); // y termina con algo que sale bien
  return { bloques, motivo: mantenimiento.length ? '' : 'Todavía no hay actividades que el motor vea fáciles: no hay bloques de mantenimiento para intercalar.' };
}

export function ordenSesionHTML(orden, esc, nombre = (id) => id) {
  return `<section aria-labelledby="ap-orden" data-orden-sesion><h2 id="ap-orden">Orden propuesto para la próxima sesión</h2>
      <p class="nb-tono-aviso orden-aviso" role="note">${esc(ESTADO_PROTOTIPO)}</p>
      <p class="ayuda">Intercala bloques cortos de lo que ya sale bien entre los bloques de lo que se está aprendiendo, y empieza y termina con algo que sale bien. Los bloques de mantenimiento van en su propia banda, así que no cuentan para el acierto de la banda en práctica.</p>
      ${orden.bloques.length ? `<ol class="orden-bloques">${orden.bloques.map((b) => `<li data-papel="${b.papel}"><span class="etiqueta">${b.papel === 'mantenimiento' ? 'Mantenimiento' : 'Aprendizaje'}</span> <strong>${esc(nombre(b.actividad))}</strong> · ${esc(b.banda ?? '')}${b.ensayos ? ` · ${b.ensayos} ensayos` : ''}<br><span class="meta">${esc(b.razon)}</span></li>`).join('')}</ol>` : ''}
      ${orden.motivo ? `<p class="meta">${esc(orden.motivo)}</p>` : ''}
    </section>`;
}
