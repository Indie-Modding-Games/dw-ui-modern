import { act, useControl } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Bar } from "../../parts/Bar";
import { OutlinedText } from "../../parts/OutlinedText";
import { Key } from "../../parts/Prompt";
import { isDrawn } from "../../parts/SmallKey";
import { textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";

const STEPS = 6;
const MARKS = 8;
const FULL = 100;
const LINE = 1;

/** What the word and the box of the finisher measure, in dp. */
interface Room {
  letters: number;
  push: number;
  sides: number;
}
const ROOMS: PerSkin<Room> = {
  pixel: { letters: 30, push: 26, sides: 30 },
  astra: { letters: 33, push: 26, sides: 21 },
};
const WORD_LEFT = 27;
const BOX = { room: 309, least: 123, key: 24, drawn: 60 };

/** The word of the finisher, which lights up letter by letter. */
export function FinisherWord({ letters, lit }: { letters: readonly string[]; lit: number }) {
  return (
    <div className="finisher-word">
      <OutlinedText text={letters.slice(0, lit).join("")} line={LINE} look="finisher-lit" />
      <OutlinedText text={letters.slice(lit).join("")} line={LINE} look="finisher-dim" />
    </div>
  );
}

/** How far the finisher is, and the box that says it is ready. */
export function Finisher({ able, onGive }: { able: boolean; onGive: () => void }) {
  const finisher = useQuery("battle.finisher");
  const word = useText("battle.finisher_word");
  const push = useText("battle.finisher_push");
  const control = useControl("extra");
  const room = useSkin(ROOMS);
  if (!finisher) return null;
  const { progress, goal } = finisher;
  const filled = goal > 0 ? Math.floor((progress * STEPS) / goal) : 0;
  const letters = [...word];
  const lit = Math.floor((letters.length * (finisher.ready ? MARKS : filled)) / MARKS);
  const key = isDrawn(control) ? BOX.drawn : BOX.key;
  const box = Math.max(BOX.least, textWidth(push, "small") * room.push + key + room.sides);
  const crowded = WORD_LEFT + textWidth(word) * room.letters + LINE > BOX.room - box;
  return (
    <div className="finisher">
      <FinisherWord letters={letters} lit={lit} />
      {finisher.ready && able && (
        <div className={`finisher-ready ${crowded ? "crowded" : ""}`} onClick={onGive}>
          <span className="finisher-push">{push}</span>
          <Key action="extra" />
        </div>
      )}
    </div>
  );
}

/** The bar that fills while the player presses for the finisher. */
export function Charge() {
  const finisher = useQuery("battle.finisher");
  const title = useText("battle.charge");
  const hint = useText("battle.charge_hint");
  if (!finisher?.charging) return null;
  return (
    <div className="charge" onClick={() => act("battle.charge")}>
      <div className="charge-corners" />
      <span className="charge-title">{title}</span>
      <Bar fill={Math.min(FULL, finisher.charge)} look="charge-bar" />
      <div className="charge-hint">
        <Key action="confirm" />
        <span>{hint}</span>
      </div>
    </div>
  );
}
