import { useEffect } from "react";
import {
  FOOT_HELP,
  GAME_ACTIONS,
  type QuickAction,
  TITLE_ACTIONS,
} from "../../../../contract/screens/pause_menu/actions";
import {
  CATEGORIES,
  optionsOf,
  sectionsOf,
} from "../../../../contract/screens/pause_menu/categories";
import { reset } from "../../../../contract/screens/pause_menu/options";
import { STYLE } from "../../../../contract/screens/pause_menu/style-group";
import { useDeveloperOptions } from "../../../../contract/screens/pause_menu/use-developer-options";
import { useOptions } from "../../../../contract/screens/pause_menu/use-options";
import { useTab } from "../../../../contract/screens/pause_menu/use-tab";
import { useTouch } from "../../../../contract/touch";
import { Prompt } from "../../../../parts/Prompt";
import { type Ring, useRing } from "../../../../parts/use-ring";
import { useRows } from "../../../../parts/use-rows";
import { ChangeHint } from "../../../../screens/pause/OptionActions";
import type { OptionsPageProps } from "../../../../screens/pause/OptionsPage";
import { CategoryMenu, RESET } from "./CategoryMenu";
import { ActionCard, OptionCard } from "./OptionCard";
import { OptionList } from "./OptionList";
import { ResetBox } from "./ResetBox";
import "./options.css";

const IDS = CATEGORIES.map(({ id }) => id);

/** Down goes through the options, then what is under the categories, and round. */
function ringOf(ids: readonly string[]): Ring {
  const to = (by: number) =>
    Object.fromEntries(ids.map((id, at) => [id, ids[(at + by + ids.length) % ids.length]!]));
  return { down: to(1), up: to(-1) };
}

const helpOf = (id: string, actions: readonly QuickAction[]): string =>
  actions.find((action) => action.id === id)?.help ?? FOOT_HELP[id] ?? "";

/** The categories at a side, the options of one of them in sections, and a card that tells the one chosen. */
export function OptionsWindow({ asking, ask, atTitle, onBack }: OptionsPageProps) {
  const [id, setId] = useTab(IDS, !asking);
  const category = CATEGORIES.find((each) => each.id === id)!;
  const touch = useTouch();
  const developer = useDeveloperOptions();
  const { options, locked, hosted } = useOptions();
  const styled = options.filter((option) => option.styled);
  const all = styled.length > 0 ? [STYLE, ...options] : options;
  const sections = sectionsOf(category, all);
  const shown = sections.flatMap((section) => section.options);
  const actions = atTitle ? TITLE_ACTIONS : GAME_ACTIONS;
  const first = shown[0]?.name ?? RESET;
  const rows = useRows(first, !asking && options.length > 0);
  const option = shown.find(({ name }) => name === rows.focused);

  useRing(rows, ringOf([...shown.map(({ name }) => name), RESET, ...actions.map(({ id }) => id)]));
  useEffect(() => {
    rows.focus(first);
    // A new category starts at its first option.
  }, [id]);

  const putBack = () => {
    reset([...shown, ...optionsOf(category, developer)]);
    ask(false);
  };
  const back = () => (asking ? ask(false) : onBack());

  return (
    <div className={`astra-settings ${touch ? "touch" : ""}`}>
      <div className="astra-settings-body">
        <CategoryMenu
          shown={id}
          onPick={(picked) => !asking && setId(picked)}
          actions={actions}
          rows={rows}
          onReset={() => ask(true)}
        />
        <div className="astra-settings-side">
          {asking ? (
            <ResetBox name={category.name} onYes={putBack} onNo={() => ask(false)} />
          ) : (
            <OptionList key={id} sections={sections} locked={locked} rows={rows} touch={touch} />
          )}
          {option ? (
            <OptionCard
              key={option.name}
              option={option}
              styled={styled}
              locked={locked.has(option.name)}
              hosted={hosted.has(option.name)}
            />
          ) : (
            <ActionCard text={helpOf(asking ? RESET : rows.focused, actions)} />
          )}
        </div>
      </div>
      <div className="astra-settings-foot">
        {!touch && (
          <>
            <Prompt back="tab_previous" action="tab_next" text="pause_menu.hint.tabs" />
            <ChangeHint />
            <Prompt action="confirm" text="common.accept" />
          </>
        )}
        <button className="astra-settings-back" tabIndex={-1} onClick={back}>
          <Prompt action="cancel" text="common.back" />
        </button>
      </div>
    </div>
  );
}
