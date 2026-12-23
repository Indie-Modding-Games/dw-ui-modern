# Seeing the screens without the game

The browser preview draws the screens with Orion, starting from what the real game was publishing at some moment. Each
picture is set beside the game's own of that moment.

## Record

```sh
tools/preview/record.py --game <dwe-game> --content <folder> --packs <UI packs> --prefix care- route.yaml -- --map ...
tools/preview/content.py --ui <UI packs>/ui_classic <content>/base <content>/game
```

`record.py` plays a route of the engine's autotest with the classic interface. At every screenshot it keeps the picture
(`build/preview/today`) and the settings, the answers and the open screens (`build/preview/states`), which a small plugin
prints. `content.py` gathers the texts and pictures the screens name. All of it comes from the player's own content, so
it stays in `build/`.

## Compare

```sh
ORION_DIR=<orion> tools/preview/shots.mjs hud,pause_menu care-pause_main
ORION_DIR=<orion> tools/preview/shots.mjs partner_menu partner-partner_open:e,ArrowDown
```

The first word is the screens to open, the last of them with the input. Then come the states, each with the keys to press
after a colon. `build/preview/pairs` gets today's picture, the preview's and what differs. `MODE=dom` lets the browser do
the drawing.

To try a screen by hand, run Vite in `app` and open `/?open=hud,pause_menu&state=care-pause_main`: the arrows, Enter and Esc
do as in the game, `q` and `e` turn the tabs and `m` is the menu key.

## What it does not show

The mocks (`app/mocks`) answer with the recording and never play: a command only changes the setting of its name. Pictures
the game draws itself, such as the minimap and the partner's figure, are flat boxes.
