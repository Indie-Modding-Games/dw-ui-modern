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
    [...app.matchAll(/^import \{ ([\w, ]+) \} from "(\.\/screens\/[^"]+)";$/gm)].flatMap(
      ([, names, file]) => names.split(", ").map((name) => [name, file]),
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

/** The screens that a base draws itself, with the file of each one. */
export function ownScreensOf(base) {
  const folder = join(SOURCES, "skins", base, "screens");
  return new Map(
    filesUnder(folder)
      .filter((file) => /^[a-z_]+\.tsx$/.test(file))
      .map((file) => [basename(file, ".tsx"), join(folder, file)]),
  );
}

/** Each common sheet with the screens that bring it, by themselves or through their parts. */
export function sheetsOf() {
  const found = new Map(filesUnder(join(SOURCES, "styles")).map((sheet) => [sheet, []]));
  for (const [name, file] of screens()) {
    for (const brought of broughtBy(file)) found.get(basename(brought))?.push(name);
  }
  return found;
}

/** The sheets of the screens that a base draws itself, with the screen of each one. */
export const sheetsOfOwn = (base) =>
  filesUnder(join(SOURCES, "skins", base, "screens"))
    .filter((file) => file.endsWith(".css"))
    .map((sheet) => ({ sheet, screen: basename(sheet, ".css") }));

/** The sheets whose every screen a base draws itself without them, with those screens. */
export function unwornSheets(base) {
  const own = ownScreensOf(base);
  const brought = new Set([...own.values()].flatMap((file) => [...broughtBy(file)]));
  return new Map(
    [...sheetsOf()].filter(
      ([sheet, names]) =>
        names.length > 0 &&
        names.every((name) => own.has(name)) &&
        !brought.has(join(SOURCES, "styles", sheet)),
    ),
  );
}
