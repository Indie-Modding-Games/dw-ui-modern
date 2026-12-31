import { useState } from "react";
import { useSetting } from "../../../contract/game";
import { PartnerMenu } from "../../../screens/partner/PartnerMenu";
import { BagWindow } from "./bag/BagWindow";

/** The bag is a window of its own; the pages of the partner are the common ones. */
export default function AstraPartnerMenu() {
  const inBattle = useSetting("partner_menu.context") === "battle";
  const startsAtItems = useSetting("partner_menu.start_page") === "items";
  const [atBag] = useState(startsAtItems || inBattle);
  return atBag ? <BagWindow inBattle={inBattle} /> : <PartnerMenu />;
}
