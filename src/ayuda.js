// Ayuda y glosario (rediseño R5; revisión de Josesito, 20 de diciembre de 2026: «explicar siempre las
// abreviaturas»). Cada término dice qué es en lenguaje claro y, cuando aplica, qué NO es. Se puede
// buscar escribiendo; desde aquí se repite el recorrido guiado del Inicio.
import { esc } from './html.js';
import { COMO_LEER_CARATULA } from './caratula.js';
import { NOMBRES } from './indicadores/parametros.js';
import { ANTICIPATORIA_MS } from './engine/quality.js';

// [término, nombre completo o abreviatura, explicación]
export const GLOSARIO = Object.freeze([
  [
    'Sesión y actividades',
    [
      ['ACT-01 … ACT-20', 'Actividad', 'Identificador de cada actividad de la tableta. Su ficha describe la tarea, los ítems, las bandas y cómo se registra.'],
      ['Carátula', '', COMO_LEER_CARATULA],
      ['Ensayo', '', 'Una presentación de un estímulo y la respuesta del niño, o su ausencia.'],
      ['Bloque', '', 'Grupo de ensayos de una misma actividad y banda, uno tras otro.'],
      ['B1, B2, B3', 'Bandas', 'Nivel de dificultad del material dentro de una actividad; B1 es el más sencillo. Es una propiedad de los ítems, no un nivel del niño.'],
      ['Escalera de familiarización', '', 'Al empezar con un niño: 10 ensayos por banda, de B1 a B3, que se detiene en la primera banda que no supera. El plan de la sesión dice el total antes de empezar.'],
      ['V', 'Sin voz (solo visual)', 'La consigna se muestra sin audio. Es la modalidad por omisión.'],
      ['AV', 'Audiovisual', 'La tableta además dice la consigna en voz alta.'],
      ['Tarea de referencia', 'Referencia motora (RF-03)', 'Tocar un círculo unas veces al empezar la sesión. Se hace una vez por sesión y mide la velocidad de toque, para separarla del tiempo de decidir.'],
      ['Sonda', 'Ensayo de sonda', 'Ensayo de generalización con retroalimentación neutra: no señala si la respuesta fue correcta.'],
      ['Omisión', 'Sin respuesta', 'El niño no respondió en el tiempo del ensayo. No se cuenta como error en la precisión (A1).'],
      ['Anticipada', 'Respuesta prematura', `Respuesta en menos de ${ANTICIPATORIA_MS} ms (milisegundos): demasiado rápida para haber visto las opciones.`],
      ['Ensayo interrumpido', '', 'Se pausó, se perdió el foco de la pantalla o hubo un fallo técnico. Queda registrado pero no cuenta en los indicadores.'],
    ],
  ],
  [
    'Medición',
    [
      ['TR', 'Tiempo de respuesta', 'Desde que aparecen las opciones hasta el toque, en ms (milisegundos). Responder rápido no es lo mismo que responder bien.'],
      ['ms', 'Milisegundo', 'Una milésima de segundo.'],
      ['Hz', 'Hercio', 'Veces por segundo. La autoprueba mira cuántas veces por segundo se redibuja la pantalla.'],
      ['Calibración', '', 'Medir con una regla o una tarjeta cuántos píxeles tiene un centímetro en esta pantalla, para que los estímulos tengan su tamaño real. Sin calibración no se abre la pantalla del niño.'],
      ['Autoprueba', '', 'Comprobación del reloj, la pantalla y el audio del dispositivo antes de medir tiempos.'],
      ['n', 'Número de observaciones', 'Cuántos ensayos o respuestas sostienen un número. Con n pequeña, el número es poco firme.'],
      ...Object.entries(NOMBRES)
        .filter(([k]) => /^A\d+$/.test(k))
        .map(([k, v]) => {
          const [sigla, ...resto] = v.split(', ');
          return [`${k} · ${sigla}`, resto.join(', '), 'Indicador del panel calculado con los ensayos válidos de la sesión. Describe el desempeño en la tarea; no es un diagnóstico.'];
        }),
    ],
  ],
  [
    'Modelos y estadística',
    [
      ['IC 95 %', 'Intervalo de confianza del 95 %', 'Rango de valores compatibles con los datos. Cuanto más ancho, menos seguro es el número; dos intervalos que se encimen no muestran una diferencia clara.'],
      ['Wilson', 'Intervalo de Wilson', 'Forma de calcular el intervalo de una proporción (aciertos sobre respuestas) que funciona bien con pocas respuestas.'],
      ['BKT', 'Rastreo bayesiano del conocimiento', 'Modelo que estima la probabilidad de que una habilidad esté aprendida en la tarea, a partir de la secuencia de aciertos y errores. Es una estimación con incertidumbre.'],
      ['Bayesiano', '', 'Forma de razonar que combina lo que se suponía antes con los datos nuevos y dice cuánta incertidumbre queda.'],
      ['Mediana', '', 'El valor del medio cuando se ordenan los datos. Se usa en los tiempos porque no la arrastran unos pocos valores extremos.'],
      ['Tendencia', '', 'Si un indicador sube, baja o se mantiene entre sesiones. Es una descripción: no prueba que algo lo haya causado.'],
      ['Retención', '', 'Que el desempeño se mantenga tras 7 días o más sin practicar la habilidad.'],
      ['Generalización', '', 'Que la habilidad aparezca con otro material, otra actividad, otra modalidad u otro contexto.'],
    ],
  ],
  [
    'Espacios, modos y privacidad',
    [
      ['Espacio del terapeuta', '', 'Inscribe niños, prepara y dirige sesiones, revisa datos y modelos. Entra con su PIN.'],
      ['Espacio de la familia', '', 'Solo la participación de su niño y lo que el terapeuta comparte. Entra con otro PIN.'],
      ['Modo demostración', '', 'Para enseñar AutiPal con datos ficticios, como el niño de demostración. No es para niños reales.'],
      ['Modo experto', '', 'Permite elegir actividad, banda y ensayos a mano, sin el plan por fases.'],
      ['Modo de estudio', '', 'Sigue el protocolo de investigación: el motor adaptativo está apagado y la familia solo ve la participación.'],
      ['PIN', 'Número de identificación personal', 'Clave de 8 dígitos o más que abre y cifra los datos de la tableta.'],
    ],
  ],
]);

const normal = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// v6: el recorrido completo de una sesión, con los nombres que llevan los botones.
export const COMO_ES_UNA_SESION = Object.freeze([
  ['Elige al niño.', 'Toca su nombre en Niños. Su página dice qué sigue.'],
  ['Toca «Preparar la sesión».', 'Verás qué va a hacer y cuánto dura. Si la pantalla no está calibrada, primero te lo pide.'],
  ['Dale la tableta.', 'La pantalla del niño no tiene menús. Para pausar, mantén pulsado el botón de la esquina superior derecha.'],
  ['Cierra la sesión.', 'Al terminar, toca dos veces «Para el adulto» y anota cómo participó y si hubo algo que registrar.'],
  ['Mira el avance.', 'En su página, «Avance» muestra lo que respondió. Son mediciones de la tarea, no un diagnóstico.'],
]);

export function ayudaHTML() {
  return `<header class="nb-cabecera nb-cabecera-pagina">
      <h1>Ayuda</h1>
      <div class="acciones"><a class="boton" href="#inicio?recorrido=1" data-repetir-recorrido>Repetir el recorrido guiado</a></div>
    </header>
    <section class="nb-seccion" aria-labelledby="ayuda-sesion">
      <h2 id="ayuda-sesion">Cómo es una sesión</h2>
      <ol class="ayuda-pasos">${COMO_ES_UNA_SESION.map(([t, d]) => `<li><strong>${esc(t)}</strong> ${esc(d)}</li>`).join('')}</ol>
    </section>
    <section class="nb-seccion" aria-labelledby="ayuda-palabras">
      <h2 id="ayuda-palabras">Qué significa cada palabra</h2>
      <label class="ayuda-buscar"><span>Buscar un término</span><input type="search" data-glosario-buscar autocomplete="off" placeholder="Por ejemplo: TR, banda, intervalo"></label>
      <p class="meta" role="status" aria-live="polite" data-glosario-cuenta></p>
      ${GLOSARIO.map(
        ([grupo, terminos]) => `<section class="glosario-grupo" data-glosario-grupo><h2>${esc(grupo)}</h2><dl class="glosario">${terminos
          .map(([t, nombre, texto]) => `<div class="glosario-termino" data-termino="${esc(normal(`${t} ${nombre} ${texto}`))}"><dt>${esc(t)}${nombre ? ` <span class="glosario-nombre">(${esc(nombre)})</span>` : ''}</dt><dd>${esc(texto)}</dd></div>`)
          .join('')}</dl></section>`,
      ).join('')}
    </section>`;
}

export function filtrarGlosario(root, texto) {
  const q = normal(texto.trim());
  let n = 0;
  for (const t of root.querySelectorAll('[data-termino]')) {
    const ve = !q || t.dataset.termino.includes(q);
    t.hidden = !ve;
    if (ve) n += 1;
  }
  for (const g of root.querySelectorAll('[data-glosario-grupo]')) g.hidden = ![...g.querySelectorAll('[data-termino]')].some((t) => !t.hidden);
  return n;
}

export function enlazarAyuda(root) {
  const buscar = root.querySelector('[data-glosario-buscar]');
  const cuenta = root.querySelector('[data-glosario-cuenta]');
  buscar?.addEventListener('input', () => {
    const n = filtrarGlosario(root, buscar.value);
    cuenta.textContent = buscar.value.trim() ? (n ? `${n} ${n === 1 ? 'término' : 'términos'}` : 'Ningún término coincide.') : '';
  });
}
