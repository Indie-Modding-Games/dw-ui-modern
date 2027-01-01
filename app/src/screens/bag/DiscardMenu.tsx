import "../../styles/list-window.css";
import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { DescriptionBox } from "../../parts/DescriptionBox";
import { GameList } from "../../parts/GameList";
import { LIST_ROWS } from "../../parts/ListWindow";
import { Prompt } from "../../parts/Prompt";
import { tapRow, tapSide, useListWheel } from "../../parts/taps";
import { YesNoBox } from "../../parts/YesNoBox";

const press = (step: string) => send("discard_action", step);

function Question() {
  const text = useSetting("discard.confirm_key") ?? "";
  const choice = useSetting("discard.choice") ?? 0;
  return <YesNoBox text={text} choice={choice} onSide={(side) => tapSide(press, side)} />;
}

function Description() {
  const text = useSetting("discard.description_key") ?? "";
  return (
    <DescriptionBox text={text} species={useSetting("discard.description_species_key") ?? ""} />
  );
}

/** What to throw away when the bag is full; the game moves the cursor. */
export function DiscardMenu() {
  const phase = useSetting("discard.phase");
  const columns = {
    name: usePlaces("discard.row.<n>.name"),
    icon: usePlaces("discard.row.<n>.icon"),
    iconRect: usePlaces("discard.row.<n>.icon_rect"),
    count: usePlaces("discard.row.<n>.count"),
    choosable: usePlaces("discard.row.<n>.choosable"),
  };
  const place = {
    cursor: useSetting("discard.cursor") ?? 0,
    top: useSetting("discard.top") ?? 0,
    total: useSetting("discard.total") ?? 0,
  };
  const choosing = phase === "list";
  const cancellable = useSetting("discard.cancellable") === true;
  useStep(press);
  useListWheel(press, place, LIST_ROWS, choosing);
  return (
    <>
      <GameList
        columns={columns}
        {...place}
        onRow={choosing ? (row) => tapRow(press, place, row) : undefined}
      />
      <div className="list-prompts">
        <Prompt action="confirm" text="common.accept" />
        {cancellable && <Prompt action="cancel" text="common.back" />}
      </div>
      {phase === "confirm" && <Question />}
      {phase === "description" && <Description />}
    </>
  );
}
