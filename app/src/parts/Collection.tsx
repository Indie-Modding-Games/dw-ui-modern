import type { ReactNode } from "react";
import { cue, useStep } from "../contract/game";
import { useText } from "../contract/text";
import "../styles/collection.css";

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
  small?: boolean;
  count: string;
}

/** The tabs over a collection and how much of it the player has. */
export function CollectionHead<Name extends string>(props: CollectionHeadProps<Name>) {
  const { tabs, tab, onPick, count, small = false } = props;
  useStep((step) => {
    if (step !== "tab_next" && step !== "tab_previous") return;
    onPick(tabAfter(tabs, tab, step === "tab_next" ? 1 : -1).name);
    cue("move");
  });
  return (
    <div className={`collection-head ruled ${small ? "small" : ""}`}>
      {tabs.map(({ name, text }) => (
        <HeadTab key={name} text={text} selected={name === tab} onPick={() => onPick(name)} />
      ))}
      <span className="collection-count">{count}</span>
    </div>
  );
}

function HeadTab(props: { text: string; selected: boolean; onPick: () => void }) {
  return (
    <div className={`collection-tab ${props.selected ? "selected" : ""}`} onClick={props.onPick}>
      <span>{useText(props.text)}</span>
    </div>
  );
}

interface CollectionCardProps {
  art?: ReactNode;
  name: string;
  tag: string;
  dimmed: boolean;
  lines: readonly string[];
  origin: string;
  children?: ReactNode;
}

/** What the card beside a collection tells of the item at the cursor. */
export function CollectionCard(props: CollectionCardProps) {
  return (
    <div className="collection-card">
      {props.art}
      <span className="shown-name">{props.name}</span>
      <span className={`card-tag ${props.dimmed ? "dimmed" : ""}`}>{props.tag}</span>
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
