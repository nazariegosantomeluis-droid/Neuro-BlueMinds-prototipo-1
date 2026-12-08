// Herramientas numéricas de los modelos del modo clínico (tanda 15). Sin dependencias y deterministas.

// Función de error complementaria (Numerical Recipes, erfcc; error relativo < 1.2e-7).
export function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
export const Phi = (x) => 0.5 * erfc(-x / Math.SQRT2);
// ln Φ(x), estable en la cola izquierda (expansión asintótica de Mills para x < −5).
export function logPhi(x) {
  if (x > -5) return Math.log(Phi(x));
  const x2 = x * x;
  return -x2 / 2 - Math.log(-x) - 0.5 * Math.log(2 * Math.PI) + Math.log(1 - 1 / x2 + 3 / (x2 * x2));
}

// Nelder–Mead (Lagarias et al., 1998: reflexión 1, expansión 2, contracción 0.5, encogimiento 0.5).
export function nelderMead(f, x0, { paso = 0.5, iteraciones = 600, tolerancia = 1e-8 } = {}) {
  const n = x0.length;
  let simplex = [x0.slice(), ...x0.map((_, i) => x0.map((v, j) => (i === j ? v + (v === 0 ? paso : paso * Math.max(1, Math.abs(v))) : v)))];
  let valores = simplex.map(f);
  for (let it = 0; it < iteraciones; it++) {
    const orden = valores.map((v, i) => i).sort((a, b) => valores[a] - valores[b]);
    simplex = orden.map((i) => simplex[i]);
    valores = orden.map((i) => valores[i]);
    if (Math.abs(valores[n] - valores[0]) < tolerancia * (Math.abs(valores[0]) + tolerancia)) break;
    const centro = Array.from({ length: n }, (_, j) => simplex.slice(0, n).reduce((s, p) => s + p[j], 0) / n);
    const punto = (c) => centro.map((v, j) => v + c * (simplex[n][j] - v));
    const xr = punto(-1);
    const fr = f(xr);
    if (fr < valores[0]) {
      const xe = punto(-2);
      const fe = f(xe);
      [simplex[n], valores[n]] = fe < fr ? [xe, fe] : [xr, fr];
    } else if (fr < valores[n - 1]) {
      [simplex[n], valores[n]] = [xr, fr];
    } else {
      const xc = fr < valores[n] ? punto(-0.5) : punto(0.5);
      const fc = f(xc);
      if (fc < Math.min(fr, valores[n])) [simplex[n], valores[n]] = [xc, fc];
      else {
        for (let i = 1; i <= n; i++) {
          simplex[i] = simplex[i].map((v, j) => simplex[0][j] + 0.5 * (v - simplex[0][j]));
          valores[i] = f(simplex[i]);
        }
      }
    }
  }
  const mejor = valores.indexOf(Math.min(...valores));
  return { x: simplex[mejor], valor: valores[mejor] };
}

// Hessiana numérica por diferencias centrales (para errores estándar por aproximación de Laplace).
export function hessiana(f, x, h = 1e-3) {
  const n = x.length;
  const H = Array.from({ length: n }, () => new Array(n).fill(0));
  const en = (d) => f(x.map((v, k) => v + (d[k] ?? 0)));
  for (let i = 0; i < n; i++)
    for (let j = i; j < n; j++) {
      const d = (si, sj) => {
        const v = new Array(n).fill(0);
        v[i] += si * h;
        v[j] += sj * h;
        return en(v);
      };
      H[i][j] = H[j][i] = (d(1, 1) - d(1, -1) - d(-1, 1) + d(-1, -1)) / (4 * h * h);
    }
  return H;
}

// Inversa de una matriz pequeña (Gauss–Jordan con pivoteo parcial). null si es singular.
export function inversa(M) {
  const n = M.length;
  const A = M.map((fila, i) => [...fila, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-12) return null;
    [A[c], A[p]] = [A[p], A[c]];
    const piv = A[c][c];
    for (let k = 0; k < 2 * n; k++) A[c][k] /= piv;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c];
      for (let k = 0; k < 2 * n; k++) A[r][k] -= f * A[c][k];
    }
  }
  return A.map((fila) => fila.slice(n));
}

// Generador mulberry32 sembrado con FNV-1a del texto (el mismo esquema que el bootstrap de D2).
export function generador(semilla) {
  let h = 0x811c9dc5;
  for (const ch of String(semilla)) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193) >>> 0;
  let a = h;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const media = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
export const varianza = (xs) => {
  const m = media(xs);
  return xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1);
};
export function cuantil(xs, p) {
  const o = [...xs].sort((a, b) => a - b);
  const h = (o.length - 1) * p;
  const i = Math.floor(h);
  return o[i] + (h - i) * ((o[i + 1] ?? o[i]) - o[i]);
}
// Intervalo de percentiles de una lista de réplicas (2.5 % y 97.5 %).
export const intervalo = (reps) => (reps.length >= 20 ? [cuantil(reps, 0.025), cuantil(reps, 0.975)] : null);
