// Reads skin.json, which says who a skin is and over what (docs/en/skins.md).
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { normalizePath } from "vite";
import { SKIN_IDS, type SkinId } from "../src/skins/ids.ts";

/** What a skin may rely on. It goes up when a skin that was right may stop being so. */
export const CONTRACT = 1;

const ID = /^[a-z][a-z0-9_]{1,31}$/;
const VERSION = /^\d+\.\d+\.\d+$/;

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
