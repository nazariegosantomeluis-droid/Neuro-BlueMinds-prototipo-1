# Generador de actividades y variantes

Etapa 8F. Código: `src/biblioteca/variantes.js` (lógica) y `src/biblioteca/biblioteca-pantalla.js` (vista «Constructor de variantes» de `#biblioteca`). Pruebas: `test/biblioteca.test.js`.

## Principio

Una variante cambia la **presentación** (estímulos, consigna, contexto cotidiano, ejemplos, opciones dentro de los límites de la banda) y nunca el **contrato de medición**: objetivo, tipo de respuesta, criterio de corrección, registro y estructura de bandas. La verificación automática lo garantiza, venga la propuesta de la IA, del generador local o del profesional.

## Flujo (los nueve pasos del plan)

| Paso | Dónde |
| --- | --- |
| 1. Seleccionar la actividad | Formulario del constructor |
| 2. Definir el objetivo de la variante | Campo obligatorio, con las palabras del profesional |
| 3. Solicitar variantes | «Generar con reglas (sin IA)» o «Pedir al asistente IA» (si está configurado) |
| 4. Propuesta | `generarLocal` o la tarea `variantes` del orquestador (`docs/architecture/generative-education-ai.md`) |
| 5. Comprobar restricciones | `verificarVariante`: contrato intacto, recursos de la biblioteca con licencia y no retirados, opciones dentro de la banda más grande, rutinas de 2 a 6 pasos, sin lenguaje clínico o diagnóstico, longitud acotada |
| 6. Revisión del profesional | Tarjeta con cambios, justificación, problemas e historial |
| 7. Aprobar o modificar | `aprobar` (solo si pasó la verificación y el contrato no cambió desde que se generó, por su huella) o `modificar` (nueva versión que vuelve a verificarse y **no** hereda la aprobación) |
| 8. Versionado | Cada variante tiene versión, huella del contrato y su historial de estados |
| 9. Registro de uso | `registrarUso` anota versión y dónde se usó; el ejecutor de prototipos guarda el id de la variante en cada registro |

Estados: borrador (no pasó la verificación) → verificada → aprobada → retirada. Una variante generada nunca se presenta como validada: la tarjeta dice «Contenido generado: no está validado» y quién la generó.

## Lo que la IA no puede hacer aquí

Cambiar en silencio lo que se mide (la verificación rechaza cualquier campo del contrato), usar imágenes fuera de la biblioteca o sin licencia, o aprobar: solo el profesional aprueba.

## Extender la biblioteca

Una actividad nueva entra con los 16 campos del marco (`docs/education/activity-framework.md`) en `config/actividades-prototipo.json`, con su tipo de ejecutor (`secuencia`, `eleccion` o `registro`) y su compuerta de revisión. Un tipo nuevo agrega su máquina de estados en `src/biblioteca/ejecutor.js`, sin tocar el motor de ensayos del Protocolo.
