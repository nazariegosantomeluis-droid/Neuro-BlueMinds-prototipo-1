// Escenarios FICTICIOS para el entorno de revisión de especialistas (fase 2).
// DATOS FICTICIOS DE DEMOSTRACIÓN: ningún escenario sale de un niño real ni de datos seudonimizados.
//
// Cada escenario es una historia del niño de demostración («demo-nino», sesiones DN-…), generada con
// el simulador y el motor de ensayos reales (tools/simular-sesiones.mjs), más registros ficticios de
// ACT-18 «Mi rutina», ACT-19 «Elige y pide» y ACT-20 «Lo uso en mi día». Lo que el simulador no
// produce (fechas espaciadas, marcas de apoyo del terapeuta, sesiones terminadas antes) se añade aquí
// y queda declarado en «transformaciones» de cada escenario.
//
//   node tools/escenarios-revision.mjs     (escribe docs/review/escenarios/*.json)
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { simularSesiones } from './simular-sesiones.mjs';
import { comoSeExporta } from '../src/engine/logger.js';
import { paraExportar } from '../src/engine/quality.js';
import { NINO_DEMO, PREFIJO_DEMO_NINO } from '../src/ninos.js';

export const MARCA = 'DATOS FICTICIOS DE DEMOSTRACIÓN';
const DIA = 86400000;
const BASE = Date.parse('2026-10-05T10:00:00.000Z');
const sinNulos = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined));

// dias: día (desde BASE) de cada sesión. apoyo(numeroSesion, k) → nivel o null para la respuesta k.
// terminadas: números de sesión que el adulto terminó antes, con su motivo.
// fallos(numeroSesion, k) → true marca el ensayo k con fallo técnico de audio (peso_calidad 0), como los
// que deja la aplicación cuando la consigna no se escuchó.
async function historia({ semilla, secuencia, perfil, ajuste, dias, apoyo = null, terminadas = {}, fallos = null }) {
  const h = await simularSesiones({ ninos: 1, semilla, secuencia, perfil, ajuste, conOrdenes: false });
  const ids = new Map(h.sesiones.map((s, k) => [s.sesion_id, k]));
  const nuevoId = (k) => `${PREFIJO_DEMO_NINO}-${String(k + 1).padStart(2, '0')}`;
  const contador = new Map();
  const ensayos = paraExportar(comoSeExporta(h.ensayos), { sinTiempos: [] }).map((r) => {
    const k = ids.get(r.sesion_id);
    const j = contador.get(k) ?? 0;
    contador.set(k, j + 1);
    const nivel = apoyo && !r.omision && !r.sonda ? apoyo(k + 1, j) : null;
    const falla = fallos ? fallos(k + 1, j) : false;
    return sinNulos({ ...r, sesion_id: nuevoId(k), codigo_nino: NINO_DEMO, dispositivo: 'demostracion', ...(nivel ? { apoyo: nivel } : {}), ...(falla ? { fallo_tecnico: true, peso_calidad: 0 } : {}) });
  });
  const sesiones = h.sesiones.map((s, k) =>
    sinNulos({
      ...s,
      sesion_id: nuevoId(k),
      codigo_nino: NINO_DEMO,
      dispositivo: 'demostracion',
      inicio: new Date(BASE + dias[k] * DIA).toISOString(),
      participacion: 5,
      episodios_confirmados: [],
      eventos_adversos: [],
      registros_completos: true,
      ...(terminadas[k + 1] ? { terminada_antes: true, motivo_terminacion: terminadas[k + 1] } : {}),
      ...(s.modo_fase === 'fase3' ? { consulto_panel: false, decision_informada: false } : {}),
    }),
  );
  const bandas = h.sesiones.find((s) => s.modo_fase === 'familiarizacion')?.banda_inicial_propuesta ?? {};
  const ultima = secuencia.at(-1)[0];
  return { nino: { codigo: NINO_DEMO, icono: 'estrella', color: 'verde', edad_meses: 72, consentimiento: 'vigente', video: false, modo_fase: ultima, bandas }, ensayos, sesiones };
}

// ACT-18: { rutina, banda, pasos esperados, cómo se tocaron, apoyo, completada, detenida }.
const rutina = (dia, rutinaId, banda, esperado, tocado, { apoyo = false, detenida = false } = {}) => {
  const completada = !detenida && tocado.length === esperado.length;
  const primer = tocado.findIndex((x, i) => x !== esperado[i]);
  return { actividad: 'ACT-18', version: '0.1.0', fecha: BASE + dia * DIA, motivo: detenida ? 'terminada por el adulto' : 'completada', rutina: rutinaId, banda, orden_esperado: esperado.join(' '), orden_tocado: tocado.join(' '), primer_error: primer === -1 ? null : primer + 1, completada, correcta: completada && primer === -1, apoyo, detenida, variante: null };
};
// ACT-19: elección; no hay respuesta correcta.
const eleccion = (dia, conjunto, banda, opciones, elegido, { modalidad = 'tocar', entregado = true, frase = null, detenida = false } = {}) => ({ actividad: 'ACT-19', version: '0.1.0', fecha: BASE + dia * DIA, motivo: detenida ? 'terminada por el adulto' : 'elegida', conjunto, banda, opciones: opciones.join(' | '), elegido: detenida ? null : elegido, modalidad, frase_completa: frase, entregado: detenida ? null : entregado, detenida, variante: null });
// ACT-20: oportunidad de generalización registrada.
const general = (n, dia, habilidad, contexto, situacion, apoyo, fuente, evidencia, observacion) => ({ id: `G-ficticio-${n}`, tipo: 'generalizacion', actividad: 'ACT-20', codigo: NINO_DEMO, habilidad, contexto, situacion, nivel: { ninguno: 'Sin apoyo', visual: 'Apoyo visual', gestual: 'Gestual', verbal: 'Verbal', fisico: 'Físico' }[apoyo], apoyo, observacion, texto: observacion, fuente, evidencia, fecha: BASE + dia * DIA, registrado: BASE + dia * DIA + 3600000, persona: 'ficticia', ficticio: true });
const CONTEXTO = { casa: 'Casa', aula: 'Aula', comunidad: 'Comunidad', terapia: 'Terapia (fuera de la tableta)' };

const D = ['tomar', 'cepillar', 'enjuagar'];
const V = ['calzon', 'pantalon', 'playera', 'zapatos'];

export const ESCENARIOS = [
  {
    id: 'E1-adquisicion',
    titulo: 'Habilidades en adquisición',
    muestra: ['Aciertos que suben sesión a sesión en ACT-02 y ACT-07', 'Errores de orden en ACT-18 que disminuyen, con apoyo del primer paso al principio'],
    parametros: { semilla: 11, secuencia: [['familiarizacion', 1], ['fase1', 3], ['fase3', 4]], perfil: { base: 0.45, omite: 0.02, anticipa: 0.01 }, ajuste: (n) => ({ base: Math.min(0.92, 0.42 + 0.07 * n) }), dias: [0, 2, 4, 7, 9, 11, 14, 16] },
    transformaciones: ['Fechas espaciadas cada 2 o 3 días.'],
    prototipos: [rutina(1, 'dientes', 'B2', D, ['cepillar', 'tomar', 'enjuagar'], { apoyo: true }), rutina(5, 'dientes', 'B2', D, ['tomar', 'enjuagar', 'cepillar']), rutina(10, 'dientes', 'B2', D, D), rutina(15, 'dientes', 'B3', D, D)],
    generalizacion: [],
  },
  {
    id: 'E2-consolidada-retencion',
    titulo: 'Aparentemente consolidada, con retención',
    muestra: ['Aciertos altos y estables', 'Un intervalo de 12 días sin práctica y sesiones posteriores (retención, no repetición inmediata)'],
    parametros: { semilla: 12, secuencia: [['familiarizacion', 1], ['fase1', 3], ['fase3', 4]], perfil: { base: 0.93, omite: 0.01, anticipa: 0.01 }, dias: [0, 2, 4, 6, 8, 10, 22, 24] },
    transformaciones: ['Fechas: 12 días sin sesiones entre la sesión 6 y la 7.'],
    prototipos: [rutina(3, 'dientes', 'B2', D, D), rutina(9, 'dientes', 'B3', D, D), rutina(23, 'dientes', 'B3', D, D)],
    generalizacion: [],
  },
  {
    id: 'E3-apoyos',
    titulo: 'Respuestas con distintos niveles de apoyo',
    muestra: ['Respuestas marcadas con apoyo gestual, verbal o físico que el motor separa de las respuestas sin apoyo', 'ACT-19 con respuesta por interruptores y registrada por el adulto'],
    parametros: { semilla: 13, secuencia: [['familiarizacion', 1], ['fase1', 2], ['fase3', 4]], perfil: { base: 0.72, omite: 0.03, anticipa: 0.01 }, dias: [0, 2, 4, 7, 9, 11, 14], apoyo: (n, k) => (n >= 3 && n <= 6 && k % 5 < 2 ? ['gestual', 'verbal', 'fisico'][(n + k) % 3] : null) },
    transformaciones: ['En las sesiones 3 a 6, 2 de cada 5 respuestas marcadas con apoyo del terapeuta (gestual, verbal o físico, rotando).'],
    prototipos: [rutina(4, 'vestirse', 'B3', V, ['calzon', 'pantalon', 'playera', 'zapatos'], { apoyo: true }), eleccion(4, 'comida', 'B2', ['manzana', 'galleta', 'leche'], 'galleta', { modalidad: 'interruptores' }), eleccion(9, 'juego', 'B2', ['pelota', 'bloques', 'burbujas'], 'burbujas', { modalidad: 'adulto' }), eleccion(14, 'comida', 'B4', ['manzana', 'plátano', 'galleta', 'leche'], 'plátano', { frase: false })],
    generalizacion: [],
  },
  {
    id: 'E4-omisiones-variabilidad',
    titulo: 'Omisiones y variabilidad entre sesiones',
    muestra: ['Sesiones alternas con muchas omisiones y aciertos bajos', 'Tendencia incierta: el intervalo de confianza es ancho'],
    parametros: { semilla: 14, secuencia: [['familiarizacion', 1], ['fase1', 3], ['fase3', 4]], perfil: { base: 0.8, omite: 0.02, anticipa: 0.02 }, ajuste: (n) => (n % 2 ? { base: 0.88, omite: 0.02 } : { base: 0.55, omite: 0.22 }), dias: [0, 2, 4, 7, 9, 11, 14, 16] },
    transformaciones: ['Sesiones pares con probabilidad de omisión de 22 % y aciertos más bajos (parámetro del simulador).'],
    prototipos: [rutina(2, 'comer', 'B2', ['lavar', 'sentarse', 'comer'], ['lavar', 'sentarse'], { detenida: true }), eleccion(7, 'juego', 'B1', ['pelota', 'bloques'], null, { detenida: true }), eleccion(11, 'juego', 'B1', ['pelota', 'bloques'], 'pelota')],
    generalizacion: [],
  },
  {
    id: 'E5-generalizacion',
    titulo: 'Generalización a otros contextos',
    muestra: ['Aciertos altos en la tableta', 'Registros de ACT-20 en casa, aula y terapia, de fuentes distintas: un reporte de la familia no es una observación directa'],
    parametros: { semilla: 15, secuencia: [['familiarizacion', 1], ['fase1', 3], ['fase2', 2], ['fase3', 2]], perfil: { base: 0.97, omite: 0.01, anticipa: 0.01 }, dias: [0, 2, 4, 6, 8, 10, 12, 14] },
    transformaciones: ['Incluye la fase 2 (dos modalidades de presentación).'],
    prototipos: [rutina(6, 'dientes', 'B3', D, D), eleccion(8, 'comida', 'B3', ['manzana', 'plátano', 'galleta'], 'manzana')],
    generalizacion: [
      general(1, 9, 'HAB-CR-01', CONTEXTO.casa, 'Al guardar juguetes, señaló el objeto que se le nombró.', 'ninguno', 'familia', 'reporte', 'Reporte de la familia en la entrevista.'),
      general(2, 11, 'HAB-CR-01', CONTEXTO.aula, 'En la asamblea tomó la tarjeta del objeto nombrado.', 'gestual', 'docente', 'reporte', 'Lo cuenta la docente; con un gesto de apoyo.'),
      general(3, 13, 'HAB-CR-01', CONTEXTO.terapia, 'Con objetos reales en la mesa, entregó el que se le pidió.', 'ninguno', 'profesional', 'directa', 'Observación directa del profesional, fuera de la tableta.'),
      general(4, 15, 'HAB-HA-01', CONTEXTO.casa, 'Siguió la secuencia de lavarse los dientes con la tira de pictogramas.', 'visual', 'familia', 'reporte', 'Reporte de la familia; con apoyo visual.'),
    ],
  },
  {
    id: 'E6-datos-insuficientes',
    titulo: 'Datos insuficientes',
    muestra: ['Solo la familiarización y una sesión: el motor debe decir que no alcanza la evidencia y no recomendar cambios específicos'],
    parametros: { semilla: 16, secuencia: [['familiarizacion', 1], ['fase1', 1]], perfil: { base: 0.75, omite: 0.03, anticipa: 0.02 }, dias: [0, 3] },
    transformaciones: [],
    prototipos: [rutina(3, 'dientes', 'B1', ['tomar', 'enjuagar'], ['tomar', 'enjuagar'])],
    generalizacion: [],
  },
  {
    id: 'E7-baja-calidad',
    titulo: 'Datos de baja calidad',
    muestra: ['Muchas respuestas anticipadas y omisiones', 'Sesiones terminadas antes por el adulto: el motor debe bajar la confianza o excluirlas'],
    parametros: { semilla: 17, secuencia: [['familiarizacion', 1], ['fase1', 2], ['fase3', 2]], perfil: { base: 0.7, omite: 0.25, anticipa: 0.2 }, dias: [0, 2, 4, 7, 9], terminadas: { 3: 'Cansancio o falta de interés', 5: 'Fallo técnico' }, fallos: (n, k) => n >= 2 && k % 5 < 2 },
    transformaciones: ['Sesiones 3 y 5 marcadas como terminadas antes por el adulto, con su motivo.', 'Desde la sesión 2, 2 de cada 5 ensayos marcados con fallo técnico de audio (peso de calidad 0).'],
    prototipos: [rutina(4, 'dormir', 'B2', ['pijama', 'dientes', 'cama'], ['dientes'], { detenida: true })],
    generalizacion: [],
  },
];

export async function generarEscenarios() {
  const out = [];
  for (const e of ESCENARIOS) {
    const { semilla, secuencia, perfil, ajuste, dias, apoyo, terminadas, fallos } = e.parametros;
    const h = await historia({ semilla, secuencia, perfil, ajuste, dias, apoyo, terminadas, fallos });
    out.push({ marca: MARCA, ficticio: true, id: e.id, titulo: e.titulo, muestra: e.muestra, transformaciones: e.transformaciones, generado_con: 'tools/escenarios-revision.mjs (simulador con el motor real; semilla fija)', historia: h, prototipos: e.prototipos.map((r) => ({ ...r, demostracion: true, escenario: e.id })), generalizacion: e.generalizacion });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = new URL('../docs/review/escenarios/', import.meta.url);
  mkdirSync(dir, { recursive: true });
  const todos = await generarEscenarios();
  for (const e of todos) writeFileSync(new URL(`${e.id}.json`, dir), JSON.stringify(e) + '\n');
  const indice = { marca: MARCA, escenarios: todos.map((e) => ({ id: e.id, titulo: e.titulo, muestra: e.muestra, transformaciones: e.transformaciones, sesiones: e.historia.sesiones.length, ensayos: e.historia.ensayos.length, act18: e.prototipos.filter((r) => r.actividad === 'ACT-18').length, act19: e.prototipos.filter((r) => r.actividad === 'ACT-19').length, act20: e.generalizacion.length })) };
  writeFileSync(new URL('indice.json', dir), JSON.stringify(indice, null, 1) + '\n');
  for (const e of indice.escenarios) console.log(`${e.id}: ${e.sesiones} sesiones, ${e.ensayos} ensayos, ACT-18 ${e.act18}, ACT-19 ${e.act19}, ACT-20 ${e.act20}`);
}
