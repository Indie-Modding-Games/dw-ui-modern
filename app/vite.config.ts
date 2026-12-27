import react from "@vitejs/plugin-react";
import orion from "@adoriona/orion-vite";
import { defineConfig, type Plugin } from "vite";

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

export default defineConfig(({ command }) => ({
  cacheDir: "../build/vite-cache",
  resolve: { preserveSymlinks: false },
  // The preview starts from what tools/preview keeps of the running game.
  publicDir: command === "serve" && "../build/preview",
  server: { fs: { allow: ["..", process.env.ORION_DIR ?? ".."] } },
  build: { outDir: "../packs/ui_modern/ui/addons/modern/app", emptyOutDir: true },
  plugins: [
    domWithoutFocus,
    react(),
    orion({
      entry: "src/main.tsx",
      fonts: ["../build/fonts/noto_sans.ttf", "../build/fonts/noto_sans_bold.ttf"],
      host: "host.schema.json",
    }),
    keptPictures,
  ],
}));
