import { useHostState } from "@adoriona/orion-react";
import { send, useSetting, useStep } from "../../../contract/game";
import { useKeptPlan } from "../../../contract/screens/new_game/plan";
import {
  LEARN,
  presetOf,
  type Shuffle,
  SHUFFLED,
  useShuffle,
} from "../../../contract/screens/new_game/shuffle";
import { Scrim } from "../../../parts/Scrim";
import { TextFieldPrompts } from "../../../parts/TextFieldPrompts";
import { useRing } from "../../../parts/use-ring";
import { useRows } from "../../../parts/use-rows";
import { Scenery } from "../../../screens/title/Scenery";
import { ChoiceCard } from "./new-game/ChoiceCard";
import { SEED_TITLE, SHUFFLE_TITLE, shuffleChoices } from "./new-game/choices";
import {
  BACK,
  idsOf,
  NewGameWindow,
  ringOf,
  ROOM,
  type Section,
  START,
} from "./new-game/NewGameWindow";
import { PASTE, RESEED, SEED, SeedAction, SeedCard, SeedField } from "./new-game/Seed";
import { Summary } from "./new-game/Summary";

export const room = ROOM;

const ask = (what: string) => send("new_game_randomizer", what);

/** The step of the seed. With no seed to write it only gives the game what was chosen beside the rules. */
export default function AstraRandomizer() {
  return useKeptPlan() ? <Scrim look="scrim title-back" back={<Scenery soft />} /> : <SeedWindow />;
}

/** A row changes one thing at a time, and the preset all of them. The game only turns the chance to learn forward. */
function askFor(now: Shuffle, wanted: Shuffle): void {
  const preset = presetOf(wanted);
  if (preset !== "custom") {
    ask(`preset:${preset}`);
    return;
  }
  const chances: readonly string[] = LEARN;
  const turns = chances.indexOf(wanted.learn) - chances.indexOf(now.learn) + chances.length;
  for (let turn = 0; turn < turns % chances.length; turn++) ask("learn");
  const toggled = SHUFFLED.find((name) => now[name] !== wanted[name]);
  if (toggled) ask(`toggle:${toggled}`);
}

function SeedWindow() {
  const shuffle = useShuffle();
  const editing = useSetting("new_game_randomizer.editing") === true;
  const gamepad = useHostState("host.device") === "gamepad";
  const rows = useRows(SEED, !editing);
  const field = { id: SEED, row: <SeedField rows={rows} onChoose={ask} /> };
  const paste = { id: PASTE, row: <SeedAction id={PASTE} rows={rows} onChoose={ask} /> };
  const reseed = { id: RESEED, row: <SeedAction id={RESEED} rows={rows} onChoose={ask} /> };
  const choices = shuffleChoices(shuffle, (wanted) => askFor(shuffle, wanted));
  const sections: readonly Section[] = [
    { title: SHUFFLE_TITLE, choices },
    { title: SEED_TITLE, choices: [], more: [field, paste, reseed] },
  ];
  useRing(rows, editing ? {} : ringOf(idsOf(sections)));
  useStep((step) => {
    const back = step === "cancel" || step === "menu";
    if (editing && back) ask("erase");
    else if (editing && step === "confirm" && gamepad) ask("commit");
    else if (back && !editing) ask("back");
  });
  const focused = choices.find(({ id }) => id === rows.focused);
  const atEnd = rows.focused === START || rows.focused === BACK;
  return (
    <NewGameWindow
      sections={sections}
      rows={rows}
      about={
        focused ? (
          <ChoiceCard key={focused.id} choice={focused} />
        ) : atEnd ? (
          <Summary choices={choices} />
        ) : (
          <SeedCard at={rows.focused || SEED} />
        )
      }
      start={{ own: "", game: "new_game_rules.start" }}
      onStart={() => ask("start")}
      onBack={() => ask("back")}
      foot={<TextFieldPrompts editing={editing} confirm="common.accept" cancel="common.back" />}
    />
  );
}
