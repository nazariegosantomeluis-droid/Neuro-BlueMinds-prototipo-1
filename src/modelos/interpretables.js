// Modelos interpretables del panel del niño (rediseño R6; revisión del 20 de diciembre de 2026: «más
// modelos interpretables y matemáticos»). Lógica pura, sin DOM. Ambos son descriptivos (uso
// 'descriptivo' en el registro): nunca alimentan una recomendación (regla R7) y dicen su supuesto.
//
// MOD-30 · Estimación con préstamo entre actividades (Beta–Binomial empírico, dentro del niño).
//   Con pocas respuestas, el porcentaje bruto de una actividad salta mucho (3 de 4 = 75 %). El modelo
//   supone que las actividades del MISMO niño se parecen entre sí y acerca cada estimación al promedio
//   del niño en proporción a lo poco que se sabe de ella: es la contracción de Stein llevada a
//   proporciones (Efron y Morris, 1975; Gelman et al., 2013, cap. 5). Nunca usa datos de otros niños.
//   Previa Beta(a, b) por momentos sobre las proporciones de las actividades, con fuerza a + b acotada
//   entre 2 y 40 para que ninguna actividad quede dominada por las demás.
//
// MOD-31 · Rachas de aciertos y errores (prueba de rachas de Wald y Wolfowitz, 1940).
//   ¿Los errores de una sesión se reparten al azar o vienen juntos? Menos rachas de las esperadas
//   indica errores agrupados (por ejemplo, un tramo difícil o cansancio); el modelo no dice cuál.
import { zDe } from '../indicadores/estadistica.js';
import { utilizable } from '../indicadores/nucleo.js';

export const VERSION_PRESTAMO = 'MOD-30 1.0.0';
export const VERSION_RACHAS = 'MOD-31 1.0.0';
export const FUERZA = Object.freeze({ min: 2, max: 40 });

// Logaritmo de la función gamma (aproximación de Lanczos, g = 7, nueve coeficientes).
const LANCZOS = [0.9999999999998099, 676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
export function lnGamma(z) {
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
  const x = z - 1;
  let s = LANCZOS[0];
  for (let i = 1; i < 9; i++) s += LANCZOS[i] / (x + i);
  const t = x + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s);
}

// Fracción continua de la beta incompleta (método de Lentz).
function fraccionBeta(x, a, b) {
  const MIN = 1e-300;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  d = 1 / (Math.abs(d) < MIN ? MIN : d);
  let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d;
    d = 1 / (Math.abs(d) < MIN ? MIN : d);
    c = 1 + aa / c;
    c = Math.abs(c) < MIN ? MIN : c;
    h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d;
    d = 1 / (Math.abs(d) < MIN ? MIN : d);
    c = 1 + aa / c;
    c = Math.abs(c) < MIN ? MIN : c;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 3e-14) break;
  }
  return h;
}

// Beta incompleta regularizada I_x(a, b) para a, b > 0 reales.
export function betaRegularizada(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const ln = lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x);
  return x < (a + 1) / (a + b + 2) ? (Math.exp(ln) * fraccionBeta(x, a, b)) / a : 1 - (Math.exp(ln) * fraccionBeta(1 - x, b, a)) / b;
}

// Cuantil de la Beta por bisección (suficiente para intervalos a dos decimales).
export function betaCuantil(q, a, b) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (betaRegularizada(m, a, b) < q) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

// filas: [{ actividad, aciertos, n }] de un solo niño.
export function prestamoEntreActividades(filas, { confianza = 0.95 } = {}) {
  const usadas = filas.filter((f) => f.n > 0);
  const base = { componente: 'MOD-30', version: VERSION_PRESTAMO, disponible: false };
  if (usadas.length < 3) return { ...base, motivo: 'Hacen falta al menos 3 actividades con respuestas para comparar entre ellas.' };
  const N = usadas.reduce((s, f) => s + f.n, 0);
  const media = usadas.reduce((s, f) => s + f.aciertos, 0) / N;
  // Varianza entre actividades ponderada por n, menos la parte binomial esperada (momentos).
  const ps = usadas.map((f) => f.aciertos / f.n);
  const varObs = usadas.reduce((s, f, i) => s + f.n * (ps[i] - media) ** 2, 0) / N;
  const varBin = (media * (1 - media) * usadas.length) / N;
  const varEntre = Math.max(varObs - varBin, 1e-6);
  const bruta = media * (1 - media) / varEntre - 1;
  const fuerza = Math.min(FUERZA.max, Math.max(FUERZA.min, Number.isFinite(bruta) ? bruta : FUERZA.max));
  const a = Math.max(media * fuerza, 0.5);
  const b = Math.max((1 - media) * fuerza, 0.5);
  const alfa = (1 - confianza) / 2;
  const actividades = usadas.map((f, i) => {
    const pa = f.aciertos + a;
    const pb = f.n - f.aciertos + b;
    return {
      actividad: f.actividad,
      n: f.n,
      aciertos: f.aciertos,
      bruta: ps[i],
      estimada: pa / (pa + pb),
      ic: [betaCuantil(alfa, pa, pb), betaCuantil(1 - alfa, pa, pb)],
      peso: fuerza / (fuerza + f.n), // cuánto se acercó al promedio (0 = nada, 1 = todo)
    };
  });
  return {
    ...base,
    disponible: true,
    media,
    fuerza: Math.round(fuerza * 10) / 10,
    actividades,
    lectura: `Con pocas respuestas, cada estimación se acerca al promedio del niño (${Math.round(100 * media)} %); con muchas, se queda casi donde está.`,
    supuesto: 'Supone que las actividades del mismo niño se parecen entre sí. Si una actividad mide algo muy distinto, su estimación se acerca de más al promedio.',
    limite: 'Describe; no recomienda. No usa datos de otros niños ni compara al niño con nadie.',
  };
}

// Prueba de rachas sobre una secuencia de aciertos (true/false). Aproximación normal con corrección
// de continuidad; con menos de 10 respuestas o sin errores (o sin aciertos) no se calcula.
export function rachas(secuencia) {
  const n1 = secuencia.filter(Boolean).length;
  const n2 = secuencia.length - n1;
  const n = n1 + n2;
  if (n < 10 || !n1 || !n2) return { disponible: false, n, n1, n2 };
  let r = 1;
  for (let i = 1; i < n; i++) if (secuencia[i] !== secuencia[i - 1]) r += 1;
  const esperado = 1 + (2 * n1 * n2) / n;
  const varianza = (2 * n1 * n2 * (2 * n1 * n2 - n)) / (n * n * (n - 1));
  const z = varianza > 0 ? (r - esperado + (r < esperado ? 0.5 : -0.5)) / Math.sqrt(varianza) : 0;
  return { disponible: true, n, n1, n2, rachas: r, esperado, z };
}

// Por sesión: respuestas utilizables (sin sondas ni omisiones) en orden.
export function rachasPorSesion(historial, { confianza = 0.95 } = {}) {
  const corte = zDe(confianza);
  const sesiones = historial
    .filter((h) => !h.resumen)
    .map((h) => {
      const seq = h.ensayos.filter((r) => utilizable(r) && !r.sonda && !r.omision).map((r) => Boolean(r.acierto));
      const res = rachas(seq);
      const patron = !res.disponible ? 'sin_calculo' : res.z <= -corte ? 'agrupados' : res.z >= corte ? 'alternados' : 'al_azar';
      return { numero: h.numero, sesion: h.sesion?.sesion_id ?? null, ...res, patron };
    });
  const calculadas = sesiones.filter((s) => s.disponible);
  return {
    componente: 'MOD-31',
    version: VERSION_RACHAS,
    sesiones,
    agrupadas: calculadas.filter((s) => s.patron === 'agrupados').length,
    calculadas: calculadas.length,
    limite: 'Errores agrupados no dicen por qué: puede ser un tramo difícil del material, cansancio, una distracción o un cambio de regla. Revísalo con tus registros de la sesión.',
  };
}
