import { useSkin } from "../../skins/use-skin";
import { Cut, type Rect } from "../Sprite";
import { CARD_SHEETS } from "./card-sheet";

/** A drawing of the cards or of their table, as large as its style says. */
export function CardCut({ rect, look }: { rect: Rect; look: string }) {
  return <Cut of={useSkin(CARD_SHEETS)} rect={rect} look={look} />;
}
