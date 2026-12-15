// Preparación para usarse sin conexión (lote L2, etapa 3). Lógica de interfaz mínima, sin animación.
// El service worker (sw.js) avisa cuántos archivos lleva guardados en la primera instalación; aquí se
// muestra ese avance real («120 de 490 archivos») y, al final, que ya se puede usar sin conexión.
// Nunca se inventa un porcentaje: si no llega ningún aviso, no se muestra nada.
export const AVISO_LISTO_MS = 6000;

export function textoPreparacion(m) {
  if (m?.tipo === 'sw-progreso' && Number.isInteger(m.guardados) && Number.isInteger(m.total) && m.total > 0) {
    return `Preparando el uso sin conexión: ${m.guardados} de ${m.total} archivos.`;
  }
  if (m?.tipo === 'sw-listo') return 'Listo: AutiPal ya funciona sin conexión en esta tableta.';
  return null;
}

// El contenedor es una región que se anuncia (role=status). Para que un lector de pantalla no repita el
// avance cada 25 archivos, solo se anuncian el inicio y el final: la cuenta va en un elemento con
// aria-live="off" y, mientras se prepara, solo se actualizan sus números.
export function mostrarPreparacion(el, m, { reloj = globalThis.setTimeout } = {}) {
  const texto = textoPreparacion(m);
  if (!el || !texto) return false;
  el.hidden = false;
  if (m.tipo === 'sw-progreso') {
    const cuenta = `${m.guardados} de ${m.total} archivos`;
    if (el.dataset.estado === 'preparando' && el.querySelector) {
      const c = el.querySelector('[data-cuenta]');
      const b = el.querySelector('progress');
      if (c && b) {
        c.textContent = cuenta;
        b.max = m.total;
        b.value = m.guardados;
        return true;
      }
    }
    el.dataset.estado = 'preparando';
    el.innerHTML = `<span>Preparando el uso sin conexión.</span><span aria-live="off" data-cuenta>${cuenta}</span><progress max="${m.total}" value="${m.guardados}" aria-label="Archivos guardados para usarse sin conexión"></progress>`;
    return true;
  }
  el.dataset.estado = 'listo';
  el.innerHTML = `<span>${texto}</span>`;
  reloj(() => { el.hidden = true; }, AVISO_LISTO_MS);
  return true;
}
