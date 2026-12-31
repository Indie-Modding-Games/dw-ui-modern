import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { AcceptPrompts } from "../../parts/Prompt";
import { useSides } from "../../parts/use-ring";
import { type Rows, useRows } from "../../parts/use-rows";
import { change, MINIMAP_OPTIONS, type Option } from "../../contract/screens/pause_menu/options";
import { useOptionValue } from "../../contract/screens/pause_menu/use-option-value";

function MinimapRow({ option, rows }: { option: Option; rows: Rows }) {
  const { name, label, textOf } = option;
  const value = useText(textOf(useOptionValue(option)).key);
  const turn = (by: number) => change(option, by, false);
  useSides(rows, name, turn);
  return (
    <Entry id={`option-${name}`} text={label} focus={rows.row(name)} onChoose={() => turn(1)}>
      <span className="minimap-value">{value}</span>
    </Entry>
  );
}

export function MinimapPage({ onBack }: { onBack: () => void }) {
  const rows = useRows(MINIMAP_OPTIONS[0]!.name);
  return (
    <div className="panel pause_menu" data-focus-wrap="vertical">
      <span className="title ruled">{useText("pause_menu.title.minimap")}</span>
      {MINIMAP_OPTIONS.map((option) => (
        <MinimapRow key={option.name} option={option} rows={rows} />
      ))}
      <Entry
        id="minimap-back"
        text="common.back"
        focus={rows.row("minimap-back")}
        onChoose={onBack}
      />
      <AcceptPrompts />
    </div>
  );
}
