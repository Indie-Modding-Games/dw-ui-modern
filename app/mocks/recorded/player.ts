import { parameter } from "./state";

export interface Window {
  width: number;
  height: number;
  /** Pixels in a dp. */
  unit: number;
}

/** What the player has chosen; the address has the first choice. The web page changes it later. */
export const player = {
  language: parameter("language", "en"),
  /** As the game saves it. */
  skin: parameter("skin", "pixel"),
  /** The marks of the pad's buttons, or "" for the keyboard. */
  pad: parameter("pad", ""),
  window: (): Window => ({ width: innerWidth, height: innerHeight, unit: devicePixelRatio }),
};

export const look = () => ({
  ...player.window(),
  language: player.language,
  skin: player.skin,
  textFont: 0,
});

export const device = () => (player.pad ? "gamepad" : "keyboard");
