// Núcleo del intermediario del redactor con IA: la misma lógica para el servidor Node
// (servidor.mjs), para Cloudflare Workers (worker.mjs) y para la función de Cloudflare Pages del
// entorno de revisión (docs/servidor/revision/functions/api/redactor.js).
//
// Usa solo Request y Response estándar. No guarda el contenido: el registro (traza) lleva
// identificador, tarea, modo, proveedor, modelo, versión del prompt, tokens, coste, estado y error.
//
// Fase 6 (controles sin coste; docs/ai/server-controls.md):
// - Tres modos (REDACTOR_MODO): «simulado» (por omisión; no llama a nadie ni necesita clave),
//   «real» (llama al proveedor) y «apagado». Tener una clave NO activa la IA real.
// - La IA real exige, además, el interruptor de emergencia encendido (REDACTOR_INTERRUPTOR), precios
//   y presupuestos en USD. Si algo no se puede comprobar, no se llama.
// - Antes de cada llamada se calcula el coste MÁXIMO posible (entrada estimada + max_tokens) y se
//   reserva contra los presupuestos por solicitud, diario y mensual EN UN SOLO PASO ATÓMICO (en
//   Cloudflare, un Durable Object con consistencia fuerte: presupuesto-do.mjs). Después se ajusta a lo
//   que reporta el proveedor. Si la llamada falla o se corta, la reserva queda (cuenta de más, nunca de menos).
// - Fase 3 (consentimiento): una tarea con datos de un niño solo sale hacia un proveedor externo si el
//   servidor lo autoriza tras la revisión legal (REDACTOR_DATOS_NINO_EXTERNO) y la petición declara el
//   consentimiento específico para IA externa. Sin ambas cosas, 403. El modo simulado no envía nada fuera.
// - Tiempo límite por llamada (REDACTOR_TIEMPO_MS) y ningún reintento automático.
// - Esquema estricto del cuerpo y límites de tokens por tarea (limites.mjs).
import { INSTRUCCIONES, TAREAS, limpiar } from '../../../src/modelos/redactor.js';
import { TAREAS_EDUCATIVAS, INSTRUCCIONES_EDUCATIVAS, limpiarEducativo } from '../../../src/ia/tareas.js';
import { VERSION_APP } from '../../../src/engine/logger.js';
import { limitesDe, estimarTokens, preciosDe, presupuestosDe, costeUSD } from './limites.mjs';
import { almacenMemoria, clavesDeGasto, INTERRUPTOR_ACTIVADO } from './uso.mjs';
import { respuestaSimulada } from './simulador.mjs';

export const LIMITE_BYTES = 32 * 1024;
export const POR_MINUTO = 20;
export const API_POR_OMISION = 'https://api.anthropic.com/v1/messages';
export const MODOS = Object.freeze(['simulado', 'real', 'apagado']);
export const TIEMPO_POR_OMISION_MS = 20_000;
export { INTERRUPTOR_ACTIVADO };

export const OBLIGATORIAS = ['REDACTOR_ORIGEN'];
// Valor exacto que abre el envío de datos de un niño (sin identificadores) a un proveedor externo.
export const DATOS_NINO_AUTORIZADO = 'autorizado-tras-revision-legal';
// Tareas que mandan datos de un niño: las educativas con usaNino y todas las del redactor de la etapa 5
// (resumen de los modelos de un niño).
export const usaDatosDeNino = (tarea) => (Object.hasOwn(TAREAS_EDUCATIVAS, tarea) ? Boolean(TAREAS_EDUCATIVAS[tarea].usaNino) : Object.hasOwn(TAREAS, tarea));
// Declaración de consentimiento que manda la tableta (sin identificadores ni fechas).
export const consentimientoValido = (c) => Boolean(c) && typeof c === 'object' && !Array.isArray(c) && c.ia_externa === true && c.version === 1 && Object.keys(c).every((k) => k === 'ia_externa' || k === 'version');
export const OBLIGATORIAS_REAL = ['REDACTOR_API_CLAVE', 'REDACTOR_MODELO', 'REDACTOR_PRECIO_ENTRADA_MTOK', 'REDACTOR_PRECIO_SALIDA_MTOK', 'REDACTOR_PRESUPUESTO_DIA_USD', 'REDACTOR_PRESUPUESTO_MES_USD', 'REDACTOR_MAXIMO_SOLICITUD_USD'];

// Proveedores intercambiables. La tableta no sabe cuál se usa: se elige aquí con REDACTOR_PROVEEDOR
// (anthropic por omisión, u openai para una API compatible). Cambiar de proveedor no toca el núcleo educativo.
export const PROVEEDORES = {
  anthropic: {
    url: API_POR_OMISION,
    pedir: ({ env, sistema, usuario, maxTokens }) => ({ headers: { 'Content-Type': 'application/json', 'x-api-key': env.REDACTOR_API_CLAVE, 'anthropic-version': '2023-06-01' }, body: { model: env.REDACTOR_MODELO, max_tokens: maxTokens, temperature: 0.2, system: sistema, messages: [{ role: 'user', content: usuario }] } }),
    texto: (j) => (Array.isArray(j?.content) ? j.content.filter((c) => c.type === 'text').map((c) => c.text).join('') : ''),
    uso: (j) => (Number.isFinite(j?.usage?.input_tokens) && Number.isFinite(j?.usage?.output_tokens) ? { entrada: j.usage.input_tokens, salida: j.usage.output_tokens } : null),
    cortada: (j) => j?.stop_reason === 'max_tokens',
  },
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    pedir: ({ env, sistema, usuario, maxTokens }) => ({ headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.REDACTOR_API_CLAVE}` }, body: { model: env.REDACTOR_MODELO, max_tokens: maxTokens, temperature: 0.2, messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }] } }),
    texto: (j) => j?.choices?.[0]?.message?.content ?? '',
    uso: (j) => (Number.isFinite(j?.usage?.prompt_tokens) && Number.isFinite(j?.usage?.completion_tokens) ? { entrada: j.usage.prompt_tokens, salida: j.usage.completion_tokens } : null),
    cortada: (j) => j?.choices?.[0]?.finish_reason === 'length',
  },
};

export const modoDe = (env) => env?.REDACTOR_MODO ?? 'simulado';

// Variables que faltan (o no son válidas) para el modo configurado.
export function faltantes(env) {
  const modo = modoDe(env);
  if (!MODOS.includes(modo)) return ['REDACTOR_MODO'];
  const falta = OBLIGATORIAS.filter((v) => !env?.[v]);
  if (modo !== 'real') return falta;
  falta.push(...OBLIGATORIAS_REAL.filter((v) => !env?.[v]));
  if (env?.REDACTOR_PRECIO_ENTRADA_MTOK && env?.REDACTOR_PRECIO_SALIDA_MTOK && !preciosDe(env)) falta.push('REDACTOR_PRECIO_*_MTOK (números positivos)');
  const p = presupuestosDe(env);
  for (const [k, v] of [['REDACTOR_PRESUPUESTO_DIA_USD', p.dia], ['REDACTOR_PRESUPUESTO_MES_USD', p.mes], ['REDACTOR_MAXIMO_SOLICITUD_USD', p.solicitud]]) if (env?.[k] && v === null) falta.push(`${k} (número positivo)`);
  return [...new Set(falta)];
}

// Versión del prompt: huella SHA-256 (12 hex) de las instrucciones fijas y del texto de la tarea.
const huellas = new Map();
async function versionPrompt(sistema, textoTarea) {
  const k = `${sistema}\n---\n${textoTarea}`;
  if (!huellas.has(k)) {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k));
    huellas.set(k, [...new Uint8Array(d)].slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join(''));
  }
  return huellas.get(k);
}

const redondear = (usd) => (usd === null || usd === undefined ? null : Math.round(usd * 1e6) / 1e6);
const nuevoId = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);

// Devuelve manejar(request, ip, { bytesLeidos }) → Promise<Response>.
// almacen: dónde se guarda el gasto y el interruptor (uso.mjs). requierePersistencia: en Workers y
// Pages cada instancia tiene su memoria, así que la IA real exige un almacén global del gasto (Durable Object).
export function crearManejador({ env, fetch = globalThis.fetch, registrar = (x) => console.log(JSON.stringify(x)), ahora = () => Date.now(), almacen = almacenMemoria(), requierePersistencia = false, id = nuevoId } = {}) {
  const falta = faltantes(env);
  if (falta.length) throw new Error(`Falta la variable de entorno ${falta.join(', ')}.`);
  const modo = modoDe(env);
  const nombreProveedor = env.REDACTOR_PROVEEDOR ?? 'anthropic';
  const proveedor = PROVEEDORES[nombreProveedor];
  if (!proveedor) throw new Error(`Proveedor desconocido: ${env.REDACTOR_PROVEEDOR}.`);
  if (modo === 'real' && requierePersistencia && !almacen.global) throw new Error('La IA real necesita un almacén persistente y global del gasto (REDACTOR_PRESUPUESTO o REDACTOR_USO_ARCHIVO).');
  const precios = modo === 'real' ? preciosDe(env) : null;
  const presupuestos = presupuestosDe(env);
  const tiempoMs = Math.min(60_000, Math.max(1_000, Number(env.REDACTOR_TIEMPO_MS) || TIEMPO_POR_OMISION_MS));
  const codigos = new Set((env.REDACTOR_CODIGOS ?? '').split(',').map((c) => c.trim()).filter(Boolean));
  const usos = new Map();
  // Tope de tareas por día (aproximado en Workers: cada instancia cuenta las suyas).
  const maximoDia = Number(env.REDACTOR_MAXIMO_DIA ?? 0);
  let dia = { clave: '', cuenta: 0 };
  const cabeceras = {
    'Access-Control-Allow-Origin': env.REDACTOR_ORIGEN,
    'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Content-Type, X-Codigo-Consultorio',
    Vary: 'Origin',
    'Cache-Control': 'no-store',
  };

  return async function manejar(request, ip = '', { bytesLeidos = 0 } = {}) {
    const inicio = ahora();
    const traza = { id: id(), hora: new Date(inicio).toISOString(), tarea: null, modo, proveedor: modo === 'real' ? nombreProveedor : modo, modelo: modo === 'real' ? env.REDACTOR_MODELO : null, version_prompt: null, version_app: VERSION_APP, tokens_entrada: { valor: null, origen: null }, tokens_salida: { valor: null, origen: null }, coste_usd: { maximo: null, reportado: null, origen: null }, estado: null, error: null, ms: null, bytes: null, caracteres: null };
    const fin = (estado, cuerpo, error = null) => {
      Object.assign(traza, { estado, error: error ?? traza.error, ms: ahora() - inicio });
      registrar(traza);
      return new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cabeceras, 'Content-Type': 'application/json; charset=utf-8' } });
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cabeceras });
    if (request.method !== 'POST') return fin(405, { error: 'Solo POST.' }, 'metodo');
    const origen = request.headers.get('origin');
    if (origen && origen !== env.REDACTOR_ORIGEN) return fin(403, { error: 'Origen no autorizado.' }, 'origen');
    if (codigos.size && !codigos.has(request.headers.get('x-codigo-consultorio'))) return fin(401, { error: 'Código de consultorio no válido.' }, 'codigo');
    const recientes = (usos.get(ip) ?? []).filter((t) => inicio - t < 60_000);
    if (recientes.length >= POR_MINUTO) return fin(429, { error: 'Demasiadas peticiones; espera un minuto.' }, 'por_minuto');
    usos.set(ip, [...recientes, inicio]);
    const declarado = Math.max(bytesLeidos, Number(request.headers.get('content-length') ?? 0));
    traza.bytes = declarado || null;
    if (declarado > LIMITE_BYTES) return fin(413, { error: 'Resumen demasiado grande.' }, 'bytes');
    const crudo = new Uint8Array(await request.arrayBuffer());
    traza.bytes = crudo.byteLength;
    if (crudo.byteLength > LIMITE_BYTES) return fin(413, { error: 'Resumen demasiado grande.' }, 'bytes');

    // Esquema estricto: { tarea: texto conocido, resumen?: objeto }. Nada más.
    let cuerpo;
    try {
      cuerpo = JSON.parse(new TextDecoder().decode(crudo));
    } catch {
      return fin(400, { error: 'JSON inválido.' }, 'json');
    }
    if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) return fin(400, { error: 'El cuerpo debe ser un objeto.' }, 'esquema');
    if (Object.keys(cuerpo).some((k) => !['tarea', 'resumen', 'consentimiento'].includes(k))) return fin(400, { error: 'Campos no permitidos en la petición.' }, 'esquema');
    if (cuerpo.consentimiento !== undefined && !consentimientoValido(cuerpo.consentimiento)) return fin(400, { error: 'Declaración de consentimiento no válida.' }, 'esquema');
    const tarea = cuerpo.tarea;
    const educativa = typeof tarea === 'string' && Object.hasOwn(TAREAS_EDUCATIVAS, tarea) ? TAREAS_EDUCATIVAS[tarea] : null;
    if (typeof tarea !== 'string' || (!Object.hasOwn(TAREAS, tarea) && !educativa)) return fin(400, { error: 'Tarea desconocida.' }, 'tarea');
    traza.tarea = tarea;
    traza.datos_nino = usaDatosDeNino(tarea);
    traza.consentimiento_declarado = consentimientoValido(cuerpo.consentimiento);
    if (cuerpo.resumen !== undefined && (cuerpo.resumen === null || typeof cuerpo.resumen !== 'object' || Array.isArray(cuerpo.resumen))) return fin(400, { error: 'El resumen debe ser un objeto.' }, 'esquema');

    const limites = limitesDe(tarea, env);
    const resumen = educativa ? limpiarEducativo(cuerpo.resumen ?? {}) : limpiar(cuerpo.resumen ?? {});
    const sistema = educativa ? INSTRUCCIONES_EDUCATIVAS : INSTRUCCIONES;
    const textoTarea = educativa ? educativa.texto : TAREAS[tarea];
    const usuario = JSON.stringify({ tarea: textoTarea, [educativa ? 'entrada' : 'resumen']: resumen });
    traza.version_prompt = await versionPrompt(sistema, textoTarea);
    const tokensEntrada = estimarTokens(sistema) + estimarTokens(usuario);
    traza.tokens_entrada = { valor: tokensEntrada, origen: 'estimado' };
    if (tokensEntrada > limites.entrada) return fin(413, { error: `La entrada supera el límite de esta tarea (${limites.entrada} tokens estimados).` }, 'limite_entrada');

    const hoy = new Date(inicio).toISOString().slice(0, 10);
    if (dia.clave !== hoy) dia = { clave: hoy, cuenta: 0 };
    if (maximoDia && dia.cuenta >= maximoDia) return fin(429, { error: 'Se alcanzó el tope diario de tareas de IA.' }, 'tope_tareas');

    if (modo === 'apagado') return fin(503, { error: 'El asistente IA está apagado en el servidor.' }, 'apagado');

    const responder = (texto, extra) => {
      traza.caracteres = texto.length;
      const publica = { id: traza.id, modo, proveedor: traza.proveedor, modelo: traza.modelo, version_prompt: traza.version_prompt, version_app: VERSION_APP, tokens_entrada: traza.tokens_entrada, tokens_salida: traza.tokens_salida, coste_usd: traza.coste_usd };
      // Las tareas de la etapa 5 conservan su respuesta { texto } (la tableta del redactor solo lee el texto).
      return fin(200, educativa ? { texto, proveedor: traza.proveedor, simulado: modo === 'simulado', traza: publica } : { texto, ...extra });
    };

    if (modo === 'simulado') {
      dia.cuenta++;
      const texto = respuestaSimulada(tarea, resumen);
      Object.assign(traza, { tokens_salida: { valor: estimarTokens(texto), origen: 'estimado' }, coste_usd: { maximo: 0, reportado: 0, origen: 'simulado' } });
      return responder(texto, { simulado: true });
    }

    // ---------- IA real ----------
    // Interruptor de emergencia: el secreto del servidor. Cualquier otro valor, o su ausencia, apaga.
    if (env.REDACTOR_INTERRUPTOR !== INTERRUPTOR_ACTIVADO) return fin(503, { error: 'La IA real está desactivada en el servidor (interruptor de emergencia).' }, 'interruptor');
    // Consentimiento (fase 3): los datos de un niño no salen sin autorización del servidor y declaración.
    if (traza.datos_nino && env.REDACTOR_DATOS_NINO_EXTERNO !== DATOS_NINO_AUTORIZADO) return fin(403, { error: 'Las tareas con datos de un niño no se envían a un proveedor externo hasta completar la revisión legal y de privacidad. Usa la versión local o el modo simulado.' }, 'datos_nino_no_autorizados');
    if (traza.datos_nino && !traza.consentimiento_declarado) return fin(403, { error: 'Falta la declaración del consentimiento específico para usar IA externa con los datos de este niño.' }, 'sin_consentimiento');
    const maximo = costeUSD(precios, tokensEntrada, limites.salida);
    traza.coste_usd = { maximo: redondear(maximo), reportado: null, origen: 'estimado' };
    if (maximo > presupuestos.solicitud) return fin(429, { error: 'La petición podría costar más que el límite por solicitud.' }, 'presupuesto_solicitud');
    const c = clavesDeGasto(inicio);
    let reserva;
    try {
      // Comprobar y reservar el máximo en un solo paso atómico.
      reserva = await almacen.reservar({ dia: c.dia, mes: c.mes, usd: maximo, limiteDia: presupuestos.dia, limiteMes: presupuestos.mes });
    } catch {
      return fin(503, { error: 'No se pudo comprobar ni reservar el gasto; no se llama a la IA.' }, 'gasto_ilegible');
    }
    if (!reserva?.ok) return fin(429, { error: reserva?.motivo === 'presupuesto_mes' ? 'Se alcanzó el presupuesto mensual de IA.' : 'Se alcanzó el presupuesto diario de IA.' }, reserva?.motivo === 'presupuesto_mes' ? 'presupuesto_mes' : 'presupuesto_dia');
    dia.cuenta++;

    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), tiempoMs);
    let j;
    try {
      const p = proveedor.pedir({ env, sistema, usuario, maxTokens: limites.salida });
      const r = await fetch(env.REDACTOR_API_URL || proveedor.url, { method: 'POST', headers: p.headers, body: JSON.stringify(p.body), signal: control.signal });
      if (!r.ok) return fin(502, { error: `El servicio de IA respondió ${r.status}.` }, `proveedor_${r.status}`);
      j = await r.json();
    } catch (e) {
      const corto = control.signal.aborted || e?.name === 'AbortError';
      return fin(corto ? 504 : 502, { error: corto ? 'El servicio de IA no respondió a tiempo.' : 'No se pudo contactar al servicio de IA.' }, corto ? 'tiempo' : 'red');
    } finally {
      clearTimeout(reloj);
    }
    const texto = proveedor.texto(j);
    const uso = proveedor.uso(j);
    if (uso) {
      const real = costeUSD(precios, uso.entrada, uso.salida);
      Object.assign(traza, { tokens_entrada: { valor: uso.entrada, origen: 'proveedor' }, tokens_salida: { valor: uso.salida, origen: 'proveedor' }, coste_usd: { maximo: redondear(maximo), reportado: redondear(real), origen: 'calculado con tokens del proveedor' } });
      try {
        await almacen.ajustar({ dia: c.dia, mes: c.mes, usd: real - maximo }); // se devuelve lo reservado de más
      } catch {
        traza.error = 'ajuste_gasto'; // queda contado el máximo: de más, nunca de menos
      }
    } else traza.tokens_salida = { valor: null, origen: 'no reportado: se cuenta el coste máximo' };
    if (proveedor.cortada(j)) traza.error = 'salida_cortada_por_max_tokens';
    if (!texto.trim()) return fin(502, { error: 'El servicio de IA no devolvió texto.' }, 'sin_texto');
    return responder(texto.trim(), {});
  };
}
