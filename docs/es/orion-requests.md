# Lo que le pediríamos a Orion

Lo que este host echa en falta en Orion `a8dd9fc` (`73939e8` con el arreglo del `line-height` en px
heredado, y tamaños de letra y capas en el estilo en línea), primero lo que más bloquea, y qué hace mientras tanto. Todo lo que se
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
   texto termina en puntos suspensivos; el mapa y la tienda de cartas lo estrechan con `transform`, según una tabla con
   el ancho de las letras.
8. **`color` y márgenes en un estilo en línea**, como los tamaños y los lugares. *Mientras tanto:* una clase por color y
   una caja alrededor para el lugar.
9. **`:nth-child`.** *Mientras tanto:* la fila dice en su clase cuál es.
10. **El foco en el modo DOM del preview.** Se detiene en el primero con `unknown op "f"`. *Mientras tanto:* el preview
    corre solo con el núcleo.
11. **Un borde o una sombra para el texto.** Hay números y letreros sobre el campo. *Mientras tanto:* el mismo texto se
    dibuja hasta ocho veces debajo de sí mismo.
12. **Degradados.** *Mientras tanto:* una caja que se desvanece de arriba abajo es una tira de una imagen, estirada.
13. **La caja de un elemento**, leída después de colocarlo. Lo que flota sobre un combate esquiva los paneles. *Mientras
    tanto:* los tamaños de esos paneles son constantes, y los nombres de los jugadores cercanos se apilan con un ancho
    estimado.
14. **Que una caja sin ancho no se dibuje.** Una barra al 0 % muestra una línea de un píxel en el juego, aunque no en el
    navegador. *Mientras tanto:* una barra vacía no tiene relleno.
15. **`image-rendering: pixelated`.** Las imágenes pequeñas del juego se dibujan al triple de su tamaño. *Mientras tanto:*
    se ven algo suaves y un icono recortado de una hoja enseña en el borde una línea de su vecino. Lleva una propiedad en la herramienta de compilación, el
    motor y el modo DOM de la vista previa, una marca por imagen dibujada, un segundo filtro y un campo en la interfaz C.
16. **El elemento bajo el ratón, vuelto a mirar tras un cambio.** Una página que se abre bajo un ratón quieto no señala
    nada hasta que se mueve; un navegador sí lo hace. *Mientras tanto:* la fila se ilumina con el primer movimiento.
17. **Reglas de estilo buscadas por clase.** Cada elemento nuevo se compara con cada una de nuestras 2.000 reglas. Una
    pantalla que se abre con 240 elementos gasta ahí 11 ms. *Mientras tanto:* el primer fotograma de una pantalla grande
    tarda más.
18. **Las cajas que dibuja una parte de la página.** El juego pide todo lo que dibujan las demás pantallas para esconder
    el minimapa bajo una ventana y subir el aviso de guardado por encima de ella. La interfaz C solo da la primera caja
    de una clase. *Mientras tanto:* el anfitrión no contesta y los dos se quedan en su sitio, con las ventanas sobre el
    minimapa.
19. **Una caja con texto partido en líneas, tan ancha como se le permite.** Orion la deja del ancho de su línea más
    larga; un navegador, en su `max-width`. *Mientras tanto:* la pista de la mesa de cartas es algo más estrecha que en el
    juego.
