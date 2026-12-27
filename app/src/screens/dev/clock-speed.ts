import { numberNow } from "./facts";
import type { Asks } from "./use-asks";

export const SPEEDS = [1, 2, 4, 8, 16];

export const setSpeed = (asks: Asks, speed: number): void =>
  asks.run({
    lines: [`clock_speed("${speed}")`],
    outcome: () => ({
      key: "dev_menu.clock_speed",
      values: { speed: numberNow("clock_speed") },
    }),
  });
