const PAGES = ["status", "tech", "items", "care", "traits"] as const;

export type PageName = (typeof PAGES)[number];

export const pagesOf = (traits: boolean): readonly PageName[] =>
  PAGES.filter((page) => page !== "traits" || traits);

const FIRST_ENTRY: Readonly<Partial<Record<PageName, string>>> = {
  tech: "tech-change",
  care: "care-praise",
};

export const slotEntry = (slot: number): string => `slot-${slot}`;

/** The entry a page starts on: its first one, or its tab when it has none. */
export const firstEntry = (page: PageName, firstSlot: number | undefined): string =>
  page === "items" && firstSlot !== undefined
    ? slotEntry(firstSlot)
    : (FIRST_ENTRY[page] ?? tabEntry(page));

export const LEAVE = "leave";

export const tabEntry = (page: PageName): string => `tab-${page}`;

const SIDES: Readonly<Record<string, number>> = { left: -1, right: 1 };

/** The page a step along the tabs opens; Back stands after the last one. */
export function pageBeside(
  pages: readonly PageName[],
  from: string,
  step: string,
): PageName | undefined {
  const at = [...pages.map(tabEntry), LEAVE].indexOf(from);
  const side = SIDES[step];
  return at < 0 || side === undefined ? undefined : pages[at + side];
}
