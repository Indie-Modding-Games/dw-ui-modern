import { useLayoutEffect, useRef } from "react";
import { useHeld } from "../../parts/motion/held";
import { useLanding } from "../../parts/motion/mover";
import { useBackOf } from "./back-of";
import { useChosenPack, useNumber, useWord } from "./market";
import { MarketCard, type MarketCardProps } from "./MarketCard";
import { AWAY, awayId, shop } from "./motion/shop";
import { followShop, openShop } from "./motion/shop-motion";
import { useShownCards } from "./shown-cards";

const NONE: readonly MarketCardProps[] = [];

/** The cards of the view before, on their way out. */
function LeavingCards() {
  const cards = useHeld<readonly MarketCardProps[]>(shop.held, AWAY) ?? NONE;
  return (
    <div className="leaving-cards">
      {cards.map((props) => (
        <MarketCard key={props.card.slot} {...props} moves={awayId(props.card.slot)} />
      ))}
    </div>
  );
}

/** Moves what changed in the shop. It comes after all that it moves, which is drawn by then. */
export function ShopFollower() {
  const view = useWord("view");
  const stage = useWord("open.stage");
  const chosen = useNumber("card.cursor");
  const cursors = [useWord("sell.focus"), chosen, useNumber("pack.cursor")];
  const told = {
    view,
    stage: view === "opening" ? stage : "",
    pack: useNumber("open.pack"),
    note: useWord("note"),
    cursor: cursors.join(" "),
    chosen,
    back: useBackOf(useChosenPack().id),
  };
  // The cards that are drawn come from these.
  useShownCards();
  const open = useRef(false);
  useLayoutEffect(() => {
    if (open.current) followShop(told);
    else openShop(told);
    open.current = true;
  });
  useLanding(shop);
  return <LeavingCards />;
}
