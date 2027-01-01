import type { Recording } from "../../mocks/recorded/state";
import type { Language } from "../content/languages";
import { battle } from "./battle";
import { counters } from "./counters";
import { cups } from "./cups";
import { field } from "./field";
import { menus } from "./menus";
import { readScene } from "./read";
import type { Entry } from "./scene";
import { title } from "./title";

/** In the order of the panel. */
export const GROUPS = [title, field, menus, counters, battle, cups] as const;

type Known = (typeof GROUPS)[number]["scenes"][number];
export type SceneId = Known["id"];

export interface Scene extends Entry {
  id: SceneId;
  back?: SceneId;
}

export const FIRST_SCENE: SceneId = "title";

/** Its type holds each scene to lead back to one that is there. */
export const SCENES: readonly Scene[] = GROUPS.flatMap(({ scenes }): readonly Scene[] => scenes);

const BY_ID: ReadonlyMap<string, Scene> = new Map(SCENES.map((scene) => [scene.id, scene]));

export const isScene = (id: string | null): id is SceneId => id !== null && BY_ID.has(id);

export const sceneOf = (id: SceneId): Scene => BY_ID.get(id)!;

/** What the game publishes in a scene, in the words of a language. */
export const recordingOf = ({ id, own }: Scene, language: Language): Promise<Recording> =>
  readScene(id, language, own);
