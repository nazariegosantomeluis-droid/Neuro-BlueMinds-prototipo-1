// «Busca o pregunta» (v9): un solo lugar para llegar a cualquier cosa escribiendo. Busca en la tableta, sin
// internet y sin guardar lo que se escribe. Entiende palabras parecidas («reporte» → Informe de avance) y los
// nombres de las versiones anteriores («Sugerencias» → Todas las propuestas), para quien ya los conoce. Es una
// ayuda, no el único camino: todo lo que encuentra está también en su sitio. Lógica pura y HTML.
import { esc } from './html.js';
import { partesDisponibles } from './perfil-nino.js';

export const normalizar = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();

// Otras palabras para lo mismo, por sección de la página del niño.
const PALABRAS = Object.freeze({
  asistente: 'asistente ia inteligencia artificial preguntar pregunta ayuda explicar',
  plan: 'metas meta plan objetivo habilidad trabajar criterio de logro aprobar plan',
  recomendaciones: 'sugerencias sugerencia recomendaciones recomendacion que sigue siguiente proxima oportunidades dificultad subir bajar nivel repaso',
  decisiones: 'decisiones decision acepte rechace registro de decisiones',
  historia: 'historial linea de tiempo cronologia expediente bitacora fechas que paso cuando',
  habilidades: 'perfil de aprendizaje lista de habilidades dominio dominios como va',
  mapa: 'mapa de habilidades mapa red grafo',
  resumen: 'perfil de aprendizaje detalle bandas precision',
  evolucion: 'avance por periodo evolucion comparar antes despues progreso cambio periodo fechas',
  clinico: 'comparar dos condiciones n de 1 segundo observador apoyo modo clinico concordancia',
  panel: 'avance panel graficas grafica tiempos tiempo de respuesta indicadores estadisticas velocidad',
  modelos: 'modelos calculos como se calcula algoritmo formula explicacion',
  familia: 'familia papas mama papa compartir resumen para la familia casa',
  informe: 'reporte informe constancia documento imprimir pdf escuela firmar descargar',
  consentimiento: 'consentimiento permiso permisos autorizacion firma video participacion suspender retirar',
  contexto: 'contexto comunicacion intereses gustos sensorial apoyos preferencias materiales pictogramas',
  generalizacion: 'lo uso en mi dia generalizacion casa aula calle observacion vida diaria',
});

// ninos: [{ codigo, nombre }]; actual: el código del niño abierto, que va primero. sesiones: [{ id, codigo,
// numero, fecha }]. actividades: [{ id, nombre }]. ajustes: filas de src/personas-pantalla.js
// [{ titulo, linea, href, claves }]. glosario: GLOSARIO de src/ayuda.js.
export function indiceDelBuscador({ ninos = [], actual = null, sesiones = [], actividades = [], ajustes = [], glosario = [], estudio = false } = {}) {
  const orden = [...ninos].sort((a, b) => Number(b.codigo === actual) - Number(a.codigo === actual));
  const nombre = new Map(ninos.map((n) => [n.codigo, n.nombre]));
  const secciones = partesDisponibles({ estudio }).flatMap((p) => p.secciones).filter((s) => s.id !== 'ruta');
  const x = (titulo, linea, href, claves = '', extra = {}) => ({ titulo, linea, href, buscar: normalizar(titulo), claves: normalizar(`${claves} ${linea}`), ...extra });
  return [
    ...orden.map((n) => x(n.nombre, 'Su página', `#perfil?nino=${encodeURIComponent(n.codigo)}`, 'niño paciente pagina', { codigo: n.codigo })),
    ...orden.filter((n) => n.sePuede !== false).map((n) => x('Preparar la sesión', n.nombre, `#inicio?ir=nueva-sesion&nino=${encodeURIComponent(n.codigo)}`, 'empezar iniciar nueva sesion comenzar trabajar', { codigo: n.codigo })),
    ...orden.flatMap((n) => secciones.map((s) => x(s.pestana && s.id !== 'habilidades' ? `${s.nombre}: ${s.pestana.toLowerCase()}` : s.nombre, n.nombre, s.href(n.codigo), PALABRAS[s.id] ?? '', { codigo: n.codigo }))),
    ...sesiones.map((s) => x(`Sesión ${s.numero}`, [nombre.get(s.codigo), s.fecha].filter(Boolean).join(', '), `#sesiones?sesion=${encodeURIComponent(s.id)}`, 'sesion nota certificado registros', { codigo: s.codigo })),
    ...actividades.map((a) => x(a.nombre, 'Actividad', `#galeria?actividad=${encodeURIComponent(a.id)}`, `${a.id} actividad ejercicio juego tarea ${a.claves ?? ''}`)),
    ...ajustes.map((a) => x(a.titulo, a.linea || 'Ajustes', a.href, `${a.claves ?? ''} ajustes configuracion`)),
    ...glosario.flatMap(([, terminos]) => terminos.map(([t, completo, texto]) => x(completo && t.length < 6 ? `${t}: ${completo}` : t, texto, '', completo, { termino: true }))),
  ];
}

// Cada palabra escrita tiene que aparecer. Pesa más el nombre que las palabras parecidas, y el principio de una
// palabra más que el medio. El niño abierto gana los empates.
export function buscar(indice, texto, { actual = null, maximo = 8 } = {}) {
  const ps = normalizar(texto).split(' ').filter(Boolean);
  if (!ps.length) return [];
  const empieza = (donde, p) => donde === p || donde.startsWith(p) || donde.includes(` ${p}`);
  const puntos = (e) => {
    let t = 0;
    for (const p of ps) {
      const v = empieza(e.buscar, p) ? 6 : empieza(e.claves, p) ? 3 : p.length > 3 && e.buscar.includes(p) ? 2 : 0;
      if (!v) return 0;
      t += v;
    }
    // Una palabra del glosario va después de los lugares, salvo que se haya escrito justo su abreviatura.
    if (e.termino) return e.buscar.split(' ')[0] === ps.join(' ') && ps[0].length < 4 ? 12 : 2;
    return t + (e.buscar === ps.join(' ') ? 6 : 0) + (actual && e.codigo === actual ? 2 : 0);
  };
  return indice
    .map((e, i) => ({ e, i, p: puntos(e) }))
    .filter((r) => r.p > 0)
    .sort((a, b) => b.p - a.p || a.i - b.i)
    .slice(0, maximo)
    .map((r) => r.e);
}

export function resultadosHTML(xs, texto) {
  if (!normalizar(texto)) return '';
  if (!xs.length) return `<p class="nb-vacio"><strong>No encontré «${esc(String(texto).trim())}».</strong> Prueba con otra palabra: el nombre del niño, una actividad o lo que quieres hacer.</p>`;
  return `<ul class="nb-filas" data-encontrados>${xs
    .map((e) =>
      e.termino
        ? `<li class="nb-fila nb-termino"><span class="nb-fila-texto"><strong>${esc(e.titulo)}</strong><span>${esc(e.linea)}</span></span></li>`
        : `<li><a class="nb-fila" href="${esc(e.href)}" data-cerrar-asistente><span class="nb-fila-texto"><strong>${esc(e.titulo)}</strong><span>${esc(e.linea)}</span></span></a></li>`,
    )
    .join('')}</ul>`;
}

// preguntasHTML: lo que se ve antes de escribir (src/ia/asistente-lateral.js), ya escapado.
export const buscadorHTML = ({ preguntasHTML = '' } = {}) => `
  <form class="nb-buscador-caja" role="search" data-buscador>
    <label><span class="visualmente-oculto">Busca o pregunta</span><input type="search" name="q" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="Busca o pregunta" data-buscar autofocus></label>
    <button type="button" class="nb-lateral-cerrar" data-cerrar-asistente aria-label="Cerrar el buscador">Cerrar</button>
  </form>
  <p class="visualmente-oculto" role="status" data-buscar-cuenta></p>
  <div data-resultados></div>
  <div data-antes-de-escribir>
    ${preguntasHTML}
    <ul class="nb-filas nb-buscador-fijos">
      <li><a class="nb-fila" href="#ayuda" data-ayuda-enlace data-cerrar-asistente><span class="nb-fila-texto"><strong>Ayuda</strong><span>Cómo es una sesión y qué significa cada palabra</span></span></a></li>
      <li><a class="nb-fila" href="#sesiones" data-cerrar-asistente><span class="nb-fila-texto"><strong>Todas las sesiones</strong><span>De todos los niños, en esta tableta</span></span></a></li>
    </ul>
  </div>`;

// Mientras se escribe cambian los resultados; «Ir» o Enter abre el primero.
export function enlazarBuscador(d, { indice, actual = null, ir }) {
  const campo = d.querySelector('[data-buscar]');
  const caja = d.querySelector('[data-resultados]');
  const antes = d.querySelector('[data-antes-de-escribir]');
  const cuenta = d.querySelector('[data-buscar-cuenta]');
  campo.addEventListener('input', () => {
    const xs = buscar(indice, campo.value, { actual });
    const hay = Boolean(normalizar(campo.value));
    caja.innerHTML = resultadosHTML(xs, campo.value);
    antes.hidden = hay && xs.length > 0;
    cuenta.textContent = !hay ? '' : xs.length ? `${xs.length} ${xs.length === 1 ? 'resultado' : 'resultados'}` : 'Sin resultados';
  });
  d.querySelector('[data-buscador]').addEventListener('submit', (e) => {
    e.preventDefault();
    const primero = caja.querySelector('a[href]');
    if (primero) ir(primero.getAttribute('href'));
  });
}
