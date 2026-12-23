import type { ReactNode } from "react";
import { useText } from "../../contract/text";
import { PackIcon } from "../../parts/PackIcon";
import { ArrowLines } from "../../parts/ValueArrow";
import type { TradeItem } from "./trade-items";

const ICON_SIZE = 22;
/** The looks of an item, by the number the game has for its kind. */
const ITEM_LOOKS = ["of-field", "of-battle", "of-both"];

interface TradeRowProps {
  item: TradeItem;
  look?: string;
  onPress?: () => void;
}

export function TradeRow({ item, look = "", onPress }: TradeRowProps) {
  const name = useText(item.nameKey);
  return (
    <div className={`swap-row ${look}`} onClick={onPress}>
      {item.icon !== "" && (
        <div className="swap-icon">
          <PackIcon icon={item.icon} rect={item.iconRect} size={ICON_SIZE} />
        </div>
      )}
      <span className={`swap-name ${ITEM_LOOKS[item.color] ?? ""}`}>{name}</span>
      <span className="swap-count">x{item.count}</span>
    </div>
  );
}

/** The bag goes on above or below. */
export function MoreRows({ to }: { to: "up" | "down" }) {
  return (
    <div className={`swap-more ${to}`}>
      <ArrowLines to="left" />
    </div>
  );
}

interface TradeColumnProps {
  title: string;
  /** What the column says when it has nothing. */
  none: string;
  empty: boolean;
  children: ReactNode;
}

export function TradeColumn({ title, none, empty, children }: TradeColumnProps) {
  const nothing = useText(none);
  return (
    <div className="swap-column">
      <p className="swap-heading">{title}</p>
      {empty && <p className="swap-none">{nothing}</p>}
      {children}
    </div>
  );
}

/** Whether a side is ready. */
export function TradeState({ ready, trading }: { ready: boolean; trading: boolean }) {
  const text = useText(
    trading ? "coop_trade.trading" : ready ? "coop_trade.ready" : "coop_trade.choosing",
  );
  return <p className={`swap-state ${ready ? "ready" : ""}`}>{text}</p>;
}
