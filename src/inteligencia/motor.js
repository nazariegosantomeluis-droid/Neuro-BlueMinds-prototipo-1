// Adaptive Learning Intelligence Engine (etapa 7). Punto de entrada único y puro del motor:
// OBSERVAR → COMPRENDER → PLANIFICAR, más la evaluación de las decisiones (EVALUAR → APRENDER).
// ENSEÑAR y ADAPTAR dentro de la sesión siguen en el motor de ensayos y en la regla C8 con su
// envolvente C9, que este módulo no importa ni cambia.
//
// Contrato: analizar(entrada) → salida. No toca el DOM, no escribe nada y no llama a la red. Recibe el
// historial de UN niño; si llega una sesión de otro niño, se niega (no se comparan niños entre sí ni
// se usan datos de un niño para otro).
import { concordanciaDe } from './concordancia.js';
import { calibracionDelMotor } from './calibracion.js';
import { VERSION_MOTOR, huellaDelMotor } from './parametros.js';
import { cargarMapa, cobertura } from './mapa.js';
import { construirPerfil } from './perfil.js';
import { recomendar } from './recomendador.js';
import { anomalias } from './calidad.js';
import { evaluarDecision, resumenPorRegla } from './decisiones.js';
import { siguientesOportunidades, panorama } from './oportunidades.js';

export class MotorError extends Error {}

export function analizar({ historial = [], fichas = {}, mapa, nino = null, guardado = {}, estudio = false, ahora = Date.now() }) {
  const codigos = new Set(historial.map((h) => h.sesion?.codigo_nino).filter(Boolean));
  if (codigos.size > 1 || (nino && codigos.size === 1 && !codigos.has(nino.codigo))) throw new MotorError('El motor analiza a un solo niño a la vez.');
  cargarMapa(mapa, fichas);
  const { objetivos = [], contexto = null, registros = [], decisiones = [], plan = null } = guardado;
  if (estudio) return { version: VERSION_MOTOR, desactivado: true, motivo: 'Modo de estudio: el motor adaptativo no se usa (R1).' };
  const perfil = construirPerfil({ historial, fichas, mapa, nino, contexto, objetivos, registros, ahora });
  const { recomendaciones, bloqueadas, reglas } = recomendar({ perfil, mapa, fichas, nino, contexto, objetivos, estudio, ahora });
  const evaluaciones = Object.fromEntries(decisiones.map((d) => [d.id, evaluarDecision(d, perfil.observaciones)]));
  const decididas = new Set(decisiones.map((d) => d.recomendacion.id));
  const oportunidades = siguientesOportunidades({ perfil, mapa, fichas, nino, contexto, objetivos, decisiones, estudio, ahora });
  return {
    version: VERSION_MOTOR,
    huella: huellaDelMotor(),
    generado: ahora,
    perfil,
    plan,
    // L12: segunda lectura con MOD-07 y MOD-08 junto a las recomendaciones de dificultad o apoyo.
    recomendaciones: recomendaciones.map((r) => {
      const c = concordanciaDe(r, perfil.observaciones);
      return { ...r, ...(c ? { concordancia: c } : {}), decidida: decididas.has(r.id) };
    }),
    bloqueadas: [...bloqueadas, ...oportunidades.bloqueadas],
    oportunidades: { ...oportunidades, alternativas: oportunidades.alternativas.map((a) => ({ ...a, decidida: decididas.has(a.id) })) },
    panorama: panorama(perfil, objetivos),
    reglas,
    cobertura: cobertura(mapa),
    anomalias: anomalias(perfil.observaciones),
    // MOD-29 (lote L11): ¿acierta el motor en lo que espera con este niño? Describe; no cambia nada.
    calibracion: calibracionDelMotor(perfil.observaciones, fichas),
    evaluaciones,
    resumenReglas: resumenPorRegla(decisiones, evaluaciones),
  };
}
