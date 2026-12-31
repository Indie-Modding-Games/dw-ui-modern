import { useHostState } from "@adoriona/orion-react";
import { useEffect, useState } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { keepPlan, type Plan, useKeptPlan } from "../../contract/screens/new_game/plan";
import { FIRST_RULES, type Rules, rulesetOf } from "../../contract/screens/new_game/ruleset";
import {
  LEARN,
  NOTHING,
  presetOf,
  type Shuffle,
  SHUFFLED,
  useShuffle,
} from "../../contract/screens/new_game/shuffle";
import { Scrim } from "../../parts/Scrim";
import { Scenery } from "../title/Scenery";
import { ruleChoices, RULES_TITLE, SHUFFLE_TITLE, shuffleChoices } from "./choices";
import { PASTE, RESEED, SEED } from "./Seed";
import { SetupWindow } from "./SetupWindow";

/**
 * A new game is one window. The game opens it twice: it asks for the rules, and once it has them for the
 * randomizer, which is the only one that takes a seed. The player goes from one to the other only to write it.
 */
function useRuleChoices(rules: Rules, set?: (rules: Rules) => void) {
  const offered = {
    all: useSetting("new_game_rules.all") === true,
    mega: useSetting("new_game_rules.mega") === true,
  };
  const ruleset = rulesetOf({
    ...rules,
    all: rules.all && offered.all,
    mega: rules.mega && offered.mega,
  });
  return { ruleset, section: { title: RULES_TITLE, choices: ruleChoices(rules, offered, set) } };
}

export function NewGameRules() {
  const [rules, setRules] = useState(FIRST_RULES);
  const [shuffle, setShuffle] = useState(NOTHING);
  const { ruleset, section } = useRuleChoices(rules, setRules);
  // What was chosen for a game that did not start is no longer wanted.
  useEffect(() => keepPlan(null), []);

  const go = (next: Plan["next"]) => {
    keepPlan({ rules, shuffle, next });
    send("new_game_rules", ruleset);
  };
  const back = () => send("new_game_rules_back", true);
  useStep((step) => {
    if (step === "cancel" || step === "menu") back();
  });
  return (
    <SetupWindow
      sections={[
        section,
        {
          title: SHUFFLE_TITLE,
          choices: shuffleChoices(shuffle, setShuffle),
          seed: { rows: [SEED, PASTE], onChoose: (id) => go(id === PASTE ? "paste" : "edit") },
        },
      ]}
      onStart={() => go("start")}
      onBack={back}
    />
  );
}

export function NewGameRandomizer() {
  const { plan, giving } = useKeptPlan();
  if (giving) return <Scrim look="scrim title-back" back={<Scenery soft />} />;
  return <WithSeed rules={plan?.rules} />;
}

const ask = (what: string) => send("new_game_randomizer", what);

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

/** The same window once the game has the rules, which stay as they were chosen. */
function WithSeed({ rules }: { rules: Rules | undefined }) {
  const shuffle = useShuffle();
  const { section } = useRuleChoices(rules ?? FIRST_RULES);
  const editing = useSetting("new_game_randomizer.editing") === true;
  const gamepad = useHostState("host.device") === "gamepad";
  useStep((step) => {
    const back = step === "cancel" || step === "menu";
    if (editing && back) ask("erase");
    else if (editing && step === "confirm" && gamepad) ask("commit");
    else if (back && !editing) ask("back");
  });
  const orderOf = (id: string) => (id === SEED ? (editing ? "commit" : "edit") : id);
  return (
    <SetupWindow
      sections={[
        ...(rules ? [section] : []),
        {
          title: SHUFFLE_TITLE,
          choices: shuffleChoices(shuffle, (wanted) => askFor(shuffle, wanted)),
          seed: { rows: [SEED, PASTE, RESEED], onChoose: (id) => ask(orderOf(id)) },
        },
      ]}
      first={SEED}
      editing={editing}
      onStart={() => ask("start")}
      onBack={() => ask("back")}
    />
  );
}
