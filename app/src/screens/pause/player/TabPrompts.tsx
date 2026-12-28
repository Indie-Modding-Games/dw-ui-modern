import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import { Key } from "../../../parts/Prompt";
import { textWidth } from "../../../parts/text-width";

const SIZE = 26;

interface TabPromptProps {
  action: string;
  text: string;
  /** For all the texts of the row. */
  squeeze: number;
  onChoose?: () => void;
}

function TabPrompt({ action, text, squeeze, onChoose }: TabPromptProps) {
  const words = useText(text);
  const room = textWidth(words, "small") * SIZE * squeeze;
  return (
    <div className="tab-prompt" onClick={onChoose}>
      <Key action={action} />
      <div style={{ width: room }}>
        <FitText text={words} room={room} size={SIZE} face="small" />
      </div>
    </div>
  );
}

interface TabPromptsProps {
  of: string;
  /** What the texts may take together, in dp. */
  room: number;
  onCollections?: () => void;
}

const SELECT = "pause_menu.chart_select";
const CANCEL = "common.cancel";
const COLLECTIONS = "collections.open";

/** The keys of a tab, on one line: long words are drawn narrower. */
export function TabPrompts({ of: name, room, onCollections }: TabPromptsProps) {
  const texts = [useText(SELECT), useText(CANCEL), useText(COLLECTIONS)];
  const shown = onCollections ? texts : texts.slice(0, 2);
  const width = shown.reduce((sum, text) => sum + textWidth(text, "small") * SIZE, 0);
  const squeeze = Math.min(1, room / Math.max(1, width));
  return (
    <div className={`tab-prompts ${name}`}>
      <TabPrompt action="confirm" text={SELECT} squeeze={squeeze} />
      <TabPrompt action="cancel" text={CANCEL} squeeze={squeeze} />
      {onCollections && (
        <TabPrompt
          action="tab_next"
          text={COLLECTIONS}
          squeeze={squeeze}
          onChoose={onCollections}
        />
      )}
    </div>
  );
}
