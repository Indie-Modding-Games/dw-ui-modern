import { getState, subscribe } from "@adoriona/orion-host";
import { skinOf } from "./skins";
import { wear } from "./wear";

function wearChosen(): void {
  const look = getState("host.look");
  if (look) wear(skinOf(look.skin).id);
}

/** Puts on the skin that the game says, now and whenever the player chooses another. */
export function followSkin(): void {
  wearChosen();
  subscribe("host.look", wearChosen);
}
