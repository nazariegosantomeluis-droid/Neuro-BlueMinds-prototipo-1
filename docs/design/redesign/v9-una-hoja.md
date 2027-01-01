# v9: una hoja por niño

31 de diciembre de 2026. Luis pidió organizar toda la información para que un terapeuta nuevo y uno que ya usa AutiPal encuentren las cosas sin esfuerzo. Eligió la mezcla recomendada en la [investigación](../../research/encontrar-todo-en-autipal.md): la hoja única de la propuesta A, «qué le falta» a cada niño en el inicio (de la C) y su historia con fechas dentro de Avance (de la B). También pidió resolver los 51 controles de Ajustes, mostrar cinco niños a la vez y arrastrar para ver los demás.

**Nada de esto se ha probado con terapeutas ni en la tableta física.** Es una hipótesis de diseño con apoyo indirecto: los estudios que la respaldan son de otras pantallas clínicas.

## Qué estaba mal

Medido en la v8: 17 secciones por niño, 9 escondidas en «Más»; «cómo va» repartido en 6 pantallas; la misma sesión en dos lugares; Ajustes de 8.5 pantallas con 51 controles; sin buscador. Casi todo estaba a 3 toques o menos. El problema era la dispersión, no la distancia.

## Cómo quedó

### La hoja del niño

Una página con cinco partes que no cambian de lugar: **Resumen, Plan, Avance, Familia y Su ficha**. El campo de color se queda fijo con su carátula, su nombre, «Preparar la sesión 13» y el índice.

| Parte | Qué hay |
| --- | --- |
| Resumen | Lo que falta (permiso, registros), la propuesta para la próxima sesión, sus aciertos por sesión, preguntas |
| Plan | Objetivos, lo que has decidido, todas las propuestas |
| Avance | Cada actividad, su historia, cada habilidad, comparar, más gráficas, cómo se calcula |
| Familia | Resumen para su familia, informe de avance |
| Su ficha | Permisos, contexto, fuera de la tableta |

### El panel

Lo que se consulta (una sesión, un objetivo, el mapa, el informe) se abre al lado, encima de la hoja. Cerrar deja la hoja en el mismo punto.

- Hay un solo panel. Si desde uno se abre otro, aparece «Volver»; «Cerrar» siempre regresa a la hoja.
- Cada panel conserva su dirección de siempre: los enlaces viejos, «Atrás» y recargar siguen sirviendo.
- Lo que son maneras de ver lo mismo va en un solo panel: Lista, Mapa y Detalle; Dos fechas y Dos condiciones.
- Es un `<dialog>` modal. Lo de abajo no recibe foco ni toques, y el bloqueo por PIN lo cierra y lo vacía.

### Busca o pregunta

Sustituye a los botones Asistente y Ayuda. Busca en la tableta, sin internet, y no guarda lo que se escribe. Entiende otras palabras («reporte», «contraseña») y los nombres de antes («Sugerencias»). Explica ahí mismo las abreviaturas. Antes de escribir muestra las preguntas útiles en esa pantalla.

Es una ayuda, no el único camino: todo lo que encuentra está también en su sitio.

### Niños

- El orden es fijo, por nombre. Con cinco o menos se ven todos, y es más grande quien tiene algo por completar.
- Con más de cinco se ven cinco y los demás se alcanzan arrastrando, con «Anteriores» y «Siguientes», con el teclado o en la lista con filtro.
- En vertical van en renglones.
- Cada uno dice qué le falta: registros, permiso o propuestas por decidir.

### Ajustes

Los 51 controles son 17 renglones en tres grupos, que dicen cómo está cada cosa. Cada renglón abre solo lo suyo.

## Reglas para lo que se agregue

1. Lo de un niño va en una de las cinco partes. No hay una sexta ni un «Más».
2. Si es para leer o llenar, se abre en el panel. Si es para decidir ahora, va en Resumen.
3. Nada cambia de lugar solo. Lo urgente se señala donde está.
4. Toda sección nueva lleva sus otras palabras en `src/buscador.js`.
5. Un ajuste nuevo es un renglón con su estado, no un control suelto.

## Qué no cambió

La medición, los umbrales, el motor, el cifrado, la auditoría, el consentimiento, el modo de estudio (solo Resumen, Avance y Su ficha, sin resultados), las compuertas y la pantalla del niño.

## Lo que queda abierto

- No se puede volver al orden anterior. Quien ya la usaba ve una sola vez dos pasos que dicen qué cambió.
- Cinco niños a la vez es lo que pidió Luis, no un número medido. Falta saber cuántos atiende cada terapeuta.
- Con más de cinco, quien tiene algo pendiente puede quedar fuera de la vista. «Por hacer», abajo, lo dice siempre.
