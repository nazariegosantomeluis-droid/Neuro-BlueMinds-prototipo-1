# Auditoría de licencias de imágenes, audio y tipografías (23 de diciembre de 2026)

Revisión de `items/licencias.csv` (304 archivos) para el piloto pagado (decisión R-01). No es asesoría legal: un abogado debe confirmarla antes de vender.

## Resumen

| Grupo | Archivos | Licencia | ¿Sirve para un producto de pago? | Qué hacer |
| --- | --- | --- | --- | --- |
| ~~Pictogramas de ARASAAC~~ (retirados el 24 dic) | 61 (240 ítems de ACT-02, prototipos ACT-18 y ACT-19, «terminar») | CC BY-NC-SA, propiedad del Gobierno de Aragón | **No.** Sus condiciones excluyen el uso comercial; cualquier otro uso requiere autorización escrita de los titulares | Pedir autorización escrita o reemplazarlos (ver abajo) |
| Imágenes hechas con IA en Canva | 136 | Términos de productos de IA de Canva | **Sí, con condiciones.** El usuario es dueño de lo generado y puede usarlo «for any lawful purpose», salvo lo que modifique o incluya contenido de la biblioteca de Canva. No se pueden quitar marcas ni metadatos de IA, no se debe hacer pasar por hecho a mano, y otros pueden obtener imágenes parecidas | Mantener el aviso «Imágenes provisionales hechas con IA»; confirmar que ninguna parte de contenido de la biblioteca de Canva; el plan sigue siendo reemplazarlas por fotografías |
| Marcadores provisionales y marca | 74 | Propios | Sí | — |
| Emblemas de los temas | 5 | Propios (dibujados para AutiPal) | Sí | — |
| Sonidos de Freesound (ESC-50) | 23 + 1 | 23 CC0 y 1 CC BY 3.0 | Sí | Se agregó la atribución explícita del sonido CC BY 3.0 en Créditos |
| Tipografías Atkinson Hyperlegible y Noto | 8 | SIL OFL 1.1 | Sí | Incluir el texto de la licencia (ya está) |
| Tipografías de marca Roca Two y More Sugar | — (no están en el repositorio) | Comerciales | **Hay que comprarlas** antes de vender, como ya dice Créditos | Comprar las licencias; confirmar que el logotipo puede usarse en un producto de pago |

## Resolución (24 de diciembre de 2026, decisión C-04)

Luis eligió el camino 3. Los 61 pictogramas de ARASAAC se borraron del repositorio y todos los ítems usan el juego propio (`assets/picto/*.svg`, banco 0.2.0). La prueba `test/licencias-comerciales.test.js` impide volver a agregar archivos con licencia no comercial. Las capturas anteriores de pantallas con pictogramas de ARASAAC quedan en el historial de git y en registros de prueba antiguos de `docs/`; no se publican en el servidor.

## Pictogramas: los tres caminos que se evaluaron

1. **Pedir autorización escrita a ARASAAC (recomendado primero).** Conserva los mismos pictogramas que los especialistas van a revisar y que muchos niños ya conocen por la comunicación aumentativa en escuelas y terapias de habla hispana (esto último lo deben confirmar los especialistas). Si la autorización llega, no cambia ningún estímulo de ACT-02.
2. **Mulberry Symbols** (verificado en su repositorio el 23 dic 2026): CC BY-SA 4.0, © 2018-2026 Steve Lee, 3 436 símbolos. **Permite uso comercial** con atribución; las versiones modificadas (recoloreadas o recortadas) deben compartirse con la misma licencia. Cubre directamente **51 de los 61** conceptos. No tiene equivalente directo para almohada, carreola, galleta, llaves, mano, nariz, pelo, sombrero, tortilla y zapato, que habría que dibujar. Su estilo es distinto y a veces el prototipo cambia (manzana verde en vez de roja, pastel sin velas), y está pensado en inglés británico (jumper, lorry). Para ACT-02, que relaciona un pictograma con fotografías, **cambiar el juego cambia los ítems**: requiere revisión de los especialistas.
3. **Dibujar los 61 con estilo propio.** Control total y sin licencias de terceros, pero es el camino más largo y nadie los conoce todavía. También requiere revisión de los especialistas.

## Fuentes

- Condiciones de uso de ARASAAC: https://aulaabierta.arasaac.org/en/terms-of-use
- Mulberry Symbols, `LICENSE.txt` del repositorio https://github.com/mulberrysymbols/mulberry-symbols (CC BY-SA 4.0) y https://www.opensymbols.org/repositories/mulberry
- Términos de productos de IA de Canva: https://www.canva.com/policies/ai-product-terms/
