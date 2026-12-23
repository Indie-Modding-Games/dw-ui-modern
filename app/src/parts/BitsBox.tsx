import { useText } from "../contract/text";
import "../styles/bits-box.css";

/** The last word is the amount, what comes before is its name. */
const NAME_AND_AMOUNT = /^([^]*?)\s*(\S+)$/;

/** The box with the player's money; `text` is a key with the amount as `{bits}`. */
export function BitsBox({
  text,
  money,
  unit = "bits",
  look = "",
}: {
  text: string;
  money: number;
  /** What the text calls the amount. */
  unit?: string;
  look?: string;
}) {
  const bits = useText(text, { [unit]: money });
  const [, name, amount] = NAME_AND_AMOUNT.exec(bits) ?? ["", "", text === "" ? `${money}` : bits];
  return (
    <div className={`bits-box ${look}`}>
      <span className="bits-name">{name}</span>
      <span className="bits-amount">{amount}</span>
    </div>
  );
}
