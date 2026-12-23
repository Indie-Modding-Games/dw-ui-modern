import { PackIcon } from "../../parts/PackIcon";
import type { Medal } from "./medals";

const WHOLE = "";
const GREY = "?tone=grey";

/** The picture of a pack's medal, grey until it is held. */
export function MedalPicture({ medal, size }: { medal: Medal; size: number }) {
  const { held, picture } = medal;
  return <PackIcon icon={held ? picture : picture + GREY} rect={WHOLE} size={size} />;
}
