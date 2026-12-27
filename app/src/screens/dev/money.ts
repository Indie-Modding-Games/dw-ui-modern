import { grouped, numberNow } from "./facts";
import type { Asks } from "./use-asks";

const MOST = 999999;

function setMoney(asks: Asks, money: number): void {
  const wanted = Math.max(0, Math.min(MOST, money));
  asks.run({
    lines: [`story_set("money ${wanted}")`],
    outcome: () => ({
      key: "dev_menu.money_set",
      values: { bits: grouped(numberNow("money")) },
    }),
  });
}

export const addMoney = (asks: Asks, bits: number): void =>
  setMoney(asks, numberNow("money") + bits);
export const fillMoney = (asks: Asks): void => setMoney(asks, MOST);
