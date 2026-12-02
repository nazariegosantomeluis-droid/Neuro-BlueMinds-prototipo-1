# Tanda 11: estado del avance

Actualizado: 27 de noviembre de 2026.

## Fase A. Revisión (solo lectura)

- [x] Revisión clínica y de actividades
- [x] Revisión del Modelo matemático
- [x] Revisión del Protocolo y ética
- [x] Revisión de seguridad y privacidad
- [x] Revisión de tiempos y motor
- [x] Revisión de usabilidad y accesibilidad
- [x] Revisión de código y pruebas
- [x] Revisión de trazabilidad y documentos
- [x] Revisión de innovación y competencia
- [x] Comprobación independiente de hallazgos críticos e importantes
- [x] Informe consolidado: `docs/revision/2026-11-revision-integral.md`

## Fase B. Correcciones

Ramas apiladas, una por área (unir en este orden; al unir una, la siguiente cambia su base a `main`):

- [x] #15 `tanda11-revision`: informe de la revisión (fase A).
- [x] #16 `tanda11-b1-modo-estudio`: PRO-01, PRO-02, PRO-03, PRO-04, PRO-05, PRO-06, SEG-01, SEG-02, SEG-03.
- [x] #17 `tanda11-b2-actividades`: CLI-01, CLI-02, CLI-04, CLI-05, imágenes de Miguel (ejemplares 1 y 2) y aviso.
- [x] #18 `tanda11-b3-motor`: TIE-01 (= MOD-02 = TRA-01), TIE-02, TIE-03, TIE-04, MOD-01, MOD-13, TRA-02.
- [x] #19 `tanda11-b4-codigo`: COD-01, COD-02, COD-03.
- [x] #20 `tanda11-b5-usabilidad`: USA-01, USA-02, USA-03.
- [x] `tanda11-b6-decisiones`: aviso diario de exportar (copia diaria de la huella), correo de los formularios.
- [x] Documentos del proyecto: Pendientes (MOD-03 a MOD-07, CLI-03, INN-01, SEG-04, PRO-05, PRO-06, texto de B1 de ACT-07) y Correcciones (TRA-03 y demás).
- [x] Lo que queda en la tableta tras el recibo (tanda 12): el historial resumido de Arquitectura 6.1 (`src/historia.js`). Por sesión: resumen, indicadores ya calculados, bloques con sus líneas; por actividad: proporciones por ventana y calidad (regulación), aciertos y respuestas (ACT-02), contadores de dominio acumulados (A9 y sondas), conceptos sondeados. Lo mínimo agregado y documentado: la última presentación de cada ítem (A10), los pares cambio/acierto/tiempo de ACT-07 (intervalo bootstrap de P10) y las medidas de la ficha de calidad. Los ensayos se borran con el recibo; `test/historia.test.js` comprueba que panel, indicadores, regla, dominio, sondas, ficha de calidad y «Sesiones» dan lo mismo.

Decisiones ya dadas por Luis:
- Correo de los formularios F3 y de opinión: nazariegosantomeluis@gmail.com
- Imágenes provisionales: hechas (#17).

## Fase C. Innovación del horizonte 1

Rama `tanda11-c-innovacion` (apilada sobre `tanda11-b6-decisiones`). Lo nuevo queda en modo clínico; en modo de estudio no cambia nada de lo que se mide.

- [x] Idea 5, formato abierto: `docs/datos/diccionario.md`, `docs/datos/esquemas/`, `test/formato-abierto.test.js`, `CITATION.cff` y `docs/datos/licencia-propuesta.md` (licencia y DOI: propuesta).
- [x] Idea 6: `docs/investigacion/prerregistro-alerta-temprana.md`.
- [x] Idea 8: `docs/investigacion/consejo-asesor.md`.
- [x] Idea 1, ficha de calidad del dato al cerrar cada sesión (modo clínico).
- [~] Idea 2, comparaciones n-de-1: cálculo y pruebas hechos (`src/clinico/n-de-1.js`). **Falta** la pantalla para elegir la pregunta de la lista cerrada, generar el plan alternante y correr los bloques en modo clínico, y mostrar el resultado con las plantillas NDE-01 a NDE-04.
- [~] Idea 3, apoyo por ensayo: columna `apoyo` (vacía por defecto), cálculo y pruebas hechos (`src/clinico/apoyo.js`). **Falta** el toque discreto del terapeuta durante el bloque (fuera del modo de estudio), el registro del segundo observador y mostrar el desempeño con y sin apoyo en el panel.
