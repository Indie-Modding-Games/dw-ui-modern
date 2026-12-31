import { useSetting } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import type { Rows } from "../../../../parts/use-rows";
import { useNewGameText } from "./texts";

export const SEED = "seed";
export const PASTE = "paste";
export const RESEED = "reseed";

const TEXTS = "new_game_randomizer";
const ABOUT: Readonly<Record<string, { own: string; game: string }>> = {
  [SEED]: { own: "write.about", game: `${TEXTS}.about_seed` },
  [PASTE]: { own: "paste.about", game: `${TEXTS}.about_paste` },
  [RESEED]: { own: "reseed.about", game: `${TEXTS}.about_reseed` },
};

interface SeedRowProps {
  rows: Rows;
  /** Asks the game for something of its page. */
  onChoose: (what: string) => void;
}

/** The seed, or what is typed of another one. */
export function SeedField({ rows, onChoose }: SeedRowProps) {
  const editing = useSetting(`${TEXTS}.editing`) === true;
  const draft = useSetting(`${TEXTS}.draft`) ?? "";
  const seed = useSetting(`${TEXTS}.seed`) ?? "";
  return (
    <button
      className={`astra-setting ${editing ? "astra-typing" : ""}`}
      {...rows.row(SEED)}
      onClick={() => onChoose(editing ? "commit" : "edit")}
    >
      <div className="astra-setting-label">
        {useNewGameText({ own: "seed", game: `${TEXTS}.seed` })}
      </div>
      <span className="astra-setting-info">{editing ? `${draft}_` : seed}</span>
    </button>
  );
}

export function SeedAction({ id, rows, onChoose }: SeedRowProps & { id: string }) {
  return (
    <button className="astra-setting" {...rows.row(id)} onClick={() => onChoose(id)}>
      <div className="astra-setting-label">{useText(`${TEXTS}.${id}`)}</div>
    </button>
  );
}

/** What a seed is, what is wrong with the one typed, and the code of this game. */
export function SeedCard({ at }: { at: string }) {
  const editing = useSetting(`${TEXTS}.editing`) === true;
  const invalid = useSetting(`${TEXTS}.invalid`) === true;
  const code = useSetting(`${TEXTS}.code`) ?? "";
  const typing = useText(`${TEXTS}.seed_typing`);
  const wrong = useText(`${TEXTS}.seed_invalid`);
  return (
    <div className="astra-choice">
      <span className="astra-choice-name">
        {useNewGameText({ own: "seed", game: `${TEXTS}.seed` })}
      </span>
      <span className="astra-choice-text">{useNewGameText(ABOUT[at] ?? ABOUT[SEED]!)}</span>
      {editing && <span className="astra-choice-typing">{typing}</span>}
      {invalid && !editing && <span className="astra-choice-needs">{wrong}</span>}
      <div className="astra-side on">
        <span className="astra-side-name">{useText(`${TEXTS}.code`, { code })}</span>
        <span className="astra-side-about">{useNewGameText({ own: "code.about", game: "" })}</span>
      </div>
    </div>
  );
}
