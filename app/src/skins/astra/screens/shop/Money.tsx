import { useEffect, useRef, useState } from "react";
import bits from "../../../../assets/market/bits.png";
import { useText } from "../../../../contract/text";

const signed = (by: number): string => (by > 0 ? `+${by}` : String(by));

/** What the player has. What a trade takes or gives rises from it. */
export function Money({ money }: { money: number }) {
  const name = useText("common.bits");
  const last = useRef(money);
  const [change, setChange] = useState({ by: 0, turn: 0 });
  useEffect(() => {
    const by = money - last.current;
    last.current = money;
    if (by !== 0) setChange(({ turn }) => ({ by, turn: turn + 1 }));
  }, [money]);
  return (
    <div className="astra-shop-money">
      <img className="astra-shop-coin" src={bits} />
      <span className="astra-shop-bits">{name}</span>
      <span>{String(money)}</span>
      {change.by !== 0 && (
        <span key={change.turn} className={`astra-shop-change ${change.by > 0 ? "gain" : ""}`}>
          {signed(change.by)}
        </span>
      )}
    </div>
  );
}
