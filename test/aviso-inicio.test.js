// Revisión integral, USA-02: un aviso que devuelve al inicio (por ejemplo, sin audio) se muestra
// arriba, recibe el foco y, en la sesión completa, no pide una modalidad que no se puede elegir.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NO_AUDIO_MSG, NO_AUDIO_SESION_MSG } from '../src/engine/trial.js';

const leer = (r) => readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');

test('la sesión completa sin audio dice qué hacer, sin pedir la modalidad visual', () => {
  assert.doesNotMatch(NO_AUDIO_SESION_MSG, /modalidad visual/);
  assert.match(NO_AUDIO_SESION_MSG, /volumen/);
  assert.match(NO_AUDIO_MSG, /modalidad visual/, 'el bloque suelto sí puede elegirla');
  assert.match(leer('src/app.js'), /if \(conAudio\.length && !\(await audio\.available\(conAudio\)\)\) return renderInicio\(NO_AUDIO_SESION_MSG\);/);
});

test('el aviso del inicio va arriba, debajo del título, y recibe el foco', () => {
  const inicio = leer('src/inicio.js');
  assert.match(inicio, /\$\{msg \? `<p class="mensaje aviso-inicio" role="alert" tabindex="-1" data-aviso-inicio>\$\{esc\(msg\)\}<\/p>` : ''\}/);
  assert.match(inicio, /app\.querySelector\('\[data-aviso-inicio\]'\)\?\.focus\(\)/);
});

// Revisión integral, USA-03: la pantalla del niño no lleva texto, así que el inicio enseña cómo salir
// de ella al final (dos toques en la esquina) además de cómo abrir el menú (pulsación prolongada).
test('el inicio enseña los dos gestos de la esquina', () => {
  const inicio = leer('src/inicio.js');
  assert.match(inicio, /mantén pulsado casi un segundo el botón de la esquina superior derecha/);
  // DISP-23: el cierre tiene un botón propio y visible para el adulto.
  assert.match(inicio, /Al final, cuando aparece la pantalla de cierre, toca dos veces el botón «Para el adulto»/);
  assert.match(leer('src/app.js'), /class="adulto-fin" id="adulto"/);
});
