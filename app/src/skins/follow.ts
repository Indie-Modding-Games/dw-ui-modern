import { getState, subscribe } from "@adoriona/orion-host";
import { skinOf } from "./skins";
import { wear } from "./wear";

const wearChosen = (): void => wear(skinOf(getState("host.look")?.skin).id);

/** Puts on the skin that the game says, now and whenever the player chooses another. */
export function followSkin(): void {
  wearChosen();
  subscribe("host.look", wearChosen);
}
