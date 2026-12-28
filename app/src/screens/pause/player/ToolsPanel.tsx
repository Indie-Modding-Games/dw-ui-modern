import { send } from "../../../contract/game";
import { useText } from "../../../contract/text";
import { Entry } from "../../../parts/Entry";
import { FitText } from "../../../parts/FitText";
import { AcceptPrompts } from "../../../parts/Prompt";
import { useRows } from "../../../parts/use-rows";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import type { PageProps } from "../pages";

const WORDS: PerSkin<{ room: number; size: number; face: Face }> = {
  pixel: { room: 480, size: 30, face: "body" },
  astra: { room: 236, size: 26, face: "small" },
};

function Words({ text }: { text: string }) {
  return <FitText text={useText(text)} {...useSkin(WORDS)} />;
}

/** The commands of the menu that have no icon of their own. */
export function ToolsPanel({ left, onOpen, onBack }: PageProps) {
  const entries = [
    { id: "player-minimap", text: "pause_menu.minimap", choose: () => onOpen("minimap") },
    { id: "player-options", text: "pause_menu.options", choose: () => onOpen("options") },
    { id: "player-save", text: "pause_menu.quick_save", choose: () => send("quick_save") },
    { id: "player-to-title", text: "pause_menu.to_title", choose: () => send("to_title") },
    { id: "player-quit", text: "pause_menu.quit", choose: () => send("quit") },
    { id: "player-back", text: "common.back", choose: onBack },
  ];
  const rows = useRows(`player-${left ?? "minimap"}`);
  return (
    <div className="panel pause_menu player-tools" data-focus-wrap="vertical">
      <span className="title ruled">{useText("pause_menu.title.tools")}</span>
      <div className="player-commands">
        {entries.map(({ id, text, choose }) => (
          <Entry key={id} id={id} focus={rows.row(id)} onChoose={choose}>
            <Words text={text} />
          </Entry>
        ))}
      </div>
      <AcceptPrompts />
    </div>
  );
}
