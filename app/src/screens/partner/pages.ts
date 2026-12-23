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
    : (FIRST_ENTRY[page] ?? `tab-${page}`);
