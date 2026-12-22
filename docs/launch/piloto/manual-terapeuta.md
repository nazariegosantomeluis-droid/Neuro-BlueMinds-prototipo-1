# Manual del terapeuta · AutiPal (piloto)

Versión 1 · 21 de diciembre de 2026. Corresponde a la rama `revision-especialistas`, rediseño R1 a R7.

AutiPal es una herramienta de **apoyo y medición** para tu trabajo con niños autistas de 4 a 10 años. No diagnostica, no decide por ti y no compara a un niño con otros. Cada número viene con su incertidumbre, y cada propuesta la aceptas, la cambias o la rechazas tú.

## 1. Entrar

1. **Elige tu espacio:** en «¿Quién usa la tableta?», toca **Terapeuta** y escribe tu PIN (8 dígitos o más).
   - La familia tiene su propio PIN y su propio espacio, con otro color y la etiqueta «Espacio de la familia».
   - En el espacio de la familia solo se ve la participación y lo que tú compartas.
2. **Recorrido guiado:** la primera vez, el Inicio te ofrece un recorrido de seis pasos. Lo puedes repetir cuando quieras desde **Ayuda**.
3. **Ayuda:** ahí está el glosario. Cada abreviatura (ACT, B1, V, AV, TR, IC 95 %, A1 a A12…) se explica en lenguaje claro y se puede buscar.

## 2. El recorrido de trabajo

La barra tiene seis secciones, en el orden del trabajo: **Inicio · Niños · Nueva sesión · Sesiones · Actividades · Modelos**.

| Paso | Dónde | Qué haces |
| --- | --- | --- |
| Inscribir | Niños | Código, icono, edad en meses y consentimiento. Sin nombres. |
| Plan | Niños → Plan de aprendizaje | Objetivos por habilidad, con su criterio y sus apoyos. |
| Actividades | Actividades | Eliges el material. Cada actividad dice su habilidad, sus bandas y su estado de revisión. ACT-18 a ACT-20 son prototipos: no se usan con niños reales. |
| Sesión | Nueva sesión | Actividad, ajustes y participante. El plan dice cuántos ensayos tendrá **antes** de empezar. |
| Registro | Al terminar la sesión | Participación, apoyos y eventos. |
| Revisión | Sesiones y panel del niño | Qué se midió, con qué calidad y qué falta. |
| Evolución | Panel del niño y Plan → Evolución | Tendencias, retención y generalización, con sus intervalos. |

La **ruta de cada niño**, en el Inicio, marca qué pasos están hechos y propone el siguiente. Puedes saltarlo: no es un orden de desarrollo.

## 3. Antes de la primera sesión en una tableta

1. **Calibra la pantalla** con una regla o una tarjeta: en el Inicio, «Pendiente» → **Calibrar**, o el enlace «Ir a la calibración» de Nueva sesión.
   - Sin calibrar, la pantalla del niño **no se abre**: los tamaños en centímetros no se suponen.
   - Si cambias el zoom o la tableta, la calibración se invalida y hay que repetirla.
2. **Corre la autoprueba** (Ajustes → Tableta y revisión): reloj, pantalla y audio. Si falla, la pantalla dice qué falló, en palabras.
3. **En teléfonos, la pantalla del niño no se usa.** El espacio del adulto sí funciona.

## 4. Durante la sesión

- **La tarea de referencia:** la sesión empieza con ella, una vez por sesión. El niño toca un círculo unas veces y así se mide su velocidad de toque.
- **El menú del terapeuta:** mantén pulsado casi un segundo el botón de la esquina superior derecha. Aparece un anillo y se abre el menú, que dice en qué ensayo vas (por ejemplo, «ensayo 4 de 10»). Desde ahí pausas o terminas sin penalizar al niño.
- **Al final:** toca dos veces **«Para el adulto»**, abajo a la derecha, para ver el resumen.
- **La modalidad:** por omisión es **V (sin voz)**. Elige **AV** si quieres que la tableta diga la consigna.

## 5. Leer los datos del niño

En el **panel del niño** encontrarás:

- **Resumen visual**, con tres preguntas que se leen en segundos:
  - **¿Cómo respondió?** Una dona con los tipos de respuesta.
  - **¿Cuánto tarda en responder?** Un histograma de los tiempos de respuesta.
  - **¿Cómo le va en cada actividad?** Barras con su intervalo de 95 %.
- **Modelos interpretables:**
  - **MOD-30** da porcentajes más estables cuando hay pocas respuestas.
  - **MOD-31** dice si los errores de una sesión vinieron juntos.
  - Los dos dicen su supuesto y lo que **no** pueden concluir.
- **Cómo leer este panel:** distingue **observación**, **medición**, **inferencia**, **hipótesis** y **decisión profesional**. Que dos cosas cambien juntas no prueba que una cause la otra.

En el **mapa de habilidades** (Plan → Mapa):

- **Por dominios:** cada habilidad con su estado escrito. Desde ahí puedes cambiar a la **red de relaciones**.
- **«¿Qué significa cada estado?»:** explica la escalera de evidencia. **No son niveles clínicos**: dicen cuánta evidencia hay en las tareas de la tableta.

## 6. El asistente de IA

- **Está apagado y simulado por omisión.** Solo funciona con la revisión legal hecha y el consentimiento específico de la familia registrado en AutiPal.
- **Desde dónde se abre:** desde el panel («Resumir las sesiones», «Ayuda para interpretar patrones», «Borrador del informe») o desde cada recomendación del mapa («Explicar con el asistente»).
- **Qué hace:** propone borradores. Nada se aplica al niño sin tu decisión.
- **Lo que se enviaría:** puedes verlo antes con «Ver lo que se enviaría». No incluye el código del niño, ni fechas, ni lo que escribiste a mano.

## 7. Cuidados

- Haz una **copia de seguridad cifrada** cada semana (Inicio → Datos y revisión).
- No compartas tu PIN. La tableta se bloquea sola por inactividad.
- **Reducir movimiento** está en Ajustes, y también respeta la preferencia del sistema. La pantalla del niño nunca tiene animaciones de más.
