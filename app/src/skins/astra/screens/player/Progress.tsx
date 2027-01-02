import { Bar, percentOf } from "../../../../parts/Bar";
import { FitText } from "../../../../parts/FitText";
import { useChart } from "../../../../screens/pause/player/chart/use-chart";
import type { Tab } from "../../../../screens/pause/player/tabs";
import { useNumbers } from "../../../../screens/pause/player/use-numbers";
import { useResidents } from "../../../../screens/pause/player/use-residents";
import { usePlayerText } from "./texts";

const ROOM = 186;

/** How much there is of what the other pages keep; each opens its page. */
export function Progress({ onTab }: { onTab: (tab: Tab) => void }) {
  const { cells } = useChart();
  const cards = useNumbers("player.cards.copies");
  const residents = useResidents();
  return (
    <div className="astra-player-box progress">
      <Share
        name={usePlayerText("forms", "pause_menu.player_tab_chart")}
        had={cells.filter(({ raised }) => raised).length}
        all={cells.length}
        onPick={() => onTab("chart")}
      />
      <Share
        name={usePlayerText("cards", "pause_menu.player_tab_card")}
        had={cards.filter((copies) => copies > 0).length}
        all={cards.length}
        onPick={() => onTab("card")}
      />
      <Share
        name={usePlayerText("residents", "pause_menu.city_residents")}
        had={residents.filter(({ here }) => here).length}
        all={residents.length}
        onPick={() => onTab("city")}
      />
    </div>
  );
}

interface ShareProps {
  name: string;
  had: number;
  all: number;
  onPick: () => void;
}

function Share({ name, had, all, onPick }: ShareProps) {
  return (
    <div className="astra-share" onClick={onPick}>
      <FitText text={name} room={ROOM} size={22} />
      <div className="astra-share-count">
        <span className="astra-share-had">{String(had)}</span>
        <span>{`/ ${all}`}</span>
      </div>
      <Bar fill={percentOf(had, 0, all)} look={`astra-share-bar ${had === all ? "whole" : ""}`} />
    </div>
  );
}
