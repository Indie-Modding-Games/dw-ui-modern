import type { ComponentType } from "react";
import { act, useStep } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { AcceptPrompts } from "../../parts/Prompt";
import { Banner } from "../battle/Opening";
import { MatchHud } from "./MatchHud";
import { Hosting, Joining, JoinEntry, Stopped, WaitingLineup } from "./Meeting";
import { Lineup, SavePick } from "./Partners";
import { Intermission, Match, Result } from "./Rounds";
import { ScoreBoard } from "./ScoreBoard";
import { HostSetup, Menu, type StepProps } from "./Setup";
import { SafeArea } from "../../parts/SafeArea";
import { Scrim } from "../../parts/Scrim";
import { WireBack } from "../../parts/WireBack";
import "../../styles/battle.css";
import "../../styles/versus.css";
import "../../styles/versus-arena.css";

const STEPS: Readonly<Record<string, ComponentType<StepProps>>> = {
  menu: Menu,
  host_setup: HostSetup,
  hosting: Hosting,
  join_entry: JoinEntry,
  joining: Joining,
  save_pick: SavePick,
  lineup: Lineup,
  waiting_lineup: WaitingLineup,
  match: Match,
  intermission: Intermission,
  result: Result,
  error: Stopped,
};
const ON_ARENA: readonly string[] = ["match", "intermission"];
const WITH_HUD: readonly string[] = ["banner", "fight", "ending"];

function Arena({ state }: StepProps) {
  const pieces = useQuery("battle.intro", ["versus.changed"])?.pieces;
  const shown = state.arena ?? "";
  return (
    <>
      {WITH_HUD.includes(shown) && <MatchHud state={state} />}
      {shown === "banner" && pieces && <Banner pieces={pieces} />}
      {shown === "score" && (
        <SafeArea centred>
          <ScoreBoard state={state} />
        </SafeArea>
      )}
    </>
  );
}

function Steps({ state }: StepProps) {
  const title = useText("versus.title");
  const Step = STEPS[state.view];
  return (
    <SafeArea centred>
      <Scrim look="scrim versus-scrim" back={<WireBack />}>
        <div className="panel">
          <span className="title ruled">{title}</span>
          {Step && <Step state={state} />}
          <AcceptPrompts />
        </div>
      </Scrim>
    </SafeArea>
  );
}

/** Two players one against the other: how they meet, their battles and the score. */
export function Versus() {
  const state = useQuery("versus.state");
  useStep((step) => act("versus.step", step));
  if (!state) return null;
  const onArena = state.arena !== null && ON_ARENA.includes(state.view);
  return onArena ? <Arena state={state} /> : <Steps state={state} />;
}
