# Experiencias 3D: evaluación y decisión

Etapa 8G. El plan pide integrar 3D **si se justifica** por una utilidad educativa o analítica clara. Se evaluó y, por ahora, **no se implementa**. Esta es la razón, y lo que haría falta para hacerlo bien.

## Opciones evaluadas

| Opción | Utilidad | Costo | Riesgo | Decisión |
| --- | --- | --- | --- | --- |
| Three.js para objetos cotidianos 3D en una actividad (girar una taza y luego reconocerla en 2D) | Posible: generalización de estímulo (el mismo objeto desde otra vista) | ~650 KB de biblioteca copiada al repositorio (la política de seguridad solo permite archivos propios) y descargados por el trabajador de servicio en cada tableta; modelos 3D con licencia que no tenemos | Estímulo nuevo sin revisión clínica; posible carga sensorial; rendimiento en tabletas de gama baja sin medir | **No ahora** |
| Visualización 3D de datos (mapa de habilidades en 3D, trayectorias en 3D) | Ninguna sobre el 2D: la percepción de valores en gráficas 3D es menos precisa (oclusión, perspectiva) | Medio | Lecturas erróneas de datos clínicos | **No** |
| Transformaciones CSS 3D (girar una tarjeta) | Decorativa | Bajo | Movimiento sin propósito | **No** |
| Realidad aumentada | Objetos en el entorno real | Cámara | Privacidad (ver multimodal) | **No** |

## Condiciones para implementarla

1. Un objetivo educativo concreto revisado por Cervantes-Saldaña (por ejemplo, «reconoce un objeto cotidiano conocido desde una vista nueva»), con su habilidad en el mapa (generalización de HAB-CR-01).
2. Modelos 3D con licencia compatible (por ejemplo, CC0) registrados en `items/licencias.csv`, y revisión clínica de los estímulos.
3. Módulo aislado `src/tres/` cargado con `import()` solo en la pantalla que lo usa; la biblioteca fuera de la caché inicial del trabajador de servicio (se descarga al abrir la actividad por primera vez).
4. Alternativa 2D equivalente siempre disponible y elegida por omisión; el 3D nunca es requisito para completar la actividad.
5. Sin rotación automática, sin efectos de luz cambiantes; el niño o el adulto giran el objeto; respeta «Reducir el movimiento».
6. Medición de rendimiento en la tableta del estudio (cuadros por segundo y memoria) antes de habilitarla.

Cuando se cumplan, la experiencia entra como actividad prototipo con su compuerta (`docs/architecture/activity-generator.md`), igual que ACT-18 y ACT-19.

## Capturas

No hay captura de experiencia 3D porque no se implementó: incluir una imagen de algo que no funciona sería presentar como terminada una función que no existe.
