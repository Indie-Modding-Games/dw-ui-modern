import { Mover } from "../../../parts/motion/mover";
import type { MarketCardProps } from "../MarketCard";

/** What moves in the pack shop. */
export const shop = new Mover();

/** The cards of the view that is drawn, by their place. */
export const drawn = new Map<number, MarketCardProps>();

export const PANEL = "panel";
export const MONEY = "money";
export const TABS_ID = "tabs";
export const NOTE = "note";
/** Of a pack that is opened. */
export const TORN = "torn";
export const BODY = "body";
export const STRIP = "strip";
export const FLASH = "flash";
export const TELLS = "tells";
export const TEAR = "tear";
export const TITLE = "title";
export const BADGE = "badge";
export const LEFT_WORDS = "left-words";
export const RIGHT_WORDS = "right-words";
/** What the pack gave, and how far the next one is. */
export const GAVE = "gave";
/** How each lies when nothing moves it, in degrees. */
export const LEANS = { strip: 24, badge: 8, tear: -2.7 };

export const cardId = (slot: number): string => `card-${slot}`;
export const labelId = (slot: number): string => `label-${slot}`;
const SHINY_LABELS = 100;
/** The number of the second label of a card, over it. */
export const shinyLabel = (slot: number): number => SHINY_LABELS + slot;
export const awayId = (slot: number): string => `away-${slot}`;
/** The back that a card shows while it turns. */
export const turningOf = (id: string): string => `${id}:turning`;
/** The cards of the view before that are still on their way out. */
export const AWAY = "away";
