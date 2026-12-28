export type PageName = "status" | "tech" | "items" | "traits";

export const slotEntry = (slot: number): string => `slot-${slot}`;

export const LEAVE = "leave";

export const tabEntry = (page: PageName): string => `tab-${page}`;

const SIDES: Readonly<Record<string, number>> = { left: -1, right: 1 };

/** The page a step to a side opens; the bag stands alone. */
export function pageBeside(
  pages: readonly PageName[],
  page: PageName,
  step: string,
): PageName | undefined {
  const at = pages.indexOf(page);
  const side = SIDES[step];
  return at < 0 || side === undefined ? undefined : pages[at + side];
}
