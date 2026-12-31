import { send } from "../../../../contract/game";
import type { QuickAction } from "../../../../contract/screens/pause_menu/actions";
import { CATEGORIES, type Category } from "../../../../contract/screens/pause_menu/categories";
import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import type { RowFocus, Rows } from "../../../../parts/use-rows";

/** The action that puts a category back to its defaults. */
export const RESET = "options-reset";

const NAME_ROOM = 196;
const ACTION_ROOM = 204;

interface CategoryButtonProps {
  category: Category;
  on: boolean;
  onPick: (id: string) => void;
}

function CategoryButton({ category, on, onPick }: CategoryButtonProps) {
  return (
    <button
      className={`astra-category ${on ? "on" : ""}`}
      tabIndex={-1}
      onClick={() => onPick(category.id)}
    >
      <FitText text={useText(category.name)} room={NAME_ROOM} size={27} />
    </button>
  );
}

interface ActionButtonProps {
  text: string;
  focus: RowFocus;
  onChoose: () => void;
}

function ActionButton({ text, focus, onChoose }: ActionButtonProps) {
  return (
    <button className="astra-settings-action" {...focus} onClick={onChoose}>
      <FitText text={useText(text)} room={ACTION_ROOM} size={23} />
    </button>
  );
}

interface CategoryMenuProps {
  shown: string;
  onPick: (id: string) => void;
  actions: readonly QuickAction[];
  rows: Rows;
  onReset: () => void;
}

/** The categories, which the tab keys turn, over what can be done that is no option. */
export function CategoryMenu({ shown, onPick, actions, rows, onReset }: CategoryMenuProps) {
  return (
    <div className="astra-settings-menu">
      <span className="astra-settings-title">{useText("pause_menu.title.options")}</span>
      {CATEGORIES.map((category) => (
        <CategoryButton
          key={category.id}
          category={category}
          on={category.id === shown}
          onPick={onPick}
        />
      ))}
      <div className="astra-settings-actions">
        <ActionButton text="pause_menu.options_reset" focus={rows.row(RESET)} onChoose={onReset} />
        {actions.map(({ id, text, name }) => (
          <ActionButton key={id} text={text} focus={rows.row(id)} onChoose={() => send(name)} />
        ))}
      </div>
    </div>
  );
}
