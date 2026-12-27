import { useMarketPlaces } from "./market";

const DEFAULT_BACK = "book";

/** The back that a set gives, which its packs' cards have. */
export function useBackOf(pack: string): string {
  const ids = useMarketPlaces("album.set.<n>.id");
  const backs = useMarketPlaces("album.set.<n>.back");
  for (let set = 0; set < ids.rows; set++) {
    if (ids.text(`${set}`) === pack) return backs.text(`${set}`);
  }
  return DEFAULT_BACK;
}
