import { send, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { PlayerTools } from "./PlayerTools";
import type { PageProps } from "./pages";

const MINUTE = 60;
const HOUR = 60 * MINUTE;

function clockOf(seconds: number): string {
  const minutes = Math.floor((seconds % HOUR) / MINUTE);
  return `${Math.floor(seconds / HOUR)}:${String(minutes).padStart(2, "0")}`;
}

function ProfileLine({ text, value }: { text: string; value: number | string }) {
  return (
    <div className="profile-line">
      <span>{useText(text)}</span>
      <span className="profile-value">{value}</span>
    </div>
  );
}

function Profile() {
  const profile = useQuery("player.profile");
  return (
    <div className="player-card">
      <ProfileLine text="pause_menu.player_name" value={profile?.name ?? ""} />
      <ProfileLine text="pause_menu.player_level" value={profile?.level ?? ""} />
      <ProfileLine text="pause_menu.player_bits" value={profile?.bits ?? ""} />
      <ProfileLine text="pause_menu.player_time" value={clockOf(profile?.seconds ?? 0)} />
      <PlayerTools />
    </div>
  );
}

export function PlayerPage({ first, onOpen, onBack }: PageProps) {
  const perks = useSetting("player.perks.on") === true;
  const entries = [
    { id: "open-city", text: "pause_menu.player_tab_city", choose: () => onOpen("city") },
    ...(perks
      ? [{ id: "open-perks", text: "pause_menu.player_tab_perks", choose: () => onOpen("perks") }]
      : []),
    { id: "open-minimap", text: "pause_menu.minimap", choose: () => onOpen("minimap") },
    { id: "open-options", text: "pause_menu.options", choose: () => onOpen("options") },
    { id: "quick-save", text: "pause_menu.quick_save", choose: () => send("quick_save") },
    { id: "to-title", text: "pause_menu.to_title", choose: () => send("to_title") },
    { id: "quit", text: "pause_menu.quit", choose: () => send("quit") },
    { id: "player-back", text: "common.back", choose: onBack },
  ];
  const rows = useRows(first ?? entries[0]!.id);
  return (
    <div className="panel pause_menu player-page" data-focus-wrap="vertical">
      <span className="title ruled">{useText("pause_menu.title.player")}</span>
      <Profile />
      {entries.map((entry) => (
        <Entry
          key={entry.id}
          id={entry.id}
          text={entry.text}
          focus={rows.row(entry.id)}
          onChoose={entry.choose}
        />
      ))}
      <Prompts>
        <Prompt action="confirm" text="common.accept" />
        <Prompt action="cancel" text="common.back" />
      </Prompts>
    </div>
  );
}
