# The screens

Every screen of the classic UI, the ones a player sees most first. A screen that is *next* shows
nothing yet and says so once in the log.

35 of 68 are done.

| Screen | What it is | State |
| --- | --- | --- |
| `hud` | What is always over the field | done |
| `story_textbox` | The talk box, its choices and the big story lines | done |
| `pause_menu` | Pause, options, minimap, player, city and perks | done |
| `partner_menu` | Status, bag, techniques and traits | done |
| `care_menu` | Feeding and training choices | done |
| `care_hud` | The needs of the partner over the field | done |
| `battle` | The fight | next |
| `shop_menu` | Buying and selling | done |
| `sleep_menu` | Sleeping and saving | done |
| `main_menu` | The title | done |
| `save_slots` | The saves | done |
| `dialog` | A question or a notice over everything | done |
| `pause_box` | The word of a paused game | done |
| `ui_notice` | The short notices, and the name of the map | done |
| `save_indicator` | Saving | done |
| `money_box` | The bits won or paid | done |
| `lives_box` | The lives left | done |
| `field_item_notice` | An item found | done |
| `award_notice` | A medal won | done |
| `evolution_notice` | An evolution | done |
| `discard_menu` | A full bag | done |
| `naming_box` | Writing a name | done |
| `save_machine` | The machine that saves and changes partners | done |
| `new_game_mode` | A new game: its mode | done |
| `new_game_rules` | A new game: its rules | done |
| `new_game_randomizer` | A new game: what is shuffled | done |
| `world_map` | The map of the world | next |
| `collections` | The chart, medals and cards | next |
| `care_achievements` | The carer's achievements | next |
| `item_keeper` | The bank of items | next |
| `fishing_hud` | The line while fishing | done |
| `fishing_bait` | Choosing the bait | done |
| `fishing_notice` | What was caught | done |
| `tournament_schedule` | The cups of the month | next |
| `tournament_bracket` | The rounds of a cup | next |
| `tournament_match` | The two rivals of a round | next |
| `gym_stats` | What a training gave | next |
| `gym_slots` | The bonus wheels of a training | next |
| `field_numbers` | The numbers that jump from a partner | next |
| `merit_shop` | The shop that takes merit | next |
| `card_shop` | The shop of cards | next |
| `trade_menu` | Trading things | next |
| `shop_haggle` | Haggling | next |
| `shop_job_rules` | The rules of the shop job | done |
| `egg_box` | The eggs kept | done |
| `bird_transport` | Flying to a place | next |
| `destination_choice` | Choosing where to go | done |
| `jukebox` | The music | next |
| `curling_hud` | The score of the ice game | next |
| `tamer_look` | How the player looks | done |
| `versus` | Two players: teams and results | next |
| `online_hub` | The way in to online play | next |
| `online_rooms` | The rooms | next |
| `online_room` | A room | next |
| `online_profile` | The player's online card | next |
| `online_status` | The state of the connection | next |
| `coop_hud` | The other players over the field | next |
| `coop_battle` | A fight with other players | next |
| `coop_trade` | A trade between players | next |
| `coop_duel` | A challenge between players | next |
| `skin_picker` | Choosing the look of the screens | next |
| `software_notice` | A computer without a graphics card | done |
| `stream_notice` | A new game with a stream | done |
| `screenshot_notice` | A picture taken | done |
| `bug_report` | Reporting a problem | next |
| `ds_settings` | The second screen | next |
| `touch_layout_editor` | Moving the touch buttons | next |
| `dev_menu` | The developer's menu | next |

## Not moved yet inside a screen that is done

- **Touch layouts.** The boxes for a phone (`naming_box`, the buttons of `battle`) are drawn as on a computer.
- **Small windows.** The classic panels shrink to fit a window lower than they are; ours need the 720 lines of the design.
- **Long words.** The classic UI makes a text smaller until it fits; ours ends in an ellipsis.

A screen without a document of its own (`story`, `clock`, `partner`…) is a group of names, not something to draw.
