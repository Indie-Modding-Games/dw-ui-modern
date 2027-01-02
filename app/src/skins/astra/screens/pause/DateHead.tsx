import bits from "../../../../assets/market/bits.png";
import { useSetting } from "../../../../contract/game";
import { useQuery } from "../../../../contract/query";
import { useText } from "../../../../contract/text";

const two = (value: number): string => String(value).padStart(2, "0");

/** When it is, and the money. */
export function DateHead() {
  const clock = useQuery("clock.now");
  const season = useSetting("season") ?? "";
  const seasonName = useText(season && `pause_menu.season.${season}`);
  const date = useText("pause_menu.date", { year: clock?.year ?? 0, day: clock?.day ?? 0 });
  const name = useText("common.bits");
  // The bag only tells it once it has been open.
  const inBag = useSetting("bag.money") ?? 0;
  const money = useQuery("player.profile")?.bits ?? inBag;
  return (
    <div className="astra-pause-head">
      {seasonName !== "" && <span className="astra-pause-season">{seasonName}</span>}
      <span className="astra-pause-date">{date}</span>
      {clock && (
        <span className="astra-pause-hour">{`${two(clock.hour)}:${two(clock.minute)}`}</span>
      )}
      <div className="astra-pause-money">
        <img className="astra-pause-coin" src={bits} />
        <span className="astra-pause-bits">{name}</span>
        <span>{String(money)}</span>
      </div>
    </div>
  );
}
