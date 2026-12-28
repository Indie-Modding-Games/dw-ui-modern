import { useMemo, useState } from "react";
import { send, useSetting } from "../../../contract/game";
import { type Places, usePlaces } from "../../../contract/places";

export interface Technique {
  name: string;
  power: number;
  mp: number;
  range: number;
  effect: number;
  boosted: boolean;
}

export interface Choice extends Technique {
  index: number;
  special: number;
  known: boolean;
  equipped: boolean;
  available: boolean;
  /** Its place among those the partner's form can learn, or below 0. */
  slot: number;
}

export const CHOICES_PER_PAGE = 56;

const techniqueOf = (fields: Places, row: number): Technique => ({
  name: fields.text(`${row}.name`),
  power: fields.number(`${row}.power`),
  mp: fields.number(`${row}.mp`),
  range: fields.number(`${row}.range`),
  effect: fields.number(`${row}.effect`),
  boosted: fields.on(`${row}.boosted`),
});

export const techniqueAt = (fields: Places, row: number): Technique | null =>
  fields.text(`${row}.empty`) === "false" ? techniqueOf(fields, row) : null;

const choiceAt = (fields: Places, index: number): Choice => ({
  ...techniqueOf(fields, index),
  index,
  special: fields.has(`${index}.special`) ? fields.number(`${index}.special`) : -1,
  known: fields.on(`${index}.known`),
  equipped: fields.on(`${index}.equipped`),
  available: fields.on(`${index}.available`),
  slot: fields.has(`${index}.slot`) ? fields.number(`${index}.slot`) : -1,
});

export interface Techniques {
  editing: boolean;
  /** Whether how to choose is shown, over the choices. */
  helped: boolean;
  help: (shown: boolean) => void;
  choices: readonly Choice[];
  pages: number;
  message: string;
  start: () => void;
  finish: () => void;
  toggle: (choice: Choice) => void;
}

const UNAVAILABLE = "partner_menu.tech.unavailable";
const NEEDS_ATTACK = "partner_menu.tech.need_attack";

/** The techniques to choose from, and what the change of them last answered. */
export function useTechniques(): Techniques {
  const [editing, setEditing] = useState(false);
  const [helped, help] = useState(false);
  const [refusal, setRefusal] = useState("");
  const result = useSetting("partner.technique.result") ?? "";
  const canFinish = useSetting("partner.technique.can_finish") === true;
  const pages = Math.max(1, useSetting("partner.technique.pages") ?? 1);
  const fields = usePlaces("partner.technique.choice.<n>.<id>");
  const choices = useMemo(
    () => Array.from({ length: pages * CHOICES_PER_PAGE }, (_, index) => choiceAt(fields, index)),
    [fields, pages],
  );
  return {
    editing,
    helped,
    help,
    choices,
    pages,
    message: refusal || (editing ? result : ""),
    start: () => {
      const any = choices.some(({ available }) => available);
      setRefusal(any ? "" : UNAVAILABLE);
      setEditing(any);
    },
    finish: () => {
      setRefusal(canFinish ? "" : NEEDS_ATTACK);
      setEditing(!canFinish);
    },
    toggle: ({ available, slot }) => {
      setRefusal(available ? "" : UNAVAILABLE);
      if (available) send("partner_toggle_technique", slot);
    },
  };
}
