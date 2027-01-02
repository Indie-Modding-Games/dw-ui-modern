# How the host works

The host is a static library with one entry, `dwe_ui_backend_entry_orion`. It includes two headers of others:
`dwe_ui_backend.h`, the engine's C interface for UI backends, and `orion.h`. Everything runs on the game's UI thread.

| The engine asks | The host does |
|---|---|
| create | Reads the bundle from the UI pack into a private folder, starts Orion with the host schema, removes the folder at the end. The pictures are `.picture` files in the pack, since a release turns every PNG into a texture, and get their `.png` back here |
| `set_look` | Sets the viewport in dp and the device scale; size, scale, language, font and skin become the state `host.look`. The fonts that `game_fonts.json` lists are the game's: each one is handed to Orion the first time its language is in use |
| `settings_changed` | Keeps the keys and, at the update, reads each once and sets `setting.<name>`; a name with an index is one list |
| `fire_event` | Emits `event.<name>` |
| screens | State `screen.<name>` and `host.top`; an unbuilt screen counts as open and is logged once |
| `tick` | Menu steps become Orion's actions, and the event `host.step` for the screens. The device in use is the state `host.device`; the pad's family and the player's own controls are `host.controls`, and each change asks for the prompts again |
| `event` | Pointer, wheel and the drag of a list. A turn of the wheel that scrolls nothing, and each step of a drag, is the event `host.wheel` |
| `update` | Runs Orion and answers its commands, up to six rounds in a frame, then paints. The state `host.scrolled` is how far a long list has gone, in pages, for the bar beside it |
| `draw_list` | The last painted list |

A command of the screens reaches the game by its prefix: `command.` and `report.` are sent, `query.` and `action.` are
answered, `host.` is the host's own (texts, key names, menu sounds, opening and closing screens).

If Orion stops on an error of its own or breaks its limits, the host logs it once and the UI stays as it was; the game
goes on.

## The schema

`Schema.cpp` turns the engine's contract table into Orion's host schema, both when the game starts and in the tool that
writes `app/host.schema.json`. A test checks that the file is the one the contract gives.

## Painting

Orion hands out rects, glyphs and images in pixels. `Painter` turns them into the engine's geometry with premultiplied
colours:

- Glyphs, rounded corners and flat colour share the pages of one atlas, so a screen takes one draw per page.
- Clips are rectangles and are cut on the CPU, position and texture alike.
- A list equal to the last one keeps its geometry: nothing is built or uploaded.
- A picture is uploaded when a frame first shows it. Shown whole or in large pieces it gets smaller copies to shrink
  smoothly; a sheet of small pieces does not, since its neighbours would run into each other.
- The minimap is a `host:minimap` picture in the CSS layout; the host draws its map, frame and markers in that box.
- What the game lends by name, such as the partner's figure, is a `host:runtime/<name>` picture. The host asks for it
  every frame and draws the game's own texture.

## Pointer

In a window the UI takes every click. Over the field it takes only what Orion says the pointer is over: what lies there
is `pointer-events: none` but for its buttons, so the rest goes to the game.

The mouse takes the focus with it to the entry it enters, so one entry at most is lit. A mouse at rest does not: what
the keys chose stays when a list moves below it. Its first movement in the window only says where it is. The rows of a
question and the letters of a name are the game's to choose, which finds them by their classes (`row-<n>`,
`cell-<row>-<column>`).

A finger comes as the pointer, since the game sends no touch of its own. Any list follows it, and the left button held
down too. The lists whose cursor is the game's (the counters, the jukebox) hear the wheel and the drag with `useWheel`
and move the cursor a row at a time. The right button goes back in a window, as the cancel key does.

A step of the pad or the keys goes to Orion first. When a direction moved the focus the host plays the move sound, and
the screens hear of every step as `host.step`.
