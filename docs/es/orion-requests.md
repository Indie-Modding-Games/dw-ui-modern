# Lo que le pediríamos a Orion

Lo que este host echó en falta en Orion `a1cfb03`, primero lo que más bloquea, y qué hace mientras tanto. Todo lo que se
pide es genérico: nada necesita saber de un motor de juego.

## Bloquea más pantallas

1. **Una caja que pierde su último hijo puede parar el programa.** Si una caja contiene hijos con `position: absolute` y
   luego los pierde todos, el layout conserva la lista vieja de hijos y el siguiente `orion_update` entra en pánico
   ("invalid SlotMap key used"). Un pánico dentro de una función C acaba con todo el programa. Son dos peticiones: vaciar
   esa lista cuando se van los hijos, y convertir un pánico en un estado de error en la frontera C.
   *Mientras tanto:* un elemento vacío se queda en cada caja de esas (`Ground.tsx`).
   *Pasos:* una raíz con un hijo absoluto; actualizar; quitar el hijo; actualizar.
2. **Grosor y familia de la fuente.** Los títulos, las teclas y los valores van en negrita en el diseño; aquí todo tiene
   un solo grosor.
3. **Estilos en línea, o valores puestos desde el código.** El ancho de una barra, el lugar de una marca sobre un
   personaje. *Mientras tanto:* clases para los porcentajes; lo que sigue un punto del mundo 3D no se dibuja.
4. **Partes de una imagen, nueve trozos y tinte.** Los piden los iconos de una hoja y los marcos con skin.
5. **Una cuadrícula, `z-index`, un borde por lado, `white-space` y `text-overflow`.** Bolsas, árboles y nombres largos.
   *Mientras tanto:* el orden del documento y cajas de un píxel como líneas.

## Haría más simple un host

6. **Una respuesta de las llamadas del puntero**: si está sobre algo que reacciona, con `pointer-events: none` para lo
   que no. *Mientras tanto:* las pantallas nombran sus botones y el host pregunta por sus cajas.
7. **Un bundle desde memoria.** Un pack puede ir dentro de un archivo comprimido. *Mientras tanto:* los archivos pasan
   antes por una carpeta privada.
8. **Una respuesta de `orion_action`**: si la UI tomó el paso, para que «cancelar» cierre una ventana cuando nadie más lo
   tomó. También dar la vuelta en los extremos de una lista.
9. **Llamadas que respondan al momento**, para textos y nombres de teclas. *Mientras tanto:* el host hace hasta seis
   rondas de actualizar y responder por frame.
10. **Registros que puedan ser nulos, uniones y mapas en el esquema del host.** *Mientras tanto:* un valor que puede
    faltar es una lista de cero o uno.
11. **Las letras otra vez a petición**, para un host que pierde su atlas, y en la interfaz C las imágenes que le faltan a
    un bundle.
