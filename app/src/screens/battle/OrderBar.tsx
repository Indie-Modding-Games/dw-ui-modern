import { useControl } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { FlatKey } from "../../parts/FlatKey";
import { arrowOf } from "../../parts/key-art";
import { isDrawn, SmallKey } from "../../parts/SmallKey";
import { textWidth } from "../../parts/text-width";
import type { BarRoom } from "./bar-room";
import { type Command, groupsOf, QUICK_KEYS } from "./commands";
import { useOrderNames } from "./order-names";
import type { Orders } from "./use-orders";

/** How big a point of a key's pixel art is. */
const DOT = 2;
/** The measures of `.order-name` that decide where it goes, in dp. */
const NAME = { letters: 22, small: 18, gap: 10, sides: 22, after: 24, most: 520 };

const short = (command: Command, mp: number) => command.mp_cost > mp;

interface OrderProps {
  of: Command;
  orders: Orders;
  mp: number;
}

/** A command by the key that gives it; one with no key, by its name. */
function Order({ of: command, orders, mp }: OrderProps) {
  const key = QUICK_KEYS[command.command] ?? "";
  const control = useControl(key);
  const [name] = useOrderNames([command]);
  const marks = [
    command.current && "current",
    !command.available && "unavailable",
    short(command, mp) && "short",
  ].filter(Boolean);
  return (
    <button className={`order ${marks.join(" ")}`} {...orders.button(command)}>
      {control.label !== "" ? (
        <span className={isDrawn(control) ? "order-key" : ""}>
          {arrowOf(control) !== "" ? <FlatKey action={key} /> : <SmallKey of={control} dot={DOT} />}
        </span>
      ) : (
        name
      )}
    </button>
  );
}

const widthOf = (text: string, letters: number, before = 0) =>
  text === "" ? 0 : textWidth(text) * letters + before;

/** The name of the order with the focus after the bar, or under it when it does not fit there. */
function OrderName({ of: command, room }: { of: Command; room: BarRoom }) {
  const keyed = useControl(QUICK_KEYS[command.command] ?? "").label !== "";
  const name = useText(command.label_key);
  const cost = useText(command.mp_cost > 0 ? "battle.mp_cost" : "", { mp: command.mp_cost });
  const problem = useText(command.problem_key);
  const area = useText(command.area && `battle.folder.area.${command.area}`);
  const own = useText(command.friendly_fire ? "battle.folder.friendly_fire" : "");
  const reach = [area, own].filter((part) => part !== "").join(", ");
  if (!keyed && problem === "" && reach === "") return null;
  const first = widthOf(name, NAME.letters) + widthOf(cost, NAME.small, NAME.gap);
  const second = widthOf(reach, NAME.small) + widthOf(problem, NAME.small, NAME.gap);
  const width = Math.min(NAME.most, Math.max(first, second) + NAME.sides);
  const fits = room.end + NAME.after + width <= room.limit;
  const left = fits ? room.end + NAME.after : Math.max(0, room.limit - width);
  return (
    <div id="command-name" className={`order-name ${fits ? "" : "under"}`} style={{ left }}>
      <div>
        <span>{name}</span>
        {cost !== "" && <span className="order-cost">{cost}</span>}
      </div>
      {(reach !== "" || problem !== "") && (
        <div className="order-note">
          {reach !== "" && <span className="order-reach">{reach}</span>}
          {problem !== "" && <span className="order-problem">{problem}</span>}
        </div>
      )}
    </div>
  );
}

/** The orders of a battle the player leads: stances, targets, techniques, the bag and flight. */
export function OrderBar({ orders, opening }: { orders: Orders; opening: boolean }) {
  const mp = useQuery("battle.fighters")?.[0]?.mp ?? 0;
  const bag = useText("battle.bag.open");
  const { stances, others, techniques, flee } = groupsOf(orders.commands);
  const [above, left, right, foot] = stances;
  const { cross } = orders.room;
  const order = (command: Command | undefined) =>
    command && <Order key={command.command} of={command} orders={orders} mp={mp} />;
  return (
    <div className="order-bar">
      <div className="order-stances" style={{ width: cross.width }}>
        <div className="order-cross" style={{ left: cross.left }}>
          <div className="order-cross-above">{order(above)}</div>
          <div className="order-cross-middle">
            <div className="order-cross-side" style={{ width: cross.side }}>
              {order(left)}
            </div>
            <div className="order-cross-side" style={{ width: cross.side }}>
              {order(right)}
            </div>
          </div>
          {order(foot)}
        </div>
      </div>
      <div className="order-others">{others.map(order)}</div>
      <div className="order-techniques">
        {techniques.map(order)}
        {orders.room.bag && (
          <button
            className={`order bag ${orders.bag.available ? "" : "unavailable"}`}
            {...orders.bagButton}
          >
            {bag}
          </button>
        )}
      </div>
      <div className="order-flee">{order(flee)}</div>
      {!opening && orders.focused && <OrderName of={orders.focused} room={orders.room} />}
    </div>
  );
}
