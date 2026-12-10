# Validez de contenido sin el formulario F3

Decisión de Luis (10 dic 2026, D10): la validez de contenido de las actividades del piloto se fundamenta con la literatura ya investigada en el proyecto, no con el formulario F3. Los especialistas revisan la plataforma completa en vivo y sus decisiones sobre ítems e imágenes se registran con la revisión clínica (`#revision`).

## Qué se puede afirmar y qué no

La validez de contenido responde si las tareas representan lo que dicen medir. Puede apoyarse en un análisis lógico del contenido y en el juicio de expertos. El I-CVI (Polit, Beck y Owen, 2007) es una forma de cuantificar ese juicio; sin calificaciones de expertos no se puede calcular.

Con este método se afirma:

- **Fundamentación del paradigma.** Cada actividad usa un paradigma con antecedentes publicados para el constructo de su ficha y para la población (tabla de abajo).
- **Revisión de ítems por expertos.** Cada ítem e imagen de la muestra queda aprobado, corregido o retirado por al menos dos revisores, con la regla de `tools/unir-revisiones.mjs` (aprobado solo si todos aprueban).
- **Revisión en vivo.** Los comentarios de los especialistas sobre la plataforma completa quedan como evidencia cualitativa, fechada, en el expediente del estudio.

No se afirma:

- Un índice de validez de contenido (I-CVI, S-CVI o κ*). El Protocolo y el Catálogo 2.3 deben quitar el criterio «I-CVI ≥ 0.78» o decir que no se calculó.
- Que la literatura valide esta implementación. La literatura respalda el paradigma; la adecuación de las consignas, imágenes, palabras y tiempos a niños de México la juzgan los revisores.

Si un comité o una revista pide el I-CVI, el F3 y su análisis están en el historial del repositorio (commit anterior a 5607394: `src/f3-datos.js`, `tools/unir-f3.mjs`) y pueden aplicarse en papel o en un formulario externo con 3 o más expertos.

## Fundamentación por actividad

| Actividad | Constructo de la ficha | Paradigma | Antecedentes | Límites del respaldo |
|---|---|---|---|---|
| ACT-01 Igual a la muestra | Familiarizar con la estructura del ensayo con la mínima demanda de lenguaje (no es una medida del piloto) | Emparejamiento con la muestra por identidad | El emparejamiento con la muestra se usa para enseñar e identificar vocabulario en preescolares autistas mínimamente verbales (Muldoon y Gray, 2023: diseño de caso único, 3 niños) | Estudio de enseñanza, no de medición; muestra muy pequeña |
| ACT-02 Pictograma e imagen | Identificación de conceptos de vocabulario temprano y su adquisición | V: emparejamiento no idéntico (pictograma → foto real). AV: identificación receptiva (palabra hablada + pictograma → foto) | Evaluar la comprensión de palabras en pantalla táctil es factible en niños autistas de 3 a 12 años con poco lenguaje oral, con menos ensayos sin respuesta que el formato de papel (Muller, 2023: 27 niños, 12 ítems). La generalización de objetos idénticos a imágenes no idénticas se observó con emparejamiento con la muestra (Muldoon y Gray, 2023) | Factibilidad, no fiabilidad ni validez convergente; el vocabulario y las fotos de este banco no se probaron en esos estudios |
| ACT-07 Cambia la regla | Clasificar por un criterio, cambiar de criterio y el costo del cambio | Clasificación por dimensiones con cambio de regla, del tipo de la tarea de cambio dimensional de tarjetas (DCCS) | La DCCS es una medida de función ejecutiva para un rango amplio de edades; la mayoría de los niños cambia de regla hacia los 5 años y el desempeño se ve afectado en autismo (Zelazo, 2006). Su versión computarizada del NIH Toolbox mostró buena fiabilidad y sensibilidad al desarrollo en niños (Zelazo et al., 2013) y, en discapacidad intelectual, factibilidad excelente por encima de una edad mental de 5 años y más variable entre 3 y 4 (Shields et al., 2020) | Las puntuaciones del NIH Toolbox no se trasladan a esta versión; en niños con edad mental menor de 5 años la tarea puede no ser factible, lo que el Protocolo debe vigilar en la familiarización |

Las actividades ACT-03 a ACT-17 se usan en el modo clínico con contenido propuesto sin revisar (D8). Si entran a un estudio, cada una necesita su propia fila en esta tabla y su revisión de ítems.

## Referencias

- Muldoon, D. M. y Gray, R. (2023). Teaching receptive vocabulary to minimally verbal preschoolers with autism spectrum disorder: A single-case multiple baseline design. *American Journal of Speech-Language Pathology, 32*(6), 3036–3047. https://doi.org/10.1044/2023_AJSLP-23-00095
- Muller, K. (2023). Exploring the clinical feasibility of alternative word-understanding measures for autistic children with minimal spoken language. *American Journal of Speech-Language Pathology, 32*(3), 1322–1335. https://doi.org/10.1044/2023_AJSLP-22-00267
- Polit, D. F., Beck, C. T. y Owen, S. V. (2007). Is the CVI an acceptable indicator of content validity? Appraisal and recommendations. *Research in Nursing & Health, 30*(4), 459–467. https://doi.org/10.1002/nur.20199
- Shields, R. H. et al. (2020). Validation of the NIH Toolbox Cognitive Battery in intellectual disability. *Neurology, 94*(12), e1229–e1240. https://doi.org/10.1212/WNL.0000000000009131
- Zelazo, P. D. (2006). The Dimensional Change Card Sort (DCCS): A method of assessing executive function in children. *Nature Protocols, 1*(1), 297–301. https://doi.org/10.1038/nprot.2006.46
- Zelazo, P. D. et al. (2013). II. NIH Toolbox Cognition Battery (CB): Measuring executive function and attention. *Monographs of the Society for Research in Child Development, 78*(4), 16–33. https://doi.org/10.1111/mono.12032
