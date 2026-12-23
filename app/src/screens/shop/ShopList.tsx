import { useEffect } from "react";
import { send, useSetting } from "../../contract/game";
import { type Places, usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { useDescription } from "../../parts/DescriptionBox";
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
    description: usePlaces("shop.row.<n>.description"),
    species: usePlaces("shop.row.<n>.description_species"),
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
      <span>{after === undefined ? "" : goods.price.text(at) + after}</span>
    </Entry>
  );
}

function Description({ goods, row }: { goods: Goods; row: number }) {
  const at = `${row}`;
  const text = useDescription(goods.description.text(at), goods.species.text(at));
  return text === "" ? null : <span className="shop-description">{text}</span>;
}

/** The goods, a page at a time; while one is described the list only waits. */
export function ShopList({ pages, described }: { pages: Pages; described: boolean }) {
  const goods = useGoods();
  const extras = useSetting("shop_extras") === true;
  const { page, items, turn } = pages;
  const rows = useRows(items.length > 0 ? "row-0" : BACK);
  const slot = items.findIndex((_, at) => rows.focused === `row-${at}`);
  const row = items[slot] ?? NO_ROW;
  const several = pages.pages > 1;
  const label = useText("shop.page", { page: page + 1, pages: pages.pages });
  const empty = useText("shop.empty");

  useEffect(() => {
    if (rows.focused !== "") send("shop_cursor", row);
  }, [row, rows.focused]);
  useEffect(() => {
    if (rows.focused !== "") rows.focus("row-0");
  }, [page]);

  return (
    <>
      {items.map((item, at) => (
        <Good
          key={at}
          goods={goods}
          row={item}
          focus={rows.row(`row-${at}`)}
          onChoose={() => !described && send("shop_pick", item)}
        />
      ))}
      {items.length === 0 && <span>{empty}</span>}
      {several && (
        <>
          <span>{label}</span>
          <Entry
            id="previous"
            text="shop.previous"
            focus={rows.row("previous")}
            onChoose={() => turn(-1)}
          />
          <Entry
            id="next-page"
            text="shop.next_page"
            focus={rows.row("next-page")}
            onChoose={() => turn(1)}
          />
        </>
      )}
      <Entry
        id={BACK}
        text="shop.back"
        focus={rows.row(BACK)}
        onChoose={() => !described && send("shop_back", true)}
      />
      {extras && row !== NO_ROW && <Description goods={goods} row={row} />}
    </>
  );
}
