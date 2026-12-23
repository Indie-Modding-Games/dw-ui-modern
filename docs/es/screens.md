# Las pantallas

Todas las pantallas de la UI clásica, primero las que más ve un jugador. Una que diga
*siguiente* aún no muestra nada, y lo dice una vez en el registro.

Van 21 de 68.

| Pantalla | Qué es | Estado |
| --- | --- | --- |
| `hud` | Lo que siempre está sobre el campo | hecha |
| `story_textbox` | El cuadro de diálogo, sus elecciones y las líneas grandes de historia | hecha |
| `pause_menu` | Pausa, opciones, minimapa, jugador, ciudad y ventajas | hecha |
| `partner_menu` | Estado, bolsa, técnicas y rasgos | hecha |
| `care_menu` | Comida y entrenamiento | hecha |
| `care_hud` | Las necesidades del compañero sobre el campo | hecha |
| `battle` | El combate | siguiente |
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
| `save_machine` | La máquina que guarda y cambia de compañero | siguiente |
| `new_game_mode` | Partida nueva: el modo | siguiente |
| `new_game_rules` | Partida nueva: las reglas | siguiente |
| `new_game_randomizer` | Partida nueva: lo que se baraja | siguiente |
| `world_map` | El mapa del mundo | siguiente |
| `collections` | La tabla, las medallas y las cartas | siguiente |
| `care_achievements` | Los logros del cuidador | siguiente |
| `item_keeper` | El banco de objetos | siguiente |
| `fishing_hud` | La línea al pescar | siguiente |
| `fishing_bait` | Elegir la carnada | siguiente |
| `fishing_notice` | Lo que se pescó | siguiente |
| `tournament_schedule` | Las copas del mes | siguiente |
| `tournament_bracket` | Las rondas de una copa | siguiente |
| `tournament_match` | Los dos rivales de una ronda | siguiente |
| `gym_stats` | Lo que dio un entrenamiento | siguiente |
| `gym_slots` | Los rodillos del entrenamiento | siguiente |
| `field_numbers` | Los números que saltan del compañero | siguiente |
| `merit_shop` | La tienda que cobra méritos | siguiente |
| `card_shop` | La tienda de cartas | siguiente |
| `trade_menu` | Los trueques | siguiente |
| `shop_haggle` | El regateo | siguiente |
| `shop_job_rules` | Las reglas del trabajo en la tienda | siguiente |
| `egg_box` | Los huevos guardados | siguiente |
| `bird_transport` | Volar a un lugar | siguiente |
| `destination_choice` | Elegir el destino | siguiente |
| `jukebox` | La música | siguiente |
| `curling_hud` | El marcador del juego de hielo | siguiente |
| `tamer_look` | El aspecto del jugador | siguiente |
| `versus` | Dos jugadores: equipos y resultados | siguiente |
| `online_hub` | La entrada al juego en línea | siguiente |
| `online_rooms` | Las salas | siguiente |
| `online_room` | Una sala | siguiente |
| `online_profile` | La ficha en línea | siguiente |
| `online_status` | El estado de la conexión | siguiente |
| `coop_hud` | Los otros jugadores sobre el campo | siguiente |
| `coop_battle` | Un combate con otros jugadores | siguiente |
| `coop_trade` | Un trueque entre jugadores | siguiente |
| `coop_duel` | Un reto entre jugadores | siguiente |
| `skin_picker` | Elegir el aspecto de las pantallas | siguiente |
| `software_notice` | Un equipo sin tarjeta gráfica | siguiente |
| `stream_notice` | Aviso de emisión | siguiente |
| `screenshot_notice` | Una captura hecha | siguiente |
| `bug_report` | Informar de un problema | siguiente |
| `ds_settings` | La segunda pantalla | siguiente |
| `touch_layout_editor` | Mover los botones táctiles | siguiente |
| `dev_menu` | El menú de desarrollo | siguiente |

## Lo que falta dentro de una pantalla hecha

- **Pantallas táctiles.** Los cuadros para un teléfono (`naming_box`, los botones de `battle`) se dibujan como en un computador.
- **Ventanas pequeñas.** Los paneles clásicos se encogen si la ventana es más baja que ellos; los nuestros piden las 720
  líneas del diseño.
- **Palabras largas.** La UI clásica achica el texto hasta que cabe; la nuestra termina en puntos suspensivos.

Una pantalla sin documento propio (`story`, `clock`, `partner`…) es un grupo de nombres, no algo que dibujar.
