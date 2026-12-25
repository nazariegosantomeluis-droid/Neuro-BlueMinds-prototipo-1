# ACT-18 «Mi rutina»

Estado: **prototipo técnicamente probado, pendiente de revisión** (especialistas de revisión clínica y de medición). Contrato: `config/actividades-prototipo.json` (versión 0.1.0). Código: `src/biblioteca/ejecutor.js` (lógica) y `src/biblioteca/prototipo-pantalla.js` (pantalla). Pruebas: `test/biblioteca.test.js`.

## Para qué

Describir si el niño ordena los pasos de una rutina diaria conocida representados con imágenes y una frase de acción. Habilidades: HAB-HA-01 (pasos de una rutina) y HAB-SE-01 (secuenciación).

## Cómo funciona

1. El adulto elige la rutina, la banda y cómo responde el niño.
2. Aparecen los pasos desordenados (nunca ya en orden) y huecos numerados arriba.
3. El niño toca los pasos en orden; cada paso tocado ocupa su hueco. Sin límite de tiempo, sin señal de acierto o error.
4. Apoyos del adulto: «Mostrar el primer paso» (queda registrado como apoyo) y «Quitar el último».
5. «Terminar» (dos toques) detiene sin penalización: el ensayo queda «detenido», no «fallado».

| Banda | Pasos | Distractores |
| --- | --- | --- |
| B1 | 2 (primero y último) | 0 |
| B2 | 3 | 0 |
| B3 | 4 | 0 |
| B4 | 4 | 1 tarjeta que no pertenece |

Rutinas propuestas (para revisión): lavarse los dientes, vestirse para salir, hora de comer, antes de dormir. Pictogramas propios del banco de AutiPal. **El orden de los pasos es una propuesta y necesita revisión clínica**; varias rutinas admiten órdenes alternativos en la vida real.

## Registro

rutina, banda, orden esperado, orden tocado, primera posición distinta, completada, correcta, apoyo, modalidad, detenida, variante y versión. En demostración se guarda aparte (`neuro-blueminds.prototipos.registros`) marcado como tal; no entra en el registro del Protocolo ni en sus lotes.

Lectura permitida: «Ordenó 2 de 3 rutinas sin apoyo». Lectura no permitida: «Es independiente en su rutina».

## Preguntas para los revisores

1. ¿Los pasos y su orden son los adecuados para niños de 4 a 10 años en México? ¿Qué rutinas faltan?
2. ¿Pictograma del objeto con la frase de acción basta, o hace falta pictograma de acción (por ejemplo, «cepillarse»)?
3. ¿Registrar solo la primera posición distinta es suficiente o conviene la distancia entre órdenes?
4. ¿La banda B4 con distractor mide lo mismo que las otras?
5. ¿Qué criterio de logro propondrían (por ejemplo, 3 rutinas ordenadas sin apoyo en 2 sesiones)?

## Personalización

El profesional define rutinas propias con el constructor de variantes (`#biblioteca?vista=variantes`); cada variante pasa la verificación del contrato y queda versionada al aprobarla.
