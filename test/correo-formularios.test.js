// Tanda 11: el correo al que se envían el F3 y el formulario de opinión, en un solo lugar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CORREO_FORMULARIOS } from '../src/contacto.js';

test('F3 y opinión usan el correo decidido', () => {
  assert.equal(CORREO_FORMULARIOS, 'nazariegosantomeluis@gmail.com');
  for (const r of ['src/f3.js', 'src/opinion.js']) {
    const s = readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
    assert.match(s, /import \{ CORREO_FORMULARIOS as CORREO \} from '\.\/contacto\.js';/, r);
    assert.doesNotMatch(s, /@gmail\.com/, r);
  }
});
