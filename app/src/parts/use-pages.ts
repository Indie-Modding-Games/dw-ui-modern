import { useState } from "react";

export interface Pages {
  page: number;
  pages: number;
  /** The items of the page, by their number in the whole list. */
  items: readonly number[];
  show: (page: number) => void;
  /** Goes round from the last page to the first. */
  turn: (step: number) => void;
}

/** A list too long for one page. */
export function usePages(count: number, size: number, start = 0): Pages {
  const [wanted, show] = useState(start);
  const pages = Math.max(1, Math.ceil(count / size));
  const page = Math.min(wanted, pages - 1);
  const first = page * size;
  const items = Array.from({ length: Math.min(size, count - first) }, (_, at) => first + at);
  return { page, pages, items, show, turn: (step) => show((page + step + pages) % pages) };
}

/** What left and right do on a list with pages. */
export function pageStep(step: string): number {
  if (step === "left") return -1;
  return step === "right" ? 1 : 0;
}
