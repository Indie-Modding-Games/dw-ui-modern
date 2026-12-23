import { useState } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { AcceptPrompts } from "../../parts/Prompt";
import { type Pages, pageStep } from "../../parts/use-pages";
import { useRows } from "../../parts/use-rows";
import { change, type Option, reset } from "../pause/options";
import { useOptionValue } from "../pause/use-option-value";
import { useValueText } from "../pause/use-value-text";
import { type DevEntry, type DevLabel, type DevPage, isPaged, PARENTS, TITLES } from "./dev-pages";
import { useDevEntries } from "./use-dev-entries";
import { useDevLabel } from "./use-dev-label";
import { Scrim } from "../../parts/Scrim";
import "../../styles/dev-menu.css";

const AMOUNTS = [1, 10, 99];

const Label = ({ of }: { of: DevLabel }) => <span className="entry-text">{useDevLabel(of)}</span>;

function OptionLabel({ option }: { option: Option }) {
  const name = useText(option.label);
  const value = useValueText(option, useOptionValue(option));
  return <span className="entry-text">{useText("dev_menu.option", { name, value })}</span>;
}

function Done({ of, text = "dev_menu.done" }: { of: DevLabel; text?: string }) {
  const what = useDevLabel(of);
  return <span className="dev-done">{useText(text, { what })}</span>;
}

function Turn({ pages: { page, pages, turn } }: { pages: Pages }) {
  const label = useText("shop.page", { page: page + 1, pages });
  const previous = useText("shop.previous");
  const next = useText("shop.next_page");
  return (
    <div className="dev-pages">
      <span className="dev-page">{label}</span>
      <button className="entry dev-turn" tabIndex={-1} onClick={() => turn(-1)}>
        <span>{previous}</span>
      </button>
      <button className="entry dev-turn" tabIndex={-1} onClick={() => turn(1)}>
        <span>{next}</span>
      </button>
    </div>
  );
}

interface PageProps {
  page: DevPage;
  /** Whether going back leaves the menu. */
  last: boolean;
  onPage: (page: DevPage) => void;
  onBack: () => void;
}

const slotId = (slot: number) => `slot-${slot}`;

function MenuPage({ page, last, onPage, onBack }: PageProps) {
  const [amount, setAmount] = useState(0);
  const [done, setDone] = useState<{ label: DevLabel; text?: string }>();
  const { pages, entries, switches } = useDevEntries(page, AMOUNTS[amount] ?? 1);
  const rows = useRows(entries.length > 0 ? slotId(0) : "back");
  const amountLabel = useText("dev_menu.amount", { amount: AMOUNTS[amount] ?? 1 });
  const paged = isPaged(page) && pages.pages > 1;
  const turn = (step: number) => {
    pages.turn(step);
    rows.focus(slotId(0));
  };
  useStep((step) => {
    if (step === "cancel" || step === "menu") onBack();
    else if (paged && pageStep(step) !== 0) turn(pageStep(step));
  });
  const choose = ({ label, action }: DevEntry) => {
    if ("page" in action) onPage(action.page);
    else if ("toggle" in action) send(action.toggle, !switches[action.toggle]);
    else if ("change" in action) change(action.change, 1, false);
    else if ("reset" in action) reset(action.reset);
    else if ("leave" in action) {
      send("dev_menu_close", true);
      send(action.leave);
    } else {
      action.run.forEach((line) => send("dev_menu_run", line));
      setDone({ label, text: action.done });
    }
  };
  return (
    <div className="panel" data-focus-wrap="vertical">
      <span className="title ruled">{useText(TITLES[page])}</span>
      {page === "items" && (
        <Entry
          id="dev-amount"
          focus={rows.row("amount")}
          onChoose={() => setAmount((amount + 1) % AMOUNTS.length)}
        >
          <span className="entry-text">{amountLabel}</span>
        </Entry>
      )}
      {entries.map((entry, slot) => (
        <Entry
          key={slotId(slot)}
          id={slotId(slot)}
          focus={rows.row(slotId(slot))}
          onChoose={() => choose(entry)}
        >
          {entry.label.option ? (
            <OptionLabel option={entry.label.option} />
          ) : (
            <Label of={entry.label} />
          )}
        </Entry>
      ))}
      {paged && <Turn pages={{ ...pages, turn }} />}
      <Entry
        id="dev-back"
        text={last ? "dev_menu.close" : "common.back"}
        focus={rows.row("back")}
        onChoose={onBack}
      />
      {done && <Done of={done.label} text={done.text} />}
      <AcceptPrompts />
    </div>
  );
}

/** The menu of who makes the game; at the title only its settings make sense. */
export function DevMenu() {
  const atTitle = useSetting("dev_menu.game") === false;
  const home: DevPage = atTitle ? "settings" : "main";
  const [page, setPage] = useState<DevPage>(home);
  const last = page === home;
  const back = () => (last ? send("dev_menu_close", true) : setPage(PARENTS[page] ?? home));
  return (
    <Scrim>
      <MenuPage key={page} page={page} last={last} onPage={setPage} onBack={back} />
    </Scrim>
  );
}
