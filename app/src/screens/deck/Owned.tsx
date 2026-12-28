import { useText, useTexts } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { RowText, rowShare } from "../../parts/RowText";
import { textWidth } from "../../parts/text-width";
import arrowDown from "../../assets/market/arrow_down.png";
import arrowUp from "../../assets/market/arrow_up.png";
import { MarketKey } from "../market/MarketParts";
import {
  countTo,
  press,
  TYPES,
  useDeckPlaces,
  useDeckText,
  useFlag,
  useNumber,
  useWord,
} from "./deck";
import { type DeckCard, useDeckCards } from "./deck-cards";
import { ownedId } from "./motion/builder";
import { PlacedCard } from "./PlacedCard";
import { SMALL } from "../market/letters";

const RANGE_ROOM = 236;
/** What the tabs leave the title, and its letters. */
const TITLE = { room: 224, size: 30 };

/** The tabs: as many as decks fit, the last one for a new deck. */
const TABS = 3;
const TABS_ROOM = { width: 446, keys: 98, edges: 24 };
/** A tab is no narrower, however short its name. */
const LEAST_NAME = 76;

/** The room of each name: an even share, and for the longer ones what the shorter leave. */
function tabRooms(names: readonly string[], keys: boolean): number[] {
  const even = (TABS_ROOM.width - (keys ? TABS_ROOM.keys : 0)) / names.length - TABS_ROOM.edges;
  const widths = names.map((name) =>
    Math.max(LEAST_NAME, textWidth(name, SMALL.face) * SMALL.size),
  );
  const left = widths.reduce((sum, width) => sum + Math.max(0, even - width), 0);
  const longer = widths.filter((width) => width > even).length;
  return widths.map((width) => (width > even ? even + left / longer : even));
}

function Tabs() {
  const count = useNumber("deck.count");
  const most = Math.min(useNumber("deck.most"), TABS);
  const cursor = useNumber("deck.cursor");
  const inUse = useNumber("deck.in_use");
  const own = useDeckPlaces("deck.<n>.name");
  const numbered = useDeckText("number");
  const added = `+ ${useDeckText("new")}`;
  const names = countTo(Math.min(count + 1, most)).map((tab) => {
    if (tab >= count) return added;
    return own.text(`${tab}`) || numbered.replace("{number}", `${tab + 1}`);
  });
  const rooms = tabRooms(names, count > 1);
  return (
    <div className="deck-tabs">
      {count > 1 && <MarketKey step="tab_previous" />}
      {names.map((name, tab) => {
        const look = [
          tab === cursor && "chosen",
          tab >= count && "off",
          tab < count && tab === inUse && "used",
        ];
        return (
          <div
            key={tab}
            className={`deck-choice deck-tab ${look.filter(Boolean).join(" ")}`}
            onClick={() => press(tab < count ? `deck:${tab}` : "new")}
          >
            <div className="tab-name" style={{ maxWidth: rooms[tab] }}>
              {name}
            </div>
          </div>
        );
      })}
      {count > 1 && <MarketKey step="tab_next" />}
    </div>
  );
}

const FILTERS = { support: 5, level: 6, order: 7 };
const FILTERS_ROOM = 480;

function Filters() {
  const area = useWord("area");
  const cursor = useNumber("filter.cursor");
  const types = useDeckPlaces("filter.type.<n>");
  const support = useFlag("filter.support");
  const level = useNumber("filter.level");
  const order = useWord("filter.order");
  const words = [
    ...useTexts(TYPES.map((type) => `card_duel.specialty.${type}`)),
    useDeckText("options"),
    useText(level < 0 ? "card_deck.all_levels" : `card_duel.level.${level}`),
    useDeckText(order === "" ? "" : `order.${order}`),
  ];
  const on = [...TYPES.map((type) => types.on(`${type}`)), support, level >= 0, false];
  const share = rowShare(words, SMALL, FILTERS_ROOM);
  return (
    <div className="deck-filters">
      {words.map((word, filter) => (
        <div
          key={filter}
          className={`deck-choice deck-filter ${on[filter] ? "chosen" : ""} ${
            area === "filters" && filter === cursor ? "at-cursor" : ""
          }`}
          onClick={() => press(`filter:${filter}`)}
        >
          {filter < FILTERS.level && <div className={`type-dot dot-${filter}`} />}
          <RowText text={word} {...SMALL} share={share} />
        </div>
      ))}
    </div>
  );
}

const COLUMNS = 5;
const SHOWN = 10;
const PLACE = { left: 18, top: 108, across: 132, down: 198, width: 118 };
const PILL_ROOM = 112;

function OwnedCard({ card, focused }: { card: DeckCard; focused: boolean }) {
  const { slot, copies, usable } = card;
  const text = useDeckText("in_deck", { count: copies, most: usable });
  return (
    <PlacedCard
      card={card}
      moves={ownedId(slot)}
      left={PLACE.left + (slot % COLUMNS) * PLACE.across}
      top={PLACE.top + Math.floor(slot / COLUMNS) * PLACE.down}
      width={PLACE.width}
      focused={focused}
      under
      pill={{ text, lit: copies >= usable, room: PILL_ROOM }}
      onChoose={() => press(`card:${slot}`)}
    />
  );
}

const TRACK = 304;
const LEAST_THUMB = 20;

function Pages({ first, total }: { first: number; total: number }) {
  if (total <= SHOWN) return null;
  const rows = Math.ceil(total / COLUMNS);
  const height = Math.max(LEAST_THUMB, (TRACK * 2) / rows);
  const top = ((TRACK - height) * (first / COLUMNS)) / Math.max(1, rows - 2);
  return (
    <div className="deck-pages">
      <img
        className={`page-arrow up ${first === 0 ? "off" : ""}`}
        src={arrowUp}
        onClick={() => press("page_previous")}
      />
      <div className="page-track">
        <div className="page-thumb" style={{ top, height }} />
      </div>
      <img
        className={`page-arrow down ${first + SHOWN >= total ? "off" : ""}`}
        src={arrowDown}
        onClick={() => press("page_next")}
      />
    </div>
  );
}

/** The decks, the filters and the cards owned that pass them, two rows at a time. */
export function Owned() {
  const first = useNumber("cards.first");
  const total = useNumber("cards.total");
  const shown = Math.min(useNumber("cards.shown"), SHOWN);
  const cursor = useNumber("cards.cursor");
  const here = useWord("area") === "cards";
  const cards = useDeckCards("card", shown);
  const title = useDeckText("title");
  const range = useDeckText("range", { first: first + 1, last: first + shown, total });
  const none = useDeckText("none");
  return (
    <>
      <div className="deck-title">
        <FitText text={title} {...TITLE} />
      </div>
      <div className="deck-range soft">
        <FitText text={total > 0 ? range : ""} room={RANGE_ROOM} {...SMALL} />
      </div>
      <Tabs />
      <Filters />
      {total === 0 && <div className="deck-none market-body soft">{none}</div>}
      {cards.map((card) => (
        <OwnedCard key={card.slot} card={card} focused={here && card.slot === cursor} />
      ))}
      <Pages first={first} total={total} />
    </>
  );
}
