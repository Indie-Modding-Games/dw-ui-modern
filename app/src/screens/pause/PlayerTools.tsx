import { useStep } from "../../contract/game";
import type { Answer } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { PackIcon } from "../../parts/PackIcon";
import { pageStep, usePages } from "../../parts/use-pages";

const TOOLS_A_PAGE = 4;
const ICON_SIZE = 24;

type Tool = Answer<"player.tools">[number];

function ToolCell({ tool }: { tool: Tool }) {
  return (
    <div className={`tool-cell ${tool.owned ? "" : "missing"}`}>
      {tool.owned && <PackIcon icon={tool.icon} rect={tool.icon_rect} size={ICON_SIZE} />}
      {tool.owned && tool.gauge !== "" && (
        <span className={`tool-gauge ${tool.gauge_full ? "full" : ""}`}>{tool.gauge}</span>
      )}
    </div>
  );
}

interface TurnProps {
  sign: string;
  look: "less" | "more";
  ends: boolean;
  onTurn: () => void;
}

function Turn({ sign, look, ends, onTurn }: TurnProps) {
  return (
    <button className={`tool-turn ${look}`} tabIndex={-1} disabled={ends} onClick={onTurn}>
      {sign}
    </button>
  );
}

/** The player's key items, four a page; left and right turn the pages and stop at the ends. */
export function PlayerTools() {
  const tools = useQuery("player.tools") ?? [];
  const label = useText("pause_menu.player_items");
  const pages = usePages(tools.length, TOOLS_A_PAGE);
  const many = pages.pages > 1;
  const last = pages.pages - 1;
  const turn = (step: number) => pages.show(Math.max(0, Math.min(pages.page + step, last)));
  useStep((step) => {
    if (pageStep(step) !== 0) turn(pageStep(step));
  });
  return (
    <div className="profile-line tools">
      <span>{label}</span>
      <div className="tool-cells">
        {many && <Turn sign="<" look="less" ends={pages.page === 0} onTurn={() => turn(-1)} />}
        {pages.items.map((at) => (
          <ToolCell key={tools[at]!.id} tool={tools[at]!} />
        ))}
        {many && <Turn sign=">" look="more" ends={pages.page === last} onTurn={() => turn(1)} />}
        {many && <span className="tool-page">{`${pages.page + 1}/${pages.pages}`}</span>}
      </div>
    </div>
  );
}
