// Lo que el inicio muestra cuando el participante es un niño inscrito: la sesión completa que
// corresponde a su modo de fase (fases.js). El adulto no elige actividad, banda ni modalidad.
import { esc } from './html.js';
import { selectorTemaHTML, TEMA_GENERAL } from './temas.js';
import { planDeSesion, bloqueFase2 } from './fases.js';
import { modoDe, esNinoDemo } from './ninos.js';

export const NOMBRE_MODO = { familiarizacion: 'Familiarización', fase1: 'Fase 1: medición estable', fase2: 'Fase 2: comparación de modalidades', fase3: 'Fase 3: uso con apoyo', cierre: 'Cierre' };
const MODALIDAD = { V: 'sin voz (V)', AV: 'con voz (AV)', mixta: 'con voz y sin voz mezcladas (AV y V)' };

// historial: modalidades que abrieron las sesiones de fase 2 anteriores del niño.
// DISP-25: cuántos ensayos tiene la sesión. La escalera se detiene en la primera banda no aprobada, así
// que su máximo es el número de bandas por los ensayos de cada una.
export function totalDeEnsayos(bloques) {
  let fijos = 0;
  let maximo = 0;
  for (const b of bloques) {
    if (b.tipo === 'escalera') maximo += b.bandas.length * b.ensayosPorBanda;
    else fijos += b.ensayos ?? 0;
  }
  return { fijos, maximo };
}
const totalTexto = (bloques) => {
  const { fijos, maximo } = totalDeEnsayos(bloques);
  if (!maximo) return `${fijos} ensayos`;
  const minimo = bloques.filter((b) => b.tipo === 'escalera').reduce((x, b) => x + b.ensayosPorBanda, 0); // cada escalera hace al menos su primera banda
  return `entre ${fijos + minimo} y ${fijos + maximo} ensayos (la escalera se detiene en la primera banda no aprobada)`;
};

export function planNinoHTML({ nino, config, fichas, historial = [], temas = null, tema = TEMA_GENERAL }) {
  const modo = modoDe(nino);
  const fase2 = modo === 'fase2' ? { version: fichas[config.fase2.actividad]?.fase2?.version ?? 'protocolo', numero: historial.length + 1, primera: 'V' } : null;
  let plan;
  try {
    plan = planDeSesion({ modo, fichas, config, bandasNino: nino.bandas ?? {}, fase2 });
  } catch (e) {
    return `<p class="mensaje">${esc(e.message)}</p>`;
  }
  const bloques = plan.filter((p) => p.tipo === 'bloque' || p.tipo === 'escalera');
  const linea = (b) =>
    b.tipo === 'escalera'
      ? `${esc(b.actividad)} ${esc(fichas[b.actividad].nombre)}: desde ${esc(b.bandas[0])}, ${b.ensayosPorBanda} ensayos por banda, ${MODALIDAD[b.modalidad]}; sube con ${b.aciertosParaSubir} aciertos o más de ${b.ensayosPorBanda} y se detiene en la primera banda no aprobada`
      : fase2 && b.actividad === config.fase2.actividad && b.modalidad !== 'mixta'
      ? `${esc(b.actividad)} ${esc(fichas[b.actividad].nombre)}: banda ${esc(b.banda)}, ${b.ensayos} ensayos en una modalidad (mitad ${esc(b.mitad)})`
      : `${esc(b.actividad)} ${esc(fichas[b.actividad].nombre)}: banda ${esc(b.banda)}, ${MODALIDAD[b.modalidad]}, ${b.ensayos} ensayos`;
  const notaFase2 = fase2
    ? `<p class="ayuda">Sesión ${fase2.numero} de la fase 2 (bloque ${bloqueFase2(fase2.numero, config.fase2.sesionesPorBloque)} del análisis), versión «${esc(fase2.version)}». La modalidad que abre se sortea al empezar, sin que una abra más de ${config.fase2.maxSeguidasMismaModalidad} sesiones seguidas.</p>`
    : '';
  return `
    <div class="plan-nino-cuerpo">
      <p><strong>Sesión completa</strong> · ${esc(NOMBRE_MODO[modo])}</p>
      <ol class="plan-pasos">
        <li>Rutina de inicio y referencia motora: un círculo aparece y el niño lo toca, una vez por sesión. Mide la rapidez del toque para no confundirla con la rapidez de comprensión.</li>
        ${bloques.map((b) => `<li>${linea(b)}</li>`).join('')}
        <li>Rutina de cierre y registros del terapeuta</li>
      </ol>
      <p class="plan-total" data-plan-total><strong>En total: ${totalTexto(bloques)}.</strong> Durante la sesión, el menú del terapeuta dice en qué ensayo va cada bloque.</p>
      ${notaFase2}
      ${
        config.modos[modo]?.escalera
          ? `<p class="ayuda">La plataforma propone como banda inicial de la fase 1 la última banda aprobada (${esc(fichas[config.modos[modo].escalera.actividades[0]]?.bandas[0].id ?? 'B1')} si no aprueba ninguna); al cerrar la confirmas o la cambias con un motivo (decisión R6).</p>`
          : ''
      }
      ${selectorTemaHTML(temas, tema, esc, { soloGeneral: !esNinoDemo(nino) })}
      <p class="ayuda">El modo de fase y la banda los fija el investigador en <a href="#ninos">Niños inscritos</a>. Entre actividades hay una transición de ${config.transicionMs / 1000} s; a los ${config.limiteMinutos} minutos no empieza otro bloque.</p>
    </div>`;
}
