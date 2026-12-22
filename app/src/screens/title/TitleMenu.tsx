import { useEffect } from "react";
import type { ScreenProps } from "../../App";
import { closeScreen, openScreen, send, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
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

function entriesOf(canContinue: boolean, cleared: boolean): TitleEntry[] {
  const entries: TitleEntry[] = [
    { id: "play", text: "main_menu.new_game", choose: leaveFor(() => send("play")) },
    {
      id: "continue",
      text: "main_menu.continue",
      choose: leaveFor(() => send("continue")),
      disabled: !canContinue,
    },
    {
      id: "new-game-plus",
      text: "main_menu.new_game_plus",
      choose: leaveFor(() => send("new_game_plus")),
      hidden: !cleared,
    },
    { id: "versus", text: "main_menu.versus", choose: () => send("versus") },
    { id: "multiplayer", text: "main_menu.coop", choose: leaveFor(() => openScreen("online_hub")) },
    { id: "options", text: "main_menu.options", choose: () => send("title_options") },
    { id: "quit", text: "main_menu.quit", choose: () => send("quit") },
  ];
  return entries.filter((entry) => !entry.hidden);
}

let remembered = "";

function firstOf(entries: readonly TitleEntry[], afterEnding: boolean): string {
  const last = entries.find((entry) => entry.id === remembered && !entry.disabled);
  if (last) return last.id;
  return afterEnding && entries.some((entry) => entry.id === "new-game-plus")
    ? "new-game-plus"
    : "play";
}

/** A match that is still on takes the title's place. */
function useOnlineRoom(): void {
  const room = useQuery("online.room");
  useEffect(() => {
    if (!room) return;
    closeScreen("main_menu");
    openScreen("online_room");
  }, [room]);
}

export function TitleMenu({ active }: ScreenProps) {
  const cleared = useSetting("save.cleared") === true;
  const boot = useSetting("title.boot") === true;
  const afterEnding = useSetting("title.after_ending") === true;
  const entries = entriesOf(useSetting("save.can_continue") === true, cleared);
  useEffect(() => {
    if (boot && !active) remembered = "";
  }, [boot, active]);
  const ids = entries.filter((entry) => !entry.disabled).map((entry) => entry.id);
  const rows = useRows(ids, active, firstOf(entries, afterEnding));
  const title = useText("main_menu.title");
  useOnlineRoom();
  return (
    <div className="scrim dark">
      <div className={`panel main_menu ${active ? "" : "gone"}`}>
        <span className="title">{title}</span>
        <div className="rule" />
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
