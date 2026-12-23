import { send, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { type RowFocus, useRows } from "../../parts/use-rows";
import "../../styles/touch-layout.css";

const done = () => send("touch_layout_done");

const TOOLS = [
  { id: "smaller", choose: () => send("touch_layout_resize", -1) },
  { id: "bigger", choose: () => send("touch_layout_resize", 1) },
  { id: "split", choose: () => send("touch_layout_split") },
  { id: "reset", choose: () => send("touch_layout_reset") },
  { id: "done", choose: done },
] as const;

function Tool({ of: { id, choose }, focus }: { of: (typeof TOOLS)[number]; focus: RowFocus }) {
  const label = useText(`touch_layout.${id}`);
  return (
    <button className={`layout-tool ${id}`} {...focus} onClick={choose}>
      <span>{label}</span>
    </button>
  );
}

/** The bar shown while the player moves the touch buttons. */
export function TouchLayout() {
  const rows = useRows(TOOLS[0].id);
  useStep((step) => {
    if (step === "cancel" || step === "confirm") done();
  });
  return (
    <div className="touch-layout">
      <span className="layout-title">{useText("touch_layout.title")}</span>
      <span className="layout-help">{useText("touch_layout.help")}</span>
      <div className="layout-tools">
        {TOOLS.map((tool) => (
          <Tool key={tool.id} of={tool} focus={rows.row(tool.id)} />
        ))}
      </div>
    </div>
  );
}
