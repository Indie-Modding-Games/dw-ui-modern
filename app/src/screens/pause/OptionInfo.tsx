import { usePrompt } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import type { Option } from "./options";
import { useOptionValue } from "./use-option-value";

type Tag = "" | "improvement" | "original" | "locked";

function tagOf(option: Option, locked: boolean, value: string): Tag {
  if (!option.tagged) return "";
  if (locked) return "locked";
  return option.original !== null && value === option.original ? "original" : "improvement";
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
  const tag = tagOf(option, locked, useOptionValue(option));
  const variant = useText(useQuery("options.variant") ?? "");
  const key = usePrompt(option.helpPrompt);
  const reason = hosted ? "host" : "locked";
  const tagKey = tag === "locked" ? reason : tag;
  const tagText = useText(tagKey === "" ? "" : `pause_menu.tag.${tagKey}`, { variant });
  const help = useText(tag === "locked" ? `pause_menu.help.${reason}` : option.help, {
    variant,
    key,
  });
  return <Info tag={tag} tagText={tagText} help={help} beside={beside} />;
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
      <span className="option-help">{help}</span>
    </div>
  );
}
