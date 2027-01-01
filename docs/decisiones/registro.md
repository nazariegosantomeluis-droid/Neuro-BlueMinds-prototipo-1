# Registro de decisiones

Una entrada por decisión técnica o de producto que cambia el motor adaptativo, el mapa o sus reglas. Las decisiones anteriores del proyecto están en `docs/revision/`.

## 2026-12-14 · Etapa 7: motor de inteligencia adaptativa 0.1.0

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 7-01 | El motor recomienda solo para la sesión siguiente; dentro de la sesión sigue la regla C8 con su envolvente C9 | No cambiar el protocolo ni lo verificado (1 millón de sesiones por propiedades) | Un adaptador en la sesión con IA |
| 7-02 | Código nuevo en `src/inteligencia/`; `app.js` solo gana la ruta (+12 líneas, 1,996) | Decisión de la etapa 1b: no dividir `app.js` | Separar la orquestación |
| 7-03 | Motor apagado en modo de estudio (R1) | Protocolo | Mostrarlo en modo lectura |
| 7-04 | Dominio en la tarea = A9 (θ* 0.70, 95 %) + BKT ≥ 0.95 + 20 respuestas en 2 sesiones; consolidado = + retención tras 7 días + generalización | Distinguir dominio estadístico de competencia (sección 5.1) | Solo BKT, o solo precisión |
| 7-05 | BKT con parámetros declarados y un intervalo de sensibilidad | No hay datos para estimarlos; no se simula validación | Estimar con datos simulados |
| 7-06 | Umbrales de dificultad relativos al azar de cada tarea | Una precisión de 70 % no significa lo mismo con 2 que con 4 opciones | Umbral fijo |
| 7-07 | El tiempo de respuesta no decide nada | La velocidad no es competencia (sección 19) | Usar τ o la mediana para subir |
| 7-08 | Solo respuestas sin apoyo para la precisión; el apoyo se mira aparte | Doble canal (E-04) | Mezclarlas |
| 7-09 | Registro de 27 componentes; solo 8 (MOD-17 a 22, 25, 26) pueden respaldar recomendaciones | Reglas transparentes y modelos con incertidumbre | Habilitar los exploratorios |
| 7-10 | Descartados: DKT y bandido contextual con niños | Datos insuficientes, opacidad y experimentación automática | — |
| 7-11 | El perfil no se guarda; se recalcula | Evitar etiquetas fijas | Guardar el estado del niño |
| 7-12 | Lo del profesional (objetivos, plan, contexto, registros, decisiones) en el almacén cifrado, por niño, exportable y borrable | Privacidad y derechos | Guardarlo con las sesiones del estudio |
| 7-13 | Mapa de 20 dominios (los 19 del plan + académicas iniciales) y 25 habilidades; atención conjunta e imitación fuera de la tableta | Lo que la tableta puede observar | Inferirlas de la interacción |
| 7-14 | ACT-18 a ACT-20 diseñadas, no implementadas | Requieren revisión clínica y fotos reales | Implementarlas con contenido sin revisar |
| 7-15 | Pantalla con el sistema de diseño AutiPal existente (Apple como referencia, aprobado por Luis) | Coherencia con la marca aprobada | Un lenguaje visual nuevo solo para esta pantalla |
| 7-16 | Borrar al niño de demostración borra también sus datos de aprendizaje | No dejar restos | — |

## 2026-12-14 · Etapa 8A: siguiente mejor oportunidad (motor 0.2.0)

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8A-01 | Alternativas (máximo 3) con ventaja y límite, no una sola recomendación | El plan pide proponer alternativas y explicar sus diferencias, sin itinerario universal | Una «mejor» actividad única |
| 8A-02 | Orden lexicográfico con criterios declarados, sin puntuación numérica | Una puntuación sumada aparenta una precisión que no existe y esconde el porqué | Puntuación ponderada |
| 8A-03 | «Consolidar» solo tras 7 días o más sin práctica | Repetir de inmediato no es retención | Repetir al día siguiente |
| 8A-04 | Recomendaciones solo sobre actividades vigentes | Brecha encontrada al revisar #31 (ACT-01) | Mantenerlas todas |
| 8A-05 | `VERSION_MOTOR` pasa a 0.2.0 | Cambian las recomendaciones y sus ids | — |

## 2026-12-14 · Etapas 8D y 8E: mapa interactivo y seguimiento longitudinal

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8D-01 | Grafo SVG propio con disposición determinista | Sin dependencias, sin conexión, mismo dibujo siempre | Simulación de fuerzas (d3-force): dibujo distinto en cada visita |
| 8D-02 | Siete estados visuales con forma propia | No transmitir información solo con color | Barras de progreso o semáforo |
| 8D-03 | Panel de instrumento oscuro solo para el mapa | Contraste de nodos y relaciones; el resto conserva la superficie clara | Toda la aplicación oscura |
| 8E-01 | Retención solo tras 7 días o más; repeticiones inmediatas aparte | No confundir repetición con retención | Cualquier sesión posterior |
| 8E-02 | Generalización solo con variación en una dimensión | Repetir la misma tarea no generaliza (prueba encontró y corrigió un error que contaba actividad y modalidad de la misma tarea como dos fuentes) | Contar fuentes sin mirar la dimensión |
| 8E-03 | Informe con cada línea marcada hecho o interpretación | Separar lo observado de lo inferido | Texto corrido |

## 2026-12-14 · Etapas 8B y 8F: actividades nuevas, biblioteca y variantes

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8B-01 | ACT-18 y ACT-19 con ejecutor propio, fuera del motor de ensayos | No tocar el Protocolo ni su registro; ACT-19 no tiene respuesta correcta | Fichas en el motor de ensayos |
| 8B-02 | Compuerta: prototipos solo en la demostración hasta la aprobación de los dos revisores | No activar funciones clínicas sin revisión | Habilitarlas con aviso |
| 8B-03 | Sin temporizadores en ACT-18 y ACT-19; detenerse no es error | Sin presión ni penalización (sección 5 del plan) | Límite de respuesta |
| 8B-04 | Dos interruptores sin barrido automático | El barrido impone un ritmo | Barrido con temporizador |
| 8B-05 | ACT-20 como registro con fuente y tipo de evidencia; reporte familiar ≠ observación directa | No presentar un reporte como medición | Escala de puntuación |
| 8F-01 | Biblioteca derivada de `items/licencias.csv` | Una sola fuente de licencias | Duplicar metadatos |
| 8F-02 | Variantes con contrato de medición inviolable y verificación automática | La IA no puede cambiar en silencio lo que se mide | Revisión solo humana |
| 8F-03 | Modificar una variante crea una versión nueva sin aprobación | Trazabilidad de qué versión se usó | Editar en sitio |

## 2026-12-14 · Etapa 8C: asistente educativo con IA

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8C-01 | Evolucionar el redactor y su intermediario | No duplicar; conserva E-01 y E-02 | Un segundo cliente de IA |
| 8C-02 | Proveedor elegido en el intermediario (anthropic u openai compatible) | Intercambiar modelos sin tocar la tableta | SDK del proveedor en la tableta |
| 8C-03 | Salida en bloques tipados y verificación de números | Distinguir hechos de interpretaciones e impedir resultados inventados | Texto libre |
| 8C-04 | Consentimiento por niño solo para tareas con sus datos | Minimizar fricción sin bajar la protección | Consentimiento global |
| 8C-05 | Versión local sin IA para 6 de 10 tareas | La plataforma funciona sin proveedor | Depender de la IA |
| 8C-06 | Nunca texto libre del profesional ni fechas en la entrada | Pueden contener datos identificables | Filtrar nombres con heurística |

## 2026-12-14 · Etapas 8G y 8H: diseño, movimiento y preparación de lanzamiento

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| 8G-01 | Ajuste «Reducir movimiento» en Personas, además de `prefers-reduced-motion` | Quien usa la tableta puede no controlar la configuración del sistema | Depender solo del sistema operativo |
| 8G-02 | `app.js` solo aplica la preferencia; las animaciones viven en las pantallas | No mezclar movimiento con el motor de actividades ni con el registro de respuestas | Animar desde el enrutador |
| 8G-03 | Experiencia 3D no implementada en esta entrega | Ninguna actividad revisada la necesita todavía; añade peso y riesgo sensorial; condiciones documentadas en `docs/design/3d-experiences.md` | Objeto 3D decorativo en el inicio |
| 8G-04 | Las alternativas de «siguiente oportunidad» se rotulan siempre «Siguiente actividad» | El rótulo «Objetivos» aparecía sin objetivo asociado y confundía | Rótulo según exista objetivo |
| 8H-01 | Paquete de revisión generado desde el código (`tools/paquete-revision.mjs`) | Lo que revisan los especialistas es exactamente lo que ejecuta la aplicación | Documento escrito a mano |
| 8H-02 | Seis niveles de validación por función en `release-readiness.md`; ninguna marcada como revisada o validada | No inventar aprobaciones | Estado único «listo» |

## 2026-12-14 · Fase 2 y parte de la fase 6: entorno de revisión y controles del servidor de IA

| # | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| F2-01 | Cloudflare Pages con Pages Functions: la aplicación y `/api/redactor` en el mismo origen | Una sola aplicación de Access protege las dos; la CSP no cambia | Worker en otro dominio (CORS con credenciales de Access) |
| F2-02 | Doble barrera: Cloudflare Access + middleware que verifica el token (RS256, iss, aud, exp, nbf) en cada petición; sin configuración, 503 | Si Access se configura mal, el sitio sigue cerrado | Confiar solo en Access, o en `robots.txt` y `noindex` |
| F2-03 | Entorno marcado por `config/entorno.json` («revision» solo en la construcción): siempre demostración, sin modo clínico, sin salida de datos ni configuración de estudio | No convertir el entorno de revisión en un entorno clínico | Un modo nuevo en la aplicación |
| F2-04 | Escenarios ficticios generados con el simulador y el motor reales, con semilla fija; las transformaciones (fechas, apoyos, fallos técnicos) se declaran en la pantalla | Mostrar casos concretos sin inventar resultados fuera del motor | Escenarios escritos a mano |
| F2-05 | La construcción solo borra salidas propias (marca `.autipal-revision`) y rechaza la raíz, la carpeta personal y el repositorio | Una prueba con una ruta mal formada llegó a pedir el borrado de `/`; el sistema lo impidió (EBUSY) y no se perdió nada. Se corrigió antes del commit | Borrar la salida sin comprobar |
| F6-01 | `REDACTOR_MODO` con «simulado» por omisión; una clave sola no activa la IA real | Regla: no activar IA real por defecto | Inferir el modo real por la presencia de la clave |
| F6-02 | Presupuesto en USD con reserva del coste máximo antes de llamar y ajuste a los tokens reportados | Cuenta de más, nunca de menos; un corte del cliente también se cobra | Contar después de la llamada |
| F6-03 | Interruptor de emergencia en la variable y en el almacén persistente; si no se puede leer, no se llama | Apagar sin depender de la tableta, y sin desplegar | Solo retirar la clave |
| F6-04 | Tiempo límite sin reintentos | Evitar peticiones abiertas y gasto repetido | Reintentos automáticos |
| F6-05 | Tres pruebas anteriores (`etapa1`, `etapa5`, `ia`) declaran el modo real de forma explícita; conservan todas sus comprobaciones | El contrato cambió a propósito (F6-01) | Mantener el modo real implícito |
| F6-06 | Haiku 5.5 recomendado para las primeras pruebas reales (las diez tareas, máximo ~0.006 USD) | Con Sonnet 5.5 cuesta unas 20 veces más y las tareas grandes superan el límite por solicitud recomendado | Sonnet u Opus para pruebas |

## 2026-12-14 · Corrección de los tres riesgos de seguridad señalados en la fase 2

| # | Riesgo | Corrección | Alternativa descartada |
| --- | --- | --- | --- |
| S-01 | Política de Access demasiado amplia | El middleware exige además que el correo del token esté en `ACCESS_CORREOS` (secreto del proyecto). Sin lista, 503. Aunque la política se abra a «Everyone», solo entran los de la lista | Confiar solo en la política de Access |
| S-02 | Topes de gasto aproximados (KV eventualmente consistente) | Libro de gasto en un Durable Object (`PresupuestoIA`, SQLite, plan gratuito). «Comprobar y reservar» es un solo paso atómico. La IA real en Workers y Pages exige este almacén global. El interruptor queda solo como secreto del servidor (sin ruta de administración) | Seguir con KV y un margen de seguridad |
| S-03 | El servidor no podía comprobar el consentimiento | El servidor no envía tareas con datos de un niño a un proveedor externo sin `REDACTOR_DATOS_NINO_EXTERNO=autorizado-tras-revision-legal` (tras la fase 9) y sin la declaración `consentimiento: { ia_externa: true, version: 1 }` en la petición, que la tableta solo manda con el consentimiento registrado. Aplica también a las 8 tareas del redactor de la etapa 5 | Confiar solo en la tableta |

## 2026-12-14 · Fase 3: rediseño de las siete pantallas

| # | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| F3-01 | Los componentes nuevos se añaden a la capa Sinapsis (`sistema.css`, prefijo `nb-`) | Un solo sistema visual; la regla pedía no crear otro | Una hoja nueva para las pantallas antiguas |
| F3-02 | Navegación con una sola fuente (`NAVEGACION`): 5 destinos principales y 2 secundarios; barra inferior fija en el móvil | Seis pestañas se partían en dos filas; Modelos no estaba en la navegación | Menú de hamburguesa (oculta los destinos) |
| F3-03 | «Galería» pasa a «Actividades» y abre con el catálogo educativo; la galería de ítems se conserva debajo | Era la misma actividad vista dos veces sin estado de revisión | Unir Galería y Biblioteca (rompía rutas y pruebas) |
| F3-04 | El panel longitudinal solo reúne cálculos existentes; el periodo solo recorta la lista mostrada | Regla de preservación: no tocar algoritmos ni criterios | Recalcular por periodo (cambiaría resultados) |
| F3-05 | Contraste alto y tamaño de texto solo en `.adulto` | La pantalla del niño tiene tamaños en centímetros que son parte de la medición | Aplicarlos a toda la aplicación |
| F3-06 | La pantalla del niño no se rediseña | Ya cumple lo pedido; cambiarla arriesga la medición | Restilizarla con Sinapsis |
| F3-07 | El formulario de nueva sesión conserva sus campos; solo gana el indicador de pasos | Sus contratos están vigilados por pruebas de medición y estudio | Reordenarlo en un asistente de 8 pantallas |
| F3-08 | Corrección del contraste de las tarjetas de actividad sobre el riel gris (`--suave-sobre-riel`) | axe lo marcaba; el fallo existía antes del rediseño | Dejarlo como pendiente |

## 2026-12-15 · Fase 4: pruebas en dispositivos

| # | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| F4-01 | Sin dispositivos físicos en este entorno, la fase entrega protocolo, herramientas y un pase **emulado** completo; toda prueba física queda «pendiente» | El encargo prohíbe presentar emulación como prueba física | Marcar como hechas las pruebas emuladas en perfiles «iPad» o «iPhone» (el motor es Chromium, no Safari) |
| F4-02 | `tools/servir-local.mjs`: servidor estático solo en localhost; en la red local exige HTTPS con certificado propio | Probar en tabletas reales sin publicar nada; fuera de localhost el navegador no permite el cifrado | Vista previa en Cloudflare Pages (es un despliegue: necesita autorización) |
| F4-03 | Ficha del dispositivo en Ajustes → Tableta y revisión, copiable | Registrar modelo, sistema, navegador, pantalla y calibración sin escribirlos a mano; no toca personas ni niños | Pedir los datos a mano en el protocolo |
| F4-04 | El tamaño físico se calcula en emulación con la densidad de fábrica del modelo, y en físico se mide con regla | La emulación no tiene centímetros reales | Dar por bueno el valor sin calibrar |
| F4-05 | DISP-07 y DISP-08 no se corrigen: se documentan con propuesta y el aviso de calibración se refuerza (solo texto) | Corregirlos cambia la estimación de tamaño o la regla de inicio de sesión, que el encargo protege | Cambiar `cm.estimated()` o `comprobarPantalla` sin revisión |
| F4-06 | Los teléfonos quedan, por ahora, solo para la parte del adulto | DISP-07 y DISP-08 solo ocurren en teléfonos | Permitir la pantalla del niño en teléfonos con un aviso |

## 2026-12-15 · Fase 4: DISP-07 y DISP-08 (decisión de Luis)

| # | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| F4-07 | La pantalla del niño exige una **calibración válida** en todos los modos (demostración, clínico y estudio) | Sin calibrar, la estimación de 10" deja los estímulos a la mitad en un teléfono (DISP-07); Luis pidió bloquear cualquier sesión infantil sin calibración | Exigirla solo en los modos clínico y de estudio |
| F4-08 | La calibración se guarda con una **huella** (lado corto y lado largo en px CSS, y escala) y deja de valer si cambian; rotar no la invalida | El zoom del navegador y cambiar de pantalla alteran el tamaño físico de los estímulos | Guardar solo los px por cm (versión anterior) |
| F4-09 | La calibración anterior (solo `nbm.cm`) se trata como inválida: hay que volver a calibrar una vez | No registraba el dispositivo; no se usan dimensiones supuestas | Migrarla en silencio |
| F4-10 | Para guardar hay que marcar «Comprobé con una regla o una tarjeta real»; la casilla se desmarca si se mueve el ajuste | La aplicación no puede verificar la medida física; la confirmación la hace explícita y queda en la auditoría | Guardar sin confirmación |
| F4-11 | Clasificación del dispositivo: «tableta» solo si la diagonal calibrada es de 7" o más **y** el lado corto es de 500 px CSS o más **y** el navegador no se declara móvil; si no, bloqueo | La calibración es el único dato físico; las otras dos señales evitan que una calibración equivocada o falseada abra la pantalla en un teléfono | Clasificar por agente de usuario o por píxeles CSS solos |
| F4-12 | Umbrales de 7" y 500 px **provisionales**, pendientes de validación física (P-21) | No hay dispositivos físicos en esta fase | Darlos por definitivos |
| F4-13 | Una sola decisión (`aptitud-pantalla.js`) en `start()`, `empezarSesion()`, `montarNino()` y la ruta `#pausa`; la interfaz solo la muestra | Sin atajos por la dirección ni por el formulario | Desactivar solo el botón |
| F4-14 | `nbm.calibracion` entra en la lista exacta de claves de `localStorage` de la prueba MASVS-STORAGE | Son datos del dispositivo, no de niños; la prueba sigue exigiendo el conjunto exacto | Guardar la calibración en el almacén cifrado (se necesita antes del PIN) |

## Etapa 2 de la revisión: propuesta de rediseño (15 de diciembre de 2026)

| Id | Decisión | Por qué | Alternativa descartada |
| --- | --- | --- | --- |
| E2-01 | La propuesta se entrega en `docs/propuesta/` y **no cambia la aplicación** hasta que Luis la apruebe | Así lo pidió Luis: proponer y detenerse | Implementar mientras se revisa |
| E2-02 | Recomendación de concepto: A «Sereno» como base, con la ruta gruesa de C y las cifras monoespaciadas de B en la vista de especialistas | Es el más legible para códigos, el más tranquilo y el más cercano a lo que ya pasó la revisión de accesibilidad | B como base (demasiado denso en tableta); C como base (se aleja de lo tecnológico) |
| E2-03 | Restricciones sensoriales respaldadas en artículos de PubMed con DOI verificado (Robertson y Baron-Cohen, 2017; Remington et al., 2009; Tillmann y Swettenham, 2017; Liu et al., 2022; Hume et al., 2021; Stokes y Baer, 1977) y en documentos del proyecto (Documento Maestro 49.2; pendientes R15, R16 y R17) | Lo pidió Luis: respaldo clínico de artículos validados | Guías sin revisión por pares como respaldo principal |
| E2-04 | La pantalla del niño no se rediseña y nunca se anima: los estímulos aparecen en un solo cuadro | El tiempo de respuesta se mide desde ese cuadro; un fundido lo sesgaría. Además, Remington et al. (2009) muestran que los distractores alrededor del estímulo sí se procesan | Una «versión calmada» con transiciones suaves |
| E2-05 | Ninguna cifra medida se anima como contador | Un contador muestra valores intermedios que nunca existieron | Contadores animados |
| E2-06 | La separación entre perfiles en una tableta compartida es, por ahora, de interfaz y de auditoría; la llave por niño va en un lote aparte (L3b) | Toca el cifrado y necesita su propia revisión | Presentar la separación de interfaz como seguridad criptográfica |
| E3-01 | Luis aprueba la propuesta (15 de diciembre): concepto A; familia solo con participación en el estudio; perfil de familia en la tableta de la clínica; Atkinson Hyperlegible; lotes en orden | Decisión de Luis | — |
| E3-02 | L1 cambia los **valores** de los tokens existentes (`--fondo`, `--texto`, `--suave`, `--borde`…) en lugar de crear nombres nuevos | Regla de la fase 3: no crear un segundo sistema visual | Tokens `--dur-*` y `--r-*` nuevos (se usan los `--nb-*` y `--radio` que ya existen) |
| E3-03 | La huella `test/fixtures/estimulos-cm.json` se generó con el CSS de **antes** del rediseño. Cambiarla exige una decisión clínica documentada | Así ningún lote visual puede cambiar un tamaño en centímetros sin que la suite falle | Una prueba solo del objetivo de 2,5 cm |
| E3-04 | MOD-28 (robustez de la decisión) entra al registro como **descriptivo**: aparece dentro de cada recomendación, pero no en su campo `modelos` | Luis pidió robustecer cada decisión; un componente nuevo no puede respaldar recomendaciones sin validación (R7) | Conectarlo como evidencia del motor |
| E3-05 | La etiqueta es «Margen estrecho» o «Margen amplio», no «frágil» | Toda decisión de subir tiene margen de 1 o 2 por diseño; «frágil» sonaría a error del motor | «Decisión frágil o firme» |
| E3-06 | La prueba de `rediseno.test.js` pasa de exigir exactamente 27 componentes a exactamente 28 | Se agregó MOD-28; la prueba sigue fijando el número exacto y que ninguno esté validado con niños | Quitar el número exacto |
| E3-07 | Luis aprueba L11, L12 y L13 (15 de diciembre). L13, sujeto a especialistas y ética | Decisión de Luis | — |
| E3-08 | El entorno de revisión se despliega desde `revision-especialistas`, por etiquetas `revision-vN`, con un flujo de GitHub que solo corre si la variable `DESPLEGAR_REVISION` vale `si` | Despliegues estables y explícitos; ninguna clave en el repositorio ni en un chat; no hace falta integrar en `main` | Desplegar en cada envío; desplegar desde `main` |
| E3-09 | No integrar en `main` hasta que se cumplan las seis condiciones de `docs/deployment/plan-de-integracion.md` | `main` se publica abierto en GitHub Pages y el repositorio es público | Integrar ya |
| E3-10 | En la entrada, «Terapeuta» va marcada de inicio | La pregunta siempre se hace, pero el flujo del profesional no cambia | Obligar a elegir en cada entrada, que añadiría un paso al terapeuta |
| E3-11 | La familia solo abre `#familia` y `#creditos`; ni siquiera Ajustes. Sus preferencias de lectura llegan en L8 dentro de su espacio | Ajustes contiene personas, modos y datos de toda la tableta | Darle una versión recortada de Ajustes |
| E3-12 | Paso «Revisión» de la ruta = el profesional decidió sobre alguna recomendación; «Evolución» = 3 sesiones o más | Son las únicas señales que ya existen y que el profesional produce; ningún modelo decide el paso | Inferir la revisión de la calidad del dato |
| E3-13 | El Panel y el Plan se mantienen como rutas propias, señaladas dentro de «Niños», hasta el lote L5 | Moverlos ahora rompería enlaces sin dar el perfil con pestañas que los reemplaza | Redirigir `#panel` ya |

| E3-14 | El resumen para la familia usa plantillas cerradas, sin IA, y el terapeuta solo puede quitar líneas o añadir una nota | Lo que lee la familia no puede contener interpretaciones que nadie revisó; las frases son las de R15 y R17 | Texto libre del terapeuta; resumen generado por el asistente |
| E3-15 | Un registro de la familia es siempre «Reporte de otra persona» | Es la regla del almacén de aprendizaje: solo el profesional aporta observación directa | Dejar que la familia elija el tipo de evidencia |
| E3-16 | Una fecha de calendario sin hora se guarda como el mediodía local; los registros anteriores no se migran | Conserva el día elegido en cualquier zona del continente; migrar tocaría datos guardados | Guardar la cadena «AAAA-MM-DD»; corregir los registros viejos |
| E3-17 | Las pestañas del perfil son enlaces en un `<nav>` con `aria-current="page"`, no `role="tablist"` | Cada pestaña cambia de dirección; `tablist` es para paneles en la misma página y anunciaría un comportamiento que no existe | `tablist` con flechas, como proponía el documento |
| E3-18 | Las pantallas existentes entran al perfil compartiendo la cabecera, sin moverlas ni duplicarlas | Las direcciones antiguas siguen sirviendo y el riesgo es menor; cada pantalla conserva sus pruebas | Un renderizador nuevo por pestaña con redirecciones |
| E3-19 | La vista Consentimiento es de solo lectura | Cambiar un consentimiento en dos lugares abriría la puerta a estados contradictorios | Permitir cambiarlos también desde el perfil |
| E3-20 | Una sola función de lectura (`lecturaDeSerie`) para las gráficas y para el resumen de la familia, con la regla P16 | Dos implementaciones de la misma regla ya divergieron una vez (COD-05) | Una lectura por pantalla |
| E3-21 | La línea de bandas sigue la banda de INICIO de cada sesión; los cambios dentro de la sesión se anotan aparte | La banda de inicio es la que se decide; la que se recorre dentro es pasajera (escalera o C8) | Seguir la banda final de cada sesión, que marcaría un «cambio» en cada sesión con C8 |
| E3-22 | Un cambio entre sesiones se atribuye al motor solo si hay una decisión del profesional que coincide en actividad, banda y fechas; si no, al profesional | Es una regla sobre lo guardado; nunca se infiere quién decidió | Atribuir al motor cualquier cambio que el motor hubiera propuesto |
| E3-23 | MOD-12 no se dice como frecuencia; MOD-13 sí, cuando exista un modelo entrenado | Una frecuencia insinúa una calibración que los parámetros propuestos de MOD-12 no tienen | Decir las dos como frecuencia |
| E3-24 | El dibujo de la red de indicadores va en `src/modelos/red-grafica.js`, no en `src/panel/graficas.js` | Es una gráfica de Modelos; y las pruebas de color del Panel buscan «red» (el color en inglés), que la palabra española activaría | Renombrar la red o cambiar las pruebas |
| E3-25 | La transición de pantalla la instala el módulo de movimiento escuchando los clics en enlaces del adulto; `app.js` no anima | Respeta la regla de que `app.js` no anima (prueba de movimiento) y deja la pantalla del niño fuera por construcción | Envolver el enrutador de `app.js` en `startViewTransition` |
| E3-26 | La línea de una gráfica se dibuja solo la primera vez por pantalla y contenido; las siguientes aparece completa | La propuesta pide «una vez»; repetir el dibujo en cada visita es movimiento sin información | Dibujar en cada visita |
| E3-27 | Las pestañas y secciones del perfil bajan de línea en vez de desplazarse | Con texto muy grande, una barra desplazable esconde pestañas (WCAG 1.4.10) | Barra con desplazamiento lateral |
| E4-01 | El ajuste fino de la calibración se limita a lo que deja caber la regla de 5 cm; si la tarjeta no cabe, se oculta | Comparar con una tarjeta cortada daría una calibración falsa; el rango original (20 a 120) no cambia | Achicar la tarjeta con CSS |
| E4-02 | Tolerancia de 1e-6 ms en la resolución del reloj | El redondeo de punto flotante rechazaba relojes de 1 ms exactos (DISP-22) | Subir el criterio a 1,1 ms |
| E4-03 | La pausa conserva 0,8 s, pero el botón captura el puntero | La causa era que el dedo se salía del botón, no la duración; acortarla haría más fáciles las pausas accidentales del niño | Bajar la pulsación a 0,5 s |
| E4-04 | El anillo de la pausa aparece en 200 ms, no se rellena en 0,8 s | RNF-05 limita las transiciones de la pantalla del niño a 200-300 ms | Relleno progresivo |
| R-01 | AutiPal se vende primero como piloto pagado con clínicas, con los datos en la tableta | Decisión de Luis (20 dic 2026). No hay servidor de datos de niños ni sincronización que revisar legalmente para empezar | Servicio en la nube con cuentas |
| R-02 | La familia tiene un espacio propio en la misma tableta, con su paleta, sin la barra del terapeuta | Decisión de Luis (20 dic 2026). La separación debe verse, no solo existir en los permisos | Acceso desde el teléfono de la familia |
| R-03 | Animaciones solo en el espacio del adulto, con recorrido guiado; la pantalla del niño sigue sin movimiento | Decisión de Luis (20 dic 2026). Josesito pidió menos movimiento y un tutorial; Luis pidió más animación | Animar también la pantalla del niño |
| R-04 | «Nueva sesión» es una vista propia del Inicio; el formulario sigue en el documento, oculto | Las pruebas, el arnés y lo ya elegido dependen del formulario; ocultarlo evita perder lo elegido | Pestañas dentro del Inicio |
| R-05 | Colores categóricos azul, naranja y violeta, más gris para «No válida», validados con validate_palette.js | Sin verde ni rojo para resultados del niño; vecinos distinguibles con daltonismo | Paleta con verde azulado (se lee como «bien») |
| R-06 | MOD-30 hace préstamo solo entre actividades del mismo niño | No se comparten datos entre niños; la contracción estabiliza porcentajes con pocas respuestas | Previa poblacional (MOD-15, que necesita un estudio) |
| R-07 | MOD-30 y MOD-31 son descriptivos | No están validados; R7 impide que respalden recomendaciones | Usarlos en el motor |
| R-08 | El asistente se agrupa en tres grupos y se abre en contexto, con las diez tareas de la PR #35 | Integrar la IA donde surge la pregunta, sin agregar ni quitar tareas | Un chat abierto |
| R-09 | El recorrido guiado se abre solo mientras no se haya visto, sin mover el foco; sigue la invitación como respaldo | Prueba en tableta del 23 dic (P-01): Luis pidió que empiece solo. La guía de recorridos pide no mover el foco al cargar, así que queda visible y el foco entra cuando la persona toca un botón | Mantenerlo solo como invitación (R5) |
| F1-01 | Sin modo clínico, el niño ficticio se crea con un toque desde Niños o desde Primeros pasos: en el entorno de revisión carga el primer escenario; fuera de él crea el niño de demostración | TAB-01: hubo que buscar un escenario para tener un niño. No se inscriben niños ficticios adicionales: un segundo niño ficticio podría salir en una exportación como si fuera real | Inscribir varios niños ficticios marcados |
| F1-02 | La sesión guiada es una capa sobre el formulario de siempre: oculta grupos, no los quita, y «Ver todo en una página» vuelve a la vista completa | Las pruebas, el arnés y lo ya elegido dependen del formulario; la compuerta sigue en el botón «Empezar» y en app.js | Un asistente nuevo con su propio estado |
| F1-03 | El modo experto se enciende en Ajustes → Modo de uso; la cabecera solo avisa cuando está encendido | P-01: Luis no sabía para qué servía; casi nadie lo necesita y en la cabecera parecía una opción principal. El aviso evita olvidarlo encendido | Explicarlo en la cabecera |
| F2-01 | El isotipo pasa de la pantalla de carga a la cabecera con View Transitions, 450 ms, solo en el adulto | P-01: Luis pidió que el logo se mueva a la esquina. Interpola posición y tamaño sin código de animación propio; con movimiento reducido o sin soporte, el cambio es directo | Animación propia con JavaScript |
| F2-02 | Un color por sección solo en iconos, marca de pestaña y barra del título; nunca en el texto | P-02/P-26: más color sin perder contraste del texto; el nombre de la sección sigue escrito (WCAG 1.4.1). Contraste de icono ≥ 4,17:1 | Fondos de color por sección |
| F2-03 | El resumen para la familia muestra una vista previa con el mismo componente del espacio de la familia y añade, por objetivo activo, una invitación a observar en casa | P-23: armar el resumen a ciegas. La invitación no receta nada: pide contar lo observado, el primer paso de la generalización (Stokes y Baer, 1977) | Sugerencias de actividades para casa (necesitarían revisión clínica) |
| F2-04 | La ficha del dispositivo no se rediseña en la fase 2 | Ya tiene campos editables (DISP-15) y no apareció en las fallas de la prueba; se deja para cuando haya más dispositivos que comparar | Rediseñarla ahora |
| F2-05 | «Qué tendría que pasar» se calcula pasando una sesión hipotética de 10 ensayos sin omisiones ni apoyo por el mismo `perfilDeDificultad` | Idea 5 del informe: transparencia sin regla nueva; el terapeuta puede comprobar si el motor fue coherente. Se etiqueta como hipótesis | Fórmula aparte con los umbrales |
| F3-01 | El orden propuesto intercala por bloques, no ensayo a ensayo, y queda como prototipo | Intercalar dentro de un bloque cambiaría cómo se arma y se mide; los bloques de mantenimiento van en su banda y el motor los separa. Espera la revisión de especialistas | Intercalar ensayos dentro del bloque |
| C-01 | «¿Por qué pudo cambiar?» lista coincidencias medidas, sin IA y sin decir causas | Copiloto de síntesis pedido el 23 dic: menos carga para el terapeuta sin perder la trazabilidad; una coincidencia no es una causa | Resumen generado por IA |
| C-02 | No se infieren mirada, prosodia ni estados internos con cámara o micrófono | Regla del proyecto, validez no demostrada en tabletas con niños de 4 a 10 años, y riesgo de privacidad. Alternativa: registro de contexto por sesión (lote 3.5) | Seguimiento de mirada con la cámara frontal |
| C-03 | El lote cifrado se comparte con la hoja del sistema cuando se puede; el servidor espera contrato, aviso y comité | Reduce el traslado manual dentro de D6 sin poner datos de menores en un servidor sin respaldo legal (docs/servidor/plan.md) | Desplegar ya un servidor de datos |
| C-04 | Se retiran los pictogramas de ARASAAC y la plataforma usa solo los 61 pictogramas propios (`assets/picto/*.svg`): banco 0.2.0, ACT-02 0.6.0, ACT-06 0.3.0, ACT-18 y ACT-19 0.2.0 | Pedido de Luis (24 dic 2026). La licencia CC BY-NC-SA de ARASAAC no permite los pilotos pagados (R-01) y Luis prefirió no depender de una autorización externa. Ningún ítem cambió de concepto, opciones ni orden; cada ensayo guarda `version_ficha`, así que se distingue qué juego se usó. El juego propio queda en revisión de los especialistas (paquete, sección 10) y el comité de ética debe recibir ACT-02 0.6.0. `test/licencias-comerciales.test.js` impide volver a meter archivos con licencia no comercial. |
| F3-02 | Los cinco temas por intereses son «pieles»: un emblema propio en la pantalla de fin de bloque; no cambian estímulos, tamaños, posiciones ni el fondo de los ensayos | Propuesta de Luis (23 dic): skins visuales sin ruido en ACT-02, ACT-07 ni en la latencia. Los marcos durante los ensayos y los ejemplares por tema esperan a los especialistas. Con un niño real solo se ofrece «General» | Cambiar marcos de las opciones durante los ensayos |
| F3-03 | El contexto de cada sesión (lugar, ruido, momento del día, cambios de rutina contados por la familia) se marca al cerrar, opcional, y solo entra a «¿Por qué pudo cambiar?» como observación | Alternativa sin sensores a las señales multimodales (C-02). Va en el almacén cifrado como registro tipo «contexto_sesion», sin clave nueva; no en el estudio | Pedirlo antes de la sesión o usarlo en el motor |
| V5-01 | El certificado de medición no agrega columnas al registro: el detalle nuevo va dentro del objeto `autoprueba` de cada sesión | Las columnas están fijadas por pruebas y por los lectores del CSV; los datos que falten se dicen «no registrado» | Columnas nuevas en la tabla de sesiones |
| V5-02 | «¿De dónde sale este número?» vuelve a calcular la cifra con los ensayos que enseña y avisa si no coincide | Una explicación que no reproduce la cifra engaña; no cambia ningún cálculo | Mostrar los ensayos sin comprobarlos |
| V5-03 | El certificado, la trazabilidad y el contexto no aparecen en el modo de estudio | R16: los indicadores solo se ven en la fase 3 | Mostrarlos siempre |
| V5-04 | El rediseño «La escuadra» es una hoja final (`src/diseno/escuadra.css`) que vuelve a asignar los tokens dentro del marco | Un solo sistema de diseño; quitar la hoja devuelve la presentación anterior sin tocar la lógica | Reescribir `styles.css` y `sistema.css` |
| V5-05 | Los cantos del marco usan `--cm`, pero solo se afirma «mide 1 cm» con una calibración válida | Una regla dibujada invita a medir con ella; sin calibrar sería falso | Decirlo siempre; no graduar el marco |
| V5-06 | El color de la sección se usa en el rótulo de la cabecera, aclarado sobre tinta (matiza F2-02) | Sobre fondo oscuro el contraste es AA y el nombre sigue escrito | Dejar el rótulo en gris |
| V5-07 | Las fichas del catálogo pliegan los datos secundarios, nunca el estado de revisión, los límites ni la validación | Menos lectura sin esconder lo que evita un mal uso | Plegar todo menos el nombre |
| V5-08 | Al salir de Calibración sin guardar, la aplicación vuelve al valor guardado; durante el ajuste el marco dice «Ajuste sin guardar» | Antes, el ajuste sin confirmar quedaba en `--cm` hasta recargar y los estímulos podían salir de otro tamaño con la compuerta en «válida» (el fallo venía de antes de la v5). No cambia ninguna dimensión: hace que valga siempre la calibrada | Dejar el ajuste activo; bloquear la salida |
| V5-09 | Toda ventana (`<dialog>`) se cierra y se vacía al bloquear con el PIN y al cambiar de pantalla | Un modal cuelga de `<body>` y quedaba encima del PIN con los ensayos a la vista | Cerrar solo la ventana de origen |
| V6-01 | Al abrir está la lista de niños, y todo lo de un niño se hace desde su página | Luis lo eligió (29 dic). En la prueba en tableta del 23 dic las fallas P-11, P-28 y P-29 fueron de no entender el flujo | Un panel de resumen; un recorrido fijo del día |
| V6-02 | «Empezar sesión» abre el plan del niño en una pantalla, sin los cuatro pasos (matiza F1-02) | Con un niño inscrito, la actividad y los ajustes los fija su plan: esos pasos no aplicaban | Quitar la guía también para una actividad suelta |
| V6-03 | Se conserva «¿Es este niño?» antes del primer bloque (R6) | Evita guardar los ensayos en el niño equivocado; cuesta un toque | Quitarla para llegar en tres toques |
| V6-04 | El recorrido automático baja de siete pasos a tres (matiza R-09) | La evidencia sobre recorridos al abrir es mala; Luis pidió que saliera solo. Se conserva corto hasta la prueba con terapeutas | Quitarlo; dejar los siete |
| V6-05 | `src/diseno/lista.css` sustituye a `escuadra.css` (deja sin efecto V5-04 y V5-06) | Dos hojas de composición se pisarían | Sumar otra hoja encima |
| V6-06 | La barra de 1 cm pasa a la página del niño, junto a «Empezar sesión» (matiza V5-05) | Es donde importa saber si la pantalla mide bien; sigue sin afirmarse nada sin calibración válida | Mantenerla en todas las pantallas |
| V6-07 | «Iniciar con un niño» desde Actividades pide elegir al niño otra vez | Heredar al último niño abierto podría guardar la sesión en otro niño | Recordar al último |
| V6-08 | Las ventanas se cierran con la palabra «Cerrar» | Al quitar los iconos de adorno, la equis desapareció y el botón se veía vacío; axe no lo detecta. El pase emulado ahora busca botones vacíos | Volver a la equis |
| V7-01 | El espacio del adulto se compone con el campo de color de cada niño y la carátula de su sesión | Luis eligió la combinación de Cabina y Figura (29 dic): identidad propia y saber siempre de quién es lo que se ve | Registro (líneas), que era la recomendada en el informe |
| V7-02 | La carátula sale de los ensayos con los filtros de los indicadores; no es un puntaje | Un dibujo que no viniera de los datos sería adorno; un aro que se llena se leería como calificación | Anillo de porcentaje |
| V7-03 | «Otra respuesta» es ámbar y además va partida | WCAG 1.4.1: la información no puede depender solo del color | Verde y rojo |
| V7-04 | En el estudio y en las fases sin indicadores la carátula es neutra y no hay gráfica de aciertos | R16 y V5-03 | Mostrarla en el inicio, que se ve sin entrar a ninguna sesión |
| V7-05 | Textos largos, tablas y formularios van en una hoja clara, no sobre el color | La lectura en polaridad positiva es, en general, más rápida; el fondo oscuro lateral ya había molestado en la v5 | Todo sobre oscuro |
| V7-06 | La entrada del logo se hace con la Web Animations API y termina en la esquina superior derecha (deja sin efecto F2-01) | Lo pidió Luis. View Transitions estira una imagen del logo y se ve borroso al reducirlo tanto; el velo no recibe toques | Esperar a que termine para poder tocar |
| V7-07 | Entre pantallas del mismo niño viajan su campo, su carátula, su figura y su nombre | Muestra que lo que se tocó es lo que se abre; el resto no se mueve | Entradas con desplazamiento en cada bloque |
| V7-08 | «Aciertos por sesión» usa una línea de puntos con intervalo, no el círculo | Las posiciones sobre una escala común se comparan mejor que los ángulos | Ponerla en la carátula |
| V7-09 | El botón se llama «Preparar la sesión» y el de la carátula, «Empezar» | Antes había dos botones casi iguales: «Empezar sesión» y «Empezar la sesión» | Mantenerlos |
| V7-10 | Atkinson Hyperlegible Next solo en el espacio del adulto | Trae los pesos que piden los títulos grandes; cambiar la letra de la pantalla del niño cambiaría sus estímulos | Usarla en toda la aplicación |
| V8-01 | La propuesta del motor aparece en la página del niño, de una en una | Es donde se decide la sesión; la ayuda que hay que ir a buscar se usa menos | Dejarla solo en «Sugerencias» |
| V8-02 | «De acuerdo», «Con cambios» y «Ahora no» pesan lo mismo | Destacar uno empuja a aceptar; una sugerencia equivocada también se acepta aunque haya quien la revise | «De acuerdo» como botón principal |
| V8-03 | Las probabilidades de los modelos van en «Detalle técnico» | «100 %» de un modelo sin validar se lee como certeza; el conteo y su margen se pueden comprobar | Mostrarlas arriba |
| V8-04 | La nota de la sesión la escriben reglas, no un modelo de lenguaje | No inventa cifras, funciona sin conexión y no cuesta. Lo que no se registró se dice como faltante | Redactarla con IA |
| V8-05 | La nota no se guarda en AutiPal | Puede llevar nombres (RNF-07); el expediente es de la clínica | Guardarla en la sesión |
| V8-06 | El asistente son preguntas que contesta la tableta; el modelo externo es un extra y va al final | Estaba apagado y ocupaba toda la pantalla | Quitar las tareas que necesitan IA |
| V8-07 | «Definir objetivos» y «Registrar contexto» no cuentan como propuestas de la próxima sesión | Preparan el expediente. El orden del motor no cambia: es solo dónde se muestran | Mostrarlas primero, como salen |
| V8-08 | La carátula se queda como identidad; para leer hay puntos por sesión y una tira recta | Luis aprobó la v7, y la investigación dice que en círculo se lee más lento | Quitarla |
| V9-01 | La página del niño es una sola hoja con cinco partes siempre a la vista; lo demás se abre en un panel al lado | Eran 17 secciones, 9 escondidas. Luis eligió la mezcla recomendada | La historia con fechas como página principal; un flujo por momentos, que necesita una agenda que AutiPal no tiene |
| V9-02 | Las direcciones anteriores siguen sirviendo y abren el panel | Enlaces guardados, «Atrás» y recargar | Direcciones nuevas |
| V9-03 | Los niños van siempre en el mismo orden, por nombre; lo urgente se destaca en su lugar | Un lugar fijo se aprende. Antes subía primero quien tenía algo pendiente | Reordenar cada día |
| V9-04 | Cinco niños a la vista y los demás de lado, con botones, teclado y lista además de arrastrar | Lo pidió Luis. Arrastrar no puede ser la única manera (WCAG 2.5.7) | Renglones apretados, como en la v7 |
| V9-05 | «Sesiones» sale de la barra: las de un niño están en su página; «Todas las sesiones», en Ajustes y en el buscador | La misma sesión estaba en dos lugares | Dejar tres destinos |
| V9-06 | El buscador busca en la tableta, no guarda lo escrito y no muestra búsquedas recientes | La pantalla puede verla una familia | Guardar las recientes |
| V9-07 | Ajustes es una lista que dice cómo está cada cosa y abre una a la vez | Eran 51 controles en 8.5 pantallas | Pestañas |
