import { useEffect, useRef, useState } from "react";
import { cue, useSetting, useStep, useWheel } from "../../../../contract/game";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { useTicks } from "../../../../parts/use-ticks";
import { ICON_RATE, isSecondIdle } from "../SmallSpecies";
import { TabPrompts } from "../TabPrompts";
import type { TabProps } from "../tabs";
import { ChartCell, isFlashing, placeOf } from "./ChartCell";
import { ChartTree } from "./ChartTree";
import { PAGE_HEIGHT, STAGE_BOXES } from "./layout";
import { beside, landing } from "./move";
import { type Cell, useChart } from "./use-chart";
import { useOpening } from "./use-opening";
import { useSlide } from "./use-slide";
import { stageOf } from "../../../../parts/stages";
import { useTree } from "./tree";
import "../../../../styles/player-chart.css";
import "../../../../styles/stages.css";

const PROMPTS_ROOM = 520;
const TURNS: Readonly<Record<string, number>> = { up: -1, down: 1 };
const DIRECTIONS = new Set(["up", "down", "left", "right"]);

/** Where the chart was left, for the option that remembers it. */
let left: { page: number; at: number; opened: boolean } | null = null;

function StageBoxes({ page }: { page: number }) {
  return (
    <>
      {STAGE_BOXES.map((stage) => (
        <div
          key={stage}
          className={`chart-stage of-${stage} stage-box ${stageOf(stage + 1)}`}
          style={{ top: page * PAGE_HEIGHT + 21 }}
        />
      ))}
    </>
  );
}

interface PagesFootProps {
  page: number;
  pages: number;
  onTurn: (step: number) => void;
}

function PagesFoot({ page, pages, onTurn }: PagesFootProps) {
  if (pages < 2) return null;
  return (
    <>
      {page > 0 && <div className="chart-turn less" onClick={() => onTurn(-1)} />}
      <div className="chart-page">{`${page + 1}/${pages}`}</div>
      {page < pages - 1 && <div className="chart-turn more" onClick={() => onTurn(1)} />}
    </>
  );
}

function PartnerOutside({ name }: { name: string }) {
  const text = useText("pause_menu.chart_partner_outside", { name: useText(name) });
  return (
    <div className="chart-outside">
      <FitText text={text} room={660} size={26} face="small" />
    </div>
  );
}

/** Every form there is by its stage, with the ones the player raised. */
export function ChartTab({ mode, onMode }: TabProps) {
  const chart = useChart();
  const { cells, pages } = chart;
  const remembers = useSetting("remember_chart_place") === true;
  const kept = remembers ? left : null;
  const start = kept ?? { page: chart.partner?.page ?? 0, at: chart.partner?.at ?? 0 };
  const [place, setPlace] = useState(start);
  const cameFrom = useRef<{ page: number; at: number; landed: number } | null>(null);
  const page = Math.min(place.page, pages - 1);
  const cell = cells[place.at];
  const slide = useSlide(page);
  const tree = useTree(cells, place.at);
  const opening = useOpening(cell, () => onMode("cursor"));
  const animated = useSetting("animated_icons") === true;
  const tick = useTicks(ICON_RATE, animated || mode === "cursor");
  const opened = mode === "opened";

  useEffect(() => {
    if (kept?.opened) onMode("opened");
  }, []);
  useEffect(() => {
    left = { ...place, opened };
  }, [place, opened]);

  const turn = (step: number) => {
    const to = page + step;
    if (to < 0 || to >= pages) return;
    const back = cameFrom.current;
    const straightBack = back?.page === to && back.landed === place.at;
    const landed = straightBack ? back.at : landing(cells, to, cell?.x ?? 0, step < 0)?.at;
    if (landed === undefined) return;
    cameFrom.current = { page, at: place.at, landed };
    setPlace({ page: to, at: landed });
    cue("move");
  };
  const turnByHand = (step: number) => {
    if (!slide.moving && !opened) turn(step);
  };
  const pick = (to: Cell) => {
    setPlace({ page: to.page, at: to.at });
    onMode("cursor");
    cue("move");
  };
  const open = () => {
    if (!cell?.raised || !tree) return;
    onMode("opened");
    opening.start(false);
  };

  useWheel((down) => turnByHand(down ? 1 : -1));
  useStep((step) => {
    if (opened) {
      if (step === "cancel" && !opening.frame) opening.start(true);
      return;
    }
    if (mode === "tabs") {
      if (TURNS[step] !== undefined) turn(TURNS[step]);
      return;
    }
    if (step === "cancel") onMode("tabs");
    else if (step === "confirm") open();
    else if (cell && DIRECTIONS.has(step)) {
      const to = beside(cells, cell, step);
      if (to) pick(to);
      else if (TURNS[step] !== undefined) turn(TURNS[step]);
    }
  });

  if (opened && !opening.frame && cell && tree) {
    return <ChartTree source={cell} tree={tree} cells={cells} />;
  }
  const seen = cells.filter((one) => one.page === page || one.page === slide.from);
  const isSecond = (one: Cell) =>
    mode === "cursor" && one.at === place.at
      ? isFlashing(tick)
      : animated && isSecondIdle(tick, one.at);
  return (
    <div className="chart-tab">
      <div className="chart-clip">
        <div className="chart-pages" style={{ top: -slide.at * PAGE_HEIGHT - 6 }}>
          <StageBoxes page={page} />
          {slide.from !== page && <StageBoxes page={slide.from} />}
          {seen.map((one) => (
            <ChartCell key={one.at} cell={one} second={isSecond(one)} onPick={pick} />
          ))}
          {mode !== "tabs" && cell && <div className="tab-cursor" style={placeOf(cell, 15)} />}
        </div>
      </div>
      <PagesFoot page={page} pages={pages} onTurn={turnByHand} />
      {chart.outside === "" ? (
        <TabPrompts of="chart" room={PROMPTS_ROOM} />
      ) : (
        <PartnerOutside name={chart.outside} />
      )}
      {opening.frame && <div className="chart-opening" style={opening.frame} />}
    </div>
  );
}
