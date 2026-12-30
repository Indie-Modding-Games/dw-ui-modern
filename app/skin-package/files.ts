import { existsSync, readdirSync } from "node:fs";
import type { SkinPackage } from "./manifest.ts";
import { SOURCES } from "./sources.ts";

/** The package's file for one of the repository when it has it, in `art/` or `assets/`. */
export function ownFile(skin: SkinPackage, file: string): string | undefined {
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

/** The names of the screens that the package draws itself: `screens/<name>.tsx`. */
export function ownScreens({ folder }: SkinPackage): string[] {
  if (!existsSync(`${folder}/screens`)) return [];
  return readdirSync(`${folder}/screens`)
    .filter((file) => /^[a-z_]+\.tsx$/.test(file))
    .map((file) => file.slice(0, -".tsx".length));
}
