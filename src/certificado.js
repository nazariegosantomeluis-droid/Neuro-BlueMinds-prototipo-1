// Certificado de medición por sesión (docs/propuesta/innovacion.md, propuesta 1). Reúne en un solo lugar
// lo que la tableta YA registra sobre cómo se midió: calibración, autoprueba, latencia, versiones y
// calidad de los datos. No mide nada, no calcula indicadores nuevos y no cambia ningún criterio.
//
// Regla única: si un dato no quedó registrado, se dice «no registrado». Nunca se completa con el valor
// de hoy, con una estimación ni con el de otra sesión. Cada dato dice de dónde sale.
// Describe las condiciones técnicas; no dice que la sesión sea «buena», no es un diagnóstico y no es
// una validación clínica.
import { calidadDeSesion, utilizable } from './indicadores/nucleo.js';
import { esc } from './html.js';

export const NO_REGISTRADO = 'no registrado';
export const VERSION_CERTIFICADO = '1.0.0';
export const AVISO_CERTIFICADO = 'Describe cómo se midió. No es un diagnóstico, no califica al niño y no es una validación clínica.';

const N = (x) => typeof x === 'number' && Number.isFinite(x);
const num = (x, d = 0) => x.toFixed(d).replace('.', ',');
const fechaHora = (iso) => {
  const t = Date.parse(iso ?? '');
  return Number.isFinite(t) ? new Date(t).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : null;
};
const unicos = (xs) => [...new Set(xs.filter((x) => x !== null && x !== undefined && x !== ''))];

// Lo que se guarda al INICIAR una sesión, dentro de la columna «autoprueba» (que ya existía): el detalle
// de la autoprueba vigente, la calibración en uso y la versión del banco de ítems. autoprueba: lo que da
// paraLaSesion; registro: la autoprueba guardada; calibracion: la de aptitud-pantalla.js.
export function conMedicion(autoprueba, { registro = null, calibracion = null, banco = null } = {}) {
  if (!autoprueba) return autoprueba;
  const r = registro?.resultado ?? {};
  return {
    ...autoprueba,
    detalle: { periodo_ms: r.periodo_ms ?? null, proporcion_perdidos: r.proporcion_perdidos ?? null, resolucion_ms: r.resolucion_ms ?? null, audio_ms: r.audio_ms ?? null },
    calibracion: N(calibracion?.pxPorCm) ? { px_por_cm: calibracion.pxPorCm, fecha: calibracion.fecha ?? null } : null,
    banco: banco ?? null,
  };
}

// Calibración de la sesión: la que se guardó con ella o, en las sesiones anteriores a este certificado,
// la última que registró la auditoría antes de que empezara. Si la última entrada es un borrado, no hay.
function calibracionDe(sesion, auditoria) {
  const c = sesion.autoprueba?.calibracion;
  if (N(c?.px_por_cm)) return { px: c.px_por_cm, fecha: c.fecha, fuente: 'guardada con la sesión' };
  const inicio = Date.parse(sesion.inicio ?? '');
  if (!Number.isFinite(inicio)) return null;
  const ultima = (auditoria ?? []).filter((e) => e.tipo === 'calibracion' && Date.parse(e.hora) <= inicio).at(-1);
  return N(ultima?.datos?.pxPorCm) ? { px: ultima.datos.pxPorCm, fecha: ultima.hora, fuente: 'auditoría de la tableta' } : null;
}

// Detalle de la autoprueba: el de la sesión o, si la autoprueba guardada en la tableta es exactamente la
// misma (misma fecha y hora), el de esa. Una autoprueba posterior nunca se atribuye a esta sesión.
function detalleDe(sesion, guardada) {
  const a = sesion.autoprueba;
  if (!a) return null;
  if (a.detalle) return a.detalle;
  return guardada?.fecha && guardada.fecha === a.fecha ? guardada.resultado : null;
}

// sesion: fila de sesiones; filas: sus ensayos (como se exportan); resumen: el historial resumido si ya
// salió con recibo; auditoria: entradas de la cadena; autoprueba: la guardada en la tableta.
// Devuelve { version, sesion_id, inicio, grupos: [{ id, titulo, datos: [{ id, etiqueta, valor, fuente }] }],
// registrados, total }. valor null = no registrado.
export function certificadoDeSesion(sesion, filas = [], { resumen = null, auditoria = [], autoprueba = null } = {}) {
  const cal = calibracionDe(sesion, auditoria);
  const det = detalleDe(sesion, autoprueba);
  const a = sesion.autoprueba ?? null;
  const d = (id, etiqueta, valor, fuente = '') => ({ id, etiqueta, valor: valor ?? null, fuente: valor === null || valor === undefined ? '' : fuente });
  const latencias = unicos(filas.map((r) => r.latencia_dispositivo_ms));
  const fichas = unicos(filas.map((r) => r.actividad)).sort().map((id) => [id, unicos(filas.filter((r) => r.actividad === id).map((r) => r.version_ficha))]);
  const cuadros = filas.reduce((t, r) => ({ perdidos: t.perdidos + (r.cuadros_perdidos ?? 0), total: t.total + (r.cuadros_total ?? 0) }), { perdidos: 0, total: 0 });
  const calidad = filas.length ? calidadDeSesion(filas) : (resumen?.calidad ?? null);
  const m = resumen?.medidas ?? null;
  const cuenta = (campo) => filas.filter((r) => r[campo]).length;
  const grupos = [
    {
      id: 'calibracion',
      titulo: 'Calibración de la pantalla',
      datos: [
        d('px_por_cm', 'Píxeles por centímetro', cal ? `${num(cal.px, 1)} px = 1 cm` : null, cal?.fuente),
        d('cm_por_px', 'Centímetros por píxel', cal ? `${num(1 / cal.px, 4)} cm` : null, cal?.fuente),
        d('calibrada', 'Fecha de la calibración', cal ? fechaHora(cal.fecha) : null, cal?.fuente),
      ],
    },
    {
      id: 'autoprueba',
      titulo: 'Autoprueba de la tableta',
      datos: [
        d('apta', 'Resultado', a ? (a.apta ? 'Pasó la autoprueba' : `No pasó: ${(a.motivos ?? []).join('; ') || 'sin detalle'}`) : null, 'guardada con la sesión'),
        d('fecha', 'Fecha de la autoprueba', a ? fechaHora(a.fecha) : null, 'guardada con la sesión'),
        d('hz', 'Frecuencia de la pantalla', N(det?.periodo_ms) && det.periodo_ms > 0 ? `${num(1000 / det.periodo_ms, 1)} Hz` : null, 'autoprueba'),
        d('perdidos', 'Cuadros perdidos en la autoprueba', N(det?.proporcion_perdidos) ? `${num(100 * det.proporcion_perdidos, 2)} %` : null, 'autoprueba'),
        d('reloj', 'Resolución del reloj', N(det?.resolucion_ms) ? `${num(det.resolucion_ms, 3)} ms` : null, 'autoprueba'),
        d('audio', 'Retraso del audio que reporta el navegador', N(det?.audio_ms) ? `${num(det.audio_ms, 1)} ms` : null, 'autoprueba'),
      ],
    },
    {
      id: 'latencia',
      titulo: 'Latencia del dispositivo',
      datos: [d('latencia', 'Del toque a la pantalla, por modelo de tableta', latencias.length ? latencias.map((x) => `${num(x, 1)} ms`).join(' y ') : N(m?.latencia) ? `${num(m.latencia, 1)} ms` : null, 'registro por ensayo')],
    },
    {
      id: 'versiones',
      titulo: 'Versiones en uso',
      datos: [
        d('app', 'Aplicación', unicos(filas.map((r) => r.version_app)).join(' y ') || null, 'registro por ensayo'),
        d('fichas', 'Fichas de las actividades', fichas.length && fichas.every(([, v]) => v.length) ? fichas.map(([id, v]) => `${id} ${v.join(' y ')}`).join(' · ') : null, 'registro por ensayo'),
        d('banco', 'Banco de ítems', sesion.autoprueba?.banco ?? null, 'guardada con la sesión'),
        d('parametros', 'Parámetros de la medición', unicos(filas.map((r) => r.version_parametros)).join(' y ') || null, 'registro por ensayo'),
        d('indicadores', 'Indicadores', sesion.version_indicadores ?? null, 'fila de la sesión'),
      ],
    },
    {
      id: 'calidad',
      titulo: 'Calidad de los datos',
      datos: [
        d('calidad', 'Calidad de la sesión (de 0 a 1)', N(calidad) ? num(calidad, 2) : null, 'peso de calidad de cada ensayo'),
        d('utilizables', 'Ensayos que entran en los indicadores', filas.length ? `${filas.filter(utilizable).length} de ${filas.length}` : resumen && N(resumen.validos) && N(resumen.ensayos) ? `${resumen.validos} de ${resumen.ensayos}` : null, 'registro por ensayo'),
        d('cuadros', 'Cuadros perdidos durante los ensayos', cuadros.total ? `${cuadros.perdidos} de ${cuadros.total} (${num((100 * cuadros.perdidos) / cuadros.total, 2)} %)` : N(m?.cuadrosTotal) && m.cuadrosTotal ? `${m.cuadrosPerdidos} de ${m.cuadrosTotal} (${num((100 * m.cuadrosPerdidos) / m.cuadrosTotal, 2)} %)` : null, 'registro por ensayo'),
        d('incidentes', 'Ensayos con pausa, pérdida de foco o fallo técnico', filas.length ? `${cuenta('interrumpido')}, ${cuenta('perdida_foco')} y ${cuenta('fallo_tecnico')}` : null, 'registro por ensayo'),
      ],
    },
  ];
  const datos = grupos.flatMap((g) => g.datos);
  return { version: VERSION_CERTIFICADO, sesion_id: sesion.sesion_id, inicio: sesion.inicio ?? null, grupos, registrados: datos.filter((x) => x.valor !== null).length, total: datos.length };
}

// Texto para pegar en un correo o en un informe. Lleva la sesión, nunca el código del niño.
export function certificadoTexto(c) {
  return [
    `Certificado de medición · sesión ${c.sesion_id}${fechaHora(c.inicio) ? ` · ${fechaHora(c.inicio)}` : ''}`,
    ...c.grupos.flatMap((g) => ['', g.titulo, ...g.datos.map((x) => `- ${x.etiqueta}: ${x.valor ?? NO_REGISTRADO}`)]),
    '',
    `${c.registrados} de ${c.total} datos registrados. ${AVISO_CERTIFICADO}`,
  ].join('\n');
}

// La sesión con su certificado en un solo archivo JSON. ensayos: los mismos que salen en el CSV.
export const sesionConCertificado = (c, ensayos) => ({ formato: 'autipal-sesion-con-certificado', version: VERSION_CERTIFICADO, aviso: AVISO_CERTIFICADO, certificado: c, ensayos });

// acciones: con false no se ofrece copiar ni descargar (la sesión no puede salir de la tableta así).
// nivel: el del encabezado de cada grupo, para no saltarse niveles en la pantalla que lo contiene.
export function certificadoHTML(c, { abierto = false, acciones = true, descargar = false, nivel = 3 } = {}) {
  const faltan = c.total - c.registrados;
  return `<details class="nb-certificado" data-certificado="${esc(c.sesion_id)}"${abierto ? ' open' : ''}>
      <summary><span class="nb-certificado-titulo">Certificado de medición</span><span class="nb-tono" data-tono="${faltan ? 'neutro' : 'ok'}">${c.registrados} de ${c.total} datos registrados</span></summary>
      <div class="nb-certificado-cuerpo">
        <p class="ayuda">Con qué pantalla, qué reloj y qué versiones se midió esta sesión. ${esc(AVISO_CERTIFICADO)}</p>
        <div class="nb-certificado-grupos">${c.grupos
          .map(
            (g) => `<section class="nb-certificado-grupo" data-certificado-grupo="${esc(g.id)}"><h${nivel}>${esc(g.titulo)}</h${nivel}><dl>${g.datos
              .map((x) => `<div data-dato="${esc(x.id)}"${x.valor === null ? ' data-falta' : ''}><dt>${esc(x.etiqueta)}</dt><dd>${esc(x.valor ?? NO_REGISTRADO)}${x.fuente ? `<span class="nb-certificado-fuente">${esc(x.fuente)}</span>` : ''}</dd></div>`)
              .join('')}</dl></section>`,
          )
          .join('')}</div>
        ${
          acciones
            ? `<div class="acciones"><button type="button" data-copiar-certificado>Copiar el certificado</button>${descargar ? '<button type="button" data-descargar-certificado>Descargar la sesión con su certificado (JSON)</button>' : ''}</div>
        <p class="meta" role="status" data-certificado-estado></p>`
            : '<p class="meta">En el modo de estudio los datos de los niños solo salen en el lote cifrado.</p>'
        }
      </div>
    </details>`;
}

// Enlaza copiar y descargar. certificado(id) → certificado; ensayos(id) → filas exportables;
// descargar(nombre, texto, tipo).
export function enlazarCertificados(root, { certificado, ensayos = () => [], descargar = null, portapapeles = globalThis.navigator?.clipboard }) {
  for (const caja of root.querySelectorAll('[data-certificado]')) {
    const id = caja.dataset.certificado;
    const estado = caja.querySelector('[data-certificado-estado]');
    const decir = (t) => estado && (estado.textContent = t);
    caja.querySelector('[data-copiar-certificado]')?.addEventListener('click', async () => {
      try {
        await portapapeles.writeText(certificadoTexto(certificado(id)));
        decir('Certificado copiado.');
      } catch {
        decir('No se pudo copiar: el navegador no dio permiso para usar el portapapeles.');
      }
    });
    caja.querySelector('[data-descargar-certificado]')?.addEventListener('click', () => {
      const nombre = `sesion-${id}-certificado.json`;
      descargar?.(nombre, JSON.stringify(sesionConCertificado(certificado(id), ensayos(id)), null, 2), 'application/json');
      decir(`Se descargó ${nombre}.`);
    });
  }
}
