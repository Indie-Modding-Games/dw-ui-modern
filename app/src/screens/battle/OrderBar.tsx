import { useControl } from "../../contract/game";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { FlatKey } from "../../parts/FlatKey";
import { arrowOf } from "../../parts/key-art";
import { OrderIcon } from "../../parts/orders/OrderIcon";
import { SmallKey } from "../../parts/SmallKey";
import { textWidth } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import type { BarRoom, Spot } from "./bar-room";
import { type Command, FLEE, isTechnique, QUICK_KEYS } from "./commands";
import { OrderName, useOrderWords } from "./OrderName";
import type { Orders } from "./use-orders";

/** How big a point of a key's pixel art is. */
const DOT = 2;
const AFTER = 24;
const UNDER = 6;

interface Look {
  /** How wide an order's picture is on its button. */
  icon: number;
  /** Whether the flight is written and not drawn. */
  fleeInWords: boolean;
  /** The letters of an order's name and of its notes, and its sides, in dp. */
  letters: number;
  /** How high the plate of the name is. */
  line: number;
  notes: number;
  sides: number;
}
const LOOKS: PerSkin<Look> = {
  pixel: { icon: 48, fleeInWords: false, letters: 30, line: 36, notes: 26, sides: 45 },
  astra: { icon: 32, fleeInWords: true, letters: 22, line: 38, notes: 22, sides: 45 },
};

function QuickKey({ of: command }: { of: Command }) {
  const key = QUICK_KEYS[command.command] ?? "";
  const control = useControl(key);
  if (control.label === "") return null;
  return (
    <div className="order-key">
      {arrowOf(control) !== "" ? <FlatKey action={key} /> : <SmallKey of={control} dot={DOT} />}
    </div>
  );
}

function OrderPicture({ of: command }: { of: Command }) {
  const { icon, fleeInWords } = useSkin(LOOKS);
  const name = useText(command.label_key);
  const drawn = command.icon !== "" && !(fleeInWords && command.command === FLEE);
  if (!drawn) return <span className="order-text">{name}</span>;
  return <OrderIcon icon={command.icon} image={command.icon_image} blink={false} size={icon} />;
}

interface OrderProps {
  of: Command;
  at: Spot;
  orders: Orders;
}

function Order({ of: command, at, orders }: OrderProps) {
  const touch = useTouch();
  const { problem } = useOrderWords(command);
  const marks = [
    command.current && "current",
    (!command.available || problem !== "") && "unavailable",
    command.command === FLEE && "flee",
    isTechnique(command) && "technique",
  ].filter(Boolean);
  return (
    <button className={`order ${marks.join(" ")}`} style={at} {...orders.button(command)}>
      <OrderPicture of={command} />
      <div className="order-ring" />
      {!touch && <QuickKey of={command} />}
    </button>
  );
}

/** The name of the order with the focus after the bar, or under it when it does not fit there. */
function BarName({ of: command, room }: { of: Command; room: BarRoom }) {
  const { letters, line, notes, sides } = useSkin(LOOKS);
  const { name, cost, problem, reach } = useOrderWords(command);
  const small = (text: string) => (text === "" ? 0 : textWidth(text, "small") * notes + AFTER / 2);
  const first = textWidth(name) * letters + small(cost) + small(problem);
  const width = Math.max(first, small(reach)) + sides;
  const fits = room.end + AFTER + width <= room.limit;
  const left = fits ? room.end + AFTER : Math.max(0, room.limit - width);
  const top = room.middle - line / 2;
  const under = (room.look.side + line) / 2 + UNDER;
  return <OrderName of={command} style={{ left, top: fits ? top : top + under }} />;
}

/** The orders of a battle the player leads: stances, targets, techniques, the bag and flight. */
export function OrderBar({ orders, opening }: { orders: Orders; opening: boolean }) {
  const { room } = orders;
  const bag = useText("battle.bag.open");
  const { left, bottom } = room.look;
  return (
    <div className="order-bar" style={{ left, right: left, bottom, height: room.height }}>
      {[...room.spots].map(([command, at]) => (
        <Order key={command.command} of={command} at={at} orders={orders} />
      ))}
      {room.bag && (
        <button
          className={`order bag ${orders.bag.available ? "" : "unavailable"}`}
          style={room.bag}
          {...orders.bagButton}
        >
          <span className="order-text">{bag}</span>
          <div className="order-ring" />
        </button>
      )}
      {!opening && orders.focused && <BarName of={orders.focused} room={room} />}
    </div>
  );
}
