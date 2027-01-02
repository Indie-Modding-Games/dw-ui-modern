/**
 * The ways to a form that the game does not tell its interface: the item that turns a partner into it, and
 * what has to happen for the special ones. They are those of the original rules, by the id of the species;
 * docs/en/engine-requests.md asks the engine for them, and then this file goes away.
 */

/** By the item's number. It works on a partner one level below. */
const ITEMS: Readonly<Record<string, number>> = {
  grey: 71,
  mera: 72,
  bird: 73,
  cent: 74,
  mono: 75,
  dori: 76,
  tyra: 77,
  devi: 78,
  ogre: 79,
  leom: 80,
  ange: 81,
  bake: 82,
  boys: 83,
  aird: 84,
  coca: 85,
  unim: 86,
  kabu: 87,
  kuwa: 88,
  vegi: 89,
  igam: 90,
  sead: 91,
  hoee: 92,
  shel: 93,
  sira: 94,
  garu: 95,
  yuki: 96,
  moja: 97,
  nani: 98,
  mtgr: 99,
  skul: 100,
  andr: 101,
  mgdr: 102,
  mame: 103,
  mtma: 104,
  giro: 105,
  picc: 106,
  monz: 107,
  veda: 108,
  etem: 109,
  digi: 110,
  houo: 111,
  hkab: 112,
  mgsd: 113,
  weag: 114,
};

export type Deed = (typeof DEEDS)[number];
/** Each has its words in the texts of the skin. */
const DEEDS = ["aird", "igam", "mono", "kune", "sira", "nani", "veda", "nume", "scum"] as const;

const DIGITS = 4;

/** The key of the name of the item that turns a partner into a species, or undefined. */
export function itemFor(species: string): string | undefined {
  const item = ITEMS[species];
  return item === undefined ? undefined : `main.item_names.${String(item).padStart(DIGITS, "0")}`;
}

export const deedFor = (species: string): Deed | undefined =>
  DEEDS.find((deed) => deed === species);
