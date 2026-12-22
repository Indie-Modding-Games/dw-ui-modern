import { useHostState } from "@adoriona/orion-react";
import type { StateKey } from "@adoriona/orion-host";
import { usePrompt } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { type Option, valueOf } from "./options";

type Tag = "" | "improvement" | "original" | "locked";

function tagOf(option: Option, locked: boolean, value: string): Tag {
  if (!option.tagged) return "";
  if (locked) return "locked";
  return option.original !== null && value === option.original ? "original" : "improvement";
}

/** What the focused option does, and whether it plays as the original. */
export function OptionInfo({ option, locked }: { option: Option; locked: boolean }) {
  const value = valueOf(option, useHostState(`setting.${option.name}` as StateKey));
  const tag = tagOf(option, locked, value);
  const variant = useText(useQuery("options.variant") ?? "");
  const key = usePrompt(option.helpPrompt);
  const tagText = useText(tag === "" ? "" : `pause_menu.tag.${tag}`, { variant });
  const help = useText(tag === "locked" ? "pause_menu.help.locked" : option.help, { variant, key });
  return <Info tag={tag} tagText={tagText} help={help} />;
}

export function ActionInfo({ text }: { text: string }) {
  return <Info tag="" tagText="" help={useText(text)} />;
}

function Info({ tag, tagText, help }: { tag: Tag; tagText: string; help: string }) {
  return (
    <div className="option-info">
      {tag !== "" && (
        <div className={`option-tag ${tag}`}>
          <span>{tagText}</span>
        </div>
      )}
      <span className="option-help">{help}</span>
    </div>
  );
}
