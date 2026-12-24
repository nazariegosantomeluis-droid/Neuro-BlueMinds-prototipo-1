# Respuesta a los cuatro problemas señalados el 23 de diciembre de 2026

Rama `revision-especialistas`. Lo implementado lleva pruebas; lo que no se implementó dice por qué.

## 1. Transporte y gobernanza (D6 / H7)

**El problema.** El formato de los lotes es el mismo para archivo y para servidor, pero no hay servidor desplegado: mover lotes y recibos a mano limita el trabajo con varios centros.

**Por qué no se despliega un servidor ahora.** La decisión R-01 (20 dic) vende el piloto con los datos en la tableta, y `docs/servidor/plan.md` exige antes del servidor: contrato de encargado del tratamiento, aviso de privacidad actualizado, visto bueno del comité de ética, dos bases separadas (datos e identidad), dos factores para todo acceso y respaldos cifrados con prueba de restauración (Arquitectura 9.1 a 9.6). Desplegarlo sin eso pondría datos de menores en un servidor sin el respaldo legal. Las piezas técnicas ya están: el contrato (`docs/servidor/contrato.yaml`), el transporte `servidor` (`src/transporte/servidor.js`) y el importador compartido (`src/transporte/importacion.js`), probados contra `test/servidor-prueba.mjs`.

**Lo que sí se hizo para reducir la fricción.** El lote cifrado ahora se entrega con la hoja de compartir del sistema (correo, Drive, mensajería) cuando la tableta lo permite, y se descarga como antes si no se puede o si se cancela (`src/transporte/archivo.js`). El sobre va cifrado con la llave pública del investigador, así que el canal no puede leerlo.

**Siguiente paso propuesto.** Cuando estén el contrato y el visto bueno del comité, un servidor mínimo en Cloudflare Workers con D1 (base de datos) y R2 (respaldos), detrás de Access, que cumpla el contrato ya escrito. Cambiar de transporte es una línea (`TRANSPORTE_DEL_PILOTO`).

## 2. Carga cognitiva del terapeuta: copiloto de síntesis explicable

**Implementado:** «¿Por qué pudo cambiar?» (`src/inteligencia/por-que-cambio.js`), en el perfil de aprendizaje de cada niño. Cuando la última sesión de una actividad sale 15 puntos o más por arriba o por abajo de la mediana de las cinco anteriores, lista lo que también fue distinto en esa sesión:

- cambio de banda;
- más ensayos sin respuesta;
- respuestas que faltaron sobre todo en la segunda mitad;
- calidad del dato más baja;
- cambio en el apoyo marcado;
- más días que de costumbre desde la sesión anterior;
- respuesta más lenta;
- cambio de modalidad;
- sesión terminada antes de tiempo.

Cada punto trae el dato que lo muestra (marcado como «medido» u «observación») y qué se podría revisar. Sale de los registros por ensayo, sin IA ni red, así que la trazabilidad no cambia. Dice qué coincidió, no por qué cambió, y lo avisa: una coincidencia no es una causa.

Junto con el asistente en la cabecera (fase 1), «Qué tendría que pasar» (fase 2) y la sesión paso a paso, es la respuesta a «operar un avión»: lo que el terapeuta necesita saber aparece donde lo necesita.

## 3. Señales multimodales (mirada, prosodia, autorregulación pasiva)

**No se implementa la inferencia de mirada, prosodia ni estados internos.** Es una regla del proyecto desde la etapa 7 («No inferir emociones, intención o mirada mediante cámaras o voz»), y hay razones de fondo:

- **Validez:** el seguimiento de la mirada con la cámara frontal de una tableta tiene un error de varios grados y depende de la luz y de la postura. No hay validación para niños autistas de 4 a 10 años en una sesión clínica real.
- **Interpretación:** mirar o no mirar no es atención ni comprensión. En autismo, tratar el contacto visual como señal de aprendizaje es justo lo que el proyecto decidió no hacer.
- **Privacidad:** cámara y micrófono sobre menores necesitan un consentimiento aparte y una evaluación de impacto, aunque el procesamiento sea local.

**Lo que sí da información de contexto sin sensores:**

- Las señales que ya se registran: omisiones por mitad de sesión, respuestas anticipatorias, tiempos, apoyo y pausas del terapeuta. Ahora aparecen juntas en «¿Por qué pudo cambiar?».
- Un registro breve del contexto al cerrar cada sesión (lugar, ruido, hora, cambios de rutina contados por la familia), que el terapeuta llena en segundos. Entraría en la síntesis como observación, nunca en el motor sin revisión. Queda propuesto como lote 3.5.

Si algún día se quiere estudiar la mirada, debe ser como protocolo de investigación aparte, con su comité, su consentimiento y su validación, no como función del producto.

## 4. Adaptación co-diseñada y contenido clínico pendiente

**El estado real.** El contenido clínico de las actividades sigue marcado como propuesta hasta que lo revisen Cervantes-Saldaña y González Ureña. Eso no se puede resolver desde el código: lo resuelve la revisión de los especialistas (fase 4). Inventar aprobaciones está prohibido por las reglas del proyecto.

**Lo que avanza mientras tanto:**

- **Lote 3.1, implementado como prototipo:** «Orden propuesto para la próxima sesión» (`src/inteligencia/orden-sesion.js`). Intercala bloques cortos de lo que el motor ve fácil entre los bloques en práctica, y empieza y termina con algo que sale bien (Charlop et al., 1992; Bottini y Gillis, 2019). Intercala por bloques y no ensayo a ensayo, para no cambiar cómo se arma y se mide un bloque (F3-01). No se aplica a niños reales hasta la revisión.
- **Perfil sensorial dinámico:** las preferencias que comunican quienes conocen al niño ya están en «Contexto». El registro de contexto por sesión (punto 3) las volvería dinámicas. Los lotes 3.2 y 3.3, la evaluación de preferencias en la tableta y los temas del niño con IA supervisada, esperan la lista de temas y la decisión sobre el origen de las imágenes.
- **Co-diseño:** el laboratorio de reglas (F1) y el paquete de revisión dejan que los especialistas cambien umbrales y vean el efecto antes de aprobarlos. Es el mecanismo para co-diseñar las reglas con ellos.

## Fuentes

- Charlop, Kurtz y Milstein (1992), *Too much reinforcement, too little behavior*: https://doi.org/10.1901/jaba.1992.25-795
- Bottini y Gillis (2019), *Task Interspersal Implementation Practices with Individuals with ASD*: https://doi.org/10.1007/s40617-018-0229-9
- Stokes y Baer (1977), *An implicit technology of generalization*: https://doi.org/10.1901/jaba.1977.10-349
