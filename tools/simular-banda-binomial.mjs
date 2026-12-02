// Falsas señales de la banda binomial (decisión P7; Modelo 6.3 y 13): con p0 de 5 sesiones de línea
// base juntas y la regla de 2 sesiones seguidas fuera hacia el mismo lado, ¿cuántas veces da señal un
// niño estable? Para A4 y A5 (proporciones de pocos eventos).
//   node tools/simular-banda-binomial.mjs [repeticiones = 20000]
import { fileURLToPath } from 'node:url';
import { bandaBinomial, ladoFuera } from '../src/panel/panel.js';

export function falsasSenales({ p, ensayos, repeticiones = 20000, semilla = 12345, alfa } = {}) {
  let s = semilla >>> 0;
  const u = () => ((s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0) / 2 ** 32);
  const bin = (n) => {
    let k = 0;
    for (let i = 0; i < n; i++) if (u() < p) k++;
    return k;
  };
  let fp = 0;
  for (let i = 0; i < repeticiones; i++) {
    const banda = bandaBinomial(Array.from({ length: 5 }, () => ({ eventos: bin(ensayos), ensayos })), alfa ? { alfa } : {});
    const lado = () => ladoFuera(bin(ensayos) / ensayos, banda, ensayos);
    const [a, b] = [lado(), lado()];
    if (a && a === b) fp++;
  }
  return fp / repeticiones;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const reps = Number(process.argv[2] ?? 20000);
  let peor = 0;
  for (const p of [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5])
    for (const ensayos of [20, 30, 60]) {
      const t = falsasSenales({ p, ensayos, repeticiones: reps });
      peor = Math.max(peor, t);
      console.log(`p = ${p}, ${ensayos} ensayos: ${(100 * t).toFixed(2)} %`);
    }
  console.log(`Peor: ${(100 * peor).toFixed(2)} %`);
}
