import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { rowsOf } from "../../parts/ListWindow";

const ROWS = 4;
const PLAYER_TEAM = 0;
const NEXT = "next";
const CHAMPION = "champion";

function Team({ team, won, points }: { team: number; won: number; points: number }) {
  const you = useText("curling.cup.you");
  const other = useText("curling.cup.team", { team: team + 1 });
  const record = useText("curling.cup.record", { won, points });
  const player = team === PLAYER_TEAM;
  return (
    <div className={`stones-team ${player ? "you" : ""}`}>
      <span>{player ? you : other}</span>
      <span>{record}</span>
    </div>
  );
}

function Result() {
  const result = useSetting("curling_cup.result") ?? "";
  const next = useText("curling.cup.next", { team: (useSetting("curling_cup.next") ?? 0) + 1 });
  const said = useText(result === "" || result === NEXT ? "" : `curling.cup.${result}`);
  return (
    <span className={`stones-result ${result === CHAMPION ? "champion" : ""}`}>
      {result === NEXT ? next : said}
    </span>
  );
}

/** The cup of the stones; between matches, everyone's record. */
export function CurlingCup({ standings }: { standings: boolean }) {
  const teams = usePlaces("curling_cup.row.<n>.team");
  const won = usePlaces("curling_cup.row.<n>.won");
  const points = usePlaces("curling_cup.row.<n>.points");
  const count = Math.min(ROWS, useSetting("curling_cup.rows") ?? 0);
  const match = {
    match: Math.floor(useSetting("curling_cup.match") ?? 0),
    matches: Math.floor(useSetting("curling_cup.matches") ?? 0),
  };
  return (
    <div className={`stones-cup ${standings ? "standings" : ""}`}>
      <span className="stones-cup-name">{useText(useSetting("curling_cup.name") ?? "")}</span>
      <span className="stones-cup-match">{useText("curling.cup.match", match)}</span>
      {rowsOf(count)
        .filter((at) => standings || teams.number(at) === PLAYER_TEAM)
        .map((at) => (
          <Team key={at} team={teams.number(at)} won={won.number(at)} points={points.number(at)} />
        ))}
      {standings && <Result />}
    </div>
  );
}
