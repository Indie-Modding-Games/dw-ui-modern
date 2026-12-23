# Lo que le pediríamos a Orion

Lo que este host echa en falta en Orion `3effdb2` (`73939e8` con el arreglo del `line-height` en px heredado), primero lo que más bloquea, y qué hace mientras tanto. Todo lo que se
pide es genérico: nada necesita saber de un motor de juego. Ninguna pantalla espera por nada de esto.

1. **Un radio por esquina.** Las pestañas son redondas solo por arriba. *Mientras tanto:* son rectas.
2. **Un bundle desde memoria.** Un pack puede ir dentro de un archivo comprimido. *Mientras tanto:* los archivos pasan
   antes por una carpeta privada.
3. **Llamadas que respondan al momento**, para textos y nombres de teclas. *Mientras tanto:* el host hace hasta seis
   rondas de actualizar y responder por frame.
4. **Registros que puedan ser nulos, uniones y mapas en el esquema del host.** *Mientras tanto:* un valor que puede faltar
   es una lista de cero o uno, y los nombres con un lugar dentro son una lista de `{at, value}`.
5. **Las letras otra vez a petición**, para un host que pierde su atlas, y en la interfaz C las imágenes que le faltan a
   un bundle.
6. **Fuentes que pasen `noUncheckedIndexedAccess`.** Los paquetes son fuentes de TypeScript, así que pasan por nuestra
   revisión. *Mientras tanto:* está apagada.
7. **Un texto que se achique hasta caber.** Los nombres tienen un sitio fijo y crecen con el idioma. *Mientras tanto:* el
   texto termina en puntos suspensivos.
8. **`color` y márgenes en un estilo en línea**, como los tamaños y los lugares. *Mientras tanto:* una clase por color y
   una caja alrededor para el lugar.
9. **`:nth-child`.** *Mientras tanto:* la fila dice en su clase cuál es.
10. **El foco en el modo DOM del preview.** Se detiene en el primero con `unknown op "f"`. *Mientras tanto:* el preview
    corre solo con el núcleo.
11. **Un borde o una sombra para el texto.** Hay números y letreros sobre el campo. *Mientras tanto:* el mismo texto se
    dibuja hasta ocho veces debajo de sí mismo.
12. **Degradados.** *Mientras tanto:* una barra se hace con tiras finas, cada una con su opacidad.
13. **La caja de un elemento**, leída después de colocarlo. Lo que flota sobre un combate esquiva los paneles. *Mientras
    tanto:* los tamaños de esos paneles son constantes, y los nombres de los jugadores cercanos se apilan con un ancho
    estimado.
14. **Un tinte para una imagen.** *Mientras tanto:* las flechas pequeñas son una imagen por color y una medalla conserva
    el suyo en cada nivel.
15. **`image-rendering: pixelated`.** Las imágenes pequeñas del juego se dibujan al triple de su tamaño. *Mientras tanto:*
    se ven algo suaves.
