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

/** What the player carries to fish, dig and so on; left and right turn its pages. */
export function PlayerTools() {
  const tools = useQuery("player.tools") ?? [];
  const label = useText("pause_menu.player_items");
  const pages = usePages(tools.length, TOOLS_A_PAGE);
  const many = pages.pages > 1;
  useStep((step) => {
    if (many && pageStep(step) !== 0) pages.turn(pageStep(step));
  });
  return (
    <div className="profile-line tools">
      <span>{label}</span>
      <div className="tool-cells">
        {many && <span className="tool-turn">{"<"}</span>}
        {pages.items.map((at) => (
          <ToolCell key={tools[at]!.id} tool={tools[at]!} />
        ))}
        {many && <span className="tool-turn">{">"}</span>}
        {many && <span className="tool-turn">{`${pages.page + 1}/${pages.pages}`}</span>}
      </div>
    </div>
  );
}
