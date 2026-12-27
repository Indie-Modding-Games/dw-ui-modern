import { useHostState } from "@adoriona/orion-react";
import type { SkinId } from "./ids";
import { skinOf } from "./skins";

/** What a screen needs to know of each skin that its sheets cannot say, as the room of a text. */
export type PerSkin<Value> = Readonly<Record<SkinId, Value>>;

export const useSkin = <Value>(of: PerSkin<Value>): Value =>
  of[skinOf(useHostState("host.look")?.skin).id];
