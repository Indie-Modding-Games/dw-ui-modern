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
prints. `content.py` gathers the texts and pictures the screens name, and the models that the simulator draws. All of it comes from the player's own content, so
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
Text and buttons must stay clear of it; backgrounds go under it. `SCALE=1.5` is the interface's size in the options.

`PAD=letters` (or `shapes`, `positions`) shows the buttons of a pad. `TEXTS=de` takes the texts of a language that
`content.py --language en,es,de` wrote. A screen of many large pictures, as the deck builder, needs `MODE=dom`, for the
browser's Orion cannot hold them all at once; `STILL=5` waits for slow ones.

To try a screen by hand, run Vite in `app` and open `/?state=care-pause_main`: the arrows, Enter and Esc
do as in the game, `q` and `e` turn the tabs and `m` is the menu key.

## What it does not show

The mocks (`app/mocks`) answer with the recording and never play: a command only changes the setting of its name. Pictures
the game draws itself, such as the minimap and the partner's figure, are flat boxes.

## A web page of the screens

`app/simulator` is a page of its own that shows the same screens without the game: a scene, a skin, a language, a kind of
controls and a size of the window, all of them in its address, which can be shared. The gear or `F2` opens its panel.

```sh
cd app
npm run simulator           # the page while working, with the player's own pictures when content.py gathered them
npm run simulator:build     # the page to publish, in build/simulator
npm run simulator:build:own # the same with the player's own pictures, in build/simulator-own; never publish it
npm run simulator:check     # opens every scene in both skins and languages, and tells what went wrong
```

Pictures that are free to share, as those of the calendar, are in `app/simulator/public/pictures` beside their license, and
show without the player's copy.

A scene is a moment of the game: a file that says what it is (`app/simulator/scenes/<group>/<scene>.ts`) and what the
game published then (`app/simulator/scenes/data`). To add one:

1. Record it in each language, and name its state in `app/simulator/scenes/list.yaml`.
2. Write its file in the folder of its group, and name it in that folder's `index.ts`.
3. Write the data and the texts again:

```sh
tools/simulator/scenes.py app/simulator/scenes/list.yaml <states in English> <states in Spanish>
tools/simulator/species.py --engine <dw-engine> --content <extracted content>
tools/simulator/texts.py --languages <dw-languages> --content <extracted content>
```

The texts are those of [dw-languages](https://github.com/Indie-Modding-Games/dw-languages) at the commit in `languages.ref`.
To add or correct one, change it there, see it here with `--draft`, and once it is merged put its commit in
`languages.ref`. `texts.py` writes the 27 languages for the simulator, and copies `orion.yaml`, the words that only these
windows say, to `packs/ui_modern/localization`, where the game reads them: never edit that copy.

A word is longer in some languages. `LANGUAGES=de,el,ru npm run simulator:check` opens every scene in those, and
`LANGUAGES=all` in all of them.

Only the commands of `simulation/moves.ts` do something. The bag (`simulation/bag.ts`) moves, sorts, uses and drops as the
game does, and the shop (`simulation/shop.ts`) sells and buys at its prices, until another scene is shown. The browser places the texts, so it is not
exact to the pixel; `shots.mjs` is for that. What the game draws itself, and the world, are drawings of ours.
`vite.simulator.config.ts` changes a few lines of Orion's DOM mode, and stops the build when they are no longer there.
