# Protocolo de prueba en dispositivos físicos (fase 4)

Versión 3.13 · 2026-12-31 · Rama `mejoras-v9`. Cambio de la versión 3.13: P-42 para la v9 «Una hoja por niño»; en los pasos anteriores, «Sesiones», «Asistente» y «Ayuda» se abren desde «Busca o pregunta» o desde Ajustes. Cambio de la versión 3.12: P-41 para la v8 «Apoyo a la decisión». Cambio de la versión 3.11: P-40 para el rediseño v7 «Campo y carátula»; en P-38 (a), (b) y P-39 las pantallas y los nombres de los botones son los de la v7. Cambio de la versión 3.10: P-38 para el rediseño v6 «La lista» y P-39, su prueba con cinco terapeutas; en P-37 (a), la barra de 1 cm está ahora en la página del niño. Cambio de la versión 3.9: P-37 para las mejoras v5 (certificado de medición, «¿De dónde sale este número?», ficha del equipo y rediseño «La escuadra»). Cambio de la versión 3.8: P-36 para los pictogramas propios (se retiró ARASAAC). Cambio de la versión 3.7: P-35 para la fase 3 (temas, contexto de la sesión, «¿Por qué pudo cambiar?» y orden propuesto). Cambio de la versión 3.6: P-34 para la fase 2 (identidad, recorrido, resumen para la familia y «Qué tendría que pasar»). Cambio de la versión 3.5: pasos P-30 a P-33 para la fase 1 (primer arranque, Nueva sesión paso a paso, asistente a la vista y modo experto en Ajustes). Cambio de la versión 3.4: P-11 ya no pide una nota en el menú del terapeuta, que no tiene ese campo (TAB-03). Cambio de la versión 3.3: pasos P-26 a P-29 para el rediseño R1 a R7 (espacios, Inicio y Nueva sesión, mapa por dominios, recorrido guiado, tablero y asistente). Cambio de la versión 3.2: pasos P-22 a P-25 para la etapa 3 (perfil del niño, familia, visualizaciones y movimiento). Cambio de la versión 3.1: línea base de rendimiento para el rediseño (sección 7). Cambios de la versión 3: P-02 (campos de la ficha), P-08 (ver o iniciar, vista de una sola actividad, constructor con las 20) y P-13 (bloque «Gráficas y redes»). Cambios de la versión 2: calibración obligatoria (DISP-07) y pantalla del niño bloqueada en teléfonos (DISP-08); pasos P-03, P-12 y P-21.

## 1. Objetivo y alcance

**Objetivo.** Comprobar que AutiPal funciona en tabletas, teléfonos y computadoras reales, más allá de un navegador que emula tamaños de pantalla. Se busca encontrar fallos de:

- Toque, gestos y teclado virtual.
- Disposición en vertical y en horizontal.
- Rendimiento, memoria y estabilidad.
- Persistencia de los datos y funcionamiento sin conexión.
- Accesibilidad, con el lector de pantalla del sistema.
- **Tamaño físico de los estímulos** de la pantalla del niño.

**Dentro del alcance:**

- Las siete pantallas del adulto (Inicio, Panel, Niños, Sesiones, Actividades, Modelos, Ajustes).
- El plan de aprendizaje y la biblioteca.
- Los prototipos de ACT-18 y ACT-19.
- La calibración.
- La pantalla del niño en modo de **demostración**.

**Fuera del alcance:**

- **Validación clínica o educativa.** Esta fase dice si la herramienta *funciona* en un dispositivo, no si *sirve* para enseñar o medir a un niño.
- **Sesiones con niños reales.** No se hacen en esta fase.
- **IA real.** No hay llamadas a Claude ni a otro proveedor; el asistente queda en modo simulado.
- **Latencia del dedo a la pantalla.** Su medición con hardware ya tiene su propio procedimiento en `#latencia` (H8.2) y no se repite aquí.

**Lo que no se cambia para «arreglar» un fallo:**

- Criterios de medición y umbrales.
- Algoritmos, modelos, cifrado, auditoría y consentimiento.
- **Tamaño físico de los estímulos.**

Si un fallo solo se arreglaría tocando algo de lo anterior, se registra y se lleva a revisión. Nunca se corrige directamente.

## 2. Emulación frente a prueba física

| | Emulación (Chromium + Playwright) | Prueba física |
| --- | --- | --- |
| Motor | Siempre Chromium. El perfil «iPad» o «iPhone» solo copia el tamaño, la escala y el agente de usuario; **no es Safari** | El navegador real del dispositivo (Safari en iPadOS e iOS, Chrome en Android) |
| Toque | Eventos táctiles sintéticos | Dedo real, palma apoyada, gestos del sistema |
| Teclado virtual | No existe | Existe: tapa campos y cambia la altura visible |
| Tamaño físico | Se **calcula** con la densidad de fábrica (ppp) | Se **mide con una regla** sobre la pantalla |
| Rendimiento | Procesador del servidor, con limitación artificial | Procesador, memoria y batería reales |
| Lector de pantalla | No (solo el árbol de accesibilidad y axe) | VoiceOver y TalkBack |
| Ahorro de energía, pestañas suspendidas, borrado de datos por el sistema | No | Sí |

Ningún resultado emulado se presenta como físico. En `results.md`, cada fila dice **E** (emulado) o **F** (físico).

## 3. Dispositivos y navegadores

La matriz de dispositivos y su estado está en `results.md`, sección 1. Para que la fase quede completa hace falta, como mínimo, un dispositivo físico de cada tipo:

| Tipo | Ejemplo de referencia | Navegador | Prioridad |
| --- | --- | --- | --- |
| iPad o tableta equivalente | iPad de 10,2" o mayor | Safari (y Chrome, que en iPadOS usa el mismo motor) | Alta: es el dispositivo previsto |
| Tableta Android | Samsung Galaxy Tab o similar, 10" | Chrome | Alta: es el dispositivo previsto |
| iPhone | iPhone de 6,1" | Safari | Media: solo para el adulto |
| Teléfono Android | Pixel, Galaxy A o similar | Chrome | Media: solo para el adulto |
| Computadora | Portátil o de escritorio | Chrome, Edge, Firefox y Safari (macOS) | Media |

Por cada dispositivo se registra:

- Modelo exacto, sistema operativo y versión, navegador y versión.
- Resolución en píxeles físicos, resolución CSS y escala.
- Orientación, nivel de batería, si estaba en ahorro de energía, fecha y quién probó.

La ficha del dispositivo (sección 6, paso 2) da casi todo esto sin escribirlo a mano.

## 4. Cómo servir la aplicación a un dispositivo sin publicarla

AutiPal necesita un **contexto seguro**: HTTPS, o `localhost`. Sin él, el navegador no permite el cifrado (`crypto.subtle`) ni el trabajador de servicio, y la aplicación no funciona. **No se publica en internet** para esta fase. Las opciones, de la más simple a la más compleja:

| Dispositivo | Cómo | Coste |
| --- | --- | --- |
| Computadora | `node tools/servir-local.mjs` en la carpeta del repositorio y abrir `http://localhost:8080` | 0 |
| Android (Chrome) | Cable USB y depuración USB activada. En la computadora, Chrome → `chrome://inspect` → *Port forwarding* `8080 → localhost:8080`. En la tableta, abrir `http://localhost:8080`, que cuenta como contexto seguro | 0 |
| iPad o iPhone (Safari) | HTTPS en la red local con un certificado propio: `mkcert -install` y `mkcert 192.168.x.x` en la computadora; instalar y confiar el certificado raíz en el iPad (Ajustes → General → Información → Ajustes de confianza de certificados); `node tools/servir-local.mjs --lan --cert 192.168.x.x.pem --key 192.168.x.x-key.pem` y abrir `https://192.168.x.x:8443` | 0 |
| Cualquiera | Vista previa privada en Cloudflare Pages detrás de Access (`docs/deployment/cloudflare-preparation.md`) | 0 en el plan gratuito, pero **es un despliegue y necesita autorización expresa** |

`tools/servir-local.mjs` solo sirve archivos estáticos y, por defecto, solo escucha en `127.0.0.1`. Con `--lan` escucha en la red local, y en ese modo exige certificado y avisa en la consola. Debe apagarse al terminar.

## 5. Datos que se usan

Solo **datos ficticios de demostración**:

- El niño de demostración «Estrella verde · DEMO--NIN», que crea el botón «Crear la demostración» de Inicio.
- Los escenarios ficticios de `docs/review/escenarios/`, si se prueba el entorno de revisión.
- Para la persona adulta: las iniciales `LN` y un PIN de prueba.

**Prohibido:**

- Escribir nombres, fechas de nacimiento o notas de niños reales.
- Usar una tableta que tenga datos reales sin exportarlos y respaldarlos antes.

Al terminar, se borra el sitio desde Ajustes → Datos → «Borrar registro», o desde los ajustes del navegador.

## 6. Procedimiento (por dispositivo y orientación)

Cada paso tiene un identificador que se usa en `results.md` e `issues.md`.

1. **P-01 Preparación.**
   - Batería por encima de 50 %, sin ahorro de energía y con el brillo a 75 %.
   - Navegador actualizado, en ventana normal, no privada.
   - Abrir la aplicación (sección 4), crear la persona y el PIN, y luego «Crear la demostración».
2. **P-02 Ficha del dispositivo.** En Ajustes → Tableta y revisión → «Ficha del dispositivo para pruebas», **escribir el modelo, el sistema y el navegador** si el navegador no los da (DISP-15), tocar «Copiar» y pegar el texto en `results.md`.
3. **P-03 Calibración (obligatoria, DISP-07).**
   - Antes de calibrar, Inicio debe mostrar «La pantalla del niño está bloqueada en este dispositivo», con «Empezar» desactivado.
   - Abrir `#calibracion`. Poner una regla física sobre la regla de la pantalla, o una tarjeta estándar sobre el rectángulo, y ajustar hasta que coincidan.
   - Tocar «Guardar» **sin** marcar la casilla: debe decir «No se guardó…». Marcar «Comprobé con una regla o una tarjeta real…» y guardar.
   - **Medir con la regla:** la regla de 5 cm debe medir 5 cm ± 1 mm, y el rectángulo, 8,56 cm ± 1 mm.
   - Anotar el «Estado de este dispositivo» que muestra la página: disponible o bloqueado, y la diagonal calculada. Compararla con la diagonal de fábrica del modelo: ± 0,3".
4. **P-04 Inicio y navegación.**
   - Recorrer los destinos de la barra (inferior en el teléfono) y los secundarios desde «Ir a».
   - Usar el botón Atrás del sistema y el gesto de deslizar desde el borde.
   - Comprobar que la pestaña activa se distingue y que la barra fija no tapa contenido al final de la página.
5. **P-05 Panel longitudinal.**
   - Abrir el panel del niño de demostración.
   - Cambiar el periodo entre Todas, Últimas 8 y Últimas 4.
   - Abrir «Cómo leer este panel».
   - Comprobar que la gráfica de evolución se lee: ejes, unidades, leyenda y que no se corta.
6. **P-06 Niños.** Abrir el padrón. Desplegar «Cambiar» en el consentimiento y comprobar que «Retirar» se distingue como acción delicada. **No retirar.**
7. **P-07 Sesiones.** Comprobar el indicador de 8 pasos, el resumen de cada sesión (qué midió, ensayos válidos, apoyo, registros) y «Más acciones».
8. **P-08 Actividades.**
   - Filtrar por estado («Prototipo» debe mostrar ACT-18, ACT-19 y ACT-20), por dominio y por texto.
   - En una actividad, tocar **«Ver la actividad»**. Debe abrirse arriba solo esa actividad, con su ficha y sus ítems, sin el catálogo ni el recuadro de las del piloto, y con «← Volver a Actividades». Cambiar la banda no debe sacar de esa vista (DISP-18 y DISP-19).
   - Tocar **«Iniciar con un niño»**. Lleva a Nueva sesión con esa actividad elegida. Sin calibrar, «Empezar» queda desactivado con el motivo.
   - En Biblioteca → Constructor de variantes deben aparecer las 20 actividades. Las que no son ACT-18 ni ACT-19 generan borradores sin «Aprobar» (DISP-16). El botón no se encima sobre el aviso de IA, ni en vertical ni en horizontal (DISP-17).
   - Abrir ACT-18 y ACT-19 y comprobar que dicen que son prototipos y que no hay forma de usarlas en una sesión clínica.
9. **P-09 Modelos.** Filtrar por uso y por tipo. Cada ficha dice «No validado con niños».
10. **P-10 Ajustes.**
    - Cambiar contraste alto, el tamaño de texto (grande y muy grande) y «Reducir movimiento», y volver a lo normal.
    - Comprobar que el índice lleva a cada grupo.
11. **P-11 Formularios y teclado virtual.**
    - Buscar en Actividades y, en Nueva sesión con la demostración, cambiar el número de ensayos. (Hasta la v3.3 este paso pedía escribir una nota en el menú del terapeuta, que no tiene ese campo; ver TAB-03.)
    - Comprobar que el campo activo **no queda tapado** por el teclado.
    - En iPhone y iPad, comprobar que la página **no se amplía sola** al tocar un campo.
12. **P-12 Pantalla del niño (demostración).** Solo en tabletas y computadoras: en un teléfono, este paso se sustituye por P-21. Con la calibración de P-03:
    - En Inicio elegir «Demostración (sin niño)», ACT-01 banda B3 y 3 ensayos, y tocar Empezar.
    - **Medir con la regla:**
      - El objetivo circular de la tarea de referencia: 2,5 cm.
      - Cada opción de ACT-01: entre 2 y 4 cm de lado.
      - La separación entre opciones: 1 cm o más.
    - Tolerancia: ± 1 mm. Hay que anotar el valor medido, no «bien».
    - Tocar las opciones con el dedo y comprobar que cada toque se registra una sola vez.
    - **Mantener pulsado** el botón de la esquina unos 0,8 s: se abre el menú del terapeuta, sin seleccionar texto, sin menú contextual del sistema y sin ampliar la página. Tocar «Reanudar».
    - Repetir con ACT-08 banda B4 (búsqueda 4 × 4). **Las opciones nunca deben dibujarse por debajo de 2 cm**: si no caben, debe aparecer el aviso antes de empezar.
    - Terminar desde el menú (motivo «Fallo técnico») y tocar dos veces la esquina para ver el resumen.
13. **P-13 Gráficos y evolución.** En el panel del niño y en la vista de una sesión, usar el bloque **«Gráficas y redes»** (DISP-20): Evolución por habilidad, Red de habilidades (arrastrar, pellizcar, tocar un nodo y un dominio) y Red de indicadores.
14. **P-14 Persistencia.**
    - Cerrar la pestaña y el navegador. En Android, quitarlo de las aplicaciones recientes.
    - Reabrir: debe pedir el PIN y mostrar el mismo niño de demostración, las mismas sesiones y la misma calibración.
    - Repetir después de reiniciar el dispositivo.
15. **P-15 Sin conexión.**
    - Con la aplicación ya abierta una vez, activar el modo avión y recargar: debe arrancar.
    - Recorrer las siete pantallas y hacer una sesión corta de demostración.
    - Quitar el modo avión y recargar: todo sigue ahí.
    - Si se instaló como aplicación (Añadir a pantalla de inicio), repetir desde el icono.
16. **P-16 Exportación e importación ficticias.**
    - En Ajustes → Datos, descargar el registro en CSV y en JSON y abrirlos: solo hay datos de demostración.
    - Cargar un archivo JSON inválido en «Cargar recibo o configuración»: debe salir un mensaje claro y la aplicación no debe romperse.
17. **P-17 Errores y estados vacíos.**
    - Abrir `#panel?nino=NO-EXISTE`, `#aprendizaje?nino=NO-EXISTE` y una ruta inexistente: deben mostrar un mensaje claro, sin pantalla en blanco.
    - Borrar los datos y comprobar los estados vacíos de Panel, Niños y Sesiones.
18. **P-18 Accesibilidad.**
    - Con VoiceOver (iPadOS/iOS) o TalkBack (Android), recorrer Inicio, Niños y Ajustes: títulos, botones con nombre, orden lógico y la barra inferior anunciada como navegación.
    - En la computadora, recorrer con Tab: el foco siempre visible y nunca tapado por la barra.
    - Con el tamaño de texto del **sistema** al máximo: nada se corta.
    - Con «Reducir movimiento» del sistema: sin transiciones.
19. **P-19 Sensorial.**
    - En la pantalla del niño no debe haber animaciones que no pidió el terapeuta, ni destellos, ni sonidos inesperados (solo la voz de la consigna si la modalidad es AV).
    - El volumen respeta el ajuste.
20. **P-20 Rendimiento y estabilidad** (sección 7).

21. **P-21 Compuerta de la pantalla del niño (DISP-07 y DISP-08).** En **todos** los dispositivos, y en los modos de demostración y de estudio:
    - **Sin calibrar:** «Empezar» desactivado, con el motivo y el enlace a la calibración.
    - **Teléfono, ya calibrado y en las dos orientaciones:** «Empezar» desactivado, con el aviso «La pantalla del niño no se usa en teléfonos». El espacio del adulto debe seguir entero.
    - **Tableta calibrada, al girarla:** «Empezar» sigue disponible, sin pedir otra calibración.
    - **En la computadora, al cambiar el zoom del navegador (Ctrl + o Ctrl −):** «Empezar» se desactiva con el aviso «Cambió el zoom…». Al volver al 100 %, vuelve a estar disponible.
    - **En el iPad, al ampliar con dos dedos:** el aviso «La página está ampliada…». Al volver al tamaño normal, se puede empezar.
    - **Persistencia:** cerrar y reabrir el navegador mantiene la calibración. «Borrar la calibración» vuelve a bloquear.
    - Anotar la línea «Pantalla del niño» de la ficha del dispositivo (P-02).

22. **P-22 Perfil del niño (lote L5).** En la tableta, con el niño ficticio:
    - «Niños inscritos» → «Abrir el perfil». Recorrer las seis pestañas (Ruta, Plan, Evolución, Mapa, Modelos, Consentimiento) con el dedo y después con TalkBack. TalkBack debe anunciar la pestaña actual («página actual») y el nombre del niño.
    - En vertical, las pestañas y las secciones bajan de línea: ninguna queda escondida.
    - Consentimiento: los cuatro estados se leen y ninguno se puede cambiar desde ahí.
    - Crear un objetivo, recargar la página y comprobar que sigue ahí (COD-02).
23. **P-23 Espacio de la familia (lote L8).** Compartir el resumen con una nota desde «Para la familia», bloquear, entrar como Familia y leerlo. Registrar un «Lo uso en mi día» **después de las 18:00** con la fecha de hoy y comprobar que conserva el día (COD-04). Entrar de nuevo como terapeuta: el registro aparece como «Reportado por la familia · Reporte de otra persona».
24. **P-24 Gráficas (lote L6).** En Evolución → Panel longitudinal: la última sesión de cada serie es un rombo, debajo hay una lectura en una frase y «Ver los datos» tiene la columna «Respecto de la franja». En «Bandas por actividad», la lista dice quién decidió cada cambio. Comprobar la legibilidad de los rótulos de las gráficas a distancia de brazo.
25. **P-25 Movimiento (lote L9).**
    - Con «Reducir movimiento» apagado: al pasar de Niños al perfil, el cambio de pantalla es un fundido breve (menos de medio segundo), sin destellos. La primera vez que aparece una gráfica, su línea se dibuja una vez; al volver a la misma pantalla aparece completa.
    - Con «Reducir movimiento» encendido, y aparte con la opción de Android «Quitar animaciones»: nada se mueve.
    - En la pantalla del niño no hay ninguna transición en ningún caso.
    - Anotar si la transición se siente lenta o si la pantalla tarda en responder al tocar durante ella.

26. **P-26 Espacios separados (R1).**
    - En la entrada, las dos tarjetas («Terapeuta» y «Familia») se eligen con el dedo y con TalkBack. TalkBack debe leer el nombre y lo que ve cada espacio.
    - Entrar como Familia:
      - Se ve el rótulo «Espacio de la familia», con otro color de fondo.
      - No aparece la barra del terapeuta.
      - Al abrir y cerrar «Ver todas las sesiones», el despliegue es breve y sin saltos.
    - Repetir con «Reducir movimiento»: el despliegue es instantáneo.
27. **P-27 Inicio, Nueva sesión y recorrido guiado (R2 y R5).**
    - «Preparar una sesión» abre la vista Nueva sesión y la barra marca «Nueva sesión». Los nombres de la ruta del niño no se enciman, en vertical y en horizontal.
    - En el recorrido de seis pasos:
      - Cada tarjeta queda junto a lo que explica y dentro de la pantalla.
      - «Anterior», «Siguiente» y «Salir» funcionan con el dedo y con TalkBack.
      - Al terminar, la invitación no vuelve a aparecer.
    - En Ayuda, buscar «intervalo» y repetir el recorrido.
28. **P-28 Mapa por dominios y tablero (R3, R4 y R6).**
    - En Plan → Mapa: tocar una habilidad de una tarjeta abre su ficha al lado (o debajo en vertical). Mover el periodo cambia los estados de las tarjetas, y «Red de relaciones» cambia de vista con un fundido breve.
    - En el panel del niño, leer a distancia de brazo:
      - la dona;
      - el histograma;
      - las barras con intervalo;
      - MOD-30;
      - MOD-31.
    - Anotar si algún rótulo se lee mal.
29. **P-29 Asistente en contexto (R7).** Desde el panel, «Ayuda para interpretar patrones» abre esa tarea con su grupo abierto. «Versión local (sin IA)» responde sin red. Comprobar en modo avión que no hay ninguna llamada a un servidor.
30. **P-30 Primer arranque (fase 1).** En una tableta sin datos de este sitio: al entrar al Inicio el recorrido se abre solo, sin que salte el teclado ni el foco; «Escape» o «Salir» lo cierran y no vuelve. «Primeros pasos» muestra 3 pasos; en Niños, «Cargar un escenario ficticio y abrir su perfil» abre el perfil con un toque, y el paso queda «Hecho».
31. **P-31 Nueva sesión paso a paso (fase 1).** En Nueva sesión: «Siguiente» sin participante muestra el error; con la demostración se recorren Niño → Actividad → Ajustes → Empezar con la barra de progreso; con el niño ficticio se pasa de Niño a Empezar. El resumen final dice niño, actividad, ajustes y si la pantalla está calibrada. «Ver todo en una página» y «Volver a los pasos» funcionan. Repetir en vertical y horizontal. Con la pantalla sin calibrar, «Empezar» sigue bloqueado.
32. **P-32 Asistente a la vista (fase 1).** En Inicio, Niños, el panel y Actividades, el botón «Asistente» de la cabecera abre el panel lateral con tres tareas que corresponden a la pantalla. «Abrir esta tarea» lleva a esa tarea en el plan del niño. TalkBack lee el título «Asistente» y el botón «Cerrar el asistente».
33. **P-33 Estados vacíos, mapa y modo experto (fase 1).** Sin sesiones: Sesiones, «Datos y revisión» y el panel dicen qué irá ahí y ofrecen «Preparar una sesión». En el mapa aparece «Cómo se lee el mapa». La cabecera ya no tiene la casilla «Modo experto»: se enciende en Ajustes → Modo de uso, y mientras está encendido la cabecera dice «Modo experto activo».
34. **P-34 Identidad y explicaciones (fase 2).** Al abrir AutiPal, el isotipo de la pantalla de carga se desplaza a la esquina de la cabecera (con «Reducir movimiento» aparece directo). Cada sección tiene su color en el icono de la barra y en la barra corta sobre el título; el texto se lee igual que antes. El recorrido va de arriba abajo. En «Para la familia», la vista previa cambia al quitar una línea o escribir la nota. En el perfil de aprendizaje, cada tarjeta de dificultad dice «Qué tendría que pasar» con la etiqueta «hipótesis». Anotar si algún color o movimiento resulta molesto.
35. **P-35 Personalización y síntesis (fase 3).** Con el niño ficticio, en Nueva sesión elegir el tema «Dinosaurios y fósiles»: al terminar un bloque aparece el emblema bajo el pictograma de terminar, quieto; los ensayos se ven igual que con «General». Con un niño real solo aparece «General». Al cerrar la sesión, marcar el contexto (lugar, ruido, momento, cambios de rutina) y comprobar que dice «Contexto guardado». En el perfil de aprendizaje revisar «¿Por qué pudo cambiar?» (si alguna actividad cambió) y «Orden propuesto para la próxima sesión», con su aviso de prototipo.
36. **P-36 Pictogramas propios (banco 0.2.0).** En Actividades → ACT-02 la ficha dice «versión 0.6.0» y los ítems muestran los dibujos propios, sin ninguna imagen rota. Con la tableta calibrada, en una sesión de ACT-02 con el niño ficticio medir con la regla el pictograma de la consigna y el objetivo (2,50 cm, como en P-20) y anotar si cada pictograma se reconoce a simple vista a la distancia de uso. Al terminar el bloque aparece la flecha de «terminar» (con barra, sin palomita). En ACT-18 y ACT-19 (Probar en demostración) las tarjetas muestran los pictogramas propios. En Créditos ya no se cita ARASAAC.
37. **P-37 Mejoras v5.** Con el niño ficticio, en la tableta en horizontal y en vertical: (a) **El centímetro del marco.** Sin calibrar, el marco dice «Sin calibrar» y no afirma ninguna medida. Después de calibrar, la barra del marco mide 1 cm con la regla física; si no, anotar cuánto mide. En Calibración, mover el ajuste sin guardar: el marco dice «Ajuste sin guardar»; al salir, la barra vuelve a medir 1 cm. (b) **Los estímulos no cambiaron.** Con la tableta calibrada, el círculo de la referencia mide 2,50 cm y las opciones de ACT-01, ACT-02 y ACT-07 entre 2,23 y 4,00 cm, igual que en P-01 y P-36; la pantalla del niño no muestra nada del marco. (c) **Compuertas.** Sin calibrar, «Empezar» sigue bloqueado; en un teléfono la pantalla del niño no abre; ACT-18 a ACT-20 no abren con un niño real. (d) **Certificado de medición.** Correr la autoprueba y una sesión corta; en Sesiones abrir el certificado: los centímetros por píxel, la fecha de calibración, la frecuencia, los cuadros perdidos y las versiones coinciden con Ajustes; lo que no se midió dice «no registrado». Copiarlo y pegarlo en otra aplicación. (e) **«¿De dónde sale?»** En una cifra del perfil y otra del panel, abrir los ensayos y contar a mano que producen la cifra; se cierra con el botón, con Atrás o Escape y el foco vuelve al botón. Dejar la ventana abierta 5 minutos sin tocar: aparece el PIN y los ensayos ya no se ven. (f) **Marco y toque.** El riel no tapa contenido ni se mueve con el desplazamiento; la barra inferior del teléfono queda por encima de la barra de gestos; el teclado virtual no tapa el campo activo. (g) **Lectura.** Con brillo medio y con la luz del consultorio, el texto sobre la tinta se lee en claro y en oscuro. (h) **Movimiento reducido.** Con el ajuste activado nada se desplaza. Sustituye la parte de P-34 sobre la barra de color encima del título: ahora el color de la sección está en el rótulo de la cabecera y en el icono.
38. **P-38 Rediseño v6 «La lista».** Con el niño ficticio, en la tableta en horizontal y en vertical: (a) **Lo que se ve al abrir.** La lista de niños, sin el marco oscuro. (b) **Hasta la pantalla del niño.** Tocar al niño, «Empezar sesión», «Empezar la sesión» y «Sí, es este niño»: son cuatro toques. Anotar si en algún momento hubo que desplazar la pantalla para encontrar el botón. (c) **La medida.** Con la tableta calibrada, la barra de la página del niño mide 1 cm con la regla; el círculo de la referencia, 2,50 cm; las opciones de ACT-01, ACT-02 y ACT-07, entre 2,23 y 4,00 cm. (d) **Regresos.** Desde cada sección, el enlace de arriba a la izquierda lleva a donde dice; el botón «atrás» del sistema también. (e) **Actividad suelta.** Después de abrir la página de un niño, «Iniciar con un niño» en Actividades no lo trae elegido. (f) **Ajustes.** Texto muy grande y contraste alto: nada se corta ni se encima. (g) **Modo oscuro** del sistema.
39. **P-39 Con cinco terapeutas que no conozcan AutiPal.** Con el niño ficticio, sin explicar nada y sin ayudar. Decir solo la tarea: 1) empieza una sesión con este niño; 2) pausa y termina; 3) completa los registros; 4) di cómo va el niño; 5) busca qué significa «IC 95 %». Por cada tarea: si la terminó sin ayuda, cuánto tardó y dónde dudó (observación, no opinión). Al final, preguntar qué creen que hace la aplicación y si les pareció una herramienta de diagnóstico. Antes de empezar, fijar qué resultado haría cambiar el diseño. Propuesta: si dos o más se atoran en el mismo punto, se corrige y se repite. Cinco personas encuentran problemas; no demuestran que todos sabrán usarla.
40. **P-40 Rediseño v7 «Campo y carátula».** Con el niño ficticio, en la tableta: (a) **La entrada.** Cerrar y abrir la aplicación tres veces: el logo aparece al centro y llega a la esquina superior derecha sin saltos ni parpadeos. Tocar la pantalla a la mitad: termina en el acto. (b) **El viaje.** Tocar al niño, una sección y «Preparar la sesión»: su color y su figura pasan de una pantalla a la otra sin trabarse. Grabar la pantalla si se traba. (c) **Los colores.** Con el brillo al mínimo y al máximo, el texto blanco se lee sobre los siete colores; verde y celeste se distinguen. (d) **La medida.** Con la tableta calibrada, la barra de la página del niño mide 1 cm; el círculo de la referencia, 2,50 cm; las opciones de ACT-01, ACT-02 y ACT-07, entre 2,23 y 4,00 cm. (e) **Al terminar.** La carátula del cierre tiene una marca por ensayo hecho; contar las ámbar partidas y comparar con el resumen. (f) **Reducir el movimiento** en Ajustes y, aparte, en Android: ninguna pantalla se mueve. (g) **Vertical**, texto muy grande, contraste alto y modo oscuro: nada se corta ni se encima. (h) **Modo de estudio**, con una configuración de prueba: las carátulas son neutras y no hay gráfica de aciertos.
41. **P-41 v8 «Apoyo a la decisión».** Con el niño ficticio, en la tableta: (a) **La propuesta.** En su página, responder «De acuerdo», «Con cambios» y «Ahora no» en tres propuestas distintas y comprobar que las tres quedan en «Decisiones» con lo que se escribió. (b) **La nota.** Terminar una sesión corta, guardar los registros y leer la nota: cada número coincide con «Sesiones». Copiarla y pegarla en otra aplicación. Escribir con el teclado en pantalla: el texto y los botones no quedan tapados. (c) **Las preguntas.** Abrir las seis que contesta la tableta, en modo avión. (d) **El informe.** Imprimirlo o guardarlo como PDF y revisar que la tabla no se corte. (e) **Las figuras.** A un metro, las ocho figuras de los niños se distinguen entre sí. (f) **La navegación.** Desplazar la lista de secciones: el texto no pasa por debajo de «Niños, Sesiones, Actividades». En P-39, agregar dos propuestas equivocadas a propósito y anotar si el terapeuta las rechaza y cuánto tarda.
42. **P-42 v9 «Una hoja por niño».** En la tableta, con niños ficticios: (a) **Cinco niños.** Con más de cinco, arrastrar con el dedo a los lados: cada columna queda entera y no se abre un niño por error. Probar también «Siguientes» y «Ver en lista». (b) **El panel.** En la página de un niño, bajar a Avance, abrir una sesión y cerrar de tres formas: «Cerrar», tocar fuera y el gesto de «Atrás» de Android. Las tres dejan la hoja en el mismo punto, sin trabarse. (c) **Atrás.** Desde «Su historia» abrir una sesión y usar «Atrás» dos veces: primero vuelve a la historia y luego a la hoja. (d) **Teclado virtual.** En «Busca o pregunta» escribir «reporte»: el resultado se ve por encima del teclado. En Objetivos, el campo que se escribe no queda tapado. (e) **Vertical.** Girar la tableta con un panel abierto: se acomoda y no se pierde lo escrito. (f) **Imprimir** el informe desde el panel: salen todas sus páginas, sin la hoja de abajo. (g) **Encontrar.** Con quien ya usaba la versión anterior y con alguien nuevo, sin ayudar: «¿dónde está el informe?», «¿dónde cambias el permiso?», «¿dónde calibras?». Anotar si lo encontró, en cuánto tiempo y por dónde lo buscó primero.

**Umbrales provisionales:** 7" de diagonal calibrada y 500 px CSS de lado corto. Están pendientes de validación física y hay que anotar cualquier tableta bloqueada o teléfono no bloqueado como incidencia **Crítica**. Interesan sobre todo las tabletas de 7 a 8" y los teléfonos plegables.

## 7. Mediciones de rendimiento

| Medida | Cómo | Tipo |
| --- | --- | --- |
| Primera carga | Cronómetro desde tocar el enlace hasta ver el formulario del PIN, con la caché vacía | Instrumental (cronómetro) |
| Carga con caché | Igual, la segunda vez | Instrumental |
| Navegación | De Inicio a Panel, y de Panel a Actividades | Instrumental |
| Memoria | Android: `chrome://inspect` → *Memory*. iPad: Safari de la Mac → Desarrollo → Línea de tiempo | Instrumental, si hay cable |
| Errores de consola | Las mismas herramientas remotas | Instrumental |
| Fluidez | Desplazar Actividades y arrastrar el mapa: ¿se traba? | Observación subjetiva (anotarla así) |
| Red lenta | Android: limitar la red desde `chrome://inspect`. Si no, usar datos móviles con poca señal | Instrumental o subjetiva, según el caso |
| Interrupción | Recibir una llamada o cambiar de aplicación a mitad de la sesión; volver | Observación |
| Autoprueba de la tableta | Se corre sola al empezar la primera sesión (cuadros perdidos, frecuencia, reloj). Anotar «apta» o sus motivos | Instrumental (de la aplicación) |

**Línea base para el rediseño (etapa 2, 15 de diciembre de 2026).** La propuesta `docs/propuesta/propuesta.md` (sección C.2) fija una línea base **emulada**: perfil Galaxy Tab S4 en horizontal, service worker bloqueado.
- **Primera carga:** 4,36 MB en 186 peticiones. Con 4G lento (150 ms y 1,6 Mb/s) y la CPU ×4 tarda 20,5 s; sin limitar, 0,9 s.
- **Navegación:** de 15 a 432 ms con el perfil lento.

Cuando se implemente el rediseño, cada lote debe cumplir tres condiciones: no crecer más de un 5 % en bytes, no empeorar ninguna navegación más de un 10 % y no cambiar la autoprueba. En la tableta física hay que repetir, con la misma tableta y el mismo procedimiento, cuatro pasos:
- La primera carga y la navegación de P-20.
- La autoprueba: 60 Hz y menos del 1 % de cuadros perdidos, como el 15 de diciembre en la Galaxy Tab A9+.
- La fluidez de las transiciones nuevas, anotada como observación subjetiva.
- TalkBack en las pantallas rediseñadas.

## 8. Criterios de aprobación y rechazo

Un dispositivo **aprueba** si no tiene ninguna incidencia crítica ni alta abierta. Las incidencias se clasifican así:

| Gravedad | Definición | Ejemplos |
| --- | --- | --- |
| **Crítica** | Compromete la medición, los datos o la seguridad | Un estímulo fuera de 2 a 4 cm tras calibrar; la pantalla del niño abierta sin calibración válida o en un teléfono; una tableta de 8" o más bloqueada; un toque registrado dos veces o perdido; datos perdidos al cerrar; datos ficticios mezclados con otro perfil; la aplicación no arranca sin red tras haberla abierto una vez; ACT-18, ACT-19 o ACT-20 utilizables en una sesión clínica |
| **Alta** | Impide completar una tarea principal | Un botón que no responde al dedo; el teclado tapa el campo sin forma de verlo; una pantalla en blanco; la barra tapa la última acción |
| **Media** | La tarea se completa con esfuerzo o error probable | Objetivo táctil de menos de 44 px en una acción frecuente; texto cortado con el tamaño grande; ampliación automática al tocar un campo |
| **Baja** | Pulido | Alineaciones y espacios |

Criterios numéricos:

- **Estímulos:** dentro de la tolerancia (± 1 mm) tras calibrar.
- **Navegación entre pantallas:** menos de 1 s en una tableta de gama media.
- **Primera carga:** menos de 10 s con 4G.
- **Errores de consola:** ninguno.
- **Desplazamiento horizontal:** ninguno.

## 9. Registro de incidencias

Cada incidencia va en `issues.md` con:

- Identificador (`DISP-nn`), gravedad, paso del protocolo y dispositivo (o «emulado»).
- Pasos para reproducirla, resultado esperado y resultado obtenido.
- Evidencia: captura en `docs/testing/physical-devices/capturas/`, valor medido o mensaje de consola.
- Estado: abierta, corregida, verificada o aceptada con justificación.
- Commit de la corrección y la prueba repetida después de corregir.

**Una incidencia no se cierra sin repetir la prueba en el mismo dispositivo**, o en emulación si fue encontrada en emulación.

## 10. Después de la prueba

- Borrar los datos de demostración del dispositivo.
- Apagar `servir-local.mjs`.
- Retirar el certificado de `mkcert` del iPad si ya no se usará.
- Subir capturas y resultados a la rama. Nunca a `main` directamente.
