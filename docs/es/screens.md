# Las pantallas

Todas las pantallas de la UI clásica, primero las que más ve un jugador. Una que diga
*siguiente* aún no muestra nada, y lo dice una vez en el registro.

Van 74 de 75. La que falta, la segunda pantalla, está dibujada, pero nada la abre todavía.

| Pantalla | Qué es | Estado |
| --- | --- | --- |
| `hud` | Lo que siempre está sobre el campo | hecha |
| `story_textbox` | El cuadro de diálogo, sus elecciones y las líneas grandes de historia | hecha |
| `pause_menu` | Pausa, opciones, minimapa, jugador, ciudad y ventajas | hecha |
| `partner_menu` | Estado, bolsa, técnicas y rasgos | hecha |
| `care_menu` | Comida y entrenamiento | hecha |
| `care_hud` | Las necesidades del compañero sobre el campo | hecha |
| `battle` | El combate | hecha |
| `shop_menu` | Comprar y vender | hecha |
| `sleep_menu` | Dormir y guardar | hecha |
| `main_menu` | El título | hecha |
| `save_slots` | Las partidas | hecha |
| `dialog` | Una pregunta o un aviso sobre todo lo demás | hecha |
| `pause_box` | El rótulo de juego en pausa | hecha |
| `ui_notice` | Los avisos cortos y el nombre del mapa | hecha |
| `save_indicator` | Guardando | hecha |
| `money_box` | Los bits ganados o pagados | hecha |
| `lives_box` | Las vidas restantes | hecha |
| `field_item_notice` | Un objeto encontrado | hecha |
| `award_notice` | Una medalla ganada | hecha |
| `evolution_notice` | Una evolución | hecha |
| `discard_menu` | La bolsa llena | hecha |
| `naming_box` | Escribir un nombre | hecha |
| `save_machine` | La máquina que guarda y cambia de compañero | hecha |
| `new_game_mode` | Partida nueva: el modo | hecha |
| `new_game_rules` | Partida nueva: todo en una ventana | hecha |
| `new_game_randomizer` | La misma ventana, al escribir una semilla | hecha |
| `world_map` | El mapa del mundo | hecha |
| `card_market` | La tienda de sobres de cartas | hecha |
| `card_deck` | El armador de mazos; la rueda no pasa sus páginas | hecha |
| `card_duel_hub` | La primera pantalla del modo de cartas | hecha |
| `card_duel` | La mesa del juego de cartas | hecha |
| `collections` | La tabla, las medallas y las cartas | hecha |
| `care_achievements` | Los logros del cuidador | hecha |
| `calendar` | Las copas de cada día del año, en el suelo de la arena; sus imágenes son las de la UI clásica | hecha |
| `notebook` | Metas con seis entradas cada una y lo que se sabe de ellas, como libro, tablero o mapa; sus imágenes son las de la UI clásica y las del pack que trae las metas | hecha |
| `controls` | Cambiar las teclas y los botones del mando, desde las opciones | hecha |
| `item_keeper` | El banco de objetos | hecha |
| `fishing_hud` | La línea al pescar | hecha |
| `fishing_bait` | Elegir la carnada | hecha |
| `fishing_notice` | Lo que se pescó | hecha |
| `tournament_schedule` | Las copas del mes | hecha |
| `tournament_bracket` | Las rondas de una copa | hecha |
| `tournament_match` | Los dos rivales de una ronda | hecha |
| `gym_stats` | Lo que dio un entrenamiento | hecha |
| `gym_slots` | Los rodillos del entrenamiento | hecha |
| `field_numbers` | Los números que saltan del compañero | hecha |
| `merit_shop` | La tienda que cobra méritos | hecha |
| `card_shop` | La tienda de cartas | hecha |
| `trade_menu` | Los trueques | hecha |
| `shop_haggle` | El regateo | hecha |
| `shop_job_rules` | Las reglas del trabajo en la tienda | hecha |
| `egg_box` | Los huevos guardados | hecha |
| `bird_transport` | Volar a un lugar | hecha |
| `destination_choice` | Elegir el destino | hecha |
| `jukebox` | La música | hecha |
| `curling_hud` | El marcador del juego de hielo | hecha |
| `tamer_look` | El aspecto del jugador | hecha |
| `versus` | Dos jugadores: equipos y resultados | hecha |
| `online_hub` | La entrada al juego en línea | hecha |
| `online_rooms` | Las salas | hecha |
| `online_room` | Una sala | hecha |
| `online_profile` | La ficha en línea | hecha |
| `online_status` | El estado de la conexión | hecha |
| `coop_hud` | Los otros jugadores sobre el campo | hecha |
| `coop_battle` | Un combate con otros jugadores | hecha |
| `coop_trade` | Un trueque entre jugadores | hecha |
| `coop_duel` | Un reto entre jugadores | hecha |
| `skin_picker` | Elegir el aspecto de las pantallas | hecha |
| `software_notice` | Un equipo sin tarjeta gráfica | hecha |
| `stream_notice` | Aviso de emisión | hecha |
| `screenshot_notice` | Una captura hecha | hecha |
| `bug_report` | Informar de un problema | hecha |
| `ds_settings` | La segunda pantalla | dibujada, pero nada la abre |
| `touch_layout_editor` | Mover los botones táctiles | hecha |
| `dev_menu` | El menú de desarrollo | hecha |

## Lo que falta dentro de una pantalla hecha

- **La segunda pantalla.** En un teléfono doblado por la mitad, la interfaz clásica llena la mitad de abajo con un inicio
  propio, y ese inicio abre `ds_settings`. La nuestra aún no tiene ese inicio y el host no hace nada con `set_split`.
  Ningún jugador llega ahí: ese formato pide Android, donde esta interfaz no se compila.
- **Los plugins y la letra del aspecto original.** Las opciones no traen ninguno de los dos: un plugin es un documento
  de la UI clásica, que no se puede dibujar sobre esta, y aquí cada skin tiene una sola letra.

Una pantalla sin documento propio (`story`, `clock`, `partner`…) es un grupo de nombres, no algo que dibujar.
