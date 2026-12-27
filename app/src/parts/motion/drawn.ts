import { useLayoutEffect } from "react";

/** Keeps what a screen has drawn, by its place, for what moves it to read. */
export function useDrawn<Place, Value>(
  drawn: Map<Place, Value> | null,
  place: Place,
  value: Value,
): void {
  useLayoutEffect(() => {
    drawn?.set(place, value);
    return () => {
      drawn?.delete(place);
    };
  });
}
