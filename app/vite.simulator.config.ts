// The simulator: the same screens on a static page, with app/simulator in the game's place.
import react from "@vitejs/plugin-react";
import orion from "@adoriona/orion-vite";
import { existsSync } from "node:fs";
import { defineConfig } from "vite";
import { OWN, simulatorContent } from "./simulator/vite/content.ts";
import { orionDom } from "./simulator/vite/orion-dom.ts";
import { page, PAGE } from "./simulator/vite/page.ts";
import { inApp } from "./simulator/vite/paths.ts";
import { SKIN } from "./skin-package/active.ts";
import { skinPackage } from "./skin-package/plugin.ts";
import { skinSheets, withTokens } from "./skin-sheets.ts";
import { FONTS } from "./vite.shared.ts";

export default defineConfig(({ command, mode }) => {
  const own = existsSync(inApp(OWN)) && (command === "serve" || mode === "own");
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
      page.served,
      ...orionDom,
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
      simulatorContent(own),
      page.built,
    ],
  };
});
