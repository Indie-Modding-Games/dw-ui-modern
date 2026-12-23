import { useText } from "../contract/text";
import "../styles/amount-box.css";
import "../styles/game-rule.css";

interface AmountBoxProps {
  /** What is given or taken, and how many. */
  line: string;
  value: number;
  most: number;
  /** What comes back for it. */
  back?: string;
  look: string;
}

/** How many of something to give or take at once. */
export function AmountBox({ line, value, most, back = "", look }: AmountBoxProps) {
  return (
    <div className={`amount-box ${look}`}>
      <span className="amount-title">{useText("bulk.how_many")}</span>
      <div className="game-rule" />
      <span className="amount-line">{line}</span>
      <span className="amount-most">{useText("bulk.most", { most })}</span>
      <div className="amount-inset" />
      <span className="amount-value">{value}</span>
      <div className="game-rule low" />
      <span className="amount-back">{back}</span>
    </div>
  );
}
