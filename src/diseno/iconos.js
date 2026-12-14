// Iconos del sistema de diseño (etapa 8). Trazos de 1.75 px en una rejilla de 24, currentColor, sin
// emojis. Siempre decorativos (aria-hidden): el texto del control dice lo que hace.
const svg = (cuerpo, clase = '') => `<svg viewBox="0 0 24 24" class="nb-icono ${clase}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${cuerpo}</svg>`;

export const ICONOS = Object.freeze({
  mapa: svg('<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="17" r="2.5"/><path d="M8.3 8.2 10.6 15M15.8 7.6 13.4 15M8.5 7h7"/>'),
  evolucion: svg('<path d="M3 20h18"/><path d="M4 16l5-5 4 3 7-8"/><path d="M16 6h4v4"/>'),
  oportunidad: svg('<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
  plan: svg('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  biblioteca: svg('<path d="M4 5h4v15H4zM10 5h4v15h-4z"/><path d="m16 6 3.5-1 3 14.5-3.5 1z"/>'),
  ia: svg('<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/>'),
  informe: svg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'),
  acercar: svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3M11 8v6M8 11h6"/>'),
  alejar: svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3M8 11h6"/>'),
  centrar: svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="2.5"/>'),
  cerrar: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  lista: svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
  vacio: svg('<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/><path d="M12 8v5M12 16v.01"/>'),
  candado: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  cubo: svg('<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M12 12 20 7.5M12 12 4 7.5M12 12v9"/>'),
  recurso: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m21 16-5-5-8 8"/>'),
});

export const icono = (nombre) => ICONOS[nombre] ?? '';
