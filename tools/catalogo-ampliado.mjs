// Escribe docs/models/catalogo-ampliado.md desde el registro de modelos (src/inteligencia/registro-modelos.js),
// así el catálogo y el código dicen lo mismo. Uso: node tools/catalogo-ampliado.mjs
import { writeFileSync } from 'node:fs';
import { MODELOS, ESTADOS_MODELO } from '../src/inteligencia/registro-modelos.js';

const USO = { recomendaciones: 'Puede respaldar recomendaciones (nivel 2)', descriptivo: 'Solo describe en #modelos', ninguno: 'Sin uso' };
const fila = (k, v) => `| ${k} | ${String(v ?? '—').replace(/\|/g, '\\|')} |`;

const cuenta = (campo, valor) => MODELOS.filter((m) => m[campo] === valor).length;
const tabla = Object.keys(ESTADOS_MODELO).map((e) => `| ${ESTADOS_MODELO[e]} | ${cuenta('estado', e)} |`).join('\n');

const cuerpo = MODELOS.map((m) =>
  [
    `### ${m.id}. ${m.nombre}`,
    '',
    '| Campo | Contenido |',
    '| --- | --- |',
    fila('Estado', ESTADOS_MODELO[m.estado]),
    fila('Uso', USO[m.uso]),
    fila('Tipo', m.tipo === 'educativo' ? 'Educativo' : 'Exploratorio'),
    fila('Módulo', m.modulo ? `\`${m.modulo}\`` : 'Ninguno'),
    fila('Problema que resuelve', m.problema),
    fila('Fundamento', m.fundamento),
    fila('Datos necesarios', m.datos),
    fila('Tamaño mínimo', m.minimo),
    fila('Supuestos', m.supuestos),
    fila('Entrenamiento', m.entrenamiento),
    fila('Calibración', m.calibracion),
    fila('Incertidumbre', m.incertidumbre),
    fila('Validación', m.validacion),
    fila('Limitaciones', m.limitaciones),
    '',
  ].join('\n'),
).join('\n');

const doc = `# Catálogo ampliado de modelos y componentes analíticos

Etapa 7 (motor de inteligencia adaptativa). **Este archivo lo genera \`node tools/catalogo-ampliado.mjs\` desde \`src/inteligencia/registro-modelos.js\`; no se edita a mano.** \`test/inteligencia.test.js\` comprueba que cada componente del registro esté aquí.

Amplía el catálogo de la etapa 4 (\`docs/modelos/catalogo.md\`, los 12 modelos del anexo M, con sus diez campos) a ${MODELOS.length} componentes evaluados. Que un componente esté en la lista **no** quiere decir que se use: la lista también registra lo que se evaluó y se descartó, y por qué.

## Reglas comunes

- **Nada está validado con niños.** «Implementado» quiere decir que el cálculo existe y tiene prueba sintética.
- **Solo los componentes con uso «Puede respaldar recomendaciones» entran en el motor** (regla R7 de \`docs/ai/guardrails.md\`). Todos son reglas transparentes o modelos bayesianos simples con su incertidumbre visible. Los exploratorios solo describen.
- **No se entrena con datos simulados para aparentar validación.** Las pruebas sintéticas comprueban el cálculo (recuperar parámetros conocidos), nada más.
- **Ningún resultado se convierte en una etiqueta del niño.** Cada estado se recalcula con la siguiente sesión.
- **Ningún componente usa datos de un niño para otro.** Los que necesitan datos de muchos niños (MOD-11, MOD-14, MOD-15, MOD-23, MOD-24) solo se estiman fuera de la tableta, en el espacio de investigación, con consentimiento de investigación.
- **La velocidad no decide.** Los modelos de tiempos (MOD-01, MOD-02) describen; ninguna recomendación sube la dificultad por responder rápido.

## Resumen

| Estado | Componentes |
| --- | --- |
${tabla}

Componentes que el motor usa para recomendar: ${MODELOS.filter((m) => m.uso === 'recomendaciones').map((m) => m.id).join(', ')}.

## Redundancia y coste

- **BKT (MOD-17) y Beta–Bernoulli (MOD-18)** se solapan a propósito: el primero pesa más lo reciente; el segundo es el criterio A9 del Protocolo. El dominio pide que los dos coincidan; si no, la habilidad queda «emergente» y la pantalla explica por qué.
- **Retención (MOD-05 y MOD-22)**: MOD-05 cuenta sesiones (diseño del Catálogo 7.2) y MOD-22 cuenta días. Se mantienen los dos hasta comparar con los datos del piloto cuál sirve más.
- **Knowledge Tracing profundo (MOD-16)** queda descartado: duplica a BKT con más datos de los que habrá y sin incertidumbre.
- **Bandido contextual**: evaluado dentro de MOD-19 y descartado para decisiones, porque experimentaría solo con niños. Toda comparación de estrategias pasa por un plan n-de-1 que decide el profesional.
- **Coste en la tableta**: el motor completo tarda unos 30 ms con 12 sesiones (niño de demostración, Node en la computadora de desarrollo); los modelos del anexo M siguen en su Web Worker.

## Componentes

${cuerpo}`;

writeFileSync(new URL('../docs/models/catalogo-ampliado.md', import.meta.url), doc);
console.log(`docs/models/catalogo-ampliado.md: ${MODELOS.length} componentes.`);
