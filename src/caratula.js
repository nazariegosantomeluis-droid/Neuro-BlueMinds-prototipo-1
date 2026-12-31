// Carátula de una sesión (v7, docs/design/redesign/v7-caratula.md). Lógica pura y HTML, sin DOM salvo en
// enlazarSerie. La carátula dibuja lo que ya está en el registro: una marca por ensayo, en el orden en que
// ocurrieron, como las marcas de un reloj. El largo es el tiempo de respuesta; la forma dice si acertó,
// si dio otra respuesta (marca partida, además de su color) o si no respondió (marca corta).
//
// No calcula ningún indicador nuevo: usa los mismos filtros que los indicadores de la sesión (utilizable y
// rtDe) y el mismo intervalo de Wilson. No es un puntaje. En el modo de estudio, y en las fases en que el
// terapeuta no ve indicadores (decisión R16), la carátula es neutra: todas las marcas son iguales.
import { esc } from './html.js';
import { utilizable, rtDe } from './indicadores/nucleo.js';
import { wilson } from './indicadores/estadistica.js';

// Radio interior y exterior del dibujo, y el tiempo con el que una marca llega al borde.
export const RADIO = Object.freeze({ dentro: 150, fuera: 298 });
export const TOPE_MS = 3000;
const VACIA = 60;

const respondio = (r) => !r.omision && r.opcion_elegida !== null && r.opcion_elegida !== undefined;

// Una marca por ensayo que entra en los indicadores de la sesión.
export function marcasDe(ensayos = []) {
  return ensayos.filter(utilizable).map((r) => {
    const tipo = !respondio(r) ? 'sin' : r.acierto ? 'acierto' : 'otra';
    const ms = Number(rtDe(r));
    return { tipo, ms: tipo !== 'sin' && Number.isFinite(ms) && ms > 0 ? ms : null, actividad: r.actividad ?? null };
  });
}

// Conteo de una sesión, con sus dos números: aciertos y respuestas.
export function conteoDe(ensayos = []) {
  const m = marcasDe(ensayos);
  return { aciertos: m.filter((x) => x.tipo === 'acierto').length, respuestas: m.filter((x) => x.tipo !== 'sin').length, ensayos: m.length };
}
// Cómo se lee, en una frase (página del niño y Ayuda).
export const COMO_LEER_CARATULA = `Cada marca es un ensayo, en el orden en que pasó. El largo es el tiempo que tardó en responder, hasta ${TOPE_MS / 1000} segundos. Blanca y entera: acertó. Ámbar y partida: dio otra respuesta. Muy corta: no respondió. El hueco separa una actividad de otra. No es una calificación.`;
export const textoConteo = ({ aciertos, respuestas }) => `${aciertos} ${aciertos === 1 ? 'acierto' : 'aciertos'} en ${respuestas} ${respuestas === 1 ? 'respuesta' : 'respuestas'}`;

// Los trazos del dibujo. Entre una actividad y la siguiente queda un hueco. neutra: sin resultados.
export function trazosDe(marcas = [], { neutra = false } = {}) {
  const t = { vacia: '', acierto: '', otra: '', sin: '', neutra: '', ancho: 7 };
  const { dentro, fuera } = RADIO;
  const cortes = neutra ? 0 : marcas.filter((m, i) => i && m.actividad !== marcas[i - 1].actividad).length;
  const lugares = marcas.length ? marcas.length + (cortes ? 2 * (cortes + 1) : 0) : VACIA;
  const linea = (lugar, a, b) => {
    const g = ((lugar + 0.5) / lugares) * 2 * Math.PI - Math.PI / 2;
    const [c, s] = [Math.cos(g), Math.sin(g)];
    return `M${(c * a).toFixed(1)} ${(s * a).toFixed(1)}L${(c * b).toFixed(1)} ${(s * b).toFixed(1)}`;
  };
  t.ancho = Math.min(7, Math.max(2, Number((((2 * Math.PI * dentro) / lugares) * 0.45).toFixed(1))));
  if (!marcas.length) {
    for (let i = 0; i < VACIA; i++) t.vacia += linea(i, dentro, dentro + 16);
    return t;
  }
  let lugar = cortes ? 1 : 0;
  marcas.forEach((m, i) => {
    if (cortes && i && m.actividad !== marcas[i - 1].actividad) lugar += 2;
    if (neutra) t.neutra += linea(lugar, dentro, dentro + 44);
    else if (m.tipo === 'sin') t.sin += linea(lugar, dentro, dentro + 12);
    else {
      const punta = dentro + 26 + Math.min(1, (m.ms ?? 0) / TOPE_MS) * (fuera - dentro - 26);
      // Otra respuesta: la marca va partida, para no depender del color.
      if (m.tipo === 'otra') t.otra += linea(lugar, dentro, dentro + 9) + linea(lugar, dentro + 18, punta);
      else t.acierto += linea(lugar, dentro, punta);
    }
    lugar += 1;
  });
  return t;
}

// El dibujo completo, con la figura del niño al centro si se da (figuraHTML ya viene escapada). Sin
// etiqueta es decorativo: el texto de al lado ya dice lo mismo.
export function caratulaHTML({ marcas = [], neutra = false, etiqueta = '', figuraHTML = '' } = {}) {
  const t = trazosDe(marcas, { neutra });
  const trazo = (id, d, ancho = t.ancho) => (d ? `<path class="c-${id}" d="${d}" stroke-width="${ancho}"/>` : '');
  return `<span class="nb-caratula" data-caratula><svg class="nb-caratula-marcas" data-viaja="caratula" viewBox="-300 -300 600 600" ${etiqueta ? `role="img" aria-label="${esc(etiqueta)}"` : 'aria-hidden="true"'} focusable="false"><g data-gira>${trazo('vacia', t.vacia)}${trazo('neutra', t.neutra)}${trazo('acierto', t.acierto)}${trazo('otra', t.otra)}${trazo('sin', t.sin, 3)}</g></svg>${figuraHTML ? `<span class="nb-caratula-figura" data-viaja="figura">${figuraHTML}</span>` : ''}</span>`;
}

// ---------- Tira de ensayos ----------
// La misma información en línea recta, para leerla y comparar: el tiempo va de izquierda a derecha, un ensayo
// por marca, y la altura es lo que tardó en responder. Las mismas tres marcas que la carátula.
export function tiraHTML(ensayos = [], { neutra = false, leyenda = true } = {}) {
  const marcas = marcasDe(ensayos);
  if (!marcas.length) return '';
  const [PASO, ALTO] = [8, 56];
  const ancho = marcas.length * PASO;
  const t = { acierto: '', otra: '', sin: '', neutra: '' };
  const linea = (x, a, b) => `M${x} ${(ALTO - a).toFixed(1)}V${(ALTO - b).toFixed(1)}`;
  marcas.forEach((m, i) => {
    const x = i * PASO + PASO / 2;
    const alto = 14 + Math.min(1, (m.ms ?? 0) / TOPE_MS) * (ALTO - 18);
    if (neutra) t.neutra += linea(x, 3, 22);
    else if (m.tipo === 'sin') t.sin += linea(x, 3, 5);
    else if (m.tipo === 'otra') t.otra += linea(x, 3, 7) + linea(x, 13, alto);
    else t.acierto += linea(x, 3, alto);
  });
  const c = conteoDe(ensayos);
  const nombre = neutra ? `${marcas.length} ensayos en orden` : `${marcas.length} ensayos en orden: ${textoConteo(c)}`;
  return `<figure class="nb-tira"><svg viewBox="0 0 ${ancho} ${ALTO}" style="--ensayos:${marcas.length}" role="img" aria-label="${esc(nombre)}" focusable="false">${Object.entries(t).map(([k, d]) => (d ? `<path class="t-${k}" d="${d}"/>` : '')).join('')}</svg>${neutra || !leyenda ? '' : '<figcaption>Un ensayo por marca, en orden. Más alta: tardó más. Partida: otra respuesta. Punto: sin respuesta.</figcaption>'}</figure>`;
}

// ---------- Aciertos por sesión ----------
// sesiones: [{ id, numero, fecha, aciertos, respuestas }] en orden. Un punto por sesión con respuestas y su
// intervalo del 95 %. Tocar un punto muestra la carátula de esa sesión. Junta todas las actividades: por eso
// el texto manda a «Avance» para comparar una misma actividad.
export const MAXIMO_SERIE = 14;
// enlace(id): si se da, cada punto abre su sesión en vez de cambiar la carátula.
export function serieHTML(sesiones = [], { actual = null, enlace = null, titulo = 'Aciertos por sesión' } = {}) {
  const con = sesiones.filter((s) => s.respuestas > 0).slice(-MAXIMO_SERIE);
  if (!con.length) return '';
  const pct = (x) => (100 * x).toFixed(1);
  return `<div class="nb-aciertos" data-serie role="group" aria-label="${esc(titulo)}">
      <div class="nb-aciertos-eje" aria-hidden="true"><span>100 %</span><span>50</span><span>0</span></div>
      <ol data-traza>${con
        .map((s) => {
          const [a, b] = wilson(s.aciertos, s.respuestas);
          const [abre, cierra] = enlace ? [`a href="${esc(enlace(s.id))}"`, 'a'] : [`button type="button" data-ver-caratula="${esc(s.id)}" aria-pressed="${s.id === actual}"`, 'button'];
          return `<li><${abre} aria-label="Sesión ${s.numero}: ${textoConteo(s)}" style="--p:${pct(s.aciertos / s.respuestas)};--a:${pct(a)};--b:${pct(b)}"><span class="nb-aciertos-zona" aria-hidden="true"><span class="nb-aciertos-rango"></span><span class="nb-aciertos-punto"></span></span><span class="nb-aciertos-numero" aria-hidden="true">${s.numero}</span></${cierra}></li>`;
        })
        .join('')}</ol>
    </div>`;
}

// Cambia la carátula y su texto al tocar una sesión. caratulas: Map(id → { html, pie }). girar: animación.
export function enlazarSerie(raiz, { caratulas, girar = () => {} }) {
  const pie = raiz.querySelector('[data-caratula-pie]');
  const abrir = raiz.querySelector('[data-abrir-sesion]');
  for (const b of raiz.querySelectorAll('[data-ver-caratula]')) {
    b.addEventListener('click', () => {
      const c = caratulas.get(b.dataset.verCaratula);
      const vieja = raiz.querySelector('[data-caratula]');
      if (!c || !vieja) return;
      for (const x of raiz.querySelectorAll('[data-ver-caratula]')) x.setAttribute('aria-pressed', String(x === b));
      vieja.outerHTML = c.html;
      if (pie) pie.textContent = c.pie;
      if (abrir) {
        abrir.href = `#sesiones?sesion=${encodeURIComponent(b.dataset.verCaratula)}`;
        abrir.textContent = `Abrir la ${c.nombre}`;
      }
      girar(raiz.querySelector('[data-caratula] [data-gira]'));
    });
  }
}
