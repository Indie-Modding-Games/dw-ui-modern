import { useEffect, useState } from "react";
import { send, useSetting, useStep } from "../../../contract/game";
import { keepPlan } from "../../../contract/screens/new_game/plan";
import { FIRST_RULES, rulesetOf } from "../../../contract/screens/new_game/ruleset";
import { NOTHING } from "../../../contract/screens/new_game/shuffle";
import { Prompt } from "../../../parts/Prompt";
import { useRing } from "../../../parts/use-ring";
import { useRows } from "../../../parts/use-rows";
import { ChangeHint } from "../../../screens/pause/OptionActions";
import { ChoiceCard } from "./new-game/ChoiceCard";
import {
  RULES_TITLE,
  ruleChoices,
  seedChoice,
  SHUFFLE_TITLE,
  shuffleChoices,
} from "./new-game/choices";
import { idsOf, NewGameWindow, ringOf, ROOM, type Section, START } from "./new-game/NewGameWindow";
import { Summary } from "./new-game/Summary";

export const room = ROOM;

/** The rules and what is left to chance, chosen at once: the game asks for the second part by itself later. */
export default function AstraNewGame() {
  const offered = {
    all: useSetting("new_game_rules.all") === true,
    mega: useSetting("new_game_rules.mega") === true,
  };
  const [rules, setRules] = useState(FIRST_RULES);
  const [shuffle, setShuffle] = useState(NOTHING);
  const [writes, setWrites] = useState(false);
  const sections: readonly Section[] = [
    { title: RULES_TITLE, choices: ruleChoices(rules, offered, setRules) },
    {
      title: SHUFFLE_TITLE,
      choices: [...shuffleChoices(shuffle, setShuffle), seedChoice(writes, setWrites)],
    },
  ];
  const choices = sections.flatMap((section) => section.choices);
  const rows = useRows(START);
  useRing(rows, ringOf(idsOf(sections)));
  // What was chosen for a game that did not start is no longer wanted.
  useEffect(() => keepPlan(null), []);

  const start = () => {
    keepPlan({ shuffle, seed: writes });
    send(
      "new_game_rules",
      rulesetOf({ ...rules, all: rules.all && offered.all, mega: rules.mega && offered.mega }),
    );
  };
  const back = () => send("new_game_rules_back", true);
  useStep((step) => {
    if (step === "cancel" || step === "menu") back();
  });
  const focused = choices.find(({ id }) => id === rows.focused);
  return (
    <NewGameWindow
      sections={sections}
      rows={rows}
      about={
        focused ? <ChoiceCard key={focused.id} choice={focused} /> : <Summary choices={choices} />
      }
      start={
        writes
          ? { own: "next", game: "new_game_rules.start" }
          : { own: "", game: "new_game_rules.start" }
      }
      onStart={start}
      onBack={back}
      foot={
        <>
          <ChangeHint />
          <Prompt action="confirm" text="common.accept" />
          <Prompt action="cancel" text="common.back" />
        </>
      }
    />
  );
}
