import { getState, subscribe } from "@adoriona/orion-host";
import { writeWith } from "../parts/text-width";
import { LETTERS } from "./letters";
import { skinOf } from "./skins";
import { wear } from "./wear";

function wearChosen(): void {
  const look = getState("host.look");
  if (!look) return;
  const { id } = skinOf(look.skin);
  writeWith(LETTERS[id]);
  wear(id);
}

/** Puts on the skin that the game says, now and whenever the player chooses another. */
export function followSkin(): void {
  wearChosen();
  subscribe("host.look", wearChosen);
}
