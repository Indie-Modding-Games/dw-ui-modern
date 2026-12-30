// What the tools of the skins read of this repository and of a skin.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const APP = join(ROOT, "app");
export const SOURCES = join(APP, "src");
export const BUILD = join(ROOT, "build");

export const read = (file) => readFileSync(file, "utf8");
export const json = (file) => JSON.parse(read(file));
const slashed = (path) => path.replaceAll("\\", "/");

/** The files under a folder, by their names from it; none when it is not there. */
export function filesUnder(folder) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => slashed(relative(folder, join(entry.parentPath, entry.name))))
    .sort();
}

/** The width and the height of a PNG. */
export function sizeOf(file) {
  const bytes = readFileSync(file);
  if (bytes.toString("latin1", 1, 4) !== "PNG") return undefined;
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

/** The screens of App.tsx: the name of each one in the game's contract and the file that draws it. */
export function screens() {
  const app = read(join(SOURCES, "App.tsx"));
  const files = new Map(
    [...app.matchAll(/^import \{ (\w+) \} from "(\.\/screens\/[^"]+)";$/gm)].map(
      ([, name, file]) => [name, file],
    ),
  );
  const list = app.slice(
    app.indexOf("const SCREENS"),
    app.indexOf("];", app.indexOf("const SCREENS")),
  );
  return new Map(
    [...list.matchAll(/\["(\w+)", (\w+)\]/g)].map(([, name, component]) => [
      name,
      join(SOURCES, `${files.get(component)?.replace(/\.tsx$/, "")}.tsx`),
    ]),
  );
}

const IMPORT = /(?:from|import) "(\.[^"]+)"/g;

/** The sheets and the pictures that a file brings, by itself or through others. */
export function broughtBy(file, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  if (!/\.tsx?$/.test(file)) return seen;
  for (const [, path] of read(file).matchAll(IMPORT)) {
    const found = ["", ".ts", ".tsx"].map((type) => resolve(dirname(file), path) + type);
    const next = found.find((name) => /\.\w+$/.test(basename(name)) && existsSync(name));
    if (next) broughtBy(next, seen);
  }
  return seen;
}
