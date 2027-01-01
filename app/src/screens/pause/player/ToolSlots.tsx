import { useStep } from "../../../contract/game";
import type { Answer } from "../../../contract/names";
import { useQuery } from "../../../contract/query";
import { FitText } from "../../../parts/FitText";
import { PackIcon } from "../../../parts/PackIcon";
import { type Picture, Sprite } from "../../../parts/Sprite";
import { usePages } from "../../../parts/use-pages";
import smoothBags from "../../../skins/astra/art/bags.png";
import pixelBags from "../../../skins/pixel/art/bags.png";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { clamped } from "./tabs";

const TOOLS_A_PAGE = 4;
const ICON_SIZE = 48;
const SLOTS = Array.from({ length: TOOLS_A_PAGE }, (_, slot) => slot);

const GAUGES: PerSkin<{ room: number; size: number }> = {
  pixel: { room: 57, size: 26 },
  astra: { room: 36, size: 16 },
};

/** The steps that turn the page of the tools; the tab keys have other work in Astra. */
const TURNS: PerSkin<Readonly<Record<string, number>>> = {
  pixel: { up: -1, down: 1, tab_previous: -1, tab_next: 1 },
  astra: { up: -1, down: 1 },
};

const BAGS: PerSkin<Picture> = {
  pixel: { src: pixelBags, width: 96, height: 48, pixelArt: true },
  astra: { src: smoothBags, width: 96, height: 48 },
};

/** The bigger bags have no icon, only the name of a drawing. */
const BAG_AT: Readonly<Record<string, number>> = { "player-item-2": 0, "player-item-3": 48 };

type Tool = Answer<"player.tools">[number];

function ToolPicture({ tool }: { tool: Tool }) {
  const bags = useSkin(BAGS);
  const bag = BAG_AT[tool.sprite];
  return tool.icon === "" && bag !== undefined ? (
    <Sprite of={bags} rect={[bag, 0, ICON_SIZE, ICON_SIZE]} />
  ) : (
    <PackIcon icon={tool.icon} rect={tool.icon_rect} size={ICON_SIZE} />
  );
}

function ToolSlot({ slot, tool }: { slot: number; tool: Tool | undefined }) {
  const { room, size } = useSkin(GAUGES);
  const gauge = tool?.gauge ?? "";
  return (
    <>
      <div className={`tool-slot at-${slot}`}>
        {tool?.owned && <ToolPicture tool={tool} />}
      </div>
      {gauge !== "" && (
        <div className={`tool-gauge held-center at-${slot} ${tool?.gauge_full ? "full" : ""}`}>
          <FitText text={gauge} room={room} size={size} face="small" held="center" />
        </div>
      )}
    </>
  );
}

/** The player's key items, four a page; the pages stop at the ends. */
export function ToolSlots() {
  const tools = useQuery("player.tools") ?? [];
  const { page, pages, items, show } = usePages(tools.length, TOOLS_A_PAGE);
  const turns = useSkin(TURNS);
  const turn = (step: number) => show(clamped(page + step, pages));
  useStep((step) => {
    if (turns[step] !== undefined) turn(turns[step]);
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
