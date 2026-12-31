import {
  LANGUAGE_ROW,
  type Option,
  STYLE_ROW,
} from "../../../../contract/screens/pause_menu/options";
import { picturedBy } from "../../../../contract/screens/pause_menu/style-group";
import { useOptionHelp } from "../../../../contract/screens/pause_menu/use-option-help";
import { useOptionValue } from "../../../../contract/screens/pause_menu/use-option-value";
import { useText } from "../../../../contract/text";
import { Flag } from "../../../../parts/Flag";
import { PromptedText } from "../../../../parts/PromptedText";
import { StylePictures } from "../../../../screens/pause/StylePictures";

/** The pictures of a style in the card, in dp. */
const PICTURE = 196;
const ICON = 32;

interface OptionCardProps {
  option: Option;
  /** Those that the style puts on one side. */
  styled: readonly Option[];
  locked: boolean;
  hosted: boolean;
}

/** What the chosen option does, and whether it plays as the original. */
export function OptionCard({ option, styled, locked, hosted }: OptionCardProps) {
  const { tag, tagText, help } = useOptionHelp(option, locked, hosted);
  const isStyle = option.name === STYLE_ROW;
  const pictured = isStyle ? null : picturedBy(option, []);
  return (
    <div className="astra-settings-card">
      <div className="astra-setting-about">
        <div className="astra-setting-head">
          <span className="astra-setting-name">{useText(option.label)}</span>
          {tag !== "" && <span className={`astra-setting-tag ${tag}`}>{tagText}</span>}
        </div>
        <span className="astra-setting-help">
          <PromptedText text={help} />
        </span>
        {option.name === LANGUAGE_ROW && <Languages option={option} />}
        {isStyle && (
          <div className="astra-styled">
            {styled.map((each) => (
              <StyledName key={each.name} option={each} />
            ))}
          </div>
        )}
      </div>
      {pictured && <StylePictures of={pictured} option={option} width={PICTURE} icon={ICON} />}
    </div>
  );
}

/** All the languages there are, with the chosen one lit. */
function Languages({ option }: { option: Option }) {
  const chosen = useOptionValue(option);
  return (
    <div className="astra-flags">
      {option.values.map((code) => (
        <Flag key={code} of={code} look={`astra-flag ${code === chosen ? "on" : ""}`} />
      ))}
    </div>
  );
}

/** An option that the style moves, lit while it is not as the original. */
function StyledName({ option }: { option: Option }) {
  const renewed = useOptionValue(option) !== option.original;
  return (
    <span className={`astra-styled-name ${renewed ? "on" : ""}`}>{useText(option.label)}</span>
  );
}

export function ActionCard({ text }: { text: string }) {
  return (
    <div className="astra-settings-card">
      <span className="astra-setting-help">{useText(text)}</span>
    </div>
  );
}
