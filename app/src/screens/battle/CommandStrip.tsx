import { useText } from "../../contract/text";
import type { Command } from "./commands";
import type { Orders } from "./use-orders";

function CommandButton({ of: command, orders }: { of: Command; orders: Orders }) {
  const label = useText(command.label_key);
  const marks = `${command.current ? "current" : ""} ${command.available ? "" : "unavailable"}`;
  return (
    <button className={`fight-command ${marks}`} {...orders.button(command)}>
      {label}
    </button>
  );
}

/** The orders of a battle where the partner fights on its own. */
export function CommandStrip({ orders }: { orders: Orders }) {
  const bag = useText("battle.bag.open");
  return (
    <div className="fight-strip">
      <div className="fight-strip-row">
        {orders.commands
          .filter(({ icon }) => icon !== "")
          .map((command) => (
            <CommandButton key={command.command} of={command} orders={orders} />
          ))}
        <button
          className={`fight-command bag ${orders.bag.available ? "" : "unavailable"}`}
          {...orders.bagButton}
        >
          {bag}
        </button>
      </div>
    </div>
  );
}
