import { useText } from "../../contract/text";
import { Icon } from "./OnlineIcon";
import { OnlineButton } from "./OnlineButton";
import type { SideItem, State } from "./room-side";

interface FieldProps {
  state: State;
  editing: boolean;
  at: boolean;
  onPress: () => void;
}

const LENS = 28;

const lookOf = (at: boolean, editing: boolean) =>
  `online-field ${at ? "at" : ""} ${editing ? "editing" : ""}`;

export function FilterField({ state, editing, at, onPress }: FieldProps) {
  const empty = useText("online.search_hint");
  const title = useText("online.search");
  return (
    <div className="online-box search-box">
      <p className="side-title">{title}</p>
      <div className={lookOf(at, editing)} onClick={onPress}>
        <div className="lens">
          <Icon name="search" size={LENS} />
        </div>
        <span className={state.filter === "" ? "placeholder" : ""}>{state.filter || empty}</span>
        {editing && <span className="caret">_</span>}
      </div>
    </div>
  );
}

interface CodeFieldProps extends FieldProps {
  letters: number;
  /** The letter a pad is choosing, "" with a keyboard. */
  padLetter: string;
  onEnter: () => void;
  onItem: SideItem | null;
}

export function CodeField(props: CodeFieldProps) {
  const { state, editing, at, onPress, letters, padLetter, onEnter, onItem } = props;
  const title = useText("online.code_title");
  const hint = useText(padLetter === "" ? "online.code_hint" : "online.code_pad_hint");
  const typed = state.code.toUpperCase();
  const cells = Array.from({ length: letters }, (_, cell) => {
    const current = editing && cell === typed.length;
    const letter = typed[cell] ?? ((current && padLetter) || "-");
    return (
      <span key={cell} className={`code-cell ${current ? "current" : ""}`}>
        {letter}
      </span>
    );
  });
  return (
    <div className="online-box code-box">
      <p className="side-title">{title}</p>
      <div className={`${lookOf(at, editing)} code`} onClick={onPress}>
        {cells}
      </div>
      <p className="side-hint">{editing ? hint : ""}</p>
      <OnlineButton
        text="online.enter"
        place="enter"
        at={onItem === "enter"}
        off={typed.length < letters}
        onPress={onEnter}
      />
    </div>
  );
}
