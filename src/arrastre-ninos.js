// Los niños de lado a lado (v9). El dedo usa el desplazamiento propio del navegador con ajuste a cada columna;
// aquí solo se agrega lo que falta: arrastrar con el ratón, los botones y decir cuáles se ven.
import { movimientoReducido } from './diseno/movimiento.js';

// Qué columnas se ven: posición y ancho de la lista, y ancho de una columna.
export function cualesSeVen({ scrollLeft, clientWidth, columna, total }) {
  if (!(columna > 0) || !total) return { desde: 0, hasta: 0 };
  const caben = Math.max(1, Math.round(clientWidth / columna));
  const desde = Math.min(Math.round(scrollLeft / columna), Math.max(0, total - caben));
  return { desde: desde + 1, hasta: Math.min(total, desde + caben), caben };
}

export function enlazarArrastre(raiz, doc = globalThis.document) {
  const lista = raiz.querySelector('.nb-ninos[data-cuantos="muchos"]');
  const mando = raiz.querySelector('[data-mover-ninos]');
  if (!lista || !mando) return;
  const columnas = [...lista.children];
  const dice = mando.querySelector('[data-cuales]');
  const [antes, despues] = ['-1', '1'].map((k) => mando.querySelector(`[data-mover="${k}"]`));
  const estado = () => cualesSeVen({ scrollLeft: lista.scrollLeft, clientWidth: lista.clientWidth, columna: columnas[0]?.getBoundingClientRect().width, total: columnas.length });
  const decir = () => {
    const { desde, hasta } = estado();
    const t = `${desde} a ${hasta} de ${columnas.length}`;
    if (dice.textContent !== t) dice.textContent = t;
    // Si el botón con el foco se apaga, el foco pasa al otro.
    const foco = doc.activeElement;
    antes.disabled = desde <= 1;
    despues.disabled = hasta >= columnas.length;
    if (foco === antes && antes.disabled) despues.focus();
    if (foco === despues && despues.disabled) antes.focus();
  };
  const mover = (n) => {
    const { caben } = estado();
    lista.scrollBy({ left: n * caben * columnas[0].getBoundingClientRect().width, behavior: movimientoReducido(doc) ? 'auto' : 'smooth' });
  };
  antes.onclick = () => mover(-1);
  despues.onclick = () => mover(1);
  let espera = 0;
  lista.addEventListener('scroll', () => {
    clearTimeout(espera);
    espera = setTimeout(() => lista.isConnected && decir(), 90);
  }, { passive: true });
  // Ratón: se arrastra como con el dedo. Un arrastre no cuenta como toque en un niño.
  let x0 = null;
  let base = 0;
  let movio = false;
  lista.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    [x0, base, movio] = [e.clientX, lista.scrollLeft, false];
  });
  lista.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    if (!movio && Math.abs(e.clientX - x0) < 6) return;
    if (!movio) lista.setPointerCapture?.(e.pointerId);
    movio = true;
    lista.dataset.arrastrando = '';
    lista.scrollLeft = base - (e.clientX - x0);
  });
  const soltar = () => {
    if (x0 === null) return;
    x0 = null;
    delete lista.dataset.arrastrando;
  };
  for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) lista.addEventListener(fin, soltar);
  lista.addEventListener('click', (e) => {
    if (!movio) return;
    movio = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  decir();
}
