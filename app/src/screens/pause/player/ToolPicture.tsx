import type { Answer } from "../../../contract/names";
import { PackIcon } from "../../../parts/PackIcon";
import { type Picture, Sprite } from "../../../parts/Sprite";
import smoothBags from "../../../skins/astra/art/bags.png";
import pixelBags from "../../../skins/pixel/art/bags.png";
import { type PerSkin, useSkin } from "../../../skins/use-skin";

export const TOOL_ICON = 48;

const BAGS: PerSkin<Picture> = {
  pixel: { src: pixelBags, width: 96, height: 48, pixelArt: true },
  astra: { src: smoothBags, width: 96, height: 48 },
};

/** The bigger bags have no icon, only the name of a drawing. */
const BAG_AT: Readonly<Record<string, number>> = { "player-item-2": 0, "player-item-3": 48 };

export type Tool = Answer<"player.tools">[number];

export function ToolPicture({ tool }: { tool: Tool }) {
  const bags = useSkin(BAGS);
  const bag = BAG_AT[tool.sprite];
  return tool.icon === "" && bag !== undefined ? (
    <Sprite of={bags} rect={[bag, 0, TOOL_ICON, TOOL_ICON]} />
  ) : (
    <PackIcon icon={tool.icon} rect={tool.icon_rect} size={TOOL_ICON} />
  );
}
