import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { BitsBox } from "../../parts/BitsBox";
import { RowTaps } from "../../parts/RowTaps";
import { SpeakerBox } from "../../parts/SpeakerBox";
import { tapAnswer, tapRow, useListWheel } from "../../parts/taps";
import "../../styles/bird-transport.css";
import "../../styles/game-rule.css";
import "../../styles/list-window.css";

const CURSOR_TOP = 54;
const ROW = 54;
const LISTED: readonly string[] = ["list", "confirm", "choice"];

const press = (step: string) => send("bird_action", step);

function Place({ name, cost, affordable }: { name: string; cost: string; affordable: boolean }) {
  return (
    <div className={`place-row ${affordable ? "" : "stuck"}`}>
      <span className="place-name">{useText(name).trim()}</span>
      <span className="place-cost">{cost}</span>
    </div>
  );
}

function PlaceList({ choosing }: { choosing: boolean }) {
  const names = usePlaces("bird.row.<n>.name");
  const costs = usePlaces("bird.row.<n>.cost");
  const affordable = usePlaces("bird.row.<n>.affordable");
  const total = useSetting("bird.total") ?? 0;
  const cursor = useSetting("bird.cursor") ?? 0;
  const place = { cursor, top: 0, total };
  useListWheel(press, place, total, choosing);
  return (
    <div className="place-list">
      <span className="place-label">{useText("list_labels.place")}</span>
      <span className="place-label point">{useText("list_labels.point")}</span>
      <div className="game-rule" />
      <div className="place-track" />
      <div className="place-bar" />
      <div className="list-cursor" style={{ top: CURSOR_TOP + ROW * cursor }} />
      <div className="place-rows">
        {Array.from({ length: total }, (_, row) => `${row}`).map((at) => (
          <Place
            key={at}
            name={names.text(at)}
            cost={costs.text(at)}
            affordable={affordable.on(at)}
          />
        ))}
      </div>
      {choosing && (
        <RowTaps
          top={CURSOR_TOP}
          row={ROW}
          shown={total}
          onRow={(row) => tapRow(press, place, row)}
        />
      )}
    </div>
  );
}

/** Where the bird can take the player, and what it costs. */
export function BirdTransport() {
  const phase = useSetting("bird.phase") ?? "";
  const answers = phase === "choice";
  const player = useSetting("bird.player") ?? "";
  const speaker = useText(useSetting("bird.speaker") ?? "");
  const chosen = useSetting("bird.choice") ?? 0;
  const bits = (
    <BitsBox
      text={useSetting("bird.bits_key") ?? ""}
      money={useSetting("bird.money") ?? 0}
      look="shop high"
    />
  );
  useStep(press);
  return (
    <>
      {LISTED.includes(phase) && bits}
      {LISTED.includes(phase) && <PlaceList choosing={phase === "list"} />}
      <SpeakerBox
        look="counter"
        speaker={answers ? player : speaker}
        player={answers}
        text={useText(useSetting("bird.line_key") ?? "")}
        chosen={answers ? chosen : undefined}
        onAnswer={(answer) => tapAnswer(press, chosen, answer)}
        waits={phase === "greeting" || phase === "farewell"}
      />
    </>
  );
}
