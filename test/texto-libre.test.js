// Revisión integral, PRO-05 (RNF-07): cada campo de texto libre que viaja en los lotes avisa que no
// lleve nombres ni datos personales.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ARCHIVOS = ['src/registros-terapeuta.js', 'src/app.js', 'src/panel/panel.js'];
// El panel lo dice en la plantilla de la etiqueta (ETQ-15): «Comentario (opcional, sin nombres ni datos personales)».
const AVISO = /sin nombres ni datos personales/i;
const plantillas = JSON.parse(readFileSync(new URL('../src/panel/plantillas.json', import.meta.url), 'utf8')).plantillas;

test('todo campo de texto libre del terapeuta lleva el aviso de no escribir nombres', () => {
  let campos = 0;
  for (const ruta of ARCHIVOS) {
    const src = readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
    // Un <input> sin type (texto) con maxlength es texto libre; su <label> debe contener el aviso.
    for (const m of src.matchAll(/<label[^>]*>((?:(?!<\/label>)[\s\S])*?<input (?![^>]*type=)[^>]*maxlength[^>]*>(?:(?!<\/label>)[\s\S])*?)<\/label>/g)) {
      campos++;
      const conPlantillas = m[1].replace(/data-plantilla="([A-Z]+-\d+)"/g, (_, id) => plantillas[id]?.texto ?? '');
      assert.match(conPlantillas, AVISO, `${ruta}: campo sin aviso`);
    }
  }
  // Decisión P13: las medidas del evento adverso y el motivo de cambio de banda son listas cerradas.
  assert.equal(campos, 3, 'descripción del evento adverso, nota de terminación y comentario del panel');
});
