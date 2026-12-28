import { useEffect } from "react";
import { send, useSetting } from "../../contract/game";
import { type Places, usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { DescriptionBox, useDescription } from "../../parts/DescriptionBox";
import { Entry } from "../../parts/Entry";
import type { Pages } from "../../parts/use-pages";
import { type RowFocus, useRows } from "../../parts/use-rows";

/** Where the price goes in the row's text: the text before it is on the left, the rest on the right. */
const PRICE = "\u0001";
const BACK = "list-back";
const NO_ROW = -1;

function useGoods() {
  return {
    name: usePlaces("shop.row.<n>.name"),
    price: usePlaces("shop.row.<n>.price"),
    count: usePlaces("shop.row.<n>.count"),
    owned: usePlaces("shop.row.<n>.owned"),
    favorite: usePlaces("shop.row.<n>.favorite"),
  } satisfies Record<string, Places>;
}
type Goods = ReturnType<typeof useGoods>;

function useRowText(): string {
  const sells = useSetting("shop.mode") === "sell";
  const extras = useSetting("shop_extras") === true;
  if (sells) return "shop.sale_row";
  return extras ? "shop.buy_row_owned" : "shop.buy_row";
}

interface GoodProps {
  goods: Goods;
  row: number;
  focus: RowFocus;
  onChoose: () => void;
}

function Good({ goods, row, focus, onChoose }: GoodProps) {
  const at = `${row}`;
  const marked = useText(useRowText(), {
    name: useText(goods.name.text(at)),
    price: PRICE,
    count: goods.count.number(at),
    owned: goods.owned.number(at),
  });
  const [name = "", after] = marked.split(PRICE);
  const marks = useSetting("favorite_food") !== false;
  const liked = marks && goods.favorite.on(at);
  return (
    <Entry id="good" look={liked ? "favorite" : ""} focus={focus} onChoose={onChoose}>
      <span className="entry-text">{name.trimEnd()}</span>
      <span className="good-price">{after === undefined ? "" : goods.price.text(at) + after}</span>
    </Entry>
  );
}

/** What the item under the cursor does; `look` puts it in a box of its own. */
export function ShopDescription({ row, look }: { row: number; look?: string }) {
  const at = `${row}`;
  const text = usePlaces("shop.row.<n>.description").text(at);
  const species = usePlaces("shop.row.<n>.description_species").text(at);
  const words = useDescription(text, species);
  if (words === "") return null;
  return look === undefined ? (
    <span className="shop-description">{words}</span>
  ) : (
    <DescriptionBox text={text} species={species} look={look} />
  );
}

interface ShopListProps {
  pages: Pages;
  /** One is described and the list only waits. */
  described: boolean;
  onRow: (row: number) => void;
}

/** The goods, a page at a time. */
export function ShopList({ pages, described, onRow }: ShopListProps) {
  const goods = useGoods();
  const { page, items, turn } = pages;
  const rows = useRows(items.length > 0 ? "row-0" : BACK);
  const slot = items.findIndex((_, at) => rows.focused === `row-${at}`);
  const row = items[slot] ?? NO_ROW;
  const several = pages.pages > 1;
  const label = useText("shop.page", { page: page + 1, pages: pages.pages });
  const empty = useText("shop.empty");

  useEffect(() => onRow(row), [row]);
  useEffect(() => {
    if (rows.focused !== "") send("shop_cursor", row);
  }, [row, rows.focused]);
  useEffect(() => {
    if (rows.focused !== "") rows.focus("row-0");
  }, [page]);

  return (
    <>
      <div className="goods-rule" />
      {items.map((item, at) => (
        <Good
          key={at}
          goods={goods}
          row={item}
          focus={rows.row(`row-${at}`)}
          onChoose={() => !described && send("shop_pick", item)}
        />
      ))}
      {items.length === 0 && <span className="shop-empty">{empty}</span>}
      {several && (
        <div className="shop-pages">
          <Entry
            id="previous"
            text="shop.previous"
            focus={rows.row("previous")}
            onChoose={() => turn(-1)}
          >
            <span className="turn-arrow left" />
          </Entry>
          <span className="shop-page">{label}</span>
          <Entry
            id="next-page"
            text="shop.next_page"
            focus={rows.row("next-page")}
            onChoose={() => turn(1)}
          >
            <span className="turn-arrow" />
          </Entry>
        </div>
      )}
      <Entry
        id={BACK}
        text="shop.back"
        focus={rows.row(BACK)}
        onChoose={() => !described && send("shop_back", true)}
      />
    </>
  );
}
