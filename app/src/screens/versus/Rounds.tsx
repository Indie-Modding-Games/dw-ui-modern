import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText, useTexts } from "../../contract/text";
import { Bar, percentOf } from "../../parts/Bar";
import type { State, StepProps } from "./Setup";

type Fighter = Answer<"versus.fighters">[number];
type Line = Answer<"versus.log">[number];

const SIDES = [0, 1];
const MARKS = 6;
const MOST_LINES = 4;

const useScore = ({ wins: [host = 0, guest = 0] }: State) =>
  useText("versus.score", { host, guest });

function FighterLines({ of: fighter, mine }: { of: Fighter; mine: boolean }) {
  const { hp, max_hp, mp, max_mp } = fighter;
  const order = useText(mine ? fighter.command_key : "");
  const name = useText(mine ? "versus.match.you" : "versus.match.rival", { name: "", species: "" });
  const numbers = useText("versus.match.numbers", { hp, max_hp, mp, max_mp, command: order });
  const marks = fighter.finisher_ready ? MARKS : fighter.segments;
  return (
    <div className="versus-fighter">
      <span className="versus-fighter-name">{name}</span>
      <Bar look="versus-bar versus-life" fill={percentOf(hp, 0, max_hp)} />
      <Bar look="versus-bar versus-power" fill={percentOf(mp, 0, max_mp)} />
      <Bar look="versus-bar versus-finisher" fill={percentOf(marks, 0, MARKS)} />
      <span className="versus-numbers">{numbers}</span>
    </div>
  );
}

function LogLine({ of: line }: { of: Line }) {
  const { who, amount } = line;
  const move = useText(line.what_key);
  return <span className="versus-log">{useText(line.key, { who, move, amount })}</span>;
}

/** A battle in words, where the game has no arena for it. */
export function Match({ state }: StepProps) {
  const fighters = useQuery("versus.fighters");
  const log = useQuery("versus.log") ?? [];
  const { round, battles, clock } = state;
  const score = useScore(state);
  const [stalled, leave] = useTexts(["versus.match.stalled", "versus.match.leave"]);
  return (
    <>
      <span className="versus-top">
        {useText("versus.match.top", { round, battles, clock, score })}
      </span>
      {SIDES.map((side) => {
        const fighter = fighters?.[side];
        return fighter && <FighterLines key={side} of={fighter} mine={state.side === side} />;
      })}
      {log.slice(0, MOST_LINES).map((line, at) => (
        <LogLine key={at} of={line} />
      ))}
      {state.stalled && <p className="versus-warning">{stalled}</p>}
      {state.leave_asked && <p className="versus-warning">{leave}</p>}
    </>
  );
}

export function Intermission({ state }: StepProps) {
  const outcome = useQuery("versus.results")?.rounds.at(-1) ?? "draw";
  const { round } = state;
  return (
    <>
      <p>{useText(`versus.intermission.${outcome}`, { round })}</p>
      <p>{useScore(state)}</p>
    </>
  );
}

export function Result({ state }: StepProps) {
  const results = useQuery("versus.results");
  const rounds = results?.rounds ?? [];
  const said = useTexts(rounds.map((outcome) => `versus.outcome.${outcome}`));
  return (
    <>
      <p>{useText(results ? `versus.result.${results.winner}` : "")}</p>
      <p>{useScore(state)}</p>
      <p className="versus-about">{said.join(" · ")}</p>
    </>
  );
}
