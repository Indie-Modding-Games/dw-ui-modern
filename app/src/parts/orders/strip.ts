/** The strip of orders runs from its last order, up and down in turn; in dp from its left. */
export const COLUMN = 42;
const ENDS = 66;
const BUTTON = 12;

export const placeOf = (at: number, count: number): number => count - 1 - at;
export const isDown = (place: number): boolean => place % 2 === 1;
export const buttonLeft = (place: number): number => BUTTON + COLUMN * place;
export const frameWidth = (count: number): number => ENDS + COLUMN * Math.max(0, count - 2);
