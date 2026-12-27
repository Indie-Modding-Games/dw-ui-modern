import { useHostState } from "@adoriona/orion-react";
import { type Control, useControls } from "../../contract/game";
import { useTexts } from "../../contract/text";
import { isShortened } from "../../parts/FlatKey";
import { capOf, isFace } from "../../parts/key-art";
import { RowText, rowShare } from "../../parts/RowText";
import { boldWidth } from "../../parts/text-width";
import { MarketKey } from "../market/MarketParts";
import { useWord } from "./deck";

export interface DeckHint {
  /** The action whose key it shows. */
  key: string;
  text: string;
  /** What a click on it asks for. */
  action: string;
}

const CHOOSE = "card_duel.prompt.choose";
const own = (text: string) => `card_deck.${text}`;

/** The keys while the name is typed: Space writes a space and Backspace takes a letter off. */
const typing = (gamepad: boolean): DeckHint[] =>
  [
    { key: gamepad ? "confirm" : "key:enter", text: own("hint.keep"), action: "confirm" },
    !gamepad && { key: "key:backspace", text: own("hint.erase"), action: "erase" },
    { key: "cancel", text: own("hint.back"), action: "cancel" },
  ].filter((hint) => hint !== false);

const ANSWERS: readonly DeckHint[] = [
  { key: "confirm", text: CHOOSE, action: "confirm" },
  { key: "cancel", text: own("hint.back"), action: "cancel" },
];

const tools = (area: string, gamepad: boolean): DeckHint[] =>
  [
    { key: "confirm", text: area === "filters" ? CHOOSE : own("hint.add"), action: "confirm" },
    { key: "deck_remove", text: own("hint.remove"), action: "remove" },
    {
      key: "deck_side",
      text: own(area === "cards" ? "hint.to_deck" : "hint.to_cards"),
      action: "side",
    },
    { key: "deck_filters", text: own("hint.filters"), action: "filters" },
    { key: "deck_complete", text: own("hint.complete"), action: "complete" },
    // A pad has no button left for the name, which its menu also has.
    !gamepad && { key: "deck_rename", text: own("menu.rename"), action: "rename" },
    { key: "deck_menu", text: own("hint.menu"), action: "menu" },
    { key: "cancel", text: own("hint.leave"), action: "cancel" },
  ].filter((hint) => hint !== false);

const SMALL = 15;
/** The measures of market-deck.css, in dp. */
const FOOT = { room: 1214, gap: 16 };
const KEY = { letters: 14, sides: 18, least: 43, after: 6, face: 35, arrow: 43 };

function keyRoom(control: Control | undefined): number {
  if (!control) return KEY.least + KEY.after;
  if (isFace(control)) return KEY.face + KEY.after;
  if (control.symbol.startsWith("@")) return KEY.arrow + KEY.after;
  const { text, sign } = isShortened(control) ? capOf(control) : { text: control.label, sign: "" };
  const inside = boldWidth(text) * KEY.letters + (sign === "" ? 0 : KEY.letters);
  return Math.max(KEY.least, inside + KEY.sides) + KEY.after;
}

/** The keys at the foot, whose words all get narrower alike when they do not fit. */
export function DeckHints({ onPress }: { onPress: (action: string) => void }) {
  const gamepad = useHostState("host.device") === "gamepad";
  const dialog = useWord("dialog");
  const area = useWord("area");
  const open = dialog !== "" && dialog !== "none";
  const hints = dialog === "name" ? typing(gamepad) : open ? ANSWERS : tools(area, gamepad);
  const words = useTexts(hints.map(({ text }) => text));
  const controls = useControls(hints.map(({ key }) => key));
  const keys = hints.reduce((sum, _, at) => sum + keyRoom(controls[at]) + FOOT.gap, 0);
  const share = rowShare(words, SMALL, FOOT.room - keys);
  return (
    <div className="market-box deck-hints">
      {hints.map(({ key, action }, at) => (
        <div key={key} className="deck-hint" onClick={() => onPress(action)}>
          <MarketKey step={key} />
          <RowText text={words[at] ?? ""} size={SMALL} share={share} />
        </div>
      ))}
    </div>
  );
}
