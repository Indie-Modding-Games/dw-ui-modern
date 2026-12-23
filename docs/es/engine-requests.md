# Lo que le pediríamos al motor

Lo que su contrato de interfaz podría hacer mejor, visto al mover las pantallas. Ninguna pantalla espera por ello.

1. **`choose_slot`, `choose_bait` y `choose_destination` reciben un número.** El contrato declara el primero como texto y
   los otros como cualquier cosa, pero el juego ignora lo que no sea un número. *Mientras tanto:* `Schema.cpp` los declara
   como números para nuestra app.
2. **La página con la que abre un menú, como argumento.** El juego pone `pause_menu.start_page`, muestra el menú y vacía el
   ajuste en la misma llamada. Una interfaz que dibuja una vez por fotograma solo lo ve vacío. Como argumento de la
   pantalla no haría falta ningún cuidado. *Mientras tanto:* `Bridge.cpp` guarda la página hasta que el menú se cierra.
3. **Que un backend sin documentos se entere del tamaño nuevo de la ventana.** `TableFrame::handleEvent` descarta
   `ViewResized` y nadie vuelve a llamar a `set_look`, así que la interfaz se queda con el tamaño del arranque: al cambiar la
   ventana o pasar a pantalla completa sale pequeña, en una esquina. Además, el primer elemento de una lista y su cuenta
   comparten clave, y `dwe_ui_host.h` podría decirlo. *Mientras tanto:* desde aquí no hay rodeo; el arreglo son pocas líneas
   (el marco avisa a la vista) y está probado en una copia del motor.
