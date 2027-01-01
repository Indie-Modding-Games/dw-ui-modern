import type { Plugin } from "vite";

/** The page draws in the browser's DOM. Orion's preview asks for its WASM core even so, which takes Rust to build. */
const withoutWasm: Plugin = {
  name: "without-wasm",
  enforce: "pre",
  resolveId: (source) => (source.endsWith("/wasm/orion_wasm.js") ? "\0no-wasm" : undefined),
  load: (id) =>
    id === "\0no-wasm" ? "export default async () => {}; export class OrionPreview {}" : undefined,
};

/**
 * The calls to orion/bridge.ts, written into Orion's DOM mode, which knows neither the focus, nor what is disabled,
 * nor the pictures that the game draws.
 */
const DOM_EDITS: readonly (readonly [file: string, before: string, after: string])[] = [
  [
    "/dom/op-handlers.ts",
    "new Map<string, Handler>([",
    '$&["f", ({ tree }, op) => (globalThis as any).__simulatorFocus((tree as any).nodeOf(op[1]))],',
  ],
  [
    "/dom/restyle.ts",
    "matchingRules(input.rules,",
    "matchingRules((globalThis as any).__simulatorRules(input.rules, element) as typeof input.rules,",
  ],
  // A button of the browser is only as wide as what it has; Orion's is a box like any other.
  [
    "/dom/mirror-tree.ts",
    "document.createElement(tag)",
    '(tag === "button" ? Object.assign(document.createElement("div"), { tabIndex: 0 }) : $&)',
  ],
  ["/dom/mirror-tree.ts", "get size()", "nodeOf(id: number) { return this.#nodes.get(id); } $&"],
  [
    "/dom/mirror-tree.ts",
    "if (!mirrored(node, name)) return;",
    'if (name === "disabled") node.toggleAttribute("data-disabled", value !== null); $&',
  ],
  [
    "/dom/mirror-tree.ts",
    "else node.setAttribute(name, value);",
    'else node.setAttribute(name, name === "src" ? (globalThis as any).__simulatorPicture(value) : value);',
  ],
];

/** Stops the build when Orion no longer has a line that it changes. */
const domEdits: Plugin = {
  name: "dom-edits",
  enforce: "pre",
  transform(code, id) {
    const edits = DOM_EDITS.filter(([file]) => id.endsWith(`/orion-preview/src${file}`));
    if (edits.length === 0) return undefined;
    return edits.reduce((text, [file, before, after]) => {
      if (!text.includes(before)) throw new Error(`${file} of Orion has changed: ${before}`);
      return text.replace(before, after);
    }, code);
  },
};

export const orionDom: readonly Plugin[] = [withoutWasm, domEdits];
