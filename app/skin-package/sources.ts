import { fileURLToPath } from "node:url";
import { normalizePath } from "vite";

/** The folder of the screens, with `/` on Windows too, as Vite writes the files that import another. */
export const SOURCES = normalizePath(fileURLToPath(new URL("../src", import.meta.url)));
