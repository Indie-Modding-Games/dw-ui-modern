import type { ReactNode } from "react";
import { FitText } from "../../parts/FitText";
import {
  countTo,
  type CardGroup,
  RARITIES,
  type Rarity,
  SCARCE,
  SCARCEST,
  useBestChance,
  useCardGroups,
  useChosenPack,
  useLastOdds,
  useMarketPlaces,
  useNumber,
} from "./market";
import { MarketHead } from "./MarketFrame";
import { Hints, MarketBox, RarityIcon, usePackName, useShopText } from "./MarketParts";
import { useGroupName } from "./PackInside";
import { ViewPanel } from "./ViewPanel";
import { BODY, SMALL } from "./letters";

const DASH = "–";
const TENTHS = 10;
/** The curve, in dp of its box. */
const CURVE = { left: 81, across: 16.4, top: 90, height: 360, width: 597.3 };
const LINES = [0, 0.25, 0.5, 0.75, 1];
const MARKED_PACKS = [1, 5, 10, 15, 20, 25, 30];
const NOTED_PACK = 10;
const NOTE_ROOMS = [200, 280, 340];

function Chance({ tenths }: { tenths: number }) {
  const whole = Math.floor(tenths / TENTHS);
  const even = useShopText("percent", { value: whole });
  const uneven = useShopText("percent.tenth", { whole, tenth: tenths % TENTHS });
  return <>{tenths === 0 ? DASH : tenths % TENTHS === 0 ? even : uneven}</>;
}

/** The chances of a kind of card, from the most common rarity on, in tenths of a percent. */
function OddsRow({ name, tenths }: { name: string; tenths: (rarity: Rarity) => number }) {
  return (
    <div className="odds-row">
      <div className="odds-name">
        <FitText text={name} room={200} {...SMALL} />
      </div>
      {RARITIES.map((rarity) => (
        <div key={rarity} className={`odds-cell of-${rarity}`}>
          <Chance tenths={tenths(rarity)} />
        </div>
      ))}
    </div>
  );
}

const GroupRow = ({ group }: { group: CardGroup }) => (
  <OddsRow name={useGroupName(group)} tenths={(rarity) => (group.odds[rarity] ?? 0) * TENTHS} />
);

function TopCell({ rarity }: { rarity: Rarity }) {
  return (
    <div className={`odds-cell of-${rarity}`}>
      <RarityIcon rarity={rarity} />
      <span>{useShopText(`rarity.${rarity}`)}</span>
    </div>
  );
}

function OddsTable() {
  const { odds, last } = useLastOdds();
  const packs = useMarketPlaces("long.pack.<n>");
  const cards = useMarketPlaces("long.card.<n>");
  const card = useShopText("card_number", { number: last ?? 0 });
  const best = useShopText("odds.best");
  const all = useShopText("odds.all");
  return (
    <div className="odds-table market-small">
      <div className="odds-row mut">
        <div className="odds-name">{useShopText("odds.card")}</div>
        {RARITIES.map((rarity) => (
          <TopCell key={rarity} rarity={rarity} />
        ))}
      </div>
      {useCardGroups().map((group) => (
        <GroupRow key={group.first} group={group} />
      ))}
      {last !== null && (
        <>
          <OddsRow name={card} tenths={(rarity) => (odds[rarity] ?? 0) * TENTHS} />
          <OddsRow name={best} tenths={(rarity) => packs.number(`${rarity}`)} />
          <OddsRow name={all} tenths={(rarity) => cards.number(`${rarity}`)} />
        </>
      )}
    </div>
  );
}

function Rule({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="odds-rule market-small">
      {icon}
      <FitText text={text} room={560} {...SMALL} />
    </div>
  );
}

function Rules() {
  const scarce = useShopText("odds.rule_s", { count: useNumber("luck.s_within") });
  const best = useShopText("odds.rule_ss", {
    from: useNumber("luck.ss_from"),
    at: useNumber("luck.ss_at"),
  });
  return (
    <div className="odds-rules">
      <div className="market-title">
        <FitText text={useShopText("odds.rules")} room={600} {...BODY} />
      </div>
      <Rule icon={<RarityIcon rarity={SCARCE} />} text={scarce} />
      <Rule icon={<RarityIcon rarity={SCARCEST} />} text={best} />
      <Rule icon={<RarityIcon rarity={SCARCEST} />} text={useShopText("featured_half")} />
      <Rule icon={<RarityIcon rarity={SCARCEST} />} text={useShopText("odds.rule_next")} />
      <div className="rules-kept market-small mut">{useShopText("luck.kept")}</div>
    </div>
  );
}

const heightOf = (reached: number) => (reached / 100) * CURVE.height;

function CurveNote({ pack, reached, room }: { pack: number; reached: number; room: number }) {
  const text = useShopText("odds.reached", { value: Math.round(reached), count: pack });
  return (
    <div
      className="curve-note market-small"
      style={{
        right: CURVE.width - CURVE.left - pack * CURVE.across,
        top: CURVE.top + CURVE.height - heightOf(reached) - 26,
      }}
    >
      <FitText text={text} room={room} {...SMALL} held="right" />
    </div>
  );
}

function CurveMark({ share }: { share: number }) {
  return (
    <div className="curve-mark market-small mut">
      {useShopText("percent", { value: Math.floor(share * 100) })}
    </div>
  );
}

/** How likely the best card has come by each pack. */
function Curve() {
  const at = useNumber("luck.ss_at");
  const from = useNumber("luck.ss_from");
  const chance = useBestChance();
  let none = 1;
  const reached = countTo(at).map((pack) => {
    none *= 1 - chance(pack) / 100;
    return (1 - none) * 100;
  });
  const noted = [...new Set([NOTED_PACK, from, at])].sort((a, b) => a - b);
  return (
    <MarketBox look="odds-curve">
      <div className="market-box-title market-title">
        <FitText text={useShopText("odds.when")} room={550} {...BODY} />
      </div>
      {LINES.map((share) => (
        <div
          key={share}
          className="curve-level"
          style={{ top: CURVE.top + CURVE.height * (1 - share) }}
        >
          <CurveMark share={share} />
          <div className="curve-line" />
        </div>
      ))}
      {reached.map((share, pack) => (
        <div
          key={pack}
          className={`curve-column ${pack + 1 >= from ? "rising" : ""}`}
          style={{
            left: CURVE.left + pack * CURVE.across,
            top: CURVE.top + CURVE.height - heightOf(share),
            height: heightOf(share),
          }}
        />
      ))}
      {MARKED_PACKS.map((pack) => (
        <div
          key={pack}
          className="curve-pack market-small mut"
          style={{ left: CURVE.left + (pack - 1) * CURVE.across - 13 }}
        >
          {pack}
        </div>
      ))}
      {noted
        .filter((pack) => reached[pack - 1] !== undefined)
        .map((pack, note) => (
          <CurveNote key={pack} pack={pack} reached={reached[pack - 1]!} room={NOTE_ROOMS[note]!} />
        ))}
      <div className="curve-text market-small mut">{useShopText("odds.opened")}</div>
    </MarketBox>
  );
}

/** The odds of the chosen pack in full. */
export function PackOdds() {
  const lucky = useNumber("luck.ss_at") > 0;
  const name = usePackName(useChosenPack().id);
  return (
    <ViewPanel>
      <MarketBox look="pack-odds">
        <div className="market-box-title market-title">
          <FitText text={useShopText("odds.each")} room={600} {...BODY} />
        </div>
        <OddsTable />
        {lucky && <Rules />}
      </MarketBox>
      {lucky && <Curve />}
      <MarketHead
        title={useShopText("odds.title")}
        text={useShopText("pack_title", { pack: name })}
      />
      <Hints hints={[{ step: "cancel", text: "back" }]} />
    </ViewPanel>
  );
}
