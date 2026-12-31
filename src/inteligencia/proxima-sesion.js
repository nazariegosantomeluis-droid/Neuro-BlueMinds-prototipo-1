// «Para la próxima sesión» (v8): la propuesta del motor aparece donde se decide, en la página del niño, y de
// una en una. Es la misma propuesta, con las mismas reglas y el mismo registro que en «Sugerencias»: aquí solo
// se elige cuál se ve primero. Las que preparan el expediente (objetivos y contexto) no son de la próxima
// sesión; esas siguen en «Lo siguiente en su trabajo».
import { esc } from '../html.js';
import { recomendacionHTML, enlazarDecisiones, conRespuestas, PREPARAN_EXPEDIENTE } from './aprendizaje-pantalla.js';

// Respeta el orden del motor. Si no queda ninguna recomendación, la primera oportunidad de aprendizaje.
export function propuestasDeSesion(analisis) {
  const porDecidir = (xs) => (xs ?? []).filter((x) => !x.decidida);
  const recs = porDecidir(analisis?.recomendaciones).filter((x) => !PREPARAN_EXPEDIENTE.includes(x.regla));
  return recs.length ? recs : porDecidir(analisis?.oportunidades?.alternativas).slice(0, 1);
}

// decidida: { rec, decision } recién registrada; se queda a la vista con lo que sigue.
export function proximaHTML({ analisis, codigo, nombres = {}, decidida = null }) {
  const quedan = propuestasDeSesion(analisis);
  const rec = decidida?.rec ?? quedan[0];
  if (!rec) return '';
  const otras = decidida ? quedan.length : quedan.length - 1;
  return `<section class="nb-proxima" aria-labelledby="proxima-titulo" data-proxima>
    <h2 id="proxima-titulo" tabindex="-1">Para la próxima sesión</h2>
    ${recomendacionHTML(rec, { decision: decidida?.decision ?? null, nombres, codigo, conOrigen: conRespuestas(rec, analisis.perfil) })}
    ${otras > 0 ? (decidida ? `<button type="button" class="nb-enlace" data-proxima-siguiente>Ver la siguiente propuesta</button>` : `<a class="nb-enlace" href="#aprendizaje?nino=${esc(encodeURIComponent(codigo))}&vista=recomendaciones">${otras === 1 ? 'Hay otra propuesta' : `Hay otras ${otras} propuestas`}</a>`) : ''}
  </section>`;
}

// analizar() se vuelve a llamar después de decidir, para que la siguiente propuesta tome en cuenta la decisión.
export function enlazarProxima(caja, { analizar, codigo, nombres, storage, persona, auditar, preparar, enlazarOrigen = () => {}, ahora }) {
  const pintar = (decidida = null, enfocar = false) => {
    const analisis = analizar();
    caja.innerHTML = proximaHTML({ analisis, codigo, nombres, decidida });
    const recs = [...analisis.recomendaciones, ...(analisis.oportunidades?.alternativas ?? [])];
    enlazarDecisiones(caja, { recomendaciones: recs, codigo, storage, persona, auditar, ahora, alGuardar: (d) => pintar({ rec: recs.find((x) => x.id === d.recomendacion.id), decision: d }, true) });
    caja.querySelector('[data-proxima-siguiente]')?.addEventListener('click', () => pintar(null, true));
    for (const b of caja.querySelectorAll('[data-preparar]'))
      b.addEventListener('click', () => {
        const [actividad, banda] = b.dataset.preparar.split('|');
        preparar({ participante: codigo, actividad, banda });
      });
    enlazarOrigen(caja, analisis);
    if (enfocar) caja.querySelector('#proxima-titulo')?.focus();
  };
  pintar();
}
