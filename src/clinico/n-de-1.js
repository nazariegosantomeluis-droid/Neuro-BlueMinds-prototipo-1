// Comparaciones n-de-1 en modo clínico (tanda 11, idea 2 del análisis de novedad). El terapeuta elige
// una pregunta de una lista cerrada; las dos condiciones se alternan al azar entre bloques (diseño de
// tratamientos alternantes, con no más de 2 bloques seguidos de la misma condición) y se entrega la
// diferencia con su intervalo de 95 % y una prueba de aleatorización exacta. Es una comparación de
// condiciones de la tarea, no la prueba de un tratamiento. La fase 2 (V frente a AV, Protocolo 3.3)
// usa el mismo cálculo con el esquema pareado: en cada sesión hay un bloque de cada modalidad y bajo
// la hipótesis nula da lo mismo cuál fue cuál.
//
// Fuera de las sesiones de estudio hasta que el Protocolo lo incluya. La pregunta del nivel de apoyo
// es micro-aleatorización, que el Modelo deja en el nivel C y el Protocolo 3.7 excluye del estudio.
import { rng, seedOf } from '../engine/selector.js';
import { bootstrap } from '../indicadores/estadistica.js';

export const PREGUNTAS = [
  { id: 'foto-pictograma', texto: '¿Responde distinto con fotografía o con pictograma como consigna?', condiciones: ['fotografía', 'pictograma'] },
  { id: 'audio', texto: '¿Responde distinto con o sin la palabra hablada?', condiciones: ['V', 'AV'] },
  { id: 'apoyo', texto: '¿Responde distinto con o sin el nivel de apoyo habitual?', condiciones: ['sin apoyo', 'con apoyo'] },
];
export const MAX_SEGUIDOS = 2;
export const AVISO = 'Comparación de condiciones de la tarea, no prueba de un tratamiento';

const corridaMaxima = (s) => s.reduce((acc, x, i) => { const r = i && x === s[i - 1] ? acc.r + 1 : 1; return { r, max: Math.max(acc.max, r) }; }, { r: 0, max: 0 }).max;

// Todas las secuencias de n bloques (n par) con n/2 de cada condición y no más de max seguidos.
export function secuenciasValidas(n, max = MAX_SEGUIDOS) {
  const out = [];
  const rec = (s, a, b) => {
    if (s.length === n) return out.push(s.slice());
    for (const [c, ok] of [[0, a < n / 2], [1, b < n / 2]]) {
      if (!ok) continue;
      s.push(c);
      if (corridaMaxima(s) <= max) rec(s, a + (c === 0), b + (c === 1));
      s.pop();
    }
  };
  rec([], 0, 0);
  return out;
}

// Plan al azar (semilla fija por niño y pregunta): una de las secuencias válidas, con igual probabilidad.
export function planAlternante(n, semilla, max = MAX_SEGUIDOS) {
  const todas = secuenciasValidas(n, max);
  return todas[Math.floor(rng(seedOf(semilla))() * todas.length)];
}

const media = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const dif = (valores, asignacion) => {
  const a = valores.filter((_, i) => asignacion[i] === 0);
  const b = valores.filter((_, i) => asignacion[i] === 1);
  return media(b) - media(a);
};

// bloques: [{ condicion: 0 | 1, valor }] en orden. esquema: 'alternante' (las secuencias válidas del
// plan) o 'pareado' (bloques consecutivos 2k y 2k + 1 forman una sesión; se intercambian dentro de
// cada par). Devuelve la diferencia (condición 1 menos condición 0), su intervalo de 95 % (bootstrap
// por bloques con semilla fija, como D2) y el valor p exacto de dos colas.
export function comparar(bloques, { esquema = 'alternante', semilla = 'n-de-1', max = MAX_SEGUIDOS } = {}) {
  const valores = bloques.map((b) => b.valor);
  const obs = bloques.map((b) => b.condicion);
  const n0 = obs.filter((c) => c === 0).length;
  if (n0 < 2 || obs.length - n0 < 2) return { disponible: false, motivo: 'Hacen falta al menos 2 bloques de cada condición.' };
  const d = dif(valores, obs);
  let asignaciones;
  if (esquema === 'pareado') {
    const pares = obs.length / 2;
    asignaciones = Array.from({ length: 2 ** pares }, (_, m) => obs.map((c, i) => ((m >> Math.floor(i / 2)) & 1 ? 1 - c : c)));
  } else asignaciones = secuenciasValidas(obs.length, max);
  const tol = 1e-12;
  const extremas = asignaciones.filter((s) => Math.abs(dif(valores, s)) >= Math.abs(d) - tol).length;
  const ic = bootstrap([valores.filter((_, i) => obs[i] === 0), valores.filter((_, i) => obs[i] === 1)], (a, b) => media(b) - media(a), { semilla });
  return { disponible: true, diferencia: d, ic, p: extremas / asignaciones.length, asignaciones: asignaciones.length, bloques: obs.length };
}

// Fase 2 (Protocolo 3.3): por sesión, el valor del bloque V y el del bloque AV, en el orden en que se
// aplicaron. Mismo cálculo con el esquema pareado (AV menos V).
export function compararFase2(sesiones, { semilla = 'fase2' } = {}) {
  const bloques = sesiones.flatMap((s) => s.orden.map((m) => ({ condicion: m === 'AV' ? 1 : 0, valor: s[m] })));
  return comparar(bloques, { esquema: 'pareado', semilla });
}
