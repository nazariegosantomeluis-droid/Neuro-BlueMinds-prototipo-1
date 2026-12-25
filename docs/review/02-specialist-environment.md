# Fase 2: entorno de revisión para especialistas

Fecha: 2026-12-14. Rama: `revision-especialistas`. **Preparado, no publicado.**

Es una copia de AutiPal para que los especialistas autorizados (revisión clínica y revisión de medición) exploren la plataforma solo con **DATOS FICTICIOS DE DEMOSTRACIÓN**. **No es un entorno clínico, ni de estudio, ni está validado por especialistas.**

## 1. Qué es y qué no es

| Sí | No |
| --- | --- |
| La misma aplicación (mismos motores, actividades y compuertas), construida con `tools/construir-revision.mjs` | Un entorno clínico: no se inscriben niños, no se activa el modo clínico, no hay salida de datos ni configuración de estudio |
| Siete escenarios ficticios cargables sobre el niño de demostración | Datos reales o seudonimizados |
| Asistente de IA en modo **SIMULADO** (sin proveedor, sin coste) | IA real: solo con autorización expresa (`docs/ai/server-controls.md`) |
| Acceso restringido con Cloudflare Access y verificación del token en cada petición | Un sitio público: sin Access configurado, responde 503 |

## 2. Arquitectura

- **`config/entorno.json`.** En el repositorio vale `publicacion`. `tools/construir-revision.mjs` lo cambia a `revision` en `dist-revision/`, y la aplicación entonces:
  - Muestra la banda **«DATOS FICTICIOS DE DEMOSTRACIÓN · Entorno de revisión para especialistas»** en todas las pantallas del adulto. Las pantallas del niño no la llevan, para no sumar estímulos.
  - Fija el modo de uso en **Demostración**: `enClinico()` siempre es falso, el botón de modo clínico desaparece de Ajustes y se ignora aunque se llame.
  - Quita la salida de datos y la carga de recibos o de configuración del estudio, así que no se puede entrar al modo de estudio.
  - Sustituye en el inicio el botón «Crear niño de demostración» por el **selector de escenarios**.
- **Compuertas de siempre, sin cambios:**
  - ACT-18 y ACT-19 solo se usan en la demostración: con un niño real, en el estudio o en el modo clínico sin aprobación, quedan bloqueadas.
  - En la demostración no se inscriben niños, y uno no de demostración no puede iniciar sesión.
  - El motor adaptativo se apaga en el modo de estudio.
- **Asistente:** `config/redactor.json` apunta a `/api/redactor`, la función de Pages del mismo origen, que responde SIMULADO.
- **Acceso:** Cloudflare Access más el middleware `docs/servidor/revision/functions/_middleware.js`, que verifica el token de Access en las páginas, los archivos y la API. Las cabeceras añaden `noindex` y bloquean cámara, micrófono y geolocalización (la aplicación no los usa). Detalle en `docs/deployment/cloudflare-preparation.md`.

## 3. Datos ficticios

Los escenarios se generan con `tools/escenarios-revision.mjs`:

- **Simulador y motor reales.** Usan el motor de ensayos real, con la regla de adaptación y la envolvente, a partir de una semilla fija. La prueba «los escenarios se regeneran igual» lo comprueba.
- **Siempre del niño de demostración.** Todo es del niño `demo-nino`, con sesiones `DN-…`, marcado `ficticio: true`.
- **Cargas rechazadas.** Al cargar, `validarEscenario` rechaza cualquier archivo alterado: un código de niño real, sesiones `S-…`, falta de la marca o registros no válidos.

Lo que el simulador no produce se añade y se declara en la pantalla como «Transformación declarada».

| Escenario | Qué muestra | Comprobado con el motor real | Transformaciones declaradas |
| --- | --- | --- | --- |
| E1 Habilidades en adquisición | Aciertos que suben sesión a sesión; en ACT-18, errores de orden que disminuyen | Estados emergente o en aprendizaje; oportunidad «practicar» | Fechas espaciadas |
| E2 Aparentemente consolidada, con retención | Aciertos altos y 12 días sin práctica antes de volver | Dominio estadístico y **retención sostenida** (≥ 7 días); recomendación de generalizar | Intervalo de 12 días |
| E3 Respuestas con apoyo | Respuestas con apoyo gestual, verbal o físico; ACT-19 con interruptores y registrada por el adulto | **91 respuestas con apoyo, separadas** de las que no lo tuvieron | 2 de cada 5 respuestas con apoyo en las sesiones 3 a 6 |
| E4 Omisiones y variabilidad | Sesiones alternas con muchas omisiones | Recomendaciones de apoyo o pausa (REC-03) | Omisiones del 22 % en las sesiones pares |
| E5 Generalización | Aciertos altos en dos modalidades y ACT-20 en casa, aula y terapia | **Generalización observada**; un reporte de la familia **no** cuenta como observación directa | Incluye la fase 2 |
| E6 Datos insuficientes | Familiarización y una sesión | Pide más datos; **ninguna habilidad con dominio** | — |
| E7 Datos de baja calidad | Fallos técnicos de audio y sesiones terminadas antes | Calidad 0.60; recomendación de calidad del dato (REC-07); oportunidad «observar» | Ensayos con fallo técnico y dos sesiones terminadas antes, con motivo |

Hay registros de ACT-18 en los siete escenarios, de ACT-19 en E3, E4 y E5, y de ACT-20 en E5. Los de ACT-18 y ACT-19 se ven en Biblioteca → «Registros de ACT-18 y ACT-19 en esta tableta». Los de ACT-20, en el plan de aprendizaje → «Lo uso en mi día».

## 4. Qué puede hacer un especialista

1. Entrar con su correo autorizado (Cloudflare Access le manda un código) y crear su persona y su PIN en la tableta. El PIN cifra los datos en su navegador.
2. En **Inicio → Escenarios para la revisión**, elegir un escenario y «Cargar este escenario».
3. Recorrer:
   - **Panel:** indicadores con su intervalo.
   - **Plan de aprendizaje:**
     - Perfil, mapa de habilidades, recomendaciones con «siguiente mejor oportunidad» y sus alternativas.
     - Evolución: retención, generalización y comparación descriptiva.
     - Plan, «Lo uso en mi día» (ACT-20), decisiones, informe y asistente.
   - **Biblioteca:** actividades con su nivel de validación, registros de ACT-18 y ACT-19, recursos con licencia y procedencia, y variantes con su contrato de medición.
   - **Probar ACT-18 y ACT-19** desde la biblioteca, en la demostración.
4. **Trazabilidad:**
   - Cada recomendación muestra la regla, los datos, la evidencia y la incertidumbre.
   - Las decisiones quedan en «Decisiones».
   - Las tareas del asistente quedan en «Registro de tareas (sin contenido)», con su versión de prompt y sus tokens.
5. **Asistente SIMULADO:**
   1. Ajustes → Redactor con IA → activar.
   2. En el plan de aprendizaje → Asistente, registrar el consentimiento ficticio y pedir una tarea.
   3. La respuesta aparece marcada **«Respuesta SIMULADA»**. Solo repite datos de la entrada.

## 5. Limitaciones

- **No hay validación.** Las pruebas son técnicas. Ninguna función está revisada por especialistas ni validada con niños: el entorno existe precisamente para hacer esa revisión.
- **Los escenarios no representan a ningún niño.** Salen de un simulador con parámetros elegidos para ilustrar cada caso. No sirven para fijar umbrales ni para estimar la frecuencia de esos casos.
- **Las respuestas del asistente no evalúan su contenido.** Son simuladas: muestran el flujo, la verificación y la trazabilidad, no la calidad de la IA.
- **Los datos de cada especialista viven en su navegador**, cifrados con su PIN. No se comparten entre especialistas ni llegan al servidor.
- **Sin conexión.** La aplicación funciona sin conexión, pero los escenarios se descargan al cargarlos: la primera carga necesita red.

## 6. Verificación

- **Pruebas automatizadas:**
  - `test/entorno-revision.test.js` (10): escenarios ficticios y su comportamiento en el motor, rechazo de escenarios alterados, entorno sin modo clínico ni estudio, compuertas, tabla de registros y construcción segura.
  - `test/acceso-revision.test.js` (6): token de Access (firma, emisor, audiencia, caducidad, algoritmo y llave), middleware, API simulada y configuración sin secretos.
- **Navegador:** Chrome con la construcción de `dist-revision/` y la API simulada de la función de Pages, en 12 pantallas a 1440, 1180 y 390 px.
  - Cero errores de consola y ningún desbordamiento horizontal.
  - Banda visible; sin modo clínico, sin inscripción y sin salida de datos.
  - E5 cargado con sus 4 registros de ACT-20.
  - El asistente respondió SIMULADO con números de la entrada.
  - Capturas en `docs/review/capturas/revision/`.
- **Wrangler** (sin cuenta y sin desplegar): la función de Pages y el Worker compilan.

## 7. Preparación para el despliegue

Los pasos, con el recurso que crea cada uno y su coste, están en `docs/deployment/cloudflare-preparation.md`. Antes de compartir el enlace hay que confirmar tres cosas:

1. Que Access pide el correo en una ventana privada.
2. Que un correo no autorizado no entra.
3. Que el asistente responde SIMULADO.
