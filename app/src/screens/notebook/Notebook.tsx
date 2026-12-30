import { closeScreen, send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { type Room, useInsets, useWindow } from "../../contract/safe-area";
import { usePad, useTouch } from "../../contract/touch";
import "../../styles/notebook.css";
import "../../styles/notebook-book.css";
import "../../styles/notebook-board.css";
import "../../styles/notebook-chart.css";
import "../../styles/notebook-life.css";
import { useText } from "../../contract/text";
import { PageKeys } from "../../parts/PageKeys";
import { Board, boardPlaces } from "./Board";
import { Book, bookPlaces } from "./Book";
import { Chart, chartPlaces } from "./Chart";
import { Picture } from "./Drawing";
import { Dust } from "./Dust";
import { useGoal } from "./notebook";
import { Plate } from "./Plate";
import { towards } from "./towards";
import { useView } from "./view";

const PAGE = { width: 1920, height: 1080 };
const ICON = { width: 50, height: 50 };
const KEYS = { room: 900, size: 30 };
const MOVES = ["move_up", "move_left", "move_down", "move_right"];
const DESIGNS = {
  book: { Page: Book, placesOf: bookPlaces, desk: "book_desk" },
  board: { Page: Board, placesOf: boardPlaces, desk: "book_desk" },
  map: { Page: Chart, placesOf: chartPlaces, desk: "map_desk" },
};

const designOf = (style: string | null | undefined) =>
  style === "board" || style === "map" ? DESIGNS[style] : DESIGNS.book;

const placeOf = ({ width, height }: Room, unit: number) => ({
  left: (width - PAGE.width * unit) / 2,
  top: (height - PAGE.height * unit) / 2,
  transform: `scale(${unit})`,
});

const close = () => closeScreen("notebook");
const turnGoal = (way: "next" | "previous") => send("notebook_action", way);

/** A ribbon for each goal, the open one's longer. */
function Ribbons({ open, count, opens }: { open: number; count: number; opens: boolean }) {
  const icons = usePlaces("notebook.tab.<n>.icon");
  if (count < 2) return null;
  return Array.from({ length: count }, (_, at) => (
    <div
      key={at}
      className={`notebook-ribbon tint-${at % 8} ${at + 1 === open ? "open" : ""} ${opens ? "comes" : ""}`}
      style={{ top: 130 + at * Math.min(106, 850 / count) }}
      onClick={() => send("notebook_action", `goal:${at + 1}`)}
    >
      <div className="notebook-ribbon-icon">
        <Picture reference={icons.text(`${at + 1}`)} room={ICON} />
      </div>
    </div>
  ));
}

/** `cut` is how far a cut-out reaches into the page from the right. */
function Foot({ open, count, cut }: { open: number; count: number; cut: number }) {
  const goal = useText("notebook.key_goal");
  const back = usePad() ? "cancel" : "map_back";
  if (useTouch()) {
    return (
      <>
        {count > 1 && (
          <div className="notebook-plate notebook-next" onClick={() => turnGoal("next")}>
            {`${goal} ${open}/${count}`}
          </div>
        )}
        <div
          className="notebook-close"
          style={{ transform: `translate(${-cut}px, 0)` }}
          onClick={close}
        >
          <span className="notebook-stroke rise" />
          <span className="notebook-stroke fall" />
        </div>
      </>
    );
  }
  const goals = { keys: ["tab_previous", "tab_next"], text: "notebook.key_goal" };
  return (
    <div className="notebook-plate notebook-keys">
      <PageKeys
        hints={[
          ...(count > 1 ? [{ ...goals, after: ` ${open}/${count}` }] : []),
          { keys: MOVES, text: "notebook.key_entry" },
          { keys: [back], text: "notebook.back" },
        ]}
        {...KEYS}
      />
    </div>
  );
}

/** Goals with six entries each and what the player knows of them, as a book, a board or a map. */
export function Notebook() {
  const window = useWindow();
  const { right } = useInsets();
  const goal = useGoal();
  const goals = useSetting("notebook.goals") ?? 0;
  const still = useSetting("reduced_motion") === true;
  const lean = useSetting("graphics_preset") === "performance";
  const { Page, placesOf, desk } = designOf(useSetting("notebook_style"));
  const [view, pick] = useView(goal);

  useStep((step) => {
    if (step === "cancel" || step === "menu" || step === "map_back") close();
    else if (goals > 1 && step === "tab_next") turnGoal("next");
    else if (goals > 1 && step === "tab_previous") turnGoal("previous");
    else pick(towards(placesOf(goal), view.chosen, step));
  });

  if (!window) return <div className="notebook" />;
  const page = Math.min(window.width / PAGE.width, window.height / PAGE.height);
  const table = Math.max(window.width / PAGE.width, window.height / PAGE.height);
  const cut = Math.max(0, right - (window.width - PAGE.width * page) / 2) / page;
  const shown = still ? { ...view, before: undefined, last: undefined, opens: false } : view;
  return (
    <div className={`notebook ${still ? "still" : ""}`}>
      <div className="notebook-page" style={placeOf(window, table)}>
        <Plate name={desk} size={PAGE} />
      </div>
      <div className="notebook-page" style={placeOf(window, page)}>
        <Page view={shown} onPick={pick} />
        {Page === Book && <Ribbons open={goal.number} count={goals} opens={shown.opens} />}
        {!still && <Dust lean={lean} />}
        <Foot open={goal.number} count={goals} cut={cut} />
      </div>
    </div>
  );
}
