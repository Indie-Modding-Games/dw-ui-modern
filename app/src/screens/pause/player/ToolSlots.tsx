import { useStep } from "../../../contract/game";
import { useQuery } from "../../../contract/query";
import { FitText } from "../../../parts/FitText";
import { usePages } from "../../../parts/use-pages";
import { type Tool, ToolPicture } from "./ToolPicture";
import { clamped } from "./tabs";

const TOOLS_A_PAGE = 4;
const SLOTS = Array.from({ length: TOOLS_A_PAGE }, (_, slot) => slot);
const GAUGE = { room: 57, size: 26 };
const TURNS: Readonly<Record<string, number>> = { up: -1, down: 1, tab_previous: -1, tab_next: 1 };

function ToolSlot({ slot, tool }: { slot: number; tool: Tool | undefined }) {
  const gauge = tool?.gauge ?? "";
  return (
    <>
      <div className={`tool-slot at-${slot}`}>{tool?.owned && <ToolPicture tool={tool} />}</div>
      {gauge !== "" && (
        <div className={`tool-gauge held-center at-${slot} ${tool?.gauge_full ? "full" : ""}`}>
          <FitText text={gauge} {...GAUGE} face="small" held="center" />
        </div>
      )}
    </>
  );
}

/** The player's key items, four a page; the pages stop at the ends. */
export function ToolSlots() {
  const tools = useQuery("player.tools") ?? [];
  const { page, pages, items, show } = usePages(tools.length, TOOLS_A_PAGE);
  const turn = (step: number) => show(clamped(page + step, pages));
  useStep((step) => {
    if (TURNS[step] !== undefined) turn(TURNS[step]);
  });
  return (
    <>
      {SLOTS.map((slot) => (
        <ToolSlot key={slot} slot={slot} tool={tools[items[slot] ?? -1]} />
      ))}
      {pages > 1 && (
        <>
          <div className={`tools-turn less ${page === 0 ? "end" : ""}`} onClick={() => turn(-1)} />
          <div
            className={`tools-turn more ${page === pages - 1 ? "end" : ""}`}
            onClick={() => turn(1)}
          />
          <div className="tools-page">{`${page + 1}/${pages}`}</div>
        </>
      )}
    </>
  );
}
