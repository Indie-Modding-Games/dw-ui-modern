import { useLayoutEffect, useRef } from "react";
import { useHeld } from "../../parts/motion/held";
import { useLanding } from "../../parts/motion/mover";
import { countTo, isOpen, useDeckPlaces, useFlag, useNumber, useWord } from "./deck";
import { builder, FLIGHTS, flightId, type Flown } from "./motion/builder";
import { followDeck, openDeck } from "./motion/deck-motion";
import { CARD_SHAPE, PlacedCard } from "./PlacedCard";

function Flight({ id }: { id: string }) {
  const flown = useHeld<Flown>(builder.held, id);
  if (!flown) return null;
  const { card, width } = flown;
  return (
    <PlacedCard
      card={card}
      left={-width / 2}
      top={(-width * CARD_SHAPE) / 2}
      width={width}
      moves={id}
    />
  );
}

/** Moves what changed in the builder. It comes after all that it moves, which is drawn by then. */
export function DeckFollower() {
  const picked = useNumber("picked.id");
  const dialog = useWord("dialog");
  const cursors = [
    useWord("area"),
    useNumber("cards.cursor"),
    useNumber("stack.cursor"),
    useNumber("filter.cursor"),
    useNumber("dialog.cursor"),
  ];
  const told = {
    deck: useNumber("deck.cursor"),
    decks: useNumber("deck.count"),
    first: useNumber("cards.first"),
    picked: useFlag("picked") ? picked : -1,
    dialog: isOpen(dialog) ? dialog : "",
    note: useWord("note"),
    cursor: cursors.join(" "),
  };
  // The cards that are drawn come from these.
  useDeckPlaces("card.<n>.id");
  useDeckPlaces("stack.<n>.id");
  useDeckPlaces("stack.<n>.copies");
  const open = useRef(false);
  useLayoutEffect(() => {
    if (open.current) followDeck(told);
    else openDeck(told);
    open.current = true;
  });
  useLanding(builder);
  return (
    <div className="deck-flights">
      {countTo(FLIGHTS).map((copy) => (
        <Flight key={copy} id={flightId(copy)} />
      ))}
    </div>
  );
}
