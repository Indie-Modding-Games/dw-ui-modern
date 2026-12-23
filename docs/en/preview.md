# Seeing the screens without the game

The browser preview draws the screens with Orion, starting from what the real game was publishing at some moment. Each
picture is set beside the game's own of that moment.

## Record

```sh
tools/preview/record.py --game <dwe-game> --content <folder> --packs <UI packs> \
  --contract <engine>/packages/content/packs/ui/contract.yaml --prefix care- route.yaml -- --map ...
tools/preview/content.py --ui <UI packs>/ui_classic <content>/base <content>/game
```

`record.py` plays a route of the engine's autotest with the classic interface. At every screenshot it keeps the picture
(`build/preview/today`) and the settings, the answers and the open screens (`build/preview/states`), which a small plugin
prints. `content.py` gathers the texts and pictures the screens name. All of it comes from the player's own content, so
it stays in `build/`.

## Compare

```sh
ORION_DIR=<orion> tools/preview/shots.mjs care-pause_main
ORION_DIR=<orion> tools/preview/shots.mjs partner-partner_open:e,ArrowDown
```

Each word is a state with the keys to press after a colon. It opens the screens that were open in the game; `OPEN=hud,dialog`
opens others, the last of them with the input. `build/preview/pairs` gets today's picture, the preview's and what differs. `MODE=dom` lets the browser do
the drawing.

`SIZE=1600x720 CUT=90,0,0,0` is a phone whose cut-out takes 90 px from the left: left, top, right, bottom.
Text and buttons must stay clear of it; backgrounds go under it.

To try a screen by hand, run Vite in `app` and open `/?state=care-pause_main`: the arrows, Enter and Esc
do as in the game, `q` and `e` turn the tabs and `m` is the menu key.

## What it does not show

The mocks (`app/mocks`) answer with the recording and never play: a command only changes the setting of its name. Pictures
the game draws itself, such as the minimap and the partner's figure, are flat boxes.
