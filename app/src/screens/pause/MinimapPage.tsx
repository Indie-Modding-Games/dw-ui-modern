import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { useRows } from "../../parts/use-rows";
import { OptionRow } from "./OptionRow";
import { MINIMAP_OPTIONS } from "./options";

const IDS = [...MINIMAP_OPTIONS.map(({ name }) => name as string), "minimap-back"];

export function MinimapPage({ active, onBack }: { active: boolean; onBack: () => void }) {
  const rows = useRows(IDS, active, IDS[0]!);
  return (
    <div className="panel pause_menu">
      <span className="title">{useText("pause_menu.title.minimap")}</span>
      <div className="rule" />
      {MINIMAP_OPTIONS.map((option) => (
        <OptionRow
          key={option.name}
          option={option}
          locked={false}
          focused={active && rows.focused === option.name}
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
