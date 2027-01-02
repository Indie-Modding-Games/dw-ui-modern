import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import type { Rows } from "../../parts/use-rows";

export const SEED = "seed";
export const PASTE = "paste";
export const RESEED = "reseed";

const TEXTS = "new_game_randomizer";
const ABOUT: Readonly<Record<string, string>> = {
  [SEED]: "orion.new_game.write.about",
  [PASTE]: "orion.new_game.paste.about",
  [RESEED]: "orion.new_game.reseed.about",
};

interface SeedRowProps {
  rows: Rows;
  /** Asks the game for something of its page. */
  onChoose: (what: string) => void;
}

/** The seed, once the game has `dealt` one, or what is typed of another one. */
export function SeedField({ rows, dealt, onChoose }: SeedRowProps & { dealt: boolean }) {
  const fresh = useText("orion.new_game.seed.off");
  const editing = useSetting(`${TEXTS}.editing`) === true;
  const draft = useSetting(`${TEXTS}.draft`) ?? "";
  const seed = useSetting(`${TEXTS}.seed`) ?? "";
  return (
    <button
      className={`value-row ${editing ? "writing" : ""}`}
      {...rows.row(SEED)}
      onClick={() => onChoose(SEED)}
    >
      <div className="value-row-label">{useText("orion.new_game.seed")}</div>
      <span className="value-row-info">{!dealt ? fresh : editing ? `${draft}_` : seed}</span>
    </button>
  );
}

export function SeedAction({ id, rows, onChoose }: SeedRowProps & { id: string }) {
  return (
    <button className="value-row" {...rows.row(id)} onClick={() => onChoose(id)}>
      <div className="value-row-label">{useText(`${TEXTS}.${id}`)}</div>
    </button>
  );
}

/** What a seed is, what is wrong with the one typed, and the code of this game. */
export function SeedCard({ at, dealt }: { at: string; dealt: boolean }) {
  return dealt ? <DealtSeed at={at} /> : <SeedToCome at={at} />;
}

/** Before the game has the rules there is no seed yet. */
function SeedToCome({ at }: { at: string }) {
  const fixes = useText("orion.new_game.seed.fixes");
  const means = useText("orion.new_game.seed.off.about");
  return (
    <div className="setup-choice">
      <span className="setup-choice-name">{useText("orion.new_game.seed")}</span>
      {means !== "" && <span className="setup-choice-text">{means}</span>}
      <span className="setup-choice-text">{useText(ABOUT[at] ?? ABOUT[SEED]!)}</span>
      {fixes !== "" && <span className="setup-choice-needs">{fixes}</span>}
    </div>
  );
}

function DealtSeed({ at }: { at: string }) {
  const editing = useSetting(`${TEXTS}.editing`) === true;
  const invalid = useSetting(`${TEXTS}.invalid`) === true;
  const code = useSetting(`${TEXTS}.code`) ?? "";
  const typing = useText(`${TEXTS}.seed_typing`);
  const wrong = useText(`${TEXTS}.seed_invalid`);
  return (
    <div className="setup-choice">
      <span className="setup-choice-name">{useText("orion.new_game.seed")}</span>
      <span className="setup-choice-text">{useText(ABOUT[at] ?? ABOUT[SEED]!)}</span>
      {editing && <span className="setup-choice-typing">{typing}</span>}
      {invalid && !editing && <span className="setup-choice-needs">{wrong}</span>}
      <div className="setup-way on">
        <span className="setup-way-name">{useText(`${TEXTS}.code`, { code })}</span>
        <span className="setup-way-about">{useText("orion.new_game.code.about")}</span>
      </div>
    </div>
  );
}
