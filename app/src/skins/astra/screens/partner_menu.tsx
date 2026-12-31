import { useState } from "react";
import { useSetting } from "../../../contract/game";
import { BagWindow } from "./bag/BagWindow";
import { PartnerWindow } from "./partner/PartnerWindow";

/** The game opens the bag and the partner as one screen; here each is a window of its own. */
export default function AstraPartnerMenu() {
  const inBattle = useSetting("partner_menu.context") === "battle";
  const startsAtItems = useSetting("partner_menu.start_page") === "items";
  const [atBag] = useState(startsAtItems || inBattle);
  return atBag ? <BagWindow inBattle={inBattle} /> : <PartnerWindow />;
}
