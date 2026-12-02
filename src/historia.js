// Historial resumido que queda en la tableta tras el recibo (Arquitectura 6.1 y 9.3; decisión de las
// tandas 9 y 10). Cuando llega el recibo firmado de un lote, los ensayos de sus sesiones salen de la
// tableta y de cada sesión queda solo su resumen:
//
// - resumen de la sesión: actividades, bandas recorridas, ensayos, válidos y calidad;
// - los indicadores ya calculados (A1 a A12, las mismas filas de indicadores.csv);
// - por actividad, lo de la línea base: las proporciones de omisiones y prematuras de cada ventana de
//   10 ensayos válidos (regulación, Modelo 9.2) con la calidad de la actividad, y los aciertos y
//   respuestas (lectura de ACT-02);
// - por actividad, los contadores de dominio por ítem o concepto acumulados hasta esta sesión (A9,
//   sondas y presentación distribuida) y los conceptos ya sondeados;
// - bloques: actividad, banda, modalidad y las líneas del resumen de la pantalla «Sesiones».
//
// Lo mínimo que se agrega, porque el panel y la regla lo necesitan y no sale de un resumen:
// - A10 mira la presentación anterior del mismo ítem, aunque sea de otra sesión: queda la última
//   presentación de cada ítem (si fue error, si fue sonda y la opción elegida), acumulada.
// - Las lecturas de ACT-07 (decisión P10) llevan un intervalo bootstrap sobre los ensayos acumulados
//   de la fase 3: quedan, de cada ensayo de ACT-07 que cuenta, si la regla cambió, si acertó y su
//   tiempo. Sin el ítem ni la hora.
// - La ficha de calidad del dato (modo clínico) compara con las sesiones previas: quedan sus medidas.
//
// Nada de esto identifica al niño: va con su código seudónimo, como el resto del registro.
// test/historia.test.js comprueba que el panel, los indicadores, la regla, el dominio, las sondas y la
// pantalla de sesiones dan lo mismo antes y después del recibo.
import { calcularIndicadores, ultimoAcumulado } from './indicadores/exportar.js';
import { calidadDeSesion, utilizable, ultimasPresentaciones } from './indicadores/nucleo.js';
import { estadoDeDominio, criterioDe, unidadDe, unidadesDominadas } from './indicadores/dominio.js';
import { proporcionesPorVentana, lineaBaseRegulacion } from './adaptacion.js';
import { paresACT07 } from './panel/panel.js';
import { conceptoDeFila, sesionesEnOrden } from './sondas.js';
import { bloquesDeSesion, lineasDeBloqueEnSesion, indiceDeItems } from './sesiones.js';
import { medidasDeSesion } from './clinico/ficha-calidad.js';
import { conHistoria } from './ninos.js';

export const VERSION_RESUMEN = '0.1.0';
export const RESUMEN_KEY = 'neuro-blueminds.resumenes';
export const COLUMNAS_RESUMEN = [
  'sesion_id', 'codigo_nino', 'modo_fase', 'version_resumen', 'ensayos', 'validos', 'calidad',
  'recorridas', 'bloques', 'indicadores', 'por_actividad', 'medidas',
];

// Código del ensayo de ACT-07 → regla.
export const reglasACT07 = (items) => new Map(items.filter((i) => i.actividad === 'ACT-07' && i.ensayos).flatMap((i) => i.ensayos.map((e) => [e.codigo, e.regla])));

const enOrden = (sesiones, ids) => sesiones.filter((s) => ids.has(s.sesion_id));

// Resúmenes de las sesiones `ids` (las de un lote con recibo), en el orden de sesiones.csv.
// ensayos: todos los que siguen en la tableta, en la forma exportada; resumenes: los que ya había.
// config: fichas/sesion.json (qué se ve en cada modo de fase).
export function resumirSesiones(ids, { sesiones, ensayos, resumenes = [], fichas = {}, items = [], config = null }) {
  const porCodigo = new Map(items.map((i) => [i.codigo, i]));
  const conceptoFila = conceptoDeFila(porCodigo);
  const indice = indiceDeItems(items);
  const reglas = reglasACT07(items);
  const nuevos = [];
  for (const s of enOrden(sesiones, new Set(ids))) {
    const todos = [...resumenes, ...nuevos];
    // De una sesión ya resumida cuenta su resumen, no sus filas (las del lote siguen aquí hasta borrarse).
    const resumidas = new Set(todos.map((r) => r.sesion_id));
    const vigentes = ensayos.filter((r) => !resumidas.has(r.sesion_id));
    const filas = vigentes.filter((r) => r.sesion_id === s.sesion_id);
    const delNino = conHistoria(s.sesion_id) ? sesiones.filter((x) => x.codigo_nino === s.codigo_nino && conHistoria(x.sesion_id)) : [s];
    const hasta = delNino.slice(0, delNino.findIndex((x) => x.sesion_id === s.sesion_id) + 1);
    const idsHasta = new Set(hasta.map((x) => x.sesion_id));
    const anteriores = new Set([...idsHasta].filter((id) => id !== s.sesion_id));
    const indicadores = calcularIndicadores(
      vigentes.filter((r) => idsHasta.has(r.sesion_id)),
      hasta,
      { fichas, items, resumenes: todos.filter((r) => anteriores.has(r.sesion_id)) },
    ).filter((x) => x.sesion_id === s.sesion_id);
    const actividades = [...new Set(filas.map((r) => r.actividad))];
    const por_actividad = {};
    for (const a of actividades) {
      const deA = filas.filter((r) => r.actividad === a);
      const ficha = fichas[a];
      const previo = conHistoria(s.sesion_id) ? ultimoAcumulado(todos, anteriores, s.codigo_nino, a) : null;
      const previas = conHistoria(s.sesion_id) ? vigentes.filter((r) => anteriores.has(r.sesion_id) && r.codigo_nino === s.codigo_nino && r.actividad === a) : [];
      const resp = deA.filter((x) => utilizable(x) && !x.sonda && !x.omision);
      const criterio = criterioDe(ficha);
      const dominio = estadoDeDominio([...previas, ...deA], { unidad: unidadDe(ficha, porCodigo), criterio, inicial: previo?.dominio ?? [] });
      const dominioSondas = estadoDeDominio([...previas, ...deA], { unidad: (r) => conceptoFila(r) ?? r.item, criterio, inicial: previo?.dominio_sondas ?? [] });
      por_actividad[a] = {
        calidad: calidadDeSesion(deA),
        ventanas: proporcionesPorVentana(deA),
        respuestas: { aciertos: resp.filter((x) => x.acierto).length, n: resp.length },
        dominio: [...dominio.entries()],
        dominio_sondas: [...dominioSondas.entries()],
        sondeados: [...new Set([...(previo?.sondeados ?? []), ...[...previas, ...deA].filter((r) => r.sonda).map(conceptoFila)])],
        ultimas: [...ultimasPresentaciones([...previas, ...deA], previo?.ultimas ?? []).entries()],
        ...(a === 'ACT-07' ? { pares: paresACT07(deA, reglas) } : {}),
      };
    }
    const bloques = bloquesDeSesion(filas);
    nuevos.push({
      sesion_id: s.sesion_id,
      codigo_nino: s.codigo_nino ?? null,
      modo_fase: s.modo_fase ?? null,
      version_resumen: VERSION_RESUMEN,
      ensayos: filas.length,
      validos: filas.filter(utilizable).length,
      calidad: calidadDeSesion(filas),
      recorridas: actividades.map((a) => [a, [...new Set(filas.filter((r) => r.actividad === a).map((r) => r.banda))]]),
      bloques: bloques.map((b, k) => ({
        bloque: b.bloque,
        actividad: b.filas[0].actividad,
        banda: b.filas[0].banda,
        modalidad: b.filas[0].modalidad,
        ensayos: b.filas.length,
        lineas: lineasDeBloqueEnSesion(b, s, fichas, indice, bloques.slice(0, k).flatMap((x) => x.filas), config),
      })),
      indicadores,
      por_actividad,
      medidas: medidasDeSesion(filas),
    });
  }
  return nuevos;
}

// ---------- Lo que leen la regla, las sondas y la ficha de calidad ----------

// Sesiones resumidas del niño con la actividad, en orden, sin la de hoy.
const resumidasCon = (resumenes, codigo, actividad, hoy) => resumenes.filter((r) => r.codigo_nino === codigo && r.sesion_id !== hoy && r.por_actividad?.[actividad]);

// Línea base de la regulación (regla de adaptación): filas del niño en la actividad que siguen en
// la tableta y sesiones resumidas.
export function lineaBaseDeRegulacion({ resumenes, filas, codigo, actividad, hoy }) {
  const resumidas = resumidasCon(resumenes, codigo, actividad, hoy).map((r) => ({ sesion_id: r.sesion_id, modo_fase: r.modo_fase, calidad: r.por_actividad[actividad].calidad, ventanas: r.por_actividad[actividad].ventanas }));
  return lineaBaseRegulacion(filas, resumidas);
}

// Sondas y presentación distribuida: unidades que ya alcanzaron el dominio (unidad → sesión), los
// conceptos ya sondeados y las sesiones del niño con la actividad, en orden. unidad: la de las
// sondas (concepto o ítem); concepto: el concepto de una fila (o null).
export function historiaDeSondas({ resumenes, filas, codigo, actividad, hoy, unidad, concepto, criterio }) {
  const resumidas = resumidasCon(resumenes, codigo, actividad, hoy);
  const ultimo = resumidas.at(-1)?.por_actividad[actividad] ?? null;
  return {
    alcanzados: unidadesDominadas(filas, { unidad, criterio, inicial: ultimo?.dominio_sondas ?? [] }),
    sondeados: new Set([...(ultimo?.sondeados ?? []), ...filas.filter((r) => r.sonda).map(concepto)]),
    sesiones: [...resumidas.map((r) => ({ sesion_id: r.sesion_id, modo_fase: r.modo_fase ?? null })), ...sesionesEnOrden(filas)],
  };
}

// Medidas de calidad de las sesiones previas del niño (ficha de calidad del dato).
export const medidasPrevias = ({ resumenes, codigo, hoy }) => resumenes.filter((r) => r.codigo_nino === codigo && r.sesion_id !== hoy).map((r) => r.medidas);
