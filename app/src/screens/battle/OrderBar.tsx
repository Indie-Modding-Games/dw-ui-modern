import { usePrompt } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { type Command, groupsOf, QUICK_KEYS } from "./commands";
import type { Orders } from "./use-orders";

const short = (command: Command, mp: number) => command.mp_cost > mp;

interface OrderProps {
  of: Command;
  orders: Orders;
  mp: number;
}

/** A command by the key that gives it; one with no key, by its name. */
function Order({ of: command, orders, mp }: OrderProps) {
  const key = usePrompt(QUICK_KEYS[command.command] ?? "");
  const name = useText(command.label_key);
  const marks = [
    command.current && "current",
    !command.available && "unavailable",
    short(command, mp) && "short",
  ].filter(Boolean);
  return (
    <button className={`order ${marks.join(" ")}`} {...orders.button(command)}>
      {QUICK_KEYS[command.command] ? key : name}
    </button>
  );
}

/** Why the focused order cannot be given, and what it reaches. */
function OrderNote({ of: command }: { of: Command }) {
  const problem = useText(command.problem_key);
  const area = useText(command.area && `battle.folder.area.${command.area}`);
  const own = useText(command.friendly_fire ? "battle.folder.friendly_fire" : "");
  const reach = [area, own].filter((part) => part !== "").join(", ");
  if (problem === "" && reach === "") return null;
  return (
    <div className="order-note">
      {reach !== "" && <span className="order-reach">{reach}</span>}
      {problem !== "" && <span className="order-problem">{problem}</span>}
    </div>
  );
}

/** The orders of a battle the player leads: stances, targets, techniques, the bag and flight. */
export function OrderBar({ orders, opening }: { orders: Orders; opening: boolean }) {
  const mp = useQuery("battle.fighters")?.[0]?.mp ?? 0;
  const bag = useText("battle.bag.open");
  const { stances, others, techniques, flee } = groupsOf(orders.commands);
  const [above, left, right, foot] = stances;
  const order = (command: Command | undefined) =>
    command && <Order key={command.command} of={command} orders={orders} mp={mp} />;
  return (
    <>
      <div className="order-bar">
        <div className="order-cross">
          <div className="order-cross-above">{order(above)}</div>
          <div className="order-cross-middle">
            <div className="order-cross-side">{order(left)}</div>
            <div className="order-cross-side">{order(right)}</div>
          </div>
          {order(foot)}
        </div>
        <div className="order-others">{others.map(order)}</div>
        <div className="order-techniques">
          {techniques.map(order)}
          <button
            className={`order ${orders.bag.available ? "" : "unavailable"}`}
            {...orders.bagButton}
          >
            {bag}
          </button>
        </div>
        <div className="order-flee">{order(flee)}</div>
      </div>
      {!opening && orders.focused && <OrderNote of={orders.focused} />}
    </>
  );
}
