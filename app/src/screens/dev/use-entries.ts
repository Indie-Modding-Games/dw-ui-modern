import { useMemo } from "react";
import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useTexts } from "../../contract/text";
import type { Entry, ListName } from "./lists";

/** The texts around the name of one of several with the same name. */
const FORMS = [
  "dev_menu.map_copy",
  "dev_menu.scene_copy",
  "dev_menu.map_copy_number",
  "dev_menu.scene_copy_number",
];

export interface Entries {
  all: readonly Entry[];
  /** Those of a group whose name has what the player wrote. */
  shown: readonly Entry[];
}

/** What the game lists, by the names the player reads. */
export function useEntries(list: ListName, group: number | undefined): Entries {
  const counts = usePlaces("dev_menu.<id>.count");
  const ids = usePlaces("dev_menu.<id>.<n>.id");
  const names = usePlaces("dev_menu.<id>.<n>.name");
  const forms = usePlaces("dev_menu.<id>.<n>.form");
  const numbers = usePlaces("dev_menu.<id>.<n>.number");
  const pictures = usePlaces("dev_menu.<id>.<n>.picture");
  const rects = usePlaces("dev_menu.<id>.<n>.picture_rect");
  const groups = usePlaces("dev_menu.<id>.<n>.group");
  const filter = (useSetting("dev_menu.filter") ?? "").toLowerCase();
  const places = useMemo(
    () => Array.from({ length: counts.number(list) }, (_, at) => `${list}.${at}`),
    [counts, list],
  );
  const formTexts = useTexts(FORMS).join("\n");
  const texts = useTexts(places.map((at) => names.text(at))).join("\n");
  const all = useMemo(() => {
    const named = texts.split("\n");
    const formed = new Map(formTexts.split("\n").map((text, at) => [FORMS[at], text]));
    return places.map((at, place) => {
      const plain = named[place] || ids.text(at);
      const form = formed.get(forms.text(at)) ?? "{name}";
      return {
        at,
        id: ids.text(at),
        key: names.text(at),
        name: form.replace("{name}", plain).replace("{number}", String(numbers.number(at))),
        picture: pictures.text(at),
        rect: rects.text(at),
      };
    });
  }, [places, ids, names, forms, numbers, pictures, rects, texts, formTexts]);
  const shown = useMemo(
    () =>
      all.filter(
        ({ at, name }) =>
          (group === undefined || (groups.has(at) && groups.number(at) === group)) &&
          name.toLowerCase().includes(filter),
      ),
    [all, group, groups, filter],
  );
  return { all, shown };
}
