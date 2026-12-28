import { useEffect } from "react";
import logo from "../../assets/title/logo.png";
import { useActive } from "../../contract/active";
import { closeScreen, openScreen, send, useSetting } from "../../contract/game";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";

interface TitleEntry {
  id: string;
  text: string;
  choose: () => void;
  hidden?: boolean;
  disabled?: boolean;
}

const leaveFor = (go: () => void) => () => {
  closeScreen("main_menu");
  go();
};

/** The texts of the title, which are written in capitals. */
const own = (name: string) => `main_menu.original.${name}`;

/** Quitting is on the options page. */
function entriesOf(canContinue: boolean, cleared: boolean): TitleEntry[] {
  const entries: TitleEntry[] = [
    { id: "play", text: own("new_game"), choose: leaveFor(() => send("play")) },
    {
      id: "continue",
      text: own("continue"),
      choose: leaveFor(() => send("continue")),
      disabled: !canContinue,
    },
    {
      id: "new-game-plus",
      text: "main_menu.new_game_plus",
      choose: leaveFor(() => send("new_game_plus")),
      hidden: !cleared,
    },
    {
      id: "erase",
      text: own("erase"),
      choose: leaveFor(() => send("erase")),
      disabled: !canContinue,
    },
    { id: "multiplayer", text: own("coop"), choose: leaveFor(() => openScreen("online_hub")) },
    { id: "versus", text: own("battle_mode"), choose: () => send("versus") },
    { id: "options", text: own("options"), choose: () => send("title_options") },
  ];
  return entries.filter((entry) => !entry.hidden);
}

let remembered = "";

function firstOf(entries: readonly TitleEntry[], afterEnding: boolean): string {
  const last = entries.find((entry) => entry.id === remembered && !entry.disabled);
  if (last) return last.id;
  if (afterEnding && entries.some((entry) => entry.id === "new-game-plus")) return "new-game-plus";
  return entries.some((entry) => entry.id === "continue" && !entry.disabled) ? "continue" : "play";
}

export function TitleMenu() {
  const active = useActive();
  const cleared = useSetting("save.cleared") === true;
  const boot = useSetting("title.boot") === true;
  const afterEnding = useSetting("title.after_ending") === true;
  const entries = entriesOf(useSetting("save.can_continue") === true, cleared);
  useEffect(() => {
    if (boot && !active) remembered = "";
  }, [boot, active]);
  const rows = useRows(firstOf(entries, afterEnding));
  return (
    <div className={`title-menu ${active ? "" : "gone"}`}>
      <img className="title-logo" src={logo} />
      <div className="panel main_menu" data-focus-wrap="vertical">
        {entries.map((entry) => (
          <Entry
            key={entry.id}
            id={entry.id}
            text={entry.text}
            disabled={entry.disabled}
            focus={rows.row(entry.id)}
            onChoose={() => {
              remembered = entry.id;
              entry.choose();
            }}
          />
        ))}
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
        </Prompts>
      </div>
    </div>
  );
}
