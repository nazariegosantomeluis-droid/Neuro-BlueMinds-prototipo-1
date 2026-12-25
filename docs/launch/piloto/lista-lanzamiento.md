# Lista de control · primer piloto pagado

Versión 1 · 21 de diciembre de 2026. Se marca cada casilla solo con evidencia (enlace, acta o captura). **Nada de lo emulado cuenta como prueba física.**

## A. Revisión clínica

- [ ] Los dos especialistas (revisión clínica y revisión de medición) revisaron el paquete `docs/validation/specialist-review-package.md` (regenerado el 21 de diciembre con `node tools/paquete-revision.mjs`; si cambian reglas o modelos, se regenera otra vez).
- [ ] Sus cambios están integrados y anotados en `docs/decisiones/registro.md`.
- [ ] Se decidió qué actividades pasan de «en preparación» a uso en el piloto. ACT-18, ACT-19 y ACT-20 siguen bloqueadas mientras no haya aprobación escrita.
- [ ] Los 270 ítems están revisados, y está decidido qué hacer con los pictogramas «camión» y «tortilla».
- [ ] Están grabados o decididos los 63 audios de consigna. Hoy se usa la voz del navegador como respaldo.

## B. Prueba física

- [ ] P-01 a P-25 en la Galaxy Tab A9+, con resultados en `docs/testing/physical-devices/results.md`.
- [ ] Al menos una tableta de 7 a 8" para confirmar el umbral provisional de 7".
- [ ] TalkBack en Android y VoiceOver en iPad, sobre el Inicio, el recorrido guiado, el mapa por dominios y el espacio de la familia.
- [ ] Rendimiento en la tableta: primera carga y fluidez con la autoprueba, después de los lotes R1 a R7.

## C. Legal y regulatorio

- [ ] Un abogado revisó `licencia-piloto.md` y `aviso-privacidad.md` con la ley de datos personales vigente (DOF, 20 de marzo de 2025) y su reglamento.
- [ ] Hay un dictamen sobre si COFEPRIS consideraría AutiPal un software dispositivo médico con su uso declarado.
- [ ] El comité de ética aprobó la visibilidad de la familia en el modo de estudio (solo participación).
- [ ] El asistente de IA sigue apagado. Solo se enciende con el anexo C de la licencia, la revisión legal y el consentimiento por familia.

## D. Producto y operación

- [ ] La rama está integrada en `main` según las seis condiciones del plan, con la verificación de GitHub en verde.
- [ ] GitHub Pages está desactivado. El sitio de revisión sigue cerrado con Cloudflare Access.
- [ ] Hay una versión etiquetada para la clínica, con su número en la licencia (anexo A).
- [ ] El canal de soporte y el procedimiento para reportar fallos están definidos, sin enviar datos de niños.
- [ ] La capacitación de los terapeutas está hecha con `manual-terapeuta.md` y el recorrido guiado.

## E. Lo que se dice al vender

- [ ] Todos los materiales usan el mismo uso declarado: apoyo y medición, no diagnóstico, ningún modelo validado con niños.
- [ ] No hay ninguna afirmación de superioridad frente a otras plataformas sin una evidencia publicada que la respalde.
