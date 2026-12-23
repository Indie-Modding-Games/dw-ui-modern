import react from "@vitejs/plugin-react";
import orion from "@adoriona/orion-vite";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  cacheDir: "../build/vite-cache",
  resolve: { preserveSymlinks: false },
  // The preview starts from what tools/preview keeps of the running game.
  publicDir: command === "serve" && "../build/preview",
  server: { fs: { allow: ["..", process.env.ORION_DIR ?? ".."] } },
  build: { outDir: "../packs/ui_modern/ui/addons/modern/app", emptyOutDir: true },
  plugins: [
    react(),
    orion({
      entry: "src/main.tsx",
      fonts: ["../build/fonts/noto_sans.ttf", "../build/fonts/noto_sans_bold.ttf"],
      host: "host.schema.json",
    }),
  ],
}));
