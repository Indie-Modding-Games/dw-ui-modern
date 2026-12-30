import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path/posix";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url)).replaceAll("\\", "/");

const IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*"([^"]+)"/g;
/** How a skin names what this repository offers it. */
const OFFERED = /^dw-ui\//;
const ENDINGS = ["", ".ts", ".tsx", ".d.ts", "/index.ts"];

const isFile = (path) => existsSync(ROOT + path) && statSync(ROOT + path).isFile();

/** The files of a folder with code in them, by their path in the repository. */
export function codeIn(folder) {
  return readdirSync(ROOT + folder, { recursive: true })
    .map((file) => `${folder}/${file.replaceAll("\\", "/")}`)
    .filter((file) => /\.tsx?$/.test(file) && isFile(file));
}

/** The files of this repository that a file imports. Packages are left out. */
export function importsOf(file) {
  const names = [...readFileSync(ROOT + file, "utf8").matchAll(IMPORT)].map(([, name]) => name);
  return names.flatMap((name) => {
    const [path] = name.split("?");
    const base = OFFERED.test(path)
      ? path.replace(OFFERED, "app/src/")
      : path.startsWith(".") && normalize(join(dirname(file), path));
    if (!base) return [];
    return [ENDINGS.map((ending) => base + ending).find(isFile) ?? base];
  });
}
