import type { OwnScreens } from "../contract/own-screen";
import { SCREENS as astra } from "./astra/screens";
import { SCREENS as pixel } from "./pixel/screens";
import type { PerSkin } from "./use-skin";

/** The screens that each skin draws itself, in place of the common ones. app/skin-package adds those of a package. */
export const OWN_SCREENS: PerSkin<OwnScreens> = { pixel, astra };
