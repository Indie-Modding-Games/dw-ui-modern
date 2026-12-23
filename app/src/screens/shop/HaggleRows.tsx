import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { rowsOf } from "../../parts/ListWindow";
import type { RowFocus, Rows } from "../../parts/use-rows";
import { CustomerFace } from "./CustomerFace";

export const PRICES = 9;
const FACE = 28;
const WHOLE = 100;
const TENTH = 10;
/** The look of a chance, from the best one; each starts at so many tenths. */
const CHANCES = [
  { from: 10, look: "sure" },
  { from: 8, look: "good" },
  { from: 5, look: "even" },
  { from: 3, look: "poor" },
  { from: 0, look: "bad" },
] as const;

/** A chance in tenths; one that is not nothing is never shown as nothing. */
function tenthsOf(chance: number): number {
  if (chance <= 0) return 0;
  return Math.max(1, Math.min(TENTH, Math.floor((chance + TENTH / 2) / TENTH)));
}

interface PriceProps {
  id: string;
  price: number;
  profit: number;
  chance: number;
  face: number;
  look: string;
  focus: RowFocus;
  onOffer: () => void;
}

function Price({ id, price, profit, chance, face, look, focus, onOffer }: PriceProps) {
  const tenths = tenthsOf(chance);
  const band = CHANCES.find(({ from }) => tenths >= from)?.look ?? "";
  return (
    <Entry id={id} look={`haggle-price ${band} ${look}`} focus={focus} onChoose={onOffer}>
      <span className="price-asked">{useText("shop_job.haggle.row_price", { price })}</span>
      <span className="price-adds">{useText("shop_job.haggle.row_adds", { profit })}</span>
      <div className="price-meter">
        <div className="price-meter-fill" style={{ width: `${(tenths * WHOLE) / TENTH}%` }} />
      </div>
      <span className="price-chance">{useText("shop_job.haggle.row_chance", { chance })}</span>
      <div className="price-face">
        <CustomerFace face={face} size={FACE} />
      </div>
    </Entry>
  );
}

/** What each price adds, and how likely the customer is to pay it. */
export function HaggleRows({ rows }: { rows: Rows }) {
  const prices = usePlaces("shop_haggle.row.<n>.price");
  const profits = usePlaces("shop_haggle.row.<n>.profit");
  const chances = usePlaces("shop_haggle.row.<n>.chance");
  const faces = usePlaces("shop_haggle.row.<n>.face");
  const offered = usePlaces("shop_haggle.row.<n>.offered");
  const regular = useSetting("shop_haggle.regular_level") ?? 0;
  const lookOf = (level: number) =>
    `${level === regular ? "regular" : ""} ${offered.on(`${level}`) ? "offered" : ""}`;
  return (
    <>
      <div className="haggle-columns">
        <span className="price-asked">{useText("shop_job.haggle.price")}</span>
        <span className="price-adds">{useText("shop_job.haggle.adds")}</span>
        <span className="price-buys">{useText("shop_job.haggle.chance")}</span>
        <span className="price-face-name">{useText("shop_job.haggle.face")}</span>
      </div>
      {rowsOf(PRICES).map((at, level) => (
        <Price
          key={at}
          id={`price-${at}`}
          price={Math.floor(prices.number(at))}
          profit={Math.floor(profits.number(at))}
          chance={Math.floor(chances.number(at))}
          face={Math.floor(faces.number(at))}
          look={lookOf(level)}
          focus={rows.row(`price-${at}`)}
          onOffer={() => send("shop_haggle_offer", level)}
        />
      ))}
    </>
  );
}
