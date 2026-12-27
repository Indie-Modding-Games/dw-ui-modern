# Lo que le pediríamos al motor

Lo que su contrato de interfaz podría hacer mejor, visto al mover las pantallas. Ninguna pantalla espera por ello.

1. **`choose_slot`, `choose_bait` y `choose_destination` reciben un número.** El contrato declara el primero como texto y
   los otros como cualquier cosa, pero el juego ignora lo que no sea un número. *Mientras tanto:* `Schema.cpp` los declara
   como números para nuestra app.
2. **La página con la que abre un menú, como argumento.** El juego pone `pause_menu.start_page`, muestra el menú y vacía el
   ajuste en la misma llamada. Una interfaz que dibuja una vez por fotograma solo lo ve vacío. Como argumento de la
   pantalla no haría falta ningún cuidado. *Mientras tanto:* `Bridge.cpp` guarda la página hasta que el menú se cierra.
3. **Que un backend sin documentos se entere del tamaño nuevo de la ventana.** `TableFrame::handleEvent` descarta
   `ViewResized` y nadie vuelve a llamar a `set_look`, así que tras cambiar el tamaño o pasar a pantalla completa la UI
   se queda con el del arranque, en una esquina. *Mientras tanto:* desde aquí no hay forma de evitarlo. El arreglo está
   escrito con sus pruebas, junto con una línea en `dwe_ui_host.h` sobre el primer elemento de una lista y su cuenta, y
   espera entrar en el motor.
4. **Los pasos del armador de mazos en `dwe_ui_host.h`.** El juego manda los pasos 31 a 38 (`deck_remove` a
   `deck_page_next`), y los nombres de la cabecera acaban en `BATTLE_SLOT4`. *Mientras tanto:* `Backend.cpp` los cuenta a
   mano.
