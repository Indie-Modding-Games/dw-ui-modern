import react from "@vitejs/plugin-react";
import orion from "@adoriona/orion-vite";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import gameFonts from "./game-fonts.json" with { type: "json" };
import { SKIN } from "./skin-package/active.ts";
import { skinPackage } from "./skin-package/plugin.ts";
import { skinSheets, withTokens } from "./skin-sheets.ts";
import { FONTS } from "./vite.shared.ts";

/** Orion's DOM mode knows no focus and stops at the first one; without it the screen shows, with nothing chosen. */
const domWithoutFocus: Plugin = {
  name: "dom-without-focus",
  apply: "serve",
  enforce: "pre",
  transform: (code, id) =>
    id.endsWith("/dom/op-handlers.ts")
      ? code.replace("new Map<string, Handler>([", '$&["f", () => undefined],')
      : undefined,
};

/** The preview's renderer takes no larger picture than this; the game does. */
const smallerPictures: Plugin = {
  name: "smaller-pictures",
  apply: "serve",
  enforce: "pre",
  transform: (code, id) =>
    id.endsWith("/orion-preview/src/images.ts")
      ? code
          .replace(
            "new OffscreenCanvas(bitmap.width, bitmap.height)",
            "new OffscreenCanvas(...[bitmap.width, bitmap.height].map((side) =>" +
              " side * Math.min(1, 2046 / Math.max(bitmap.width, bitmap.height))))",
          )
          .replace("(bitmap, 0, 0)", "(bitmap, 0, 0, canvas.width, canvas.height)")
          .replace("(0, 0, bitmap.width, bitmap.height)", "(0, 0, canvas.width, canvas.height)")
      : undefined,
};

/** A pack made for release turns every PNG into a texture, which Orion cannot read; the host gives the name back. */
const keptPictures: Plugin = {
  name: "kept-pictures",
  apply: "build",
  enforce: "post",
  generateBundle(_, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type !== "asset" || !file.fileName.endsWith(".png")) continue;
      const { fileName, source } = file;
      delete bundle[fileName];
      this.emitFile({ type: "asset", fileName: fileName.replace(/png$/, "picture"), source });
    }
  },
};

/** The fonts that the game's packs keep: the host adds each one when its language is chosen. */
const lentFonts: Plugin = {
  name: "lent-fonts",
  apply: "build",
  enforce: "post",
  generateBundle() {
    const source = JSON.stringify(gameFonts);
    this.emitFile({ type: "asset", fileName: "game_fonts.json", source });
  },
};

/** The whole fonts in the preview, as far as content.py found them. */
const previewFonts = gameFonts
  .map(({ id, family, weight }) => ({ file: `../build/preview/${id}.otf`, family, weight }))
  .filter(({ file }) => existsSync(fileURLToPath(new URL(file, import.meta.url))));

/** A skin of its own is a pack of its own (tools/skin.mjs). */
const OUT = SKIN ? `../build/skins/${SKIN.id}/app` : "../packs/ui_modern/ui/addons/modern/app";

export default defineConfig(({ command }) => ({
  cacheDir: "../build/vite-cache",
  resolve: { preserveSymlinks: false },
  // The preview starts from what tools/preview keeps of the running game.
  publicDir: command === "serve" && "../build/preview",
  server: { fs: { allow: ["..", process.env.ORION_DIR ?? ".."] } },
  // simulator.html is of the simulator, which has its own configuration.
  optimizeDeps: { entries: [] },
  build: { outDir: OUT, emptyOutDir: true },
  plugins: [
    domWithoutFocus,
    smallerPictures,
    react(),
    ...skinPackage,
    skinSheets,
    orion({
      entry: "src/main.tsx",
      fonts: [...FONTS, ...(command === "serve" ? previewFonts : [])],
      host: "host.schema.json",
      rewriteCss: withTokens,
    }),
    keptPictures,
    lentFonts,
  ],
}));
