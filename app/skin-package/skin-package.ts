// A skin of its own, in a folder outside app/src (docs/en/skins.md): DW_SKIN names it, and it stands in for its base.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizePath, type Plugin } from "vite";
import { SKIN_IDS, type SkinId } from "../src/skins/ids.ts";

/** What a skin may rely on. It goes up when a skin that was right may stop being so. */
export const CONTRACT = 1;

/** With `/` on Windows too, as Vite writes the files that import another. */
const SOURCES = normalizePath(fileURLToPath(new URL("../src", import.meta.url)));
const ID = /^[a-z][a-z0-9_]{1,31}$/;
const VERSION = /^\d+\.\d+\.\d+$/;
/** How a file of a skin names what this repository offers it: `dw-ui/contract/game`. */
const OFFERED = "dw-ui/";
const SKINS_MODULE = `${SOURCES}/skins/skins`;
const SCREENS_MODULE = `${SOURCES}/skins/own-screens`;
const SKINS_CODE = "\0skin-package:skins";
const SCREENS_CODE = "\0skin-package:screens";

export interface SkinPackage {
  folder: string;
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  base: SkinId;
}

type Json = Readonly<Record<string, unknown>>;

export function readJson(file: string): Json {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`${file}: ${(error as Error).message}`);
  }
}

/** The skin in a folder, or an error that says all that its skin.json has wrong. */
export function readSkin(path: string): SkinPackage {
  const folder = normalizePath(resolve(path));
  const file = `${folder}/skin.json`;
  if (!existsSync(file)) throw new Error(`${folder} has no skin.json`);
  const { id, name, version, author = "", description = "", base, contract } = readJson(file);
  const wrong = [
    contract !== CONTRACT && `contract is ${contract}, and this repository has ${CONTRACT}`,
    !ID.test(String(id)) && "id takes 2 to 32 lower-case letters, digits and _, a letter first",
    ["modern", ...SKIN_IDS].includes(String(id)) && `id ${id} is of a skin that is already there`,
    (typeof name !== "string" || !name.trim() || name.length > 64) && "name takes 1 to 64 letters",
    !VERSION.test(String(version)) && "version is three numbers: 0.1.0",
    !SKIN_IDS.some((known) => known === base) && `base is one of ${SKIN_IDS.join(", ")}`,
  ].filter(Boolean);
  if (wrong.length) throw new Error(`${file}:\n  ${wrong.join("\n  ")}`);
  return { folder, id, name, version, author, description, base } as SkinPackage;
}

export const SKIN = process.env.DW_SKIN ? readSkin(process.env.DW_SKIN) : undefined;

/** The skins that this build has: the two of the game, or the base that the package dresses. */
export const BUILT_SKINS: readonly SkinId[] = SKIN ? [SKIN.base] : SKIN_IDS;

/** The package's file for one of the repository when it has it, in `art/` or `assets/`. */
function ownFile(skin: SkinPackage, file: string): string | undefined {
  const places = [
    [`${SOURCES}/skins/${skin.base}/art/`, "art"],
    [`${SOURCES}/assets/`, "assets"],
  ] as const;
  for (const [folder, own] of places) {
    if (!file.startsWith(folder)) continue;
    const found = `${skin.folder}/${own}/${file.slice(folder.length)}`;
    if (existsSync(found)) return found;
  }
  // A sheet of the package may name a picture that only its base has.
  if (!file.startsWith(`${skin.folder}/art/`) || existsSync(file)) return undefined;
  return `${SOURCES}/skins/${skin.base}/${file.slice(skin.folder.length + 1)}`;
}

/** The package's `fonts/body.ttf` or `small.ttf`, or the one given. */
export function fontFile(own: "body" | "small", otherwise: string): string {
  const file = SKIN && `${SKIN.folder}/fonts/${own}.ttf`;
  return file && existsSync(file) ? file : otherwise;
}

/** The names of the screens that the package draws itself: `screens/<name>.tsx`. */
export function ownScreens({ folder }: SkinPackage): string[] {
  if (!existsSync(`${folder}/screens`)) return [];
  return readdirSync(`${folder}/screens`)
    .filter((file) => /^[a-z_]+\.tsx$/.test(file))
    .map((file) => file.slice(0, -".tsx".length));
}

const skinsCode = ({ base, name }: SkinPackage): string =>
  [
    `import { SKINS as THOSE } from ${JSON.stringify(`${SKINS_MODULE}.ts`)};`,
    `const SKIN = { ...THOSE.find(({ id }) => id === "${base}"), name: ${JSON.stringify(name)} };`,
    "export const SKINS = [SKIN];",
    "export const skinOf = () => SKIN;",
  ].join("\n");

function screensCode(skin: SkinPackage): string {
  const names = ownScreens(skin);
  const imports = names.map(
    (name) =>
      `import { default as ${name} } from ${JSON.stringify(`${skin.folder}/screens/${name}.tsx`)};`,
  );
  return [...imports, `export const OWN_SCREENS = { ${names.join(", ")} };`].join("\n");
}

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
      if (from !== SKINS_CODE && module === SKINS_MODULE) return SKINS_CODE;
      if (module === SCREENS_MODULE) return SCREENS_CODE;
      const own = ownFile(skin, file);
      return own && query ? `${own}?${query}` : own;
    },
    load(id) {
      if (id === SKINS_CODE) return skinsCode(skin);
      if (id === SCREENS_CODE) return screensCode(skin);
      return undefined;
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
