import { fileURLToPath } from "node:url";

/** A path from app/, with `/` on Windows too. */
export const inApp = (path: string): string =>
  fileURLToPath(new URL(`../../${path}`, import.meta.url)).replaceAll("\\", "/");
