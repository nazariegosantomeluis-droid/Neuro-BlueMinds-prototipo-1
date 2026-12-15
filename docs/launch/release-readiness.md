# Preparación de la publicación (lanzamiento progresivo)

14 de diciembre de 2026. Complementa `docs/launch/launch-readiness.md`. Se marca solo con evidencia.

## Orden de integración

Los PR están apilados: #31 → #32 → #33 → #34 → #35 → #36. Se unen en ese orden; al unir uno, el siguiente cambia su base a `main`. Ninguno se unió todavía: `main` sigue en 0fe57b7.

## Estado por área

| Área | Evidencia | Estado |
| --- | --- | --- |
| Pruebas técnicas | Suite completa en verde en cada PR (743 al cerrar la etapa C, más las de la etapa G); `npm run check-items` sin errores | Hecho |
| Integración | Recorridos en Chrome de cada pantalla nueva con el niño de demostración, sin errores de consola | Hecho |
| Responsive | Capturas en 390, 1180 y 1440 px, claro y oscuro, sin desplazamiento horizontal (`docs/capturas/etapa8/`) | Hecho |
| Accesibilidad | Botones con nombre, estados con forma además de color, foco visible, enlaces profundos, tablas alternativas de las gráficas, movimiento reducido | Revisión con lector de pantalla real pendiente |
| Seguridad | Pruebas MASVS existentes en verde; datos nuevos en el almacén cifrado; IA sin claves en la tableta; entradas minimizadas | Revisión MASVS de las claves nuevas pendiente |
| Rendimiento | Motor ~30 ms con 12 sesiones (computadora de desarrollo); mapa SVG sin bibliotecas; sin módulos pesados | Medición en la tableta del estudio pendiente |
| Sin conexión | Todos los archivos nuevos en `sw-archivos.json` (prueba de instalable) | Hecho |
| Revisión de especialistas | Paquete listo (`docs/validation/specialist-review-package.md`) | Pendiente de enviar y registrar |
| Validación con niños | — | No iniciada |
| Legal (aviso de privacidad, consentimiento, proveedor de IA) | `docs/privacy/data-governance.md` | Pendiente con asesoría |

## Qué se puede publicar ya, y cómo

| Función | Nivel | Dónde se puede usar |
| --- | --- | --- |
| Motor adaptativo, mapa, evolución, informe, asistente local | Técnicamente probada | Demostración y modo clínico, con el aviso «propuesta, sin validar» |
| ACT-18, ACT-19, ACT-20 | Técnicamente probada | Solo demostración (compuerta) |
| Asistente con IA externa | Técnicamente probada | Ningún lugar hasta publicar el intermediario y cerrar lo legal |
| Todo lo anterior | — | Nunca en el modo de estudio |

## Riesgos que permanecen

1. Contenido sin revisión clínica (mapa, reglas, umbrales, actividades nuevas, ACT-03 a ACT-17).
2. Las pantallas antiguas (Inicio, Panel, Niños, Sesiones) aún no usan la capa Sinapsis: la experiencia es coherente en marca pero no en profundidad visual.
3. Rendimiento y usabilidad sin medir en la tableta real ni con terapeutas.
4. Un solo desarrollador.
