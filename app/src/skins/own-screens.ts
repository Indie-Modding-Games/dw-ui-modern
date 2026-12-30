import type { ComponentType } from "react";
import type { ScreenName } from "../contract/names";

/** The screens that a skin of its own draws in place of these. app/skin-package.ts gives them; there are none here. */
export const OWN_SCREENS: Readonly<Partial<Record<ScreenName, ComponentType>>> = {};
