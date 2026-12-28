import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { PagedChoice } from "../choices/PagedChoice";

function Bait({ name, count }: { name: string; count: number }) {
  const item = useText(name) || "?";
  return (
    <span className="entry-text">
      {useText("fishing.bait.entry", { item, count: `${count}`.padStart(2) })}
    </span>
  );
}

/** What goes on the hook. */
export function FishingBait() {
  const count = useSetting("fishing_baits") ?? 0;
  const names = usePlaces("fishing_bait_name.<n>");
  const counts = usePlaces("fishing_bait_count.<n>");
  return (
    <PagedChoice
      look="baits"
      title="fishing.bait.title"
      count={count}
      startsOnLeave={count === 0}
      leave="fishing.bait.none"
      onChoose={(bait) => send("choose_bait", bait)}
      onLeave={() => send("no_bait", true)}
      labelOf={(bait) => <Bait name={names.text(`${bait}`)} count={counts.number(`${bait}`)} />}
    />
  );
}
