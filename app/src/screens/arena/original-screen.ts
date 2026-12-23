/** The original gives its places in pixels from the centre of its 320x240 screen. */
export const PIXEL = 3;
const CENTRE_X = 160;
const CENTRE_Y = 120;

export function placeOf(x: number, y: number): { left: number; top: number } {
  return {
    left: Math.floor((x + CENTRE_X) * PIXEL),
    top: Math.floor((y + CENTRE_Y) * PIXEL),
  };
}
