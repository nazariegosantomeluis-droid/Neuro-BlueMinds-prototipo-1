# Sistema de movimiento

Etapa 8. Código: `src/diseno/movimiento.js` y los tokens `--nb-rapido`, `--nb-medio`, `--nb-lento`, `--nb-curva` de `src/diseno/sistema.css`. Pruebas: `test/longitudinal-mapa.test.js`.

## Principio

Cada animación explica una relación, una transición o una acción. Si no explica nada, no existe.

| Animación | Qué explica | Duración |
| --- | --- | --- |
| Aparición escalonada (`revelar`) | El orden de lectura del contenido nuevo; al abrir un dominio, cuáles habilidades le pertenecen | 240 ms por elemento, desfase de 12 a 70 ms, máximo 360 ms de retraso |
| Contador (`contar`) | Que la cifra cambió y hacia dónde | 360 ms |
| Trayectoria que se dibuja (`dibujar`) | La dirección del tiempo en una gráfica | 450 ms |
| Pulso de cambio (`senalarCambio`) | Qué nodo del mapa cambió de estado al mover el periodo | 360 ms, una sola vez |
| Acercar y alejar el mapa | Dónde está lo que se abrió dentro del todo | 360 ms |
| Iluminar relaciones | Qué habilidades se relacionan con la elegida | 240 ms |
| Paneles, filtros, pestañas | Respuesta inmediata a la acción | 150 a 240 ms |

Curva sin rebote (`cubic-bezier(0.2, 0.7, 0.2, 1)`): calma, no espectáculo.

## Reglas que se prueban

- De 150 a 450 ms; nunca en bucle; nunca `@keyframes` infinitos ni temporizadores repetidos.
- Con `prefers-reduced-motion` o con **Ajustes → Movimiento → Reducir el movimiento**, todo ocurre sin animación (las duraciones pasan a 0 y las funciones no animan).
- El estado final se escribe antes de animar: un lector de pantalla y una prueba ven el valor final; la animación no cambia el comportamiento.
- No bloquea: Web Animations API y `requestAnimationFrame`, sin esperar a que termine.
- La pantalla del niño y el motor de ensayos no importan el sistema de movimiento (prueba automática). `app.js` solo aplica la preferencia de Ajustes.
- Sin destellos, sin recompensas visuales, sin movimiento inesperado.
