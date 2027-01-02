# How the project is laid out

What is the product, what pretends to be the game, and what is the simulator. `node tools/architecture/check.mjs` holds
the folders to this page, and `tools/build-app.sh` runs it.

## The four parts

| Folder | What it is | In the game? |
| --- | --- | --- |
| `app/src` | **The product**: the screens, with Retro and Astra | Yes |
| `app/mocks` | **The mocks**: they answer what the game would, out of a recording, and decide nothing | No |
| `app/simulator` | **The simulator**: the scenes, the window, the panel, and what leads from one scene to another | No |
| `skins/` | **Skins of their own**: folders over Retro or Astra, which may be out of this repository | They are installed apart |

Beside them, `app/skin-package` is what lets a build wear a skin of its own, and `host/` is the C++ that runs the product in
the game.

```mermaid
flowchart BT
  simulator["app/simulator"] --> mocks["app/mocks"]
  simulator --> src["app/src"]
  mocks -->|contract| src
  skins["skins/"] -->|contract| src
```

An arrow is who uses whom. None leaves `app/src`: the product knows of no one else, so nothing here can change the game
by accident.

**Mock or simulator?** If it answers a question of a screen, it is a mock. If it chooses what is shown, it is the simulator:
`simulation/moves.ts` is, for it says that the menu key leads to the scene `pause`.

## Inside the simulator

Each folder has one concern and only uses those above it in this table.

| Folder | Its concern |
| --- | --- |
| `orion/` | What Orion's DOM mode lacks: the focus and its keys, the pictures that the game draws, faster rules |
| `content/` | Which languages and screens there are, and the texts that are published |
| `stage/` | The window: its size, its scale and what is behind |
| `scenes/` | The scenes: a file for each one, in the folder of its group |
| `view/` | What is on show (scene, skin, language...) and how the address says it |
| `simulation/` | Takes a view to the screens, through the mocks |
| `panel/` | The panel: a file for each control |

`main.ts` puts the pieces together and `vite/` builds the page. The panel, the address and the commands of the game only
know `Viewer` (`simulation/viewer.ts`): the view, and how to change it.

## Where to add things

| To add | Touch |
| --- | --- |
| A scene | Its file, its group's `index.ts`, `list.yaml` and its data ([how](preview.md#a-web-page-of-the-screens)) |
| A control of the panel | A file in `panel/controls` and its place in the `index.ts` there |
| Something that the address says | `View` and `FIRST` in `view/view.ts`, and `PARTS` in `view/address.ts`; the types ask for each |
| A command that leads to a scene | `MOVES` in `simulation/moves.ts` |
| Something that a skin can change | [The contract of a skin](skins.md#when-this-contract-changes) |
| A screen with a layout of its own in Retro or Astra | Its file in `app/src/skins/<skin>/screens`, its place in the `index.ts` there, and its logic in `app/src/contract/screens` ([how](writing-screens.md#skins)) |
| A folder, or a use of another | `tools/architecture/layers.mjs` and this page |

## What the check looks at

- Each folder only uses those that `tools/architecture/layers.mjs` lets it.
- No circles between the files of `app/simulator` and `app/skin-package`.
- Each scene has its file, its name in `list.yaml` and its data.

The types hold the rest: a scene that leads back to one that is not there does not compile.

## Why it is this way

The decisions are written down as [decision records](https://github.com/Indie-Modding-Games/dw-engine-docs/blob/main/docs/adr/index.md) in dw-engine-docs, where every part of the project
shares them: what the problem was, what was decided and what was ruled out. One that changes how this repository is laid
out, what a skin may do or where something comes from takes a record of its own.
