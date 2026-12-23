import "../../styles/list-window.css";
import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { DescriptionBox } from "../../parts/DescriptionBox";
import { GameList } from "../../parts/GameList";
import { Prompt } from "../../parts/Prompt";
import { YesNoBox } from "../../parts/YesNoBox";

function Question() {
  const text = useSetting("discard.confirm_key") ?? "";
  return <YesNoBox text={text} choice={useSetting("discard.choice") ?? 0} />;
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
  const cursor = useSetting("discard.cursor") ?? 0;
  const top = useSetting("discard.top") ?? 0;
  const total = useSetting("discard.total") ?? 0;
  const cancellable = useSetting("discard.cancellable") === true;
  useStep((step) => send("discard_action", step));
  return (
    <>
      <GameList columns={columns} cursor={cursor} top={top} total={total} />
      <div className="list-prompts">
        <Prompt action="confirm" text="common.accept" />
        {cancellable && <Prompt action="cancel" text="common.back" />}
      </div>
      {phase === "confirm" && <Question />}
      {phase === "description" && <Description />}
    </>
  );
}
