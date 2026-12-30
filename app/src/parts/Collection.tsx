import type { ReactNode } from "react";
import { cue, useStep } from "../contract/game";
import { useText } from "../contract/text";
import { type PerSkin, useSkin } from "../skins/use-skin";
import "../styles/collection.css";
import type { Letters } from "./FitLabel";
import { FitText } from "./FitText";

export interface CollectionTab<Name extends string> {
  name: Name;
  text: string;
}

/** The tab after `tab`, or before it, going round. */
export function tabAfter<Name extends string>(
  tabs: readonly CollectionTab<Name>[],
  tab: Name,
  by = 1,
): CollectionTab<Name> {
  const at = tabs.findIndex(({ name }) => name === tab) + by;
  return tabs[(at + tabs.length) % tabs.length]!;
}

interface CollectionHeadProps<Name extends string> {
  tabs: readonly CollectionTab<Name>[];
  tab: Name;
  onPick: (name: Name) => void;
  title: string;
  count: string;
}

const TAB_ROOM: PerSkin<number> = { pixel: 146, astra: 158 };
const WIDE_TAB_ROOM: PerSkin<number> = { pixel: 178, astra: 196 };
const TAB_LETTERS: PerSkin<Letters> = {
  pixel: { face: "body", size: 30 },
  astra: { face: "small", size: 26 },
};

/** The tabs over a collection, what the page is called and how much of it the player has. */
export function CollectionHead<Name extends string>(props: CollectionHeadProps<Name>) {
  const { tabs, tab, onPick, title, count } = props;
  useStep((step) => {
    if (step !== "tab_next" && step !== "tab_previous") return;
    onPick(tabAfter(tabs, tab, step === "tab_next" ? 1 : -1).name);
    cue("move");
  });
  return (
    <>
      <div className="collection-tabs">
        {tabs.map(({ name, text }) => (
          <HeadTab
            key={name}
            text={text}
            wide={tabs.length > 2}
            selected={name === tab}
            onPick={() => onPick(name)}
          />
        ))}
      </div>
      <span className="collection-title">{useText(title)}</span>
      <span className="collection-count">{count}</span>
      <div className="sheet-line under-title" />
      <div className="sheet-line upright" />
      <div className="sheet-line over-prompts" />
    </>
  );
}

interface HeadTabProps {
  text: string;
  wide: boolean;
  selected: boolean;
  onPick: () => void;
}

function HeadTab({ text, wide, selected, onPick }: HeadTabProps) {
  const room = useSkin(wide ? WIDE_TAB_ROOM : TAB_ROOM);
  return (
    <div
      className={`collection-tab held-center ${wide ? "wide" : ""} ${selected ? "selected" : ""}`}
      onClick={onPick}
    >
      <FitText text={useText(text)} room={room} {...useSkin(TAB_LETTERS)} held="center" />
    </div>
  );
}

interface CollectionCardProps {
  art?: ReactNode;
  name: string;
  tag: string;
  /** How far it is, at the right of the tag. */
  count?: string;
  dimmed: boolean;
  lines: readonly string[];
  origin: string;
  children?: ReactNode;
}

const NAME_ROOM = 350;
const NAME_LETTERS: PerSkin<Letters> = {
  pixel: { face: "body", size: 30 },
  astra: { face: "body", size: 26 },
};

/** What the card beside a collection tells of the item at the cursor. */
export function CollectionCard(props: CollectionCardProps) {
  return (
    <div className="collection-card">
      {props.art}
      <div className="shown-name">
        <FitText text={props.name} room={NAME_ROOM} {...useSkin(NAME_LETTERS)} />
      </div>
      <div className="card-state">
        <span className={`card-tag ${props.dimmed ? "dimmed" : ""}`}>{props.tag}</span>
        {props.count && <span className="card-line">{props.count}</span>}
      </div>
      {props.lines.map((line, at) => (
        <span key={at} className="card-line">
          {line}
        </span>
      ))}
      {props.children}
      <span className="card-origin">{props.origin}</span>
    </div>
  );
}
