# Qué puede cambiar una skin

`node tools/skin.mjs reference` escribe esta página a partir del código; no se cambia a mano. Para qué sirve cada cosa está
en [Hacer una skin](skins.md).

## Tokens

| Token | Qué pinta | Retro | Astra |
| --- | --- | --- | --- |
| `$text` | El texto principal | `#f2f0e1` | `#eef3f4` |
| `$body` | Un texto largo, como una explicación | `#c4d2de` | `#dfe9ee` |
| `$note` | Una nota al margen | `#93a6bc` | `#b4cad6` |
| `$label` | El nombre de un dato | `#b6e4f7` | `#b4cad6` |
| `$soft` | Un texto que importa menos | `#93a6bc` | `#b4cad6` |
| `$faint` | El texto de lo que no se puede elegir | `#5f6f82` | `#8299a6` |
| `$focus` | Los títulos y lo elegido | `#efc63c` | `#eea35c` |
| `$bright` | Lo elegido, donde debe destacar | `#ffe58a` | `#f5b272` |
| `$on-focus` | El texto sobre el color de focus | `#050c1a` | `#24130a` |
| `$tint` | Detrás de la fila elegida | `#efc63c29` | `#eea35c38` |
| `$pressed` | Detrás de una fila mientras se pulsa | `#efc63c47` | `#eea35c5c` |
| `$panel` | El fondo de una ventana | `#181f2cf0` | `#182b3acc` |
| `$edge` | El borde de una ventana | `#4a79a8` | `#a07a5a` |
| `$rule` | Las líneas que dividen una ventana | `#4a79a8` | `#a07a5a` |
| `$well` | El fondo de una caja hundida | `#101a29` | `#0d1a24` |
| `$well-over` | Lo mismo, sobre el campo | `#101a29f0` | `#0d1a24d9` |
| `$raised` | El fondo de un botón | `#222b4a` | `#223a4c` |
| `$deep` | Un fondo oscuro que deja pasar algo | `#0b1322e0` | `#0d1a24e0` |
| `$deepest` | El fondo más oscuro | `#0b1322` | `#0d1a24` |
| `$line` | El borde de una caja pequeña | `#4c6a8c` | `#a07a5a` |
| `$line-soft` | Lo mismo, menos visible | `#2c3d55` | `#4d5c66` |
| `$shade` | Detrás de un aviso sobre el juego | `#0a101ceb` | `#182b3acc` |
| `$sheen` | Un velo claro sobre una caja | `#ffffff0d` | `#ffffff0d` |
| `$blue` | El segundo color de acento | `#7cb6e2` | `#7fb6d3` |
| `$good` | Lo que va bien o se puede hacer | `#5fd36a` | `#8fcf8a` |
| `$bad` | Lo que va mal o no se puede | `#e2483d` | `#e8755f` |
| `$scrim` | Sobre el juego, detrás de un menú | `#050c1ac0` | `#0d1a2499` |
| `$scrim-dark` | Lo mismo, más oscuro | `#050c1af0` | `#0d1a24f0` |
| `$font` | La fuente del texto | `"Pixel Body"` | `"Saira"` |
| `$small-font` | La fuente del texto pequeño | `"Pixel Small"` | `"Saira Small"` |

## Hojas

| Hoja | Pantallas que la llevan |
| --- | --- |
| `amount-box.css` | `merit_shop`, `card_shop`, `trade_menu` |
| `arrow-mark.css` | `battle`, `partner_menu`, `care_hud` |
| `battle-end.css` | `battle` |
| `battle-folder.css` | `battle` |
| `battle.css` | `battle`, `versus` |
| `bird-transport.css` | `bird_transport` |
| `bits-box.css` | `money_box`, `shop_menu`, `merit_shop`, `bird_transport` |
| `bug-report.css` | `bug_report` |
| `calendar-life.css` | `calendar` |
| `calendar.css` | `calendar` |
| `card-shop.css` | `card_shop` |
| `care-achievements.css` | `care_achievements` |
| `care-hud.css` | `care_hud` |
| `care-menu.css` | `care_menu` |
| `choices.css` | `destination_choice`, `egg_box`, `tamer_look` |
| `collection.css` | `collections`, `care_achievements` |
| `collections.css` | `collections` |
| `computer-notices.css` | `software_notice`, `stream_notice`, `screenshot_notice` |
| `controls.css` | `controls` |
| `coop-hud.css` | `coop_hud` |
| `coop-trade.css` | `coop_trade` |
| `coop.css` | `coop_battle`, `coop_trade`, `coop_duel` |
| `curling.css` | `curling_hud` |
| `description-box.css` | `discard_menu`, `shop_menu`, `item_keeper` |
| `dev-menu.css` | `dev_menu` |
| `drop-text.css` | `battle`, `versus`, `curling_hud`, `tournament_match` |
| `duel-card.css` | `card_market`, `card_deck`, `card_duel` |
| `duel-guide.css` | `card_duel` |
| `duel-hub.css` | `card_duel_hub` |
| `duel-lesson.css` | `card_duel` |
| `duel-living-tints.css` | `card_duel` |
| `duel-living.css` | `card_duel` |
| `duel-panels.css` | `card_duel` |
| `duel-sides.css` | `card_duel` |
| `duel-table.css` | `card_duel` |
| `duel-turn.css` | `card_duel` |
| `early-pictures.css` | todas las pantallas |
| `evolution-notice.css` | `evolution_notice` |
| `fishing.css` | `fishing_hud`, `fishing_notice` |
| `fit-label.css` | `gym_stats`, `online_hub`, `online_profile`, `online_rooms`, `online_status`, `online_room`, `pause_menu`, `card_market`, `card_deck`, `collections`, `care_achievements` |
| `fit-text.css` | `versus`, `shop_job_rules`, `jukebox`, `gym_stats`, `online_hub`, `online_profile`, `online_rooms`, `online_status`, `online_room`, `save_slots`, `new_game_rules`, `new_game_randomizer`, `partner_menu`, `pause_menu`, `card_market`, `card_deck`, `card_duel`, `collections`, `dev_menu`, `calendar`, `notebook`, `controls`, `care_achievements` |
| `floating-number.css` | `field_numbers`, `battle` |
| `game-rule.css` | `merit_shop`, `card_shop`, `trade_menu`, `bird_transport` |
| `gym.css` | `gym_stats`, `gym_slots` |
| `haggle-shade.css` | `shop_haggle`, `shop_job_rules` |
| `haggle.css` | `shop_haggle` |
| `hud.css` | `hud` |
| `item-keeper.css` | `item_keeper` |
| `job-rules.css` | `shop_job_rules` |
| `key-face.css` | `hud`, `battle`, `versus`, `curling_hud`, `story_textbox`, `field_item_notice`, `award_notice`, `discard_menu`, `shop_menu`, `shop_haggle`, `shop_job_rules`, `item_keeper`, `merit_shop`, `card_shop`, `trade_menu`, `bird_transport`, `jukebox`, `destination_choice`, `fishing_bait`, `fishing_notice`, `gym_stats`, `tournament_schedule`, `sleep_menu`, `save_machine`, `naming_box`, `main_menu`, `skin_picker`, `online_hub`, `online_profile`, `online_rooms`, `online_status`, `online_room`, `new_game_mode`, `new_game_rules`, `new_game_randomizer`, `partner_menu`, `pause_menu`, `tamer_look`, `world_map`, `card_market`, `card_duel_hub`, `card_deck`, `card_duel`, `collections`, `dialog`, `dev_menu`, `pause_box`, `care_hud`, `coop_hud`, `coop_trade`, `coop_duel`, `care_menu`, `calendar`, `notebook`, `controls`, `care_achievements`, `evolution_notice` |
| `letters.css` | `main_menu` |
| `list-window.css` | `curling_hud`, `discard_menu`, `shop_haggle`, `item_keeper`, `merit_shop`, `card_shop`, `trade_menu`, `bird_transport`, `jukebox`, `gym_stats`, `gym_slots`, `tournament_schedule`, `tournament_bracket` |
| `lives-box.css` | `lives_box` |
| `market-album.css` | `card_market` |
| `market-card.css` | `card_market` |
| `market-deck-windows.css` | `card_deck` |
| `market-deck.css` | `card_deck` |
| `market-odds.css` | `card_market` |
| `market-opening.css` | `card_market` |
| `market-pack.css` | `card_market` |
| `market-rack.css` | `card_market` |
| `market-result.css` | `card_market` |
| `market-spares.css` | `card_market` |
| `market.css` | `card_market`, `card_deck` |
| `naming.css` | `naming_box` |
| `new-game-setup.css` | `new_game_rules`, `new_game_randomizer` |
| `new-game.css` | `new_game_mode` |
| `notebook-board.css` | `notebook` |
| `notebook-book.css` | `notebook` |
| `notebook-chart.css` | `notebook` |
| `notebook-life.css` | `notebook` |
| `notebook.css` | `notebook` |
| `notice-bar.css` | `care_hud`, `ui_notice` |
| `online-profile.css` | `online_profile` |
| `online-room.css` | `online_room` |
| `online-rooms.css` | `online_rooms` |
| `online-status.css` | `online_status` |
| `online.css` | `online_hub`, `online_profile`, `online_rooms`, `online_status`, `online_room` |
| `options.css` | `pause_menu` |
| `orders.css` | `battle`, `versus` |
| `outlined-text.css` | `field_numbers`, `battle`, `versus`, `tournament_bracket`, `world_map`, `card_duel`, `calendar` |
| `over-field.css` | `hud` |
| `page-keys.css` | `calendar`, `notebook` |
| `page-turn.css` | `shop_menu`, `destination_choice`, `fishing_bait` |
| `partner-status.css` | `partner_menu` |
| `partner-tech.css` | `partner_menu` |
| `partner-traits.css` | `partner_menu` |
| `partner.css` | `partner_menu` |
| `pause-box.css` | `pause_box` |
| `pause.css` | `pause_menu` |
| `player-chart.css` | `pause_menu` |
| `player.css` | `pause_menu` |
| `questions.css` | `dialog` |
| `row-taps.css` | `curling_hud`, `discard_menu`, `shop_haggle`, `item_keeper`, `merit_shop`, `card_shop`, `trade_menu`, `bird_transport`, `jukebox`, `gym_stats`, `gym_slots`, `tournament_schedule`, `tournament_bracket` |
| `safe-area.css` | `hud`, `battle`, `versus`, `partner_menu`, `world_map`, `care_hud`, `coop_hud` |
| `save-indicator.css` | `save_indicator` |
| `save-machine.css` | `save_machine` |
| `save-slots.css` | `save_slots` |
| `scrim.css` | `battle`, `versus`, `shop_menu`, `shop_job_rules`, `destination_choice`, `egg_box`, `fishing_bait`, `fishing_notice`, `sleep_menu`, `save_machine`, `main_menu`, `skin_picker`, `online_hub`, `online_profile`, `online_rooms`, `online_status`, `online_room`, `save_slots`, `new_game_mode`, `new_game_rules`, `new_game_randomizer`, `partner_menu`, `pause_menu`, `tamer_look`, `card_market`, `card_duel_hub`, `card_deck`, `card_duel`, `collections`, `dialog`, `dev_menu`, `care_menu`, `controls`, `care_achievements` |
| `second-screen.css` | `ds_settings` |
| `shade.css` | `gym_slots` |
| `shop-job.css` | `hud` |
| `shop.css` | `shop_menu` |
| `side-scroll.css` | `new_game_rules`, `new_game_randomizer`, `partner_menu`, `pause_menu`, `dev_menu` |
| `sleep.css` | `sleep_menu` |
| `speaker-box.css` | `item_keeper`, `merit_shop`, `card_shop`, `trade_menu`, `bird_transport`, `jukebox` |
| `stage.css` | `battle`, `world_map`, `card_market`, `card_deck`, `card_duel` |
| `stages.css` | `partner_menu`, `pause_menu`, `evolution_notice` |
| `talk.css` | `curling_hud`, `story_textbox`, `field_item_notice`, `award_notice` |
| `text-colors.css` | `battle`, `curling_hud`, `story_textbox`, `award_notice`, `gym_stats`, `tournament_schedule`, `main_menu`, `pause_menu`, `pause_box`, `coop_hud`, `coop_trade`, `coop_duel` |
| `theme.css` | todas las pantallas |
| `title.css` | `main_menu`, `skin_picker` |
| `touch-layout.css` | `touch_layout_editor` |
| `tournament-bracket.css` | `tournament_bracket` |
| `tournament-match.css` | `tournament_match` |
| `tournament-schedule.css` | `tournament_schedule` |
| `trade.css` | `trade_menu` |
| `value-arrow.css` | `versus`, `online_rooms`, `new_game_rules`, `new_game_randomizer`, `pause_menu`, `coop_trade` |
| `value-rows.css` | `new_game_rules`, `new_game_randomizer` |
| `versus-arena.css` | `versus` |
| `versus.css` | `versus` |
| `whole-picture.css` | `versus`, `save_machine`, `online_hub`, `online_profile`, `online_rooms`, `online_status`, `online_room`, `card_duel_hub` |
| `world-map-card.css` | `world_map` |
| `world-map-marks.css` | `world_map` |
| `world-map-shape.css` | `world_map` |
| `world-map.css` | `world_map` |
| `yes-no-box.css` | `discard_menu`, `card_shop` |

## Imágenes de la base: `art/`

| Imagen | Retro | Astra |
| --- | --- | --- |
| `arrow.png` | 20 x 28 | 72 x 72 |
| `arrow_end.png` | 20 x 28 | 72 x 72 |
| `arrow_on.png` | 20 x 28 | 72 x 72 |
| `arrow_up.png` |  | 72 x 72 |
| `bags.png` | 96 x 48 | 192 x 96 |
| `box.png` | 80 x 80 |  |
| `bracket_board.png` | 256 x 135 |  |
| `brackets.png` | 144 x 144 |  |
| `card.png` |  | 252 x 228 |
| `card_lights.png` | 1368 x 330 | 1368 x 330 |
| `cards.png` | 2046 x 1950 | 2046 x 1950 |
| `carer.png` | 64 x 64 |  |
| `clock_1p.png` | 8 x 18 |  |
| `clock_2p.png` | 8 x 18 |  |
| `corners.png` | 120 x 120 | 96 x 96 |
| `cursor.png` | 36 x 44 | 12 x 12 |
| `danger.png` | 32 x 32 | 128 x 128 |
| `discipline.png` |  | 120 x 120 |
| `fill_bl.png` | 20 x 32 |  |
| `fill_blue.png` |  | 78 x 4 |
| `fill_gd.png` | 20 x 32 |  |
| `fill_hp.png` | 20 x 32 |  |
| `fill_mp.png` | 20 x 32 |  |
| `fill_pink.png` |  | 78 x 4 |
| `fill_pk.png` | 20 x 32 |  |
| `fill_rd.png` | 20 x 32 |  |
| `fill_st.png` | 20 x 32 |  |
| `glow_chosen.png` | 126 x 126 | 126 x 126 |
| `glow_play.png` | 126 x 126 | 126 x 126 |
| `glow_shadow.png` | 126 x 126 | 126 x 126 |
| `glyphs.png` | 576 x 153 | 1152 x 306 |
| `half.png` | 80 x 80 |  |
| `happiness.png` |  | 120 x 120 |
| `happy.png` | 33 x 33 |  |
| `happy_disliked.png` | 33 x 33 |  |
| `happy_liked.png` | 33 x 33 |  |
| `heart.png` | 24 x 24 | 24 x 24 |
| `hint.png` |  | 96 x 96 |
| `hunger.png` | 32 x 32 | 120 x 120 |
| `items.png` | 768 x 384 |  |
| `key.png` | 40 x 76 |  |
| `lenient.png` | 33 x 33 |  |
| `life.png` | 72 x 72 |  |
| `life_empty.png` | 72 x 72 |  |
| `map_box.png` |  | 12 x 128 |
| `market_box.png` |  | 6 x 128 |
| `marks.png` | 960 x 258 | 1920 x 516 |
| `medal.png` | 30 x 48 |  |
| `medal_locked.png` | 30 x 48 |  |
| `more.png` | 44 x 32 |  |
| `name.png` |  | 96 x 96 |
| `online.png` | 528 x 48 |  |
| `online_back.png` | 1280 x 720 | 1280 x 720 |
| `online_wood.png` | 196 x 160 |  |
| `over.png` | 80 x 80 |  |
| `pictures.png` | 672 x 336 |  |
| `plate.png` | 6 x 40 | 6 x 128 |
| `plate_focus.png` |  | 6 x 128 |
| `raised.png` | 24 x 24 |  |
| `rarities.png` | 180 x 36 | 360 x 72 |
| `row.png` | 40 x 40 |  |
| `sad.png` | 33 x 33 |  |
| `sad_disliked.png` | 33 x 33 |  |
| `sad_liked.png` | 33 x 33 |  |
| `shelf.png` | 4 x 35 | 4 x 35 |
| `stat_hp.png` |  | 66 x 66 |
| `stat_mp.png` |  | 66 x 66 |
| `stat_off.png` |  | 66 x 66 |
| `strict.png` | 33 x 33 |  |
| `strip_hp.png` | 400 x 20 |  |
| `strip_mp.png` | 400 x 20 |  |
| `strip_rd.png` | 400 x 20 |  |
| `tab.png` | 120 x 96 | 96 x 96 |
| `tab_on.png` | 120 x 96 | 96 x 96 |
| `thin.png` | 80 x 80 |  |
| `tired.png` | 32 x 32 |  |
| `toilet.png` | 32 x 32 | 120 x 120 |
| `tube.png` |  | 54 x 186 |
| `up.png` | 36 x 32 |  |
| `vital.png` |  | 104 x 8 |
| `window.png` | 144 x 144 | 96 x 96 |
| `window_half.png` | 144 x 144 |  |
| `window_over.png` | 144 x 144 | 96 x 96 |
| `wire.png` | 1280 x 720 |  |

## Imágenes de todas las skins: `assets/`

| Imagen | Tamaño |
| --- | --- |
| `arrows.png` | 256 x 128 |
| `boost_arrows.png` | 256 x 128 |
| `calendar/glint.png` | 64 x 64 |
| `calendar/glow_chosen.png` | 230 x 198 |
| `calendar/glow_today.png` | 230 x 198 |
| `calendar/leaf0.png` | 64 x 64 |
| `calendar/leaf1.png` | 64 x 64 |
| `calendar/leaf2.png` | 64 x 64 |
| `calendar/petal.png` | 64 x 64 |
| `calendar/seed.png` | 64 x 64 |
| `calendar/snow0.png` | 64 x 64 |
| `calendar/snow1.png` | 64 x 64 |
| `calendar/snow2.png` | 64 x 64 |
| `cards/glow_chosen.png` | 126 x 126 |
| `cards/glow_play.png` | 126 x 126 |
| `cards/glow_shadow.png` | 126 x 126 |
| `cards/table.png` | 1280 x 720 |
| `deck_bars.png` | 64 x 8 |
| `drawn/items.png` | 1536 x 768 |
| `drawn/medal.png` | 80 x 128 |
| `drawn/medal_locked.png` | 80 x 128 |
| `drawn/pictures.png` | 1344 x 672 |
| `fades.png` | 60 x 32 |
| `map/icons.png` | 648 x 504 |
| `market/arrow_down.png` | 32 x 32 |
| `market/arrow_left.png` | 32 x 32 |
| `market/arrow_right.png` | 32 x 32 |
| `market/arrow_up.png` | 32 x 32 |
| `market/bits.png` | 48 x 48 |
| `market/champion_body.png` | 336 x 480 |
| `market/champion_front.png` | 336 x 480 |
| `market/champion_strip.png` | 336 x 480 |
| `market/classic_body.png` | 336 x 480 |
| `market/classic_front.png` | 336 x 480 |
| `market/classic_strip.png` | 336 x 480 |
| `market/crown.png` | 200 x 272 |
| `market/crown_square.png` | 272 x 272 |
| `market/darkness_body.png` | 336 x 480 |
| `market/darkness_front.png` | 336 x 480 |
| `market/darkness_strip.png` | 336 x 480 |
| `market/fire_body.png` | 336 x 480 |
| `market/fire_front.png` | 336 x 480 |
| `market/fire_strip.png` | 336 x 480 |
| `market/glow.png` | 256 x 256 |
| `market/ice_body.png` | 336 x 480 |
| `market/ice_front.png` | 336 x 480 |
| `market/ice_strip.png` | 336 x 480 |
| `market/lock.png` | 96 x 112 |
| `market/nature_body.png` | 336 x 480 |
| `market/nature_front.png` | 336 x 480 |
| `market/nature_strip.png` | 336 x 480 |
| `market/points.png` | 48 x 48 |
| `market/rare_body.png` | 336 x 480 |
| `market/rare_front.png` | 336 x 480 |
| `market/rare_strip.png` | 336 x 480 |
| `market/rarity_0.png` | 96 x 96 |
| `market/rarity_1.png` | 96 x 96 |
| `market/rarity_2.png` | 96 x 96 |
| `market/rarity_3.png` | 96 x 96 |
| `market/rays.png` | 1000 x 1000 |
| `market/ring.png` | 640 x 640 |
| `market/set_champion.png` | 96 x 96 |
| `market/set_classic.png` | 96 x 96 |
| `market/set_darkness.png` | 96 x 96 |
| `market/set_fire.png` | 96 x 96 |
| `market/set_ice.png` | 96 x 96 |
| `market/set_nature.png` | 96 x 96 |
| `market/set_rare.png` | 96 x 96 |
| `market/set_story.png` | 96 x 96 |
| `market/shine.png` | 200 x 272 |
| `market/shine_square.png` | 272 x 272 |
| `market/sparks.png` | 1024 x 576 |
| `market/step_done.png` | 72 x 72 |
| `market/step_open.png` | 72 x 72 |
| `market/table.png` | 196 x 112 |
| `market/table_square.png` | 196 x 196 |
| `market/title.png` | 110 x 116 |
| `market/title_square.png` | 116 x 116 |
| `market/trophy.png` | 180 x 220 |
| `menu/calendar.png` | 128 x 128 |
| `menu/carer.png` | 128 x 128 |
| `menu/fish.png` | 96 x 96 |
| `menu/items.png` | 128 x 128 |
| `menu/notebook.png` | 128 x 128 |
| `menu/partner.png` | 128 x 128 |
| `menu/player.png` | 128 x 128 |
| `menu/praise.png` | 128 x 128 |
| `menu/scold.png` | 128 x 128 |
| `menu/sleep.png` | 128 x 128 |
| `minimap/door.png` | 30 x 30 |
| `minimap/moon.png` | 40 x 40 |
| `minimap/north_astra.png` | 24 x 24 |
| `minimap/north_retro.png` | 24 x 24 |
| `minimap/sun.png` | 40 x 40 |
| `need_icons.png` | 1280 x 128 |
| `notebook/cloud.png` | 128 x 96 |
| `notebook/glow.png` | 128 x 128 |
| `online/device.png` | 119 x 119 |
| `online/icons.png` | 1408 x 128 |
| `title/dawn.png` | 2560 x 1080 |
| `title/dawn_menu.png` | 1280 x 540 |
| `title/day.png` | 2560 x 1080 |
| `title/day_menu.png` | 1280 x 540 |
| `title/logo.png` | 1040 x 516 |
| `title/night.png` | 2560 x 1080 |
| `title/night_menu.png` | 1280 x 540 |
| `title/sunset.png` | 2560 x 1080 |
| `title/sunset_menu.png` | 1280 x 540 |
| `touch/icon_accept.png` | 128 x 128 |
| `touch/icon_back.png` | 128 x 128 |
| `weather_icons.png` | 1152 x 128 |

## Pantallas

Los nombres que puede tener `screens/<nombre>.tsx`.

`hud`, `field_numbers`, `battle`, `versus`, `curling_hud`, `fishing_hud`, `lives_box`, `story_textbox`, `money_box`, `field_item_notice`, `award_notice`, `discard_menu`, `shop_menu`, `shop_haggle`, `shop_job_rules`, `item_keeper`, `merit_shop`, `card_shop`, `trade_menu`, `bird_transport`, `jukebox`, `destination_choice`, `egg_box`, `fishing_bait`, `fishing_notice`, `gym_stats`, `gym_slots`, `tournament_schedule`, `tournament_bracket`, `tournament_match`, `sleep_menu`, `save_machine`, `naming_box`, `main_menu`, `skin_picker`, `online_hub`, `online_profile`, `online_rooms`, `online_status`, `online_room`, `save_slots`, `new_game_mode`, `new_game_rules`, `new_game_randomizer`, `partner_menu`, `pause_menu`, `tamer_look`, `world_map`, `card_market`, `card_duel_hub`, `card_deck`, `card_duel`, `collections`, `dialog`, `ds_settings`, `dev_menu`, `pause_box`, `coop_battle`, `care_hud`, `coop_hud`, `software_notice`, `coop_trade`, `ui_notice`, `coop_duel`, `care_menu`, `calendar`, `notebook`, `controls`, `care_achievements`, `stream_notice`, `evolution_notice`, `save_indicator`, `touch_layout_editor`, `screenshot_notice`, `bug_report`

## Pantallas que una base dibuja ella misma

Sobre esa base no les llegan las hojas comunes: llevan las suyas, que `styles/` puede cambiar por su nombre.

| Pantalla | Base | Sus hojas |
| --- | --- | --- |
| `care_menu` | `astra` | `care_menu.css` |
| `new_game_mode` | `astra` |  |
| `partner_menu` | `astra` |  |
| `pause_menu` | `astra` |  |
| `shop_menu` | `astra` |  |
