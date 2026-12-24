# Pictogramas propios de AutiPal (23 de diciembre de 2026)

Alternativa a los pictogramas de ARASAAC, cuya licencia no permite el uso comercial (`docs/legal/auditoria-licencias.md`). Son 100 % del proyecto: sin permisos, atribuciones ni obligación de compartir con la misma licencia.

## Estilo

- Lienzo de 100 × 100, fondo blanco, sin texto.
- Contorno `#1f2328` de 3 unidades, uniones y extremos redondeados.
- Colores planos y prototípicos (manzana roja, tortilla de maíz); un brillo blanco discreto como máximo.
- Vista canónica: de lado para animales y objetos alargados, de frente para objetos redondos.
- Conceptos pensados para México (tortilla, carreola, playera).
- Archivos SVG: se ven nítidos en cualquier tamaño y pesan poco para la precarga sin conexión.

## Juego completo

Los 61 conceptos de ACT-02 están en `assets/picto-propio/`: la muestra de 8 que aprobó Luis (con el perro, la oreja y la cuchara redibujados con más detalle) y 53 más, dibujados con el mismo estilo y revisados a 260 px y a 96 px. Los pictogramas de ARASAAC se consultaron solo para saber qué variante del concepto se busca (por ejemplo, «camión» es el autobús urbano y «paleta» la de dulce); la forma, la composición y los colores son propios. La comparación lado a lado está en `docs/design/capturas/pictogramas-61.png`.

Cuatro archivos (calcetín, sombrero, paleta y plátano) usan un `clipPath` interno para que un parche o una franja no se salga del contorno; no hacen referencias externas.

**Puntos para los especialistas** (donde el juego propio se aparta a propósito de ARASAAC o donde la variante importa frente a las fotografías):
- ARASAAC señala algunas partes del cuerpo con una flecha sobre una figura (cabeza, nariz, dientes, panza, pelo); el juego propio dibuja la parte sola o la muestra sin flecha.
- Pan: bolillo en vez de barra. Galleta: de chispas de chocolate en vez de galleta tipo sándwich. Zapato: tenis escolar en vez de mocasín. Tren: locomotora en vez de tren de pasajeros.
- Comprobar que cada pictograma corresponde a las tres fotografías de su ítem.

## Antes de usarlos en ACT-02

1. Luis aprueba el estilo y se dibujan los 53 restantes.
2. Los especialistas revisan el juego completo frente a las fotografías de cada ítem: cambiar el pictograma cambia el ítem.
3. Las rutas de los ítems se cambian en una versión nueva de las fichas, con su huella anotada.
