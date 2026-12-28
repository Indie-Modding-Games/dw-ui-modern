import { useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { PromptedText } from "../../parts/PromptedText";
import { DEVICE_ROW, type Option } from "./options";
import { useOptionValue } from "./use-option-value";
import { useStilled } from "./use-stilled";

type Tag = "" | "improvement" | "original" | "locked";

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

interface OptionInfoProps {
  option: Option;
  locked: boolean;
  /** Locked at what the host of the room plays with. */
  hosted: boolean;
  /** Beside the list, instead of under it. */
  beside: boolean;
}

/** What the focused option does, and whether it plays as the original. */
export function OptionInfo({ option, locked, hosted, beside }: OptionInfoProps) {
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
  return <Info tag={tag} tagText={tagText} help={`${help} ${why}`.trim()} beside={beside} />;
}

export function ActionInfo({ text, beside }: { text: string; beside: boolean }) {
  return <Info tag="" tagText="" help={useText(text)} beside={beside} />;
}

interface InfoProps {
  tag: Tag;
  tagText: string;
  help: string;
  beside: boolean;
}

function Info({ tag, tagText, help, beside }: InfoProps) {
  return (
    <div className={`option-info ${beside ? "beside" : ""}`}>
      {tag !== "" && (
        <div className={`option-tag ${tag}`}>
          <span>{tagText}</span>
        </div>
      )}
      <span className="option-help">
        <PromptedText text={help} />
      </span>
    </div>
  );
}
