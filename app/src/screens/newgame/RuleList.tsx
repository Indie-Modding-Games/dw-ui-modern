import { useState } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { AcceptPrompts } from "../../parts/Prompt";
import { useRing } from "../../parts/use-ring";
import { useRows } from "../../parts/use-rows";
import { SwitchEntry } from "./RuleEntry";
import { Scrim } from "../../parts/Scrim";
import "../../styles/new-game.css";
import { Scenery } from "../title/Scenery";

function rulesOf(all: boolean, hidden: boolean, mega: boolean): string {
  const base = hidden ? (mega ? "oculto_mega" : "oculto") : "";
  if (!all) return base || "original";
  return base ? `todas_${base}` : "todas";
}

const About = ({ text }: { text: string }) => <div className="rule-about">{useText(text)}</div>;

/** What a new game changes of the original. */
export function RuleList() {
  const allOffered = useSetting("new_game_rules.all") === true;
  const megaOffered = useSetting("new_game_rules.mega") === true;
  const [all, setAll] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [mega, setMega] = useState(false);
  const rows = useRows("rules-start");
  const last = hidden && megaOffered ? "rules-mega" : "rules-hidden";
  useRing(rows, { down: { [last]: "rules-start" } });
  const back = () => send("new_game_rules_back", true);
  useStep((step) => {
    if (step === "cancel" || step === "menu") back();
  });
  const start = () =>
    send("new_game_rules", rulesOf(all && allOffered, hidden, hidden && mega && megaOffered));
  return (
    <Scrim look="scrim title-back" back={<Scenery soft />}>
      <div className="panel new-game rules" data-focus-wrap="vertical">
        <span className="title ruled">{useText("new_game_rules.title")}</span>
        {allOffered && (
          <>
            <SwitchEntry
              id="rules-all"
              text="new_game_rules.all"
              on={all}
              focus={rows.row("rules-all")}
              onChoose={() => setAll(!all)}
            />
            <About text={`new_game_rules.all_${all ? "on" : "off"}`} />
          </>
        )}
        <SwitchEntry
          id="rules-hidden"
          text="new_game_rules.hidden"
          on={hidden}
          focus={rows.row("rules-hidden")}
          onChoose={() => {
            setHidden(!hidden);
            setMega(false);
          }}
        />
        <About text={`new_game_rules.hidden_${hidden ? "on" : "off"}`} />
        {hidden && megaOffered && (
          <>
            <SwitchEntry
              id="rules-mega"
              text="new_game_rules.mega"
              on={mega}
              focus={rows.row("rules-mega")}
              onChoose={() => setMega(!mega)}
            />
            <About text="new_game_rules.mega_about" />
          </>
        )}
        <div className="new-game-ends">
          <Entry
            id="rules-start"
            look="go"
            text="new_game_rules.start"
            focus={rows.row("rules-start")}
            onChoose={start}
          />
          <Entry
            id="rules-back"
            text="common.back"
            focus={rows.row("rules-back")}
            onChoose={back}
          />
        </div>
        <AcceptPrompts />
      </div>
    </Scrim>
  );
}
