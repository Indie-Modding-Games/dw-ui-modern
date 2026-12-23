import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { OptionRow } from "./OptionRow";
import { MINIMAP_OPTIONS } from "./options";

export function MinimapPage({ onBack }: { onBack: () => void }) {
  const rows = useRows(MINIMAP_OPTIONS[0]!.name);
  return (
    <div className="panel pause_menu" data-focus-wrap="vertical">
      <span className="title ruled">{useText("pause_menu.title.minimap")}</span>
      {MINIMAP_OPTIONS.map((option) => (
        <OptionRow
          key={option.name}
          option={option}
          locked={false}
          focused={rows.focused === option.name}
          focus={rows.row(option.name)}
        />
      ))}
      <Entry
        id="minimap-back"
        text="common.back"
        look="back"
        focus={rows.row("minimap-back")}
        onChoose={onBack}
      />
      <Prompts>
        <Prompt action="confirm" text="common.accept" />
        <Prompt action="cancel" text="common.back" />
      </Prompts>
    </div>
  );
}
