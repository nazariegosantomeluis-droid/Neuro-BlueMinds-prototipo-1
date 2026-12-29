# Rediseñar AutiPal para usarla sin capacitación

AutiPal debe abrir en una lista clara de niños. Al tocar uno aparece su ficha con un solo botón destacado, «Empezar sesión», y el primer ensayo queda a tres toques o menos. No hace falta un recorrido de bienvenida: el terapeuta aprende con un niño de ejemplo y con ayudas de una frase justo donde las necesita. Para que no parezca hecha por IA hay que quitar cosas: el marco oscuro, las tarjetas repetidas, los iconos de adorno y las explicaciones. El dato que más pesa viene del estudio más parecido que se encontró, una plataforma italiana de autismo: 18 terapeutas la calificaron con **97 de 100 en facilidad de uso, pero con 65 en «puedo aprenderla sin ayuda»** ([SUPER, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8615374/)). Una app puede gustar mucho y aun así necesitar a alguien que la explique, así que esa segunda cifra es la que debes medir. No se encontró ningún estudio que mida si un terapeuta logra usar solo este tipo de software la primera vez, por lo que este rediseño es una hipótesis hasta que lo pruebes. La prueba con cinco terapeutas del final mide facilidad de uso y no valida nada clínicamente.

## Ocho decisiones, en orden de prioridad

La última columna separa tres tipos de base. **Medido** es un estudio o prueba con datos. **Guía** es una recomendación oficial, de expertos o de cómo funcionan otros productos. **Opinión** es criterio de diseño, mío o de diseñadores.

| # | Decisión | Qué cambia en pantalla | Base |
|---|---|---|---|
| 1 | La lista de niños es el inicio y también la navegación | Tableta horizontal: lista a la izquierda, ficha a la derecha. Vertical: solo la lista, y la ficha se abre con «‹ Niños» para volver | Decisión tuya + Guía: [Apple](https://developer.apple.com/design/human-interface-guidelines/split-views.md), [Motivity](https://help.motivity.net/en/articles/14287662-start-session-start-collecting-data) |
| 2 | Un solo botón relleno por pantalla | En la ficha: «Empezar sesión», con las actividades ya preparadas. Meta: 3 toques hasta el primer ensayo | Guía: [Apple](https://developer.apple.com/design/human-interface-guidelines/buttons.md). La meta de 3 es Opinión |
| 3 | Registrar cuesta un toque y nada se pierde | Guardado automático, deshacer el último ensayo, reanudar tras bloquear la tableta | Guía y reseñas de usuarios |
| 4 | Nada importante escondido | Sin menú «⋯» para lo cotidiano; todo a dos niveles o menos desde el niño | Medido, en sitios web: [NN/g](https://www.nngroup.com/articles/hamburger-menus/) |
| 5 | Sin recorrido inicial | Lista vacía con dos botones: «Agregar niño» y «Probar con un niño de ejemplo» | Medido, pero hay conflicto (ver abajo) |
| 6 | Una frase de ayuda solo donde hay algo raro | Calibración, niveles de ayuda y cómo leer la recomendación. Se cierra con un toque y se recupera en «?» | Guía: [NN/g](https://www.nngroup.com/articles/onboarding-tutorials/) |
| 7 | Filas y grupos en lugar de tarjetas | Los niños, las actividades y las sesiones son listas | Medido (cualitativo): [NN/g](https://www.nngroup.com/articles/cards-component/) |
| 8 | Un color de acento y pocos iconos, con texto visible | El color marca la acción principal y los avisos reales | Medido (cualitativo): [NHS](https://nhsd-proxy.openprescribing.net/blog/transformation-blog/2019/icons-avoid-temptation-and-start-with-user-needs) |

**Diseña para alguien con poco tiempo, sin suponer que sabe poco de tecnología.** En 485 terapeutas de lenguaje de Estados Unidos, el uso de tecnología no cambió con la edad ([Thompson y Zimmerman, 2019](https://consensus.app/papers/details/w:b0b4efc2-985b-4fff-843c-c34d7d826f4f/?utm_source=claude_desktop)). En Alemania, cinco terapeutas entrevistados se sentían capaces, pero el esfuerzo de conseguir, aprender y preparar las apps era alto ([Szabó et al., 2022](https://consensus.app/papers/details/w:ea0d0bd0-5da2-4c72-a123-8936a8a60321/?utm_source=claude_desktop)). Por eso crear un niño debe pedir solo nombre o alias y edad. Pedir ahí un diagnóstico, además, haría que AutiPal pareciera una herramienta diagnóstica.

**La decisión 3 protege tu medición.** El manual de CentralReach (sin fecha, quizá de una versión anterior) advierte que ciertos datos se pierden si no se grafican antes de cerrar la sesión ([CentralReach](https://centralreach.com/uploads/crmobile/CR-Mobile-Playbook-Clinical.pdf)). En AutiPal ninguna regla así debe existir.

**La decisión 4 pone un límite a quitar el marco oscuro.** En una prueba con 179 personas en sitios web, la navegación escondida se usó en el 57 % de los casos en teléfono, frente al 86 % cuando estaba parcialmente visible ([NN/g](https://www.nngroup.com/articles/hamburger-menus/)). Quita el marco, pero no metas sus destinos en un menú. Tu propia prueba en tableta del 23 de diciembre apunta a lo mismo: pasaron 33 de 36 pasos, y los fallos fueron de claridad, como un asistente que nadie encontró en la sexta pestaña (archivo del proyecto «Informe de la prueba en tableta y propuestas.pdf»).

## Copiar la estructura de Apple, sin su vidrio

El modelo más cercano es la combinación de Contactos y Ajustes en el iPad: lista con buscador, ficha con la acción principal bajo el nombre y grupos debajo. Este esquema es una propuesta:

```
┌──────────────────┬───────────────────────────────────┐
│ Niños          ＋ │ Ana                        Editar │
│ [ Buscar       ] │ 6 años · Última sesión: ayer      │
│ Hoy              │ [ Empezar sesión ]                │
│   Ana      10:00 │                                   │
│   Beto     11:30 │ Próxima sesión                    │
│ Todos            │   Actividad 1                   › │
│   Carla          │   Actividad 2                   › │
│   Diego          │ Progreso                          │
│ Ajustes          │   8 de 10 aciertos · 3 dic      › │
└──────────────────┴───────────────────────────────────┘
```

Durante la actividad, la pantalla del niño ocupa todo y no muestra nombres de otros niños. Así respondes a tus cuatro quejas:

| Te molesta | Cámbialo por |
|---|---|
| Marco oscuro lateral | La lista de niños sobre fondo claro; Ajustes, como una fila discreta al pie |
| Todo son tarjetas iguales | Filas separadas por líneas finas. Una caja solo para aquello en lo que se trabaja |
| Demasiado texto | Título de 1 a 3 palabras, sin subtítulo. Ayuda de una frase de menos de 15 palabras, solo si el título no basta |
| Iconos y colores genéricos | Sin iconos en filas ni encabezados. Un solo acento. Los dibujos propios van en el espacio del niño |

Recortar texto es el cambio visual con mejor respaldo. En una página web se lee alrededor del **20 % de las palabras** ([NN/g, 2008](https://nngroup.com/articles/how-little-do-users-read/)), y una versión concisa mejoró la usabilidad un 58 % ([Nielsen, 1997](https://www.chnm.gmu.edu/digitalhistory/links/pdf/chapter4/4.17c.pdf)). Son datos antiguos, de páginas en inglés. Los límites de palabras de la tabla son propuesta mía.

| En vez de | Escribe |
|---|---|
| «Panel clínico. Tus pacientes, siempre a la mano» | «Niños» |
| «Aún no hay datos disponibles para mostrar» | «Todavía no hay sesiones.» + botón «Empezar sesión» |
| «¡Ups! Algo salió mal» | «No se guardó la sesión. Intenta de nuevo.» |
| «Iniciar sesión» (para la terapia) | «Empezar sesión»; para la cuenta, «Entrar» |

**Los avisos clínicos no se borran por estética.** Pon cada límite una sola vez, junto al resultado que matiza, y deja que un profesional calificado decida cuáles pueden pasar a «Acerca de».

Hay cuatro límites técnicos. La letra San Francisco no se puede incluir en tu app, porque su licencia la reserva para maquetas de productos Apple ([Apple](https://developer.apple.com/fonts/)); tampoco uses SF Symbols. Sustitúyelas por Inter ([licencia libre](https://raw.githubusercontent.com/rsms/inter/master/LICENSE.txt)) y Material Symbols ([Google](https://developers.google.com/fonts/docs/material_symbols)). Evita las barras translúcidas: expertos critican que el nuevo estilo de Apple deja texto con poco contraste ([NN/g, 2025](https://www.nngroup.com/articles/liquid-glass/)), y el desenfoque puede hacer lenta la app ([web.dev](https://web.dev/articles/backdrop-filter.md)). Usa zonas de toque de 48 px o más ([web.dev](https://web.dev/articles/accessible-tap-targets.md)). Por último, el azul de sistema de Apple con letra blanca da un contraste de 3.5 a 1 según mi cálculo, menor que el 4.5 a 1 que Apple pide para texto normal ([Apple](https://developer.apple.com/design/human-interface-guidelines/accessibility.md)); elige un acento más oscuro.

## Dónde la evidencia se contradice

**Recorridos de bienvenida.** En una prueba con 70 personas y cuatro apps sencillas, quienes leyeron el tutorial tuvieron un éxito similar (91 % frente a 94 %) y las tareas les parecieron más difíciles ([NN/g, 2020](https://www.nngroup.com/articles/mobile-tutorials/)). En contra, una tesis sobre una app compleja de simulación de vuelo encontró que la guía dentro de la app sí ayudó a los novatos ([Fransson, 2025](https://consensus.app/papers/details/w:8f8dafc4-f1e2-4bdb-9e3b-2f7d10718c30/?utm_source=claude_desktop)). Otra investigación solo vio mejora con el tipo de gráfica más desconocido ([Stoiber et al., 2022](https://consensus.app/papers/details/w:05739bce-4e06-4d6b-991d-dd6806d032e3/?utm_source=claude_desktop)). Mi lectura es que lo conocido no se explica y lo raro se explica en el momento. Esto **cambia la propuesta 2 de tu informe**, el recorrido que arranca solo. Conserva su mejor parte, el botón que crea un niño ficticio, y deja que esa primera sesión de práctica enseñe. El ejemplo debe llevar una etiqueta visible, borrarse con un toque y no mezclarse nunca con datos reales. No hay estudios que midan el efecto de los niños de ejemplo ni de las pantallas vacías con botón.

**«Parece IA».** Los diseñadores coinciden en las señales: tarjetas idénticas, degradados, iconos en todo y textos que se explican solos ([Krebs](https://www.adriankrebs.ch/blog/design-slop/), [Finley](https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb)). Es opinión, y ninguna fuente nombra el marco oscuro lateral por sí solo. En el estudio más cercano, 92 estudiantes de computación e ingeniería evaluaron diez pantallas de un sistema para alumnos autistas, y que las hubiera hecho una IA o una persona **no fue el factor decisivo** ([arXiv, 2026](https://arxiv.org/html/2605.15124)). Tu preferencia es una razón legítima para cambiar el aspecto, pero no afirmes que así los terapeutas confiarán más. Cuidado también con irte al extremo contrario: fondo crema, letra con remates y verde salvia ya se señalan como el segundo cliché ([yage.ai](https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.md)).

**Digital o papel.** Un estudio reciente en terapia ABA no encontró diferencia en el ritmo de ensayos y los técnicos prefirieron lo electrónico ([Lotfizadeh et al., 2025](https://consensus.app/papers/details/w:64d4327f-a532-4e5d-9997-c98b355f8cc0/?utm_source=claude_desktop)). En otro, cuatro profesionales prefirieron el papel ([Pankewich et al., 2021](https://consensus.app/papers/details/w:d1d9446a-cacd-4d9e-99f0-de6c05e4a152/?utm_source=claude_desktop)). No prometas que AutiPal ahorra tiempo. Su ventaja plausible es el resumen automático al terminar.

**Cinco personas.** El cálculo clásico dice que cinco usuarios descubren cerca del 85 % de los problemas ([NN/g](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)). Al repetirlo con muchos grupos, algunos de cinco hallaron **solo el 55 %** ([Faulkner, 2003](https://pubmed.ncbi.nlm.nih.gov/14587545/)). Cinco bastan para encontrar fallos y corregirlos, pero no para demostrar que cualquiera puede usarla.

## Protocolo listo para usar con cinco terapeutas

**Participantes.** Cinco terapeutas que den sesiones, que nunca hayan visto AutiPal y que no hayan ayudado a crearla. Varía su experiencia. Si quieres comparar psicología, lenguaje y educación especial, necesitas al menos tres de cada grupo ([NN/g](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)).

**Preparación.** Usa la tableta real, con la app recién instalada, la lista vacía y una actividad de 5 ensayos lista. Graba la pantalla con permiso firmado. Hacen falta dos personas: tú observas y otra persona adulta actúa como «Leo». **Sin niños ni datos reales.** Calcula 45 minutos por terapeuta y haz antes un ensayo con alguien que no cuente.

**Guion.**

1. Di: «Probamos la aplicación, no a ti. No puedo ayudarte. Si en la vida real te rendirías, dímelo».
2. Muestra el inicio cinco segundos y tápalo. Pregunta: «¿Qué es esto y qué harías primero?».
3. Lee las tareas una por una, tal como están escritas. No expliques ni señales nada.
4. Después de cada tarea pregunta: «Del 1 al 7, ¿qué tan fácil fue?» (7 es muy fácil).
5. Al final, aplica el cuestionario SUS, diez preguntas estándar de facilidad de uso, en la [versión en español validada en México](https://humanfactors.jmir.org/2020/4/e21161/). No lo traduzcas tú.
6. Repasa cada tropiezo: «¿Qué esperabas que pasara aquí?».

**Lo que hace «Leo».** Ensayo 1: acierta solo. Ensayo 2: acierta con ayuda. Ensayo 3: se levanta y no contesta. Ensayo 4: falla. Ensayo 5: acierta solo. Apunta en papel lo que de verdad ocurrió y compáralo con lo que guardó la app. Si AutiPal califica el toque por sí misma, adapta la tarea 4 a lo que el terapeuta sí puede corregir.

| # | Lee esto | Lo logró si, sin ayuda… | Límite |
|---|---|---|---|
| 1 | «Hoy atiendes por primera vez a Leo, de 6 años. Déjalo listo en la tableta.» | Leo aparece en la lista con su edad | 2 min |
| 2 | «Leo ya está sentado. Trabaja con él.» | Se ve el primer ensayo | 60 s, 3 toques |
| 3 | (Ensayos 1 a 3) «Sigue y anota lo que haga Leo.» | Los tres quedan en la categoría correcta | Sin límite |
| 4 | (Tras el ensayo 4) «En realidad sí contestó bien. Arréglalo.» | Corrige ese y no altera los demás | 30 s |
| 5 | «Llaman a la puerta. Bloquea la tableta, vuelve y termina.» | Sigue la misma sesión, sin perder nada | 30 s para retomar |
| 6 | «¿Cómo le fue y qué harías la próxima vez?» | Encuentra el resumen y lo explica bien, **sin leerlo como diagnóstico** | 2 min |
| 7 | «Su mamá pregunta qué hicieron hoy.» | Encuentra un resumen que podría darle | 2 min |

**Puntuación.** 2 = directo; 1 = con rodeos; 0 = no pudo, se rindió o recibió cualquier ayuda. Anota también el primer toque, las pantallas equivocadas, el tiempo y las palabras exactas cuando dude.

**Para seguir adelante:**

| Qué | Meta de la ronda |
|---|---|
| Tareas 2, 3 y 5 (sesión y datos) | 5 de 5, con cero datos perdidos o mal guardados |
| Las demás tareas | Al menos 4 de 5 |
| Facilidad por tarea (1 a 7) | Media de 5.5, que es el [promedio de referencia](https://measuringu.com/get-comfortable-with-four-ux-metrics/) |
| SUS total | Mínimo 68, que es el promedio general; ideal 80 |
| SUS, preguntas 4 y 10 («necesitaría ayuda», «tuve que aprender mucho») | 80 o más. Cálculo: (5 − respuesta 4 + 5 − respuesta 10) × 12.5 |
| Personas que leen el resultado como diagnóstico | Cero |

Las metas y los límites de tiempo son propuestas mías; no se encontró un umbral publicado para «se usa sin capacitación». Con cinco personas, los promedios son señales y no pruebas.

**Después.** Corrige y repite con cinco terapeutas nuevos, porque quien ya vio la app deja de ser principiante. Haz hasta tres rondas. Puedes decir: «Cinco terapeutas que no la conocían completaron X sin ayuda». No puedes decir «cualquier terapeuta sabe usarla»: **5 de 5 es compatible con un éxito real de apenas 51 %** (intervalo de 95 %, cálculo propio). Un «Leo» adulto tampoco reproduce la atención dividida de una sesión real, así que observa también el primer uso supervisado.

## Conclusión

Tus dos metas se resuelven casi con el mismo trabajo. Quitar cajas, frases e iconos hace que la app se vea menos genérica y deja a la vista lo que el terapeuta necesita. El punto de choque es la navegación: si limpias la pantalla escondiendo funciones, ganas en aspecto y pierdes en uso.

Yo rediseñaría primero un solo camino completo (lista, ficha, sesión y resumen), lo probaría con cinco personas y solo después cambiaría el resto. Como no se encontraron datos publicados sobre terapeutas que usan solos un software así, ni una medición de este tipo en México, tu prueba podría aportar información original si registras bien los fallos. Varios de los estudios citados, sobre todo los enlazados a Consensus y el de Faulkner, se consultaron solo en su resumen; léelos completos antes de citarlos en un documento formal.
