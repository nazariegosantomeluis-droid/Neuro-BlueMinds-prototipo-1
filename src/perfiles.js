// Perfiles de entrada (etapa 3, lote L3; docs/propuesta/propuesta.md, A.3). Lógica pura, sin DOM.
//
// Dos perfiles al entrar: «Terapeuta» (roles administrador y terapeuta) y «Familia» (rol familia,
// ligado a UN código de niño). La familia solo ve el espacio de su niño: nunca otros niños, nunca la
// pantalla del niño, los modelos, las recomendaciones ni los ajustes de la tableta.
//
// Límite honesto (decisión E2-06): en una tableta compartida la separación es de interfaz y de
// auditoría. Que la familia no pueda descifrar datos de otros niños ni con herramientas de desarrollo
// exige una llave por niño (lote L3b, pendiente de su propia revisión de seguridad).

export const PERFILES = Object.freeze({
  terapeuta: Object.freeze({ nombre: 'Terapeuta', roles: Object.freeze(['administrador', 'terapeuta']), descripcion: 'Inscribe a los niños, prepara y dirige las sesiones, y revisa los datos y los modelos.' }),
  familia: Object.freeze({ nombre: 'Familia', roles: Object.freeze(['familia']), descripcion: 'Ve cuándo trabajó su niño y lo que el terapeuta le comparte. Nada más de la tableta.' }),
});

// Rutas que puede abrir la familia. Todo lo demás la devuelve a #familia (y queda en la auditoría).
export const RUTAS_FAMILIA = Object.freeze(new Set(['familia', 'creditos']));

export const perfilDeRol = (rol) => (rol === 'familia' ? 'familia' : PERFILES.terapeuta.roles.includes(rol) ? 'terapeuta' : null);

export const personasDelPerfil = (personas, perfil) => (personas ?? []).filter((p) => PERFILES[perfil]?.roles.includes(p.rol));

// ¿Puede esta persona abrir esta ruta? Sin persona (tableta bloqueada) decide el bloqueo por PIN.
export function rutaPermitida(persona, ruta) {
  if (!persona) return true;
  if (persona.rol !== 'familia') return true;
  return RUTAS_FAMILIA.has(ruta);
}

// La pantalla del niño solo la abre el profesional (y siempre con la compuerta de calibración).
export const puedeAbrirPantallaNino = (persona) => persona?.rol === 'administrador' || persona?.rol === 'terapeuta';

// Participación del niño: lo único que la familia ve en el modo de estudio (decisión 2 de la etapa 2).
// Solo hechos registrados: fecha, duración, ensayos y si la sesión terminó antes. Nada de desempeño.
export function participacion(sesiones, codigo) {
  return (sesiones ?? [])
    .filter((s) => s.codigo_nino === codigo && s.inicio)
    .map((s) => ({
      sesion: s.sesion_id,
      fecha: s.inicio,
      minutos: Number.isFinite(Number(s.duracion_uso_ms)) && Number(s.duracion_uso_ms) > 0 ? Math.max(1, Math.round(Number(s.duracion_uso_ms) / 60000)) : null,
      ensayos: Number.isFinite(Number(s.ensayos)) ? Number(s.ensayos) : null,
      terminoAntes: s.terminada_antes === true || s.terminada_antes === 'true' || s.terminada_antes === '1' || s.terminada_antes === 1,
    }))
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
}
