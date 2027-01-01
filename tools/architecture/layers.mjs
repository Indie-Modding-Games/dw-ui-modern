// Who may use whom (docs/en/architecture.md). A folder uses itself, `may`, and nothing else of this repository.
//
// The first layer whose folder a file is in is its own, so the narrow ones go before the wide ones.

const CONTRACT = "app/src/contract";
const SKINS = "app/src/skins";
const RECORDED = "app/mocks";

export const LAYERS = [
  // The product: what the game carries. It knows nothing of what is below.
  { folder: "app/src", may: ["app/host.schema.json"] },
  // They answer as the game would, and decide nothing.
  { folder: "app/mocks", may: [CONTRACT, "app/host.schema.json"] },
  // The simulator, from what knows least to what knows most.
  { folder: "app/simulator/vite", may: ["app/vite.shared.ts"] },
  { folder: "app/simulator/orion", may: [] },
  { folder: "app/simulator/content", may: [CONTRACT, RECORDED] },
  { folder: "app/simulator/stage", may: [CONTRACT, RECORDED] },
  {
    folder: "app/simulator/scenes",
    may: [CONTRACT, SKINS, RECORDED, "app/simulator/content", "app/simulator/stage"],
  },
  {
    folder: "app/simulator/view",
    may: [
      CONTRACT,
      SKINS,
      "app/simulator/content",
      "app/simulator/scenes",
      "app/simulator/stage/size.ts",
    ],
  },
  {
    folder: "app/simulator/simulation",
    may: [
      CONTRACT,
      SKINS,
      RECORDED,
      "app/host.schema.json",
      "app/simulator/content",
      "app/simulator/scenes",
      "app/simulator/stage",
      "app/simulator/view",
    ],
  },
  {
    folder: "app/simulator/panel",
    may: [
      CONTRACT,
      SKINS,
      "app/simulator/content",
      "app/simulator/scenes",
      "app/simulator/view",
      "app/simulator/simulation/viewer.ts",
    ],
  },
  // main.ts puts the pieces together.
  { folder: "app/simulator", may: ["app/src/main.tsx", RECORDED] },
  { folder: "app/skin-package", may: ["app/src/skins/ids.ts"] },
  // A skin only has the contract: `dw-ui/contract/...`.
  { folder: "skins", may: [CONTRACT] },
];
