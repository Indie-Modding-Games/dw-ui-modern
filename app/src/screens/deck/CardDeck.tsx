import { useHostState } from "@adoriona/orion-react";
import { useStep } from "../../contract/game";
import { Scrim } from "../../parts/Scrim";
import { Stage } from "../../parts/Stage";
import "../../styles/market.css";
import "../../styles/market-deck.css";
import "../../styles/market-deck-windows.css";
import { press, useNumber, useWord } from "./deck";
import { DeckFollower } from "./DeckFollower";
import { DeckHints } from "./DeckHints";
import { DeckPanel } from "./DeckPanel";
import { DeckNote, DeckWindow } from "./DeckWindows";
import { Owned } from "./Owned";
import { Picked } from "./Picked";
import { useReadyNames } from "./ready-names";

/** What the builder calls the steps it takes. */
const ACTIONS: Readonly<Record<string, string>> = {
  up: "up",
  down: "down",
  left: "left",
  right: "right",
  confirm: "confirm",
  cancel: "cancel",
  card_menu: "cancel",
  tab_previous: "deck_previous",
  tab_next: "deck_next",
  deck_remove: "remove",
  deck_side: "side",
  deck_filters: "filters",
  deck_complete: "complete",
  deck_rename: "rename",
  deck_menu: "menu",
  deck_page_previous: "page_previous",
  deck_page_next: "page_next",
};

/**
 * What confirm asks for in the name's window, where the game does not know the ready names, and a
 * keyboard's cancel, which Backspace is too, takes a letter off.
 */
function useNamed(): (action: string) => string {
  const naming = useWord("dialog") === "name";
  const row = useNumber("dialog.cursor");
  const ready = useReadyNames();
  return (action) =>
    naming && action === "confirm" && row > 0 ? `name:${ready[row - 1] ?? ""}` : action;
}

/** The deck builder of the card duels. */
export function CardDeck() {
  const typing = useWord("dialog") === "name";
  const gamepad = useHostState("host.device") === "gamepad";
  const named = useNamed();
  useStep((step) => {
    const action = ACTIONS[step];
    if (typing && step === "cancel" && !gamepad) press("erase");
    else if (action) press(named(action));
  });
  return (
    <Scrim look="deck-scrim">
      <Stage>
        <Owned />
        <Picked />
        <DeckPanel />
        <DeckWindow />
        <DeckNote />
        <DeckHints onPress={(action) => press(named(action))} />
        <DeckFollower />
      </Stage>
    </Scrim>
  );
}
