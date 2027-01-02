import { useEffect, useState } from "react";
import { useSetting, useStep } from "../../../../contract/game";
import type { Good, Shop } from "../../../../contract/screens/shop_menu";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { Key } from "../../../../parts/Prompt";
import { SideScroll, SideStart, useTopRow } from "../../../../parts/SideScroll";
import { type RowFocus, useRows } from "../../../../parts/use-rows";
import { pageStep } from "../../../../parts/use-pages";
import { Counter } from "./Counter";
import { GoodIcon } from "./GoodIcon";

/** As many as the window has room for, as in shop.css. */
const SHOWN = 8;
const ICON = 34;
const NAME = { room: 268, size: 25 };

const goodId = (row: number): string => `good-${row}`;

/** The goods beside the one chosen, which is dealt with there: the list stays where it was. */
export function Goods({ shop }: { shop: Shop }) {
  const { goods, stage, trade, money } = shop;
  const rows = useRows(goodId(0), stage === "list");
  // A touch picks one that never had the focus, so it counts until the focus comes to it.
  const [picked, setPicked] = useState<number | null>(null);
  const last = goods.length - 1;
  const focused = goods.findIndex(({ row }) => goodId(row) === rows.focused);
  const at = Math.max(0, Math.min(last, picked ?? focused));
  const chosen: Good | undefined = goods[at];
  const top = useTopRow(at, SHOWN, goods.length);

  useEffect(() => {
    setPicked(null);
    if (rows.focused !== "") shop.point(focused);
  }, [rows.focused]);
  // The last one of the list may have been sold.
  useEffect(() => {
    if (stage === "list" && (picked !== null || focused < 0)) rows.focus(goodId(at));
  }, [stage, last]);
  useStep((step) => {
    if (stage !== "list" || pageStep(step) === 0) return;
    const to = Math.max(0, Math.min(last, at + pageStep(step) * SHOWN));
    rows.focus(goodId(to));
  });

  const pick = (good: Good) => {
    if (stage === "list") setPicked(good.row);
    shop.pick(good);
  };

  return (
    <div className="astra-shop-body">
      <div className="astra-shop-shelf">
        <Trades shop={shop} />
        <div className="astra-shop-rows">
          <div className="astra-shop-list side-window">
            <SideStart />
            {goods.map((good) => (
              <GoodRow
                key={good.row}
                good={good}
                sells={trade === "sell"}
                dear={trade === "buy" && good.price > money}
                picked={stage !== "list" && good === chosen}
                focus={rows.row(goodId(good.row))}
                onPick={() => pick(good)}
              />
            ))}
            {goods.length === 0 && <Empty />}
          </div>
          <SideScroll top={top} shown={SHOWN} total={goods.length} />
        </div>
      </div>
      <Counter shop={shop} good={chosen} />
    </div>
  );
}

function Empty() {
  return <span className="astra-shop-empty">{useText("shop.empty")}</span>;
}

/** What is done here, and the keys that go to the other trade. */
function Trades({ shop }: { shop: Shop }) {
  const { trade, turns, turn } = shop;
  const buy = useText("shop.buy");
  const sell = useText("shop.sell");
  const tab = (of: string, word: string) => (
    <button
      className={`astra-shop-tab ${of === trade ? "on" : ""}`}
      tabIndex={-1}
      onClick={() => of !== trade && turn()}
    >
      {word}
    </button>
  );
  return (
    <div className="astra-shop-trades">
      {turns && <Key action="tab_previous" />}
      {(turns || trade === "buy") && tab("buy", buy)}
      {(turns || trade === "sell") && tab("sell", sell)}
      {turns && <Key action="tab_next" />}
    </div>
  );
}

interface GoodRowProps {
  good: Good;
  sells: boolean;
  /** The player has not enough for one. */
  dear: boolean;
  picked: boolean;
  focus: RowFocus;
  onPick: () => void;
}

function GoodRow({ good, sells, dear, picked, focus, onPick }: GoodRowProps) {
  const { name, price, count, enabled, favourite } = good;
  const loved = useSetting("favorite_food") !== false && favourite;
  const look = `${enabled ? "" : "dimmed"} ${picked ? "picked" : ""}`;
  return (
    <button className={`astra-good ${look}`} {...focus} onClick={onPick}>
      <div className="astra-good-icon">
        <GoodIcon name={name} size={ICON} />
      </div>
      {loved && <div className="astra-good-loved" />}
      <div className="astra-good-name">
        <FitText text={useText(name)} room={sells ? NAME.room - 52 : NAME.room} size={NAME.size} />
      </div>
      {sells && <span className="astra-good-count">{`x${count}`}</span>}
      <span className={`astra-good-price ${dear ? "dear" : ""}`}>{String(price)}</span>
    </button>
  );
}
