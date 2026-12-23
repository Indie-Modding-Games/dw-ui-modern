# Lo que le pediríamos al motor

Lo que su contrato de interfaz podría hacer mejor, visto al mover las pantallas. Ninguna pantalla espera por ello.

1. **`choose_slot` recibe un número.** El contrato declara su valor como texto, pero el juego ignora lo que no sea un
   número. *Mientras tanto:* `Schema.cpp` lo declara como número para nuestra app.
2. **Imágenes dibujadas sin suavizar.** La interfaz de dibujo del host siempre suaviza las texturas, así que las imágenes
   pequeñas del juego salen borrosas al triple de su tamaño. Hace falta un filtro por dibujo. Lo mismo falta en Orion
   ([petición 15](orion-requests.md)).
3. **La página con la que abre un menú, como argumento.** El juego pone `pause_menu.start_page`, muestra el menú y vacía el
   ajuste en la misma llamada. Una interfaz que dibuja una vez por fotograma solo lo ve vacío. Como argumento de la
   pantalla no haría falta ningún cuidado. *Mientras tanto:* `Bridge.cpp` guarda la página hasta que el menú se cierra.
