// Aplicación: pantallas del adulto, sesión del niño y descarga del registro.
// El motor (src/engine) ejecuta la ficha; aquí solo se arma la sesión y se dibuja.
import { conMedicion } from './certificado.js';
import { cerrarVentanas } from './trazabilidad-pantalla.js';
import { contextoSesionHTML, enlazarContextoSesion } from './contexto-sesion.js';
import { asistenteLateralHTML } from './ia/asistente-lateral.js';
import { buscadorHTML, enlazarBuscador, indiceDelBuscador } from './buscador.js';
import { lugarDe, pasosDelPanel } from './lugares.js';
import { abrirLateral, enfocarLateral, lateralAbierto } from './hoja-lateral.js';
import { historiaDelNino, historiaCortaHTML, historiaHTML, enlazarHistoria } from './su-historia.js';
import { enlazarArrastre } from './arrastre-ninos.js';
import { vacioHTML } from './diseno/vacio.js';
import { puedeUsarse } from './biblioteca/compuerta-prototipos.js';
import { leerResumenCompartido, usoFamiliar } from './familia-resumen.js';
import { cabeceraNinoHTML, cabeceraPanelHTML, seccionDe, ubicacionEnPerfil, rutaVistaHTML, consentimientoVistaHTML } from './perfil-nino.js';
import { renderLaboratorio } from './revision/laboratorio-pantalla.js';
import { observaciones as observacionesDe } from './inteligencia/observaciones.js';
import { rutaPermitida, puedeAbrirPantallaNino } from './perfiles.js';
import { renderFamilia } from './familia-pantalla.js';
import { mostrarPreparacion } from './carga.js';
import { createLog, toCSV, toJSON, comoSeExporta, download, VERSION_APP, SESION_COLUMNS, SESION_KEY, REGISTRO_KEY } from './engine/logger.js';
import { pickItems, pickComposed, rng, seedOf, shuffle, disponibleEnSesion } from './engine/selector.js';
import { sesionesPreviasConActividad, ordenAlterno, parejaAlterna } from './alternancia.js';
import { parsearCSV, estadosDeArchivos, bloqueosDeEstudio } from './compuerta.js';
import { describirDispositivo, modeloDelDispositivo, sistemaDelDispositivo } from './dispositivo.js';
import { fichaDeCalidad, fichaHTML } from './clinico/ficha-calidad.js';
import { activoEn } from './clinico/apoyo.js';
import { renderLatencia, latenciaDelModelo } from './latencia.js';
import { CLAVE_MODO_CLINICO, leerModoClinico, modoDeUso } from './modo-uso.js';
import { renderModelos } from './modelos/modelos-pantalla.js';
import { renderAprendizaje, cargarMapaHabilidades } from './inteligencia/aprendizaje-pantalla.js';
import { enlazarProxima, propuestasDeSesion } from './inteligencia/proxima-sesion.js';
import { analizar } from './inteligencia/motor.js';
import { enlazarOrigen } from './trazabilidad-pantalla.js';
import { notaDeSesion, notaHTML, enlazarNota } from './nota-sesion.js';
import { enLista, nombresDe } from './llano.js';
import { resumenLongitudinal } from './panel/resumen-longitudinal.js';
import { borrarDelNino as borrarAprendizaje, guardarGeneralizacion, leerTodo as leerAprendizaje, guardarContextoSesion, contextosDeSesion } from './inteligencia/almacen-aprendizaje.js';
import { entornoDe, cargarEscenario, CLAVE_ESCENARIO, MARCA_FICTICIA } from './revision/escenarios.js';
import { centroHTML, enlazarListaNinos, NINOS_A_LA_VISTA, pendientesDe, recientesDe } from './inicio-centro.js';
import { rutaDelNino } from './ruta-nino.js';
import { renderBiblioteca, leerVariantes } from './biblioteca/biblioteca-pantalla.js';
import { renderPrototipo, CLAVE_REGISTROS_PROTOTIPO } from './biblioteca/prototipo-pantalla.js';
import { pedirTarea, consentimientoIA } from './ia/asistente.js';
import { aplicarPreferencia, instalarMovimiento, CLAVE_MOVIMIENTO, entradaDeMarca, girar, movimientoReducido, subirCampos } from './diseno/movimiento.js';
import { caratulaHTML, conteoDe, enlazarSerie, marcasDe, serieHTML, textoConteo } from './caratula.js';
import { CLAVE_REDACTOR, leerConfiguracion as leerRedactor, servicioValido } from './modelos/redactor.js';
import { modelosDelNino } from './modelos/datos.js';

// Modelos del niño en un Web Worker (etapa 1, E-03): los cálculos no bloquean la interfaz. Si el
// navegador no permite workers de módulo, se calculan aquí.
function calcularModelos(args) {
  return new Promise((resolve, reject) => {
    let w;
    try {
      w = new Worker(new URL('./modelos/trabajador.js', import.meta.url), { type: 'module' });
    } catch {
      resolve(modelosDelNino(args));
      return;
    }
    w.onmessage = (e) => {
      w.terminate();
      if (e.data?.ok) resolve(e.data.m);
      else reject(new Error(e.data?.error ?? 'error desconocido'));
    };
    w.onerror = (e) => {
      w.terminate();
      reject(new Error(e.message || 'el cálculo falló'));
    };
    w.postMessage(args);
  });
}
import { historialDelNino } from './panel/panel.js';
import { correrAutoprueba, firmaDeTableta, vigente, paraLaSesion, AUTOPRUEBA_KEY } from './autoprueba.js';
import { tabletaDe } from './dispositivo.js';
import { renderClinico, APOYO_PREF, leerPlanes } from './clinico/clinico-pantalla.js';
import { leerEntorno, leerManual } from './ficha-dispositivo.js';
import { aptitudPantallaNino, crearCalibracion, huellaPantalla, leerCalibracion } from './aptitud-pantalla.js';
import { renderPersonas, ajustesHTML, ajusteAmplio, filasAjustes, resumenPreferencias, aplicarPreferenciasVisuales, CLAVE_CONTRASTE, CLAVE_TEXTO } from './personas-pantalla.js';
import { PLANES_KEY } from './clinico/n-de-1.js';
import { startBlock, NO_AUDIO_MSG, NO_AUDIO_SESION_MSG } from './engine/trial.js';
import { browserEnv, eventTime } from './engine/clock.js';
import { createAudio } from './engine/audio.js';
import { marcarFueraDeTarea, paraExportar, frecuenciaSesion } from './engine/quality.js';
import { lineasDelBloque } from './resumen.js';
import { comprobarFrecuencia } from './frecuencia.js';
import { PANTALLAS, cargarCatalogo, requiereModoExperto, esPiloto } from './catalogo.js';
import { juegoDeSesion } from './activities/categorias.js';
import { elegirPorEmocion } from './activities/emociones.js';
import { fijarEnPanel, fijarModoVisible, fijarInstrumento, estadoInstrumento, instrumentoHTML, fijarEntorno, esc, navHTML, marcaHTML, tituloHTML, chipHTML, renderGaleria, renderCreditos, renderCalibracion } from './paginas.js';
import { renderInicio as dibujarInicio, maxEnsayos, avisoDeAjuste } from './inicio.js';
import { ayudaHTML, enlazarAyuda, GLOSARIO } from './ayuda.js';
import { iniciarRecorrido, PASOS_CAMBIO } from './recorrido.js';
import { muestraIndicadores, filasConIndicadoresVisibles, renderSesiones } from './sesiones.js';
import { pausaGuiada } from './pausa-guiada.js';
import { renderRevision } from './revision.js';
import { crearDemo, borrarDemo, hayDemo } from './demo.js';
import { AVISO_VOZ_GRABADA } from './voz-grabada.js';
import { PAUSA_SOLO_EXPERTO, pausaGuiadaPermitida } from './pausa-permiso.js';
import { CLAVE_MODO_EXPERTO, fijarModoExperto, leerModoExperto, modoExpertoActivo } from './modo-experto.js';
import { progresoDelBloque, crearMenu, ordenRegistro, menuHTML, mantenerPulsado, bloqueoDe } from './menu-terapeuta.js';
import { AVISO_SIN_REVISION, revisadaClinicamente } from './revision-estado.js';
import { NINO_KEY, NINO_COLUMNS, DEMO, NINO_DEMO, conHistoria, participante, esNinoDemo } from './ninos.js';
import { renderNinos, confirmarNino, iconoSVG } from './ninos-pantalla.js';
import { renderPanel, porActividadHTML } from './panel/panel-pantalla.js';
import { crearAlmacen, abrirIDB, memoriaIDB } from './almacen.js';
import { crearAuditoria, AUDITORIA_KEY, AUDITORIA_COLUMNS } from './auditoria.js';
import { renderBloqueo, crearInactividad, RUTAS_SIN_DATOS } from './bloqueo.js';
import { modoDe, fijarBanda, nombreNino, abreviar } from './ninos.js';
import { rutinaInicioHTML, transicionHTML, cierreHTML } from './rutinas.js';
import { aplicarTema, temaPorId, TEMA_GENERAL, emblemaDeTema } from './temas.js';
import { conSondas, conReapariciones, reaparicionesDeHoy, conceptoDeFila, codigoBase } from './sondas.js';
import { criterioDe } from './indicadores/dominio.js';
import { resumirSesiones, historiaDeSondas, lineaBaseDeRegulacion, medidasPrevias, RESUMEN_KEY, COLUMNAS_RESUMEN } from './historia.js';
import { VERSION_INDICADORES } from './indicadores/parametros.js';
import { calcularIndicadores, indicadoresCSV } from './indicadores/exportar.js';
import { crearAdaptacionDeBloque } from './adaptacion-en-linea.js';
import { crearEnvolvente, huellaDeParametros } from './envolvente.js';
import { huellaDe } from './huella.js';
import { alertaDeSesion } from './alerta.js';
import { utilizable } from './indicadores/nucleo.js';
import { cargarVersion, textoVersion, versionActual } from './version.js';
import { registrosHTML, eventoHTML, episodiosMarcados, leerRegistros, faltantes, filaRegistros, datosDelFormulario } from './registros-terapeuta.js';
import { planDeSesion, primeraModalidadFase2, historialFase2, bloqueFase2, itemsDeMitad, limiteAlcanzado, decidirPaso, bandaAprobada, bandaPropuesta, siguePorEscalera, ensayosParaInclusion, avisoDeInclusion } from './fases.js';
import { planReferencia, iniciarReferencia } from './engine/referencia.js';
import * as referencia from './activities/referencia.js';
import { crearSalida, esDeNino, filtrarDescarga, modoEstudio, SALIDA_KEY, HISTORIAL_KEY } from './transporte/salida.js';
import { crearTransporte, TRANSPORTE_DEL_PILOTO } from './transporte/index.js';
import { COLUMNAS_HISTORIAL } from './transporte/formato.js';

// Las actividades y el módulo que dibuja cada pantalla están en catalogo.js. Cada pantalla aporta
// toTrials (de ítems a ensayos) y createView (cómo se dibuja).
const PICTO_FIN = 'assets/picto/terminar.svg';
// INV-8 (Arquitectura 7.4): al llegar a 15 minutos de uso no empieza un bloque nuevo.
const LIMITE_MSG = 'Se llegaron a los 15 minutos de uso de la sesión: se propone terminarla. No se puede empezar otro bloque (INV-8).';
// La regla de adaptación detectó una señal de regulación y ofrece una pausa (Modelo 9.2; Arquitectura 7.2).
const PAUSA_OFRECIDA_MSG = 'La plataforma ofrece una pausa: hubo una señal de regulación en los últimos 10 ensayos (más omisiones o respuestas prematuras de lo habitual, o una orden de malestar). Reanuda cuando el niño esté listo.';
const NIVELES_APOYO = ['ninguno', 'verbal', 'gestual', 'físico'];
const MODALIDAD_LLANA = { V: 'solo con imagen', AV: 'con imagen y sonido', mixta: 'con y sin sonido' };
const MODO_NOMBRE = { familiarizacion: 'Familiarización', fase1: 'Fase 1', fase2: 'Fase 2', fase3: 'Fase 3', cierre: 'Cierre' };

const ICONO_PAUSA =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/></svg>';
const ICONO_ADULTO =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="19" cy="12" r="2.2" fill="currentColor"/></svg>';

const app = document.getElementById('app');
// Almacén cifrado (H6.2): los registros con datos de niños viven en IndexedDB, cifrados con la
// llave derivada del PIN del terapeuta. Sin IndexedDB (navegación privada estricta), en memoria.
const almacen = crearAlmacen({
  db: (() => {
    try {
      return globalThis.indexedDB ? abrirIDB() : memoriaIDB();
    } catch {
      return memoriaIDB();
    }
  })(),
  claves: [REGISTRO_KEY, SESION_KEY, NINO_KEY, AUDITORIA_KEY, HISTORIAL_KEY, RESUMEN_KEY, SALIDA_KEY, PLANES_KEY, AUTOPRUEBA_KEY],
});
const log = createLog(almacen.storage);
// Una fila por sesión: inicio, fin, pausas, terminación anticipada y nivel de apoyo por bloque.
const sesiones = createLog(almacen.storage, { key: SESION_KEY, columns: SESION_COLUMNS });
// Si el adulto borró el registro durante la sesión, la fila ya no existe y no se cambia nada.
const editSesion = (id, fn) =>
  sesiones.edit((rows) => {
    const r = rows.find((x) => x.sesion_id === id);
    if (r) fn(r);
  });
// Padrón local de niños: solo código seudónimo, ícono, color, edad en meses y consentimiento.
const ninos = createLog(almacen.storage, { key: NINO_KEY, columns: NINO_COLUMNS });
// Registro de auditoría encadenado (H6.3; Arquitectura 10.1).
const registroAuditoria = createLog(almacen.storage, { key: AUDITORIA_KEY, columns: AUDITORIA_COLUMNS });
const auditoria = crearAuditoria(registroAuditoria);
// Cada entrada lleva quién abrió la tableta (tanda 13: personas con PIN propio).
const auditar = (tipo, datos) => (almacen.desbloqueado ? auditoria.agregar(tipo, almacen.persona ? { ...datos, persona: almacen.persona.id } : datos) : null);
// Historial resumido de las sesiones que ya salieron en un lote con recibo (decisión D6; Arquitectura
// 6.1 y 9.3; src/historia.js): resumen, indicadores, línea base y contadores de dominio, no los ensayos.
const resumenes = createLog(almacen.storage, { key: RESUMEN_KEY, columns: COLUMNAS_RESUMEN });
// Historial por ensayo con columnas reducidas de versiones anteriores: ya no se escribe, se lee.
const historial = createLog(almacen.storage, { key: HISTORIAL_KEY, columns: COLUMNAS_HISTORIAL });
const recargarRegistros = () => [log, sesiones, ninos, registroAuditoria, historial, resumenes].forEach((x) => x.recargar());
// Ensayos en la forma exportada (tiempos a 0.1 ms y fuera de tarea marcado) y, con ellos, los que
// guardaron versiones anteriores: lo que usan el panel, la regla de adaptación, las sondas y la
// auditoría, junto con los resúmenes.
const exportados = () => paraExportar(comoSeExporta(log.rows()), { sinTiempos: sinTiempos() });
const ensayosHistoricos = () => [...historial.rows(), ...exportados()];
// Salida de datos (decisión D6): lotes cifrados con la llave pública del investigador, recibos y
// configuración firmados. El transporte del piloto es «archivo» (src/transporte/index.js).
// Compartir el lote cifrado con la hoja de compartir del sistema cuando el dispositivo lo permite
// (Android y iPadOS); si no, se descarga. Devuelve true solo si de verdad se compartió.
async function compartirArchivo(nombre, texto, tipo) {
  if (typeof navigator === 'undefined' || !navigator.canShare || !navigator.share || typeof File === 'undefined') return false;
  const archivo = new File([texto], nombre, { type: tipo });
  if (!navigator.canShare({ files: [archivo] })) return false;
  await navigator.share({ files: [archivo], title: 'Lote cifrado de AutiPal', text: 'Lote cifrado para el investigador responsable. Solo él puede abrirlo.' });
  return true;
}
const transporte = crearTransporte(TRANSPORTE_DEL_PILOTO.tipo, { ...TRANSPORTE_DEL_PILOTO, descargar: download, compartir: compartirArchivo });
let salida = null; // se crea al cargar las llaves públicas (config/investigador.json)
const enEstudio = () => modoEstudio(salida); // sin llaves cargadas, como en modo de estudio (SEG-02)
// Modo clínico (tanda 15): lo activa el administrador; el modo de estudio manda sobre él.
// Entorno de revisión para especialistas (fase 2): siempre demostración, nunca clínico.
const enRevision = () => state?.entorno === 'revision';
const enClinico = () => !enEstudio() && !enRevision() && leerModoClinico(prefs);
const modoActual = () => modoDeUso({ estudio: enEstudio(), clinico: enClinico() });
// En modo de estudio, lo que se descarga sin cifrar es solo lo ficticio (demostración y modo
// experto): los datos de los niños solo salen en lotes cifrados (Arquitectura 9.2).
const descargables = (rows) => filtrarDescarga(rows, enEstudio());
const audio = createAudio();
const state = {
  catalogo: [], // las 17 actividades del Catálogo, con su estado
  fichas: {}, // id → ficha válida
  pausa: null, // ficha de la pausa guiada (ACT-17), que no tiene ensayos
  problemas: {}, // id → problemas de la ficha (o del banco de ítems)
  items: [],
  conceptos: [],
  running: false, // hay un bloque en curso: la navegación no cambia de pantalla
  images: new Map(), // imágenes ya decodificadas
  session: null, // { id, codigo, bloque, usados: { [actividad]: Set } }
  last: null, // último bloque: { rows, ficha, banda, modalidad }
  form: {}, // últimas elecciones del inicio
};

const prefs = {
  get(k, fallback) {
    try {
      return localStorage.getItem(k) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      // sin almacenamiento: se usa el valor por defecto la próxima vez
    }
  },
};

// El cm de CSS no mide un centímetro real en tabletas. Se estima suponiendo una tableta
// de 10" (pantalla táctil) o un monitor de 96 ppp (computadora); la página de
// Calibración guarda el valor medido en el dispositivo.
const cm = {
  estimated: () =>
    matchMedia('(pointer: coarse)').matches ? Math.hypot(screen.width, screen.height) / (10 * 2.54) : 96 / 2.54,
  saved: () => Number(prefs.get('nbm.cm', '')) || null,
  set: (px) => document.documentElement.style.setProperty('--cm', `${px}px`),
};
const applyCm = () => cm.set(cm.saved() ?? cm.estimated());

// DISP-07 y DISP-08 (fase 4): la pantalla del niño solo se abre en una tableta con una calibración
// válida para este dispositivo. La estimación de arriba sirve para las pantallas del adulto, nunca
// para medir. Mismo criterio en todos los modos (aptitud-pantalla.js).
const calibracionGuardada = () => leerCalibracion(prefs.get('nbm.calibracion', ''));
const aptitudNino = () =>
  aptitudPantallaNino({
    registro: calibracionGuardada(),
    legado: cm.saved() !== null && !prefs.get('nbm.calibracion', ''),
    ancho: screen.width,
    alto: screen.height,
    escala: devicePixelRatio,
    zoom: globalThis.visualViewport?.scale ?? 1,
    movil: navigator.userAgentData?.mobile,
  });
// v5: el marco dice si la pantalla está calibrada y, solo entonces, dibuja un centímetro real. En la página
// de calibración se vuelve a dibujar al guardar o borrar.
// px: el valor de la vista previa de Calibración. Si no es el guardado, el marco no afirma ninguna medida.
function leerInstrumento({ redibujar = false, px = null } = {}) {
  const calibrada = aptitudNino().calibracion.estado === 'valida';
  const ajustando = calibrada && px !== null && Math.abs(px - (cm.saved() ?? 0)) > 0.05;
  fijarInstrumento({ calibrada, ajustando });
  document.documentElement.dataset.calibrada = calibrada && !ajustando ? 'si' : 'no';
  const estado = redibujar ? document.querySelector('.nb-instrumento-estado') : null;
  if (estado && estado.dataset.instrumento !== estadoInstrumento()) estado.outerHTML = instrumentoHTML();
}
// Única decisión para abrir la pantalla del niño: devuelve el motivo del bloqueo o null.
function pantallaNinoBloqueada() {
  // Lote L3: la pantalla del niño solo la abre el profesional (nunca el perfil de familia).
  if (almacen.desbloqueado && almacen.persona && !puedeAbrirPantallaNino(almacen.persona)) {
    auditar('pantalla_nino_bloqueada', { rol: almacen.persona.rol });
    return 'La pantalla del niño solo la abre el terapeuta.';
  }
  const a = aptitudNino();
  if (a.apta) return null;
  auditar('pantalla_nino_bloqueada', { calibracion: a.calibracion.estado, clase: a.clasificacion.clase, diagonal: a.clasificacion.diagonalPulgadas });
  return a.mensaje;
}

const randomHex = () =>
  [...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, '0')).join('');
// numero: sesiones iniciadas en este dispositivo; con él alternan las parejas de cajas de ACT-07.
// orden: por actividad, el orden de las dimensiones (por ejemplo, color y después forma).
// p es el resultado de participante(): las sesiones con niño empiezan con S-, las de demostración
// con DEMO- y las del modo experto con EXP-, para separarlas en el registro. valor es lo que se
// eligió en el inicio (el código del niño o DEMO).
const newSession = (p, valor) => ({
  id: `${p.prefijo}-${randomHex()}`,
  experto: p.tipo === 'experto',
  tipo: p.tipo,
  valor,
  nino: p.nino ?? null,
  codigo: p.codigo,
  bloque: 0,
  numero: Number(prefs.get('nbm.sesiones', '0')),
  usados: {},
  orden: {},
});
const dispositivo = () => describirDispositivo({ modelo: state.modelo, ua: navigator.userAgent, ancho: screen.width, alto: screen.height, escala: devicePixelRatio });
const volumen = () => Number(prefs.get('nbm.volumen', '80'));
// Actividades de respuesta «secuencia» (ACT-10 y ACT-16): sus tiempos entre toques no entran en
// «fuera de tarea» (Arquitectura 4.5).
const sinTiempos = () => Object.values(state.fichas).filter((f) => f.unidadDelBloque === 'secuencia').map((f) => f.id);

async function init() {
  aplicarPreferencia(prefs.get(CLAVE_MOVIMIENTO, '')); // «Reducir el movimiento» de Ajustes (etapa 8G)
  // Lote L9: transición entre pantallas del adulto, gráficas que se dibujan una vez y relleno de la ruta.
  // Lo instala el módulo de movimiento; app.js no anima nada (test/longitudinal-mapa.test.js).
  instalarMovimiento(app);
  aplicarPreferenciasVisuales({ contraste: prefs.get(CLAVE_CONTRASTE, ''), texto: prefs.get(CLAVE_TEXTO, '') }); // contraste y tamaño de texto (fase 3)
  // H8.5 (MASVS-PLATFORM-3): la aplicación no corre dentro de un marco de otra página (protege
  // contra el «clickjacking»; la cabecera frame-ancestors no se puede declarar en una página estática).
  if (window.top !== window.self) {
    app.innerHTML = '<p class="aviso" role="alert">AutiPal no se puede abrir dentro de otra página. Ábrelo directamente.</p>';
    return;
  }
  // Aplicación instalable que funciona sin conexión (H6.1): el trabajador de servicio guarda los
  // archivos de la aplicación (nunca datos de niños).
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.addEventListener('message', (e) => mostrarPreparacion(document.getElementById('estado-sin-conexion'), e.data));
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  applyCm();
  audio.setVolume(volumen() / 100);
  // Versión y commit publicados: en el pie de las pantallas del adulto y en los CSV del F3 y de
  // la revisión clínica. El pie no se ve en la pantalla del niño (styles.css).
  cargarVersion().then((v) => {
    const pie = document.getElementById('pie-version');
    if (pie) pie.textContent = textoVersion(v);
  });
  const { catalogo, fichas, pausa, problemas } = await cargarCatalogo();
  Object.assign(state, { catalogo, fichas, pausa });
  Object.assign(state.problemas, problemas);
  try {
    const banco = await (await fetch('items/items.json')).json();
    state.items = banco.items;
    state.versionBanco = banco.version ?? null; // certificado de medición (src/certificado.js)
    state.conceptos = (await (await fetch('items/conceptos.json')).json()).conceptos;
    state.revision = await (await fetch('items/revision.json')).json();
  } catch {
    state.problemas.items = ['No se pudo cargar el banco de ítems (items/items.json, items/conceptos.json o items/revision.json).'];
  }
  // Estructura de la sesión con un niño (Catálogo 7.1, Arquitectura 14): sin ella solo hay bloques sueltos.
  try {
    state.sesion = await (await fetch('fichas/sesion.json')).json();
  } catch {
    state.problemas.sesion = ['No se pudo cargar la estructura de la sesión (fichas/sesion.json).'];
  }
  // Plantillas de las funciones del modo clínico (tanda 11): sin ellas, no se muestran.
  try {
    state.plantillasClinico = await (await fetch('src/clinico/plantillas.json')).json();
  } catch {
    state.plantillasClinico = null;
  }
  // Plantillas del panel del terapeuta (H5.3): sin ellas, el panel no muestra nada.
  try {
    state.plantillas = await (await fetch('src/panel/plantillas.json')).json();
  } catch {
    state.plantillas = null;
  }
  // Llaves públicas del investigador responsable (decisión D6): cifrar lotes y comprobar recibos y
  // configuración. Sin ellas no se puede exportar.
  try {
    state.llaves = await (await fetch('config/investigador.json')).json();
    salida = crearSalida({
      storage: almacen.storage,
      log,
      historial,
      resumenes,
      sesiones,
      auditoria,
      ninos,
      resumir: (ids, datos) => resumirSesiones(ids, { sesiones: sesiones.rows(), fichas: state.fichas, items: state.items, config: state.sesion, ...datos }),
      llaves: { cifrado: state.llaves.cifrado, firma: state.llaves.firma, prueba: Boolean(state.llaves.prueba) },
      transporte,
      exportables: exportados,
      enCurso: () => state.session?.id ?? null,
      version: () => versionActual(),
    });
  } catch {
    state.llaves = null;
    state.problemas.llaves = ['No se pudieron cargar las llaves públicas del investigador (config/investigador.json): no se puede exportar.'];
  }
  // Modelo de la tableta para el registro (TIE-04) y su retraso del dedo a la pantalla, si ya se
  // midió (config/latencias.json; H8.2, tanda 14).
  state.modelo = await modeloDelDispositivo(navigator);
  state.sistema = await sistemaDelDispositivo(navigator);
  try {
    state.latencias = await (await fetch('config/latencias.json')).json();
  } catch {
    state.latencias = null;
  }
  // Modelos del modo clínico (tanda 15): el banco calibrado (IRT) y el modelo de predicción se
  // entrenan fuera de la tableta; si no existen, esos modelos dicen que no están disponibles.
  try {
    const m = await (await fetch('config/modelos.json')).json();
    state.banco = m.banco ?? null;
    state.modeloPrediccion = m.prediccion ?? null;
  } catch {
    state.banco = state.modeloPrediccion = null;
  }
  // Entorno (fase 2): «revision» solo en la copia que arma tools/construir-revision.mjs.
  try {
    state.entorno = entornoDe(await (await fetch('config/entorno.json', { cache: 'no-store' })).json());
  } catch {
    state.entorno = 'publicacion';
  }
  fijarEntorno(state.entorno);
  // Fase 3: el mapa de habilidades y los prototipos alimentan la biblioteca educativa (#galeria).
  try {
    state.mapa = await cargarMapaHabilidades();
  } catch {
    state.mapa = null;
  }
  try {
    state.prototipos = await (await fetch('config/actividades-prototipo.json')).json();
  } catch {
    state.prototipos = null;
  }
  if (state.entorno === 'revision') {
    try {
      state.escenarios = await (await fetch('config/escenarios/indice.json', { cache: 'no-store' })).json();
    } catch {
      state.escenarios = null;
    }
  }
  // Redactor con IA (etapa 1, E-01 y E-02): solo el servidor intermediario publicado con la aplicación.
  try {
    const r = await (await fetch('config/redactor.json')).json();
    state.redactorServicio = servicioValido(r.servicio) ? r.servicio : null;
  } catch {
    state.redactorServicio = null;
  }
  // Estado de cada archivo del banco (items/licencias.csv): en modo de estudio, una actividad con
  // imágenes provisionales o marcadores no arranca con un niño real (src/compuerta.js). Sin el
  // archivo, nada con imágenes del banco se considera apto.
  try {
    state.estadosArchivos = estadosDeArchivos(parsearCSV(await (await fetch('items/licencias.csv')).text()));
  } catch {
    state.estadosArchivos = null;
  }
  // Temas de imágenes (Arquitectura 4.8): sin el archivo, todas las sesiones usan «general».
  try {
    state.temas = await (await fetch('fichas/temas.json')).json();
  } catch {
    state.temas = null;
  }
  // El banco de las actividades de uso posterior va aparte: si falta, el piloto sigue funcionando.
  try {
    state.items = [...state.items, ...(await (await fetch('items/items-posteriores.json')).json()).items];
  } catch {
    state.problemas.posteriores = ['No se pudo cargar el banco de las actividades de uso posterior (items/items-posteriores.json).'];
  }
  // «Saltar al contenido» lleva el foco al título de la pantalla sin cambiar la ruta.
  document.addEventListener('click', (e) => {
    // «Por hacer» baja a la lista de pendientes sin cambiar de pantalla.
    if (e.target.closest?.('[data-ir-pendientes]')) {
      e.preventDefault();
      app.querySelector('#pendientes-titulo')?.focus();
      app.querySelector('[data-pendientes]')?.scrollIntoView({ block: 'center' });
      return;
    }
    if (!e.target.closest?.('a.saltar')) return;
    e.preventDefault();
    enfocarTitulo();
  });
  // Modo experto de la aplicación: apagado por defecto; el interruptor está en el encabezado.
  fijarModoExperto(leerModoExperto(prefs));
  document.addEventListener('change', (e) => {
    if (!e.target.matches?.('[data-modo-experto]')) return;
    fijarModoExperto(e.target.checked);
    prefs.set(CLAVE_MODO_EXPERTO, e.target.checked ? '1' : '0');
    route();
  });
  addEventListener('hashchange', route);
  // DISP-07 y DISP-08: si el zoom, la escala o la pantalla cambian mientras el adulto mira el inicio,
  // el botón Empezar se actualiza (la compuerta de start() decide igual, esto solo evita un botón viejo).
  let aptaAntes = aptitudNino().apta;
  const revisarInstrumento = () => !state.running && leerInstrumento({ redibujar: true });
  addEventListener('resize', revisarInstrumento);
  globalThis.visualViewport?.addEventListener('resize', revisarInstrumento);
  addEventListener('resize', () => {
    const apta = aptitudNino().apta;
    if (apta === aptaAntes) return;
    aptaAntes = apta;
    if (!state.running && (location.hash === '' || location.hash.startsWith('#inicio'))) route(); // route() respeta el bloqueo por PIN
  });
  entradaDeMarca(() => route()); // v7: el logo de la carga viaja a la esquina superior derecha
}

// PIN del terapeuta (H6.2): crearlo la primera vez (con los registros sin cifrar de versiones
// anteriores, que pasan al almacén cifrado) o escribirlo para desbloquear.
async function pedirPin(mensaje = '') {
  cerrarVentanas(); // un <dialog> abierto quedaría encima del PIN con los datos del niño
  const configurado = await almacen.configurado();
  renderBloqueo(app, {
    configurado,
    personas: configurado ? await almacen.personas() : [],
    mensaje,
    alCrear: async (pin, nombre) => {
      try {
        let previo = null;
        try {
          previo = globalThis.localStorage ?? null;
        } catch {
          previo = null;
        }
        await almacen.crearPin(pin, { previo, nombre });
      } catch (e) {
        return e.message;
      }
      recargarRegistros();
      pedirPersistencia();
      auditar('persona', { accion: 'alta', id: almacen.persona.id, nombre: almacen.persona.nombre, rol: almacen.persona.rol });
      inactividad.tocar();
      route();
      return null;
    },
    alDesbloquear: async (pin, personaId) => {
      const espera = await almacen.espera();
      if (espera > 0) return `Demasiados intentos. Espera ${Math.ceil(espera / 1000)} s antes de volver a intentarlo.`;
      if (!(await almacen.desbloquear(pin, { personaId }))) {
        const despues = await almacen.espera();
        return despues > 0 ? `PIN incorrecto. Demasiados intentos: espera ${Math.ceil(despues / 1000)} s.` : 'PIN incorrecto.';
      }
      recargarRegistros();
      pedirPersistencia();
      const cadena = auditoria.verificar();
      auditar('acceso', {});
      inactividad.tocar();
      route();
      subirCampos(app);
      if (!cadena.ok) avisoAuditoria(cadena);
      return null;
    },
  });
}

// Almacenamiento persistente (tanda 10; hallazgo H-07): se pide al navegador que no borre los datos
// del sitio cuando le falte espacio. Se pide al crear o escribir el PIN (con un gesto del adulto) y el
// resultado se muestra en «Salida de datos». null: el navegador no lo permite.
async function pedirPersistencia() {
  try {
    const s = navigator.storage;
    if (!s?.persist) {
      state.persistente = null;
      return;
    }
    state.persistente = (await s.persisted()) || (await s.persist());
  } catch {
    state.persistente = null;
  }
  const p = app.querySelector('[data-persistencia]');
  if (p) p.textContent = textoPersistencia();
}

const textoPersistencia = () =>
  state.persistente === true
    ? 'Almacenamiento persistente: concedido. El navegador no borrará estos datos aunque le falte espacio.'
    : state.persistente === false
      ? 'Almacenamiento persistente: no concedido. Si al navegador le falta espacio podría borrar estos datos: exporta seguido. Instalar la aplicación en la tableta suele permitirlo.'
      : 'Almacenamiento persistente: este navegador no lo permite o todavía no se pidió. Exporta seguido.';

// Si la cadena de auditoría no cuadra al desbloquear, se avisa (Arquitectura 10.1).
function avisoAuditoria(cadena) {
  const p = document.createElement('p');
  p.className = 'aviso';
  p.setAttribute('role', 'alert');
  p.textContent = `El registro de auditoría de este dispositivo no cuadra desde la entrada ${cadena.rota_en}: ${cadena.motivo}. Avisa al investigador responsable.`;
  app.prepend(p);
}

// Bloqueo tras 5 minutos sin uso del adulto; nunca con la pantalla del niño a la vista.
const inactividad = crearInactividad({
  puedeBloquear: () => almacen.desbloqueado && !state.running && !app.querySelector('.nino'),
  alBloquear: async () => {
    await almacen.bloquear();
    recargarRegistros();
    pedirPin('Se bloqueó tras 5 minutos sin uso.');
  },
});
for (const tipo of ['pointerdown', 'keydown']) addEventListener(tipo, () => inactividad.tocar(), { capture: true, passive: true });
// Revisa cada 15 s (con setTimeout: RNF-05 no permite temporizadores repetidos en la interfaz).
const vigilarInactividad = () => {
  inactividad.revisar();
  setTimeout(vigilarInactividad, 15000);
};
setTimeout(vigilarInactividad, 15000);

// Al cambiar de pantalla, el foco pasa al título (para lectores de pantalla) sin mover la vista.
// Contraste y tamaño de texto de las pantallas del adulto (fase 3): se guardan en la tableta.
function preferenciasVisuales() {
  const fijar = (clave) => (v) => {
    prefs.set(clave, v);
    aplicarPreferenciasVisuales({ contraste: prefs.get(CLAVE_CONTRASTE, ''), texto: prefs.get(CLAVE_TEXTO, '') });
  };
  return { contraste: { valor: prefs.get(CLAVE_CONTRASTE, ''), fijar: fijar(CLAVE_CONTRASTE) }, texto: { valor: prefs.get(CLAVE_TEXTO, ''), fijar: fijar(CLAVE_TEXTO) } };
}

// Enlaces dentro del inicio (#inicio?ir=nueva-sesion): lleva la vista a esa sección.
function irA(id) {
  if (!id || id === 'nueva-sesion' || id === 'inscribir') return; // v6: la sesión es su propia pantalla, no un salto
  const destino = app.querySelector(`[data-ir="${CSS.escape(id)}"]`);
  if (!destino) return;
  // v6: «Datos y revisión» va plegado al final de la lista; el enlace que lleva ahí lo abre.
  for (let d = destino; d; d = d.parentElement?.closest('details')) if (d.tagName === 'DETAILS') d.open = true;
  destino.scrollIntoView({ block: 'start', behavior: document.documentElement.dataset.movimiento === 'reducido' || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const h = destino.querySelector('h1, h2');
  if (h) {
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }
}

// ---------- Carátulas (v7; src/caratula.js) ----------
// Las sesiones de cada niño, de la más antigua a la más reciente, con sus ensayos y su número de orden. Una
// sola lectura del registro para todos los niños. Las que ya salieron con recibo no conservan sus ensayos:
// su carátula queda vacía.
function sesionesConEnsayos() {
  const porSesion = new Map();
  for (const r of ensayosHistoricos()) {
    if (!porSesion.has(r.sesion_id)) porSesion.set(r.sesion_id, []);
    porSesion.get(r.sesion_id).push(r);
  }
  const porNino = new Map();
  for (const s of [...sesiones.rows()].sort((a, b) => String(a.inicio ?? '').localeCompare(String(b.inicio ?? '')))) {
    if (!porNino.has(s.codigo_nino)) porNino.set(s.codigo_nino, []);
    const suyas = porNino.get(s.codigo_nino);
    suyas.push({ id: s.sesion_id, sesion: s, numero: suyas.length + 1, ensayos: porSesion.get(s.sesion_id) ?? [] });
  }
  return porNino;
}
// Decisión R16 y V5-03: sin resultados en el modo de estudio ni en las fases en que no se ven indicadores.
const resultadosVisibles = (sesion) => !enEstudio() && muestraIndicadores(sesion?.modo_fase, state.sesion);
const pieDeSesion = (x) => {
  if (!x) return 'Todavía sin sesiones';
  if (!x.ensayos.length) return `Sesión ${x.numero}: sin ensayos en esta tableta`;
  return `Sesión ${x.numero}: ${resultadosVisibles(x.sesion) ? textoConteo(conteoDe(x.ensayos)) : `${x.ensayos.length} ensayos`}`;
};
const caratulaDe = (nino, x = null, { etiqueta = '' } = {}) =>
  caratulaHTML({ marcas: x ? marcasDe(x.ensayos) : [], neutra: x ? !resultadosVisibles(x.sesion) : false, etiqueta, figuraHTML: nino ? iconoSVG(nino, 48) : '' });

// La carátula de una sesión cualquiera, con el color de su niño (pantalla «Sesiones»).
function caratulaDeSesion() {
  const historias = sesionesConEnsayos();
  const padron = ninos.rows();
  return (s) => {
    const nino = padron.find((n) => n.codigo === s.codigo_nino) ?? null;
    const x = historias.get(s.codigo_nino)?.find((y) => y.id === s.sesion_id) ?? null;
    return { html: caratulaDe(nino, x), pie: pieDeSesion(x), nombre: nino ? nombreNino(nino) : 'Demostración', color: nino?.color ?? '', codigo: nino?.codigo ?? '' };
  };
}

// Al cerrar, la carátula de la sesión que se acaba de hacer ya está llena (o neutra, según R16).
function campoDeCierre(codigo, id) {
  const s = sesiones.rows().find((r) => r.sesion_id === id);
  const c = s ? caratulaDeSesion()(s) : { html: caratulaHTML(), pie: '', nombre: '', color: '', codigo: '' };
  return `<div class="nb-campo nb-campo-pagina" data-color-nino="${esc(c.color)}" data-viaja-de="${esc(codigo ?? '')}"><span class="nb-campo-fondo" data-viaja="campo"></span><div class="nb-campo-dentro"><div class="nb-perfil-id">${c.html}<div><p class="nb-perfil-nombre">${esc(c.nombre)}</p><p class="nb-caratula-pie">${esc(c.pie)}</p></div></div></div></div>`;
}

// Datos del centro de orientación del inicio (fase 3): sin identificar a nadie (ícono y código abreviado).
function datosCentro() {
  const filas = sesiones.rows();
  const padron = ninos.rows();
  const planNino = enEstudio() ? null : (padron.find(esNinoDemo) ?? padron[0]);
  const historias = sesionesConEnsayos();
  const ultima = (codigo) => filas.filter((s) => s.codigo_nino === codigo).map((s) => s.inicio ?? '').sort().at(-1) || '';
  return {
    entorno: state.entorno,
    // v6: una fila por niño con su figura, su nombre, la última sesión y lo que falta.
    lista: padron.map((n) => {
      const pendientes = registrosPorCompletar(n.codigo);
      return {
        codigo: n.codigo,
        nombre: nombreNino(n),
        color: n.color,
        caratulaHTML: caratulaDe(n, historias.get(n.codigo)?.at(-1)),
        figuraHTML: iconoSVG(n, 34),
        ultima: ultima(n.codigo),
        sigue: `${filas.some((s) => s.codigo_nino === n.codigo) ? `Sigue la sesión ${filas.filter((s) => s.codigo_nino === n.codigo).length + 1}` : 'Primera sesión'}`,
        ejemplo: esNinoDemo(n),
        falta: n.consentimiento !== 'vigente' ? `Participación ${n.consentimiento === 'retirado' ? 'retirada' : 'suspendida'}` : pendientes ? (pendientes === 1 ? 'Faltan registros' : `Faltan registros de ${pendientes} sesiones`) : '',
      };
    }),
    pendientes: pendientesDe({ sesiones: filas, ninos: padron, salidaAviso: enRevision() ? null : (salida?.aviso?.() ?? null), persistente: state.persistente, calibrada: aptitudNino().calibracion.estado === 'valida', pantallaNino: aptitudNino(), entorno: state.entorno, escenario: prefs.get(CLAVE_ESCENARIO, ''), estudio: enEstudio() }),
    // Fase 1 (lote 1.1): lo que falta para la primera sesión; se marca solo.
    primeros: {
      entorno: state.entorno,
      estudio: enEstudio(),
      clinico: enClinico(),
      calibrada: aptitudNino().calibracion.estado === 'valida',
      conNino: padron.length > 0,
      conPlan: planNino ? leerAprendizaje(almacen.storage, planNino.codigo).objetivos.length > 0 : false,
      planHref: planNino ? `#aprendizaje?nino=${encodeURIComponent(planNino.codigo)}&vista=plan` : '#ninos',
    },
  };
}

function enfocarTitulo() {
  const h1 = app.querySelector('h1');
  if (!h1) return;
  h1.tabIndex = -1;
  h1.focus({ preventScroll: true });
}

// Rutas: #inicio, #galeria (con filtros: #galeria?actividad=ACT-02&banda=B3), #sesiones, #revision,
// #ninos (padrón), #panel?nino=CÓDIGO&sesion=k (panel del terapeuta), #creditos, #calibracion y #pausa (la pausa guiada).
// Cambiar un filtro de la galería no es cambiar de pantalla: ahí el foco se queda en el filtro.
// Etapa 8C: el constructor de variantes de la biblioteca pide propuestas al asistente (sin datos de niños).
async function asistenteBiblioteca(tarea, datos) {
  const r = await pedirTarea(tarea, { actividad: datos.actividad, recursos: datos.recursos, objetivoVariante: datos.objetivo }, { modo: modoActual(), servicio: state.redactorServicio, local: await leerRedactor(almacen.storage), storage: almacen.storage });
  return r.ok ? { ok: true, propuestas: r.propuestas ?? [], proveedor: r.proveedor } : { ok: false, motivo: r.motivo };
}

let rutaAnterior = null;
// Espacio de la familia (lote L3): solo el niño ligado a su PIN; en el estudio, solo participación.
function mostrarFamilia() {
  renderFamilia(app, contextoFamilia());
}

// Lote L8: lo que ve y puede hacer la familia, siempre de SU niño.
function contextoFamilia() {
  const persona = almacen.persona;
  const nino = ninos.rows().find((n) => n.codigo === persona?.codigo) ?? null;
  const codigo = nino?.codigo ?? null;
  const ap = codigo ? leerAprendizaje(almacen.storage, codigo) : { objetivos: [], registros: [] };
  const mapa = state.mapa;
  const nombreHabilidad = (id) => mapa?.habilidades?.find((h) => h.id === id)?.nombre ?? id;
  const act20 = { id: 'ACT-20', revision: state.prototipos?.actividades?.find((a) => a.id === 'ACT-20')?.revision ?? null };
  const gate = codigo && !enEstudio() ? puedeUsarse(act20, { modo: modoActual(), conNino: !esNinoDemo(nino) }) : { permitido: false, motivo: 'No disponible en el estudio.' };
  const habilidades = [...new Set(ap.objetivos.filter((o) => o.estado === 'activo').map((o) => o.habilidad))].map((id) => ({ id, nombre: nombreHabilidad(id) }));
  return {
    persona,
    nino,
    sesiones: sesiones.rows(),
    estudio: enEstudio(),
    resumen: codigo && !enEstudio() ? leerResumenCompartido(almacen.storage, codigo) : null,
    uso: { ...gate, habilidades, registros: ap.registros.filter((g) => g.tipo === 'generalizacion' && g.fuente === 'familia').sort((a, b) => b.fecha - a.fecha).map((g) => ({ ...g, nombreHabilidad: nombreHabilidad(g.habilidad) })) },
    preferencias: preferenciasVisuales(),
    movimiento: { valor: prefs.get(CLAVE_MOVIMIENTO, ''), fijar: (v) => { prefs.set(CLAVE_MOVIMIENTO, v); aplicarPreferencia(v); } },
    recargar: () => contextoFamilia(),
    registrarUso: (d) => {
      if (!gate.permitido || !mapa) throw new Error(gate.motivo || 'No disponible.');
      const g = usoFamiliar(d, { codigo, mapa, habilidades, persona });
      guardarGeneralizacion(almacen.storage, { ...g, demostracion: esNinoDemo(nino) });
      auditar('familia_uso_en_el_dia', { codigo, habilidad: g.habilidad, contexto: g.contexto });
    },
    salir: async () => {
      auditar('salida', { rol: persona?.rol ?? null });
      await almacen.bloquear();
      recargarRegistros();
      pedirPin();
    },
  };
}

// Perfil del niño (lote L5): solo el icono y el código abreviado. El código del niño ficticio no es
// hexadecimal y abreviado se leía «DEMO--NIN»: se dice «Niño ficticio».
const etiquetaNino = (n) => (esNinoDemo(n) ? 'Niño ficticio' : `${nombreNino(n)} ${abreviar(n.codigo)}`);
function rutaDe(nino) {
  const ap = leerAprendizaje(almacen.storage, nino.codigo);
  return { ap, ruta: rutaDelNino({ codigo: nino.codigo, objetivos: ap.objetivos, sesiones: sesiones.rows(), decisiones: ap.decisiones, estudio: enEstudio() }) };
}
// Edad en palabras: «6 años», «4 años y 3 meses». El padrón solo guarda los meses al inscribirlo.
const edadDe = (n) => {
  const m = Number(n.edad_meses);
  if (!Number.isFinite(m)) return '';
  const meses = m % 12;
  return `${Math.floor(m / 12)} años${meses ? ` y ${meses} ${meses === 1 ? 'mes' : 'meses'}` : ''}`;
};
const registrosPorCompletar = (codigo) => sesiones.rows().filter((s) => s.codigo_nino === codigo && s.registros_completos === false).length;
// v9: la página del niño es una hoja con cinco partes (src/perfil-nino.js). Aquí se reúnen sus datos; lo que se
// consulta desde ella se abre en el panel de al lado (prepararLugar).
const completa = (v) => v === true || v === 'true' || v === 1 || v === '1';
const CONSENTIMIENTO = { vigente: 'Vigente', suspendido: 'Suspendido', retirado: 'Retirado' };
function datosDeLaHoja(nino) {
  const estudio = enEstudio();
  const { ap, ruta } = rutaDe(nino);
  const propias = sesiones.rows().filter((s) => s.codigo_nino === nino.codigo);
  const historia = sesionesConEnsayos().get(nino.codigo) ?? [];
  const ultima = historia.at(-1) ?? null;
  const nombres = nombresDe(state.fichas);
  const compartido = estudio ? null : leerResumenCompartido(almacen.storage, nino.codigo);
  const activos = ap.objetivos.filter((o) => o.estado === 'activo');
  // Solo las sesiones cuyos resultados puede ver el terapeuta (R16). La numeración cuenta todas.
  const conteos = historia.filter((x) => resultadosVisibles(x.sesion)).map((x) => ({ id: x.id, numero: x.numero, ...conteoDe(x.ensayos) }));
  return { estudio, ap, ruta, propias, historia, ultima, nombres, compartido, activos, conteos, pendientes: historia.filter((x) => !completa(x.sesion.registros_completos)) };
}
// Lo que tiene fecha, para «Su historia». Nunca en el estudio.
const entradasDe = (nino, d) =>
  historiaDelNino({
    codigo: nino.codigo,
    nombres: d.nombres,
    sesiones: d.historia.map((x) => ({ id: x.id, numero: x.numero, inicio: x.sesion.inicio, ensayos: x.ensayos.length || (x.sesion.ensayos ?? 0), conteo: resultadosVisibles(x.sesion) && x.ensayos.length ? conteoDe(x.ensayos) : null, pendiente: !completa(x.sesion.registros_completos) })),
    objetivos: d.ap.objetivos,
    decisiones: d.ap.decisiones,
    plan: d.ap.plan,
    registros: d.ap.registros,
    compartido: d.compartido,
    permisoIA: consentimientoIA(almacen.storage, nino.codigo),
  });
const ESTADO_OBJETIVO = { borrador: 'Borrador', activo: 'Activo', logrado: 'Logrado', pausado: 'En pausa', retirado: 'Retirado' };
const diaYMes = (ms) => new Date(ms).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });

function mostrarHoja(nino) {
  const d = datosDeLaHoja(nino);
  const { estudio, ap, historia, ultima, nombres, conteos } = d;
  const vigente = nino.consentimiento === 'vigente';
  const cuantos = (n, una, varias) => (n ? `${n} ${n === 1 ? una : varias}` : '');
  const permiso = vigente ? '' : `Participación ${nino.consentimiento === 'retirado' ? 'retirada' : 'suspendida'}`;
  const orden = { activo: 0, pausado: 1, borrador: 2, logrado: 3, retirado: 4 };
  const historial = estudio ? [] : historialDelNino({ codigo: nino.codigo, sesiones: sesiones.rows(), ensayos: ensayosHistoricos(), resumenes: resumenes.rows(), fichas: state.fichas, items: state.items });
  const cuerpo = rutaVistaHTML({
    codigo: nino.codigo,
    ruta: d.ruta,
    estudio,
    permiso,
    sesiones: d.propias.length,
    registrosPendientes: d.pendientes.length,
    pendientes: d.pendientes.slice(-3).reverse().map((x) => ({ id: x.id, numero: x.numero })),
    recientes: recientesDe(d.propias, { n: estudio ? 5 : 1 }),
    serie: serieHTML(conteos, { actual: ultima?.id }),
    ultimas: conteos.filter((x) => x.respuestas > 0).slice(-2).reverse(),
    ultimaId: ultima?.id ?? null,
    ultimoNumero: ultima?.numero ?? null,
    proxima: !estudio && historia.length > 0 && Boolean(state.mapa),
    objetivos: estudio ? [] : [...ap.objetivos].sort((a, b) => (orden[a.estado] ?? 9) - (orden[b.estado] ?? 9)).map((o) => ({ descripcion: o.descripcion, linea: enLista((o.actividades ?? []).map((a) => nombres[a] ?? a)) || 'Fuera de la tableta', estado: ESTADO_OBJETIVO[o.estado] ?? o.estado })),
    decisiones: ap.decisiones.length,
    ultimaDecision: ap.decisiones.length ? `La última, el ${diaYMes(Math.max(...ap.decisiones.map((x) => x.fecha)))}` : '',
    porActividad: estudio ? '' : porActividadHTML(historial, { fichas: state.fichas, config: state.sesion, nivel: 3 }),
    historia: estudio ? '' : historiaCortaHTML(entradasDe(nino, d)),
    compartido: d.compartido ? 'Compartido' : '',
    consentimiento: CONSENTIMIENTO[nino.consentimiento] ?? 'Desconocido',
    contexto: Boolean(ap.contexto),
    usos: ap.registros.filter((r) => r.tipo === 'generalizacion').length,
  });
  app.innerHTML = `<div class="adulto ancho perfil-nino" data-hoja="nino:${esc(nino.codigo)}">${navHTML('perfil')}${cabeceraNinoHTML({
    codigo: nino.codigo,
    etiqueta: nombreNino(nino),
    color: nino.color,
    caratulaHTML: caratulaDe(nino, ultima, { etiqueta: pieDeSesion(ultima) }),
    pie: pieDeSesion(ultima),
    meta: [edadDe(nino), esNinoDemo(nino) ? 'niño de ejemplo' : `código ${abreviar(nino.codigo)}`].filter(Boolean).join(', '),
    numero: d.propias.length + 1,
    estudio,
    instrumento: instrumentoHTML(),
    ...(vigente ? {} : { empezar: null, motivo: `${permiso}: no se pueden empezar sesiones.` }),
    valores: {
      resumen: d.pendientes.length ? 'Faltan registros' : '',
      plan: estudio ? '' : cuantos(d.activos.length, 'objetivo', 'objetivos'),
      avance: cuantos(d.propias.length, 'sesión', 'sesiones'),
      familia: d.compartido ? 'Compartido' : '',
      ficha: vigente ? '' : 'Revisar permiso',
    },
  })}<div id="contenido" class="nb-hoja">${cuerpo}</div></div>`;
  enlazarSerie(app, { caratulas: new Map(historia.map((x) => [x.id, { html: caratulaDe(nino, x, { etiqueta: pieDeSesion(x) }), pie: pieDeSesion(x), nombre: `sesión ${x.numero}` }])), girar });
  const caja = app.querySelector('[data-proxima-sesion]');
  if (caja) mostrarProxima(caja, nino);
  enlazarIndice(app);
}

// Lo que se dibuja arriba de un panel del niño: de quién es y cómo cambiar de vista. Fuera de un panel, nada.
const cabeceraDelNino = (nino, ruta, vista = null) => (nino ? cabeceraPanelHTML({ codigo: nino.codigo, etiqueta: nombreNino(nino), seccion: ubicacionEnPerfil(ruta, vista)?.seccion, estudio: enEstudio() }) : '');

function mostrarSinNino() {
  app.innerHTML = `<div class="adulto ancho perfil-nino">${navHTML('perfil')}<h1>Elige un niño</h1><div class="nb-vacio" data-perfil-sin-nino><p>Su página se abre desde la lista.</p><div class="acciones"><a class="boton primario" href="#inicio">Ver la lista</a></div></div></div>`;
}

// Ajustes: la lista dice cómo está cada cosa; cada renglón se abre en el panel.
function estadoAjustes() {
  const prueba = leerAutoprueba()?.resultado ?? null;
  const p = preferenciasVisuales();
  return {
    calibrada: aptitudNino().calibracion.estado === 'valida',
    autoprueba: prueba ? (prueba.apta ? 'ok' : 'no') : null,
    preferencias: resumenPreferencias({ contraste: p.contraste?.valor, texto: p.texto?.valor, movimiento: prefs.get(CLAVE_MOVIMIENTO, '') }),
    modo: { estudio: 'De estudio', clinico: 'Con pacientes', prototipo: 'Demostración' }[modoActual()] ?? '',
    experto: modoExpertoActivo() ? 'Encendido' : 'Apagado',
    ia: enEstudio() ? 'No se usa' : state.redactorServicio ? '' : 'Sin configurar',
    sesiones: sesiones.rows().length,
    ninos: ninos.rows().length,
    aviso: enRevision() ? undefined : salida?.aviso?.()?.dias,
  };
}
function mostrarAjustes() {
  app.innerHTML = ajustesHTML(estadoAjustes());
  app.firstElementChild.dataset.hoja = 'ajustes';
}
const contextoAjustes = (seccion) => ({ almacen, modo: modoActual(), redactor: { servicio: state.redactorServicio, leer: () => leerRedactor(almacen.storage), guardar: (c) => { almacen.storage.setItem(CLAVE_REDACTOR, JSON.stringify({ activo: Boolean(c?.activo), codigo: c?.codigo ?? '' })); auditar('redactor_configurado', { activo: Boolean(c?.activo), servicio: state.redactorServicio ? new URL(state.redactorServicio, location.href).host : null }); } }, revision: enRevision(), fijarModoClinico: (si) => { if (enRevision()) return; prefs.set(CLAVE_MODO_CLINICO, si ? '1' : '0'); fijarModoVisible(modoActual()); auditar('modo_uso', { modo: modoActual() }); }, latencias: state.latencias, modelo: state.modelo, sistema: state.sistema, autoprueba: leerAutoprueba, repetirAutoprueba: () => asegurarAutoprueba({ forzar: true }), auditar, movimiento: { valor: prefs.get(CLAVE_MOVIMIENTO, ''), fijar: (v) => { prefs.set(CLAVE_MOVIMIENTO, v); aplicarPreferencia(v); } }, preferencias: preferenciasVisuales(), codigosNinos: ninos.rows().map((n) => n.codigo), privacidad: { consentimientosIA: ninos.rows().filter((n) => consentimientoIA(almacen.storage, n.codigo)).length }, registroHTML, bindRegistro, seccion, fichaDispositivo: () => leerEntorno({ version: VERSION_APP, modelo: state.modelo, sistema: state.sistema, cmPx: cm.saved() ?? cm.estimated(), calibrada: aptitudNino().calibracion.estado === 'valida', aptitud: aptitudNino(), persistente: state.persistente ?? null, manual: leerManual(prefs.get('nbm.ficha', '')) }), fichaManual: { leer: () => leerManual(prefs.get('nbm.ficha', '')), guardar: (d) => prefs.set('nbm.ficha', JSON.stringify(d)) } });

// Lo que necesita una sesión guardada para mostrarse, en la lista de todas o en el panel de su niño.
const contextoSesiones = () => ({ caratula: caratulaDeSesion(), nota: (id) => { const n = notaDe(id); return n && notaHTML(n, { id }); }, enlazarNotas, girar, state, log, sesiones, padron: ninos.rows(), registroHTML, bindRegistro, completarRegistros: (id) => renderRegistros(id, { volver: 'sesiones' }), ensayos: ensayosHistoricos, resumenes: () => resumenes.rows(), puedeDescargar: (id) => !enEstudio() || !esDeNino(id), certificados: enEstudio() ? null : fuentesDelCertificado() });

// Los paneles propios de #perfil: permisos, historia y una sesión.
function mostrarEnPanel(raiz, nino, params) {
  const marco = (vista, titulo, html) => (raiz.innerHTML = `<div class="adulto ancho">${cabeceraDelNino(nino, 'perfil', vista)}<h1>${esc(titulo)}</h1>${html}</div>`);
  if (params.has('sesion')) {
    const id = params.get('sesion');
    const x = (sesionesConEnsayos().get(nino.codigo) ?? []).find((y) => y.id === id) ?? null;
    return renderSesiones(raiz, { ...contextoSesiones(), sola: { id, titulo: x ? `Sesión ${x.numero}` : 'Sesión', cabeceraHTML: cabeceraDelNino(nino, 'perfil') } });
  }
  if (params.get('vista') === 'historia' && !enEstudio()) {
    marco('historia', 'Su historia', historiaHTML(entradasDe(nino, datosDeLaHoja(nino))));
    return enlazarHistoria(raiz);
  }
  const estudio = enEstudio();
  marco('consentimiento', 'Permisos', consentimientoVistaHTML({ codigo: nino.codigo, consentimiento: nino.consentimiento, video: completa(nino.video), consentimientoIA: estudio ? null : consentimientoIA(almacen.storage, nino.codigo), resumenFamilia: estudio ? null : leerResumenCompartido(almacen.storage, nino.codigo), estudio, demostracion: esNinoDemo(nino) }));
}

// ---------- Hojas y panel (v9; src/lugares.js y src/hoja-lateral.js) ----------
let lugarAnterior = null; // { hoja, panel, pasos } de la dirección de antes
let abrioElPanel = ''; // el enlace que abrió el panel, para devolverle el foco al cerrar
const hojaDibujada = () => app.querySelector('[data-hoja]')?.dataset.hoja ?? null;

// Dibuja la hoja que toca y devuelve dónde se dibuja lo pedido: la página completa o el panel. null si la
// dirección era solo la de la hoja.
function prepararLugar(ruta, params) {
  const lugar = lugarDe(location.hash);
  const nino = lugar?.codigo ? ninos.rows().find((n) => n.codigo === lugar.codigo) : null;
  if (!lugar || (lugar.codigo && !nino)) {
    lugarAnterior = null;
    return { raiz: app, nino: null };
  }
  const mismaDeAntes = lugarAnterior?.hoja === lugar.hoja && hojaDibujada() === lugar.hoja;
  const ponerHoja = () => (nino ? mostrarHoja(nino) : mostrarAjustes());
  if (!lugar.panel) {
    // Al cerrar un panel la hoja se vuelve a dibujar (pudo cambiar) y se queda en el mismo punto.
    const y = mismaDeAntes ? scrollY : 0;
    const alto = app.querySelector('[data-proxima-sesion]')?.offsetHeight ?? 0;
    ponerHoja();
    const caja = app.querySelector('[data-proxima-sesion]');
    if (mismaDeAntes && caja && !caja.offsetHeight) caja.style.minHeight = `${alto}px`;
    scrollTo(0, y);
    if (mismaDeAntes && lugarAnterior.panel) {
      const origen = [...app.querySelectorAll('a[href]')].find((a) => a.getAttribute('href') === abrioElPanel);
      if (origen) origen.focus({ preventScroll: true });
      else enfocarTitulo();
    }
    lugarAnterior = { ...lugar, pasos: 0 };
    return { raiz: null, nino, seQueda: mismaDeAntes };
  }
  if (!mismaDeAntes) {
    ponerHoja();
    scrollTo(0, 0);
  }
  // Cada entrada del historial recuerda a cuántos pasos está de la hoja (sobrevive a «Atrás» y a recargar).
  const previo = lugarAnterior?.hoja === lugar.hoja ? lugarAnterior : null;
  if (history.state?.pasos === undefined) history.replaceState({ pasos: pasosDelPanel(lugar, previo), atras: Boolean(previo?.panel) }, '');
  const { pasos, atras } = history.state;
  const animar = !(previo?.panel);
  if (animar) abrioElPanel = document.activeElement?.closest?.('a[href]')?.getAttribute('href') ?? '';
  lugarAnterior = { ...lugar, pasos };
  const seccion = nino ? seccionDe(ruta === 'perfil' && params.has('sesion') ? 'sesion' : ubicacionEnPerfil(ruta, params.get('vista'))?.seccion) : null;
  const raiz = abrirLateral({
    etiqueta: nino ? `${seccion?.nombre ?? 'Sesión'} de ${nombreNino(nino)}` : 'Ajustes',
    color: nino?.color ?? '',
    amplio: nino ? Boolean(seccion?.amplio) : ajusteAmplio(params.get('seccion')),
    atras: Boolean(atras),
    animar,
    alVolver: () => history.back(),
    alCerrar: () => {
      if (pasos > 0) return history.go(-pasos);
      history.replaceState(null, '', lugar.base);
      route();
    },
  });
  fijarEnPanel(true);
  return { raiz, nino, seQueda: true };
}

// El índice de la hoja: lleva a cada parte sin recargar ni llenar el historial, y marca en cuál se está.
let soltarIndice = () => {};
function enlazarIndice(raiz) {
  soltarIndice();
  const enlaces = [...raiz.querySelectorAll('[data-ir-parte]')];
  const partes = [...raiz.querySelectorAll('[data-parte]')];
  if (!enlaces.length) return;
  let espera = 0;
  let fijada = null; // la parte que se tocó manda hasta que termina el desplazamiento
  const marcar = (id) => {
    for (const a of enlaces) {
      if (a.dataset.irParte === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  // En vertical el índice es una tira que se queda arriba cuando su campo ya pasó.
  const campo = raiz.querySelector('.nb-perfil-nino');
  const fijar = () => {
    const fijo = innerWidth < 960 && campo.getBoundingClientRect().bottom < 52;
    if (campo.hasAttribute('data-indice-fijo') !== fijo) campo.toggleAttribute('data-indice-fijo', fijo);
  };
  const mirar = () => {
    if (!campo.isConnected) return soltarIndice();
    fijar();
    if (fijada || lateralAbierto()) return;
    const linea = innerHeight * 0.35;
    const abajo = scrollY < 8 ? partes[0] : partes.findLast((p) => p.getBoundingClientRect().top <= linea);
    marcar((abajo ?? partes[0]).dataset.parte);
  };
  const ir = (id, { suave = true, foco = true } = {}) => {
    const parte = partes.find((p) => p.dataset.parte === id);
    if (!parte) return;
    fijada = id;
    marcar(id);
    if (foco) parte.querySelector('h2').focus({ preventScroll: true });
    parte.scrollIntoView({ block: 'start', behavior: suave && !movimientoReducido() ? 'smooth' : 'auto' });
    clearTimeout(espera);
    espera = setTimeout(() => (fijada = null), 700);
  };
  for (const a of enlaces)
    a.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      ir(a.dataset.irParte);
    });
  let cuadro = 0;
  const alDesplazar = () => {
    cancelAnimationFrame(cuadro);
    cuadro = requestAnimationFrame(mirar);
  };
  addEventListener('scroll', alDesplazar, { passive: true });
  soltarIndice = () => removeEventListener('scroll', alDesplazar);
  const pedida = new URLSearchParams(location.hash.split('?')[1] ?? '').get('parte');
  if (pedida && !lugarDe(location.hash)?.panel) requestAnimationFrame(() => ir(pedida, { suave: false }));
  else requestAnimationFrame(mirar); // al volver de un panel la hoja sigue donde estaba
}

// Cambiar de vista dentro de un panel (Lista, Mapa, Detalle) no agrega pasos: «Cerrar» sigue a un toque.
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[data-lateral-cambia]');
  if (!a) return;
  e.preventDefault();
  e.stopPropagation();
  history.replaceState(history.state, '', a.getAttribute('href'));
  route();
}, true);

// v8: la propuesta del motor en la página del niño. Mismo análisis y mismo registro que en «Sugerencias».
function mostrarProxima(caja, nino) {
  const historial = historialDelNino({ codigo: nino.codigo, sesiones: sesiones.rows(), ensayos: ensayosHistoricos(), resumenes: resumenes.rows(), fichas: state.fichas, items: state.items });
  try {
    enlazarProxima(caja, {
      analizar: () => {
        const r = analizar({ historial, fichas: state.fichas, mapa: state.mapa, nino, guardado: leerAprendizaje(almacen.storage, nino.codigo), estudio: false, ahora: Date.now() });
        // El índice dice si queda algo por decidir, salvo que falte algo más importante.
        const valor = app.querySelector('[data-valor-parte="resumen"]');
        const n = propuestasDeSesion(r).length;
        if (valor && !valor.textContent.startsWith('Falta')) valor.textContent = n ? `${n} por decidir` : '';
        return r;
      },
      codigo: nino.codigo,
      nombres: nombresDe(state.fichas),
      storage: almacen.storage,
      persona: almacen.persona?.id ?? null,
      auditar,
      preparar: (campos) => {
        auditar('aprendizaje_preparar', { codigo: nino.codigo, actividad: campos.actividad, banda: campos.banda });
        prepararCon(campos);
      },
      enlazarOrigen: (raiz, r) => enlazarOrigen(raiz, () => ({ historial, perfil: r.perfil, mapa: state.mapa, recomendaciones: [...(r.oportunidades?.alternativas ?? []), ...r.recomendaciones] })),
    });
  } catch {
    // Sin propuesta la página sigue completa; «Sugerencias» dice qué falló.
    caja.remove();
  }
}
const prepararCon = (campos) => {
  state.form = { ...state.form, ...campos, experto: '' };
  location.hash = '#inicio?ir=nueva-sesion';
};

// ---------- Nota de la sesión (v8) ----------
// Borrador escrito con lo registrado. Nunca en el estudio; en las fases sin indicadores solo cuenta (R16).
function notaDe(id) {
  const s = sesiones.rows().find((x) => x.sesion_id === id);
  if (!s || !s.codigo_nino || enEstudio()) return null;
  return notaDeSesion({ sesion: s, ensayos: ensayosHistoricos().filter((r) => r.sesion_id === id), fichas: state.fichas, decisiones: leerAprendizaje(almacen.storage, s.codigo_nino).decisiones.filter((d) => sesionDeDecision(d) === id), resultados: resultadosVisibles(s) });
}
// Una decisión pertenece a la última sesión que ya había empezado cuando se tomó.
const sesionDeDecision = (d) => sesiones.rows().filter((s) => s.codigo_nino === d.codigo && Date.parse(s.inicio) <= d.fecha).at(-1)?.sesion_id ?? null;
const enlazarNotas = (raiz) => enlazarNota(raiz, { descargar: download, auditar });
// Después de guardar los registros: la nota, con todo ya anotado.
function mostrarNota(id, seguir) {
  const s = sesiones.rows().find((x) => x.sesion_id === id);
  const nota = notaDe(id);
  if (!nota) return seguir();
  app.innerHTML = `<div class="adulto nb-dos cierre-nota">${marcaHTML()}${campoDeCierre(s.codigo_nino, id)}${tituloHTML('Nota de la sesión', 'Registros guardados. Este es el borrador para tu expediente.')}${notaHTML(nota, { id })}<div class="acciones"><button type="button" data-nota-terminar>Terminar</button></div></div>`;
  enlazarNotas(app);
  app.querySelector('[data-nota-terminar]').onclick = seguir;
  scrollTo(0, 0);
}

let hashAnterior = '#inicio'; // v6: a dónde vuelve «Seguir» después de calibrar
function route() {
  if (state.running) return; // durante un bloque solo se sale con la pausa
  const [ruta, query = ''] = location.hash.slice(1).split('?');
  const params = new URLSearchParams(query);
  fijarEnPanel(false);
  cerrarVentanas();
  // Un ajuste de Calibración que no se guardó no puede quedar en los estímulos ni en el marco.
  if (ruta !== 'calibracion') applyCm();
  // Las pantallas con registros de niños piden el PIN (H6.2).
  if (!almacen.desbloqueado && !RUTAS_SIN_DATOS.has(ruta)) return pedirPin();
  // Lote L3: el perfil de familia solo abre el espacio de su niño. Cualquier otra ruta (también las
  // que no piden PIN, como la calibración o la pausa) lo devuelve ahí y queda en la auditoría.
  if (almacen.desbloqueado && !rutaPermitida(almacen.persona, ruta)) {
    auditar('ruta_denegada', { ruta, rol: almacen.persona?.rol ?? null });
    history.replaceState(null, '', '#familia');
    return mostrarFamilia();
  }
  if (ruta === 'familia') {
    if (almacen.persona?.rol === 'familia') return mostrarFamilia();
    history.replaceState(null, '', '#inicio');
    return route();
  }
  state.estudio = enEstudio();
  fijarModoVisible(modoActual());
  leerInstrumento();
  let irInicio = null;
  // Una sesión de un niño se abre en el panel de su página; la dirección de siempre sigue sirviendo.
  const suya = ruta === 'sesiones' && params.has('sesion') ? sesiones.rows().find((s) => s.sesion_id === params.get('sesion')) : null;
  if (suya && ninos.rows().some((n) => n.codigo === suya.codigo_nino)) {
    history.replaceState(history.state, '', `#perfil?nino=${encodeURIComponent(suya.codigo_nino)}&sesion=${encodeURIComponent(suya.sesion_id)}`);
    return route();
  }
  // v9: lo de un niño y lo de Ajustes se dibuja en un panel, sobre su hoja (src/lugares.js).
  const { raiz, nino: delLugar, seQueda = false } = prepararLugar(ruta, params);
  let dibujo = null; // lo que tarda en dibujarse dentro del panel
  if (!raiz) {
    // Solo la hoja: prepararLugar ya la dibujó.
  } else if (ruta === 'galeria' && !state.problemas.items) renderGaleria(app, state, new URLSearchParams(query), { variantes: leerVariantes(almacen.storage) });
  else if (ruta === 'sesiones') renderSesiones(app, { pedida: params.get('sesion'), ...contextoSesiones() });
  else if (ruta === 'pausa' && state.pausa && pausaGuiadaPermitida({ sesion: state.session, estudio: enEstudio() }) && !pantallaNinoBloqueada()) renderPausa();
  else if (ruta === 'revision' && !state.problemas.items) renderRevision(app, state, new URLSearchParams(query));
  else if (ruta === 'laboratorio') {
    // F1: solo en el entorno de revisión de especialistas, con los escenarios ficticios.
    if (!enRevision()) {
      history.replaceState(null, '', '#inicio');
      return route();
    }
    renderLaboratorio(app, {
      fichas: state.fichas,
      auditar,
      cargarEscenarios: async () => {
        const indice = state.escenarios ?? (await (await fetch('config/escenarios/indice.json', { cache: 'no-store' })).json());
        return Promise.all(
          indice.escenarios.map(async (m) => {
            const e = await (await fetch(`config/escenarios/${encodeURIComponent(m.id)}.json`, { cache: 'no-store' })).json();
            return { id: m.id, titulo: m.titulo, observaciones: observacionesDe(historialDelNino({ codigo: NINO_DEMO, sesiones: e.historia.sesiones, ensayos: e.historia.ensayos, fichas: state.fichas, items: state.items })) };
          }),
        );
      },
    });
  }
  else if (ruta === 'perfil') delLugar ? mostrarEnPanel(raiz, delLugar, params) : mostrarSinNino();
  else if (ruta === 'ninos') renderNinos(app, { ninos, fichas: state.fichas, estudio: enEstudio() ? salida.estado().configuracion : null, clinico: enClinico(), revision: enRevision(), crearPrueba: crearNinoDePrueba });
  else if (ruta === 'modelos') {
    const nino = ninos.rows().find((n) => n.codigo === new URLSearchParams(query).get('nino'));
    const historia = nino ? historialDelNino({ codigo: nino.codigo, sesiones: sesiones.rows(), ensayos: ensayosHistoricos(), resumenes: resumenes.rows(), fichas: state.fichas, items: state.items }) : [];
    const hash = location.hash;
    dibujo = leerRedactor(almacen.storage).then((redactor) =>
      renderModelos(raiz, { state, nino, historial: historia, modo: modoActual(), entorno: state.entorno, consentimientoIA: (codigo) => consentimientoIA(almacen.storage, codigo), banco: state.banco, modeloPrediccion: state.modeloPrediccion, fiabilidad: null, servicio: state.redactorServicio, redactor, planes: nino ? leerPlanes(almacen.storage).filter((p) => p.codigo === nino.codigo) : [], calcular: calcularModelos, vigente: () => location.hash === hash, auditar, ir: new URLSearchParams(query).get('ir'), cabeceraNino: nino ? cabeceraDelNino(nino, 'modelos') : '' }),
    );
  } else if (ruta === 'aprendizaje') {
    // Etapa 7: motor de inteligencia adaptativa (src/inteligencia/). Fuera del modo de estudio.
    const nino = ninos.rows().find((n) => n.codigo === params.get('nino'));
    const historia = nino ? historialDelNino({ codigo: nino.codigo, sesiones: sesiones.rows(), ensayos: ensayosHistoricos(), resumenes: resumenes.rows(), fichas: state.fichas, items: state.items }) : [];
    dibujo = renderAprendizaje(raiz, { nino, historial: historia, modo: modoActual(), fichas: state.fichas, storage: almacen.storage, persona: almacen.persona?.id ?? null, auditar, params, preparar: prepararCon, descargar: (nombre, texto, tipo = 'application/json') => download(nombre, texto, tipo), servicio: state.redactorServicio, leerRedactor: () => leerRedactor(almacen.storage), cabeceraNino: (vista) => cabeceraDelNino(nino, 'aprendizaje', vista) });
    if (params.get('ir') === 'nuevo') dibujo.then(() => raiz.querySelector('[data-objetivo-nuevo] select')?.focus());
  } else if (ruta === 'panel') renderPanel(raiz, { enPanel: Boolean(delLugar), state, ensayos: ensayosHistoricos, resumenes: () => resumenes.rows(), clinico: !enEstudio(), sesiones, ninos, editSesion, auditar, params: new URLSearchParams(query), resultados: (codigo) => salida?.estado().configuracion?.resultados?.[codigo] ?? null, resumenLongitudinal: enEstudio() ? null : async (nino, historial) => resumenLongitudinal({ historial, fichas: state.fichas, mapa: await cargarMapaHabilidades(), nino, storage: almacen.storage, estudio: enEstudio() }), cabeceraNino: (nino) => cabeceraDelNino(nino, 'panel'), certificados: enEstudio() ? null : fuentesDelCertificado(), decisiones: (codigo) => leerAprendizaje(almacen.storage, codigo).decisiones });
  else if (ruta === 'biblioteca') renderBiblioteca(app, { modo: modoActual(), fichas: state.fichas, pausa: state.pausa, storage: almacen.storage, persona: almacen.persona?.id ?? null, auditar, params: new URLSearchParams(query), asistente: state.redactorServicio ? asistenteBiblioteca : null });
  else if (ruta === 'prototipo') renderPrototipo(app, { modo: modoActual(), storage: almacen.storage, auditar, params: new URLSearchParams(query), motivoPantallaNino: () => (aptitudNino().apta ? null : aptitudNino().mensaje), pantallaNino: pantallaNinoBloqueada });
  else if (ruta === 'clinico')
    renderClinico(raiz, {
      cabeceraNino: (nino) => cabeceraDelNino(nino, 'clinico'),
      estudio: enEstudio(),
      ninos: ninos.rows(),
      fichas: state.fichas,
      sesiones,
      ensayos: exportados,
      storage: almacen.storage,
      prefs,
      editSesion,
      plantillas: state.plantillasClinico,
      params: new URLSearchParams(query),
      ahora: () => Date.now(),
      preparar: (campos) => {
        state.form = { ...state.form, ...campos, experto: '' };
        location.hash = '#inicio?ir=nueva-sesion';
      },
    });
  else if (ruta === 'ajustes') dibujo = renderPersonas(raiz, contextoAjustes(params.get('seccion')));
  else if (ruta === 'creditos') renderCreditos(app, state);
  else if (ruta === 'ayuda') {
    // Rediseño R5: glosario y ayuda del espacio del terapeuta.
    app.innerHTML = `<div class="adulto medio ayuda-pagina" id="contenido">${navHTML('ayuda')}${ayudaHTML()}</div>`;
    enlazarAyuda(app);
  } else if (ruta === 'latencia') renderLatencia(app, { prueba: new URLSearchParams(query).get('prueba'), modelo: state.modelo, sistema: state.sistema, navegador: navigator.userAgent, pantalla: `${screen.width}x${screen.height} @${devicePixelRatio}x`, version: VERSION_APP, descargar: (nombre, texto) => download(nombre, texto, 'text/csv') });
  else if (ruta === 'calibracion') {
    renderCalibracion(app, {
      estimated: cm.estimated(),
      volver: hashAnterior,
      saved: cm.saved(),
      preview: (px) => {
        cm.set(px);
        leerInstrumento({ redibujar: true, px });
      },
      aptitud: aptitudNino,
      // Guarda el valor y la huella del dispositivo; si no se puede, lanza el motivo.
      save: (px, confirmada) => {
        const registro = crearCalibracion({ pxPorCm: px, confirmada, huella: huellaPantalla({ ancho: screen.width, alto: screen.height, escala: devicePixelRatio }) });
        prefs.set('nbm.cm', String(px));
        prefs.set('nbm.calibracion', JSON.stringify(registro));
        if (calibracionGuardada()?.fecha !== registro.fecha) throw new Error('El navegador no dejó guardar la calibración (almacenamiento bloqueado o lleno). Sin ella no se puede empezar una sesión.');
        auditar('calibracion', { pxPorCm: px, huella: registro.huella });
        leerInstrumento({ redibujar: true });
      },
      reset: () => {
        prefs.set('nbm.cm', '');
        prefs.set('nbm.calibracion', '');
        applyCm();
        auditar('calibracion', { borrada: true });
        leerInstrumento({ redibujar: true });
      },
    });
  } else {
    // DISP-18: «Iniciar con un niño» desde Actividades llega con la actividad ya elegida.
    const pedida = new URLSearchParams(query).get('actividad');
    if (pedida && state.fichas[pedida] && !state.session) state.form = { ...state.form, actividad: pedida };
    irInicio = new URLSearchParams(query).get('ir');
    // v6: «Preparar la sesión» desde la página de un niño llega con ese niño ya elegido (R6: la confirmación de
    // su figura sigue antes del primer bloque).
    const elegido = new URLSearchParams(query).get('nino');
    if (elegido && !state.session && ninos.rows().some((n) => n.codigo === elegido)) state.form = { ...state.form, participante: elegido, experto: '' };
    // «Iniciar con un niño» desde Actividades: se vuelve a elegir, para no heredar al último niño que se abrió.
    else if (pedida && !state.session && ninos.rows().some((n) => n.codigo === state.form.participante)) state.form = { ...state.form, participante: '' };
    // Rediseño R2: «Nueva sesión» es su propia vista; los demás saltos (datos, escenarios) van al centro.
    vistaInicio = irInicio === 'nueva-sesion' ? 'sesion' : 'centro';
    renderInicio();
    // Rediseño R5 y decisión R-09: el recorrido se abre solo la primera vez (enlazarRecorrido) y cuando
    // la persona lo pide: con el botón de la invitación o con «Repetir el recorrido» desde Ayuda.
    if (vistaInicio === 'centro' && new URLSearchParams(query).get('recorrido') === '1') {
      history.replaceState(null, '', '#inicio');
      requestAnimationFrame(() => iniciarRecorrido(app, { alTerminar: () => prefs.set('nbm.recorrido', 'visto') }));
    }
  }
  if (ruta !== 'calibracion') hashAnterior = location.hash || '#inicio';
  if (!seQueda) {
    scrollTo(0, 0);
    if (rutaAnterior !== null && ruta !== rutaAnterior) enfocarTitulo();
  }
  if (lateralAbierto()) Promise.resolve(dibujo).then(() => enfocarLateral());
  // Fase 4 (DISP-12): el salto a una sección del inicio va después de subir y enfocar el título;
  // antes, scrollTo(0, 0) lo anulaba.
  irA(irInicio);
  if (ruta === 'ninos' && new URLSearchParams(query).get('ir') === 'inscribir') app.querySelector('[data-inscribir]')?.scrollIntoView({ block: 'start' }); // v6: «Agregar niño»
  rutaAnterior = ruta;
}

// ---------- Inicio ----------

// Aviso del inicio mientras la ficha elegida no tenga revisión clínica registrada (Arquitectura 4.4).
const avisoSinRevision = (ficha) => (!revisadaClinicamente(ficha) ? AVISO_SIN_REVISION : '');

// Rediseño R5: recorrido guiado del Inicio. Solo guarda «visto» (preferencia del dispositivo).
// Fase 1 (lote 1.1, decisión R-09): mientras no se haya visto, el recorrido se abre solo en el centro,
// sin mover el foco (lo mueve la persona al tocar «Siguiente»). Si el Inicio se redibuja y el recorrido
// queda fuera de la página, se vuelve a abrir; al terminarlo o salir queda «visto» y no vuelve.
let recorridoAutomatico = null;
// v9: quien ya había visto el recorrido de antes recibe, una sola vez, dos pasos que dicen qué cambió de lugar.
const CLAVE_CAMBIO = 'nbm.cambio-v9';
function enlazarRecorrido() {
  const invitacion = app.querySelector('[data-recorrido-invitacion]');
  const visto = () => {
    prefs.set('nbm.recorrido', 'visto');
    prefs.set(CLAVE_CAMBIO, 'visto');
    invitacion?.remove();
  };
  const empezar = () => {
    invitacion?.remove();
    iniciarRecorrido(app, { alTerminar: visto });
  };
  if (prefs.get('nbm.recorrido', '') === 'visto') invitacion?.remove();
  invitacion?.querySelector('[data-recorrido-empezar]')?.addEventListener('click', empezar);
  invitacion?.querySelector('[data-recorrido-omitir]')?.addEventListener('click', visto);
  enlazarPrimerosPasos();
  if (prefs.get('nbm.recorrido', '') !== 'visto' && !recorridoAutomatico?.abierto() && invitacion) {
    requestAnimationFrame(() => {
      if (recorridoAutomatico?.abierto() || !invitacion.isConnected || prefs.get('nbm.recorrido', '') === 'visto') return;
      recorridoAutomatico = iniciarRecorrido(app, { alTerminar: visto, enfocar: false });
      if (recorridoAutomatico) invitacion.remove();
    });
  } else if (prefs.get(CLAVE_CAMBIO, '') !== 'visto' && !recorridoAutomatico?.abierto()) {
    requestAnimationFrame(() => {
      if (recorridoAutomatico?.abierto() || vistaInicio !== 'centro' || prefs.get(CLAVE_CAMBIO, '') === 'visto') return;
      recorridoAutomatico = iniciarRecorrido(app, { pasos: PASOS_CAMBIO, enfocar: false, alTerminar: () => prefs.set(CLAVE_CAMBIO, 'visto') });
    });
  }
}

// «Busca o pregunta» (v9; src/buscador.js). Antes de escribir muestra las preguntas útiles en la pantalla abierta
// (fase 1, lote 1.4, TAB-02); al escribir, a dónde ir. Todo se busca en la tableta y nada se guarda ni se envía.
async function abrirBuscador() {
  const [rutaHash, query = ''] = location.hash.replace(/^#/, '').split('?');
  const params = new URLSearchParams(query);
  const ruta = rutaHash === 'inicio' && params.get('ir') === 'nueva-sesion' ? 'nueva-sesion' : rutaHash || 'inicio';
  const padron = ninos.rows();
  const abierto = padron.find((n) => n.codigo === params.get('nino')) ?? null;
  const nino = abierto ?? padron.find((n) => n.codigo === NINO_DEMO) ?? padron[0] ?? null;
  const activo = Boolean(state.redactorServicio) && Boolean((await leerRedactor(almacen.storage))?.activo);
  let dialogo = document.querySelector('dialog.nb-buscador');
  if (!dialogo) {
    dialogo = document.createElement('dialog');
    dialogo.className = 'adulto nb-buscador'; // .adulto: mismos botones y tonos que el espacio del terapeuta
    dialogo.setAttribute('aria-label', 'Busca o pregunta');
    dialogo.addEventListener('click', (e) => {
      if (e.target === dialogo || e.target.closest('[data-cerrar-asistente]')) dialogo.close();
    });
    document.body.append(dialogo);
  }
  dialogo.innerHTML = buscadorHTML({ preguntasHTML: enEstudio() ? '' : asistenteLateralHTML({ ruta, codigo: nino?.codigo ?? null, etiquetaNino: nino ? nombreNino(nino) : '', activo }) });
  const indice = indiceDelBuscador({
    ninos: padron.map((n) => ({ codigo: n.codigo, nombre: nombreNino(n), sePuede: n.consentimiento === 'vigente' })),
    actual: abierto?.codigo ?? null,
    sesiones: [...sesionesConEnsayos()].flatMap(([codigo, xs]) => (padron.some((n) => n.codigo === codigo) ? [...xs].reverse().map((x) => ({ id: x.id, codigo, numero: x.numero, fecha: diaYMes(Date.parse(x.sesion.inicio)) })) : [])),
    actividades: Object.values(state.fichas ?? {}).map((f) => ({ id: f.id, nombre: f.nombre })),
    ajustes: filasAjustes().flatMap(([, filas]) => filas),
    glosario: GLOSARIO,
    estudio: enEstudio(),
  });
  enlazarBuscador(dialogo, {
    indice,
    actual: abierto?.codigo ?? null,
    ir: (href) => {
      dialogo.close();
      location.hash = href;
    },
  });
  dialogo.showModal();
}
document.addEventListener('click', (e) => {
  if (e.target.closest?.('[data-buscar-abrir]')) abrirBuscador();
});

// Fase 1 (lote 1.1): el botón de los primeros pasos crea el niño ficticio y abre su perfil.
function enlazarPrimerosPasos() {
  const b = app.querySelector('[data-primeros-nino]');
  if (!b) return;
  b.onclick = async () => {
    b.disabled = true;
    const estado = app.querySelector('[data-primeros-estado]');
    try {
      await crearNinoDePrueba();
      location.hash = `#perfil?nino=${encodeURIComponent(NINO_DEMO)}`;
    } catch (err) {
      if (estado) estado.textContent = `No se pudo preparar el niño ficticio: ${err.message}`;
      b.disabled = false;
    }
  };
}

// La pantalla de inicio se dibuja en inicio.js; aquí está lo que necesita de la aplicación.
// vistaInicio: 'centro' (#inicio) o 'sesion' (#inicio?ir=nueva-sesion). Los avisos de start() la conservan.
let vistaInicio = 'centro';
// v9: con más de cinco niños se puede ver la lista en renglones. La tableta recuerda cuál se eligió.
const CLAVE_INICIO = 'nbm.inicio';
function inicioEnLista() {
  const ver = new URLSearchParams(location.hash.split('?')[1] ?? '').get('ver');
  if (ver) prefs.set(CLAVE_INICIO, ver === 'lista' ? 'lista' : '');
  return ninos.rows().length > NINOS_A_LA_VISTA && prefs.get(CLAVE_INICIO, '') === 'lista';
}
// «1 por decidir», al lado de la sesión que sigue. Es el mismo análisis que en su página; se calcula cuando la
// tableta está desocupada, solo para los niños que están a la vista, y nunca en el estudio.
const porDecidir = new Map();
const enReposo = (f) => (globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200));
function decirPropuestas() {
  if (enEstudio() || !state.mapa) return;
  const filas = [...app.querySelectorAll('.nb-ninos [data-fila-nino]')].filter((a) => a.querySelector('[data-dice]:not(.nb-falta)')).slice(0, 10);
  const siguiente = () => {
    const a = filas.shift();
    if (!a) return;
    enReposo(() => {
      const nino = a.isConnected && !state.running ? ninos.rows().find((n) => n.codigo === a.dataset.filaNino) : null;
      if (!nino) return;
      const n = cuantasPorDecidir(nino);
      if (n) a.querySelector('[data-dice]').textContent += n === 1 ? ', una propuesta por decidir' : `, ${n} propuestas por decidir`;
      siguiente();
    });
  };
  setTimeout(siguiente, 700); // primero la pantalla y sus toques
}
function cuantasPorDecidir(nino) {
  const guardado = leerAprendizaje(almacen.storage, nino.codigo);
  const propias = sesiones.rows().filter((s) => s.codigo_nino === nino.codigo);
  if (!propias.length) return 0;
  const clave = [nino.codigo, propias.length, propias.at(-1).ensayos, guardado.decisiones.length, guardado.objetivos.length, guardado.registros.length].join('|');
  if (!porDecidir.has(clave)) {
    try {
      const historial = historialDelNino({ codigo: nino.codigo, sesiones: sesiones.rows(), ensayos: ensayosHistoricos(), resumenes: resumenes.rows(), fichas: state.fichas, items: state.items });
      porDecidir.set(clave, propuestasDeSesion(analizar({ historial, fichas: state.fichas, mapa: state.mapa, nino, guardado, estudio: false, ahora: Date.now() })).length);
    } catch {
      porDecidir.set(clave, 0); // sin análisis no se dice nada; su página explica qué falló
    }
  }
  return porDecidir.get(clave);
}

const renderInicio = (msg = '') =>
  dibujarInicio(
    app,
    {
      state,
      vista: vistaInicio,
      volumen,
      calibrada: aptitudNino().calibracion.estado === 'valida',
      aptitud: aptitudNino(),
      centroHTML: () => centroHTML({ ...datosCentro(), vaciaHTML: caratulaHTML(), enLista: inicioEnLista() }),
      // v7: la sesión se prepara dentro del campo del niño, con su carátula todavía vacía.
      caratulaVacia: (nino) => caratulaHTML({ figuraHTML: iconoSVG(nino, 48) }),
      numeroDeSesion: (codigo) => sesiones.rows().filter((s) => s.codigo_nino === codigo).length + 1,
      padron: () => ninos.rows(),
      avisoSinRevision,
      registroHTML,
      datosResumenHTML,
      bindRegistro,
      expertosHTML,
      bindExpertos,
      bindVolumen,
      cerrarSesion,
      empezar: start,
      empezarSesion,
      historialFase2: (codigo) => historialFase2(sesiones.rows(), codigo),
      desbloquearAudio: () => audio.unlock(),
      // Rediseño R5: la invitación al recorrido se enlaza cada vez que se dibuja el centro.
      alDibujar: () => {
        if (vistaInicio !== 'centro') return;
        enlazarArrastre(app);
        enlazarListaNinos(app);
        decirPropuestas();
        enlazarRecorrido();
      },
    },
    msg,
  );

function bindVolumen(root) {
  for (const r of root.querySelectorAll('[data-volumen]')) {
    const valor = r.closest('label')?.querySelector('[data-volumen-valor]');
    r.oninput = () => {
      prefs.set('nbm.volumen', r.value);
      audio.setVolume(r.value / 100);
      if (valor) valor.textContent = `${r.value} %`;
    };
  }
}

// ---------- Registro ----------

// Borrar va aparte de las descargas; cada descarga confirma con el nombre del archivo.
// enlaceSesiones: en la página «Sesiones» el enlace a ella misma no se muestra.
// Modo de estudio (decisión D6; Arquitectura 9.2): las descargas sin cifrar solo llevan lo ficticio
// (demostración y modo experto); los datos de los niños salen solo en lotes cifrados.
function registroHTML({ enlaceSesiones = true } = {}) {
  const n = log.rows().length;
  const estudio = enEstudio();
  const ficticias = descargables(log.rows()).length;
  const off = (estudio ? ficticias : n) ? '' : 'disabled';
  const de = estudio ? ' de demostración' : '';
  const cuenta = n ? `${n === 1 ? '1 ensayo guardado' : `${n} ensayos guardados`} en este dispositivo.` : 'Todavía no hay ensayos guardados en este dispositivo.';
  return `
    <section class="panel registro" aria-labelledby="registro-titulo">
      <h2 id="registro-titulo">Registro</h2>
      <p class="meta${n ? '' : ' vacio-registro'}">${cuenta} ${estudio ? 'Los datos de los niños solo salen cifrados, en un lote para el investigador responsable.' : 'Nada se envía a ningún servidor.'}</p>
      ${log.stored && !almacen.error ? '' : '<p class="mensaje" role="alert">No se pudo guardar en el dispositivo. Exporta o descarga el registro antes de cerrar esta página.</p>'}
      <div class="acciones">
        <button type="button" data-descargar="csv" ${off}>Descargar registro${de} (CSV)</button>
        <button type="button" data-descargar="json" ${off}>Descargar registro${de} (JSON)</button>
        <button type="button" data-descargar="sesiones" ${off}>Descargar sesiones${de} (CSV)</button>
        <button type="button" data-descargar="sesiones-json" ${off}>Descargar sesiones${de} (JSON)</button>
        <button type="button" data-descargar="indicadores" ${off}>Descargar indicadores${de} (CSV)</button>
        ${estudio ? '' : `<button type="button" data-descargar="auditoria" ${registroAuditoria.rows().length ? '' : 'disabled'}>Descargar auditoría (JSON)</button>`}
      </div>
      <p class="meta estado" role="status"></p>
      ${n && enlaceSesiones ? '<p class="meta"><a class="nb-enlace" href="#sesiones">Ver sesión por sesión</a></p>' : ''}
      <p class="meta" data-enlace-personas>${almacen.persona ? `Abriste como <strong>${esc(almacen.persona.nombre)}</strong>. ` : ''}<a href="#ajustes">Personas y tableta</a></p>
      <div class="acciones acciones-aparte">
        <button type="button" class="peligro" data-borrar ${off}>${estudio ? 'Borrar los datos de demostración' : 'Borrar registro'}</button>
      </div>
    </section>
    ${salidaHTML()}`;
}

// Fase 1 (lote 1.2, TAB-01): «Datos y revisión» dice qué hay y para qué sirve; sin datos, guía.
function datosResumenHTML() {
  const ensayos = log.rows().length;
  const nSesiones = sesiones.rows().length;
  if (!ensayos && !nSesiones)
    return vacioHTML({ icono: 'informe', titulo: 'Todavía no hay datos que descargar.', texto: 'Después de la primera sesión podrás descargar aquí el registro de ensayos, las sesiones y los indicadores, en CSV o JSON. Nada se envía a ningún servidor.', boceto: 'archivos', acciones: [{ href: '#inicio?ir=nueva-sesion', texto: 'Preparar una sesión' }], atributos: 'data-datos-vacio' });
  return `<dl class="nb-kpis" data-datos-resumen>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Ensayos guardados</dt><dd class="nb-kpi-valor">${ensayos}</dd></div>
      <div class="nb-kpi"><dt class="nb-kpi-etiqueta">Sesiones</dt><dd class="nb-kpi-valor">${nSesiones}</dd></div>
    </dl>
    <p class="ayuda">Las descargas y el borrado están en «Registro, descargas y salida de datos». ${enRevision() ? 'Los escenarios ficticios, abajo, reemplazan al niño de demostración.' : ''}</p>`;
}

const fechaCorta = (iso) => (iso ? new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : 'nunca');

// Revisión de expertos (tanda 10): el formulario de opinión y el niño de demostración, con su
// historia sembrada (config/demo-historia.json), para ver el panel sin hacer 15 sesiones.
function expertosHTML() {
  if (enRevision()) return escenariosHTML();
  const demo = hayDemo(ninos);
  return `
    <section class="panel expertos" aria-labelledby="expertos-titulo">
      <h2 id="expertos-titulo">Revisión de expertos</h2>
      <h3>Niño de demostración</h3>
      <p class="ayuda">Un niño ficticio con 12 sesiones ya hechas (familiarización, fases 1, 2 y 3), para ver el panel con indicadores. Nunca se exporta con los datos reales.</p>
      <div class="acciones">
        ${demo ? `<a class="boton" href="#panel?nino=${encodeURIComponent(NINO_DEMO)}" data-panel-demo>Ver su panel</a><button type="button" class="peligro" data-borrar-demo>Borrar el niño de demostración</button>` : enEstudio() ? '<p class="meta">En modo de estudio no se crea el niño de demostración: no convive con los niños del estudio.</p>' : '<button type="button" data-crear-demo>Crear niño de demostración</button>'}
      </div>
      <p class="meta" role="status" data-demo-estado></p>
    </section>`;
}

// Entorno de revisión (fase 2): escenarios ficticios sobre el niño de demostración.
function escenariosHTML() {
  const actual = prefs.get(CLAVE_ESCENARIO, '');
  const lista = state.escenarios?.escenarios ?? [];
  return `
    <section class="panel expertos" aria-labelledby="escenarios-titulo" data-escenarios data-ir="escenarios">
      <h2 id="escenarios-titulo">Escenarios para la revisión</h2>
      <p class="nb-compuerta"><strong>${esc(MARCA_FICTICIA)}</strong><span>Cada escenario es una historia inventada del niño de demostración, generada con el simulador y el motor reales. Cargar uno reemplaza al niño de demostración, sus sesiones, sus objetivos y sus registros de ACT-18, ACT-19 y ACT-20.</span></p>
      ${
        lista.length
          ? `<label class="campo">Escenario<select data-escenario>${lista.map((e) => `<option value="${esc(e.id)}" ${e.id === actual ? 'selected' : ''}>${esc(e.titulo)} (${e.sesiones} sesiones)</option>`).join('')}</select></label>
      <ul class="meta" data-escenario-muestra></ul>
      <div class="acciones"><button type="button" class="primario" data-cargar-escenario>Cargar este escenario</button>${hayDemo(ninos) ? `<a class="boton" href="#panel?nino=${encodeURIComponent(NINO_DEMO)}">Ver el panel</a><a class="boton" href="#aprendizaje?nino=${encodeURIComponent(NINO_DEMO)}">Plan de aprendizaje</a>` : ''}</div>`
          : '<p class="mensaje">No se pudo cargar la lista de escenarios (config/escenarios/indice.json).</p>'
      }
      <p class="meta" role="status" data-demo-estado>${actual ? `Escenario cargado: ${esc(lista.find((e) => e.id === actual)?.titulo ?? actual)}.` : 'Todavía no se cargó ningún escenario.'}</p>
      <p class="ayuda">¿Los umbrales de dificultad son los adecuados? Pruébalos con todos los escenarios a la vez, sin tocar el motor: <a href="#laboratorio" data-ir-laboratorio>Laboratorio de reglas</a>.</p>
    </section>`;
}

// Carga un escenario ficticio sobre el niño de demostración (entorno de revisión).
async function cargarEscenarioFicticio(id) {
  const e = await (await fetch(`config/escenarios/${encodeURIComponent(id)}.json`, { cache: 'no-store' })).json();
  const r = cargarEscenario(e, { entorno: state.entorno, estudio: enEstudio() }, {
    borrarDemo: () => borrarDemo({ ninos, log, sesiones, historial }),
    borrarAprendizaje: (codigo) => borrarAprendizaje(almacen.storage, codigo),
    crearDemo: (h) => crearDemo({ ninos, log, sesiones }, h, { estudio: enEstudio() }),
    guardarGeneralizacion: (g) => guardarGeneralizacion(almacen.storage, g),
    guardarPrototipos: (filas) => almacen.storage.setItem(CLAVE_REGISTROS_PROTOTIPO, JSON.stringify(filas)),
  });
  prefs.set(CLAVE_ESCENARIO, r.id);
  auditar('escenario_ficticio', { escenario: r.id, sesiones: r.sesiones, ensayos: r.ensayos, nino_demostracion: true });
  await almacen.listo();
  return r;
}

// Fase 1 (lote 1.1, TAB-01): un niño ficticio con un toque, desde el Inicio o desde Niños. En el
// entorno de revisión carga el primer escenario ficticio; fuera de él crea el niño de demostración.
// Nunca en el modo de estudio (el niño de demostración no convive con los niños del estudio).
async function crearNinoDePrueba() {
  if (enEstudio()) throw new Error('en modo de estudio no se crea el niño de demostración');
  if (hayDemo(ninos)) return;
  if (enRevision()) {
    const indice = state.escenarios ?? (await (await fetch('config/escenarios/indice.json', { cache: 'no-store' })).json());
    const primero = indice?.escenarios?.[0];
    if (!primero) throw new Error('no hay escenarios ficticios');
    await cargarEscenarioFicticio(primero.id);
    return;
  }
  const historia = await (await fetch('config/demo-historia.json')).json();
  crearDemo({ ninos, log, sesiones }, historia, { estudio: enEstudio(), clinico: enClinico() });
  auditar('nino_demostracion', { creado: true, desde: 'primeros_pasos' });
  await almacen.listo();
}

function bindEscenarios(root, rerender) {
  const sel = root.querySelector('[data-escenario]');
  const muestra = root.querySelector('[data-escenario-muestra]');
  const pintar = () => {
    const e = state.escenarios?.escenarios.find((x) => x.id === sel?.value);
    if (muestra) muestra.innerHTML = e ? [...e.muestra, ...e.transformaciones.map((t) => `Transformación declarada: ${t}`)].map((t) => `<li>${esc(t)}</li>`).join('') : '';
  };
  if (sel) sel.onchange = pintar;
  pintar();
  const boton = root.querySelector('[data-cargar-escenario]');
  if (!boton) return;
  boton.onclick = async () => {
    boton.disabled = true;
    const estado = root.querySelector('[data-demo-estado]');
    try {
      const r = await cargarEscenarioFicticio(sel.value);
      rerender();
      root.querySelector('[data-demo-estado]').textContent = `Escenario cargado: ${r.titulo}. ${r.sesiones} sesiones, ${r.ensayos} ensayos, ${r.prototipos} registros de ACT-18 y ACT-19, ${r.generalizacion} de ACT-20. ${MARCA_FICTICIA}.`;
    } catch (err) {
      estado.textContent = `No se cargó el escenario: ${err.message}`;
      boton.disabled = false;
    }
  };
}

function bindExpertos(root, rerender) {
  if (enRevision()) return bindEscenarios(root, rerender);
  const estado = () => root.querySelector('[data-demo-estado]');
  const crear = root.querySelector('[data-crear-demo]');
  if (crear) {
    crear.onclick = async () => {
      crear.disabled = true;
      try {
        const historia = await (await fetch('config/demo-historia.json')).json();
        const r = crearDemo({ ninos, log, sesiones }, historia, { estudio: enEstudio(), clinico: enClinico() });
        await almacen.listo();
        rerender();
        estado().textContent = `Niño de demostración creado: ${r.sesiones} sesiones con ${r.ensayos} ensayos.`;
      } catch {
        estado().textContent = 'No se pudo cargar la historia de demostración (config/demo-historia.json).';
        crear.disabled = false;
      }
    };
  }
  const borrar = root.querySelector('[data-borrar-demo]');
  if (borrar) {
    borrar.onclick = async () => {
      if (!confirm('¿Borrar el niño de demostración, sus sesiones y sus ensayos?')) return;
      const r = borrarDemo({ ninos, log, sesiones, historial });
      borrarAprendizaje(almacen.storage, NINO_DEMO); // objetivos, contexto y decisiones del niño de demostración
      auditar('borrado', { ensayos: r.ensayos, sesiones: r.sesiones, nino_demostracion: true });
      await almacen.listo();
      rerender();
      estado().textContent = 'Se borró el niño de demostración.';
    };
  }
}

// Salida de datos (decisión D6): exportar un lote cifrado y cargar recibos o la configuración.
function salidaHTML() {
  if (enRevision()) return '<section class="panel salida"><h2>Salida de datos</h2><p class="meta" data-sin-salida>En el entorno de revisión no hay salida de datos, recibos ni configuración de estudio: aquí solo hay datos ficticios de demostración.</p></section>';
  if (!salida) return state.problemas.llaves ? `<section class="panel salida"><h2>Salida de datos</h2><p class="mensaje">${esc(state.problemas.llaves[0])}</p></section>` : '';
  const e = salida.estado();
  const p = salida.porExportar();
  const aviso = salida.aviso();
  const diario = salida.avisoDiario();
  const c = e.configuracion;
  return `
    <section class="panel salida" aria-labelledby="salida-titulo">
      <h2 id="salida-titulo">Salida de datos</h2>
      <p class="meta" data-modo-tableta>${c ? `<strong>Modo de estudio</strong>: configuración ${esc(c.numero)} del investigador responsable.` : '<strong>Prototipo</strong>: sin configuración del investigador responsable.'}</p>
      ${state.llaves?.prueba ? '<p class="aviso" data-llaves-prueba>Llaves de prueba del investigador: esta versión no entra al modo de estudio ni debe usarse con datos de niños reales.</p>' : ''}
      ${aviso ? `<p class="aviso" role="alert" data-aviso-exportar>Pasaron ${aviso.dias} días sin exportar y hay datos de niños sin recibo del investigador. Exporta un lote y entrégalo; si el navegador borrara los datos del sitio, se perderían.</p>` : ''}
      ${diario ? `<p class="aviso" data-aviso-diario>${diario.anteriores ? `Hay sesiones de días anteriores sin exportar (${diario.anteriores}).` : `Hoy hubo ${diario.hoy === 1 ? 'una sesión' : `${diario.hoy} sesiones`}.`} Antes de guardar la tableta, exporta el lote del día y entrégalo: así queda copia diaria de los datos y de la auditoría.</p>` : ''}
      <p class="meta" data-persistencia>${esc(textoPersistencia())}</p>
      <p class="meta">Por exportar: ${p.ensayos} ensayos de ${p.sesiones} sesiones de niños. Lotes sin recibo: ${e.pendientes.length}. Última exportación: ${esc(fechaCorta(e.ultima_exportacion))}.</p>
      <div class="acciones">
        <button type="button" class="primario" data-exportar ${p.ensayos || p.sesiones ? '' : 'disabled'}>Exportar lote cifrado</button>
        <label class="boton archivo">Cargar recibo o configuración<input type="file" accept=".json,application/json" data-cargar hidden></label>
      </div>
      <p class="ayuda">El lote va cifrado para el investigador responsable: esta tableta no lo puede abrir. Los ensayos se borran de la tableta solo al cargar el recibo firmado de ese lote.</p>
      <p class="meta" role="status" data-salida-estado></p>
    </section>`;
}

function bindRegistro(root, rerender) {
  const estado = root.querySelector('.estado');
  for (const b of root.querySelectorAll('[data-descargar]')) {
    b.onclick = () => {
      const tipo = b.dataset.descargar;
      const fecha = new Date().toISOString().slice(0, 10); // solo para el nombre del archivo
      const pre = enEstudio() ? 'demostracion' : 'registro';
      const filas = descargables(log.rows());
      const deSesiones = descargables(sesiones.rows());
      let nombre;
      if (tipo === 'json') download((nombre = `${pre}-neuro-blueminds-${fecha}.json`), toJSON(paraExportar(filas, { sinTiempos: sinTiempos() })), 'application/json');
      else if (tipo === 'csv') download((nombre = `${pre}-neuro-blueminds-${fecha}.csv`), toCSV(paraExportar(filas, { sinTiempos: sinTiempos() })), 'text/csv;charset=utf-8');
      else if (tipo === 'indicadores') {
        // Se calculan al descargar, desde el registro (con fuera_de_tarea provisional en una sesión abierta).
        // R16: solo las sesiones en las que el panel muestra indicadores (revisión integral, PRO-06).
        const visibles = filasConIndicadoresVisibles(filas, deSesiones, state.sesion);
        const entrada = paraExportar(visibles.filas, { sinTiempos: sinTiempos() });
        const indicadores = calcularIndicadores(entrada, visibles.sesiones, { fichas: state.fichas, items: state.items });
        auditar('indicadores', { sesion_id: null, version_indicadores: VERSION_INDICADORES, huella_entrada: huellaDe({ ensayos: entrada, sesiones: visibles.sesiones.map((x) => x.sesion_id) }), filas: indicadores.length, huella_resultado: huellaDe(indicadores) });
        download((nombre = `indicadores-neuro-blueminds-${fecha}.csv`), indicadoresCSV(indicadores), 'text/csv;charset=utf-8');
      } else if (tipo === 'sesiones-json') {
        // Para tools/reproducir.mjs (Arquitectura 10.2): las sesiones con sus tipos, sin pasar por CSV.
        download((nombre = `sesiones-neuro-blueminds-${fecha}.json`), toJSON(deSesiones), 'application/json');
      } else if (tipo === 'auditoria') {
        if (enEstudio()) return;
        // La cadena entera, con su verificación: cualquiera puede volver a comprobarla (H6.3).
        download((nombre = `auditoria-neuro-blueminds-${fecha}.json`), JSON.stringify({ verificacion: auditoria.verificar(), entradas: auditoria.entradas() }, null, 2), 'application/json');
      } else download((nombre = `sesiones-neuro-blueminds-${fecha}.csv`), toCSV(deSesiones, SESION_COLUMNS), 'text/csv;charset=utf-8');
      if (estado) estado.textContent = `Se descargó ${nombre}.`;
    };
  }
  const borrar = root.querySelector('[data-borrar]');
  if (borrar) {
    borrar.onclick = () => {
      if (enEstudio()) {
        // En modo de estudio solo se borra lo ficticio: los datos de los niños salen en lotes y se
        // borran solo con su recibo.
        if (!confirm('¿Borrar los datos de la demostración y del modo experto de este dispositivo?')) return;
        const quedan = (rows) => rows.filter((r) => esDeNino(r.sesion_id) || r.sesion_id === state.session?.id);
        auditar('borrado', { ensayos: log.rows().length - quedan(log.rows()).length, sesiones: sesiones.rows().length - quedan(sesiones.rows()).length, solo_ficticios: true });
        log.edit((all) => all.splice(0, all.length, ...quedan(all)));
        sesiones.edit((all) => all.splice(0, all.length, ...quedan(all)));
        rerender();
        return;
      }
      if (confirm('¿Borrar todo el registro guardado en este dispositivo? Descárgalo antes si lo necesitas.')) {
        // El registro de auditoría no se borra: queda la entrada del borrado (Arquitectura 10.1).
        auditar('borrado', { ensayos: log.rows().length, sesiones: sesiones.rows().length });
        log.clear();
        sesiones.clear();
        rerender();
      }
    };
  }
  bindSalida(root, rerender);
}

function bindSalida(root, rerender) {
  const estado = root.querySelector('[data-salida-estado]');
  const decir = (t) => {
    if (estado) estado.textContent = t;
  };
  const exportar = root.querySelector('[data-exportar]');
  if (exportar) {
    exportar.onclick = async () => {
      exportar.disabled = true;
      try {
        const r = await salida.exportar();
        await almacen.listo();
        rerender();
        root.querySelector('[data-salida-estado]').textContent = `Lote ${r.lote_id.slice(-8)} exportado (${r.ensayos} ensayos de ${r.sesiones} sesiones). Entrégalo al investigador responsable; sus ensayos se borran de la tableta cuando cargues su recibo.`;
      } catch (err) {
        decir(err.message);
        exportar.disabled = false;
      }
    };
  }
  const cargar = root.querySelector('[data-cargar]');
  if (cargar) {
    cargar.onchange = async () => {
      const archivo = cargar.files?.[0];
      if (!archivo) return;
      try {
        transporte.depositar(await archivo.text());
        const rs = await salida.recibir();
        await almacen.listo(); // lo escrito queda cifrado en el dispositivo antes de avisar
        recargarRegistros();
        rerender();
        const t = rs.map((r) => (r.tipo === 'recibo' ? (r.repetido ? 'Ese recibo ya se había cargado.' : `Recibo cargado: se borraron ${r.borrados} ensayos que el investigador ya tiene.`) : `Configuración ${r.numero} cargada: ${r.ninos} niños. La tableta está en modo de estudio.`)).join(' ');
        root.querySelector('[data-salida-estado]').textContent = t;
      } catch (err) {
        decir(err.message);
      } finally {
        cargar.value = '';
      }
    };
  }
}

// ---------- Sesión ----------

// Al cerrar la sesión, fuera_de_tarea se calcula una sola vez y queda definitivo.
function cerrarSesion() {
  const id = state.session.id;
  log.edit((all) => marcarFueraDeTarea(all.filter((r) => r.sesion_id === id), false, { sinTiempos: sinTiempos() }));
  state.session = null;
}

async function preloadImages(srcs) {
  await Promise.all(
    [...new Set(srcs)]
      .filter((src) => !state.images.has(src))
      .map(async (src) => {
        const img = new Image();
        img.src = src;
        try {
          await img.decode();
        } catch {
          throw new Error(`No se pudo cargar la imagen ${src}.`);
        }
        state.images.set(src, img);
      }),
  );
}

// ---------- Autoprueba de la tableta y quién trabaja (tanda 13) ----------

// { latencia_dispositivo_ms } si el modelo de esta tableta está medido, admitido y con la misma versión
// mayor de Android (Arquitectura 5.3); si no, nada.
function latenciaDeEstaTableta() {
  const ms = latenciaDelModelo(state.latencias, state.modelo, state.sistema);
  return ms === null ? {} : { latencia_dispositivo_ms: ms };
}

const firmaActual = () => firmaDeTableta({ userAgent: navigator.userAgent, modelo: state.modelo, version: VERSION_APP });
const leerAutoprueba = () => {
  try {
    return JSON.parse(almacen.storage.getItem(AUTOPRUEBA_KEY) ?? 'null');
  } catch {
    return null;
  }
};

// Corre la autoprueba si esta tableta no tiene una vigente. Devuelve false si el adulto decide no
// seguir después de un resultado «no apta».
async function asegurarAutoprueba({ forzar = false } = {}) {
  const previa = leerAutoprueba();
  if (!forzar && vigente(previa, firmaActual())) return true;
  app.innerHTML = `<div class="adulto"><h1>Revisando la tableta</h1><div class="panel"><p class="mensaje" role="status" data-autoprueba-corriendo>Unos segundos: se mide cómo dibuja la pantalla y la precisión del reloj. No toques la pantalla.</p></div></div>`;
  const resultado = await correrAutoprueba();
  const registro = { firma: firmaActual(), fecha: new Date().toISOString(), dispositivo: dispositivo(), resultado };
  almacen.storage.setItem(AUTOPRUEBA_KEY, JSON.stringify(registro));
  auditar('autoprueba', { apta: resultado.apta, motivos: resultado.motivos, version: resultado.version });
  if (resultado.apta || forzar) return true;
  return confirmarAutoprueba(resultado);
}

function confirmarAutoprueba(resultado) {
  app.innerHTML = `
    <div class="adulto">
      <h1>La tableta no pasó la autoprueba</h1>
      <div class="panel">
        <p class="mensaje" role="alert" data-autoprueba-no-apta>${esc(resultado.motivos.join('; '))}.</p>
        <p>Puedes seguir para practicar, pero en esta tableta los tiempos de respuesta no se miden con precisión: sus sesiones no tendrán indicadores de tiempo. Prueba conectarla a la corriente, cerrar otras aplicaciones y quitar el ahorro de energía; la autoprueba se repite en «Personas y tableta».</p>
        <div class="acciones">
          <button type="button" class="primario" data-r="continuar">Continuar sin indicadores de tiempo</button>
          <button type="button" data-r="volver">Volver al inicio</button>
        </div>
      </div>
    </div>`;
  return new Promise((resolve) => {
    for (const b of app.querySelectorAll('[data-r]')) b.onclick = () => resolve(b.dataset.r === 'continuar');
  });
}

// Lo que el certificado de medición lee además de la sesión: la cadena de auditoría y la autoprueba guardada.
const fuentesDelCertificado = () => ({ auditoria: auditoria.entradas(), autoprueba: leerAutoprueba() });

// Lo que la fila de la sesión guarda de la tableta y de quién trabaja: el resultado de la autoprueba,
// la persona que abrió la tableta y, con un niño, si su sesión anterior fue en otra tableta (los
// tiempos no se comparan entre tabletas distintas).
function datosDeTableta(codigo) {
  const anterior = codigo ? [...sesiones.rows()].reverse().find((r) => r.codigo_nino === codigo) : null;
  return {
    // Con el detalle de la autoprueba, la calibración en uso y la versión del banco (certificado de medición).
    autoprueba: conMedicion(paraLaSesion(leerAutoprueba()), { registro: leerAutoprueba(), calibracion: calibracionGuardada(), banco: state.versionBanco }),
    persona: almacen.persona?.id ?? null,
    cambio_tableta: anterior ? tabletaDe(anterior.dispositivo) !== tabletaDe(dispositivo()) : false,
  };
}

async function start(form) {
  // DISP-07 y DISP-08: antes de todo, en cualquier modo y también entre bloques.
  const bloqueo = pantallaNinoBloqueada();
  if (bloqueo) return renderInicio(bloqueo);
  const antes = state.form;
  const f = (state.form = Object.fromEntries(new FormData(form)));
  const ficha = state.fichas[f.actividad];
  const banda = ficha.bandas.find((b) => b.id === f.banda) ?? ficha.bandas[0];
  const pantalla = PANTALLAS[ficha.pantalla];
  const n = Math.min(maxEnsayos(ficha, banda), Math.max(1, Math.floor(Number(f.ensayos)) || ficha.ensayosPorBloque));
  // En el modo de estudio, las actividades fuera del piloto solo se abren en la demostración, en modo
  // experto. Esos dos controles van desactivados y no llegan en el formulario: se conserva lo elegido.
  const forzado = requiereModoExperto(ficha, enEstudio());
  if (forzado) Object.assign(f, { experto: antes.experto, participante: antes.participante });
  if (forzado && state.session && !state.session.experto) {
    return renderInicio('Esta actividad solo se abre en modo experto. Termina la sesión en curso y vuelve a intentarlo.');
  }
  // Quién participa se comprueba en cada bloque: si el consentimiento dejó de estar vigente, no se
  // inicia (Arquitectura 9.6). En una sesión en curso vale el participante con que empezó.
  const valor = state.session ? state.session.valor : forzado ? DEMO : f.participante;
  const p = participante(valor, state.session ? state.session.experto : forzado || f.experto === '1', ninos.rows(), { estudio: enEstudio(), clinico: enClinico() });
  if (p.error) return renderInicio(p.error);
  // R6: el terapeuta confirma el ícono y el color antes del primer bloque de una sesión con niño.
  if (!state.session && p.tipo === 'nino' && !(await confirmarNino(app, p.nino))) return renderInicio();
  // La sesión empieza con su primer bloque; hasta entonces no existe.
  const s = state.session ?? newSession(p, valor);
  // INV-8: al llegar a 15 minutos de uso no empieza un bloque nuevo.
  if (state.session && s.inicioMs !== undefined && limiteAlcanzado(s.inicioMs, performance.now(), state.sesion?.limiteMinutos ?? 15)) {
    return renderInicio(LIMITE_MSG);
  }
  let preparado;
  try {
    preparado = await prepararBloque({ ficha, banda, modalidad: f.modalidad, n, s });
  } catch (e) {
    return renderInicio(e.message);
  }
  const { trials, usados } = preparado;
  if (f.modalidad === 'AV' && !(await audio.available(trials.map((t) => t.consigna.audio)))) {
    return renderInicio(NO_AUDIO_MSG);
  }
  // ACT-15 requiere la voz grabada: con la del navegador solo se abre después de un aviso, y sus
  // ensayos quedan como fallo técnico (el motor nunca los deja como válidos).
  if (f.modalidad === 'AV' && ficha.requiereVozGrabada && !(await audio.grabada(trials.map((t) => t.consigna.audio)))) {
    if (!(await confirmarVozGrabada())) return renderInicio();
  }
  // Si las opciones no caben a su tamaño mínimo, el adulto decide si sigue.
  const ajuste = avisoDeAjuste(ficha, banda);
  if (ajuste && !(await confirmarPantalla(ajuste))) return renderInicio();
  if (!state.session && !(await asegurarAutoprueba())) return renderInicio();
  const { periodo, advertencia } = await comprobarFrecuencia(app);
  history.replaceState(null, '', '#inicio'); // al terminar el bloque se vuelve al inicio
  if (!state.session) {
    state.session = s;
    s.inicioMs = performance.now(); // reloj del límite de 15 minutos (INV-8)
    prefs.set('nbm.sesiones', String(s.numero + 1));
    // Fecha y hora (ISO 8601 en UTC, con «Z») solo para identificar la sesión; las duraciones
    // se miden con performance.now().
    sesiones.add({
      sesion_id: s.id, codigo_nino: s.codigo, dispositivo: dispositivo(), inicio: new Date().toISOString(),
      ensayos: 0, pausas: [], terminada_antes: false, nivel_apoyo: [], version_indicadores: VERSION_INDICADORES, advertencia_frecuencia: false,
      ...datosDeTableta(s.codigo),
    });
  }
  if (advertencia) editSesion(s.id, (r) => (r.advertencia_frecuencia = true));
  // Referencia motora (RF-03): al inicio de cada sesión con niño o de demostración, no en el modo experto.
  if (!s.referenciaHecha && s.tipo !== 'experto') {
    s.referenciaHecha = true;
    const ref = await ejecutarReferencia(s, periodo);
    if (ref.terminada) {
      editSesion(s.id, (r) => (r.fin = new Date().toISOString()));
      cerrarSesion();
      return renderInicio();
    }
  }
  s.bloque++;
  await runBlock({ ficha, banda, modalidad: f.modalidad, trials, s, usados, pantalla, periodo });
}

// ---------- Sesión con un niño (H2.3 y Catálogo 7.1) ----------

// Con un niño, la sesión sigue un plan fijo según su modo de fase: referencia motora, ACT-02 y
// ACT-07 (en la familiarización, antes ACT-01). Todos los bloques se preparan antes de empezar, para
// que la sesión no se detenga entre uno y otro. El adulto no elige actividad, banda ni modalidad.
async function empezarSesion(form) {
  const bloqueo = pantallaNinoBloqueada();
  if (bloqueo) return renderInicio(bloqueo);
  state.form = { ...state.form, ...Object.fromEntries(new FormData(form)) };
  const cfg = state.sesion;
  if (!cfg) return renderInicio(state.problemas.sesion?.[0] ?? 'Falta la estructura de la sesión.');
  const p = participante(state.form.participante, false, ninos.rows(), { estudio: enEstudio(), clinico: enClinico() });
  if (p.error) return renderInicio(p.error);
  if (p.tipo !== 'nino') return renderInicio('La sesión completa es solo con un niño inscrito.');
  if (!(await confirmarNino(app, p.nino))) return renderInicio();
  const modo = modoDe(p.nino);
  const s = Object.assign(newSession(p, state.form.participante), { modo, tema: temaPorId(state.temas, state.form.tema)?.id ?? TEMA_GENERAL });
  // Fase 2: número de sesión, bloque del análisis y modalidad que abre (sorteada, Protocolo 3.3).
  let fase2 = null;
  if (modo === 'fase2') {
    const previas = historialFase2(sesiones.rows(), p.codigo);
    const version = state.fichas[cfg.fase2.actividad]?.fase2?.version ?? 'protocolo';
    const primera = primeraModalidadFase2(previas, rng(seedOf(`${s.id}:fase2`)), cfg.fase2.maxSeguidasMismaModalidad);
    fase2 = { version, numero: previas.length + 1, primera };
  }
  let plan;
  try {
    plan = planDeSesion({ modo, fichas: state.fichas, config: cfg, bandasNino: p.nino.bandas ?? {}, fase2 });
  } catch (e) {
    return renderInicio(e.message);
  }
  // Compuerta del modo de estudio (revisión integral, CLI-04 y CLI-05).
  const bloqueos = enEstudio() && !esNinoDemo(p.nino) ? bloqueosDeEstudio({ plan, fichas: state.fichas, items: state.items, estados: state.estadosArchivos }) : [];
  if (bloqueos.length) return renderInicio(`En modo de estudio esta sesión no puede empezar: ${bloqueos.map((b) => `${b.actividad}, ${b.motivo}`).join('; ')}.`);
  const bloques = [];
  // Escalera de la familiarización (decisión R6): un bloque de 10 ensayos por banda, preparados desde
  // el principio (para comprobar el audio); se ejecutan mientras el niño apruebe.
  const escaleras = new Map();
  try {
    let k = 0;
    for (const paso of plan.filter((x) => x.tipo === 'bloque' || x.tipo === 'escalera')) {
      const ficha = state.fichas[paso.actividad];
      if (paso.tipo === 'escalera') {
        const peldanos = [];
        for (const id of paso.bandas) {
          const banda = ficha.bandas.find((b) => b.id === id);
          s.bloque = k++;
          // Decisión R6b: un peldaño puede tener su propia composición (B2 de ACT-07: 5 + 5).
          const composicion = paso.composicion?.[id] ?? null;
          peldanos.push({ paso: { ...paso, banda: id, ensayos: paso.ensayosPorBanda }, ficha, banda, ...(await prepararBloque({ ficha, banda, modalidad: paso.modalidad, n: paso.ensayosPorBanda, s, composicion })) });
        }
        escaleras.set(paso.actividad, peldanos);
        continue;
      }
      const banda = ficha.bandas.find((b) => b.id === paso.banda);
      s.bloque = k++; // semilla de cada bloque, como en los bloques sueltos
      const preparado = await prepararBloque({ ficha, banda, modalidad: paso.modalidad, n: paso.ensayos, s, mitad: paso.mitad ?? null, mitades: paso.mitades ?? null });
      bloques.push({ paso, ficha, banda, ...preparado });
    }
  } catch (e) {
    return renderInicio(e.message);
  } finally {
    s.bloque = 0;
  }
  const todos = [...bloques, ...[...escaleras.values()].flat()];
  const conAudio = todos.flatMap((b) => b.trials.filter((t) => (t.modalidad ?? b.paso.modalidad) === 'AV').map((t) => t.consigna.audio));
  if (conAudio.length && !(await audio.available(conAudio))) return renderInicio(NO_AUDIO_SESION_MSG);
  for (const b of todos) {
    const ajuste = avisoDeAjuste(b.ficha, b.banda);
    if (ajuste && !(await confirmarPantalla(ajuste))) return renderInicio();
  }
  if (!(await asegurarAutoprueba())) return renderInicio();
  const { periodo, advertencia } = await comprobarFrecuencia(app);
  history.replaceState(null, '', '#inicio');
  state.session = s;
  s.inicioMs = performance.now();
  prefs.set('nbm.sesiones', String(s.numero + 1));
  // Envolvente de seguridad (C9; Arquitectura 7.1 y 7.4) con la huella de los parámetros de la regla
  // cargados al iniciar (INV-6). Las bandas iniciales son las del plan.
  const conBanda = plan.filter((x) => x.tipo === 'bloque' && state.fichas[x.actividad]?.bandas);
  s.envolvente = crearEnvolvente({
    bandas: Object.fromEntries(conBanda.map((x) => [x.actividad, state.fichas[x.actividad].bandas.map((b) => b.id)])),
    iniciales: Object.fromEntries(conBanda.map((x) => [x.actividad, x.banda])),
    dificultad: cfg.modos[modo].dificultad,
    adaptacion: Boolean(cfg.modos[modo].adaptacion),
    huella: huellaDeParametros(),
  });
  sesiones.add({
    sesion_id: s.id, codigo_nino: s.codigo, dispositivo: dispositivo(), inicio: new Date().toISOString(),
    ensayos: 0, pausas: [], terminada_antes: false, nivel_apoyo: [], version_indicadores: VERSION_INDICADORES, advertencia_frecuencia: Boolean(advertencia),
    modo_fase: modo,
    ...datosDeTableta(s.codigo),
    huella_parametros: s.envolvente.huellaInicial,
    fase2_version: fase2?.version ?? null,
    fase2_sesion: fase2?.numero ?? null,
    fase2_bloque: fase2 ? bloqueFase2(fase2.numero, cfg.fase2.sesionesPorBloque) : null,
    fase2_primera: fase2?.primera ?? null,
    registros_completos: false,
    tema_imagenes: s.tema,
    plan_sesion: plan
      .filter((x) => x.tipo === 'bloque' || x.tipo === 'escalera')
      .map((paso) =>
        paso.tipo === 'escalera'
          ? { actividad: paso.actividad, escalera: true, bandas: paso.bandas, modalidad: paso.modalidad, ensayos_por_banda: paso.ensayosPorBanda, aciertos_para_subir: paso.aciertosParaSubir }
          : { actividad: paso.actividad, banda: paso.banda, modalidad: paso.modalidad, ensayos: paso.ensayos, ...(paso.mitad ? { mitad: paso.mitad } : {}), ...(paso.mitades ? { mitades: paso.mitades } : {}) },
      ),
  });
  // Auditoría (Arquitectura 10.1): inicio de sesión con todas las versiones en uso y el modo de fase.
  auditar('inicio_sesion', {
    sesion_id: s.id,
    codigo_nino: s.codigo,
    modo_fase: modo,
    version_app: VERSION_APP,
    version_indicadores: VERSION_INDICADORES,
    huella_parametros: s.envolvente.huellaInicial,
    fichas: Object.fromEntries([...new Set(plan.map((x) => x.actividad).filter(Boolean))].map((a) => [a, state.fichas[a]?.version ?? null])),
    sesion_config: cfg.version ?? null,
    plantillas_panel: state.plantillas?.version ?? null,
  });
  const resultados = [];
  let terminar = false;
  let k = 0;
  // Cada paso queda en pasos_sesion con su inicio y su fin, en ms desde el inicio de la sesión.
  const pasos = [];
  const marca = (tipo, extra = {}) => {
    const p = { paso: tipo, ...extra, inicio_ms: performance.now() - s.inicioMs, fin_ms: null };
    pasos.push(p);
    return () => {
      p.fin_ms = performance.now() - s.inicioMs;
      editSesion(s.id, (r) => (r.pasos_sesion = pasos));
    };
  };
  const omitidos = [];
  for (const paso of plan) {
    // INV-8: al llegar a los 15 minutos de uso, no empieza otro bloque; la sesión va al cierre.
    const decision = decidirPaso(paso, { usoMs: performance.now() - s.inicioMs, limiteMinutos: cfg.limiteMinutos, terminada: terminar });
    if (decision !== 'ejecutar') {
      if (paso.tipo === 'escalera') omitidos.push({ actividad: paso.actividad, modalidad: paso.modalidad, motivo: decision === 'limite' ? 'limite_15_min' : 'sesion_terminada' });
      if (paso.tipo === 'bloque') {
        k++;
        omitidos.push({ actividad: paso.actividad, modalidad: paso.modalidad, motivo: decision === 'limite' ? 'limite_15_min' : 'sesion_terminada' });
      }
      if (decision === 'limite') {
        s.limiteAlcanzado = true;
        editSesion(s.id, (r) => (r.limite_15_min = true));
      }
      continue;
    }
    if (paso.tipo === 'rutina-inicio') {
      const fin = marca('rutina-inicio');
      if ((await mostrarRutina(rutinaInicioHTML(paso.actividades, PICTO_FIN), cfg.rutinaInicioMs, s)) === 'terminar') terminar = true;
      fin();
    } else if (paso.tipo === 'transicion') {
      const fin = marca('transicion', { siguiente: paso.siguiente });
      if ((await mostrarRutina(transicionHTML(paso.siguiente), cfg.transicionMs, s)) === 'terminar') terminar = true;
      fin();
    } else if (paso.tipo === 'rutina-cierre') {
      // Igual en todas las sesiones e independiente del desempeño (Catálogo 7.1).
      const fin = marca('rutina-cierre');
      await mostrarRutina(cierreHTML(PICTO_FIN), cfg.rutinaCierreMs);
      fin();
    } else if (paso.tipo === 'referencia') {
      const fin = marca('referencia');
      s.referenciaHecha = true;
      const ref = await ejecutarReferencia(s, periodo);
      fin();
      if (ref.terminada) terminar = true;
    } else if (paso.tipo === 'escalera') {
      // Decisión R6: 10 ensayos por banda desde B1; sube con 8 o más aciertos y se detiene en la
      // primera banda no aprobada. A los 15 minutos no empieza otra banda (INV-8).
      for (const b of escaleras.get(paso.actividad)) {
        if (terminar) break;
        if (decidirPaso({ tipo: 'bloque' }, { usoMs: performance.now() - s.inicioMs, limiteMinutos: cfg.limiteMinutos }) === 'limite') {
          s.limiteAlcanzado = true;
          editSesion(s.id, (r) => (r.limite_15_min = true));
          omitidos.push({ actividad: paso.actividad, banda: b.banda.id, modalidad: paso.modalidad, motivo: 'limite_15_min' });
          break;
        }
        s.bloque++;
        s.bandaActual = b.banda.id;
        const finBloque = marca('bloque', { bloque: s.bloque, actividad: paso.actividad, modalidad: paso.modalidad, banda: b.banda.id, escalera: true });
        const r = await ejecutarBloque({ ficha: b.ficha, banda: b.banda, modalidad: paso.modalidad, trials: b.trials, s, usados: b.usados, pantalla: b.pantalla, periodo });
        finBloque();
        if (r.error) {
          terminar = true;
          break;
        }
        resultados.push(r.last);
        if (r.terminarSesion) terminar = true;
        const peldano = { actividad: paso.actividad, banda: b.banda.id, ensayos: r.rows.length, aciertos: r.rows.filter((x) => x.acierto).length };
        peldano.aprobada = bandaAprobada(peldano, paso);
        (s.escalera ??= []).push(peldano);
        editSesion(s.id, (x) => (x.escalera_familiarizacion = s.escalera));
        if (!siguePorEscalera(peldano, paso.bandas)) break;
      }
    } else if (paso.tipo === 'bloque') {
      const b = bloques[k++];
      // El bloque puede partirse: si la envolvente ejecuta un cambio de banda a mitad del bloque, los
      // ensayos que faltan siguen en la banda nueva, en otro bloque (Arquitectura 7.1 y 7.2).
      let restantes = paso.ensayos;
      for (let parte = 0; restantes > 0 && !terminar; parte++) {
        // Banda del bloque: la de la envolvente (adaptación y órdenes del terapeuta) o, sin ella, la
        // que el terapeuta fijó desde el menú.
        const objetivo = s.envolvente?.estado.bandas[paso.actividad] ?? s.bandaFijada?.[paso.actividad];
        if (parte > 0 || (objetivo && objetivo !== b.banda.id)) {
          if (parte > 0 && decidirPaso({ tipo: 'bloque' }, { usoMs: performance.now() - s.inicioMs, limiteMinutos: cfg.limiteMinutos }) === 'limite') {
            s.limiteAlcanzado = true;
            editSesion(s.id, (r) => (r.limite_15_min = true));
            omitidos.push({ actividad: paso.actividad, banda: objetivo ?? b.banda.id, modalidad: paso.modalidad, ensayos: restantes, motivo: 'limite_15_min' });
            break;
          }
          try {
            const banda = b.ficha.bandas.find((x) => x.id === (objetivo ?? b.banda.id));
            Object.assign(b, { banda, ...(await prepararBloque({ ficha: b.ficha, banda, modalidad: paso.modalidad, n: restantes, s, mitad: paso.mitad ?? null, mitades: paso.mitades ?? null })) });
          } catch {
            // Sin ítems en esa banda: el bloque sigue en la que tenía.
            if (parte > 0) b.trials = b.trials.slice(0, restantes);
          }
        }
        s.bloque++;
        s.bandaActual = b.banda.id;
        const finBloque = marca('bloque', { bloque: s.bloque, actividad: paso.actividad, modalidad: paso.modalidad, banda: b.banda.id, ...(parte > 0 ? { continuacion: true } : {}) });
        const r = await ejecutarBloque({ ficha: b.ficha, banda: b.banda, modalidad: paso.modalidad, trials: b.trials, s, usados: b.usados, pantalla: b.pantalla, periodo });
        finBloque();
        if (r.error) {
          terminar = true;
          break;
        }
        resultados.push(r.last);
        if (r.terminarSesion) terminar = true;
        restantes -= r.rows.length;
        if (!r.cortado) break;
      }
    }
  }
  editSesion(s.id, (r) => Object.assign(r, { bloques_omitidos: omitidos, duracion_uso_ms: performance.now() - s.inicioMs, limite_15_min: Boolean(s.limiteAlcanzado) }));
  // Señales de alerta temprana (H4.4): solo se calculan y se guardan; nunca se muestran ni se usan (INV-9).
  // Con las filas tal como se exportan (tiempos a 0.1 ms y fuera de tarea marcado), para que se reproduzcan.
  editSesion(s.id, (r) => (r.alerta_temprana = alertaDeSesion(paraExportar(comoSeExporta(log.rows().filter((x) => x.sesion_id === s.id)), { sinTiempos: sinTiempos() }))));
  // Cálculo de los indicadores de la sesión, a la auditoría (Arquitectura 10.1 y 10.2).
  auditarIndicadores(s);
  // Familiarización (decisión R6): la plataforma propone la banda inicial de la fase 1 (la última
  // aprobada, B1 si ninguna) y, al cerrar la sesión, avisa si en toda la sesión hubo menos de 10
  // ensayos con respuesta sin interrumpir (decisión R6b; Protocolo 4.2, criterio 4).
  const famil = cfg.modos[modo];
  if (famil.escalera) {
    const propuesta = Object.fromEntries(
      famil.escalera.actividades.filter((a) => state.fichas[a]).map((a) => [a, bandaPropuesta((s.escalera ?? []).filter((x) => x.actividad === a), state.fichas[a].bandas.map((b) => b.id))]),
    );
    const deSesion = log.rows().filter((r) => r.sesion_id === s.id);
    const minimo = famil.minimoEnsayosInclusion?.valor ?? 10;
    editSesion(s.id, (r) => Object.assign(r, { escalera_familiarizacion: s.escalera ?? [], banda_inicial_propuesta: propuesta, ensayos_inclusion: ensayosParaInclusion(deSesion), aviso_inclusion: avisoDeInclusion(deSesion, minimo) }));
  }
  state.ultimaSesion = { s, resultados };
  // Después del cierre, el adulto toca dos veces la esquina para ver el resumen.
  app.innerHTML = `
    <div class="nino">
      ${cierreHTML(PICTO_FIN).replace(' rutina-aparece', '')}
      <button type="button" class="esquina" id="adulto" aria-label="Resumen para el adulto: tocar dos veces">${ICONO_ADULTO}</button>
    </div>`;
  twoTaps(app.querySelector('#adulto'), renderResumenSesion);
}

// Auditoría (Arquitectura 10.1): los indicadores de la sesión, con la huella de los datos de entrada
// (el registro del niño hasta esta sesión), la versión de las definiciones y el resultado.
function auditarIndicadores(s) {
  const delNino = sesiones.rows().filter((x) => x.codigo_nino === s.codigo && conHistoria(x.sesion_id));
  const hasta = delNino.slice(0, delNino.findIndex((x) => x.sesion_id === s.id) + 1);
  const ids = new Set(hasta.map((x) => x.sesion_id));
  const ensayos = ensayosHistoricos().filter((r) => ids.has(r.sesion_id));
  const previos = resumenes.rows().filter((r) => ids.has(r.sesion_id));
  const resultado = calcularIndicadores(ensayos, hasta, { fichas: state.fichas, items: state.items, resumenes: previos }).filter((x) => x.sesion_id === s.id);
  // Con sesiones ya resumidas (recibo cargado), la entrada incluye sus resúmenes.
  const entrada = previos.length ? { ensayos, resumenes: previos, sesiones: [...ids] } : { ensayos, sesiones: [...ids] };
  auditar('indicadores', { sesion_id: s.id, version_indicadores: VERSION_INDICADORES, huella_entrada: huellaDe(entrada), resultado, huella_resultado: huellaDe(resultado) });
}

// Pantalla del niño con una rutina o una transición, el tiempo fijado. Sin texto.
// Con s, la esquina abre el menú del terapeuta; si se abre, la rutina espera a que se cierre.
// Devuelve 'terminar' si desde el menú se terminó la sesión.
async function mostrarRutina(html, ms, s = null) {
  app.innerHTML = `<div class="nino">${html}${s ? `<button type="button" class="esquina" id="pausa" aria-label="Menú del terapeuta: mantener pulsado">${ICONO_PAUSA}</button>` : ''}</div>`;
  const wrap = app.firstElementChild;
  state.running = true;
  // El cierre aparece con su transición en el cuadro siguiente.
  requestAnimationFrame(() => requestAnimationFrame(() => app.querySelector('.rutina-aparece')?.classList.add('visible')));
  let menu = null;
  if (s) mantenerPulsado(wrap.querySelector('#pausa'), () => (menu ??= abrirMenu(wrap, { s, enRutina: true })));
  await new Promise((r) => setTimeout(r, ms));
  const res = menu ? await menu : null;
  state.running = false;
  if (res?.accion === 'terminar') {
    s.terminarSesion = true;
    editSesion(s.id, (r) => Object.assign(r, { terminada_antes: true, motivo_terminacion: res.motivo || null, nota_terminacion: res.nota || null }));
    return 'terminar';
  }
  return 'continuar';
}

// Arma los ensayos de un bloque: elige los ítems de la banda y carga sus imágenes. Lanza un error con
// un mensaje para el adulto si no se puede. mitad: en la fase 2, solo los conceptos de esa mitad.
// mitades: en la versión del Catálogo 5.2, la mitad de cada modalidad ({ V: 'A', AV: 'B' }): la
// mitad de los ensayos va en V y la otra en AV, en orden al azar.
async function prepararBloque({ ficha, banda, modalidad, n, s, mitad = null, mitades = null, composicion = null }) {
  const pantalla = PANTALLAS[ficha.pantalla];
  const rand = rng(seedOf(`${s.id}:${s.bloque + 1}`));
  const usados = (s.usados[ficha.id] ??= new Set());
  const repeat = ficha.repetirItems !== false;
  // Los ítems retirados en la revisión clínica no entran en las sesiones.
  let bandItems = state.items.filter((i) => i.actividad === ficha.id && i.banda === banda.id && disponibleEnSesion(i));
  // Juego de cajas de la sesión (ACT-06): alterna entre sesiones, como las parejas de ACT-07.
  if (banda.juegos) bandItems = bandItems.filter((i) => i.juego === juegoDeSesion(banda, s.numero));
  // Algunos ítems son de una sola modalidad (ACT-10: historias en V, instrucciones habladas en AV).
  if (modalidad !== 'mixta') bandItems = bandItems.filter((i) => !i.modalidad || i.modalidad === modalidad);
  // Con un niño, la regla de B1 y la pareja de cajas de ACT-07 alternan entre sus sesiones con la
  // actividad (Catálogo 5.3 y 5.4); sin niño, como antes (sorteo y contador de la tableta).
  const previasConActividad = s.codigo ? sesionesPreviasConActividad(sesiones.rows(), s.codigo, ficha.id, s.id) : null;
  const elegir = (deItems, cuantos) => {
    try {
      if (pantalla.elegir) {
        // La pantalla arma el bloque a su manera: un programa de premios (ACT-12), una serie de
        // presentaciones (ACT-13) o n secuencias completas (ACT-10 y ACT-16).
        // previas: lo ya registrado de esta actividad y banda en la sesión (ACT-12 junta bloques).
        const previas = log.rows().filter((r) => r.sesion_id === s.id && r.actividad === ficha.id && r.banda === banda.id);
        return pantalla.elegir(deItems, cuantos, rand, { ficha, banda, repeat, previas });
      }
      if (composicion ?? banda.composicion) {
        // El orden de las dimensiones se sortea una vez por sesión: en B1 la regla es la misma toda la sesión.
        s.orden[ficha.id] ??= previasConActividad === null ? shuffle(ficha.dimensiones, rand) : ordenAlterno(ficha.dimensiones, previasConActividad, s.codigo);
        return pickComposed(deItems, composicion ?? banda.composicion, s.orden[ficha.id], rand);
      }
      if (ficha.estratificarPor === 'emocion') return elegirPorEmocion(deItems, cuantos, rand);
      return pickItems(deItems, cuantos, rand, { repeat, exclude: repeat ? new Set() : usados });
    } catch (e) {
      throw new Error(`${e.message} Elige menos ensayos o termina la sesión para empezar una nueva.`);
    }
  };
  const pareja = parejaAlterna(ficha.parejas, previasConActividad ?? s.numero);
  let trials;
  if (mitades) {
    // Fase 2, versión del Catálogo 5.2: cada modalidad con su mitad de conceptos, mezcladas al azar.
    const mitadN = Math.floor(n / 2);
    const de = (m, cuantos) =>
      pantalla.toTrials(elegir(itemsDeMitad(bandItems, mitades[m]), cuantos), { ficha, banda, pareja, modalidad: m }).map((t) => ({ ...t, modalidad: m }));
    trials = shuffle([...de('V', mitadN), ...de('AV', n - mitadN)], rand);
  } else {
    // En las actividades por secuencias, n cuenta secuencias completas y cada paso es un ensayo.
    const todos = pantalla.toTrials(elegir(itemsDeMitad(bandItems, mitad), n), { ficha, banda, pareja, modalidad });
    trials = ficha.unidadDelBloque === 'secuencia' ? todos : todos.slice(0, n);
  }
  // Sondas de generalización y presentación distribuida (Catálogo 7.2 y 7.3): solo en los modos
  // de fase que dicen la ficha y fichas/sesion.json (en el piloto, la fase 3).
  if (!mitades) trials = conMecanismos(trials, { ficha, s, rand, deConcepto: (c) => {
    const it = bandItems.find((i) => i.concepto === c);
    return it ? pantalla.toTrials([it], { ficha, banda, pareja, modalidad })[0] : null;
  } });
  // El tema de la sesión solo cambia las imágenes (Arquitectura 4.8).
  trials = aplicarTema(trials, temaPorId(state.temas, s.tema));
  const srcs = trials.flatMap((t) => [t.consigna.src, ...t.opciones.map((o) => o.src), ...(t.imagenes ?? [])]).filter(Boolean);
  await preloadImages([PICTO_FIN, ...srcs]);
  return { trials, usados, pantalla };
}

// Sondas y reapariciones del bloque, a partir de la historia del niño en esta actividad (sesiones
// anteriores en este dispositivo). Sin modo de fase o fuera de los modos activos, no cambia nada.
function conMecanismos(trials, { ficha, s, rand, deConcepto }) {
  const cfgS = ficha.sondas;
  const cfgD = state.sesion?.presentacionDistribuida;
  const sondas = Boolean(s.modo && cfgS?.desdeModos?.includes(s.modo));
  const distribuida = Boolean(s.modo && cfgD?.activaEnModos?.includes(s.modo) && cfgD.actividades?.includes(ficha.id));
  if (!sondas && !distribuida) return trials;
  const porCodigo = new Map(state.items.map((i) => [i.codigo, i]));
  const conceptoFila = conceptoDeFila(porCodigo);
  const conceptoEnsayo = (t) => porCodigo.get(codigoBase(t.codigo))?.concepto ?? null;
  const filas = ensayosHistoricos().filter((r) => r.codigo_nino === s.codigo && r.actividad === ficha.id && r.sesion_id !== s.id);
  // Lo que ya salió con recibo llega resumido (src/historia.js): dominio acumulado y conceptos sondeados.
  const historia = historiaDeSondas({ resumenes: resumenes.rows(), filas, codigo: s.codigo, actividad: ficha.id, hoy: s.id, unidad: (r) => conceptoFila(r) ?? r.item, concepto: conceptoFila, criterio: criterioDe(ficha) });
  const alcanzados = historia.alcanzados;
  let out = trials;
  if (distribuida) {
    const hoy = reaparicionesDeHoy({ alcanzados, sesiones: historia.sesiones, demoras: cfgD.demorasSesiones, activaEnModos: cfgD.activaEnModos });
    out = conReapariciones(out, hoy, { deConcepto, concepto: conceptoEnsayo, rand });
  }
  if (sondas) {
    const sondeados = historia.sondeados;
    const candidatos = shuffle([...alcanzados.keys()].filter((c) => !sondeados.has(c)), rand);
    out = conSondas(out, candidatos, { cada: cfgS.cadaEnsayos, ejemplar: cfgS.ejemplar, deConcepto, concepto: conceptoEnsayo, rand });
  }
  return out;
}

// Aviso antes del bloque: las opciones no caben en esta pantalla a su tamaño mínimo.
function confirmarPantalla(mensaje) {
  app.innerHTML = `
    <div class="adulto">
      <h1>Tamaño de la pantalla</h1>
      <div class="panel">
        <p class="mensaje" role="alert">${esc(mensaje)}</p>
        <p class="ayuda">Si continúas, las opciones pueden salirse de la pantalla o encimarse, y los tiempos de este bloque no se podrán comparar con los de otros.</p>
        <div class="acciones">
          <button type="button" class="primario" data-r="volver">Volver</button>
          <button type="button" data-r="continuar">Continuar de todos modos</button>
        </div>
      </div>
    </div>`;
  return new Promise((resolve) => {
    for (const b of app.querySelectorAll('[data-r]')) b.onclick = () => resolve(b.dataset.r === 'continuar');
  });
}

// Aviso antes del bloque: la actividad requiere la voz grabada y no está (ACT-15).
function confirmarVozGrabada() {
  app.innerHTML = `
    <div class="adulto">
      <h1>Requiere la voz grabada</h1>
      <div class="panel">
        <p class="mensaje" role="alert">${esc(AVISO_VOZ_GRABADA)}</p>
        <div class="acciones">
          <button type="button" class="primario" data-r="volver">Volver</button>
          <button type="button" data-r="continuar">Abrir para revisar la mecánica</button>
        </div>
      </div>
    </div>`;
  return new Promise((resolve) => {
    for (const b of app.querySelectorAll('[data-r]')) b.onclick = () => resolve(b.dataset.r === 'continuar');
  });
}

// Pantalla del niño: escenario y botón de pausa del terapeuta. En modo experto: el código del ítem en
// una esquina y un botón para pasar al siguiente ítem. apoyo: el botón discreto del apoyo por ensayo
// (modo clínico, tanda 12).
function montarNino({ experto = false, claseStage = '', apoyo = false } = {}) {
  // Última defensa (DISP-07 y DISP-08): si por cualquier camino se llega aquí sin una pantalla apta,
  // no se dibuja nada para el niño.
  const bloqueo = pantallaNinoBloqueada();
  if (bloqueo) {
    renderInicio(bloqueo);
    throw new Error('Pantalla del niño bloqueada: ' + bloqueo);
  }
  app.innerHTML = `
    <div class="nino">
      <div class="stage ${claseStage}" id="stage"></div>
      <button type="button" class="esquina" id="pausa" aria-label="Menú del terapeuta: mantener pulsado">${ICONO_PAUSA}</button>
      ${apoyo ? '<button type="button" class="apoyo-ensayo" id="apoyo-ensayo" aria-label="Marcar apoyo en este ensayo"></button>' : ''}
      ${experto ? '<p class="codigo-item" id="codigo-item"></p><button type="button" class="siguiente" id="siguiente">Siguiente</button>' : ''}
    </div>`;
  const wrap = app.firstElementChild;
  return { wrap, stage: wrap.querySelector('#stage') };
}

// Referencia motora al inicio de la sesión. Bloque 0 en la lista de pausas de sesiones.csv.
async function ejecutarReferencia(s, periodo) {
  const { wrap, stage } = montarNino({ claseStage: 'referencia' });
  state.running = true;
  const wake = navigator.wakeLock ? await navigator.wakeLock.request('screen').catch(() => null) : null;
  const ref = iniciarReferencia({
    plan: planReferencia(rng(seedOf(`${s.id}:referencia`))),
    env: browserEnv({ framePeriod: periodo, audio }),
    view: referencia.createView(stage),
    onPause: async (aparicion) => {
      const t0 = performance.now();
      const { accion, motivo, nota, guiada_ms } = await abrirMenu(wrap, { s, enReferencia: true, ensayo: aparicion });
      editSesion(s.id, (r) => {
        r.pausas.push({ bloque: 0, ensayo: aparicion, duracion_ms: performance.now() - t0, ...(guiada_ms ? { pausa_guiada_ms: guiada_ms } : {}) });
        if (accion === 'terminar') Object.assign(r, { terminada_antes: true, motivo_terminacion: motivo || null, nota_terminacion: nota || null });
      });
      if (accion === 'terminar') s.terminarSesion = true;
      return accion;
    },
  });
  stage.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const objetivo = e.target.closest('[data-pos]');
    ref.pointer({ t: eventTime(e), x: Math.round(e.clientX), y: Math.round(e.clientY), pos: objetivo ? Number(objetivo.dataset.pos) : null });
  });
  mantenerPulsado(wrap.querySelector('#pausa'), () => ref.pause());
  try {
    const { terminada, ...resumen } = await ref.done;
    editSesion(s.id, (r) => Object.assign(r, resumen));
    return { terminada };
  } finally {
    state.running = false;
    wake?.release().catch(() => {});
  }
}

// Bloque suelto (demostración y modo experto): al terminar, el fin de bloque y su resumen.
async function runBlock(opciones) {
  const r = await ejecutarBloque(opciones);
  if (r.error) return renderInicio(r.error);
  state.last = r.last;
  renderFin();
  // Si desde el menú se terminó la sesión, el resumen ya no ofrece otro bloque.
}

// Ejecuta un bloque y devuelve { rows, last } o { error }. extra: campos del registro que dependen
// de la sesión con niño (por ejemplo, la mitad de conceptos de la fase 2).
async function ejecutarBloque({ ficha, banda: bandaDeFicha, modalidad, trials, s, usados, pantalla, periodo }) {
  const banda = bandaDeFicha.id;
  // Apoyo por ensayo (modo clínico, src/clinico/apoyo.js): nunca en modo de estudio.
  const nivelApoyo = activoEn({ estudio: enEstudio(), pedido: Boolean(prefs.get(APOYO_PREF, '')) }) ? prefs.get(APOYO_PREF, '') : null;
  const { wrap, stage } = montarNino({ experto: s.experto, apoyo: Boolean(nivelApoyo) });
  const tocados = new Map(); // ensayo → nivel de apoyo marcado por el terapeuta
  state.running = true;
  const wake = navigator.wakeLock ? await navigator.wakeLock.request('screen').catch(() => null) : null;
  const env = browserEnv({ framePeriod: periodo, audio });
  const view = pantalla.createView(stage, state.images, { ficha, banda: bandaDeFicha, modalidad });
  let ensayo = 0;
  // DISP-25: el menú del terapeuta dice cuántos ensayos van y cuántos tiene el bloque.
  s.progresoBloque = { actividad: ficha.id, nombre: ficha.nombre, banda, total: trials.length };
  // Pausa: la del terapeuta (pulsación prolongada) o la que ofrece la regla con una señal de
  // regulación (aviso). Abre el menú del terapeuta; devuelve 'continuar' o 'terminar'.
  const atenderPausa = async (aviso = '') => {
    view.clear();
    const t0 = performance.now();
    const { accion, alcance, motivo, nota, guiada_ms } = await abrirMenu(wrap, { s, ficha, ensayo, aviso });
    if (accion === 'terminar' && alcance === 'sesion') s.terminarSesion = true;
    editSesion(s.id, (r) => {
      // De la pausa guiada solo se registra que ocurrió y cuánto duró.
      r.pausas.push({ bloque: s.bloque, ensayo, duracion_ms: performance.now() - t0, ...(guiada_ms ? { pausa_guiada_ms: guiada_ms } : {}), ...(aviso ? { ofrecida_por: 'regla' } : {}) });
      if (accion === 'terminar') Object.assign(r, { terminada_antes: true, motivo_terminacion: motivo || null, nota_terminacion: nota || null });
    });
    return accion;
  };
  // Regla de adaptación y envolvente (H4.1 a H4.3; Arquitectura 7.1): en los modos adaptativos, al
  // cerrar cada ventana de 10 ensayos válidos la regla propone y la envolvente decide. Si ejecuta un
  // cambio de banda, el bloque termina ahí y lo que falta sigue en la banda nueva.
  // En los modos con dificultad fija la regla solo ofrece la pausa ante la señal de regulación
  // (Arquitectura 14; INV-7; Protocolo 8.5; revisión integral, PRO-02).
  const adaptativo = Boolean(state.sesion?.modos?.[s.modo]?.adaptacion && s.envolvente);
  const conRegla = Boolean(state.sesion?.modos?.[s.modo] && s.envolvente);
  let cortado = false;
  const ordenesDelBloque = () => (sesiones.rows().find((r) => r.sesion_id === s.id)?.ordenes_terapeuta ?? []).filter((o) => o.bloque === s.bloque);
  let adaptacion = null;
  if (conRegla) {
    const historialPrevio = ensayosHistoricos().filter((r) => r.codigo_nino === s.codigo && r.actividad === ficha.id && r.sesion_id !== s.id);
    s.estadoAdaptacion ??= { sinSubir: false };
    adaptacion = crearAdaptacionDeBloque({
      envolvente: s.envolvente,
      actividad: ficha.id,
      bandas: ficha.bandas.map((b) => b.id),
      estado: s.estadoAdaptacion,
      base: lineaBaseDeRegulacion({ resumenes: resumenes.rows(), filas: historialPrevio, codigo: s.codigo, actividad: ficha.id, hoy: s.id }),
      ordenesDelBloque,
      soloPausa: !adaptativo,
      ensayosValidos: () => log.rows().filter((r) => r.sesion_id === s.id && r.actividad === ficha.id && utilizable(r)).length,
      usoMs: () => performance.now() - s.inicioMs,
      registrar: (registro, res) => {
        editSesion(s.id, (r) => Object.assign(r, { adaptacion_propuestas: [...(r.adaptacion_propuestas ?? []), registro], envolvente_bloqueos: s.envolvente.estado.bloqueos.length, aviso_bloqueos: res.aviso }));
        auditar('adaptacion', { sesion_id: s.id, bloque: s.bloque, actividad: ficha.id, ventana: registro.ventana, accion: registro.accion, banda_actual: registro.banda_actual, banda_propuesta: registro.banda_propuesta, ejecutada: registro.ejecutada, invariante: registro.invariante });
      },
    });
  }
  const block = startBlock({
    // Algunas pantallas ajustan los tiempos del bloque según la banda (ACT-09: la pausa en blanco).
    ficha: pantalla.fichaDeBloque?.(ficha, bandaDeFicha) ?? ficha,
    modalidad,
    trials,
    env,
    view,
    log,
    // latencia_dispositivo_ms: la del modelo de esta tableta en config/latencias.json; si el modelo
    // no está medido, la columna queda vacía, como antes.
    // modo_fase: el del niño en las sesiones con niño; «prototipo» en las de demostración y modo experto.
    base: { sesion_id: s.id, bloque: s.bloque, codigo_nino: s.codigo, dispositivo: dispositivo(), banda, version_app: VERSION_APP, modo_fase: s.modo ?? 'prototipo', tema_imagenes: s.tema ?? 'general', ...latenciaDeEstaTableta() },
    rand: rng(seedOf(`${s.id}:${s.bloque}:posiciones`)),
    onPause: () => atenderPausa(),
    alTerminarEnsayo: async (hechos) => {
      if (!adaptacion) return false;
      const res = adaptacion.alTerminarEnsayo(hechos);
      if (!res) return false;
      // La pausa se ofrece aunque el cambio de banda se bloquee (ningún invariante bloquea una pausa).
      if (res.pausa && (await atenderPausa(PAUSA_OFRECIDA_MSG)) === 'terminar') return true;
      if (res.cambio) cortado = true;
      return res.cambio;
    },
    onTrial: (t, i) => {
      ensayo = i + 1;
      const label = wrap.querySelector('#codigo-item');
      if (label) label.textContent = t.codigo;
    },
  });
  wrap.querySelector('#siguiente')?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    block.skip(); // el ensayo en curso queda como interrumpido y empieza el siguiente
  });
  // Cada toque en la pantalla del niño llega al motor con su tiempo y posición.
  stage.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const opcion = e.target.closest('[data-pos]');
    block.pointer({ t: eventTime(e), x: Math.round(e.clientX), y: Math.round(e.clientY), pos: opcion ? Number(opcion.dataset.pos) : null });
  });
  mantenerPulsado(wrap.querySelector('#pausa'), () => block.pause());
  const botonApoyo = wrap.querySelector('#apoyo-ensayo');
  botonApoyo?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation(); // no llega al motor: no es una respuesta del niño
    if (!ensayo) return;
    tocados.set(ensayo, nivelApoyo);
    botonApoyo.classList.add('marcado');
    setTimeout(() => botonApoyo.classList.remove('marcado'), 400);
  });

  let rows;
  try {
    rows = await block.done;
  } catch (e) {
    return { error: e.message };
  } finally {
    state.running = false;
    wake?.release().catch(() => {});
  }
  // INV-8: si el bloque terminó después de los 15 minutos de uso, ya no empieza otro.
  if (s.inicioMs !== undefined && limiteAlcanzado(s.inicioMs, performance.now(), state.sesion?.limiteMinutos ?? 15)) {
    s.limiteAlcanzado = true;
    editSesion(s.id, (r) => (r.limite_15_min = true));
  }
  // Fase 2: la mitad de conceptos de cada ensayo (Protocolo 3.3, Catálogo 5.2).
  if (s.modo === 'fase2' && ficha.id === state.sesion?.fase2.actividad) {
    const mitad = new Map(state.items.filter((i) => i.actividad === ficha.id).map((i) => [i.codigo, i.mitad]));
    const delBloque = new Set(rows);
    log.edit((all) => all.filter((r) => delBloque.has(r)).forEach((r) => (r.mitad_fase2 = mitad.get(r.item) ?? null)));
  }
  const deLaSesion = log.rows().filter((r) => r.sesion_id === s.id);
  editSesion(s.id, (r) => Object.assign(r, { fin: new Date().toISOString(), ensayos: deLaSesion.length, ...frecuenciaSesion(deLaSesion) }));
  // Apoyo por ensayo: la columna `apoyo` del registro (el terapeuta, durante el bloque).
  if (nivelApoyo) {
    const delBloque = new Set(rows);
    log.edit((all) => all.filter((r) => delBloque.has(r)).forEach((r) => (r.apoyo = tocados.get(r.ensayo) ?? 'ninguno')));
  }
  // Una orden de malestar después de la última ventana (por ejemplo, al terminar el bloque) también es
  // señal: la envolvente decide la bajada, que vale para el bloque siguiente.
  adaptacion?.alTerminarBloque(rows);
  const byCode = new Map(trials.map((t) => [t.codigo, t]));
  for (const r of rows) if (byCode.get(r.item).clave) usados.add(byCode.get(r.item).clave);
  // Para el resumen de ACT-07: ensayos en que la regla cambió respecto al anterior.
  const cambio = (r) => Boolean(byCode.get(r.item).cambio);
  const delBloque = new Set(rows);
  const previas = deLaSesion.filter((r) => !delBloque.has(r));
  return { rows, cortado, terminarSesion: Boolean(s.terminarSesion), last: { rows, ficha, banda, modalidad, bloque: s.bloque, lineas: lineasDelBloque(rows, ficha, pantalla, byCode, { cambio, previas }) } };
}

// Control del adulto en una esquina: el primer toque lo arma y el segundo, antes de 3 s, lo ejecuta.
function twoTaps(button, action, ms = 3000) {
  let armedAt = -Infinity;
  button.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const now = performance.now();
    if (now - armedAt < ms) {
      armedAt = -Infinity;
      button.classList.remove('armado');
      action();
      return;
    }
    armedAt = now;
    button.classList.add('armado');
    setTimeout(() => {
      if (performance.now() - armedAt >= ms) button.classList.remove('armado');
    }, ms);
  });
}

// Menú del terapeuta (H2.4): se abre con una pulsación prolongada en la esquina y pausa la sesión.
// enReferencia: la pausa llegó durante la referencia motora, antes de cualquier bloque.
// ficha: la del bloque en curso (para fijar su banda); sin ella, el menú no ofrece la banda.
// Devuelve { accion: 'continuar' | 'terminar', alcance: 'bloque' | 'sesion', motivo, nota, guiada_ms }.
function abrirMenu(wrap, { s, ficha = null, enReferencia = false, enRutina = false, ensayo = null, aviso = '' }) {
  return new Promise((resolve) => {
    const cfg = state.sesion;
    // Con envolvente (sesiones con niño), la banda, la adaptación y la pila de cambios (de la regla y
    // del terapeuta) son las suyas; «Anular el último cambio» revierte el último, sea cual sea.
    const env = s.envolvente;
    const bandaActual = ficha ? (env?.estado.bandas[ficha.id] ?? s.bandaFijada?.[ficha.id] ?? s.bandaActual ?? null) : null;
    const menu = crearMenu({ modo: s.modo ?? null, config: cfg, actividad: ficha?.id, banda: bandaActual, adaptacion: env ? env.estado.adaptacion : (s.adaptacion ?? Boolean(cfg?.modos?.[s.modo]?.adaptacion)), cambios: env ? env.estado.cambios : (s.cambiosBanda ?? []) });
    const usoMs = s.inicioMs !== undefined ? performance.now() - s.inicioMs : null;
    // Cada orden queda en ordenes_terapeuta con su hora y el estado de la sesión en ese momento.
    // Ensayos válidos de la actividad en la sesión en el momento de la orden (para INV-4 y la reproducción).
    const validosAhora = () => (ficha ? log.rows().filter((r) => r.sesion_id === s.id && r.actividad === ficha.id && utilizable(r)).length : 0);
    const registrar = (orden) =>
      editSesion(s.id, (r) => {
        r.ordenes_terapeuta = [
          ...(r.ordenes_terapeuta ?? []),
          ordenRegistro(orden, {
            hora: new Date().toISOString(),
            ms: s.inicioMs !== undefined ? performance.now() - s.inicioMs : null,
            bloque: enReferencia ? 0 : enRutina ? null : s.bloque,
            ensayo,
            modo: s.modo ?? null,
            banda: menu.estado.banda,
            adaptacion: menu.estado.adaptacion,
            // Para reproducir la sesión (Arquitectura 10.2): cuántas decisiones de la regla había.
            propuestas_previas: (r.adaptacion_propuestas ?? []).length,
            ensayos_validos: validosAhora(),
            actividad: ficha?.id ?? null,
          }),
        ];
        const o = r.ordenes_terapeuta.at(-1);
        auditar('orden', { sesion_id: s.id, accion: o.accion, detalle: o.detalle, bloqueada: o.bloqueada, bloque: o.bloque, ensayo: o.ensayo, propuestas_previas: o.propuestas_previas });
      });
    registrar({ accion: 'pausar' });
    const minutos = (ms) => `${Math.floor(ms / 60000)} min ${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')} s`;
    const limite = usoMs !== null && limiteAlcanzado(0, usoMs, cfg?.limiteMinutos ?? 15);
    if (limite) s.limiteAlcanzado = true;
    const capa = document.createElement('div');
    capa.className = 'capa';
    capa.innerHTML = `
      <div class="adulto">
        ${tituloHTML('Menú del terapeuta', 'La sesión está en pausa.')}
        <div class="panel">
          ${menuHTML({
            donde: enReferencia ? 'referencia' : enRutina ? 'rutina' : 'bloque',
            bandas: ficha && !enReferencia ? ficha.bandas.map((b) => b.id) : [],
            banda: menu.estado.banda,
            adaptacion: menu.estado.adaptacion,
            hayCambios: menu.estado.cambios.length > 0,
            bandaFija: Boolean(bloqueoDe('fijar_banda', s.modo ?? null, cfg)),
            uso: usoMs !== null ? minutos(usoMs) : '',
            progreso: !enReferencia && !enRutina && s.progresoBloque && ensayo ? progresoDelBloque({ ...s.progresoBloque, ensayo }) : '',
            aviso: [aviso, limite ? LIMITE_MSG : ''].filter(Boolean).join(' '),
          })}
          <label for="volumen-pausa">Volumen de la voz <output data-volumen-valor>${volumen()} %</output>
            <input type="range" id="volumen-pausa" min="0" max="100" value="${volumen()}" data-volumen>
          </label>
          <label>Nota (opcional)
            <input name="nota" maxlength="80" autocomplete="off">
            <span class="ayuda">Sin nombres ni datos personales.</span>
          </label>
          ${state.pausa && !enReferencia && pausaGuiadaPermitida({ sesion: s, ficha, estudio: enEstudio() }) ? pausaOpcionesHTML(true) : ''}
        </div>
      </div>`;
    bindVolumen(capa);
    // La pausa guiada corre encima del menú y, al terminar, regresa a él.
    let guiada = 0;
    capa.querySelector('[data-guiada]')?.addEventListener('click', async () => {
      capa.hidden = true;
      const { duracion_ms } = await pausaGuiada(wrap, { ...opcionesDePausa(capa), icono: ICONO_ADULTO, dosToques: twoTaps });
      guiada += duracion_ms;
      capa.hidden = false;
      capa.querySelector('[data-guiada-estado]').textContent = `La pausa guiada duró ${Math.round(duracion_ms / 1000)} s.`;
    });
    const mensaje = capa.querySelector('[data-menu-mensaje]');
    const atender = (res) => {
      if (res.orden) registrar(res.orden);
      // La envolvente recibe las órdenes que el menú no bloqueó (INV-5: fijar la banda o desactivar la
      // adaptación detiene los cambios automáticos; el episodio de desregulación cuenta para INV-2).
      if (env && res.orden && !res.orden.bloqueada) env.terapeuta({ ...res.orden, ensayosValidos: validosAhora() });
      // Lo que el menú cambió queda en la sesión: banda fijada, pila de cambios y adaptación.
      s.adaptacion = menu.estado.adaptacion;
      s.cambiosBanda = menu.estado.cambios;
      if (ficha && menu.estado.banda && menu.estado.banda !== bandaActual) {
        s.bandaFijada = { ...(s.bandaFijada ?? {}), [ficha.id]: menu.estado.banda };
        state.form.banda = menu.estado.banda; // el siguiente bloque suelto empieza en esa banda
      }
      const anular = capa.querySelector('[data-menu=anular]');
      if (anular) anular.disabled = menu.estado.cambios.length === 0;
      const adaptacion = capa.querySelector('[data-menu=adaptacion]');
      if (adaptacion) adaptacion.textContent = menu.estado.adaptacion ? 'Desactivar la adaptación' : 'Reactivar la adaptación';
      mensaje.textContent = res.mensaje ?? '';
      if (res.cerrar) {
        capa.remove();
        resolve({ ...res.cerrar, nota: capa.querySelector('[name=nota]').value.trim(), guiada_ms: guiada });
      }
    };
    for (const b of capa.querySelectorAll('[data-menu]')) b.onclick = () => atender(menu.tocar(b.dataset.menu));
    for (const r of capa.querySelectorAll('[name=menu-motivo]')) r.onchange = () => atender(menu.tocar('motivo', r.value));
    for (const r of capa.querySelectorAll('[name=menu-banda]')) r.onchange = () => atender(menu.tocar('banda', r.value));
    wrap.append(capa);
  });
}

// ---------- Pausa guiada (ACT-17) ----------

// Duración y ritmo de la pausa. En el panel de pausa van plegadas, para no distraer.
function pausaOpcionesHTML(plegada) {
  const p = state.pausa;
  const minutos = (s) => (s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : s === 60 ? '1 minuto' : `${s / 60} minutos`);
  const cuerpo = `
    <p class="ayuda">La decide el terapeuta y el niño puede rechazarla. Para detenerla, toca dos veces el botón de la esquina.</p>
    <fieldset class="chips">
      <legend>Duración</legend>
      ${p.duracionesS.map((s, i) => chipHTML('guiada-duracion', s, minutos(s), i === 0)).join('')}
    </fieldset>
    <fieldset class="chips">
      <legend>Ritmo del globo</legend>
      ${p.ritmos.map((r, i) => chipHTML('guiada-ritmo', r.id, `${r.nombre}: ${r.inflarMs / 1000} s y ${r.desinflarMs / 1000} s`, i === 0)).join('')}
    </fieldset>
    <div class="acciones"><button type="button" data-guiada>Empezar la pausa guiada</button></div>
    <p class="meta" role="status" data-guiada-estado></p>`;
  return plegada ? `<details class="pausa-opciones"><summary>Pausa guiada con el globo</summary>${cuerpo}</details>` : cuerpo;
}

function opcionesDePausa(root) {
  const valor = (name) => root.querySelector(`[name=${name}]:checked`).value;
  return { duracionS: Number(valor('guiada-duracion')), ritmo: state.pausa.ritmos.find((r) => r.id === valor('guiada-ritmo')) };
}

// Página #pausa: la pausa guiada fuera de un bloque. Solo se abre en una sesión en modo experto
// y queda anotada en ella.
function renderPausa(msg = '') {
  const p = state.pausa;
  const permitida = pausaGuiadaPermitida({ sesion: state.session, estudio: enEstudio() });
  const lista = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  app.innerHTML = `
    <div class="adulto">
      ${navHTML('pausa')}
      ${tituloHTML('Pausa guiada', esc(p.objetivo))}
      <div class="panel">
        <p>${esc(p.mecanica)}</p>
        ${
          permitida
            ? `${pausaOpcionesHTML(false).replace('data-guiada>', 'data-guiada class="primario">')}
        <p class="meta">Queda anotada en la sesión ${esc(state.session.id)}: solo que ocurrió y cuánto duró. ${esc(msg)}</p>`
            : `<p class="aviso" role="status">${esc(PAUSA_SOLO_EXPERTO)}</p>`
        }
      </div>
      <section class="panel ficha">
        <h2>${esc(p.id)} ${esc(p.nombre)}, ${esc(p.estado)}</h2>
        <dl>
          <dt>Paradigma</dt><dd>${esc(p.paradigma)}</dd>
          <dt>Evidencia</dt><dd>${esc(p.evidencia)}</dd>
          <dt>Condiciones de uso</dt><dd>${lista(p.contraindicaciones)}</dd>
          <dt>Lecturas no permitidas</dt><dd>${lista(p.lecturasNoPermitidas.map((l) => `«${l}»`))}</dd>
          <dt>Registro</dt><dd>${esc(p.registro)}</dd>
        </dl>
        <p class="ayuda">${esc(p.notaPrototipo)}</p>
      </section>
    </div>`;
  if (!permitida) return;
  app.querySelector('[data-guiada]').onclick = async () => {
    const opciones = opcionesDePausa(app);
    app.innerHTML = '<div class="nino"></div>';
    state.running = true;
    const wake = navigator.wakeLock ? await navigator.wakeLock.request('screen').catch(() => null) : null;
    const { duracion_ms, completa } = await pausaGuiada(app.firstElementChild, { ...opciones, icono: ICONO_ADULTO, dosToques: twoTaps });
    state.running = false;
    wake?.release().catch(() => {});
    const s = state.session;
    editSesion(s.id, (r) => r.pausas.push({ bloque: s.bloque, ensayo: null, duracion_ms, pausa_guiada_ms: duracion_ms }));
    renderPausa(`La última pausa duró ${Math.round(duracion_ms / 1000)} s${completa ? '' : ' y se detuvo antes de tiempo'}.`);
  };
}

// ---------- Fin de bloque ----------

// Igual para todos los niños, sin importar el desempeño.
// Hallazgo de la revisión (DISP-23): al terminar el bloque, el acceso del adulto era el «⋯» tenue de la
// esquina y no se encontraba. Ahora es un botón con texto, abajo; sigue pidiendo dos toques para que un
// toque del niño no lo abra.
function renderFin() {
  app.innerHTML = `
    <div class="nino fin">
      <img class="terminar" alt="" src="${PICTO_FIN}">
      ${emblemaDeTema(temaPorId(state.temas, state.session?.tema ?? state.ultimaSesion?.s?.tema))}
      <button type="button" class="adulto-fin" id="adulto" aria-label="Para el adulto: tocar dos veces para ver el resumen">${ICONO_ADULTO}<span>Para el adulto · tocar 2 veces</span></button>
    </div>`;
  twoTaps(app.querySelector('#adulto'), renderResumen);
}

// Cierre de la sesión con un niño (H2.6): cada bloque con su resumen y su nivel de apoyo, y los
// registros del terapeuta en la misma pantalla. También se abre desde «Sesiones» para completar
// los registros de una sesión que quedó incompleta (entonces sin el resumen de cada bloque).
function renderResumenSesion() {
  const { s, resultados } = state.ultimaSesion;
  renderRegistros(s.id, { resultados, modo: s.modo });
}

function renderRegistros(id, { resultados = null, modo = null, volver = 'inicio' } = {}) {
  const fila = () => sesiones.rows().find((r) => r.sesion_id === id);
  const f = fila();
  if (!f) return renderInicio('La sesión ya no está en el registro de este dispositivo.');
  cerrarVentanas(); // se llega también desde el panel de la sesión
  fijarEnPanel(false);
  scrollTo(0, 0);
  modo = modo ?? f.modo_fase;
  const fase3 = Boolean(state.sesion?.modos?.[modo]?.registroDecisiones);
  const marcados = episodiosMarcados(f.ordenes_terapeuta ?? []);
  const actividades = [...new Set((f.plan_sesion ?? []).map((b) => b.actividad))];
  const bandas = [...new Set(actividades.flatMap((a) => state.fichas[a]?.bandas.map((b) => b.id) ?? []))];
  // Familiarización (decisión R6): al cerrar, el terapeuta confirma la banda inicial de la fase 1 que
  // propone la escalera (la última aprobada) o la cambia con un motivo.
  const bandaInicial = (state.sesion?.modos?.[modo]?.escalera?.actividades ?? [])
    .filter((a) => state.fichas[a])
    .map((a) => {
      const bs = state.fichas[a].bandas.map((b) => b.id);
      const propuesta = f.banda_inicial_propuesta?.[a] ?? bs[0];
      return { id: a, nombre: state.fichas[a].nombre, bandas: bs, propuesta, actual: f.banda_inicial_fase1?.[a] ?? propuesta, motivo: f.banda_inicial_cambios?.find((c) => c.actividad === a)?.motivo ?? '', escalera: (f.escalera_familiarizacion ?? []).filter((x) => x.actividad === a) };
    });
  // Sin los resultados en memoria (desde «Sesiones»), los bloques salen del registro de ensayos.
  const bloques =
    resultados ??
    [...new Map(log.rows().filter((r) => r.sesion_id === id).map((r) => [r.bloque, r])).values()].map((r) => ({
      bloque: r.bloque, ficha: state.fichas[r.actividad] ?? { id: r.actividad, nombre: '' }, banda: r.banda, modalidad: r.modalidad, lineas: [],
    }));
  const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);
  // Decisión R16 (Protocolo 3.1): fuera de la fase 3 el terapeuta no ve aciertos, omisiones ni tiempos.
  const conIndicadores = muestraIndicadores(modo, state.sesion);
  // Ficha de calidad del dato (tanda 11, idea 1): modo clínico, fuera de las sesiones de estudio.
  const previas = f.codigo_nino ? [...new Set(ensayosHistoricos().filter((r) => r.codigo_nino === f.codigo_nino && r.sesion_id !== id).map((r) => r.sesion_id))].map((sid) => ensayosHistoricos().filter((r) => r.sesion_id === sid)) : [];
  // De las sesiones que ya salieron con recibo quedan sus medidas (src/historia.js).
  const previasResumidas = f.codigo_nino ? medidasPrevias({ resumenes: resumenes.rows(), codigo: f.codigo_nino, hoy: id }) : [];
  const ficha = resultados && !enEstudio() && state.plantillasClinico ? fichaHTML(fichaDeCalidad(exportados().filter((r) => r.sesion_id === id), previas, { desempeno: conIndicadores, medidasPrevias: previasResumidas }), state.plantillasClinico, esc) : '';
  app.innerHTML = `
    <div class="adulto nb-dos cierre-sesion">
      ${marcaHTML()}
      ${campoDeCierre(f.codigo_nino, id)}
      ${tituloHTML(resultados ? 'Resumen de la sesión' : 'Registros de la sesión', [MODO_NOMBRE[modo] ?? modo, `sesión ${id}`].filter(Boolean).map(esc).join(', '))}
      ${bloques
        .map(
          (b) => `
        <section class="panel cierre-bloque">
          <h2>${esc(b.ficha.nombre)}</h2>
          <p class="meta">Bloque ${b.bloque}, banda ${esc(b.banda)}, ${MODALIDAD_LLANA[b.modalidad] ?? esc(b.modalidad)}</p>
          ${conIndicadores && b.lineas.length ? `<ul class="resumen">${b.lineas.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
          <fieldset class="chips">
            <legend>Nivel de apoyo en este bloque</legend>
            ${NIVELES_APOYO.map((n) => chipHTML(`apoyo-${b.bloque}`, n, mayuscula(n), fila()?.nivel_apoyo.find((x) => x.bloque === b.bloque)?.nivel === n)).join('')}
          </fieldset>
        </section>`,
        )
        .join('') || '<div class="panel"><p>La sesión terminó antes del primer bloque.</p></div>'}
      ${resultados && conIndicadores ? '<p class="ayuda">El resumen describe lo registrado. No es un puntaje ni una interpretación clínica.</p>' : ''}
      ${resultados && !conIndicadores ? `<p class="ayuda" data-sin-indicadores>En este modo de fase no se muestran aciertos, omisiones ni tiempos de respuesta (Protocolo 3.1: el terapeuta ve los indicadores solo en la fase 3). Quedan en el registro.</p>` : ''}
      ${ficha}
      ${f.codigo_nino && !enEstudio() ? contextoSesionHTML(contextosDeSesion(leerAprendizaje(almacen.storage, f.codigo_nino).registros).get(id) ?? null) : ''}
      <h2 class="registros-titulo">Registros del terapeuta</h2>
      ${registrosHTML({ marcados, fase3, actividades, bandas, previo: f.registros_hora ? f : {}, bandaInicial, avisoInclusion: Boolean(f.aviso_inclusion) })}
    </div>`;
  for (const r of app.querySelectorAll('[name^=apoyo-]')) {
    const bloque = Number(r.name.slice(6));
    r.onchange = () => editSesion(id, (x) => (x.nivel_apoyo = [...x.nivel_apoyo.filter((n) => n.bloque !== bloque), { bloque, nivel: r.value }]));
  }
  // Lote 3.5: el contexto de la sesión se guarda al elegir, aparte de los registros obligatorios.
  enlazarContextoSesion(app, (campos) => {
    const r = guardarContextoSesion(almacen.storage, { codigo: f.codigo_nino, sesion: id, persona: almacen.persona?.id ?? null, ...campos });
    auditar('contexto_sesion', { sesion: id, campos: Object.keys(campos) });
    return r;
  });
  const form = app.querySelector('#registros');
  const msg = form.querySelector('#registros-msg');
  form.querySelector('#agregar-evento').onclick = () => {
    const n = form.querySelectorAll('[data-evento]').length;
    form.querySelector('#eventos').insertAdjacentHTML('beforeend', eventoHTML(n, { actividades, bandas }));
    form.querySelector(`[name="ev-hora-${n}"]`).focus();
  };
  // Al salir se cierra la sesión (si era la de esta pantalla) y fuera_de_tarea queda definitivo.
  const salir = () => {
    if (state.session?.id === id) cerrarSesion();
    if (volver === 'sesiones') route();
    else renderInicio();
  };
  // Con los registros completos, la nota ya puede escribirse entera.
  const conNota = () => {
    if (state.session?.id === id) cerrarSesion();
    mostrarNota(id, salir);
  };
  const guardar = (completos) => {
    const reg = leerRegistros(datosDelFormulario(form), { marcados, fase3, bandaInicial });
    if (completos) {
      const f = faltantes(reg, { fase3, bandaInicial });
      if (f.length) {
        msg.textContent = f.join(' ');
        return;
      }
    }
    editSesion(id, (x) => Object.assign(x, filaRegistros(reg, { completos, hora: new Date().toISOString() })));
    // La banda inicial elegida queda en el padrón: es la banda fija de la fase 1 y del cierre.
    const elegidas = Object.entries(reg.banda_inicial_fase1 ?? {}).filter(([, b]) => b);
    if (elegidas.length)
      ninos.edit((rows) => {
        const n = rows.find((x) => x.codigo === f.codigo_nino);
        if (n) for (const [a, b] of elegidas) n.bandas = fijarBanda(n.bandas, state.fichas[a], b);
      });
    if (completos) conNota();
    else salir();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    guardar(true);
  };
  form.querySelector('#despues').onclick = () => guardar(false);
}

// Decisión P11 (1 dic 2026; revisión integral INN-01): se mantiene el veto del terapeuta (Documento
// rector; Arquitectura 3.3), y el cambio de banda que hizo la regla en el bloque se le muestra al
// terminarlo, con «Anular» a un toque. La orden queda en ordenes_terapeuta y pasa por la envolvente,
// como desde el menú.
const cambiosDelBloque = (s) =>
  (sesiones.rows().find((r) => r.sesion_id === s.id)?.adaptacion_propuestas ?? []).filter((p) => p.bloque === s.bloque && p.ejecutada && p.banda_propuesta !== p.banda_actual);

function anularDesdeResumen(s, ficha) {
  const env = s.envolvente;
  const cfg = state.sesion;
  const bandaActual = env?.estado.bandas[ficha.id] ?? s.bandaFijada?.[ficha.id] ?? null;
  const menu = crearMenu({ modo: s.modo ?? null, config: cfg, actividad: ficha.id, banda: bandaActual, adaptacion: env ? env.estado.adaptacion : Boolean(s.adaptacion), cambios: env ? env.estado.cambios : (s.cambiosBanda ?? []) });
  const res = menu.tocar('anular');
  const validos = log.rows().filter((r) => r.sesion_id === s.id && r.actividad === ficha.id && utilizable(r)).length;
  if (res.orden) {
    editSesion(s.id, (r) => {
      r.ordenes_terapeuta = [
        ...(r.ordenes_terapeuta ?? []),
        ordenRegistro(res.orden, {
          hora: new Date().toISOString(),
          ms: s.inicioMs !== undefined ? performance.now() - s.inicioMs : null,
          bloque: s.bloque,
          ensayo: null,
          modo: s.modo ?? null,
          banda: menu.estado.banda,
          adaptacion: menu.estado.adaptacion,
          propuestas_previas: (r.adaptacion_propuestas ?? []).length,
          ensayos_validos: validos,
          actividad: ficha.id,
        }),
      ];
      const o = r.ordenes_terapeuta.at(-1);
      auditar('orden', { sesion_id: s.id, accion: o.accion, detalle: o.detalle, bloqueada: o.bloqueada, bloque: o.bloque, ensayo: o.ensayo, propuestas_previas: o.propuestas_previas });
    });
    if (env && !res.orden.bloqueada) env.terapeuta({ ...res.orden, ensayosValidos: validos });
  }
  s.cambiosBanda = menu.estado.cambios;
  if (menu.estado.banda && menu.estado.banda !== bandaActual) {
    s.bandaFijada = { ...(s.bandaFijada ?? {}), [ficha.id]: menu.estado.banda };
    state.form.banda = menu.estado.banda;
  }
  return res.mensaje ?? '';
}

function renderResumen(mensajeAnular = '') {
  const { ficha, banda, modalidad, lineas } = state.last;
  const s = state.session;
  const cambios = muestraIndicadores(s.modo, state.sesion) ? cambiosDelBloque(s) : [];
  const ultimo = cambios.at(-1);
  const yaAnulado = (sesiones.rows().find((r) => r.sesion_id === s.id)?.ordenes_terapeuta ?? []).some((o) => o.accion === 'anular_cambio_banda' && o.bloque === s.bloque && !o.bloqueada);
  const nivel = sesiones.rows().find((r) => r.sesion_id === s.id)?.nivel_apoyo.find((n) => n.bloque === s.bloque)?.nivel;
  const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);
  // Decisión R16 (Protocolo 3.1): fuera de la fase 3 el terapeuta no ve aciertos, omisiones ni tiempos.
  const conIndicadores = muestraIndicadores(s.modo, state.sesion);
  app.innerHTML = `
    <div class="adulto nb-dos">
      ${marcaHTML()}
      ${campoDeCierre(sesiones.rows().find((r) => r.sesion_id === s.id)?.codigo_nino ?? null, s.id)}
      ${tituloHTML('Resumen del bloque', `${esc(ficha.id)} ${esc(ficha.nombre)}, banda ${esc(banda)}, modalidad ${esc(modalidad)}, sesión ${esc(s.id)}, bloque ${s.bloque}`)}
      <div class="panel">
        ${
          ultimo && !yaAnulado
            ? `<div class="aviso cambio-banda" role="status" data-cambio-banda><p>La plataforma cambió la banda de ${esc(ultimo.actividad)} de ${esc(ultimo.banda_actual)} a ${esc(ultimo.banda_propuesta)} en este bloque (${esc(ultimo.regla ?? 'regla de adaptación')}). El siguiente bloque empieza en ${esc(ultimo.banda_propuesta)}.</p>
                <div class="acciones"><button type="button" data-anular-cambio>Anular el cambio: volver a ${esc(ultimo.banda_actual)}</button></div></div>`
            : ''
        }
        ${mensajeAnular ? `<p class="meta" role="status" data-anular-mensaje>${esc(mensajeAnular)}</p>` : ''}
        <ul class="resumen">${lineas.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
        <p class="ayuda">Describe lo registrado en este bloque. No es un puntaje ni una interpretación clínica.</p>
        <details class="no-concluir">
          <summary>Qué no se puede concluir de este bloque</summary>
          <ul>${ficha.lecturasNoPermitidas.map((l) => `<li>«${esc(l)}»</li>`).join('')}</ul>
        </details>
        <fieldset class="chips">
          <legend>Nivel de apoyo en este bloque</legend>
          ${NIVELES_APOYO.map((n) => chipHTML('apoyo', n, mayuscula(n), nivel === n)).join('')}
        </fieldset>
        <div class="acciones">
          ${s.terminarSesion || s.limiteAlcanzado ? '' : '<button type="button" class="primario" id="otro">Otro bloque</button>'}
          <button type="button" id="cerrar">Terminar sesión</button>
        </div>
      </div>
      ${registroHTML()}
    </div>`;
  for (const r of app.querySelectorAll('[name=apoyo]')) {
    r.onchange = () =>
      editSesion(s.id, (fila) => {
        fila.nivel_apoyo = [...fila.nivel_apoyo.filter((n) => n.bloque !== s.bloque), { bloque: s.bloque, nivel: r.value }];
      });
  }
  if (s.terminarSesion || s.limiteAlcanzado) app.querySelector('.panel .acciones').insertAdjacentHTML('beforebegin', `<p class="aviso">${esc(s.terminarSesion ? 'La sesión se terminó desde el menú del terapeuta.' : LIMITE_MSG)}</p>`);
  app.querySelector('#otro')?.addEventListener('click', () => renderInicio());
  app.querySelector('[data-anular-cambio]')?.addEventListener('click', () => renderResumen(anularDesdeResumen(s, ficha)));
  app.querySelector('#cerrar').onclick = () => {
    cerrarSesion();
    renderInicio();
  };
  bindRegistro(app, () => renderResumen());
}

init();
