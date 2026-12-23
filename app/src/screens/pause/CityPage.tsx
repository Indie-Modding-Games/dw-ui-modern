import { useMemo, useState } from "react";
import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { Prompt, Prompts } from "../../parts/Prompt";
import { PackIcon } from "../../parts/PackIcon";
import { useRows } from "../../parts/use-rows";
import { useTicks } from "../../parts/use-ticks";

const ICON = 16;
const ICON_SIZE = 48;
const TICKS_A_SECOND = 20;
/** An icon changes its picture every half turn, each a little after the one before. */
const TURN = 20;
const STAGGER = 3;

interface Resident {
  name: string;
  source: string;
  left: number;
  top: number;
  level: number;
  points: number;
  here: boolean;
}

const listOf = (text: string | null | undefined) => (text ? text.split(",") : []);

function useResidents(): Resident[] {
  const species = useSetting("player.city.species");
  const ids = useSetting("player.city.ids");
  const levels = useSetting("player.city.levels");
  const points = useSetting("player.city.points");
  const recruited = useSetting("player.city.recruited");
  const names = usePlaces("player.chart.<n>.name");
  const sources = usePlaces("player.chart.<n>.source");
  const chartIds = usePlaces("player.chart.<n>.id");
  const numbers = usePlaces("player.chart.<n>.<id>");
  return useMemo(() => {
    const placeOf = new Map<string, string>();
    for (let at = 0; at < names.rows; ++at) {
      placeOf.set(numbers.text(`${at}.index`), `${at}`);
      if (chartIds.text(`${at}`) !== "") placeOf.set(chartIds.text(`${at}`), `${at}`);
    }
    const [idList, levelList, pointList, hereList] = [ids, levels, points, recruited].map((text) =>
      listOf(text),
    );
    return listOf(species).map((one, at) => {
      const place = placeOf.get(idList![at] ?? "") ?? placeOf.get(one) ?? "";
      return {
        name: names.text(place),
        source: sources.text(place),
        left: numbers.number(`${place}.u`),
        top: numbers.number(`${place}.v`),
        level: Number(levelList![at] ?? 0),
        points: Number(pointList![at] ?? 0),
        here: hereList![at] === "1",
      };
    });
  }, [species, ids, levels, points, recruited, names, sources, chartIds, numbers]);
}

const greyed = (source: string) => `${source}${source.includes("?") ? "&" : "?"}tone=grey`;

function ResidentIcon({ resident, second }: { resident: Resident; second: boolean }) {
  if (resident.source === "") return null;
  const left = resident.left + (second ? ICON : 0);
  return (
    <PackIcon
      icon={`/${resident.here ? resident.source : greyed(resident.source)}`}
      rect={`${left} ${resident.top} ${ICON} ${ICON}`}
      size={ICON_SIZE}
    />
  );
}

export function CityPage() {
  const residents = useResidents();
  const animated = useSetting("animated_icons") === true;
  const tick = useTicks(TICKS_A_SECOND, animated);
  const [chosen, choose] = useState(0);
  const rows = useRows("0");
  const prosperity = useSetting("player.city.prosperity") ?? 0;
  const prosperityLabel = useText("pause_menu.city_prosperity");
  const resident = residents[chosen];
  const moved = (at: number) => animated && (tick + at * STAGGER) % TURN >= TURN / 2;
  return (
    <div className="panel city-page">
      <span className="title ruled">{useText("pause_menu.player_tab_city")}</span>
      <div className="city-head">
        <span className="city-label">{prosperityLabel}</span>
        <span className="city-prosperity">{prosperity}</span>
        <span className="city-label residents">{useText("pause_menu.city_residents")}</span>
        <span className="city-count">
          {`${useSetting("player.city.residents") ?? 0}/${useSetting("player.city.total") ?? 0}`}
        </span>
      </div>
      <div className="city-grid">
        {residents.map((one, at) => {
          const focus = rows.row(`${at}`);
          return (
            <button
              key={at}
              className={`city-cell ${one.here ? `city-level-${one.level}` : ""}`}
              ref={focus.ref}
              tabIndex={focus.tabIndex}
              onFocus={() => {
                focus.onFocus();
                choose(at);
              }}
            >
              <ResidentIcon resident={one} second={one.here && moved(at)} />
            </button>
          );
        })}
      </div>
      <div className="city-foot">
        <span>{resident?.name || `${prosperityLabel} ${prosperity}`}</span>
        <span className="city-points">{resident ? `+${resident.points}` : ""}</span>
      </div>
      <Prompts>
        <Prompt action="cancel" text="common.back" />
      </Prompts>
    </div>
  );
}
