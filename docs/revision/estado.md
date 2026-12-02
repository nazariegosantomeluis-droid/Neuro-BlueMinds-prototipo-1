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
- [ ] **Pendiente para la próxima sesión:** lo que queda en la tableta tras el recibo. Hoy queda el historial por ensayo con las columnas reducidas de `COLUMNAS_HISTORIAL`; la decisión pide el resumen de Arquitectura 6.1 (resumen por sesión, indicadores, línea base y contadores de dominio por ítem). Plan: (1) guardar por sesión los indicadores ya calculados, las proporciones por ventana de la línea base de regulación, los contadores de dominio por concepto, la última opción incorrecta por ítem (A10) y lo que piden sondas y reapariciones; (2) que el panel, la regla, el dominio y las sondas lean ese resumen; (3) borrar los ensayos con el recibo; (4) prueba de que el panel y la regla dan lo mismo antes y después del recibo (ya existe para el historial por ensayo en `test/transporte.test.js`).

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
