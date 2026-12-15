// Límites por tarea y estimación de costes del intermediario (fase 6, controles sin coste).
// docs/ai/server-controls.md explica cada número.
//
// Los tokens de entrada se ESTIMAN antes de llamar (no hay tokenizador en el servidor): se cuenta
// un token por cada 3 bytes del texto que se mandaría, lo que en español y en JSON sobreestima.
// Los de salida se acotan con max_tokens. El coste máximo de una llamada es, por tanto, una cota
// superior: si no cabe en el presupuesto, la llamada no se hace. Después de la llamada se usa lo que
// reporta el proveedor (usage), y el registro dice de dónde salió cada número.
import { TAREAS_EDUCATIVAS } from '../../../src/ia/tareas.js';
import { TAREAS } from '../../../src/modelos/redactor.js';

export const BYTES_POR_TOKEN = 3;

// Tokens máximos de entrada (estimados) y de salida por tarea. La salida de las diez tareas
// educativas es la que ya fija cada tarea (maxTokens); no se cambia su finalidad.
const ENTRADA_EDUCATIVA = {
  explicar_recomendacion: 1500,
  resumir_sesiones: 2500,
  proponer_actividades: 3000,
  variantes: 3500,
  adaptar_instrucciones: 1200,
  apoyos_visuales: 2500,
  plan_educativo: 3500,
  oportunidades_generalizacion: 2000,
  informe_longitudinal: 6000,
  interpretar_patrones: 2000,
};

export const LIMITES_TAREA = Object.freeze({
  ...Object.fromEntries(Object.entries(TAREAS_EDUCATIVAS).map(([id, t]) => [id, Object.freeze({ educativa: true, entrada: ENTRADA_EDUCATIVA[id], salida: t.maxTokens })])),
  // Tareas del redactor de la etapa 5 (borradores en prosa): un solo tope común.
  ...Object.fromEntries(Object.keys(TAREAS).map((id) => [id, Object.freeze({ educativa: false, entrada: 4000, salida: 900 })])),
});

export const estimarTokens = (texto) => Math.ceil(new TextEncoder().encode(String(texto ?? '')).length / BYTES_POR_TOKEN);

// Precios en USD por millón de tokens. null si no están configurados o no son números positivos:
// sin precios no se puede calcular el coste y la IA real no se usa.
export function preciosDe(env) {
  const e = Number(env?.REDACTOR_PRECIO_ENTRADA_MTOK);
  const s = Number(env?.REDACTOR_PRECIO_SALIDA_MTOK);
  return Number.isFinite(e) && e > 0 && Number.isFinite(s) && s > 0 ? { entrada: e, salida: s } : null;
}

export const costeUSD = (precios, tokensEntrada, tokensSalida) => (tokensEntrada * precios.entrada + tokensSalida * precios.salida) / 1e6;

const numeroPositivo = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

// Presupuestos en USD. Todos obligatorios para la IA real; un valor que falte o no sea positivo la bloquea.
export function presupuestosDe(env) {
  return {
    dia: numeroPositivo(env?.REDACTOR_PRESUPUESTO_DIA_USD),
    mes: numeroPositivo(env?.REDACTOR_PRESUPUESTO_MES_USD),
    solicitud: numeroPositivo(env?.REDACTOR_MAXIMO_SOLICITUD_USD),
  };
}

// Topes globales opcionales que solo pueden bajar los de cada tarea.
export function limitesDe(tarea, env) {
  const base = LIMITES_TAREA[tarea];
  if (!base) return null;
  const entradaGlobal = numeroPositivo(env?.REDACTOR_MAX_ENTRADA_TOKENS);
  const salidaGlobal = numeroPositivo(env?.REDACTOR_MAX_SALIDA_TOKENS);
  return { entrada: Math.min(base.entrada, entradaGlobal ?? Infinity), salida: Math.min(base.salida, salidaGlobal ?? Infinity) };
}
