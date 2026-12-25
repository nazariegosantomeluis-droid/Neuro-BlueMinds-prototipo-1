// Escribe docs/validation/specialist-review-package.md desde la configuración y el código que corren
// (mapa de habilidades, parámetros del motor, reglas, actividades prototipo y registro de modelos), así
// los revisores ven exactamente lo que hace la plataforma. Uso: node tools/paquete-revision.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { PARAMETROS_MOTOR as M, VERSION_MOTOR, umbralesDePrecision } from '../src/inteligencia/parametros.js';
import { REGLAS } from '../src/inteligencia/reglas.js';
import { REGLAS_RECOMENDACION } from '../src/inteligencia/recomendador.js';
import { evidenciaDe, ESTADO_CLASIFICACION } from '../src/inteligencia/evidencia.js';
import { MODELOS } from '../src/inteligencia/registro-modelos.js';
import { NIVELES } from '../src/biblioteca/compuerta-prototipos.js';
import { ESTADOS_VISUALES } from '../src/inteligencia/grafo.js';

const j = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const mapa = j('config/mapa-habilidades.json');
const prot = j('config/actividades-prototipo.json');
const c = (x) => String(x ?? '—').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const pct = (x) => `${Math.round(100 * x)} %`;
const dom = new Map(mapa.dominios.map((d) => [d.id, d.nombre]));

const habilidades = mapa.habilidades
  .map((h) => `| ${h.id} | ${c(dom.get(h.dominio))} | ${c(h.nombre)} | ${c(h.definicionOperacional)} | ${c((h.actividades ?? []).map((a) => `${a.id} (${a.peso})`).join(', ') || h.sinActividad || 'Fuera de la tableta')} | ${c(h.estadoValidacion)} | | |`)
  .join('\n');
const reglasRec = Object.entries(REGLAS_RECOMENDACION).map(([k, r]) => `| ${k} | ${c(r.nombre)} | ${c(r.fundamento)} | ${c(evidenciaDe(k).nombre)} | | |`).join('\n');
const reglas1 = Object.entries(REGLAS).map(([k, t]) => `| ${k} | ${c(t)} | | |`).join('\n');
const umbrales = [2, 3, 4].map((o) => { const u = umbralesDePrecision(o); return `| ${o} | ${pct(u.azar)} | ${pct(u.bajo)} | ${pct(u.alto)} |`; }).join('\n');
const actividades = prot.actividades.map((a) => `### ${a.id} «${a.nombre}» (versión ${a.version})\n\n- Objetivo: ${a.objetivo}\n- Respuesta: ${a.respuesta}\n- Corrección: ${a.correccion}\n- Bandas: ${a.bandas.map((b) => `${b.id} ${b.descripcion}`).join('; ') || 'no aplica'}\n- Registro: ${a.registro.join(', ')}\n- Indicadores: ${a.indicadores}\n- Documento: \`${a.referencias[0]}\`\n- Decisión de la revisión clínica (nombre: ____): ☐ aprobada ☐ con cambios ☐ no aprobada — fecha: ____\n- Decisión de la revisión de medición (nombre: ____): ☐ aprobada ☐ con cambios ☐ no aprobada — fecha: ____\n`).join('\n');
const modelos = MODELOS.filter((m) => m.uso === 'recomendaciones').map((m) => `| ${m.id} | ${c(m.nombre)} | ${c(m.supuestos)} | ${c(m.minimo)} | ${c(m.limitaciones)} |`).join('\n');

const conceptos = j('items/conceptos.json').conceptos;
const banco = j('items/items.json').version;
const versionFicha = (id) => j(`fichas/${id}.json`).version;
const pictos = [...conceptos.map((x) => ({ id: x.id, nombre: x.nombre })), { id: 'terminar', nombre: 'fin de bloque («terminar»)' }]
  .map((x) => `| ${c(x.nombre)} | \`assets/picto/${x.id}.svg\` | | |`)
  .join('\n');

const doc = `# Paquete de revisión para especialistas

**Generado por \`node tools/paquete-revision.mjs\` desde la configuración y el código vigentes (motor ${VERSION_MOTOR}, mapa ${mapa.version}, configuración de actividades nuevas ${prot.version}). No se edita a mano.**

Para dos especialistas (nombres por confirmar): **revisión clínica y educativa** (psicología o terapia de lenguaje, con experiencia con niños autistas de 4 a 10 años): mapa de habilidades, actividades nuevas, ítems y pictogramas. **Revisión de medición y modelo matemático** (psicometría o estadística): criterios, umbrales, reglas y modelos. Cada uno acepta por escrito antes de empezar.

## Qué se pide

Revisar lo que la plataforma hace hoy y decir qué está bien, qué está mal y qué cambiar. **Nada de lo que sigue está aprobado ni validado con niños.** Ninguna aprobación se da por supuesta: las actividades nuevas siguen bloqueadas para niños reales hasta que los dos registren su decisión.

Puede revisarse en vivo en el entorno de revisión, \`https://autipal-revision.pages.dev\` (entran con su correo y un código que les llega; solo datos ficticios marcados como tales): Niños → niño de demostración → Plan de aprendizaje; Actividades → ACT-18 o ACT-19 → Probar en demostración.

## Niveles de validación

${NIVELES.map(([k, l], i) => `${i + 1}. **${l}** (\`${k}\`)`).join('\n')}

Hoy: el motor, el mapa y las actividades nuevas están en **técnicamente probada** (pruebas automáticas). Ninguna función está revisada, validada en contexto real, preparada para uso educativo ni autorizada para investigación.

## 1. Mapa de habilidades (${mapa.habilidades.length} habilidades, ${mapa.dominios.length} dominios)

No es un orden de desarrollo. Prerrequisitos solo sugeridos, con justificación, nunca obligatorios.

| Id | Dominio | Habilidad | Definición operacional | Actividades | Estado | Observación del revisor | Cambio pedido |
| --- | --- | --- | --- | --- | --- | --- | --- |
${habilidades}

**Preguntas**: ¿Las definiciones son observables y correctas? ¿Falta o sobra alguna habilidad? ¿Los dominios fuera de la tableta (atención conjunta, imitación) deben quedarse fuera? ¿Algún prerrequisito sugerido es inadecuado?

## 2. Criterios de dominio, consolidación, retención y generalización

| Criterio | Valor | Fuente |
| --- | --- | --- |
| θ* (precisión mínima) | ${pct(M.dominio.thetaEstrella)} | A9 del Protocolo, decisión D5 |
| Confianza P(θ > θ*) | ${pct(M.dominio.confianza)} | A9 |
| Oportunidades mínimas | ${M.dominio.oportunidadesMinimas} respuestas sin apoyo | Motor |
| Sesiones mínimas | ${M.dominio.sesionesMinimas} | Motor |
| Seguimiento por ensayo (BKT) | P(L) ≥ ${pct(M.dominio.bktUmbral)} con L0 ${M.bkt.pL0}, T ${M.bkt.pT}, S ${M.bkt.pS} declarados; G = 1/opciones | Corbett y Anderson (1995) |
| Retención | Precisión ≥ θ* en una sesión con 5 respuestas o más tras ${M.dominio.retencionDias} días o más sin práctica; repetir el mismo día o el siguiente no cuenta | Motor |
| Generalización | Variación de al menos una dimensión: otra actividad, otra modalidad, sondas con ejemplar reservado o registro fuera de la tableta (ACT-20) | Motor y Catálogo 7.3 |
| Consolidada | Dominio + retención + generalización (si la habilidad la admite) | Motor |

Estados del mapa visual (no son niveles clínicos): ${Object.values(ESTADOS_VISUALES).map((e) => e.nombre).join(', ')}.

**Preguntas (revisión de medición)**: ¿θ* 70 % con 95 % y 20 respuestas en 2 sesiones es razonable para tareas de 2 a 4 opciones? ¿Los parámetros declarados de BKT son plausibles o conviene otro esquema hasta tener datos? ¿7 días es un intervalo adecuado para hablar de retención?

## 3. Umbrales de dificultad

Relativos al azar g = 1/opciones: bajo = g + ${M.precision.bajoSobreAzar}(1 − g), alto = g + ${M.precision.altoSobreAzar}(1 − g); se exige probabilidad posterior > ${pct(M.precision.certeza)}. Con menos de ${M.reciente.minimo} respuestas: «datos insuficientes». Omisiones ≥ ${pct(M.omisiones.dificultad)} → «parece difícil» (sin leerlo como falta de capacidad). Apoyo ≥ ${pct(M.apoyo.alto)} → no se propone subir. La velocidad nunca decide.

| Opciones | Azar | Umbral bajo | Umbral alto |
| --- | --- | --- | --- |
${umbrales}

**Preguntas**: ¿Los cortes son adecuados? ¿Debería existir un margen distinto por actividad?

## 4. Reglas de recomendación

Nivel de evidencia de la práctica que propone cada regla (F4). ${ESTADO_CLASIFICACION} Se pide confirmarlo o corregirlo. En todas las reglas, los umbrales que las disparan son propuestas sin validar con niños.

**Hallazgo de MOD-28 (robustez de la decisión).** Con la ventana de 20 respuestas, el umbral alto de cada banda y la certeza de 0,8, toda decisión «parece fácil» queda a 1 o 2 errores de cambiar, con 2, 3, 4 o 6 opciones. ¿Es la prudencia deseada para subir de banda, o conviene otra ventana u otra certeza?

| Regla | Qué propone | Fundamento | Nivel de evidencia (propuesto) | Observación | Cambio |
| --- | --- | --- | --- | --- | --- |
${reglasRec}

## 5. Reglas de seguridad (nivel 1)

| Regla | Qué impide | Observación | Cambio |
| --- | --- | --- | --- |
${reglas1}

**Preguntas (revisión clínica)**: ¿Alguna recomendación podría causar daño o malestar? ¿Falta alguna regla de seguridad? ¿La regla de pausa (dos sesiones terminadas por malestar o cansancio) es sensible y específica?

## 6. Componentes que respaldan recomendaciones

| Id | Componente | Supuestos | Mínimo | Limitaciones |
| --- | --- | --- | --- | --- |
${modelos}

Catálogo completo de 27 componentes: \`docs/models/catalogo-ampliado.md\`.

## 7. Actividades nuevas

${actividades}
## 8. Asistente con IA

Diez tareas; ninguna decide. Salida con bloques que separan observaciones, datos, interpretaciones, propuestas y contenido generado; verificación de números contra la entrada. Sin intermediario publicado hoy. **Pregunta**: ¿qué tareas consideran útiles y cuáles riesgosas para el uso con familias?

## 9. Limitaciones conocidas

- Nada está validado con niños; los datos de la demostración son simulados con el motor real y están marcados como ficticios.
- Los umbrales y reglas son propuestas del equipo, no estimaciones.
- Las comparaciones antes y después son descriptivas; la causalidad solo con planes n-de-1.
- ACT-03 a ACT-17 siguen con contenido propuesto (D8).
- Los registros de la familia (ACT-20) son observaciones, no mediciones.

## 10. Pictogramas propios (banco ${banco})

Desde el 24 de diciembre de 2026 la plataforma usa solo pictogramas dibujados para AutiPal: se retiraron los de ARASAAC porque su licencia no permite el uso comercial. Se usan en ACT-02 (ficha ${versionFicha('ACT-02')}: la consigna de cada ítem y la práctica), ACT-06 (ficha ${versionFicha('ACT-06')}: los emblemas de las cajas), los prototipos ACT-18 y ACT-19, y la pantalla de fin de bloque. Ningún ítem cambió de concepto, opciones ni orden; solo la imagen de la consigna. Cada ensayo guarda la versión de su ficha, así que se distingue qué juego se usó en cada sesión.

Hoja con los ${conceptos.length + 1}: \`docs/design/capturas/pictogramas-propios.png\`. En la demostración: Actividades → ACT-02 «Pictograma e imagen» (vista del adulto con todos los ítems).

Puntos a revisar en especial:
- Partes del cuerpo (cabeza, nariz, dientes, panza, pelo): se dibuja la parte sola, sin una flecha que la señale sobre una figura.
- Variantes elegidas: pan = bolillo; galleta = de chispas; zapato = tenis escolar; tren = locomotora; camión = autobús urbano.
- «Terminar» es una flecha que se detiene contra una barra, sin palomita (la palomita significa «respuesta correcta»).
- Que cada pictograma corresponda a las tres fotografías de su ítem y se reconozca a 2,5 cm en la tableta calibrada.

| Concepto | Archivo | ¿Se reconoce y coincide con las fotografías? | Cambio pedido |
| --- | --- | --- | --- |
${pictos}

## 11. Registro de observaciones y cambios

| Fecha | Revisor | Sección | Observación | Cambio acordado | Versión que lo incorpora |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

Cuando haya una decisión, se registra aquí y en \`config/actividades-prototipo.json\` (campo \`revision\` de cada actividad: \`{ "decision": "aprobada", "fecha": "AAAA-MM-DD", "revisor": "…" }\`), con su entrada en \`docs/decisiones/registro.md\`. Solo entonces la compuerta permite el uso con niños reales.
`;
writeFileSync(new URL('../docs/validation/specialist-review-package.md', import.meta.url), doc);
console.log('docs/validation/specialist-review-package.md');
