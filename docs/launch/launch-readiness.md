# Preparación del lanzamiento

Etapa 7. Lista de comprobación de las dos versiones. Se marca solo con evidencia.

## Versión de estudio (Protocolo)

| Requisito | Estado |
| --- | --- |
| El motor adaptativo no se usa en modo de estudio (R1) | Hecho, con prueba |
| Nada del motor cambia lo que mide el Protocolo (C8, C9, A1 a A12) | Hecho: prueba de importaciones y las pruebas anteriores sin cambios |
| Lotes del estudio sin datos del motor | Hecho: el motor no escribe en los registros exportados |
| Latencia medida en la tableta del estudio | Pendiente del equipo |
| Llaves reales del estudio | Pendiente del equipo |

## Versión educativa (modo clínico)

| Requisito | Estado |
| --- | --- |
| Motor con reglas, perfil, recomendaciones y decisiones | Hecho (0.1.0, propuesta) |
| Revisión de los especialistas del mapa y de las reglas | Pendiente (V1) |
| Aviso visible «propuesta, sin validar» | Hecho |
| Revisión clínica de ACT-03 a ACT-17 | Pendiente (D8) |
| Usabilidad con 5 terapeutas | Pendiente |
| Capa generativa de explicaciones | Pendiente (etapa 6) |
| Actividades ACT-18 a ACT-20 | Diseñadas; implementación tras revisión |
| Rediseño integral del resto de pantallas | Pendiente (etapa 8) |
| Aviso de privacidad y consentimiento revisados con asesoría legal | Pendiente |

## Para clientes (venta)

Antes de vender: aviso de privacidad, términos de uso que digan que no es una herramienta diagnóstica, procedimiento de soporte, y una latencia por defecto documentada para tabletas no medidas (Luis no quiere medir cada tableta vendida). Pendiente de decisión.

## Entrega de esta etapa

| Qué | Dónde |
| --- | --- |
| Código | `src/inteligencia/` (12 módulos), ruta `#aprendizaje` en `src/app.js` (+12 líneas), enlace en el panel |
| Datos | `config/mapa-habilidades.json` |
| Pruebas | `test/inteligencia.test.js` (31) |
| Documentos | Los 12 obligatorios y `docs/decisiones/registro.md` |
| Herramienta | `tools/catalogo-ampliado.mjs` |
| Capturas | Adjuntas al pull request de la etapa |
