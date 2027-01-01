# The screens

Every screen of the classic UI, the ones a player sees most first. A screen that is *next* shows
nothing yet and says so once in the log.

74 of 75 are done. The last one, the second screen, is drawn, but nothing opens it yet.

| Screen | What it is | State |
| --- | --- | --- |
| `hud` | What is always over the field | done |
| `story_textbox` | The talk box, its choices and the big story lines | done |
| `pause_menu` | Pause, options, minimap, player, city and perks | done |
| `partner_menu` | Status, bag, techniques and traits | done |
| `care_menu` | Feeding and training choices | done |
| `care_hud` | The needs of the partner over the field | done |
| `battle` | The fight | done |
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
| `new_game_rules` | A new game: all of it in one window | done |
| `new_game_randomizer` | The same window, when a seed is written | done |
| `world_map` | The map of the world | done |
| `card_market` | The shop of card packs | done |
| `card_deck` | The deck builder; the wheel does not turn its pages | done |
| `card_duel_hub` | The first screen of the card mode | done |
| `card_duel` | The table of the card game | done |
| `collections` | The chart, medals and cards | done |
| `care_achievements` | The carer's achievements | done |
| `calendar` | The cups of each day of the year, on the arena's floor; its pictures are the classic UI's | done |
| `notebook` | Goals with six entries each and what is known of them, as a book, a board or a map; its pictures are the classic UI's and those of the pack that brings the goals | done |
| `controls` | Changing the keys and the gamepad's buttons, opened from the options | done |
| `item_keeper` | The bank of items | done |
| `fishing_hud` | The line while fishing | done |
| `fishing_bait` | Choosing the bait | done |
| `fishing_notice` | What was caught | done |
| `tournament_schedule` | The cups of the month | done |
| `tournament_bracket` | The rounds of a cup | done |
| `tournament_match` | The two rivals of a round | done |
| `gym_stats` | What a training gave | done |
| `gym_slots` | The bonus wheels of a training | done |
| `field_numbers` | The numbers that jump from a partner | done |
| `merit_shop` | The shop that takes merit | done |
| `card_shop` | The shop of cards | done |
| `trade_menu` | Trading things | done |
| `shop_haggle` | Haggling | done |
| `shop_job_rules` | The rules of the shop job | done |
| `egg_box` | The eggs kept | done |
| `bird_transport` | Flying to a place | done |
| `destination_choice` | Choosing where to go | done |
| `jukebox` | The music | done |
| `curling_hud` | The score of the ice game | done |
| `tamer_look` | How the player looks | done |
| `versus` | Two players: teams and results | done |
| `online_hub` | The way in to online play | done |
| `online_rooms` | The rooms | done |
| `online_room` | A room | done |
| `online_profile` | The player's online card | done |
| `online_status` | The state of the connection | done |
| `coop_hud` | The other players over the field | done |
| `coop_battle` | A fight with other players | done |
| `coop_trade` | A trade between players | done |
| `coop_duel` | A challenge between players | done |
| `skin_picker` | Choosing the look of the screens | done |
| `software_notice` | A computer without a graphics card | done |
| `stream_notice` | A new game with a stream | done |
| `screenshot_notice` | A picture taken | done |
| `bug_report` | Reporting a problem | done |
| `ds_settings` | The second screen | drawn, but nothing opens it |
| `touch_layout_editor` | Moving the touch buttons | done |
| `dev_menu` | The developer's menu | done |

## Not moved yet inside a screen that is done

- **The second screen.** On a phone folded in half the classic UI fills the lower half with a home of its own, and
  that home opens `ds_settings`. Ours has no such home yet and the host does nothing with `set_split`. No player gets
  there: that format needs Android, where this interface does not build.
- **Plugins and the font of the original look.** The options leave both out: a plugin is a document of the classic UI,
  which cannot be drawn over this one, and each skin here has one font.

A screen without a document of its own (`story`, `clock`, `partner`…) is a group of names, not something to draw.
