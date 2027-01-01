import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { AmountBox } from "../../parts/AmountBox";
import { BitsBox } from "../../parts/BitsBox";
import { EmptyRow, LIST_ROWS, type ListShape, ListWindow, rowsOf } from "../../parts/ListWindow";
import { RarityCard } from "../../parts/RarityCard";
import { SpeakerBox } from "../../parts/SpeakerBox";
import { PackIcon } from "../../parts/PackIcon";
import { tapAnswer, tapRow, useListWheel } from "../../parts/taps";

const ICON = 48;
const CARDS: ListShape = {
  look: "items merits",
  shown: LIST_ROWS,
  cursorTop: 48,
  row: 54,
  track: 270,
};
const ITEMS: ListShape = { ...CARDS, look: "prices" };
/** What the list is of, and what its second column says. */
const LISTS: Readonly<Record<string, { shape: ListShape; second: string }>> = {
  cards: { shape: CARDS, second: "list_labels.count" },
  items: { shape: ITEMS, second: "list_labels.point" },
};
const CHOOSING: readonly string[] = ["card_list", "item_list"];
const ANSWERS: readonly string[] = ["choice", "card_choice", "item_choice"];
/** What each amount does with the thing that was chosen. */
const AMOUNTS: Readonly<Record<string, string>> = {
  card_amount: "bulk.give",
  item_amount: "bulk.get",
};

const press = (step: string) => send("merit_shop_action", step);

interface GoodProps {
  name: string;
  value: string;
  stuck: boolean;
  rarity: number;
  icon: string;
  iconRect: string;
}

function Good({ name, value, stuck, rarity, icon, iconRect }: GoodProps) {
  return (
    <div className={`list-row ${stuck ? "stuck" : ""}`}>
      <div className={`list-icon ${rarity < 0 ? "" : "little"}`}>
        <RarityCard rarity={rarity} />
        {icon !== "" && <PackIcon icon={icon} rect={iconRect} size={ICON} />}
      </div>
      <span className="list-name cut">{useText(name)}</span>
      <span className="list-end">{value}</span>
    </div>
  );
}

interface GoodsProps {
  shape: ListShape;
  second: string;
  choosing: boolean;
}

function Goods({ shape, second, choosing }: GoodsProps) {
  const names = usePlaces("merit_shop.row.<n>.name");
  const values = usePlaces("merit_shop.row.<n>.value");
  const stuck = usePlaces("merit_shop.row.<n>.stuck");
  const rarities = usePlaces("merit_shop.row.<n>.rarity");
  const icons = usePlaces("merit_shop.row.<n>.icon");
  const iconRects = usePlaces("merit_shop.row.<n>.icon_rect");
  const nothing = useText("shop.empty");
  const place = {
    cursor: useSetting("merit_shop.cursor") ?? 0,
    top: useSetting("merit_shop.top") ?? 0,
    total: useSetting("merit_shop.total") ?? 0,
  };
  useListWheel(press, place, LIST_ROWS, choosing);
  const labels = (
    <>
      <span className="list-label">{useText("list_labels.menu")}</span>
      <span className="list-label second">{useText(second)}</span>
    </>
  );
  return (
    <ListWindow
      shape={shape}
      labels={labels}
      {...place}
      onRow={choosing ? (row) => tapRow(press, place, row) : undefined}
      {...(useSetting("merit_shop.held") === 0 && { empty: nothing })}
    >
      {rowsOf(LIST_ROWS).map((at) =>
        names.text(at) === "" ? (
          <EmptyRow key={at} />
        ) : (
          <Good
            key={at}
            name={names.text(at)}
            value={values.text(at)}
            stuck={stuck.on(at)}
            rarity={Number(rarities.text(at) || -1)}
            icon={icons.text(at)}
            iconRect={iconRects.text(at)}
          />
        ),
      )}
    </ListWindow>
  );
}

function Amount({ text }: { text: string }) {
  const item = useText(useSetting("merit_shop.amount.name") ?? "");
  const value = useSetting("merit_shop.amount.value") ?? 0;
  const line = useText(text, { count: value, item });
  const most = useSetting("merit_shop.amount.most") ?? 0;
  const step = (by: number) => press(by > 0 ? "right" : "left");
  return <AmountBox look="right" line={line} value={value} most={most} onStep={step} />;
}

function Talk({ phase }: { phase: string }) {
  const answers = ANSWERS.includes(phase);
  const player = useSetting("merit_shop.player") ?? "";
  const speaker = useText(useSetting("merit_shop.speaker") ?? "");
  const shopvar = useSetting("merit_shop.shopvar") ?? 0;
  const chosen = useSetting("merit_shop.choice") ?? 0;
  return (
    <SpeakerBox
      look="counter"
      speaker={answers ? player : speaker}
      text={useText(useSetting("merit_shop.line_key") ?? "", { shopvar })}
      chosen={answers ? chosen : undefined}
      onAnswer={(answer) => tapAnswer(press, chosen, answer)}
      waits={phase === "greeting"}
    />
  );
}

/** Where cards are given for points and points for items. */
export function MeritShop() {
  const phase = useSetting("merit_shop.phase") ?? "";
  const list = LISTS[useSetting("merit_shop.list") ?? ""];
  const amount = AMOUNTS[phase];
  const points = useSetting("merit_shop.points") ?? 0;
  const pointsText = useSetting("merit_shop.points_key") ?? "";
  useStep(press);
  return (
    <>
      {useSetting("merit_shop.points_shown") === true && (
        <BitsBox text={pointsText} money={points} unit="merit" look="shop points" />
      )}
      {list && <Goods {...list} choosing={CHOOSING.includes(phase)} />}
      <Talk phase={phase} />
      {amount && <Amount text={amount} />}
    </>
  );
}
