import type { RefObject } from "react";
import type { Rows } from "../../parts/use-rows";
import type { Asks } from "./use-asks";

export interface PageProps {
  rows: Rows;
  asks: Asks;
  /** Where the page says which of its controls the focus goes to as it comes in. */
  entry: RefObject<() => string>;
}

/** How wide a page is, in dp. */
export const PAGE = 876;
