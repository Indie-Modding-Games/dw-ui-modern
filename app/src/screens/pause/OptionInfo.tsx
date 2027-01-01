import { useText } from "../../contract/text";
import { PromptedText } from "../../parts/PromptedText";
import type { Option } from "../../contract/screens/pause_menu/options";
import { type Tag, useOptionHelp } from "../../contract/screens/pause_menu/use-option-help";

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
  const { tag, tagText, help } = useOptionHelp(option, locked, hosted);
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
      <span className="option-help">
        <PromptedText text={help} />
      </span>
    </div>
  );
}
