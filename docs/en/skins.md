# Making a skin

A skin is a set of interfaces that keep to the game's contract. What is fixed is that contract: what the game says and
which commands it waits for. The rest is the skin's: where each thing stands, how it moves and what is drawn. It may draw
the screens that it wants itself and take the others from its base, with its colours, sheets and pictures over them. It takes Node 24, git and this repository; the game is not
compiled, and is not needed to work on the skin: the simulator shows the screens in a browser.

```sh
node tools/skin.mjs setup            # the first time
node tools/skin.mjs new ../my_skin   # starts one over Retro; add `astra` to start over Astra
node tools/skin.mjs dev ../my_skin   # the simulator, which follows every change
node tools/skin.mjs check ../my_skin # says what does not keep to this contract
node tools/skin.mjs test ../my_skin  # check, and every scene of the simulator; needs Chrome
node tools/skin.mjs build ../my_skin # check, and the folder the player installs
```

[`skins/example`](../../skins/example) is a small skin that touches each part. The folder of yours can be anywhere, in a
repository of its own.

## The folder

Only `skin.json` is needed. What the skin does not have is its base's.

| File | What it does |
| --- | --- |
| `skin.json` | Who it is and over what |
| `tokens.json` | The colours and fonts to change |
| `styles/x.over.css` | Rules that go over those of the sheet `x.css` |
| `styles/x.css` | Takes the place of the base's `x.css` whole |
| `art/x.png` | Takes the place of a picture of the base |
| `assets/x.png` | Takes the place of a picture that both bases share |
| `fonts/body.ttf`, `fonts/small.ttf` | Take the place of the two fonts |
| `screens/<name>.tsx` | Takes the place of a whole screen |

[What a skin can change](skin-reference.md) lists every token, sheet, picture and screen.

There are two ways to change a screen, and a skin may mix them:

- **Dress it**: tokens, sheets and pictures over the base's. It reaches every screen and follows the changes of this
  repository by itself, but each thing stays where the base puts it.
- **Draw it**: a [screen of your own](#a-screen-of-your-own), with its layout and its animations. What the base adds to
  that screen later has to be brought to yours.

### skin.json

```json
{
  "$schema": "../dw-ui-modern/app/skin-package/skin.schema.json",
  "contract": 1,
  "id": "my_skin",
  "name": "My skin",
  "version": "0.1.0",
  "author": "Me",
  "description": "What it looks like.",
  "base": "pixel"
}
```

- `id`: 2 to 32 lower-case letters, digits and `_`, a letter first. The game saves it, so it does not change afterwards.
- `name`: what the player reads in the options, up to 64 letters.
- `base`: `pixel` (Retro) or `astra`.
- `contract`: the number of this contract that the skin was made for.

## The rules

1. **Colours** are `#rrggbb` or `#rrggbbaa`. In a sheet, `$name` is the value of a token.
2. **A sheet has the name of one of the base's.** One of another name is worn by no screen.
3. **CSS is the part that Orion knows**, which is not all of the browser's. The build stops at what it does not know, with
   its line. One CSS pixel is one dp: 720 of them to the height of the window.
4. **A picture that replaces another has its size**, for the sheets and the code cut it by its pixels. A new picture can
   have any size: a sheet of `styles/` names it as `url("../art/mine.png")`.
5. **Every letter of a font is as wide**: 9/15 of the size in `body.ttf` and 7/13 in `small.ttf`. The screens count
   letters to know whether a text fits. The languages with letters that the font lacks take them from the game's fonts.
   Astra's own font has letters of several widths; a package's cannot.
6. **What the base does in code stays**: how many rows show at once or how long a text can be is not in the sheets. If a
   skin needs that, it replaces the screen.
7. **The pictures, fonts and names are yours or you may share them.** Do not put in the skin what you took out of a game.

## A screen of your own

`screens/<name>.tsx` has a component as its default export, without props. The game opens and closes it, and the
simulator too.

```tsx
import { send, useSetting, useStep } from "dw-ui/contract/game";
import { useText } from "dw-ui/contract/text";
import "./field_item_notice.css";

export default function FieldItemNotice() {
  const item = useText(useSetting("field_item_notice.item") ?? "");
  useStep((step) => {
    if (step === "confirm") send("field_item_notice_ok");
  });
  return <div className="my-notice">{item}</div>;
}
```

- **It does all that the base's does.** The game waits for the same commands: a notice that never sends its answer stops
  the game. Read the base's before, in `app/src/screens`; `SCREENS` in `app/src/App.tsx` says which it is.
- **What it reads and sends** comes from `dw-ui/contract/`. [Writing screens](writing-screens.md) explains each call, and
  `check` tells a wrong name.
- **The logic may be there already.** `dw-ui/contract/screens/<name>` knows what a screen does and draws nothing:
  `care_menu` gives the needs, their texts and how to tend them, and `partner_menu` the slots of the bag, what can be
  done with each and the filter by kind. `pause_menu/` has the options, what each does and `categories.ts`, which puts
  them by what they are about: an option that the game adds goes there. `new_game/` has the rules and the randomizer. In the
  others, the screen uses `useSetting`, `useQuery` and `send`.
- **Words of your own**, in a skin that travels apart, go through `useWords` of `dw-ui/contract/own-text`: a table by
  language, and the key of the game's text for the languages that it lacks. Those of Astra and of the base are in
  `orion.yaml` of dw-languages, in the 27 languages, and are read with `useText("orion.…")`: see
  [Texts](preview.md#a-web-page-of-the-screens).
- **Where it stands and the room it takes** are for it to say, beside the component. Left out, they are the base's:

  ```tsx
  import type { OwnScreen } from "dw-ui/contract/own-screen";

  export const place: OwnScreen["place"] = "picture"; // "middle", "side" or "picture"
  export const room = { width: 1000, height: 480 }; // the least it needs, in dp
  ```

- **It moves** with Orion's transitions and `@keyframes`, which move `opacity`, `transform` and the colours, or from code
  with `requestAnimationFrame`. When it closes, the game takes it away at once: there is no leaving animation.
- **A whole example** is Astra's care screen, `app/src/skins/astra/screens/care_menu.tsx`, beside the common one,
  `app/src/screens/care/CareMenu.tsx`: the same logic with another layout. Its `screens/partner_menu.tsx` opens
  one window for the bag and another for the partner.
- Its sheet stands beside it and takes `$name` too. Give its classes names of your own, for the sheets of every screen
  live together. Its other components have a name in capitals: `screens/MyBox.tsx`.
- It only uses `react` and `dw-ui/`: a skin has no packages of its own.

## What stays and what may change

| Part | Between versions of this repository |
| --- | --- |
| `skin.json`, the names of tokens, pictures and screens, the sizes of pictures, the width of letters, `dw-ui/contract/` | It stays. If one is taken away or changes, the number of the contract goes up |
| New tokens, pictures, sheets and screens | They may come at any time; the skin takes them from its base |
| The sheets and their classes | They may change with a screen. `check` warns of a class that is no longer there |
| `dw-ui/parts/`, `dw-ui/screens/` and the rest of the code | They may change without notice |

A skin is built with one version of this repository and carries all its code, so a change here never breaks one that is
already installed. To take the new screens, update the repository, and run `setup`, `test` and `build` again.

## Installing it

`build` leaves the skin in `build/skins/<id>`. The player copies that folder, or a `.zip` of it, to `ui/addons` in the data
of the game, and picks it in the options as another interface:

| System | Folder |
| --- | --- |
| Windows | `%APPDATA%\indie-modding-games\dwe\ui\addons` |
| Linux | `~/.local/share/indie-modding-games/dwe/ui/addons` |

The game must have this interface's backend, and be as new as the `orion.ref` of the repository that built the skin. An
older one may not know something in its sheets: it writes `unsupported property` in its log and shows nothing.

## What the simulator does not show

It has scenes of the most used moments, not of every screen, and its commands do not play. The browser draws the text and
the pictures, so there may be small differences. Before sharing a skin that replaces screens, try them in the game.

## When this contract changes

For whoever keeps this repository: `CONTRACT` is in `app/skin-package/manifest.ts`. Raise it, there and in
`app/skin-package/skin.schema.json`, when something of the first row above is taken away or changes, and say here what a skin must
do. After changing tokens, sheets, pictures or screens, run `node tools/skin.mjs reference`.
