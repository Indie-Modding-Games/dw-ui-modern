import { useSetting } from "../../game";
import { useQuery } from "../../query";
import { useText } from "../../text";
import { DEVICE_ROW, type Option } from "./options";
import { useOptionValue } from "./use-option-value";
import { useStilled } from "./use-stilled";

/** Whether what is chosen is the original's; "" for what the original has nothing of. */
export type Tag = "" | "improvement" | "original" | "locked";

function tagOf(option: Option, locked: boolean, value: string): Tag {
  if (!option.tagged) return "";
  if (locked) return "locked";
  return option.original !== null && value === option.original ? "original" : "improvement";
}

/** Why the game itself chose how it draws, when it did. */
function useDeviceReason(option: Option): string {
  const reason = useSetting("graphics.auto_reason") ?? "";
  const chosen = useSetting("auto_quality") === true && reason !== "";
  return useText(chosen && option.name === DEVICE_ROW ? `pause_menu.graphics_auto.${reason}` : "");
}

export interface OptionHelp {
  tag: Tag;
  tagText: string;
  help: string;
}

/** What an option does with the value it has. `hosted`: locked at what the host of the room plays with. */
export function useOptionHelp(option: Option, locked: boolean, hosted: boolean): OptionHelp {
  const value = useOptionValue(option);
  const tag = tagOf(option, locked, value);
  const variant = useText(useQuery("options.variant") ?? "");
  const key = option.helpPrompt === "" ? "" : `{prompt:${option.helpPrompt}}`;
  const gpu = useSetting("graphics.gpu") ?? "";
  const why = useDeviceReason(option);
  const reason = hosted ? "host" : "locked";
  const tagKey = tag === "locked" ? reason : tag;
  const tagText = useText(tagKey === "" ? "" : `pause_menu.tag.${tagKey}`, { variant });
  const own = useStilled(option)
    ? "pause_menu.help.card_motion_still"
    : (option.helpOf?.(value) ?? option.help);
  const help = useText(tag === "locked" ? `pause_menu.help.${reason}` : own, {
    variant,
    key,
    gpu,
  });
  return { tag, tagText, help: `${help} ${why}`.trim() };
}
