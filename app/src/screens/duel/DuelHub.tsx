import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import "../../styles/duel-hub.css";

interface HubEntry {
  id: string;
  text: string;
  /** Whether it needs the pack with the cards. */
  cards: boolean;
  choose: () => void;
}

const quit = () => send("quit");

const ENTRIES: readonly HubEntry[] = [
  {
    id: "duel",
    text: "card_duel_hub.duel",
    cards: true,
    choose: () => send("card_duel_hub_action", "duel"),
  },
  {
    id: "deck",
    text: "card_duel_hub.deck",
    cards: true,
    choose: () => send("card_duel_hub_action", "deck"),
  },
  { id: "quit", text: "main_menu.quit", cards: false, choose: quit },
];

/** The runtime itself moves the focus to the sides; here up and down do the same. */
const STEPS: Readonly<Record<string, number>> = { up: -1, down: 1 };

/** The first screen of the card mode: a duel, the deck, or out. */
export function DuelHub() {
  const mode = useSetting("entry.mode") ?? "";
  const cards = useSetting("card_duel_hub.cards") === true;
  const title = useText(mode === "" ? "" : `modes.${mode}_name`);
  const words = useText("card_duel_hub.subtitle");
  const missing = useText("card_duel_hub.no_cards");
  const open = ENTRIES.filter((entry) => cards || !entry.cards);
  const { row, focused, focus } = useRows(open[0]!.id);

  useStep((step) => {
    if (step === "cancel") return quit();
    const by = STEPS[step];
    if (by === undefined) return;
    const at = open.findIndex((entry) => entry.id === focused);
    focus(open[(at + by + open.length) % open.length]!.id);
  });

  return (
    <Scrim look="duel-hub">
      <div className="duel-hub-panel">
        <div className="duel-hub-title">{title}</div>
        <div className="duel-hub-words">{words}</div>
        {!cards && <div className="duel-hub-missing">{missing}</div>}
        <div className="duel-hub-row" data-focus-wrap="horizontal">
          {ENTRIES.map((entry) => (
            <HubButton
              key={entry.id}
              entry={entry}
              on={open.includes(entry)}
              focus={row(entry.id)}
            />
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

interface HubButtonProps {
  entry: HubEntry;
  on: boolean;
  focus: ReturnType<ReturnType<typeof useRows>["row"]>;
}

function HubButton({ entry, on, focus }: HubButtonProps) {
  return (
    <button className="duel-hub-button" disabled={!on} {...focus} onClick={entry.choose}>
      {useText(entry.text)}
    </button>
  );
}
