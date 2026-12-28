import type { CSSProperties } from "react";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import type { Command } from "./commands";

/** What an order's name says, and whether the partner cannot take it now. */
export function useOrderWords(command: Command) {
  const mp = useQuery("battle.fighters")?.[0]?.mp ?? 0;
  const name = useText(command.label_key);
  const cost = useText(command.mp_cost > 0 ? "battle.mp_cost" : "", { mp: command.mp_cost });
  const problem = useText(command.problem_key);
  const area = useText(command.area && `battle.folder.area.${command.area}`);
  const own = useText(command.friendly_fire ? "battle.folder.friendly_fire" : "");
  const reach = [area, own].filter((part) => part !== "").join(", ");
  const short = !command.available || command.mp_cost > mp || problem !== "";
  return { name, cost, problem, reach, short };
}

/** The name of the order with the focus, its cost, its reach and why it cannot be given. */
export function OrderName({ of: command, style }: { of: Command; style?: CSSProperties }) {
  const { name, cost, problem, reach, short } = useOrderWords(command);
  return (
    <div className={`order-name ${short ? "short" : ""}`} style={style}>
      <div className="order-words">
        <span>{name}</span>
        {cost !== "" && <span className="order-cost">{cost}</span>}
        {problem !== "" && <span className="order-problem">{problem}</span>}
      </div>
      {reach !== "" && <div className="order-reach">{reach}</div>}
    </div>
  );
}
