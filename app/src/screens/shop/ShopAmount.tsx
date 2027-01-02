import { useEffect, useState } from "react";
import { send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { type RowFocus, useRows } from "../../parts/use-rows";

const CONFIRM = "amount-confirm";
const CANCEL = "amount-cancel";
const STEPS = [
  { id: "amount-less", text: "shop.less", choose: () => send("shop_amount", -1) },
  { id: "amount-more", text: "shop.more", choose: () => send("shop_amount", 1) },
  { id: "amount-max", text: "shop.max", choose: () => send("shop_amount_max", true) },
] as const;

function Owned() {
  const owned = useText("shop.owned", { owned: useSetting("shop.amount.owned") ?? 0 });
  const bits = useSetting("shop.amount.money_after") ?? 0;
  const after = useText("shop.money_after", { bits });
  return (
    <>
      <span className="amount-owned">{owned}</span>
      <span className="amount-after">{after}</span>
    </>
  );
}

/**
 * Up and down change the amount, so only the pointer reaches the other buttons.
 * The ones that change it never hold the focus: the accept key still accepts.
 */
function usePointed(): (id: string) => RowFocus {
  const [pointed, setPointed] = useState(CONFIRM);
  const { row, focus } = useRows(CONFIRM);
  useEffect(() => focus(pointed), [pointed]);
  return (id) => {
    const own = row(id);
    if (STEPS.some((step) => step.id === id)) {
      return { ...own, tabIndex: -1, onPointerEnter: () => {} };
    }
    return {
      ...own,
      tabIndex: id === pointed ? own.tabIndex : -1,
      onPointerEnter: () => setPointed(id),
    };
  };
}

/** How many of an item to buy or sell. */
export function ShopAmount() {
  const row = usePointed();
  const name = useText(useSetting("shop.amount.name") ?? "");
  const price = useText("shop.price", { price: useSetting("shop.amount.price") ?? 0 });
  const value = useSetting("shop.amount.value") ?? 0;
  const amount = useText("shop.amount", { value, max: useSetting("shop.amount.max") ?? 0 });
  const total = useText("shop.total", { total: useSetting("shop.amount.total") ?? 0 });
  return (
    <div className="shop-amount">
      <span className="amount-name">{name}</span>
      <span className="amount-price">{price}</span>
      <span className="amount-count">{amount}</span>
      <span className="amount-total">{total}</span>
      {useSetting("shop_extras") === true && <Owned />}
      {STEPS.map(({ id, text, choose }) => (
        <Entry key={id} id={id} text={text} focus={row(id)} onChoose={choose} />
      ))}
      <div className="shop-rule" />
      <Entry
        id={CONFIRM}
        text="common.accept"
        focus={row(CONFIRM)}
        onChoose={() => send("shop_confirm", true)}
      />
      <Entry
        id={CANCEL}
        text="shop.back"
        focus={row(CANCEL)}
        onChoose={() => send("shop_back", true)}
      />
    </div>
  );
}
