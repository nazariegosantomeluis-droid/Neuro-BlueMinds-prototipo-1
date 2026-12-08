// Modelo psicométrico de ítems (Documento Maestro, anexo M14; tanda 15, modo clínico).
// Habilidad θ del niño en una actividad, por la media posterior (EAP) con previa N(0, 1) y el modelo
// 3PL: P = g + (1 − g)·σ(a(θ − b)), con g = 1/opciones (M14.1). Los parámetros a y b de cada ítem se
// calibran FUERA de la tableta con muchos niños (M14.2; `node tools/calibrar-irt.mjs`) y se publican
// en config/irt.json. Sin banco calibrado, θ no está disponible.
const NODOS = Array.from({ length: 61 }, (_, i) => -4 + (8 * i) / 60);
const previa = NODOS.map((t) => Math.exp(-(t * t) / 2));

export const MINIMO_IRT = 20;

// respuestas: [{ item, acierto, opciones }]. banco: { items: { codigo: { a, b } } }.
export function habilidad(respuestas, banco) {
  if (!banco?.items || !Object.keys(banco.items).length) return { disponible: false, motivo: 'El banco de ítems no está calibrado (config/irt.json). Se calibra con los datos de muchos niños, fuera de la tableta.' };
  const conParametros = respuestas.filter((r) => banco.items[r.item]);
  if (conParametros.length < MINIMO_IRT) return { disponible: false, n: conParametros.length, motivo: `Hacen falta ${MINIMO_IRT} respuestas a ítems calibrados; hay ${conParametros.length}.` };
  const post = NODOS.map((t, k) => {
    let l = previa[k];
    for (const r of conParametros) {
      const { a = 1, b } = banco.items[r.item];
      const g = 1 / Math.max(2, r.opciones || 2);
      const p = g + (1 - g) / (1 + Math.exp(-a * (t - b)));
      l *= r.acierto ? p : 1 - p;
    }
    return l;
  });
  const z = post.reduce((s, x) => s + x, 0);
  const media = post.reduce((s, x, k) => s + x * NODOS[k], 0) / z;
  const de = Math.sqrt(post.reduce((s, x, k) => s + x * (NODOS[k] - media) ** 2, 0) / z);
  return { disponible: true, n: conParametros.length, theta: media, de, ic: [media - 1.96 * de, media + 1.96 * de], version: banco.version ?? null };
}

// Calibración de Rasch (a = 1) por máxima verosimilitud conjunta, con la corrección (I − 1)/I de
// Wright y Douglas para el sesgo de los ítems. personas: { id: [{ item, acierto }] }.
export function calibrarRasch(personas, { iteraciones = 100 } = {}) {
  const ids = Object.keys(personas);
  const items = [...new Set(ids.flatMap((p) => personas[p].map((r) => r.item)))];
  const b = Object.fromEntries(items.map((i) => [i, 0]));
  const theta = Object.fromEntries(ids.map((p) => [p, 0]));
  const P = (t, bi) => 1 / (1 + Math.exp(-(t - bi)));
  for (let it = 0; it < iteraciones; it++) {
    for (const p of ids) {
      const rs = personas[p];
      const s = rs.reduce((a, r) => a + (r.acierto ? 1 : 0), 0);
      if (s === 0 || s === rs.length) continue; // puntajes extremos: sin estimación finita
      let g = 0;
      let h = 0;
      for (const r of rs) {
        const q = P(theta[p], b[r.item]);
        g += (r.acierto ? 1 : 0) - q;
        h += q * (1 - q);
      }
      theta[p] += Math.max(-1, Math.min(1, g / h));
    }
    for (const i of items) {
      let g = 0;
      let h = 0;
      for (const p of ids)
        for (const r of personas[p])
          if (r.item === i) {
            const q = P(theta[p], b[i]);
            g += q - (r.acierto ? 1 : 0);
            h += q * (1 - q);
          }
      if (h > 0) b[i] += Math.max(-1, Math.min(1, g / h));
    }
    const m = items.reduce((s, i) => s + b[i], 0) / items.length;
    for (const i of items) b[i] -= m;
  }
  const I = items.length;
  return Object.fromEntries(items.map((i) => [i, { a: 1, b: (b[i] * (I - 1)) / I }]));
}
