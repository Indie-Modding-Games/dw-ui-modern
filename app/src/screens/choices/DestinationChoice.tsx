import { send, useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText, useTexts } from "../../contract/text";
import { PagedChoice } from "./PagedChoice";
import "../../styles/choices.css";

const NOWHERE = -1;

interface PlaceProps {
  name: string;
  map: string;
  shared: boolean;
  story: boolean;
}

function Place({ name, map, shared, story }: PlaceProps) {
  const both = useText("exploration.place", { name, map });
  const mark = useText("exploration.story");
  return (
    <>
      <span className="entry-text">{shared ? both : name}</span>
      {story && <span className="story-mark">{` · ${mark}`}</span>}
    </>
  );
}

/** Where to go, when several places are open at once. */
export function DestinationChoice() {
  const count = useSetting("exploration_places") ?? 0;
  const story = useSetting("exploration_story") ?? NOWHERE;
  const keys = usePlaces("exploration_place_name.<n>");
  const maps = usePlaces("exploration_place_map.<n>");
  const places = Array.from({ length: count }, (_, at) => `${at}`);
  const texts = useTexts(places.map((at) => keys.text(at)));
  const names = places.map((at, place) => texts[place] || maps.text(at));
  return (
    <PagedChoice
      look="places"
      title="exploration.title"
      count={count}
      start={story}
      startsOnLeave
      leave="exploration.stay"
      onChoose={(place) => send("choose_destination", place)}
      onLeave={() => send("stay_here", true)}
      labelOf={(place) => {
        const name = names[place] ?? "";
        const map = maps.text(`${place}`);
        const shared = name !== map && names.filter((other) => other === name).length > 1;
        return <Place name={name} map={map} shared={shared} story={place === story} />;
      }}
    >
      <span className="choice-note">{useText("exploration.subtitle")}</span>
    </PagedChoice>
  );
}
