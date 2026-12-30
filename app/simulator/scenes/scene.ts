import type { ScreenName } from "../../src/contract/names";
import type { SkinId } from "../../src/skins/ids";
import type { Language } from "../content/languages";
import type { Backdrop } from "../stage/backdrops";
import type { Changes } from "./read";

type Name = Readonly<Record<Language, string>>;

/** A moment of the game: what a file of a group's folder says of it. What the game published then is in data. */
export interface Entry {
  id: string;
  name: Name;
  /** Its screens, the one with the input last. */
  open: readonly ScreenName[];
  backdrop: Backdrop;
  /** The keys that lead to its page, once its screens are open. */
  keys?: Readonly<Record<SkinId, readonly string[]>>;
  /** What it has besides what was recorded. */
  own?: Changes;
  /** The scene where closing its last screen leads. */
  back?: string;
}

export interface EntryGroup {
  id: string;
  name: Name;
  scenes: readonly Entry[];
}

/** They keep the names that they are given, which make the types of the catalog. */
export const scene = <const Given extends Entry>(given: Given): Given => given;
export const group = <const Given extends EntryGroup>(given: Given): Given => given;
