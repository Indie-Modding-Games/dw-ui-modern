import { send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { type RowFocus, useRows } from "../../parts/use-rows";

/** Up and down change the amount, so only the pointer reaches the other buttons. */
const pointerOnly = (focus: RowFocus): RowFocus => ({ ...focus, tabIndex: -1 });

const CONFIRM = "amount-confirm";
const OTHERS_BEFORE = [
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
      <span>{owned}</span>
      <span>{after}</span>
    </>
  );
}

/** How many of an item to buy or sell. */
export function ShopAmount() {
  const rows = useRows(CONFIRM);
  const name = useText(useSetting("shop.amount.name") ?? "");
  const price = useText("shop.price", { price: useSetting("shop.amount.price") ?? 0 });
  const value = useSetting("shop.amount.value") ?? 0;
  const amount = useText("shop.amount", { value, max: useSetting("shop.amount.max") ?? 0 });
  const total = useText("shop.total", { total: useSetting("shop.amount.total") ?? 0 });
  return (
    <>
      {[name, price, amount, total].map((line, at) => (
        <span key={at}>{line}</span>
      ))}
      {useSetting("shop_extras") === true && <Owned />}
      {OTHERS_BEFORE.map(({ id, text, choose }) => (
        <Entry key={id} id={id} text={text} focus={pointerOnly(rows.row(id))} onChoose={choose} />
      ))}
      <Entry
        id={CONFIRM}
        text="common.accept"
        focus={rows.row(CONFIRM)}
        onChoose={() => send("shop_confirm", true)}
      />
      <Entry
        id="amount-cancel"
        text="shop.back"
        focus={pointerOnly(rows.row("amount-cancel"))}
        onChoose={() => send("shop_back", true)}
      />
    </>
  );
}
