# Propuestas para que AutiPal se distinga, y modelos que robustecen cada decisión

**Estado:** pedida por Luis el 15 de diciembre de 2026.
- **Lotes aprobados por Luis el mismo día:** L11, L12 y L13 (L13, sujeto a la revisión de especialistas y del comité de ética).
- **Implementado:** L10.
- **Propuestas de frontera (sección 5):** F1 y F4 aprobadas por Luis el 15 de diciembre para hacerse antes de la revisión de especialistas. F2, F3, F5 y F6 **quedan guardadas** para después, en el banco de ideas de la sección 6.
**Regla que no cambia:** no se afirma que AutiPal sea superior a otra plataforma sin un estudio que lo muestre. Este documento dice **en qué** podría distinguirse y **cómo demostrarlo**.

## 1. Dónde está el hueco

**Lo que se puede saber de otras plataformas desde fuera.** Jade («Learning Through Play») se describe en su ficha de la App Store y en HundrED así:
- Miles de juegos de emparejamiento y memoria.
- Informes de «atención, motivación, impulsividad» y desarrollo cognitivo.
- Juego adaptativo, sin decir cómo se adapta.
- Se llama a sí misma «basada en evidencia», sin citar estudios.

Esto describe su comunicación pública, no la calidad de su producto, que no evaluamos.

De «Tekne» y «Trecken» no encontré información pública verificable. No se comparan hasta tener una fuente.

**Lo que dice la evidencia sobre la IA en intervenciones para el autismo.** Una revisión sistemática de 2026 (Akemoğlu et al., *Autism*, [doi:10.1177/13623613261470855](https://doi.org/10.1177/13623613261470855)) encontró 13 estudios:
- Solo 2 cumplían los estándares del What Works Clearinghouse y 5 los cumplían con reservas.
- Las fallas más comunes eran el control experimental, la fidelidad, la medición del resultado y la suficiencia de los datos.
- La mayoría de las herramientas funcionaban con un adulto en el ciclo (*human-in-the-loop*).

**El hueco, entonces,** no son más juegos ni más IA. Es **medición confiable, explicable y comprobable** con el profesional en el centro. Ahí AutiPal ya tiene ventaja de diseño:
- Tiempo de respuesta por cuadro.
- Estímulos calibrados en centímetros.
- Calidad del dato.
- Reglas explicables con incertidumbre.
- Nada de inferir emociones ni atención.

Las propuestas siguientes llevan esa ventaja más lejos.

## 2. Modelos que robustecen cada decisión

Principio: un modelo **no** decide por el profesional ni respalda una recomendación hasta pasar el camino de validación (`modelos-auditoria.md`, 3.2). Lo que sí puede hacer desde ya es **decir qué tan firme es cada decisión**, **qué esperar después** y **si el motor acierta en lo que espera**.

| Lote | Componente | Qué hace | Estado |
| --- | --- | --- | --- |
| L10 | **MOD-28 · Robustez de la decisión** | Para cada recomendación de dificultad o apoyo dice tres cosas: con cuántas respuestas en contra cambiaría la decisión, si la decisión se sostiene con cuatro previas bayesianas distintas, y cuántos aciertos se esperan en las próximas 10 respuestas (intervalo del 80 %). Etiqueta «Margen estrecho» o «Margen amplio» | **Implementado**: `src/inteligencia/robustez.js`, 10 pruebas y el escenario ficticio E4 |
| L11 | **MOD-29 · Calibración del motor** | Cuando llega la sesión siguiente, compara lo observado con el intervalo que predijo MOD-28. Con el tiempo responde: «¿el motor acierta en lo que espera?» (por ejemplo, 8 de cada 10 resultados dentro del intervalo del 80 %). Si se equivoca sistemáticamente, se ve antes de que nadie confíe en él | Propuesto. Esfuerzo bajo: usa MOD-26 y MOD-28 |
| L12 | **Concordancia de evidencia** | En cada recomendación, una línea con lo que dicen los modelos descriptivos: tendencia (MOD-07), puntos de cambio (MOD-08), curva de adquisición (MOD-03) y red bayesiana de la sesión (MOD-12). Por ejemplo: «3 de 4 apuntan en el mismo sentido; MOD-08 marca un cambio hacia abajo hace 2 sesiones». No cambia la recomendación: le da al profesional una segunda lectura | Propuesto. Esfuerzo medio |
| L13 | **Diseños de caso único dentro de AutiPal** | El único modo responsable de decir «esta estrategia funcionó con este niño». El terapeuta planea fases A (línea base) y B (estrategia) con inicio aleatorizado, y AutiPal analiza con la prueba de aleatorización y Tau-U, que combina el no solapamiento entre fases con la tendencia y corrige la tendencia de la línea base (Parker et al., 2011, [doi:10.1016/j.beth.2010.08.006](https://doi.org/10.1016/j.beth.2010.08.006)). Se ha usado con niños autistas mínimamente verbales y una aplicación de tableta (Saul y Norbury, 2021, [doi:10.3389/fpsyg.2021.621920](https://doi.org/10.3389/fpsyg.2021.621920)); allí el resultado fue nulo, y el diseño permitió decirlo con claridad. Convierte la comparación descriptiva de MOD-26 en una evaluación causal **dentro del niño** | Propuesto. Esfuerzo alto. Necesita revisión de especialistas y del comité de ética |
| Después del piloto | MOD-12 como respaldo de REC-01; MOD-15 (previas jerárquicas de BKT); MOD-13 (logística) | Ver `modelos-auditoria.md`, 3.1 | Esperan datos con consentimiento |

**Hallazgo de MOD-28 que conviene llevar a los especialistas.** Con la ventana de 20 respuestas, el umbral alto de cada banda y la certeza de 0,8, **toda** decisión «parece fácil» queda a 1 o 2 errores de cambiar, con cualquier número de opciones. Subir de banda exige casi todo acierto. Es prudencia, no un error, pero ahora se ve, y los especialistas pueden decidir si la quieren así.

## 3. Propuestas de producto

Ordenadas por la relación entre lo que aportan y lo que cuestan. Ninguna promete un efecto clínico.

| # | Propuesta | Qué la hace distinta | Esfuerzo | Riesgo | Cómo se demuestra |
| --- | --- | --- | --- | --- | --- |
| 1 | **Certificado de medición por sesión** | Cada sesión lleva un sello verificable:<br>• pantalla calibrada (cm por px)<br>• autoprueba (Hz y cuadros perdidos)<br>• latencia táctil del modelo de tableta<br>• calidad del dato<br>• versión del motor y huella de las fichas<br>Un especialista sabe si puede confiar en una cifra antes de leerla. Casi todo existe ya: falta reunirlo en una vista y en la exportación | Bajo | Bajo | Revisión de especialistas; auditoría de exportaciones |
| 2 | **«¿De dónde sale este número?»** | Desde cualquier cifra (una precisión, una banda, una recomendación), un toque lleva a los ensayos que la producen, con su hora, estímulo, respuesta y tiempo | Medio | Bajo | Prueba técnica: cada cifra reproduce su cálculo |
| 3 | **Fiabilidad publicada** | En el piloto (abril a octubre de 2027), medir y publicar la fiabilidad test-retest (ICC) de cada indicador. La evidencia directa en tableta con niños pequeños autistas es limitada (ICC de 0,28 a 0,88, según el resumen del proyecto). Publicarla con preregistro sería una contribución en sí | Medio (está en el protocolo) | Medio: puede salir baja | Artículo preregistrado |
| 4 | **Caso único integrado** (L13) | Ver la sección 2 | Alto | Medio | Estándares de diseño de caso único; revisión de especialistas |
| 5 | **Calibración visible del motor** (L11) | El motor dice qué espera y después muestra si acertó. Es transparencia que se puede medir | Bajo | Bajo | Proporción de resultados dentro del intervalo |
| 6 | **Ruta del niño y resumen para familias** | Ya aprobadas (L4, L5 y L8): recorrido guiado y lenguaje sencillo con plantillas cerradas, sin IA | Medio | Medio | Prueba de comprensión con familias |
| 7 | **Puente a la vida diaria** | ACT-20 «Lo uso en mi día» en el perfil de familia: la familia registra dónde vio la habilidad y el mapa separa «en la tableta» de «en casa». Programa la generalización en lugar de esperarla (Stokes y Baer, 1977) | Medio | Medio: es observación, no medición | Revisión de especialistas; el piloto |
| 8 | **Adaptación cultural verificable** | Estímulos fotografiados en contextos mexicanos, revisados por especialistas con índice de validez de contenido (CVI) por ítem, que ya existe en la revisión | Medio | Bajo | CVI por ítem |
| 9 | **Privacidad como característica** | Sin nube por omisión, cifrado local, auditoría y la IA apagada salvo consentimiento por niño. Para escuelas y clínicas es un argumento de adopción concreto | Bajo (existe) | Bajo | Revisión legal (pendiente) |
| 10 | **Exportación para investigación** | Exportar en el formato que usan los análisis de caso único y metaanálisis (series por fase con metadatos), para que otros puedan reanalizar | Bajo | Bajo | Que un tercero reproduzca un análisis |

**Lo que propongo no hacer**, aunque otras plataformas lo anuncien:
- Puntuaciones de «atención», «motivación» o «impulsividad» inferidas del juego.
- Comparar niños entre sí.
- Recompensas animadas en la pantalla del niño.
- Un agente conversacional que hable con el niño.

Todo eso choca con las reglas del proyecto y con la evidencia de la sección 0.1 de la propuesta.

## 4. Orden sugerido

1. **Seguir con L2 a L9**, tal como se aprobaron.
2. **Intercalar L11** (calibración del motor) y **la propuesta 1** (certificado de medición), que son baratas y refuerzan la confianza en las cifras.
3. **L12** (concordancia) después de L6, cuando ya estén los componentes de visualización.
4. **L13** (caso único) en cuanto los especialistas y el comité de ética lo aprueben. Es la que más distinguiría a AutiPal y la que más cuidado necesita.

## 5. Propuestas de frontera (15 de diciembre de 2026, esperan aprobación)

Todas respetan la visión: medición confiable, el profesional decide, nada de inferir emociones ni atención, privacidad y funcionamiento sin conexión. Ninguna promete un efecto clínico.

| # | Propuesta | Qué hace | Por qué es nueva | Qué cuida | Esfuerzo | Antes de usarla |
| --- | --- | --- | --- | --- | --- | --- |
| F1 | **Laboratorio de reglas para especialistas** | En el entorno de revisión, el especialista mueve un umbral, la ventana o la certeza y ve, al instante y con los 7 escenarios ficticios, qué recomendaciones cambiarían y cuánto margen tendrían (MOD-28). El motor real no cambia: es una copia de prueba. Lo que se apruebe queda como una nueva versión del motor, con fecha y autor | Convierte la revisión de umbrales en un experimento visible, en lugar de una opinión sobre una tabla | El motor del niño no se toca; todo con datos ficticios | Medio | Nada clínico: es una herramienta de revisión. **Es la que más ayuda a la revisión que viene** |
| F2 | **Registro sellado y preregistro del caso único** | Cada sesión, decisión y plan queda encadenado por huellas criptográficas: si alguien cambia un dato después, se nota. En un caso único (L13), el plan (fases, inicio aleatorizado, medida) se sella **antes** de ver los datos | Lleva a la práctica clínica una exigencia de la investigación seria: no se puede ajustar el análisis después de ver el resultado | Funciona sin conexión; la auditoría y el cifrado ya existen | Medio | Revisión técnica; aceptación del comité de ética |
| F3 | **Evaluación adaptativa: menos ensayos con la misma certeza** | En el modo clínico, el motor sugiere el siguiente bloque o sonda que más reduce la incertidumbre sobre la habilidad, y propone terminar cuando la certeza ya se alcanzó. Es la idea de las pruebas adaptativas computarizadas llevada a cada niño | Menos carga para el niño: sesiones más cortas para saber lo mismo | Nunca en el modo de estudio, porque el Protocolo fija los ensayos. Cada ensayo se sigue registrando igual. El profesional acepta o no la sugerencia | Alto | Simulación que muestre la reducción de ensayos sin sesgo, y después el piloto. Para calibrar ítems necesita MOD-11 con datos |
| F4 | **Nivel de evidencia en cada recomendación** | Cada regla lleva su origen con un icono y un texto: «práctica basada en evidencia» (por ejemplo, el apoyo y su desvanecimiento, Hume et al., 2021), «consenso de expertos» o «propuesta del equipo sin validar». Cambia cuando los especialistas revisan | El profesional sabe cuánto pesa cada sugerencia, no solo qué dice | Nada nuevo se infiere | Bajo | Que los especialistas confirmen la clasificación de cada regla |
| F5 | **Red entre clínicas sin juntar datos** | Cada tableta comparte solo conteos agregados con ruido de privacidad diferencial (por ejemplo, aciertos por ítem y banda), nunca registros de un niño. Con eso se estiman la dificultad de los ítems (MOD-11, MOD-24), las previas de BKT (MOD-15) y la fiabilidad entre sitios | Despierta los 6 modelos que hoy esperan «muchos niños», sin crear una base central de datos infantiles | Ningún dato de un niño sale de su tableta. Nunca personaliza a un niño con datos de otro sin consentimiento específico | Muy alto (servidor, criptografía) | Revisión legal (México), comité de ética, consentimiento específico y auditoría externa |
| F6 | **Otras formas de responder, con su propio modelo de tiempo** | Responder con un pulsador externo (barrido de opciones) para niños con diferencias motoras. El tiempo de barrido se separa del tiempo de decisión, para que la medición siga siendo comparable dentro del niño | Muchos sistemas excluyen a quien no puede tocar con precisión; aquí se mide su desempeño, no su motricidad | Ninguna comparación con quien responde tocando | Alto | Revisión de especialistas en terapia ocupacional, validación técnica de los tiempos y el piloto |

**Recomendación de orden:**
- **F1**, ahora, porque ayuda directamente a la revisión que viene.
- **F4**, junto con F1, porque es barata.
- **F2**, junto con L13.
- **F3**, después del piloto.
- **F5** y **F6**, como proyectos de investigación, con financiamiento y ética propios.

## 6. Banco de ideas para después

Aprobadas en principio por Luis el 15 de diciembre de 2026, para hacerse después. No se implementan todavía.

| Idea | Cuándo retomarla | Qué la desbloquea |
| --- | --- | --- |
| F2 · Registro sellado y preregistro del caso único | Junto con L13 | Aprobación de L13 por especialistas y comité de ética |
| F3 · Evaluación adaptativa: menos ensayos con la misma certeza | Después del piloto | Simulación que muestre menos ensayos sin sesgo; ítems calibrados (MOD-11) |
| F5 · Red entre clínicas sin juntar datos, con privacidad diferencial | Proyecto de investigación propio | Revisión legal, comité de ética, consentimiento específico, financiamiento y servidor |
| F6 · Responder con un pulsador, con su propio modelo de tiempo | Proyecto de investigación propio | Especialistas en terapia ocupacional y validación técnica de los tiempos |
| L3b · Llave de cifrado por niño | Antes de usar el perfil de familia con datos reales | Revisión de seguridad aparte |
| Certificado de medición por sesión (propuesta 1) | Después de L11 | Ninguno: casi todo existe |
| «¿De dónde sale este número?» (propuesta 2) | Después de L6 | Ninguno |
| Fiabilidad publicada (propuesta 3) | Piloto 2027 | Datos del piloto; preregistro |
| Adaptación cultural verificable (propuesta 8) | Con la ronda 2 de revisión de ítems | Especialistas (CVI por ítem) |
| Exportación para investigación (propuesta 10) | Con L13 | Ninguno |

