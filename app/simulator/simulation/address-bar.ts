import { addressOf } from "../view/address";
import type { Viewer } from "./viewer";

/** Keeps the page's address as that of what it shows, to share it. */
export function followAddress(viewer: Viewer): void {
  const first = viewer.view;
  viewer.follow((view) => {
    if (view !== first) history.replaceState(null, "", addressOf(view) || location.pathname);
  });
}
