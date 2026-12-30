import { dirname, isAbsolute, resolve } from "node:path";
import { normalizePath, type Plugin } from "vite";
import { SKIN } from "./active.ts";
import { ownFile } from "./files.ts";
import type { SkinPackage } from "./manifest.ts";
import { GENERATED } from "./modules.ts";
import { SOURCES } from "./sources.ts";

/** How a file of a skin names what this repository offers it: `dw-ui/contract/game`. */
const OFFERED = "dw-ui/";

/** Puts the package's files where the screens ask for those of its base. */
function dressing(skin: SkinPackage): Plugin {
  return {
    name: "skin-package",
    enforce: "pre",
    config: () => ({ server: { fs: { allow: [skin.folder] } } }),
    resolveId(source, importer, options) {
      if (!importer) return undefined;
      const from = normalizePath(importer);
      const isOwn = from.startsWith(`${skin.folder}/`);
      if (isOwn && source.startsWith(OFFERED)) {
        const offered = `${SOURCES}/${source.slice(OFFERED.length)}`;
        return this.resolve(offered, `${SOURCES}/main.tsx`, options);
      }
      const isFile = source.startsWith(".") || isAbsolute(source);
      // The packages are those of this repository: the skin's folder has none.
      if (!isFile) {
        return isOwn ? this.resolve(source, `${SOURCES}/main.tsx`, options) : undefined;
      }
      const [file = "", query] = normalizePath(resolve(dirname(from), source)).split("?");
      const module = file.replace(/\.ts$/, "");
      // The one in its place may ask for the one that it replaces.
      const generated = GENERATED.find((each) => each.module === module && each.id !== from);
      if (generated) return generated.id;
      const own = ownFile(skin, file);
      return own && query ? `${own}?${query}` : own;
    },
    load(id) {
      return GENERATED.find((each) => each.id === id)?.codeOf(skin);
    },
    // A new file takes the place of one of the base, so all is asked for again.
    configureServer(server) {
      server.watcher.add(skin.folder);
      server.watcher.on("all", (_, file) => {
        if (!normalizePath(file).startsWith(`${skin.folder}/`)) return;
        for (const { moduleGraph } of Object.values(server.environments))
          moduleGraph.invalidateAll();
        server.ws.send({ type: "full-reload" });
      });
    },
  };
}

export const skinPackage: Plugin[] = SKIN ? [dressing(SKIN)] : [];
