import { useSetting } from "../../contract/game";
import { BitsBox } from "../../parts/BitsBox";

/** The player's money while someone asks for it. */
export function MoneyBox() {
  const text = useSetting("money_box.bits_key") ?? "";
  return <BitsBox text={text} money={Math.floor(useSetting("money_box.money") ?? 0)} />;
}
