import type { Shop } from "../../../../contract/screens/shop_menu";
import { Key, Prompt, useSameControl } from "../../../../parts/Prompt";

/** The keys that do something now. */
export function Foot({ shop }: { shop: Shop }) {
  const { stage, deal, back } = shop;
  const counts = stage === "amount" && deal.max > 1;
  return (
    <div className="astra-shop-foot">
      <div className="astra-shop-hints">
        {counts && <Change one="move_up" other="move_down" by={1} />}
        {counts && deal.max > deal.step && (
          <Change one="move_left" other="move_right" by={deal.step} />
        )}
      </div>
      <Prompt action="confirm" text="common.accept" />
      <button className="astra-shop-back" tabIndex={-1} onClick={back}>
        <Prompt action="cancel" text="shop.back" />
      </button>
    </div>
  );
}

function Change({ one, other, by }: { one: string; other: string; by: number }) {
  const once = useSameControl(one, other);
  return (
    <div className="prompt">
      <Key action={one} />
      {!once && <Key action={other} />}
      <span>{`±${by}`}</span>
    </div>
  );
}
