import { PackIcon } from "../../parts/PackIcon";

const SHEET = "/map/gcan11/texture4/000?palette=0";
const SIZE = 32;

/** What a customer shows of a price, in the order of the sheet. */
export const REACTIONS = ["delighted", "pleased", "doubtful", "annoyed", "furious"] as const;

/** The face of a customer; `face` is its place in the sheet. */
export function CustomerFace({ face, size }: { face: number; size: number }) {
  return <PackIcon icon={SHEET} rect={`${face * SIZE} 0 ${SIZE} ${SIZE}`} size={size} />;
}
