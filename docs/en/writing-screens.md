# Writing screens

A screen is a component in `app/src/screens`, listed in `SCREENS` (`App.tsx`) under its name in the engine's contract.
The host opens and closes it; `useActive()` says whether it is the screen that takes the input. A screen missing from the
list still counts as open for the game, and the host logs it once.

## Talking to the game

Everything comes from `app/src/contract`. The names and types are the contract's: `host.schema.json` is generated from
it, and `host.d.ts` from that, so a wrong name does not compile.

| Hook or call | What it does |
|---|---|
| `useSetting(name)` | A value the game publishes. A name with an index (`player.card.<n>.icon`) is one list. |
| `usePlaces(name)` | That list read by its places: `places.text("0.label")`, `places.on("1.known")`. |
| `useQuery(name)`, `useQueryWith(name, args)` | An answer, asked again when the game says it changed. |
| `useText(key, values)` | A text in the player's language. One that counts (`{days:day\|days}`) is filled by the game, which knows the plurals. |
| `usePrompt(action)` | The key or button of an action, on the device in use. |
| `send(name, value)`, `act(name, ...args)` | A command, or an action with arguments. |
| `useStep(listener)` | The menu steps Orion has no action for: tabs, menu. |
| `openScreen`, `closeScreen`, `cue` | Screens and menu sounds. |

Settings arrive in the frame they change. Queries and texts are answered before that frame is drawn, up to
six rounds of questions, so a new screen opens complete.

A query is asked again on `<module>.changed`, on the event of its own name and on the events given to it. The contract's
`source` tells which settings raise an event: `carer.changed` tells of the score and the bag, not of the prompt that
follows the player, so `CareHud` reads that one with `useSetting`.

## Focus and sounds

`useRows` keeps the focus of a page: it starts where it is told, and comes back to its entry when a window over it closes.
Orion moves it; `data-focus-wrap` on the box makes it go round. The host plays the sounds of moving, confirm and cancel,
so a screen only cues what it moves itself, such as its tabs.

## What renders again

The script runs without a JIT, so what a step of the cursor renders is most of its cost. Four habits keep it small:

- Read a value in the part that shows it. `Rack` reads nothing, so a step only renders the packs and the box of facts.
- A small part repeated many times (`Cut`, `MarketIcon`, `PriceTag`) is a `memo`.
- A list or an object made on each render goes through `useKept`, which keeps what did not change, so a `memo` sees it
  equal.
- Large pictures are read before the screen that shows them opens: name them in `EarlyPictures`. The
  others share the frames (`PictureQueue`), so a picture may show some frames after its screen.

## Small windows and phones

A window under 360 lines, or a larger interface in the options, leaves fewer dp than the design has. `contract/needs.ts`
says the least each screen is laid out for (960 x 720 for a menu without a line there) and `Fitted` draws it as much
smaller as it takes to be whole. A screen inside one asks `useRoom`, `useWindow` and `useInsets`, never `host.look`, so
its measures are those of the space it was given. What stands over the field has no need: it only keeps to its corner.

`useTouch` says that the player uses the buttons on the screen. The options, the map and the name have a layout for it,
with rows a finger can press and without hints of keys. `BesideTouch` moves a menu in the middle of a wide phone off the
buttons at the right.

## Skins

The interface has two skins, Retro (`pixel`) and Astra (`astra`), listed in `app/src/skins/skins.ts` with the name the
player reads and the value the game saves for each. A screen imports its sheet from `styles/` as always and the build
makes one table of it for each skin:

- `$name` in a sheet is the value the skin gives it in `skins/<skin>/tokens.json`: colours and fonts.
- `skins/<skin>/x.over.css` goes over `styles/x.css`, and `skins/<skin>/x.css` takes its place.
- What a sheet cannot say, such as the room of a text or how many rows show at once, is a `PerSkin` value read with
  `useSkin`. A component never asks which skin is on.
- A skin that wants another layout or other animations draws the screen itself in `skins/<skin>/screens/<name>.tsx`,
  listed in the `index.ts` there. What the screen knows and can do goes to `contract/screens/<name>.ts`, and both use it,
  so the logic is there a single time.

Anyone can make another as a folder of its own, over one of these two: [Making a skin](skins.md) says what it may rely on.
A change of a token, a picture, the name of a screen or `app/src/contract` is a change of that contract.

`tools/art/make_skin_frames.py` makes the frames and icons in `skins/<skin>/art`. Windows are nine-slice pictures in
`border-image`; `0 fill / 0` draws a picture over the whole box, so an icon can be another one in each skin. Letters of the
two fonts are all as wide, so `FitText` knows whether a text fits and draws it narrower when it does not.

## The card duel's tables

The rival's seat names the table, and the pack of the cards holds its pictures. A table with a scene in
`screens/duel/living/scenes` moves: `LivingTable` lays its pieces once and `Player` writes their places each frame, without
React. What happens in the duel reaches it through `answer` (`living/living.ts`), and a click through `touch`. A table
without a scene, or without the picture sheets the scene names, shows its still picture.

The two creatures are pictures the game draws (`side.<n>.figure`); with "Table creatures" on Still the scene's own painted
ones stay. `tools/living_tables.py <classic UI pack>` writes the scenes again after one changes there.

## CSS

One CSS pixel is one dp, 720 of them to the height of a 4:3 or wider window. Orion takes a subset of CSS and the build
names what it refuses. Some habits help:

- Widths include padding and border.
- A value that changes goes in `style`: a bar's width, a panel's opacity. A `transform` moves a box without a new layout.
- What hangs from a point of the field uses `useHang` (`screens/hud/over-field.ts`), which keeps it on whole pixels.
- An icon of a sheet is a `Sprite`; one of the packs, with the rect the game gives, is a `PackIcon`.
- Text is normal or bold. Another weight needs its font file in `vite.config.ts`.
- Chinese, Japanese and Korean share characters, each with its own forms: text in a language of its own takes the class
  `lettersOf(language)` gives (`parts/letters.ts`).
- What Orion cannot do yet is in [what we would ask of it](orion-requests.md).
