// The web simulator: the same screens on a static page, with app/simulator in the game's place.
import react from "@vitejs/plugin-react";
import orion from "@adoriona/orion-vite";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { SKIN, skinPackage } from "./skin-package/skin-package.ts";
import { skinSheets, withTokens } from "./skin-sheets.ts";
import { FONTS } from "./vite.shared.ts";

/** Not index.html, which would take the place of the page of Orion's preview. */
const PAGE = "simulator.html";
const INDEX = "index.html";
/** The player's own pictures, which tools/preview/content.py gathers. They are never in the page that is published. */
const OWN = "../build/preview";
const CONTENT = "virtual:simulator-content";

const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

function filesOf(folder: string): string[] {
  if (!existsSync(here(folder))) return [];
  return readdirSync(here(folder), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/"));
}

/** Tells the page its fonts and which of the player's pictures it may ask for. */
function webContent(own: boolean): Plugin {
  const root = here(`${OWN}/`).replaceAll("\\", "/");
  return {
    name: "web-content",
    resolveId: (source) => (source === CONTENT ? `\0${CONTENT}` : undefined),
    load(id) {
      if (id !== `\0${CONTENT}`) return undefined;
      const files = own ? filesOf(`${OWN}/pictures`) : [];
      const fonts = FONTS.map(
        ({ family, weight }, at) => `{ url: font${at}, family: "${family}", weight: ${weight} }`,
      );
      return [
        ...FONTS.map(
          ({ file }, at) => `import font${at} from ${JSON.stringify(`${here(file)}?url`)};`,
        ),
        `export const fonts = [${fonts.join(", ")}];`,
        `export const pictures = new Set(${JSON.stringify(files.map((file) => file.slice(root.length)))});`,
      ].join("\n");
    },
  };
}

/** Orion's plugin builds one script for the game and serves a page of its own; here it is a page. */
const webPage: Plugin = {
  name: "web-page",
  config: (config) => {
    delete config.build?.lib;
  },
  // The page has its last form once Vite's own plugins are done.
  enforce: "post",
  generateBundle(_, bundle) {
    bundle[PAGE]!.fileName = INDEX;
    for (const name of Object.keys(bundle)) {
      if (name === "orion.json" || name.startsWith("fonts/")) delete bundle[name];
    }
  },
};

const servedPage: Plugin = {
  name: "served-page",
  enforce: "pre",
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const url = request.url ?? "/";
      if (!["/", `/${INDEX}`].includes(url.split("?")[0]!)) return next();
      response.setHeader("Content-Type", "text/html");
      response.end(await server.transformIndexHtml(url, readFileSync(here(PAGE), "utf8")));
    });
  },
};

/** The page draws in the browser's DOM. Orion's preview asks for its WASM core even so, which takes Rust to build. */
const withoutWasm: Plugin = {
  name: "without-wasm",
  enforce: "pre",
  resolveId: (source) => (source.endsWith("/wasm/orion_wasm.js") ? "\0no-wasm" : undefined),
  load: (id) =>
    id === "\0no-wasm" ? "export default async () => {}; export class OrionPreview {}" : undefined,
};

/**
 * What web/focus.ts, web/pictures.ts and web/rules.ts need of Orion's DOM mode, which knows neither the focus,
 * nor what is disabled, nor the pictures that the game draws.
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

export default defineConfig(({ command, mode }) => {
  const own = existsSync(here(OWN)) && (command === "serve" || mode === "own");
  return {
    base: "./",
    // Vite locks it, and a skin is built and tested while its page and others are open.
    cacheDir: `../build/vite-cache-simulator/${SKIN?.id ?? "own"}-${command}`,
    publicDir: own ? OWN : "simulator/public",
    server: { fs: { allow: ["..", process.env.ORION_DIR ?? ".."] } },
    build: {
      outDir: `../build/simulator${SKIN ? `-${SKIN.id}` : ""}${own ? "-own" : ""}`,
      emptyOutDir: true,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 4096,
      rolldownOptions: { input: PAGE },
    },
    plugins: [
      servedPage,
      withoutWasm,
      domEdits,
      react(),
      ...skinPackage,
      skinSheets,
      orion({
        entry: "src/main.tsx",
        fonts: FONTS,
        host: "host.schema.json",
        rewriteCss: withTokens,
        preview: "dom",
      }),
      webContent(own),
      webPage,
    ],
  };
});
