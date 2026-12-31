// Los textos del motor llevan los códigos con los que se le sigue la pista (ACT-07, MOD-20, REC-08). Son
// útiles para auditar, no para decidir: aquí se cambian por el nombre que el terapeuta ya conoce. Solo
// cambia cómo se muestra; lo que se guarda, se exporta o se audita conserva el código.
export const nombresDe = (fichas = {}) => Object.fromEntries(Object.values(fichas ?? {}).filter((f) => f?.id && f.nombre).map((f) => [f.id, f.nombre]));

export function enLlano(texto, nombres = {}) {
  return String(texto ?? '')
    // «ACT-07 (Cambio de criterio de clasificación)» → «Cambia la regla». Sin nombre conocido, queda igual.
    .replace(/\b(ACT-\d{2})\b(?: \([^()]*\))?/g, (todo, id) => (nombres[id] ? `«${nombres[id]}»` : todo))
    .replace(/\s*\((?:MOD|REC|OPO|DIF)-\d+(?:[,; y]+(?:MOD|REC|OPO|DIF)-\d+)*\)/g, '')
    .replace(/\s*\(criterio A9[^()]*\)/g, '')
    .replace(/\b1 (sesiones|respuestas|habilidades|variantes)\b/g, (_, p) => `1 ${{ sesiones: 'sesión', respuestas: 'respuesta', habilidades: 'habilidad', variantes: 'variante' }[p]}`)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// «a, b y c», con «e» ante el sonido i.
export function enLista(xs = []) {
  if (xs.length < 2) return xs[0] ?? '';
  const ultimo = xs.at(-1);
  return `${xs.slice(0, -1).join(', ')} ${/^h?i(?![ae])/i.test(ultimo) ? 'e' : 'y'} ${ultimo}`;
}
