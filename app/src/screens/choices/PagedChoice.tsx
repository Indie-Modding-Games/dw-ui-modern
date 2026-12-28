import { type ReactNode, useEffect } from "react";
import { useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { PageTurn } from "../../parts/PageTurn";
import { Prompt, Prompts } from "../../parts/Prompt";
import { pageStep, usePages } from "../../parts/use-pages";
import { useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";

const PAGE_SIZE = 8;

interface PagedChoiceProps {
  look: string;
  title: string;
  count: number;
  /** The item whose page it opens on. */
  start?: number;
  /** Whether the focus starts on the way out. */
  startsOnLeave: boolean;
  /** The key of the way out. */
  leave: string;
  onChoose: (item: number) => void;
  onLeave: () => void;
  labelOf: (item: number) => ReactNode;
  children?: ReactNode;
}

/** A list by pages whose last entry leaves it. */
export function PagedChoice(props: PagedChoiceProps) {
  const { look, title, count, start = 0, startsOnLeave, leave, onChoose, onLeave, labelOf } = props;
  const pages = usePages(count, PAGE_SIZE, Math.max(0, Math.floor(start / PAGE_SIZE)));
  const rows = useRows(startsOnLeave ? "leave" : "item-0");
  useStep((step) => {
    if (step === "cancel" || step === "menu") onLeave();
    else if (pages.pages > 1 && pageStep(step) !== 0) pages.turn(pageStep(step));
  });
  useEffect(() => {
    if (rows.focused !== "") rows.focus("item-0");
  }, [pages.page]);
  return (
    <Scrim look={`scrim over-${look}`}>
      <div className={`panel listed ${look}`} data-focus-wrap="vertical">
        <span className="title ruled">{useText(title)}</span>
        {props.children}
        {pages.items.map((item, at) => (
          <Entry
            key={at}
            id="choice-item"
            focus={rows.row(`item-${at}`)}
            onChoose={() => onChoose(item)}
          >
            {labelOf(item)}
          </Entry>
        ))}
        <PageTurn pages={pages} />
        <Entry id="leave" text={leave} focus={rows.row("leave")} onChoose={onLeave} />
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
          <Prompt action="cancel" text={leave} />
        </Prompts>
      </div>
    </Scrim>
  );
}
