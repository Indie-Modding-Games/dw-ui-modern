import { useStep } from "../../../../contract/game";
import { useQuery } from "../../../../contract/query";
import { useText } from "../../../../contract/text";
import { usePages } from "../../../../parts/use-pages";
import { type Tool, ToolPicture } from "../../../../screens/pause/player/ToolPicture";
import { clamped } from "../../../../screens/pause/player/tabs";

/** All that the game has: only the packs bring more. */
const A_PAGE = 5;
const SLOTS = Array.from({ length: A_PAGE }, (_, slot) => slot);
const TURNS: Readonly<Record<string, number>> = { up: -1, down: 1 };

/** The player's key items, a row at a time. `turns` is whether up and down are theirs. */
export function Tools({ turns }: { turns: boolean }) {
  const tools = useQuery("player.tools") ?? [];
  const { page, pages, items, show } = usePages(tools.length, A_PAGE);
  const turn = (step: number) => show(clamped(page + step, pages));
  useStep((step) => {
    if (turns && TURNS[step] !== undefined) turn(TURNS[step]);
  });
  return (
    <>
      <div className="astra-player-title tools">
        <span>{useText("pause_menu.player_items")}</span>
        {pages > 1 && (
          <div className="astra-tools-pages">
            <div
              className={`astra-tools-turn less ${page === 0 ? "end" : ""}`}
              onClick={() => turn(-1)}
            />
            <span>{`${page + 1}/${pages}`}</span>
            <div
              className={`astra-tools-turn ${page === pages - 1 ? "end" : ""}`}
              onClick={() => turn(1)}
            />
          </div>
        )}
      </div>
      <div className="astra-tools">
        {SLOTS.map((slot) => (
          <Slot key={slot} tool={tools[items[slot] ?? -1]} />
        ))}
      </div>
    </>
  );
}

function Slot({ tool }: { tool: Tool | undefined }) {
  const gauge = tool?.gauge ?? "";
  return (
    <div className="astra-tool">
      {tool?.owned && <ToolPicture tool={tool} />}
      {gauge !== "" && (
        <span className={`astra-tool-gauge ${tool?.gauge_full ? "full" : ""}`}>{gauge}</span>
      )}
    </div>
  );
}
