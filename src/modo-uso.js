// Modo de uso de la tableta (tanda 15; decisión de Luis, 8 dic 2026).
// - estudio: hay configuración firmada del investigador (Protocolo; D6). El padrón, el consentimiento
//   y el modo de fase llegan firmados; solo ACT-01, ACT-02 y ACT-07 con niños.
// - clinico: el administrador lo activa en «Personas y tableta» para usar AutiPal con los pacientes
//   de su consultorio. El terapeuta inscribe niños con código seudónimo y consentimiento; los datos
//   quedan cifrados con los PIN de las personas y el consultorio puede descargarlos. Las 17
//   actividades y los modelos del modo clínico funcionan aquí. Reemplaza, fuera del estudio, la
//   decisión P14 (sin configuración, solo demostración).
// - prototipo: ni estudio ni clínico: solo el niño de demostración, la demostración y el modo experto.
export const CLAVE_MODO_CLINICO = 'nbm.modoClinico';

export const modoDeUso = ({ estudio = false, clinico = false } = {}) => (estudio ? 'estudio' : clinico ? 'clinico' : 'prototipo');

export const NOMBRE_MODO = { estudio: 'Modo de estudio', clinico: 'Modo clínico', prototipo: 'Demostración' };

export const DESCRIPCION_MODO = {
  estudio: 'La tableta tiene la configuración firmada del estudio de validación: el padrón y el modo de fase son los del investigador, y solo ACT-01, ACT-02 y ACT-07 se usan con niños.',
  clinico: 'Para los pacientes de tu consultorio: inscribes niños con un código seudónimo y su consentimiento, y usas las 17 actividades. Los registros quedan cifrados en la tableta con los PIN de las personas.',
  prototipo: 'Solo el niño de demostración, la demostración y el modo experto. Para usar AutiPal con pacientes, el administrador activa el modo clínico.',
};

// prefs: { get(clave, valorPorDefecto) }. El modo de estudio manda sobre el clínico.
export const leerModoClinico = (prefs) => prefs.get(CLAVE_MODO_CLINICO, '0') === '1';

// Sección de «Personas y tableta». admin: si quien abrió es administrador.
// revision: entorno de revisión para especialistas (fase 2): siempre demostración, sin botón.
export function modoUsoHTML(modo, { admin = false, revision = false } = {}, esc = (x) => String(x)) {
  const boton =
    modo === 'estudio'
      ? ''
      : revision
        ? '<p class="meta" data-modo-revision>Entorno de revisión para especialistas: el modo de uso es siempre la demostración, con datos ficticios. No se activa el modo clínico.</p>'
      : admin
        ? `<div class="acciones"><button type="button" ${modo === 'clinico' ? '' : 'class="primario"'} data-modo-clinico="${modo === 'clinico' ? '0' : '1'}">${modo === 'clinico' ? 'Volver a la demostración' : 'Activar el modo clínico'}</button></div>`
        : '<p class="meta">Solo un administrador cambia el modo de uso.</p>';
  return `
      <section class="panel" aria-labelledby="modo-uso-titulo" data-modo-uso="${modo}">
        <h3 id="modo-uso-titulo">Modo de uso</h3>
        <p><strong>${esc(NOMBRE_MODO[modo])}.</strong> ${esc(DESCRIPCION_MODO[modo])}</p>
        ${boton}
      </section>`;
}
