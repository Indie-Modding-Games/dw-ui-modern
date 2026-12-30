import { useLayoutEffect } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { useText, useTexts } from "../../contract/text";
import { OnlineBack } from "../../parts/OnlineBack";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { Mover, useLanding } from "../../parts/motion/mover";
import { isStill } from "../../parts/motion/timeline";
import { Prompt, Prompts } from "../../parts/Prompt";
import { textWidth } from "../../parts/text-width";
import { useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/duel-hub.css";

const hub = new Mover();
const ENTERS = { title: 0.26, button: 0.24, apart: 0.05 };
const quit = () => send("quit");
const asking = (action: string) => () => send("card_duel_hub_action", action);

interface HubEntry {
  id: string;
  text: string;
  /** Whether it needs the pack with the cards. */
  cards: boolean;
  choose: () => void;
}

const DUEL: HubEntry = {
  id: "duel",
  text: "card_duel_hub.duel",
  cards: true,
  choose: asking("duel"),
};
const LESSON: HubEntry = {
  id: "lesson",
  text: "card_duel_hub.lesson",
  cards: true,
  choose: asking("lesson"),
};
const HELP: HubEntry = {
  id: "help",
  text: "card_duel.guide.title",
  cards: true,
  choose: asking("help"),
};
const DECK: HubEntry = {
  id: "deck",
  text: "card_duel_hub.deck",
  cards: true,
  choose: asking("deck"),
};
const QUIT: HubEntry = { id: "quit", text: "main_menu.quit", cards: false, choose: quit };

const ROWS: readonly (readonly HubEntry[])[] = [
  [DUEL, LESSON, HELP],
  [DECK, QUIT],
];
const ENTRIES = ROWS.flat();

/** Of a button and of the panel's row, as in the style sheet. */
interface Measures {
  least: number;
  sides: number;
  size: number;
  small?: boolean;
  room: number;
}
const MEASURES: PerSkin<Measures> = {
  pixel: { least: 196, sides: 52, size: 30, room: 972 },
  astra: { least: 206, sides: 28, size: 26, small: true, room: 860 },
};
const APART = 12;

/** How much a row with long names is squeezed to stay inside the panel. */
function squeezeOf(names: readonly string[], of: Measures): number {
  const widths = names.map((name) =>
    Math.max(of.least, textWidth(name, of.small ? "small" : "body") * of.size + of.sides),
  );
  return Math.min(1, of.room / widths.reduce((sum, width) => sum + width + APART, 0));
}

/** The hub comes in from its title down. */
function enterHub(entries: readonly HubEntry[]): void {
  if (isStill()) return;
  hub.open();
  hub.poses.enter("title", ENTERS.title, { y: -10, opacity: 0 });
  for (const entry of entries) {
    const at = (ENTRIES.indexOf(entry) + 1) * ENTERS.apart;
    hub.poses.enter(entry.id, ENTERS.button, { y: 14, opacity: 0 }, at);
  }
  hub.play("shuffle");
}

/** The first screen of the card mode: a duel, its lesson, how to play, the deck, or out. */
export function DuelHub() {
  const mode = useSetting("entry.mode") ?? "";
  const cards = useSetting("card_duel_hub.cards") === true;
  const starts = useSetting("card_duel_hub.new") === true;
  const title = useText(mode === "" ? "" : `modes.${mode}_name`);
  const words = useText("card_duel_hub.subtitle");
  const missing = useText("card_duel_hub.no_cards");
  const open = ENTRIES.filter((entry) => cards || !entry.cards);
  const first = !cards ? QUIT : starts ? LESSON : DUEL;
  const { row } = useRows(first.id);
  useLayoutEffect(() => enterHub(open), []);
  useLanding(hub);
  useStep((step) => {
    if (step === "cancel") quit();
  });

  return (
    <Scrim look="duel-hub" back={<OnlineBack />}>
      <div className="duel-hub-panel">
        <div className="duel-hub-title">
          <div ref={hub.poses.ref("title")}>{title}</div>
        </div>
        <div className="duel-hub-words">{words}</div>
        {!cards && <div className="duel-hub-missing">{missing}</div>}
        <div className="duel-hub-rows" data-focus-wrap="both">
          {ROWS.map((entries, at) => (
            <HubRow key={at} entries={entries} open={open} row={row} />
          ))}
        </div>
        <div className="duel-hub-keys">
          <Prompts>
            <Prompt action="confirm" text="card_duel.prompt.choose" />
            <Prompt action="cancel" text="main_menu.quit" />
          </Prompts>
        </div>
      </div>
    </Scrim>
  );
}

interface HubRowProps {
  entries: readonly HubEntry[];
  open: readonly HubEntry[];
  row: ReturnType<typeof useRows>["row"];
}

function HubRow({ entries, open, row }: HubRowProps) {
  const names = useTexts(entries.map((entry) => entry.text));
  return (
    <div
      className="duel-hub-row"
      style={{ transform: `scale(${squeezeOf(names, useSkin(MEASURES))}, 1)` }}
    >
      {entries.map((entry, at) => (
        <div key={entry.id} className="duel-hub-place" ref={hub.poses.ref(entry.id)}>
          <button
            className="duel-hub-button"
            disabled={!open.includes(entry)}
            {...row(entry.id)}
            onClick={entry.choose}
          >
            <span className="entry-cursor" />
            {names[at]}
          </button>
        </div>
      ))}
    </div>
  );
}
