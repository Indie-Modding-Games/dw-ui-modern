import type { FilledSection } from "../../../../contract/screens/pause_menu/categories";
import { useText } from "../../../../contract/text";
import { SideScroll, useTopRow } from "../../../../parts/SideScroll";
import type { Rows } from "../../../../parts/use-rows";
import { SettingRow } from "./SettingRow";

/** How many rows show and how tall each is with its gap, in dp, as options.css has them. */
const BY_KEYS = { shown: 10, row: 42 };
/** Taller for a finger. */
const BY_TOUCH = { shown: 7, row: 60 };

/** The title of a section takes a row. */
const titleRows = ({ title }: FilledSection): number => (title === "" ? 0 : 1);

/** The row that an option is in, counting the titles; -1 for none. */
function rowOf(focused: string, sections: readonly FilledSection[]): number {
  let before = 0;
  for (const section of sections) {
    const at = section.options.findIndex(({ name }) => name === focused);
    before += titleRows(section);
    if (at >= 0) return before + at;
    before += section.options.length;
  }
  return -1;
}

interface OptionListProps {
  sections: readonly FilledSection[];
  locked: ReadonlySet<string>;
  rows: Rows;
  touch: boolean;
}

export function OptionList({ sections, locked, rows, touch }: OptionListProps) {
  const { shown, row } = touch ? BY_TOUCH : BY_KEYS;
  const total = sections.reduce((sum, each) => sum + titleRows(each) + each.options.length, 0);
  const top = useTopRow(rowOf(rows.focused, sections), shown, total);
  return (
    <div className="astra-settings-window">
      <div className="astra-settings-list" style={{ height: shown * row }}>
        <div style={{ transform: `translateY(${(top % 1) * row}px)` }}>
          {sections.map(({ title, options }) => (
            <div key={title}>
              {title !== "" && <SectionTitle text={title} />}
              {options.map((option) => (
                <SettingRow
                  key={option.name}
                  option={option}
                  locked={locked.has(option.name)}
                  rows={rows}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <SideScroll top={top} shown={shown} total={total} />
    </div>
  );
}

function SectionTitle({ text }: { text: string }) {
  return (
    <div className="astra-settings-section">
      <span>{useText(text)}</span>
      <div className="astra-settings-line" />
    </div>
  );
}
