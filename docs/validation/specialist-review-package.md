# Paquete de revisión para especialistas

**Generado por `node tools/paquete-revision.mjs` desde la configuración y el código vigentes (motor 0.2.0, mapa 0.1.0, configuración de actividades nuevas 0.1.0). No se edita a mano.**

Para dos especialistas (nombres por confirmar): **revisión clínica y educativa** (psicología o terapia de lenguaje, con experiencia con niños autistas de 4 a 10 años): mapa de habilidades, actividades nuevas, ítems y pictogramas. **Revisión de medición y modelo matemático** (psicometría o estadística): criterios, umbrales, reglas y modelos. Cada uno acepta por escrito antes de empezar.

## Qué se pide

Revisar lo que la plataforma hace hoy y decir qué está bien, qué está mal y qué cambiar. **Nada de lo que sigue está aprobado ni validado con niños.** Ninguna aprobación se da por supuesta: las actividades nuevas siguen bloqueadas para niños reales hasta que los dos registren su decisión.

Puede revisarse en vivo en el entorno de revisión, `https://autipal-revision.pages.dev` (entran con su correo y un código que les llega; solo datos ficticios marcados como tales): Niños → niño de demostración → Plan de aprendizaje; Actividades → ACT-18 o ACT-19 → Probar en demostración.

## Niveles de validación

1. **Prototipo** (`prototipo`)
2. **Técnicamente probada** (`probada`)
3. **Revisada por especialistas** (`revisada`)
4. **Validada en contexto real** (`validada`)
5. **Preparada para uso educativo** (`educativa`)
6. **Autorizada para investigación** (`investigacion`)

Hoy: el motor, el mapa y las actividades nuevas están en **técnicamente probada** (pruebas automáticas). Ninguna función está revisada, validada en contexto real, preparada para uso educativo ni autorizada para investigación.

## 1. Mapa de habilidades (25 habilidades, 20 dominios)

No es un orden de desarrollo. Prerrequisitos solo sugeridos, con justificación, nunca obligatorios.

| Id | Dominio | Habilidad | Definición operacional | Actividades | Estado | Observación del revisor | Cambio pedido |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HAB-AP-01 | Atención y participación | Participación en la estructura del ensayo | Responde (correcta o incorrectamente) dentro del tiempo límite en los ensayos de un bloque, sin respuestas anticipatorias repetidas. Se mide con la proporción de ensayos con respuesta. | ACT-01 (principal) | propuesta | | |
| HAB-DV-01 | Discriminación visual | Emparejamiento por identidad | Ante una imagen muestra, toca la opción idéntica entre 2 a 4 opciones. | ACT-01 (principal) | propuesta | | |
| HAB-DV-02 | Discriminación visual | Búsqueda de un objetivo conocido | Encuentra un dibujo objetivo, que sigue a la vista, entre 4 a 16 dibujos. | ACT-08 (principal) | propuesta | | |
| HAB-CR-01 | Comunicación receptiva | Identificación receptiva de vocabulario | Ante un concepto presentado como pictograma (V) o como palabra hablada con pictograma (AV), toca otro ejemplar del mismo concepto entre las opciones. | ACT-02 (principal) | propuesta | | |
| HAB-CR-02 | Comunicación receptiva | Comprensión de oraciones | Lee o escucha una oración y toca la escena que la muestra, o verifica si una oración describe una escena. | ACT-04 (principal) | propuesta | | |
| HAB-DA-01 | Discriminación auditiva | Relacionar un sonido con su fuente | Escucha un sonido que no es habla y toca la imagen de lo que lo produce. | ACT-05 (principal) | propuesta | | |
| HAB-DA-02 | Discriminación auditiva | Conciencia fonológica inicial | Escucha una palabra y elige la que rima, la que empieza igual o la que suena igual. | ACT-15 (principal) | propuesta | | |
| HAB-AS-01 | Asociación | Asociación entre representaciones del mismo concepto | Relaciona dos representaciones distintas del mismo referente (pictograma e imagen, sonido e imagen, palabra e imagen). | ACT-02 (secundaria), ACT-05 (secundaria), ACT-03 (secundaria) | propuesta | | |
| HAB-CL-01 | Clasificación | Categorización con regla fija | Coloca cada dibujo de vocabulario temprano en la caja de su categoría; la regla no cambia en el bloque. | ACT-06 (principal) | propuesta | | |
| HAB-FC-01 | Flexibilidad cognitiva | Cambio de criterio de clasificación | Clasifica tarjetas por una dimensión y, cuando la regla cambia, clasifica por la nueva. | ACT-07 (principal) | propuesta | | |
| HAB-MT-01 | Memoria de trabajo y a corto plazo | Reconocimiento tras una demora breve | Reconoce entre 2 a 4 opciones un dibujo que dejó de verse hace 0 a 10 segundos. | ACT-09 (principal) | propuesta | | |
| HAB-SE-01 | Secuenciación | Ordenar los momentos de una historia | Toca en orden de 2 a 5 tarjetas con los momentos de una historia sencilla. | ACT-10 (principal) | propuesta | | |
| HAB-CI-01 | Comprensión de instrucciones | Seguir una instrucción hablada de varios pasos | Escucha una instrucción de 2 o más pasos y toca los dibujos en el orden que dice. | ACT-10 (secundaria) | propuesta | | |
| HAB-RP-01 | Resolución de problemas | Completar un patrón | Elige la figura que continúa una serie que sigue una regla. | ACT-11 (principal) | propuesta | | |
| HAB-FE-01 | Funciones ejecutivas | Responder a una señal y dejar de responder a otra | Toca el estímulo de «sí» cuando aparece y deja sin tocar el de «no». | ACT-13 (principal) | investigacion | | |
| HAB-FE-02 | Funciones ejecutivas | Ajustar la elección con la retroalimentación | Elige más veces el cofre que tiene la estrella más seguido y cambia cuando la ventaja pasa al otro. | ACT-12 (principal) | investigacion | | |
| HAB-SO-01 | Habilidades sociales y comunicación funcional | Relacionar una expresión dibujada con el nombre de su emoción | Elige el pictograma de la emoción de un rostro dibujado. | ACT-14 (principal) | propuesta | | |
| HAB-AC-01 | Habilidades académicas iniciales | Relacionar palabra escrita e imagen | Lee una palabra o una frase escrita y toca su dibujo. | ACT-03 (principal) | propuesta | | |
| HAB-AC-02 | Habilidades académicas iniciales | Formar una palabra en orden | Forma el nombre de un dibujo tocando sus sílabas o sus letras en orden, o una frase con sus palabras. | ACT-16 (principal) | propuesta | | |
| HAB-CE-01 | Comunicación expresiva | Pedir lo que quiere con su forma de comunicación | Produce una petición con habla, pictograma, dispositivo generador de voz, seña o gesto. Lo registra el profesional; la tableta todavía no tiene actividad. | Propuesta ACT-19 «Elige y pide» (docs/education/activity-framework.md). | propuesta | | |
| HAB-AU-01 | Autonomía | Elegir entre opciones | Elige entre 2 o más opciones cuando se le ofrecen, con su forma de comunicación. Cualquier elección es válida: no hay respuesta correcta. | Propuesta ACT-19 «Elige y pide». | propuesta | | |
| HAB-HA-01 | Habilidades adaptativas | Ordenar los pasos de una rutina diaria | Ordena los pasos de una rutina conocida (lavarse las manos, vestirse) representados con fotografías o pictogramas. | Propuesta ACT-18 «Mi rutina» (docs/education/activity-framework.md). | propuesta | | |
| HAB-AF-01 | Aprendizaje funcional | Usar un concepto aprendido fuera de la tableta | Señala, pide o usa en la vida diaria un concepto que alcanzó el criterio en la tableta. Lo registra el profesional. | Fuera de la tableta | propuesta | | |
| HAB-AJ-01 | Atención conjunta | Compartir el foco con otra persona | Lo registra el profesional según su propio instrumento. AutiPal no la mide ni la infiere de la mirada. | Fuera de la tableta | fuera_de_alcance | | |
| HAB-IM-01 | Imitación | Imitar una acción modelada | Lo registra el profesional. AutiPal no la mide. | Fuera de la tableta | fuera_de_alcance | | |

**Preguntas**: ¿Las definiciones son observables y correctas? ¿Falta o sobra alguna habilidad? ¿Los dominios fuera de la tableta (atención conjunta, imitación) deben quedarse fuera? ¿Algún prerrequisito sugerido es inadecuado?

## 2. Criterios de dominio, consolidación, retención y generalización

| Criterio | Valor | Fuente |
| --- | --- | --- |
| θ* (precisión mínima) | 70 % | A9 del Protocolo, decisión D5 |
| Confianza P(θ > θ*) | 95 % | A9 |
| Oportunidades mínimas | 20 respuestas sin apoyo | Motor |
| Sesiones mínimas | 2 | Motor |
| Seguimiento por ensayo (BKT) | P(L) ≥ 95 % con L0 0.2, T 0.1, S 0.1 declarados; G = 1/opciones | Corbett y Anderson (1995) |
| Retención | Precisión ≥ θ* en una sesión con 5 respuestas o más tras 7 días o más sin práctica; repetir el mismo día o el siguiente no cuenta | Motor |
| Generalización | Variación de al menos una dimensión: otra actividad, otra modalidad, sondas con ejemplar reservado o registro fuera de la tableta (ACT-20) | Motor y Catálogo 7.3 |
| Consolidada | Dominio + retención + generalización (si la habilidad la admite) | Motor |

Estados del mapa visual (no son niveles clínicos): Sin información suficiente, En observación, En práctica, Evidencia emergente, Evidencia consistente, Retención observada, Generalización observada.

**Preguntas (revisión de medición)**: ¿θ* 70 % con 95 % y 20 respuestas en 2 sesiones es razonable para tareas de 2 a 4 opciones? ¿Los parámetros declarados de BKT son plausibles o conviene otro esquema hasta tener datos? ¿7 días es un intervalo adecuado para hablar de retención?

## 3. Umbrales de dificultad

Relativos al azar g = 1/opciones: bajo = g + 0.3(1 − g), alto = g + 0.8(1 − g); se exige probabilidad posterior > 80 %. Con menos de 12 respuestas: «datos insuficientes». Omisiones ≥ 30 % → «parece difícil» (sin leerlo como falta de capacidad). Apoyo ≥ 30 % → no se propone subir. La velocidad nunca decide.

| Opciones | Azar | Umbral bajo | Umbral alto |
| --- | --- | --- | --- |
| 2 | 50 % | 65 % | 90 % |
| 3 | 33 % | 53 % | 87 % |
| 4 | 25 % | 48 % | 85 % |

**Preguntas**: ¿Los cortes son adecuados? ¿Debería existir un margen distinto por actividad?

## 4. Reglas de recomendación

Nivel de evidencia de la práctica que propone cada regla (F4). Clasificación propuesta por el equipo; pendiente de confirmar por los especialistas. Se pide confirmarlo o corregirlo. En todas las reglas, los umbrales que las disparan son propuestas sin validar con niños.

**Hallazgo de MOD-28 (robustez de la decisión).** Con la ventana de 20 respuestas, el umbral alto de cada banda y la certeza de 0,8, toda decisión «parece fácil» queda a 1 o 2 errores de cambiar, con 2, 3, 4 o 6 opciones. ¿Es la prudencia deseada para subir de banda, o conviene otra ventana u otra certeza?

| Regla | Qué propone | Fundamento | Nivel de evidencia (propuesto) | Observación | Cambio |
| --- | --- | --- | --- | --- | --- |
| REC-01 | Planear pausas y sesiones más cortas | Dos sesiones seguidas terminadas por malestar o cansancio, o las omisiones suben en la segunda mitad. El niño puede detener la actividad sin penalización (sección 8 del plan); la pausa guiada ACT-17 es previsible y la inicia el terapeuta. | Propuesta del equipo sin validar | | |
| REC-02 | Bajar un nivel | La banda parece difícil (MOD-20). Bajar un nivel mantiene oportunidades de acierto; no implica falta de capacidad. | Propuesta del equipo sin validar | | |
| REC-03 | Ajustar el apoyo sin bajar de banda | La banda más fácil parece difícil: conviene cambiar el apoyo, la modalidad o la duración, no exigir más. | Práctica basada en evidencia en autismo | | |
| REC-04 | Subir un nivel | La banda parece fácil, con poco apoyo y pocas omisiones (MOD-20). | Propuesta del equipo sin validar | | |
| REC-05 | Desvanecer el apoyo | Desvanecimiento gradual de apoyos (prompting y prompt fading, práctica basada en evidencia; Steinbrenner et al., 2020). | Práctica basada en evidencia en autismo | | |
| REC-06 | Completar datos | Sin datos suficientes, cualquier cambio sería una suposición. | Principio de medición o de práctica clínica | | |
| REC-07 | Revisar la calidad del dato | Datos de calidad baja (Modelo 3.4): antes de decidir, revisar calibración, autoprueba y entorno. | Principio de medición o de práctica clínica | | |
| REC-08 | Repaso para comprobar la retención | Práctica distribuida (Cepeda et al., 2006): un repaso tras días sin práctica muestra si lo aprendido se sostiene. | Evidencia en otras poblaciones | | |
| REC-09 | Probar la generalización | Un dominio en la tarea no basta: otra modalidad, otro ejemplar u otra actividad (Catálogo 7.3). | Principio de medición o de práctica clínica | | |
| REC-10 | Revisar un objetivo | Objetivo activo sin práctica reciente, o con su habilidad consolidada en la tarea. | Principio de medición o de práctica clínica | | |
| REC-11 | Definir objetivos individualizados | Sin objetivos, el motor solo describe. Los objetivos los fija el profesional según las fortalezas, necesidades y contexto del niño. | Principio de medición o de práctica clínica | | |
| REC-12 | Registrar el contexto del niño | La personalización usa lo que dicen o confirman quienes conocen al niño, nunca el diagnóstico. | Principio de medición o de práctica clínica | | |
| OPO-01 | Siguiente mejor oportunidad de aprendizaje | Alternativas ordenadas por criterios explícitos (objetivo activo, calidad del dato, tipo de oportunidad, práctica reciente). No es un itinerario: el profesional elige o propone otra. | Propuesta del equipo sin validar | | |

## 5. Reglas de seguridad (nivel 1)

| Regla | Qué impide | Observación | Cambio |
| --- | --- | --- | --- |
| R1 | En el modo de estudio el motor no recomienda nada: el Protocolo fija lo que se hace en cada sesión. | | |
| R2 | Sin consentimiento vigente no se planean sesiones con el niño. | | |
| R3 | El terapeuta fijó la banda de esta actividad: el motor no propone cambiarla. | | |
| R4 | La dificultad cambia como máximo un nivel por recomendación y solo a una banda que existe. | | |
| R5 | Con datos de calidad baja no se propone cambiar la dificultad. | | |
| R6 | Con datos insuficientes no se propone cambiar la dificultad: primero se recogen más. | | |
| R7 | Solo pueden respaldar una recomendación los componentes habilitados en el registro de modelos. | | |
| R8 | El motor no propone por su cuenta actividades de investigación (ACT-12 y ACT-13). | | |
| R9 | El contexto del niño indica que el audio no le conviene: no se propone audio. | | |
| R10 | Después de señales de malestar o cansancio no se propone subir la dificultad. | | |
| R11 | Cada recomendación debe explicar qué, por qué, con qué datos, con qué evidencia, con qué incertidumbre, qué se espera y cómo se evaluará. | | |

**Preguntas (revisión clínica)**: ¿Alguna recomendación podría causar daño o malestar? ¿Falta alguna regla de seguridad? ¿La regla de pausa (dos sesiones terminadas por malestar o cansancio) es sensible y específica?

## 6. Componentes que respaldan recomendaciones

| Id | Componente | Supuestos | Mínimo | Limitaciones |
| --- | --- | --- | --- | --- |
| MOD-17 | Seguimiento bayesiano del conocimiento (BKT) | Estado binario; sin olvido; G = 1/opciones. | Una oportunidad; el dominio pide 20 en 2 sesiones | Hipótesis: con parámetros no estimados es una guía, no una medida. |
| MOD-18 | Dominio de habilidades (Beta–Bernoulli) | Ensayos intercambiables. | 20 respuestas en 2 sesiones | Dominio en la tarea, no competencia en la vida diaria. |
| MOD-19 | Recomendador por reglas explicables | Las reglas son propuestas educativas, no clínicas. | El de cada regla | Un bandido contextual que experimente solo con niños queda descartado: toda prueba la decide el profesional (n-de-1). |
| MOD-20 | Patrones de dificultad | Umbrales propuestos. | 12 respuestas | Un error no es falta de capacidad; la velocidad no decide. |
| MOD-21 | Generalización | La sonda es comparable en dificultad. | 3 sondas o 5 respuestas por modalidad | Generalizar en la tableta no es generalizar en la vida diaria. |
| MOD-22 | Retención y olvido | Los días sin práctica son el intervalo relevante. | 5 respuestas en la sesión tras 7 días | No ajusta una curva de olvido: con pocos puntos no sería fiable. |
| MOD-25 | Anomalías en la calidad del dato | Las reglas son conservadoras. | Ninguno | Puede marcar sesiones válidas; no borra nada. |
| MOD-26 | Evaluación descriptiva de decisiones | Ninguno causal. | 3 sesiones después | Antes y después no prueba causa: maduración, práctica y otras terapias también cambian. |

Catálogo completo de 27 componentes: `docs/models/catalogo-ampliado.md`.

## 7. Actividades nuevas

### ACT-18 «Mi rutina» (versión 0.2.0)

- Objetivo: Describir si el niño ordena los pasos de una rutina diaria conocida, representados con imágenes y una frase de acción.
- Respuesta: Tocar los pasos en orden. También: el adulto registra el orden que el niño indica señalando, diciendo o con su comunicación aumentativa.
- Corrección: Correcto si el orden tocado es igual al de la rutina. Se registra la primera posición distinta. No hay límite de tiempo.
- Bandas: B1 2 pasos: primero y último.; B2 3 pasos.; B3 4 pasos.; B4 4 pasos y una tarjeta que no pertenece a la rutina (no se toca).
- Registro: rutina, banda, orden_esperado, orden_tocado, primer_error, completada, apoyo, modalidad, detenida, variante, version
- Indicadores: Rutinas ordenadas sin apoyo sobre rutinas presentadas. Lectura no permitida: «Es independiente en su rutina».
- Documento: `docs/education/act-18-mi-rutina.md`
- Decisión de la revisión clínica (nombre: ____): ☐ aprobada ☐ con cambios ☐ no aprobada — fecha: ____
- Decisión de la revisión de medición (nombre: ____): ☐ aprobada ☐ con cambios ☐ no aprobada — fecha: ____

### ACT-19 «Elige y pide» (versión 0.2.0)

- Objetivo: Ofrecer al niño elegir entre opciones y pedir con un pictograma, y registrar sus elecciones y cómo las comunicó.
- Respuesta: Cualquier forma válida: tocar el pictograma; dos interruptores (pasar y elegir, sin temporizador); o el adulto registra la elección que el niño hizo señalando, hablando, con señas o con su dispositivo.
- Corrección: No hay respuesta correcta. No tiene precisión ni criterio de dominio y el motor no la usa para la dificultad.
- Bandas: B1 2 opciones.; B2 3 opciones.; B3 4 opciones.; B4 Frase «Quiero» + objeto: el niño toca «Quiero» y después el objeto.
- Registro: opciones, elegido, modalidad, frase_completa, entregado, detenida, variante, version
- Indicadores: Elecciones registradas y forma de comunicación usada. Lectura no permitida: «Prefiere X» (una elección no es una preferencia estable).
- Documento: `docs/education/act-19-elige-y-pide.md`
- Decisión de la revisión clínica (nombre: ____): ☐ aprobada ☐ con cambios ☐ no aprobada — fecha: ____
- Decisión de la revisión de medición (nombre: ____): ☐ aprobada ☐ con cambios ☐ no aprobada — fecha: ____

### ACT-20 «Lo uso en mi día» (versión 0.1.0)

- Objetivo: Registrar oportunidades de generalización: cuándo y dónde el niño usó fuera de la tableta una habilidad trabajada.
- Respuesta: No aplica: es un registro del adulto.
- Corrección: No aplica. Es una observación, no una medición estandarizada.
- Bandas: no aplica
- Registro: habilidad, contexto, situacion, apoyo, observacion, fuente, fecha, evidencia
- Indicadores: Número de contextos con uso registrado por habilidad, separado por fuente. Lectura no permitida: tratarlo como puntuación.
- Documento: `docs/education/act-20-lo-uso-en-mi-dia.md`
- Decisión de la revisión clínica (nombre: ____): ☐ aprobada ☐ con cambios ☐ no aprobada — fecha: ____
- Decisión de la revisión de medición (nombre: ____): ☐ aprobada ☐ con cambios ☐ no aprobada — fecha: ____

## 8. Asistente con IA

Diez tareas; ninguna decide. Salida con bloques que separan observaciones, datos, interpretaciones, propuestas y contenido generado; verificación de números contra la entrada. Sin intermediario publicado hoy. **Pregunta**: ¿qué tareas consideran útiles y cuáles riesgosas para el uso con familias?

## 9. Limitaciones conocidas

- Nada está validado con niños; los datos de la demostración son simulados con el motor real y están marcados como ficticios.
- Los umbrales y reglas son propuestas del equipo, no estimaciones.
- Las comparaciones antes y después son descriptivas; la causalidad solo con planes n-de-1.
- ACT-03 a ACT-17 siguen con contenido propuesto (D8).
- Los registros de la familia (ACT-20) son observaciones, no mediciones.

## 10. Pictogramas propios (banco 0.2.0)

Desde el 24 de diciembre de 2026 la plataforma usa solo pictogramas dibujados para AutiPal: se retiraron los de ARASAAC porque su licencia no permite el uso comercial. Se usan en ACT-02 (ficha 0.6.0: la consigna de cada ítem y la práctica), ACT-06 (ficha 0.3.0: los emblemas de las cajas), los prototipos ACT-18 y ACT-19, y la pantalla de fin de bloque. Ningún ítem cambió de concepto, opciones ni orden; solo la imagen de la consigna. Cada ensayo guarda la versión de su ficha, así que se distingue qué juego se usó en cada sesión.

Hoja con los 61: `docs/design/capturas/pictogramas-propios.png`. En la demostración: Actividades → ACT-02 «Pictograma e imagen» (vista del adulto con todos los ítems).

Puntos a revisar en especial:
- Partes del cuerpo (cabeza, nariz, dientes, panza, pelo): se dibuja la parte sola, sin una flecha que la señale sobre una figura.
- Variantes elegidas: pan = bolillo; galleta = de chispas; zapato = tenis escolar; tren = locomotora; camión = autobús urbano.
- «Terminar» es una flecha que se detiene contra una barra, sin palomita (la palomita significa «respuesta correcta»).
- Que cada pictograma corresponda a las tres fotografías de su ítem y se reconozca a 2,5 cm en la tableta calibrada.

| Concepto | Archivo | ¿Se reconoce y coincide con las fotografías? | Cambio pedido |
| --- | --- | --- | --- |
| perro | `assets/picto/perro.svg` | | |
| gato | `assets/picto/gato.svg` | | |
| pájaro | `assets/picto/pajaro.svg` | | |
| caballo | `assets/picto/caballo.svg` | | |
| pollito | `assets/picto/pollito.svg` | | |
| pato | `assets/picto/pato.svg` | | |
| vaca | `assets/picto/vaca.svg` | | |
| araña | `assets/picto/arana.svg` | | |
| mariposa | `assets/picto/mariposa.svg` | | |
| conejo | `assets/picto/conejo.svg` | | |
| leche | `assets/picto/leche.svg` | | |
| galleta | `assets/picto/galleta.svg` | | |
| pan | `assets/picto/pan.svg` | | |
| plátano | `assets/picto/platano.svg` | | |
| paleta | `assets/picto/paleta.svg` | | |
| tortilla | `assets/picto/tortilla.svg` | | |
| manzana | `assets/picto/manzana.svg` | | |
| huevo | `assets/picto/huevo.svg` | | |
| naranja | `assets/picto/naranja.svg` | | |
| pastel | `assets/picto/pastel.svg` | | |
| cuchara | `assets/picto/cuchara.svg` | | |
| vaso | `assets/picto/vaso.svg` | | |
| peine | `assets/picto/peine.svg` | | |
| plato | `assets/picto/plato.svg` | | |
| llaves | `assets/picto/llaves.svg` | | |
| teléfono | `assets/picto/telefono.svg` | | |
| jabón | `assets/picto/jabon.svg` | | |
| escoba | `assets/picto/escoba.svg` | | |
| almohada | `assets/picto/almohada.svg` | | |
| cepillo de dientes | `assets/picto/cepillo-de-dientes.svg` | | |
| zapato | `assets/picto/zapato.svg` | | |
| calcetín | `assets/picto/calcetin.svg` | | |
| pantalón | `assets/picto/pantalon.svg` | | |
| suéter | `assets/picto/sueter.svg` | | |
| sombrero | `assets/picto/sombrero.svg` | | |
| lentes | `assets/picto/lentes.svg` | | |
| playera | `assets/picto/playera.svg` | | |
| vestido | `assets/picto/vestido.svg` | | |
| short | `assets/picto/short.svg` | | |
| falda | `assets/picto/falda.svg` | | |
| carro | `assets/picto/carro.svg` | | |
| avión | `assets/picto/avion.svg` | | |
| carreola | `assets/picto/carreola.svg` | | |
| bicicleta | `assets/picto/bicicleta.svg` | | |
| tren | `assets/picto/tren.svg` | | |
| moto | `assets/picto/moto.svg` | | |
| barco | `assets/picto/barco.svg` | | |
| camión | `assets/picto/camion.svg` | | |
| camión de bomberos | `assets/picto/camion-de-bomberos.svg` | | |
| helicóptero | `assets/picto/helicoptero.svg` | | |
| boca | `assets/picto/boca.svg` | | |
| mano | `assets/picto/mano.svg` | | |
| cabeza | `assets/picto/cabeza.svg` | | |
| ojo | `assets/picto/ojo.svg` | | |
| pie | `assets/picto/pie.svg` | | |
| pelo | `assets/picto/pelo.svg` | | |
| dientes | `assets/picto/dientes.svg` | | |
| nariz | `assets/picto/nariz.svg` | | |
| panza | `assets/picto/panza.svg` | | |
| oreja | `assets/picto/oreja.svg` | | |
| fin de bloque («terminar») | `assets/picto/terminar.svg` | | |

## 11. Registro de observaciones y cambios

| Fecha | Revisor | Sección | Observación | Cambio acordado | Versión que lo incorpora |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

Cuando haya una decisión, se registra aquí y en `config/actividades-prototipo.json` (campo `revision` de cada actividad: `{ "decision": "aprobada", "fecha": "AAAA-MM-DD", "revisor": "…" }`), con su entrada en `docs/decisiones/registro.md`. Solo entonces la compuerta permite el uso con niños reales.
