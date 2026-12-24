# Licencia y DOI: propuesta (por decidir)

Estado: **propuesta**. Hoy el código tiene todos los derechos reservados (README, «Autoría y licencia»). La licencia y el DOI los decide Luis Nazariego Santome.

## Por qué abrir el formato y el motor

El análisis de novedad (idea 5) propone que el formato de datos y el motor de medición sean abiertos para que otros grupos puedan verificar y replicar los indicadores (por ejemplo, con la versión en R, H3.7). Mientras el código tenga todos los derechos reservados, esa diferencia no se puede mostrar (revisión integral, INN-06).

## Opciones

| Parte | Opción | Qué permite | Qué cuidar |
| --- | --- | --- | --- |
| Código | MIT o Apache 2.0 | Uso, cambio y redistribución, con atribución. Apache 2.0 agrega una licencia de patentes explícita | Ninguna obliga a publicar cambios. Si se quiere que las mejoras vuelvan abiertas, considerar MPL 2.0 (por archivo) |
| Código | MPL 2.0 | Como las anteriores, pero los cambios a los archivos del proyecto se publican con la misma licencia | Un poco más compleja de explicar |
| Diccionario, esquemas y documentación | CC BY 4.0 | Uso con atribución | No aplica a las tipografías (OFL), que conservan su licencia. Los pictogramas son propios desde el banco 0.2.0 |
| Marca AutiPal y logotipo | Fuera de la licencia | Se reservan | Decirlo en el README |

## Lo que no cambia

- Las tipografías, los sonidos de ESC-50 y las imágenes hechas con IA conservan sus licencias, listadas en `items/licencias.csv`. Los pictogramas son propios de Neuro-BlueMinds.
- Ningún dato de niños entra al repositorio.

## DOI

Al publicar una versión, Zenodo puede archivar el repositorio de GitHub y darle un DOI. Pasos, cuando se decida: activar la integración de Zenodo con el repositorio, etiquetar la versión y completar `doi:` y `license:` en `CITATION.cff`.
