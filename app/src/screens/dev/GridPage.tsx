import { useEffect } from "react";
import { send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { useStepFrom } from "../../parts/use-ring";
import { MapIcon } from "../map/MapIcon";
import { Caption, Choice, Stepper } from "./Controls";
import { grouped } from "./facts";
import { useKept } from "./kept";
import { ListCell } from "./ListCell";
import { askFor, type ListName, LISTS } from "./lists";
import { addMoney, fillMoney } from "./money";
import { PAGE, type PageProps } from "./page";
import { Rail } from "./Rail";
import { useBagCounts } from "./use-bag-counts";
import { useChart } from "./use-chart";
import { type Entries, useEntries } from "./use-entries";
import { placeOf, useFilter, useSpot } from "./use-place";

const AMOUNTS = [1, 10, 99];
const MOST = 99;
const BITS_STEP = 1000;
const WIDTHS = { name: 90, amount: 130, few: 52, money: 190, most: 120 };
const FILTERS = { gap: 6, search: { short: 200, long: 420 } };
const cellId = (cell: number) => `cell-${cell}`;

const turned = (amount: number, by: number) => ((amount - 1 + by + MOST) % MOST) + 1;

interface ToolsProps extends Pick<PageProps, "rows" | "asks"> {
  amount: number;
  setAmount: (amount: number) => void;
}

/** How many of an item, and the player's bits. */
function Tools({ rows, asks, amount, setAmount }: ToolsProps) {
  const money = useSetting("dev_menu.money") ?? 0;
  useStepFrom(rows, (step, from) => {
    if ((from !== "amount" && from !== "money") || (step !== "left" && step !== "right")) return;
    const by = step === "left" ? -1 : 1;
    rows.focus(from);
    if (from === "amount") setAmount(turned(amount, by));
    else addMoney(asks, by * BITS_STEP);
  });
  return (
    <div className="dev-tools">
      <Caption words={{ key: "dev_menu.how_many" }} width={WIDTHS.name} />
      <Stepper
        id="amount"
        value={`${amount}`}
        width={WIDTHS.amount}
        rows={rows}
        onStep={(by) => setAmount(turned(amount, by))}
      />
      {AMOUNTS.map((few) => (
        <Choice
          key={few}
          of={{
            id: `amount-${few}`,
            words: { plain: `${few}` },
            onPress: () => setAmount(few),
            on: few === amount,
          }}
          width={WIDTHS.few}
          rows={rows}
        />
      ))}
      <div className="dev-space" />
      <Caption words={{ key: "common.bits" }} width={WIDTHS.name} />
      <Stepper
        id="money"
        value={grouped(money)}
        width={WIDTHS.money}
        rows={rows}
        onStep={(by) => addMoney(asks, by * BITS_STEP)}
      />
      <Choice
        of={{
          id: "money-full",
          words: { key: "dev_menu.maximum" },
          onPress: () => fillMoney(asks),
        }}
        width={WIDTHS.most}
        rows={rows}
      />
    </div>
  );
}

interface FiltersProps extends Pick<PageProps, "rows"> {
  list: ListName;
  group: number;
  onPick: (group: number) => void;
}

function Filters({ list, group, onPick, rows }: FiltersProps) {
  const { groups } = LISTS[list];
  const { filter, typing } = useFilter();
  const search = groups.length > 0 ? FILTERS.search.short : FILTERS.search.long;
  const width = (PAGE - search) / Math.max(1, groups.length) - FILTERS.gap;
  const written = typing || filter !== "";
  const hint = useText("dev_menu.search");
  return (
    <div className="dev-filters">
      {groups.map(({ key }, at) => (
        <Choice
          key={key}
          of={{
            id: `group-${at}`,
            words: { key },
            onPress: () => onPick(at),
            on: at === group,
          }}
          width={width}
          rows={rows}
        />
      ))}
      <button
        className={`dev-choice dev-search ${written ? "on" : ""}`}
        style={{ width: search }}
        {...rows.row("search")}
        onClick={() => send("dev_menu_filter", typing ? "close" : "open")}
      >
        <MapIcon name="search" />
        <span className="dev-written">{written ? `${filter}${typing ? "_" : ""}` : hint}</span>
      </button>
    </div>
  );
}

/** Where the player is, or what the partner is. */
function NowLine({ entries, now }: { entries: Entries; now: string }) {
  const name = entries.all.find(({ id }) => id === now)?.name;
  return (
    <div className="dev-tools">
      {name !== undefined && (
        <Caption words={{ key: "dev_menu.now", values: { name } }} width={PAGE} />
      )}
    </div>
  );
}

/** A list with pictures, of which only the cells in sight are drawn. */
export function GridPage({ list, rows, asks, entry }: PageProps & { list: ListName }) {
  const { columns, rows: lines, groups } = LISTS[list];
  const [spot, setSpot] = useSpot(list);
  const entries = useEntries(list, groups[spot.group]?.value);
  const place = placeOf(list, entries.shown.length, spot, setSpot);
  const [amount, setAmount] = useKept("amount", 1);
  const chart = useChart();
  const bag = useBagCounts(list === "items");
  const species = useSetting("dev_menu.partner.species") ?? "";
  const map = useSetting("dev_menu.map") ?? "";
  const nothing = useText("dev_menu.nothing");
  const now = list === "maps" ? map : list === "species" ? species : "";
  const first = place.top * columns;
  const seen = entries.shown.slice(first, first + columns * lines);

  entry.current = () => (seen.length > 0 ? cellId(place.find()) : "search");

  // The next row comes under the same column.
  useStepFrom(rows, (step, from) => {
    const cell = from.startsWith("cell-") ? Number(from.slice(5)) : -1;
    if (cell < 0) return;
    const row = Math.floor(cell / columns);
    if (step === "up" && row === 0 && place.turn(-1)) rows.focus(from);
    if (step === "down" && row === lines - 1) {
      place.turn(1);
      rows.focus(from);
    }
  });
  useEffect(() => {
    const cell = Number(rows.focused.split("cell-")[1] ?? -1);
    if (cell >= seen.length) rows.focus(seen.length > 0 ? cellId(seen.length - 1) : "search");
  }, [seen.length]);

  return (
    <div className={`dev-page dev-${list}`}>
      {list === "items" ? (
        <Tools rows={rows} asks={asks} amount={amount} setAmount={setAmount} />
      ) : (
        <NowLine entries={entries} now={now} />
      )}
      <Filters
        list={list}
        group={spot.group}
        onPick={(group) => setSpot({ group, top: 0, at: 0 })}
        rows={rows}
      />
      <div className="dev-cells">
        {seen.map((one, cell) => (
          <ListCell
            key={cellId(cell)}
            list={list}
            entry={one}
            face={list === "species" ? (chart.get(one.id) ?? chart.get(one.name)) : undefined}
            count={bag.get(one.key) ?? 0}
            now={now !== "" && one.id === now}
            focus={rows.row(cellId(cell))}
            onChoose={() => {
              place.look(cell);
              asks.run(askFor(list, one, amount, bag));
            }}
          />
        ))}
        {seen.length === 0 && <div className="dev-nothing">{nothing}</div>}
      </div>
      <Rail top={place.top} shown={lines} most={place.most} onTurn={place.turn} />
    </div>
  );
}
