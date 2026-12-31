# AutiPal gana mostrando cada dato

AutiPal no debe competir por tener más IA, sino por ser la plataforma cuyos datos y propuestas el terapeuta puede comprobar en segundos. Las grandes ya redactan notas de sesión con IA, pero ninguna página revisada publica cuánto se equivoca. Ahí está tu espacio: una nota lista al cerrar la sesión, un registro que se puede corregir, propuestas que enseñan sus cuentas y un registro de cuándo el niño quiso parar, todo en español y sin internet. El motor de reglas debe seguir proponiendo y la IA solo debe redactar. Para que la interfaz no parezca hecha por IA, quita los nombres gigantes, los campos de color sin función y la carátula circular donde se leen datos; la identidad debe salir de tu mascota y de las palabras de los terapeutas. El límite: **no encontré ningún ensayo de estas funciones con terapeutas de autismo**, así que «la mejor» es una meta por demostrar, no algo que hoy puedas anunciar.

**Cómo leer las etiquetas.** **[Evidencia]**: estudio o dato oficial. **[Proveedor]**: lo dice la empresa, sin comprobar. **[Opinión]**: criterio de diseñadores o guías. **[Norma]**: texto legal u oficial, leído sin abogado. **[Inferencia]**: conclusión mía. **[AutiPal]**: lo que vi en el código y en las capturas de la versión 7; ya hay cambios posteriores en curso.

## El mercado ya redacta notas, pero no demuestra que acierte

**[Proveedor]** CentralReach dice haber redactado 5.8 millones de resúmenes y ahorrar 8 horas por semana a cada técnico, sin explicar cómo lo calculó ([CentralReach](https://morningstar.com/news/pr-newswire/20260922fl52689/centralreach-launches-reportdraftai-to-cut-the-manual-work-behind-aba-reports)). RethinkBH ([comunicado](https://www.prnewswire.com/news-releases/rethinkbh-session-note-ai-sets-the-pace-for-aba-clinician-workflow-302705126.html)) y Hi Rasmus ([página](https://hirasmus.com/?p=8578)) ofrecen lo mismo.

**[Evidencia]** Lo medido es más modesto. En medicina, un ensayo con 66 profesionales encontró **0.36 horas menos al día** ([Afshar, 2025](https://doi.org/10.1056/aioa2500945)). En otro con 238 médicos, una herramienta redujo 9.5 % el tiempo de nota y la otra no tuvo efecto claro ([Lukac, 2025](https://doi.org/10.1056/aioa2501000)). No prometas horas: mídelas.

**[Evidencia]** La necesidad sí existe. En 322 analistas de conducta y personas en formación de Estados Unidos, el trabajo indirecto ocupó cerca del **46 % de las horas**, sumando papeleo, capacitación y colaboración ([Schreck, 2025](https://link.springer.com/article/10.1007/s40617-025-01113-5)). Algunas reseñas se quejan de curvas de aprendizaje largas y datos perdidos ([Capterra](https://capterra.com/p/140743/CentralReach/)), y una, de respuestas incorrectas guardadas como correctas ([App Store](https://apps.apple.com/app/id1544967962)).

**[Inferencia]** Tu ventaja es ser pequeña, estar en español y poder explicarse. Hi Rasmus solo declara inglés, y RethinkBH, inglés e italiano.

## Ocho mejoras, ordenadas por valor para el terapeuta

El orden es **[Inferencia]**: ningún estudio compara estas funciones.

| # | Qué mejorar | Cómo está hoy [AutiPal] | Por qué |
|---|---|---|---|
| 1 | **Nota de sesión al cerrar**, con plantilla fija; el terapeuta la completa y firma | Hay resumen del bloque y registros; no vi una nota firmable | [Norma] Las notas llevan fecha, hora, nombre y firma ([NOM-004](https://www.gob.mx/cms/uploads/attachment/file/512094/NOM-004-SSA3-2012.pdf)) |
| 2 | **Corregir o anular un ensayo** en un toque, dejando rastro | Se marca el apoyo y se deshace un cambio de nivel; no vi cómo anular un ensayo | [Inferencia] Un toque mal guardado contamina todo lo demás: gráfica, propuesta y nota |
| 3 | **Copia cifrada que la clínica pueda restaurar** en otra tableta | Los datos se cifran y se exportan; no vi una restauración para la clínica | [Norma] La NOM-004 pide conservar el expediente al menos 5 años; una tableta robada sin copia lo impide |
| 4 | **Propuesta que enseña sus cuentas** | Muy avanzada: explica el porqué y guarda la decisión | [Evidencia] Cinco expertos coincidieron en solo 75 % de gráficas simuladas ([Lanovaz, 2021](https://consensus.app/papers/details/w:74c620ba-701a-4b43-a53e-8c50b0d92379/)) |
| 5 | **Gráfica con una frase**: «Aún no se distingue un cambio» | Hay gráficas; falta que una mande | [Evidencia] Un diagrama de decisión mejoró la lectura de gráficas en 32 docentes en formación ([LaLonde, 2023](https://consensus.app/papers/details/w:d5bb5a53-cbf9-47bf-9df4-a99ac695bc02/)) |
| 6 | **Nivel de ayuda por ensayo** | Existe, opcional | [Evidencia] Anotar la ayuda hizo más sensible el registro; 11 niños ([Lerman, 2011](https://consensus.app/papers/details/w:f72ffb98-bd35-4b81-9936-0d70fe2546f5/)) |
| 7 | **Resumen para la familia** aprobado por el terapeuta | Ya existe con frases fijas, sin IA | [Inferencia] Consérvalo así: qué se hizo y qué se decidió, sin propuestas del motor |
| 8 | **Registro de asentimiento**: el niño elige, pausa o termina, y nunca cuenta como error | «Petición del niño o de la familia» es un solo motivo mezclado | [Opinión] Una guía de 2026 pide medir el asentimiento y su retiro ([DOI](https://doi.org/10.1007/s40617-024-00918-0)) |

**La número 8 va al final solo porque ahorra poco trabajo.** No la vi en ninguna plataforma revisada y yo la pondría como condición para lanzar. Registra lo observable, como «tocó parar», nunca emociones supuestas.

**[Inferencia]** Deja fuera por ahora calificar ensayos por video, pulseras o detección de emociones, dar objetivos por logrados sin el terapeuta y mandar datos identificables a una IA en la nube. Sobre el video, en una prueba de concepto un modelo reconoció bien solo entre **18 y 40 %** de los casos que no debía marcar ([Du, 2026](https://consensus.app/papers/details/w:3fc1745f-b778-4758-add5-effcc360e10e/)).

## La IA redacta; las reglas proponen y el terapeuta decide

**[Evidencia]** Al reunir 106 experimentos, las personas con IA perdieron rendimiento en tareas de decisión y lo ganaron al crear contenido ([Vaccaro, 2024](https://doi.org/10.1038/s41562-024-02024-1)). Además, en 198 gráficas clínicas una regla simple coincidió con los evaluadores en **84 %**, casi igual que un modelo de aprendizaje automático, con 85 % ([Taylor, 2022](https://consensus.app/papers/details/w:264b1b9a-f645-4cbb-967a-6394da122b6d/)).

**[Evidencia]** «Un profesional lo revisa» no basta como protección. Con sugerencias equivocadas, 44 médicos ya capacitados en IA bajaron de **84.9 a 73.3 %** de aciertos ([Qazi, 2026](https://doi.org/10.1056/AIoa2501001)). Explicar tampoco corrigió de forma clara el daño de un modelo sesgado ([Jabbour, 2023](https://doi.org/10.1001/jama.2023.22295)). La explicación ayuda cuando abarata comprobar el consejo ([Vasconcelos, 2023](https://consensus.app/papers/details/w:9e953f16-e06d-44dc-96a9-21da7b450b97/)). Por eso la tarjeta debe mostrar cuentas. Ejemplo con números inventados:

> **Propuesta: pasar al nivel 3 en «Cambia la regla».**
> Por qué: 13 de 15 correctas sin ayuda en las últimas 2 sesiones (rango probable: 62 a 96 %).
> Qué la cambiaría: menos de 10 de 15 en las próximas.
> [ Usar ]  [ Cambiar ]  [ No usar hoy ]

De ahí salen cuatro cambios. **[Inferencia]** Primero, los tres botones deben pesar igual: hoy «De acuerdo» es el destacado y el motivo solo se pregunta al rechazar, lo que empuja a aceptar. **[Norma]** Un lineamiento mexicano de 2026 pide anotar por qué se aceptó *o* se rechazó la sugerencia ([Secretaría de Salud](https://innova.unam.mx/wp-content/uploads/2026/08/Lineamiento_ImpEvalMon_TecBased_IA.pdf)); no pude confirmar su publicación en el Diario Oficial ni si alcanza a reglas fijas. **[Inferencia]** Pide el motivo con un toque y solo en decisiones importantes: en un hospital, 88.3 % de los motivos escritos para ignorar alertas eran caracteres sin sentido ([Jin, 2024](https://doi.org/10.5582/ddt.2024.01012)).

Segundo, pregunta antes «¿tú qué harías?», solo al cambiar de nivel, retirar ayuda o cerrar un objetivo. **[Evidencia]** Con consejos engañosos, decidir antes mejoró el acierto de docentes en formación ([Yan, 2026](https://consensus.app/papers/details/w:85de5d75-66c9-4c52-883c-6ddb6f746ef5/)), aunque otros estudios no hallaron ventaja ([Cabitza, 2023](https://consensus.app/papers/details/w:bdfb8be8-71f4-41dd-a6b5-ed56eb5cc37a/)). Tercero, di qué falta: «Hay 8 respuestas; se necesitan 12», en vez de «datos insuficientes». **[Evidencia]** Un rango numérico casi no afecta la confianza; decir solo que hay incertidumbre sí la baja ([Kerr, 2023](https://consensus.app/papers/details/w:9144f918-aa94-4d85-ae41-39a3e6c117d1/)). Cuarto, no muestres un porcentaje de «confianza del sistema» hasta comprobar con datos reales que acierta. El lineamiento lo pide «cuando proceda»: consúltalo con un abogado.

**En la nota, la app escribe hechos y deja vacía la interpretación.** **[Evidencia]** En 356 notas médicas con IA hubo omisiones en 18 % e invenciones en 11.5 %, y 14.9 % de las notas con registro de edición quedaron sin tocar ([Taylor, 2026](https://consensus.app/papers/details/w:0204f3a7-1509-4902-867e-790cbdf0e313/)). **[Inferencia]** Una plantilla no inventa cifras, pero sí omite lo que la tableta no vio. Termínala con «¿Qué falta?» y marca el origen de cada línea: registrado por la app, escrito por ti o redactado automáticamente. **[AutiPal]** El asistente de IA ya define diez tareas y su servidor no está publicado. Yo lanzaría una sola: pulir la redacción de la nota.

## Lo que delata a la interfaz es la falta de oficio propio

**[Evidencia]** Al comparar páginas hechas con IA y sitios reales, lo que las separó fue la estructura y el contenido escaso, no el aspecto de la captura ([prepublicación, 2026](https://arxiv.org/html/2612.04369)). **[Opinión]** Los diseñadores ya señalan una segunda generación de clichés: titular gigante, cifra protagonista, bordes gruesos, sombras duras ([Impeccable](https://impeccable.style/slop)) y pastillas en todo ([Falia](https://falia.co/en/insights/web-design/spot-ai-built-website/)). **[Inferencia]** Varias guías para «no parecer IA» recomiendan justo color plano y titulares enormes: cambiar de paleta solo cambia de cliché.

**[AutiPal]** La versión 7 cae en parte de esto. El inicio es un campo verde casi vacío con una carátula radial y un nombre que ocupa cerca del 15 % del alto. El cierre de sesión muestra «ACT-02», «Banda B2, modalidad AV» y «Fase 3», códigos que un terapeuta nuevo no entenderá; los cambios en curso ya empiezan a traducirlos.

| Quita | Pon en su lugar | Base |
|---|---|---|
| Carátula circular para leer resultados | Tira horizontal por fecha, con el mismo eje siempre | [Evidencia] Ubicar una hora tomó 5.2 s en gráficas lineales y 7.4 en radiales, con público general ([Waldner, 2019](https://arxiv.org/pdf/1907.13534)) |
| Nombre gigante y pantalla llena de color | Título de 24 a 32 px y la lista de niños con lo que toca hoy | [Inferencia] |
| Pastillas como botón | Un radio tomado de la curva de la mascota; pastilla solo en filtros | [Opinión] |
| Códigos internos | «Pictograma e imagen, nivel 2, con imagen y sonido» | [Inferencia] |
| «La IA puede sugerir» y destellos | La fuente real: «Regla de avance», «Redactado automáticamente» | [Evidencia] En 107 respuestas, nadie asoció los destellos con IA ([NN/g, 2024](https://nngroup.com/articles/ai-sparkles-icon-problem/)) |
| «Sesión completada con éxito» | «Sesión guardada, 14:32» | [Evidencia] En español, los modelos usan más adjetivos y más oraciones ([RAEL, 2025](https://matrix.aesla.org.es/RAEL/article/download/666/362/2949)) |

Si la carátula te gusta, déjala solo como emblema pequeño junto al nombre.

**La identidad debe salir de tu mascota, sin repetirla.** Duolingo convirtió la forma de su búho en un alfabeto propio ([Johnson Banks](https://www.johnsonbanks.co.uk/templates/work/duolingo)). **[Inferencia]** Tu logotipo tiene dos rasgos aprovechables: la cara en forma de corazón y la curva de los brazos que abrazan. Elige uno y úsalo en cuatro lugares como máximo: la marca de sección actual, el recorte del dibujo del niño, entre 8 y 12 iconos propios y las pantallas vacías. Que los trace una persona desde el archivo original.

**Ese rasgo nunca debe tocar un dato.** **[Evidencia]** Una gráfica sobria obtuvo 5.04 de 7 en credibilidad y una de caricatura 3.76; la letra manuscrita fue lo peor y el color no restó ([Song, 2025](https://faculty.cc.gatech.edu/~john.stasko/papers/vis25-credibility.pdf)). **[Inferencia]** La mascota tampoco debe opinar, firmar sugerencias ni festejar resultados.

**[Inferencia]** La señal de oficio más barata son los casos que una plantilla olvida: niño sin sesiones, consentimiento retirado, sesión interrumpida, tableta sin conexión y la diferencia entre cero, no medido y no aplica.

## Antes de vender: tres dudas legales y una prueba barata

**[Norma]** Pregunta tres cosas a un abogado. Primero, si AutiPal cuenta como expediente electrónico y si estas normas obligan a terapeutas que no son personal de salud: la [NOM-024](https://dof.gob.mx/nota_detalle.php?codigo=5280847&fecha=30/11/2012) exigiría certificación, y presentarla como herramienta que exporta al expediente de la clínica es la ruta prudente. Segundo, quién firma por el niño: los datos sensibles piden consentimiento expreso y por escrito ([ley de datos personales, 2025](https://www.ordenjuridico.gob.mx/Documentos/Federal/html/wo125102.html)). Tercero, si el lineamiento de IA te aplica.

**La prueba de 5 a 8 terapeutas debe incluir propuestas equivocadas a propósito.** Mide cuántas malas rechazan, cuántas buenas usan y cuántos segundos tardan. No te guíes solo por el gusto. **[Evidencia]** Con 199 personas, los diseños que más protegían del exceso de confianza fueron los peor calificados ([Buçinca, 2021](https://consensus.app/papers/details/w:73713e06-5efc-4c9b-b0da-7408bdb871aa/)). Para la identidad, tapa el logotipo y muestra una captura junto a tres productos ajenos; si no reconocen la tuya, falta carácter.

**Orden de trabajo [Inferencia].** Primero, corregir ensayos, copia restaurable y asentimiento, porque protegen al niño y al dato. Después, la nota y los tres botones iguales; luego, la limpieza visual y la tira de tiempo; al final, los iconos y la IA que redacta.

## Conclusión

Una pantalla con datos reales, casos raros y palabras del oficio es más útil y también más difícil de confundir con una plantilla. El riesgo es seguir rediseñando el aspecto mientras faltan funciones que ninguna paleta sustituye.

Para competir, publica algo comprobable: cuántas propuestas de cada regla se rechazaron, por qué y qué se observó después. No vi que ninguna plataforma revisada lo haga. Que casi todas se acepten sería una alarma, no un éxito. Casi toda la evidencia citada viene de medicina o del público general, y la mayoría de los estudios se leyó solo en resumen: revísalos completos antes de citarlos en un documento formal.
