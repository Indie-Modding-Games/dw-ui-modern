import type { ReactNode } from "react";
import { PANEL, shop } from "./motion/shop";

/** All of a view but its cards, which move on their own. */
export function ViewPanel({ children }: { children: ReactNode }) {
  return (
    <div className="view-panel" ref={shop.poses.ref(PANEL)}>
      {children}
    </div>
  );
}
