import { useCallback, useMemo, useRef, useState } from "react";
import { cue, useSetting, useStep } from "../../../../../../contract/game";
import { useText } from "../../../../../../contract/text";
import { FitText } from "../../../../../../parts/FitText";
import { useTicks } from "../../../../../../parts/use-ticks";
import type { Cell } from "../../../../../../screens/pause/player/chart/use-chart";
import { LetterPad } from "../search/LetterPad";
import { SearchField } from "../search/SearchField";
import { useSearch } from "../search/use-search";
import { useTreeText } from "../texts";
import type { Forest } from "../use-forest";
import { Chosen } from "./Chosen";
import { besideOnMap, isWay, layOutMap } from "./layout";
import { looksFor } from "./looks";
import { MapTile } from "./MapTile";
import { MapWays } from "./MapWays";
import { NameTag } from "./NameTag";
import { StageHead } from "./StageHead";
import "./map.css";

/** The small pictures change this many times a second. */
const IDLE_RATE = 2;

interface StageMapProps {
  forest: Forest;
  chosen: Cell;
  /** Whether the steps move the cursor of the map. */
  here: boolean;
  onChoose: (at: number) => void;
  /** Opens the branch of the chosen one. */
  onOpen: () => void;
  onLeave: () => void;
}

/** Every form there is on one page, stage by stage, and how the chosen one is related to them. */
export function StageMap({ forest, chosen, here, onChoose, onOpen, onLeave }: StageMapProps) {
  const { cells, families, outside } = forest;
  const layout = useMemo(() => layOutMap(cells, families.order), [cells, families]);
  const search = useSearch(cells, onChoose);
  const [onField, setOnField] = useState(false);
  const animated = useSetting("animated_icons") === true;
  const tick = useTicks(IDLE_RATE, animated);

  const open = () => {
    if (!chosen.raised) return;
    onOpen();
    cue("confirm");
  };
  const go = (to: number) => {
    onChoose(to);
    cue("move");
  };
  const startSearch = () => {
    setOnField(false);
    search.start();
  };

  useStep((step) => {
    if (!here || search.open) return;
    if (step === "cancel") onLeave();
    else if (onField) {
      if (step === "confirm") startSearch();
      else if (step === "down") setOnField(false);
    } else if (step === "confirm") open();
    else if (isWay(step)) {
      const to = besideOnMap(layout, chosen.at, step);
      if (to !== undefined) go(to);
      // The search is over the map.
      else if (step === "up") setOnField(true);
    }
  });

  // The same function for every tile and render, so that only those that change are drawn again.
  const picked = useRef<(at: number) => void>(go);
  picked.current = (at) => {
    setOnField(false);
    if (at === chosen.at && here) open();
    else go(at);
  };
  const pick = useCallback((at: number) => picked.current(at), []);

  const lookOf = looksFor(forest, chosen.at, search.query, search.hits);
  const tile = layout.tiles.get(chosen.at)!;
  return (
    <div className="astra-tree-page">
      <div className="astra-map-top">
        <SearchField search={{ ...search, start: startSearch }} at={here && onField} />
        {outside !== "" && <PartnerOutside name={outside} />}
        <Total cells={cells} />
      </div>
      {layout.blocks.map((block) => (
        <StageHead key={block.id} of={block} here={block.forms.includes(chosen)} />
      ))}
      <MapWays forest={forest} layout={layout} chosen={chosen.at} />
      {cells.map((form) => (
        <MapTile
          key={form.at}
          form={form}
          tile={layout.tiles.get(form.at)!}
          side={layout.side}
          look={lookOf(form.at)}
          second={animated && (tick + form.at) % 2 === 1}
          onPick={pick}
        />
      ))}
      <NameTag form={chosen} tile={tile} side={layout.side} />
      <div className="astra-map-foot">
        {search.open ? (
          <LetterPad search={search} />
        ) : (
          <Chosen forest={forest} form={chosen} onChoose={go} onOpen={open} />
        )}
      </div>
    </div>
  );
}

/** How many forms there are, and how many of them the player knows. */
function Total({ cells }: { cells: readonly Cell[] }) {
  const known = cells.filter(({ raised }) => raised).length;
  const words = useTreeText("total", "", { count: cells.length });
  return (
    <div className="astra-map-total">
      <span className="astra-map-sum">{String(known)}</span>
      <span>{words || `/ ${cells.length}`}</span>
    </div>
  );
}

/** A partner of a pack that gives it no place on the chart. */
function PartnerOutside({ name }: { name: string }) {
  const text = useText("pause_menu.chart_partner_outside", { name: useText(name) });
  return (
    <div className="astra-map-outside">
      <FitText text={text} room={330} size={20} />
    </div>
  );
}
