import type { ScreenName } from "../../../src/contract/names";
import { SCREEN_NAMES } from "../../content/screens";
import { sceneOf } from "../../scenes";
import { select } from "../parts";
import type { Control } from "./control";

/** A screen on its own, over the data of the scene. */
export const screens: Control = ({ view: { scene, open }, words, change }) => {
  const known = new Set<ScreenName>(sceneOf(scene).open);
  const choicesOf = (names: readonly ScreenName[]) =>
    names.map((name) => ({ value: name, text: name }));
  const groups = [
    { value: "", text: words.ofScene },
    { label: words.withData, choices: choicesOf(SCREEN_NAMES.filter((name) => known.has(name))) },
    {
      label: words.withoutData,
      choices: choicesOf(SCREEN_NAMES.filter((name) => !known.has(name))),
    },
  ];
  return select(words.screen, open?.at(-1) ?? "", groups, (value) =>
    change({ open: value ? [value as ScreenName] : undefined }),
  );
};
