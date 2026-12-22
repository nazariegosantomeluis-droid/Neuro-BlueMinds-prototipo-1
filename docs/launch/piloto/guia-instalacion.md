# Guía de instalación en la clínica · AutiPal (piloto)

Versión 1 · 21 de diciembre de 2026. Probado en emulación y en una Galaxy Tab A9+ física (autoprueba y calibración, 16 de diciembre). Los pasos marcados con ⚠ falta confirmarlos de nuevo en la tableta física después del rediseño.

## 1. Requisitos

- **Tableta Android o iPad de 7" o más**, con Chrome (Android) o Safari (iPad) actualizados. Recomendada: 10" o más.
  - El umbral de 7" es provisional y está pendiente de validar en tabletas físicas.
- **Internet solo para instalar.** Después AutiPal funciona sin conexión.
- **Una regla o una tarjeta de crédito o débito** (8,56 cm de ancho) para calibrar.
- **Los teléfonos** sirven solo para el espacio del adulto. La pantalla del niño no se abre en ellos.

## 2. Instalar

1. Abre en el navegador la dirección que entrega Neuro-BlueMinds para la clínica.
2. Instálala:
   - **Android (Chrome):** menú ⋮ → **Instalar aplicación**.
   - **iPad (Safari):** botón Compartir → **Agregar a pantalla de inicio**.
3. Abre AutiPal desde el icono. Instalada, el navegador suele conceder el almacenamiento persistente: el Inicio avisa si no lo concedió. ⚠
4. **Activa el modo avión una vez** y vuelve a abrir AutiPal: debe abrir igual. Es la prueba de que funciona sin conexión. ⚠

## 3. Configurar

1. **Primer acceso:**
   - Escribe el nombre de la persona administradora.
   - Apunta el **PIN** que genera AutiPal en un lugar seguro.
   - Confírmalo.
2. **Personas** (Ajustes → Personas y seguridad): da de alta a cada terapeuta. Las familias se dan de alta después, cada una ligada al código de su niño.
3. **Calibración** (Inicio → Pendiente → **Calibrar**):
   - Pon la tarjeta o la regla sobre la pantalla y mueve el ajuste hasta que coincidan.
   - Marca «Comprobé con una regla o una tarjeta real que la medida coincide» y guarda.
4. **Autoprueba** (Ajustes → Tableta y revisión):
   - Comprueba el reloj, la pantalla (veces por segundo y cuadros perdidos) y el audio.
   - Si falla, la razón aparece en palabras, con sus unidades.
5. **Ficha del dispositivo:** escribe el modelo, el sistema y el navegador. Copia la ficha y guárdala en el expediente de la tableta.
6. **Medición con regla:** en la pantalla del niño, el objetivo de la tarea de referencia debe medir **2,50 cm** y las opciones entre **2,23 y 4,00 cm**. Si no, repite la calibración. ⚠

## 4. Comprobar antes de usar con niños

Recorre el protocolo `docs/testing/physical-devices/protocol.md`, pasos P-01 a P-25 (unas dos horas la primera vez). Como mínimo:

- **P-12:** medición con regla.
- **P-21:** la compuerta de calibración y la de teléfonos.
- **P-22 a P-25:** el espacio del terapeuta y el de la familia, las gráficas y la reducción de movimiento.

## 5. Copias de seguridad y fin del piloto

- **Cada semana:** Inicio → Datos y revisión → **Descargar** o **Exportar lote cifrado**. Guárdalo en el equipo de la clínica, nunca en un correo.
- **Al terminar el piloto:** exporta, comprueba que el archivo se abre y borra los datos de cada tableta (Inicio → Datos y revisión → **Borrar registro**).
