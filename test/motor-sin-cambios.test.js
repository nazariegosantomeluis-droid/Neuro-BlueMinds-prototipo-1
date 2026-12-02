// Lo que ya se registraba no cambia (tanda 2). test/fixtures/registro-piloto.json guarda los
// registros de bloques simulados de ACT-01, ACT-02 y ACT-07, en V y en AV, hechos con el motor
// antes de agregar t_muestra_fin (ACT-09). El motor de ahora debe dar exactamente lo mismo en
// cada columna anterior, y dejar vacía la columna nueva.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { simularPiloto } from '../tools/simular-piloto.mjs';
import { COLUMNS, toCSV } from '../src/engine/logger.js';

const antes = JSON.parse(readFileSync(new URL('./fixtures/registro-piloto.json', import.meta.url), 'utf8'));
const versiones = Object.fromEntries(['ACT-01', 'ACT-02', 'ACT-07'].map((id) => [id, JSON.parse(readFileSync(new URL(`../fichas/${id}.json`, import.meta.url), 'utf8')).version]));

test('la referencia cubre las tres actividades del piloto en V y en AV, con errores, omisiones y fallos de audio', () => {
  const bloques = new Set(antes.map((r) => `${r.actividad} ${r.modalidad}`));
  assert.deepEqual([...bloques], ['ACT-01 V', 'ACT-01 AV', 'ACT-02 V', 'ACT-02 AV', 'ACT-07 V', 'ACT-07 AV']);
  assert.ok(antes.some((r) => r.omision));
  assert.ok(antes.some((r) => !r.acierto && !r.omision));
  assert.ok(antes.some((r) => r.audio_fin_por_tope));
  assert.ok(antes.some((r) => r.audio_fuente === 'ninguna'));
  assert.ok(antes.some((r) => r.toques_repetidos > 0));
  assert.ok(!('t_muestra_fin' in antes[0]), 'la referencia es de antes de la columna nueva');
});

test('el motor da los mismos registros del piloto que antes de t_muestra_fin', async () => {
  const ahora = await simularPiloto();
  assert.equal(ahora.length, antes.length);
  // Cambios deliberados de la revisión integral (tanda 11, TIE-01; VERSION_PARAMETROS 0.4.0): con
  // latencia del dispositivo, la anticipatoria se decide con el tiempo corregido. Solo cambian
  // version_parametros y, en las filas con corregido < 150 ms y bruto ≥ 150 ms, anticipatoria y
  // peso_calidad. Todo lo demás sigue igual.
  const porTie01 = (r) => r.tr_corregido_ms !== null && r.tr_corregido_ms < 150 && r.tr_bruto_ms >= 150;
  assert.equal(antes.filter(porTie01).length, 6);
  // Decisión P6 (VERSION_PARAMETROS 0.5.0): la anticipatoria ya no baja el peso de calidad. Solo
  // cambia peso_calidad en las filas anticipatorias de ahora, al valor sin el factor de plausibilidad.
  const anticipatoriaAhora = (i) => ahora[i].anticipatoria;
  assert.ok(ahora.filter((r) => r.anticipatoria).length > 0, 'hay anticipatorias en la referencia');
  ahora.forEach((fila, i) => {
    // version_ficha es la de la ficha de ahora: sube cuando cambia su contenido (tanda 4).
    for (const c of Object.keys(antes[i])) {
      if (c === 'version_ficha') continue;
      if (c === 'version_parametros') assert.equal(fila[c], '0.5.0', `fila ${i + 1}`);
      else if (porTie01(antes[i]) && c === 'anticipatoria') assert.equal(fila[c], true, `fila ${i + 1}`);
      else if (anticipatoriaAhora(i) && c === 'peso_calidad') {
        const tiempo = fila.cuadros_total > 0 ? (fila.cuadros_total - fila.cuadros_perdidos) / fila.cuadros_total : 1;
        assert.equal(fila[c], (fila.perdida_foco ? 0 : 1) * tiempo * (fila.fallo_tecnico ? 0 : 1), `fila ${i + 1}`);
        assert.equal(antes[i][c] === 0 || porTie01(antes[i]), true, `fila ${i + 1}: antes pesaba 0`);
      }
      else assert.deepEqual(fila[c], antes[i][c], `fila ${i + 1}, ${c}`);
    }
    assert.equal(fila.version_ficha, versiones[fila.actividad], `fila ${i + 1}: version_ficha`);
    assert.equal(fila.t_muestra_fin, null, `fila ${i + 1}: el piloto no tiene muestra que se quite`);
    assert.equal(fila.mitad_fase2, null, `fila ${i + 1}: fuera de la fase 2 no hay mitad`);
    assert.equal(fila.sonda, false, `fila ${i + 1}: el piloto de entonces no tiene sondas`);
    assert.equal(fila.reaparicion, null, `fila ${i + 1}: ni reapariciones`);
    assert.equal(fila.apoyo, null, `fila ${i + 1}: el apoyo por ensayo queda vacío si no se marca (tanda 11)`);
  });
});

test('las columnas anteriores siguen en el mismo lugar; las nuevas van al final', () => {
  const n = Object.keys(antes[0]).length;
  assert.deepEqual(COLUMNS.slice(0, n), Object.keys(antes[0]));
  assert.deepEqual(COLUMNS.slice(n), ['t_muestra_fin', 'mitad_fase2', 'sonda', 'reaparicion', 'apoyo']);
  // En el CSV del piloto, la columna nueva queda vacía.
  const [cabecera, fila] = toCSV(antes.slice(0, 1)).replace('﻿', '').split('\r\n');
  assert.ok(cabecera.endsWith(',t_muestra_fin,mitad_fase2,sonda,reaparicion,apoyo'));
  assert.ok(fila.endsWith(',,,,'), 'en la referencia las columnas nuevas quedan vacías');
});

// Tanda 13: sesiones.csv gana columnas al final (autoprueba, persona, cambio_tableta y
// apoyo_segundo_observador). Las de antes no cambian ni de nombre ni de lugar, y el registro por
// ensayo no cambia.
test('tanda 13: las columnas de sesiones.csv de antes siguen igual y en el mismo lugar', async () => {
  const { SESION_COLUMNS: actuales, COLUMNS } = await import('../src/engine/logger.js');
  const antes = ["sesion_id","codigo_nino","dispositivo","inicio","fin","ensayos","pausas","terminada_antes","motivo_terminacion","nota_terminacion","nivel_apoyo","frecuencia_hz","proporcion_periodo_lento","advertencia_frecuencia","referencia_motora_ms","referencia_motora_n","referencia_motora_anticipados","referencia_motora_toques","modo_fase","fase2_version","fase2_sesion","fase2_bloque","fase2_primera","plan_sesion","pasos_sesion","ordenes_terapeuta","limite_15_min","bloques_omitidos","duracion_uso_ms","participacion","episodios_confirmados","episodios_no_marcados","eventos_adversos","consulto_panel","decision_informada","tipo_decision","registros_completos","registros_hora","tema_imagenes","banda_inicial_fase1","version_indicadores","adaptacion_propuestas","escalera_familiarizacion","banda_inicial_propuesta","banda_inicial_cambios","ensayos_inclusion","aviso_inclusion","huella_parametros","envolvente_bloqueos","aviso_bloqueos","alerta_temprana","marcas_observacion"];
  const ensayoAntes = ["sesion_id","bloque","ensayo","codigo_nino","dispositivo","version_app","actividad","version_ficha","version_parametros","item","banda","modalidad","modo_fase","tema_imagenes","n_opciones","disposicion","pos_correcta","pos_distractores","t_consigna_inicio","t_consigna_fin","t_audio_inicio","t_audio_fin","audio_fuente","audio_latencia_ms","audio_fin_por_tope","t_opciones_insercion","t_opciones","decodificacion_ok","t_toque","t_retro_inicio","t_retro_fin","opcion_elegida","opcion_elegida_id","acierto","omision","toques_fuera","toques_repetidos","perdida_foco","cuadros_perdidos","cuadros_total","periodo_cuadro_ms","interrumpido","fallo_tecnico","tr_bruto_ms","latencia_dispositivo_ms","tr_corregido_ms","anticipatoria","fuera_de_tarea","fuera_de_tarea_provisional","peso_calidad","t_muestra_fin","mitad_fase2","sonda","reaparicion","apoyo"];
  assert.deepEqual(actuales.slice(0, antes.length), antes);
  assert.deepEqual(actuales.slice(antes.length), ['autoprueba', 'persona', 'cambio_tableta', 'apoyo_segundo_observador']);
  assert.deepEqual(COLUMNS, ensayoAntes);
});
