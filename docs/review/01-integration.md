# Fase 1 — Integración para revisión especializada

Fecha: 2026-12-14. Rama: `revision-especialistas`, creada desde `main` (`0fe57b7`).

**No se integró nada en `main`.** Las PR #31 a #36 siguen abiertas y sin cambios. Esta rama solo sirve para preparar la revisión.

## Procedimiento

Cada PR se integró con un commit de merge explícito (`--no-ff`), en el orden obligatorio. Después de cada paso se hizo lo siguiente:

1. Ejecutar la suite completa (`npm test`).
2. Comprobar los ítems y sus licencias (`npm run check-items`).
3. Regenerar la lista del *service worker* y comprobar que no cambiaba. Si cambiara, faltaría un archivo en el funcionamiento sin conexión.

Todas las PR están apiladas: cada rama contiene la anterior. Por eso no hubo conflictos ni duplicaciones. Ninguna PR estaba ya en `main` (las #29 y #30 sí lo estaban y no se tocaron).

## Resultados

| Paso | PR | Rama | Commit de integración | Pruebas | Fallos | Ítems | Lista sin conexión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | #31 | `etapa7-inteligencia-adaptativa` (`09f14de`) | `b9d5a59` | 709 | 0 | Sin errores | Al día |
| 2 | #32 | `etapa8a-siguiente-oportunidad` (`835fa4e`) | `6028eea` | 715 | 0 | Sin errores | Al día |
| 3 | #33 | `etapa8de-mapa-y-evolucion` (`1d37ecb`) | `4d96912` | 727 | 0 | Sin errores | Al día |
| 4 | #34 | `etapa8bf-actividades-y-biblioteca` (`335999c`) | `a4fb335` | 736 | 0 | Sin errores | Al día |
| 5 | #35 | `etapa8c-asistente-ia` (`07e280a`) | `e36dcbc` | 743 | 0 | Sin errores | Al día |
| 6 | #36 | `etapa8gh-diseno-y-lanzamiento` (`706c9f1`) | `d91d3e8` | 745 | 0 | Sin errores | Al día |

La suite tarda unos 130 segundos por paso.

## Verificaciones exigidas y cómo se cubren

| Verificación | Evidencia |
| --- | --- |
| Motor adaptativo | `test/inteligencia.test.js` (31 pruebas) y `test/oportunidades.test.js`, que pasan en cada paso desde #31 |
| Actividades | Pruebas de ACT-01 a ACT-17 y `test/biblioteca.test.js` (ACT-18, ACT-19 y ACT-20) |
| Restricciones de los modos | Pruebas sobre el modo de estudio: «motor: se niega a mezclar niños y se apaga en modo de estudio», «pantalla: en modo de estudio solo avisa que el motor no se usa», «compuerta: prototipos solo en la demostración; bloqueados con niños reales y en el estudio» y «disponibilidad: estudio, sin servicio, sin consentimiento y presupuesto agotado». También `test/compuerta-estudio.test.js` y `test/modo-estudio.test.js` |
| Almacenamiento cifrado | `test/almacen.test.js`, `test/seguridad.test.js` y `test/persistencia.test.js` |
| Auditoría | `test/auditoria.test.js`, `test/huella.test.js` y `test/motor-sin-cambios.test.js` |
| Criterios de medición sin cambios | `test/motor-sin-cambios.test.js` y `test/envolvente.test.js` (regla C8 y su envolvente) |
| Consola | Chrome real sobre la rama integrada, con el niño de demostración, en 21 rutas: las siete pantallas que se rediseñarán, el plan de aprendizaje, el mapa, la biblioteca, ACT-18, ACT-19, ACT-20, el asistente, el informe, el modo clínico y los créditos. **Cero errores de consola y cero desbordes horizontales**, a 1440, 1180 y 390 px |

Capturas de la prueba de humo: `docs/review/capturas/`. Capturas «antes» del rediseño: `docs/design/redesign/antes/`.

## Conflictos que comprometan mediciones, datos o seguridad

Ninguno.

## Límites de esta verificación

- Las pruebas son técnicas. **No son una validación educativa ni clínica**, y ningún especialista ha revisado nada todavía.
- La consola se revisó en Chrome de escritorio con tamaños de tableta y móvil emulados, no en dispositivos físicos (fase 4).
- El cambio a modo de estudio se verificó con pruebas automatizadas, no recorriendo la interfaz a mano.
