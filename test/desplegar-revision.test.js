// El despliegue del entorno de revisión (Cloudflare Pages + Access) solo corre si Luis lo activa, solo
// desde revision-especialistas, después de toda la suite, y sin ningún secreto en el repositorio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const flujo = readFileSync(new URL('../.github/workflows/desplegar-revision.yml', import.meta.url), 'utf8');
const pasos = flujo.slice(flujo.indexOf('steps:'));

test('solo despliega una etiqueta revision-vN de revision-especialistas, y solo si DESPLEGAR_REVISION vale «si»', () => {
  assert.match(flujo, /if: vars\.DESPLEGAR_REVISION == 'si' && startsWith\(github\.ref, 'refs\/tags\/revision-v'\)/);
  assert.match(flujo, /push:\s*\n\s+tags: \['revision-v\*'\]/);
  assert.doesNotMatch(flujo, /workflow_dispatch|pull_request/, 'nada se despliega desde un PR ni a mano sin etiqueta');
  assert.match(flujo, /git merge-base --is-ancestor "\$GITHUB_SHA" origin\/revision-especialistas/);
  assert.doesNotMatch(flujo, /branches: \[main\]/, 'main no se despliega a Cloudflare desde aquí');
  assert.match(flujo, /permissions:\s*\n\s+contents: read/);
});

test('corre toda la suite y la revisión del banco antes de publicar', () => {
  const prueba = pasos.indexOf('run: npm test');
  const banco = pasos.indexOf('run: npm run check-items');
  const publica = pasos.indexOf('pages deploy');
  assert.ok(prueba > 0 && banco > prueba && publica > banco);
});

test('ningún secreto ni correo en el flujo: solo referencias a secretos de GitHub', () => {
  assert.match(flujo, /CLOUDFLARE_API_TOKEN: \$\{\{ secrets\.CLOUDFLARE_API_TOKEN \}\}/);
  assert.match(flujo, /CLOUDFLARE_ACCOUNT_ID: \$\{\{ secrets\.CLOUDFLARE_ACCOUNT_ID \}\}/);
  assert.doesNotMatch(flujo, /@[a-z0-9-]+\.[a-z]{2,}/i, 'sin correos');
  assert.doesNotMatch(flujo, /[A-Za-z0-9_-]{40,}/, 'sin cadenas que parezcan tokens');
  assert.match(flujo, /wrangler@4\.173\.1/, 'versión fija de Wrangler');
});
