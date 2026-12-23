import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { AcceptPrompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { OptionRow } from "./OptionRow";
import { MINIMAP_OPTIONS } from "./options";
import { useValueColumn } from "./use-value-column";

export function MinimapPage({ onBack }: { onBack: () => void }) {
  const rows = useRows(MINIMAP_OPTIONS[0]!.name);
  const column = useValueColumn();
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
          column={column}
        />
      ))}
      <Entry
        id="minimap-back"
        text="common.back"
        look="back"
        focus={rows.row("minimap-back")}
        onChoose={onBack}
      />
      <AcceptPrompts />
    </div>
  );
}
