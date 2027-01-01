import bag from "../../../../assets/menu/items.png";
import bits from "../../../../assets/market/bits.png";
import door from "../../../../assets/minimap/door.png";
import type { Shop } from "../../../../contract/screens/shop_menu";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { useRows } from "../../../../parts/use-rows";

const ROOM = 250;
const LETTERS = 30;

const choiceId = (at: number): string => `choice-${at}`;

/** What to do here. The words are lines of what the seller says; what it does not say has the shop's own. */
export function Choices({ shop }: { shop: Shop }) {
  const rows = useRows(choiceId(0));
  const { count, line } = shop.choices;
  const said = useText(line)
    .split("\n")
    .filter((label) => label !== "");
  const buy = { word: useText("shop.buy"), picture: bag };
  const sell = { word: useText("shop.sell"), picture: bits };
  const leave = { word: useText("shop.leave"), picture: door };
  const all = count < 3 ? [buy, leave] : [buy, sell, leave];
  return (
    <div className="astra-shop-choices" data-focus-wrap="horizontal">
      {all.slice(0, count).map(({ word, picture }, at) => (
        <button
          key={at}
          className="astra-shop-choice"
          {...rows.row(choiceId(at))}
          onClick={() => shop.choose(at)}
        >
          <img className="astra-shop-picture" src={picture} />
          <div className="astra-shop-word">
            <FitText text={said[at] ?? word} room={ROOM} size={LETTERS} held="center" />
          </div>
        </button>
      ))}
    </div>
  );
}
