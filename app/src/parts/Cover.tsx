import { useSpill } from "../contract/safe-area";

/** A colour over the whole window, also under a cut-out, from the place of a menu. */
export function Cover({ look, opacity = 1 }: { look: string; opacity?: number }) {
  return <div className={look} style={{ ...useSpill(), opacity }} />;
}
