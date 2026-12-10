// Etapa 4 de la evolución: catálogo de modelos (docs/modelos/catalogo.md) y calibración de la
// predicción.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calibracion, sigmoide, REQUISITOS } from '../src/modelos/prediccion.js';
import { MINIMO_EXGAUSS, MINIMO_EZ } from '../src/modelos/tiempos.js';
import { MINIMO_REFUERZO, MINIMO_CURVA, MINIMO_RETENCION } from '../src/modelos/aprendizaje.js';
import { MINIMO_TENDENCIA, FIABILIDAD_MINIMA, MINIMO_RED } from '../src/modelos/longitudinal.js';
import { MINIMO_IRT } from '../src/modelos/irt.js';
import { VERSION_RED, CALIDAD_MINIMA } from '../src/modelos/estado.js';
import { generador } from '../src/modelos/numerico.js';
import { entrenar } from '../tools/entrenar-prediccion.mjs';

const catalogo = readFileSync(new URL('../docs/modelos/catalogo.md', import.meta.url), 'utf8');
const CAMPOS = ['Pregunta', 'Variables', 'Supuestos', 'Mínimo', 'Estimación', 'Incertidumbre', 'Prueba sintética', 'Límites', 'Validación', 'Habilitar'];

test('cada modelo del catálogo tiene los diez campos, en orden', () => {
  const tablas = catalogo.split(/^### /m).slice(1).map((b) => b.split(/^## /m)[0]).filter((b) => b.includes('| Campo | Contenido |'));
  assert.equal(tablas.length, 12);
  for (const t of tablas) {
    const campos = [...t.matchAll(/^\| ([^|]+?) \|/gm)].map((m) => m[1]).filter((c) => c !== 'Campo' && !/^-+$/.test(c));
    assert.deepEqual(campos, CAMPOS, t.split('\n')[0]);
  }
});

test('los mínimos del catálogo son los del código', () => {
  const dice = (txt) => assert.ok(catalogo.includes(txt), `el catálogo debe decir «${txt}»`);
  dice(`\`MINIMO_EXGAUSS\` = ${MINIMO_EXGAUSS}`);
  dice(`\`MINIMO_EZ\` = ${MINIMO_EZ}`);
  dice(`\`MINIMO_REFUERZO\` = ${MINIMO_REFUERZO}`);
  dice(`\`MINIMO_CURVA\` = ${MINIMO_CURVA}`);
  dice(`\`MINIMO_RETENCION\` = ${MINIMO_RETENCION.demoras} demoras con ${MINIMO_RETENCION.ensayosPorDemora}`);
  dice(`\`MINIMO_TENDENCIA\` = ${MINIMO_TENDENCIA}`);
  dice(`\`FIABILIDAD_MINIMA\` = ${FIABILIDAD_MINIMA}`);
  dice(`\`MINIMO_RED\` = ${MINIMO_RED}`);
  dice(`\`MINIMO_IRT\` = ${MINIMO_IRT}`);
  dice(`\`CALIDAD_MINIMA\` = ${CALIDAD_MINIMA}`);
  dice(`versión \`${VERSION_RED}\``);
  dice(`\`REQUISITOS\` = ${REQUISITOS.sesiones} sesiones y AUC de validación ≥ ${REQUISITOS.auc.toFixed(2)}`);
});

test('calibración: pendiente cerca de 1 con probabilidades calibradas y menor de 1 si son exageradas', () => {
  const u = generador('calibracion');
  const p = Array.from({ length: 4000 }, () => 0.05 + 0.9 * u());
  const y = p.map((q) => (u() < q ? 1 : 0));
  const bien = calibracion(p, y);
  assert.ok(Math.abs(bien.pendiente - 1) < 0.15, `pendiente ${bien.pendiente}`);
  assert.ok(Math.abs(bien.intercepto) < 0.15);
  assert.ok(Math.abs(bien.diferenciaMedia) < 0.03);
  const logit = (q) => Math.log(q / (1 - q));
  const exagerada = calibracion(p.map((q) => sigmoide(2 * logit(q))), y);
  assert.ok(Math.abs(exagerada.pendiente - 0.5) < 0.1, `pendiente ${exagerada.pendiente}`);
  assert.equal(calibracion([0.2, 0.8, 0.3], [0, 1, 0]), null, 'con menos de 2 casos de cada clase no hay calibración');
});

test('el entrenamiento guarda la calibración de la validación agrupada por niño', () => {
  const u = generador('entrenar');
  const filas = [];
  for (let n = 0; n < 40; n++) {
    for (let k = 0; k < 6; k++) {
      const A5 = u() * 0.3;
      filas.push({ A1: u(), A3: u(), A4: u() * 0.1, A5, duracion_min: 10 + u() * 5, participacion: 3, y: u() < 0.15 + A5 * 2 ? 1 : 0, nino: `N${n}` });
    }
  }
  const m = entrenar(filas, { fecha: '2026-12-10' });
  assert.ok(m.calibracion_cv && Number.isFinite(m.calibracion_cv.pendiente));
  assert.ok(Number.isFinite(m.auc_cv));
});

test('los modelos evaluados y no agregados quedan con su motivo', () => {
  assert.match(catalogo, /Estados latentes entre sesiones/);
  assert.match(catalogo, /Ninguno de estos entra al producto solo para que parezca más avanzado/);
});
