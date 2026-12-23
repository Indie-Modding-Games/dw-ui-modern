import { send, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { AcceptPrompts } from "../../parts/Prompt";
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

export function PlayerPage({ left, onOpen, onBack }: PageProps) {
  const perks = useSetting("player.perks.on") === true;
  const entries = [
    { id: "player-city", text: "pause_menu.player_tab_city", choose: () => onOpen("city") },
    ...(perks
      ? [{ id: "player-perks", text: "pause_menu.player_tab_perks", choose: () => onOpen("perks") }]
      : []),
    { id: "player-minimap", text: "pause_menu.minimap", choose: () => onOpen("minimap") },
    { id: "player-options", text: "pause_menu.options", choose: () => onOpen("options") },
    { id: "player-save", text: "pause_menu.quick_save", choose: () => send("quick_save") },
    { id: "player-to-title", text: "pause_menu.to_title", choose: () => send("to_title") },
    { id: "player-quit", text: "pause_menu.quit", choose: () => send("quit") },
    { id: "player-back", text: "common.back", choose: onBack },
  ];
  const rows = useRows(`player-${left ?? "city"}`);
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
      <AcceptPrompts />
    </div>
  );
}
