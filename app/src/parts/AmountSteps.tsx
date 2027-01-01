import { useWheel } from "../contract/game";
import { useText } from "../contract/text";
import { useTouch } from "../contract/touch";
import "../styles/amount-box.css";

/** The wheel over an amount, and the buttons beside it that only a finger needs. */
export function AmountSteps({ onStep }: { onStep: (by: 1 | -1) => void }) {
  const more = useText("shop.more");
  const less = useText("shop.less");
  useWheel((down) => onStep(down ? -1 : 1));
  if (!useTouch()) return null;
  return (
    <div className="amount-steps">
      <div className="amount-step" onClick={() => onStep(1)}>
        {more}
      </div>
      <div className="amount-step" onClick={() => onStep(-1)}>
        {less}
      </div>
    </div>
  );
}
