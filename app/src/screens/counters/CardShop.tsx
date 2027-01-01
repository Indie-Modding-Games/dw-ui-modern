import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { AmountSteps } from "../../parts/AmountSteps";
import { EmptyRow, LIST_ROWS, type ListShape, ListWindow, rowsOf } from "../../parts/ListWindow";
import { RarityCard } from "../../parts/RarityCard";
import { SpeakerBox } from "../../parts/SpeakerBox";
import { tapRow, tapSide, useListWheel } from "../../parts/taps";
import { YesNoBox } from "../../parts/YesNoBox";
import "../../styles/amount-box.css";
import "../../styles/card-shop.css";
import "../../styles/game-rule.css";

const BUY: ListShape = { look: "prices", shown: LIST_ROWS, cursorTop: 48, row: 54, track: 270 };
const SELL: ListShape = { ...BUY, look: "priced-counts" };
const PACKS: ListShape = { ...SELL, look: "priced-counts opened" };

interface CardList {
  shape: ListShape;
  /** The name of each column; "" for one the list does not have. */
  labels: { name: string; price: string; count: string };
}

const MENU = "list_labels.menu";
const PRICE = "list_labels.price";
const COUNT = "list_labels.count";
/** What there is to see in each thing the counter does. */
const LISTS: Readonly<Record<string, CardList>> = {
  buy: { shape: BUY, labels: { name: MENU, price: PRICE, count: "" } },
  sell: { shape: SELL, labels: { name: MENU, price: PRICE, count: COUNT } },
  packs: { shape: PACKS, labels: { name: "bulk.card", price: "", count: "bulk.copies" } },
};
const LISTED: readonly string[] = ["list", "confirm", "amount", "summary"];
const CHOOSING: readonly string[] = ["list", "summary"];

const press = (step: string) => send("card_shop_action", step);

interface CardProps {
  rarity: number;
  name: string;
  price: string;
  count: string;
  ink: string;
}

function Card({ rarity, name, price, count, ink }: CardProps) {
  return (
    <div className={`card-row ${ink}`}>
      <div className="card-rarity">
        <RarityCard rarity={rarity} />
      </div>
      <span className="card-name">{useText(name)}</span>
      <span className="card-price">{price}</span>
      <span className="card-count">{count}</span>
    </div>
  );
}

function Cards({ shape, labels, choosing }: CardList & { choosing: boolean }) {
  const rarities = usePlaces("card_shop.row.<n>.rarity");
  const names = usePlaces("card_shop.row.<n>.name");
  const prices = usePlaces("card_shop.row.<n>.price");
  const counts = usePlaces("card_shop.row.<n>.count");
  const inks = usePlaces("card_shop.row.<n>.ink");
  const place = {
    cursor: useSetting("card_shop.cursor") ?? 0,
    top: useSetting("card_shop.top") ?? 0,
    total: useSetting("card_shop.total") ?? 0,
  };
  useListWheel(press, place, LIST_ROWS, choosing);
  const columns = (
    <>
      <span className="list-label">{useText(labels.name)}</span>
      <span className="list-label second">{useText(labels.price)}</span>
      <span className="list-label third">{useText(labels.count)}</span>
    </>
  );
  return (
    <ListWindow
      shape={shape}
      labels={columns}
      {...place}
      onRow={choosing ? (row) => tapRow(press, place, row) : undefined}
    >
      {rowsOf(LIST_ROWS).map((at) =>
        names.text(at) === "" ? (
          <EmptyRow key={at} />
        ) : (
          <Card
            key={at}
            rarity={Number(rarities.text(at) || -1)}
            name={names.text(at)}
            price={labels.price === "" ? "" : prices.text(at)}
            count={labels.count === "" ? "" : counts.text(at)}
            ink={inks.text(at)}
          />
        ),
      )}
    </ListWindow>
  );
}

interface CardAmountProps {
  rarity: number;
  name: string;
  price: number;
  value: number;
  total: number;
  onStep: (by: 1 | -1) => void;
}

function CardAmount(props: CardAmountProps) {
  return (
    <div className="card-amount">
      <div className="card-amount-rarity">
        <RarityCard rarity={props.rarity} />
      </div>
      <span className="card-amount-name">{props.name}</span>
      <div className="game-rule" />
      <span className="card-amount-price">{props.price}</span>
      <div className="amount-inset" />
      <span className="card-amount-value">{props.value}</span>
      <div className="game-rule low" />
      <span className="card-amount-total">{props.total}</span>
      <AmountSteps onStep={props.onStep} />
    </div>
  );
}

function OneCard() {
  return (
    <CardAmount
      rarity={useSetting("card_shop.amount.rarity") ?? -1}
      name={useText(useSetting("card_shop.amount.name") ?? "")}
      price={useSetting("card_shop.amount.price") ?? 0}
      value={useSetting("card_shop.amount.value") ?? 0}
      total={useSetting("card_shop.amount.total") ?? 0}
      onStep={(by) => press(by > 0 ? "up" : "down")}
    />
  );
}

function PackAmount() {
  return (
    <CardAmount
      rarity={-1}
      name={useText("bulk.packs")}
      price={useSetting("card_shop.packs.price") ?? 0}
      value={useSetting("card_shop.packs.value") ?? 0}
      total={useSetting("card_shop.packs.total") ?? 0}
      onStep={(by) => press(by > 0 ? "right" : "left")}
    />
  );
}

function useLine(mode: string, phase: string): string {
  const said = useText(useSetting("card_shop.line_key") ?? "");
  const ask = useText("bulk.packs_ask", { most: useSetting("card_shop.packs.most") ?? 0 });
  const got = useText("bulk.packs_got", {
    packs: useSetting("card_shop.packs.opened") ?? 0,
    cards: useSetting("card_shop.packs.cards") ?? 0,
    new: useSetting("card_shop.packs.new") ?? 0,
  });
  if (mode !== "packs") return said;
  return phase === "packs" ? ask : got;
}

/** The counter that buys, sells and opens cards. */
export function CardShop() {
  const phase = useSetting("card_shop.phase") ?? "";
  const mode = useSetting("card_shop.mode") ?? "";
  const list = LISTS[mode];
  const question = useSetting("card_shop.confirm_key") ?? "";
  const choice = useSetting("card_shop.choice") ?? 0;
  const line = useLine(mode, phase);
  useStep(press);
  return (
    <>
      {LISTED.includes(phase) && list && <Cards {...list} choosing={CHOOSING.includes(phase)} />}
      <SpeakerBox
        speaker={useText(useSetting("card_shop.speaker") ?? "")}
        text={line}
        waits={phase === "talk"}
      />
      {phase === "confirm" && (
        <YesNoBox text={question} choice={choice} onSide={(side) => tapSide(press, side)} />
      )}
      {phase === "amount" && <OneCard />}
      {phase === "packs" && <PackAmount />}
    </>
  );
}
