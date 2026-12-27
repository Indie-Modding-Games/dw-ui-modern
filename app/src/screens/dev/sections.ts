import type { ListName } from "./lists";

export type SectionName = "quick" | "time" | ListName | "partner" | "settings";

export interface NavEntry {
  id: SectionName | "save" | "close";
  text: string;
  icon: string;
  /** Whether its icon is of the online pages, not of the map. */
  online?: boolean;
}

export const SECTIONS: readonly NavEntry[] = [
  { id: "quick", text: "dev_menu.section.quick", icon: "legend" },
  { id: "time", text: "dev_menu.section.time", icon: "sun" },
  { id: "items", text: "dev_menu.section.items", icon: "shop" },
  { id: "partner", text: "partner_menu.nav.partner", icon: "swords", online: true },
  { id: "species", text: "dev_menu.evolve", icon: "egg", online: true },
  { id: "maps", text: "dev_menu.section.maps", icon: "flag" },
  { id: "settings", text: "dev_menu.section.settings", icon: "filters" },
];
export const SAVE: NavEntry = { id: "save", text: "dev_menu.save", icon: "save" };
export const CLOSE: NavEntry = { id: "close", text: "dev_menu.close", icon: "close" };

const LIST_NAMES: readonly string[] = ["items", "species", "maps"];
export const isList = (name: string): name is ListName => LIST_NAMES.includes(name);
export const isSection = (name: string): name is SectionName =>
  SECTIONS.some(({ id }) => id === name);

const NAV = "nav-";
export const navId = (name: string): string => NAV + name;
export const navOf = (id: string): string => (id.startsWith(NAV) ? id.slice(NAV.length) : "");
