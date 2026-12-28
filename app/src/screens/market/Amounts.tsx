import { memo } from "react";
import { FitText } from "../../parts/FitText";
import { countTo, press, spaced, useChosenPack, useMarketPlaces, useNumber } from "./market";
import { type Hint, MarketIcon, RarityIcon, useShopText } from "./MarketParts";
import { BODY, SMALL } from "./letters";

const AMOUNTS = 3;
const BOX = AMOUNTS - 1;
// The best card a box is sure to have: an S.
const BOX_RARITY = 2;

interface AmountProps {
  amount: number;
  /** The class of the choices of the view. */
  look: string;
  nameRoom: number;
  waitRoom: number;
  waitHeld?: "left" | "right";
}

/** The days until the shop has so many packs, 0 when it has them. */
function useWait(packs: number): number {
  const missing = packs - useNumber("shelf.left");
  const each = Math.max(1, useNumber("shelf.per_day"));
  const limited = useNumber("shelf.size") > 0;
  return limited && missing > 0 ? Math.ceil(missing / each) : 0;
}

const Amount = memo(function Amount({ amount, look, nameRoom, waitRoom, waitHeld }: AmountProps) {
  const at = `${amount}`;
  const packs = useMarketPlaces("amount.<n>.packs").number(at);
  const price = useMarketPlaces("amount.<n>.price").number(at);
  const enough = useMarketPlaces("amount.<n>.enough").on(at);
  const chosen = useNumber("amount.cursor") === amount;
  const wait = useWait(packs);
  const box = amount === BOX;
  const kind = box ? "amount.box" : packs === 1 ? "amount.one" : "amount.many";
  const name = useShopText(kind, { count: packs });
  const waiting = useShopText(wait > 0 ? "shelf.wait" : "", { count: wait });
  const shiny = useShopText("tag.shiny");
  if (packs === 0) return null;
  const states = `${chosen ? "chosen" : ""} ${wait > 0 || !enough ? "off" : ""}`;
  return (
    <div
      className={`market-choice ${look} at-${amount} ${states} ${box || wait > 0 ? "two-lines" : ""}`}
      onClick={() => press(`amount:${amount}`)}
    >
      <div className="amount-name market-body">
        <FitText text={name} room={nameRoom} {...BODY} />
      </div>
      {box && wait === 0 && (
        <div className="amount-extra market-small">
          <RarityIcon rarity={BOX_RARITY} />
          <span>{shiny}</span>
        </div>
      )}
      {wait > 0 ? (
        <div className="amount-wait market-small">
          <FitText text={waiting} room={waitRoom} {...SMALL} held={waitHeld} />
        </div>
      ) : (
        <div className="amount-price market-body">
          <MarketIcon name="bits" />
          <span>{spaced(price)}</span>
        </div>
      )}
    </div>
  );
});

/** One, several or a box of the chosen pack. */
export function Amounts(props: Omit<AmountProps, "amount" | "nameRoom"> & { nameRooms: number[] }) {
  const { nameRooms, ...rest } = props;
  return (
    <>
      {countTo(AMOUNTS).map((amount) => (
        <Amount key={amount} amount={amount} nameRoom={nameRooms[amount]!} {...rest} />
      ))}
    </>
  );
}

/** Whether the chosen pack is on sale, and not only won. */
export const useIsSold = (): boolean => useMarketPlaces("amount.<n>.packs").number("0") > 0;

/** What confirm does with the chosen pack: opens a won one, or buys as `buy` tells. */
export function useBuyHint(buy: Hint): Hint | null {
  const { free, price } = useChosenPack();
  if (free > 0) return { step: "confirm", text: "open" };
  return price > 0 ? buy : null;
}
