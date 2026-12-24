// Certificado de medición por sesión (v5; docs/propuesta/innovacion.md, propuesta 1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { certificadoDeSesion, certificadoTexto, certificadoHTML, conMedicion, sesionConCertificado, enlazarCertificados, NO_REGISTRADO, AVISO_CERTIFICADO } from '../src/certificado.js';
import { paraLaSesion } from '../src/autoprueba.js';
import { crearCalibracion } from '../src/aptitud-pantalla.js';
import { calidadDeSesion } from '../src/indicadores/nucleo.js';

const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const demo = JSON.parse(leer('config/demo-historia.json'));
const filasDe = (id) => demo.ensayos.filter((r) => r.sesion_id === id);
const dato = (c, id) => c.grupos.flatMap((g) => g.datos).find((d) => d.id === id);

const REGISTRO = { firma: 'x', fecha: '2026-12-20T15:00:00.000Z', resultado: { apta: true, motivos: [], periodo_ms: 16.667, proporcion_perdidos: 0.0056, resolucion_ms: 0.1, audio_ms: 21.3, version: '0.1.0' } };
const CAL = crearCalibracion({ pxPorCm: 52.4, huella: { ladoCorto: 800, ladoLargo: 1280, escala: 1.5 }, confirmada: true, fecha: '2026-12-19T10:00:00.000Z' });

test('una sesión nueva guarda el detalle de la autoprueba, la calibración y el banco dentro de «autoprueba»', () => {
  const a = conMedicion(paraLaSesion(REGISTRO), { registro: REGISTRO, calibracion: CAL, banco: '0.2.0' });
  assert.equal(a.apta, true, 'lo que ya se guardaba no cambia');
  assert.deepEqual(Object.keys(a), ['apta', 'motivos', 'fecha', 'version', 'detalle', 'calibracion', 'banco']);
  assert.deepEqual(a.calibracion, { px_por_cm: 52.4, fecha: '2026-12-19T10:00:00.000Z' });
  const c = certificadoDeSesion({ ...demo.sesiones[0], autoprueba: a }, filasDe('DN-01'));
  assert.equal(dato(c, 'px_por_cm').valor, '52,4 px = 1 cm');
  assert.equal(dato(c, 'cm_por_px').valor, '0,0191 cm');
  assert.equal(dato(c, 'hz').valor, '60,0 Hz');
  assert.equal(dato(c, 'perdidos').valor, '0,56 %');
  assert.equal(dato(c, 'reloj').valor, '0,100 ms');
  assert.equal(dato(c, 'audio').valor, '21,3 ms');
  assert.equal(dato(c, 'banco').valor, '0.2.0');
  assert.equal(conMedicion(null, { banco: '0.2.0' }), null, 'sin autoprueba no se inventa un objeto');
});

test('lo que falta se dice «no registrado»: no se rellena con el valor de hoy', () => {
  const s = demo.sesiones[11];
  const c = certificadoDeSesion(s, filasDe(s.sesion_id), { autoprueba: REGISTRO, auditoria: [{ tipo: 'calibracion', hora: '2026-12-01T00:00:00.000Z', datos: { pxPorCm: 52.4 } }] });
  for (const id of ['px_por_cm', 'cm_por_px', 'calibrada', 'apta', 'hz', 'perdidos', 'reloj', 'audio', 'latencia', 'banco']) assert.equal(dato(c, id).valor, null, id);
  assert.match(certificadoTexto(c), /Píxeles por centímetro: no registrado/);
  assert.equal((certificadoHTML(c).match(new RegExp(NO_REGISTRADO, 'g')) ?? []).length, c.total - c.registrados);
});

test('sesiones anteriores: la calibración sale de la auditoría solo si es anterior al inicio y no se borró', () => {
  const s = { ...demo.sesiones[11] };
  const e = (hora, datos) => ({ tipo: 'calibracion', hora, datos });
  const con = (auditoria) => dato(certificadoDeSesion(s, [], { auditoria }), 'px_por_cm');
  assert.equal(con([e('2026-11-01T00:00:00.000Z', { pxPorCm: 40 }), e('2026-11-05T00:00:00.000Z', { pxPorCm: 41 })]).valor, '41,0 px = 1 cm');
  assert.equal(con([e('2026-11-01T00:00:00.000Z', { pxPorCm: 40 })]).fuente, 'auditoría de la tableta');
  assert.equal(con([e('2026-11-01T00:00:00.000Z', { pxPorCm: 40 }), e('2026-11-05T00:00:00.000Z', { borrada: true })]).valor, null);
});

test('el detalle de la autoprueba guardada solo se usa si es la misma de la sesión', () => {
  const s = { ...demo.sesiones[0], autoprueba: paraLaSesion(REGISTRO) };
  assert.equal(dato(certificadoDeSesion(s, [], { autoprueba: REGISTRO }), 'hz').valor, '60,0 Hz');
  assert.equal(dato(certificadoDeSesion(s, [], { autoprueba: { ...REGISTRO, fecha: '2026-12-21T00:00:00.000Z' } }), 'hz').valor, null, 'una autoprueba posterior no describe esta sesión');
});

test('versiones y calidad salen de los ensayos, con las mismas funciones de siempre', () => {
  const filas = filasDe('DN-12');
  const c = certificadoDeSesion(demo.sesiones[11], filas);
  assert.equal(dato(c, 'app').valor, '0.1.0');
  assert.match(dato(c, 'fichas').valor, /^ACT-02 [\d.]+ · ACT-07 [\d.]+$/);
  assert.equal(dato(c, 'calidad').valor, calidadDeSesion(filas).toFixed(2).replace('.', ','));
  assert.equal(dato(certificadoDeSesion(demo.sesiones[11], filas.map((r) => ({ ...r, latencia_dispositivo_ms: 41.2 }))), 'latencia').valor, '41,2 ms');
});

test('una sesión que ya salió con recibo usa su resumen', () => {
  const c = certificadoDeSesion(demo.sesiones[11], [], { resumen: { calidad: 0.97, validos: 58, ensayos: 60, medidas: { latencia: null, cuadrosPerdidos: 3, cuadrosTotal: 1000 } } });
  assert.equal(dato(c, 'calidad').valor, '0,97');
  assert.equal(dato(c, 'utilizables').valor, '58 de 60');
  assert.equal(dato(c, 'cuadros').valor, '3 de 1000 (0,30 %)');
  assert.equal(dato(c, 'fichas').valor, null);
});

test('no diagnostica, no muestra desempeño y el texto no lleva el código del niño', () => {
  const s = { ...demo.sesiones[11], codigo_nino: 'abcdef0123456789abcdef0123456789' };
  const t = certificadoTexto(certificadoDeSesion(s, filasDe('DN-12')));
  assert.ok(t.includes(AVISO_CERTIFICADO));
  assert.doesNotMatch(t, /abcdef0123/);
  assert.doesNotMatch(t, /acierto|omisi|tiempo de respuesta|\batenci|emoci|mirada/i);
});

test('copiar y descargar: un JSON con el certificado y los mismos ensayos; sin acciones cuando no puede salir', async () => {
  const c = certificadoDeSesion(demo.sesiones[0], filasDe('DN-01'));
  assert.doesNotMatch(certificadoHTML(c, { acciones: false }), /<button/);
  assert.doesNotMatch(certificadoHTML(c), /data-descargar-certificado/);
  assert.match(certificadoHTML(c, { descargar: true }), /data-descargar-certificado/);
  const boton = () => ({ addEventListener(_, f) { this.toca = f; } });
  const copiar = boton();
  const bajar = boton();
  const estado = { textContent: '' };
  const caja = { dataset: { certificado: 'DN-01' }, querySelector: (s) => (s.includes('estado') ? estado : s.includes('copiar') ? copiar : bajar) };
  let texto = '';
  let archivo = null;
  enlazarCertificados({ querySelectorAll: () => [caja] }, { certificado: () => c, ensayos: () => filasDe('DN-01'), descargar: (...a) => (archivo = a), portapapeles: { writeText: async (t) => (texto = t) } });
  await copiar.toca();
  assert.equal(texto, certificadoTexto(c));
  assert.equal(estado.textContent, 'Certificado copiado.');
  bajar.toca();
  assert.equal(archivo[0], 'sesion-DN-01-certificado.json');
  const json = JSON.parse(archivo[1]);
  assert.equal(json.ensayos.length, filasDe('DN-01').length);
  assert.deepEqual(json.certificado, JSON.parse(JSON.stringify(sesionConCertificado(c, []).certificado)));
});

test('el certificado va en Sesiones y en la sesión del panel, y nunca en el modo de estudio', () => {
  const app = leer('src/app.js');
  assert.equal((app.match(/certificados: enEstudio\(\) \? null : fuentesDelCertificado\(\)/g) ?? []).length, 2);
  assert.match(app, /autoprueba: conMedicion\(paraLaSesion\(leerAutoprueba\(\)\)/);
  assert.match(leer('src/sesiones.js'), /certificadoHTML\(certificado\(s\)/);
  assert.match(leer('src/panel/panel-pantalla.js'), /enSesion && clinico && certificados/);
});
