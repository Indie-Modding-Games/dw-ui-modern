import { setStyleSheet } from "@adoriona/orion-dom";
import { SKIN_IDS, type SkinId } from "./ids";

interface StyleTable {
  version: number;
  rules: readonly unknown[];
  keyframes?: readonly unknown[];
}

/** What each skin draws a sheet with: one table, or the common one and what the skin lays over it. */
type Dress = Readonly<Record<SkinId, readonly StyleTable[]>>;

const wardrobe = new Map<string, Dress>();
let worn: SkinId = SKIN_IDS[0];

const joined = (tables: readonly StyleTable[]): StyleTable => ({
  version: tables[0]?.version ?? 0,
  rules: tables.flatMap(({ rules }) => rules),
  keyframes: tables.flatMap(({ keyframes = [] }) => keyframes),
});

/** Every imported sheet comes through here (skin-sheets.ts), so the order is the same in every skin. */
export function dress(sheet: string, tables: Dress): void {
  wardrobe.set(sheet, tables);
  setStyleSheet(sheet, joined(tables[worn]));
}

export function wear(skin: SkinId): void {
  if (skin === worn) return;
  worn = skin;
  for (const [sheet, tables] of wardrobe) setStyleSheet(sheet, joined(tables[skin]));
}
