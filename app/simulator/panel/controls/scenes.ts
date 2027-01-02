import { spokenFor } from "../../content/languages";
import { GROUPS, type SceneId } from "../../scenes";
import { type Group, select } from "../parts";
import type { Control } from "./control";

export const scenes: Control = ({ view: { scene, language }, words, change }) => {
  const groups: Group[] = GROUPS.map((group) => ({
    label: group.name[spokenFor(language)],
    choices: group.scenes.map(({ id, name }) => ({ value: id, text: name[spokenFor(language)] })),
  }));
  return select(words.scene, scene, groups, (value) => change({ scene: value as SceneId }));
};
