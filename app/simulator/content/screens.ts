import { MODULES } from "../../mocks/recorded/schema";
import type { ScreenName } from "../../src/contract/names";

export const SCREEN_NAMES = Object.keys(MODULES.screen!.state!) as readonly ScreenName[];

export const isScreen = (name: string): name is ScreenName =>
  SCREEN_NAMES.some((screen) => screen === name);
