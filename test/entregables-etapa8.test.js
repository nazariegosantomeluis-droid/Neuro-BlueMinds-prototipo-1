// Etapa 8: los entregables documentales existen y el paquete de revisión dice lo mismo que el código.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { REGLAS } from '../src/inteligencia/reglas.js';
import { REGLAS_RECOMENDACION } from '../src/inteligencia/recomendador.js';
import { VERSION_MOTOR } from '../src/inteligencia/parametros.js';

const leer = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('los trece documentos de la etapa 8 existen', () => {
  for (const d of ['docs/vision/neuro-blueminds-3.md', 'docs/education/act-18-mi-rutina.md', 'docs/education/act-19-elige-y-pide.md', 'docs/education/act-20-lo-uso-en-mi-dia.md', 'docs/architecture/generative-education-ai.md', 'docs/architecture/activity-generator.md', 'docs/architecture/longitudinal-intelligence.md', 'docs/architecture/multimodal-platform.md', 'docs/design/design-system.md', 'docs/design/motion-system.md', 'docs/design/3d-experiences.md', 'docs/validation/specialist-review-package.md', 'docs/launch/release-readiness.md'])
    assert.ok(existsSync(new URL(`../${d}`, import.meta.url)), d);
});

test('el paquete de revisión está al día con el código (node tools/paquete-revision.mjs)', () => {
  const p = leer('docs/validation/specialist-review-package.md');
  assert.match(p, new RegExp(`motor ${VERSION_MOTOR.replace(/\./g, '\\.')}`));
  for (const h of JSON.parse(leer('config/mapa-habilidades.json')).habilidades) assert.ok(p.includes(`| ${h.id} |`), h.id);
  for (const r of [...Object.keys(REGLAS), ...Object.keys(REGLAS_RECOMENDACION)]) assert.ok(p.includes(`| ${r} |`), r);
  for (const a of JSON.parse(leer('config/actividades-prototipo.json')).actividades) assert.ok(p.includes(`### ${a.id}`), a.id);
  assert.doesNotMatch(p, /☑|aprobada el \d/, 'no hay aprobaciones marcadas');
});
