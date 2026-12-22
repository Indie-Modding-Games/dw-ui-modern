# Lo que le pediríamos a Orion

Lo que este host echa en falta en Orion `0940b77`, primero lo que más bloquea, y qué hace mientras tanto. Todo lo que se
pide es genérico: nada necesita saber de un motor de juego.

## Bloquea más pantallas

1. **Partes de una imagen, nueve trozos y tinte.** Los piden los iconos de una hoja y los marcos con skin. *Mientras
   tanto:* `Sprite.tsx` mueve la imagen entera dentro de una caja que la recorta; los marcos son lisos.
2. **Una cuadrícula, `z-index`, un borde por lado, `white-space` y `text-overflow`.** Bolsas, árboles y nombres largos.
   *Mientras tanto:* el orden del documento y cajas de un píxel como líneas.
3. **`scale` y `rotate` en las transformaciones, y `@keyframes`.** Un globo que crece al salir, una cola girada 45
   grados, una marca que se mece. *Mientras tanto:* el globo sube y aparece poco a poco, su cola es una imagen y un
   temporizador alterna la clase de la que se mece.

## Haría más simple un host

4. **Una respuesta de las llamadas del puntero**: si está sobre algo que reacciona, con `pointer-events: none` para lo
   que no. *Mientras tanto:* las pantallas nombran sus botones y el host pregunta por sus cajas.
5. **Un bundle desde memoria.** Un pack puede ir dentro de un archivo comprimido. *Mientras tanto:* los archivos pasan
   antes por una carpeta privada.
6. **Una respuesta de `orion_action`**: si la UI tomó el paso, para que «cancelar» cierre una ventana cuando nadie más lo
   tomó. También dar la vuelta en los extremos de una lista.
7. **Llamadas que respondan al momento**, para textos y nombres de teclas. *Mientras tanto:* el host hace hasta seis
   rondas de actualizar y responder por frame.
8. **Registros que puedan ser nulos, uniones y mapas en el esquema del host.** *Mientras tanto:* un valor que puede faltar
   es una lista de cero o uno.
9. **Las letras otra vez a petición**, para un host que pierde su atlas, y en la interfaz C las imágenes que le faltan a
   un bundle.
