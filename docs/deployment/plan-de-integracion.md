# Cuándo y cómo integrar `revision-especialistas` en `main`

Fecha: 15 de diciembre de 2026.

## Por qué todavía no

1. **`main` se publica abierto.** El repositorio es público y `main` se sirve en GitHub Pages (`docs/project-status/00-current-state.md`, riesgo 2). Integrar hoy publicaría a cualquiera una versión que los especialistas todavía no revisan. ACT-18, ACT-19 y ACT-20 siguen bloqueadas para niños reales, pero el resto (el motor adaptativo, las recomendaciones y MOD-28) quedaría al alcance de cualquiera, sin revisar.
2. **El despliegue para especialistas no necesita `main`.** Cloudflare publica desde `revision-especialistas` (`cloudflare-preparation.md`, sección 9).
3. **Faltan la prueba física y la revisión.** Siguen pendientes P-01 a P-21 en la Galaxy Tab A9+ y la revisión de Cervantes-Saldaña y González Ureña.

## Cuándo sí: todas estas condiciones

| # | Condición | Cómo se comprueba |
| --- | --- | --- |
| 1 | Los especialistas revisaron en el entorno de Cloudflare y sus cambios están integrados en la rama | Sus observaciones, registradas en `docs/validation/` |
| 2 | P-01 a P-21 hechos en la Galaxy Tab A9+, sin incidencias críticas ni altas abiertas | `docs/testing/physical-devices/results.md` e `issues.md` |
| 3 | Los lotes L2 a L9 terminados, o cerrados explícitamente para una versión posterior | `docs/propuesta/propuesta.md`, sección E |
| 4 | Decisión sobre GitHub Pages | Ver más abajo |
| 5 | La verificación de GitHub (`verificacion.yml`) en verde en Node 20 y 22 sobre el último commit | Pestaña *Actions* del PR |
| 6 | Las seis PR antiguas (#31 a #36) cerradas como integradas en esta rama | Comentario en cada una |

**Decisión 4, qué pasa con GitHub Pages**, con dos opciones:
- **a) Recomendada.** Desactivar GitHub Pages: Settings → Pages → Source: *None*. La versión pública deja de existir, y todo se sirve desde Cloudflare detrás de Access.
- **b)** Mantenerla como demostración pública. En ese caso conviene que muestre un aviso permanente de «prototipo no validado», sin modo clínico y sin estudio.

## Cómo integrar

1. Abrir **un solo** PR: `revision-especialistas` → `main`, con el informe final como descripción.
2. Cerrar #31 a #36 con el comentario «Integrada en `revision-especialistas` (commits de integración de la fase 1)».
3. Integrar con **merge commit**, no con *squash*, para conservar el historial y la autoría de cada lote.
4. Etiquetar: `v1.0.0-rc1`, primera versión candidata para el piloto.
5. Si se eligió la opción b, comprobar la página pública en una ventana privada.

## Calendario orientativo

| Cuándo | Qué |
| --- | --- |
| Semana del 15 de diciembre de 2026 | Luis configura Zero Trust y GitHub; `revision-v1` y `revision-v2` en Cloudflare |
| Diciembre y enero | Especialistas revisan; los lotes L2 a L9 siguen en la rama y se publican como `revision-v3`, `v4`… cuando convenga |
| Enero de 2027 | Prueba física completa; integración en `main` si se cumplen las seis condiciones |
| Febrero y marzo de 2027 | Comité de ética, revisión legal y preparación del piloto |
| Abril de 2027 | Inicio del piloto (24 niños), con la versión etiquetada |
