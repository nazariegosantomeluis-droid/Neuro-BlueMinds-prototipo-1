# Pictogramas propios de AutiPal (23 y 24 de diciembre de 2026)

Desde el banco 0.2.0 (24 de diciembre de 2026, decisión C-04) son los únicos pictogramas de la plataforma: sustituyen a los de ARASAAC, cuya licencia no permite el uso comercial (`docs/legal/auditoria-licencias.md`). Son 100 % del proyecto: sin permisos, atribuciones ni obligación de compartir con la misma licencia.

## Estilo

- Lienzo de 100 × 100, fondo blanco, sin texto.
- Contorno `#1f2328` de 3 unidades, uniones y extremos redondeados.
- Colores planos y prototípicos (manzana roja, tortilla de maíz); un brillo blanco discreto como máximo.
- Vista canónica: de lado para animales y objetos alargados, de frente para objetos redondos.
- Conceptos pensados para México (tortilla, carreola, playera).
- Archivos SVG: se ven nítidos en cualquier tamaño y pesan poco para la precarga sin conexión.

## Juego completo

Los 61 pictogramas están en `assets/picto/<concepto>.svg`: los 60 conceptos de ACT-02 y «terminar» (fin de bloque). Primero se aprobó una muestra de 8; después se dibujaron los 53 restantes con el mismo estilo, revisados a 260 px y a 96 px. Luis pidió más detalle en el perro, la oreja y la cuchara (23 dic) y después en el avión, el camión, el conejo, la oreja, el peine, el pie, el plátano y «terminar» (23 dic); todos se redibujaron. Los pictogramas de ARASAAC se consultaron solo para saber qué variante del concepto se busca (por ejemplo, «camión» es el autobús urbano y «paleta» la de dulce); la forma, la composición y los colores son propios. La hoja con los 61 está en `docs/design/capturas/pictogramas-propios.png`.

Tres archivos (calcetín, sombrero y paleta) usan un `clipPath` interno para que un parche o una franja no se salga del contorno; no hacen referencias externas.

## Dónde se usan (banco 0.2.0)

- ACT-02: la consigna de los 240 ítems y los ejemplares de práctica (ficha 0.6.0).
- ACT-06: los dos emblemas de cada caja (ficha 0.3.0).
- ACT-18 y ACT-19 (prototipos bloqueados para niños reales, versión 0.2.0): los pasos de las rutinas y las opciones para elegir.
- La pantalla de fin de bloque y la rutina de cierre («terminar»).
- La vista de revisión de conceptos para especialistas.

Cada ensayo guarda la versión de su ficha (`version_ficha`), así que se sabe con qué juego se hizo cada sesión: ACT-02 0.5.0 o anterior = ARASAAC; 0.6.0 en adelante = juego propio. Ningún ítem cambió de concepto, de opciones ni de orden: solo la imagen de la consigna.

## Puntos para los especialistas

Donde el juego propio se aparta a propósito de lo que se usaba antes, o donde la variante importa frente a las fotografías:
- Partes del cuerpo (cabeza, nariz, dientes, panza, pelo): se dibuja la parte sola, sin una flecha que la señale sobre una figura.
- Pan: bolillo. Galleta: de chispas de chocolate. Zapato: tenis escolar. Tren: locomotora. Camión: autobús urbano.
- «Terminar» es una flecha que se detiene contra una barra, sin palomita (la palomita significaría «respuesta correcta»).
- Comprobar que cada pictograma corresponde a las tres fotografías de su ítem y que se reconoce a 2,5 cm en la tableta calibrada.

## Pendiente

1. Revisión de los especialistas del juego completo frente a las fotografías de cada ítem (paquete de revisión, sección 10).
2. Si piden cambios: redibujar, subir la versión de la ficha y anotar la huella.
3. El estudio no empieza con niños hasta esa revisión y la del comité de ética, que debe recibir la versión 0.6.0 de ACT-02.
