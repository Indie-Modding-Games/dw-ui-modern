import { setStyleSheet } from "@adoriona/orion-dom";
import type { SkinId } from "./ids";

interface StyleTable {
  version: number;
  rules: readonly unknown[];
  keyframes?: readonly unknown[];
}

/** What each skin draws a sheet with: one table, or the common one and what the skin lays over it. */
type Dress = Readonly<Record<SkinId, readonly StyleTable[]>>;

const wardrobe = new Map<string, Dress>();
/** None until the game says which: putting two on in a row would be the slowest part of the start. */
let worn: SkinId | undefined;

const joined = (tables: readonly StyleTable[]): StyleTable => ({
  version: tables[0]?.version ?? 0,
  rules: tables.flatMap(({ rules }) => rules),
  keyframes: tables.flatMap(({ keyframes = [] }) => keyframes),
});

/** Every imported sheet comes through here (skin-sheets.ts), so the order is the same in every skin. */
export function dress(sheet: string, tables: Dress): void {
  wardrobe.set(sheet, tables);
  if (worn) setStyleSheet(sheet, joined(tables[worn]));
}

export function wear(skin: SkinId): void {
  if (skin === worn) return;
  worn = skin;
  for (const [sheet, tables] of wardrobe) setStyleSheet(sheet, joined(tables[skin]));
}
