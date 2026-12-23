import { useSetting } from "../../contract/game";
import { type Places, usePlaces } from "../../contract/places";
import { rowsOf } from "../../parts/ListWindow";
import { Shade } from "../../parts/Shade";
import { PackIcon } from "../../parts/PackIcon";
import "../../styles/gym.css";
import { GrowingBox } from "./GrowingBox";

const REELS = 3;
const PIXEL = 3;
const SYMBOLS = "/map/trai00/texture4/001?palette=3";
const SYMBOL = 32;
const SYMBOL_ROW = 216;
const REST_TOP = -48;
const PAYOUT_PARTS = 10;
const DIM = 0.6;
const OPENING = 1;
const OPEN = 2;

function SlotSymbol({ symbol }: { symbol: number }) {
  const rect = `${(symbol - 1) * SYMBOL} ${SYMBOL_ROW} ${SYMBOL} ${SYMBOL}`;
  return (
    <div className="slot-symbol">
      {symbol > 0 && <PackIcon icon={SYMBOLS} rect={rect} size={SYMBOL * PIXEL} />}
    </div>
  );
}

function Reel({ symbols, offset }: { symbols: number[]; offset: number }) {
  return (
    <div className="slot-reel">
      <div className="slot-strip" style={{ top: (REST_TOP + Math.floor(offset)) * PIXEL }}>
        {symbols.map((symbol, at) => (
          <SlotSymbol key={at} symbol={symbol} />
        ))}
      </div>
      <Shade look="slot-shade" from={DIM} to={0} />
      <div className="slot-middle" />
      <Shade look="slot-shade low" from={0} to={DIM} />
    </div>
  );
}

function Machine() {
  const rows: Places[] = [
    usePlaces("gym.slots.<n>.row0"),
    usePlaces("gym.slots.<n>.row1"),
    usePlaces("gym.slots.<n>.row2"),
    usePlaces("gym.slots.<n>.row3"),
  ];
  const offsets = usePlaces("gym.slots.<n>.offset");
  const payout = Math.floor(useSetting("gym.slots.payout") ?? -1);
  return (
    <div className="slot-box">
      {rowsOf(REELS).map((reel) => (
        <Reel
          key={reel}
          symbols={rows.map((row) => Math.floor(row.number(reel)))}
          offset={offsets.number(reel)}
        />
      ))}
      <div className="slot-mark" />
      <div className="slot-mark right" />
      {payout >= 0 && (
        <span className="slot-payout">{`x${(payout / PAYOUT_PARTS).toFixed(1)}`}</span>
      )}
    </div>
  );
}

/** The reels that multiply what the training gives. */
export function GymSlots() {
  const state = Math.floor(useSetting("gym.slots.box.state") ?? 0);
  const box = {
    x: useSetting("gym.slots.box.x") ?? 0,
    y: useSetting("gym.slots.box.y") ?? 0,
    width: useSetting("gym.slots.box.w") ?? 0,
    height: useSetting("gym.slots.box.h") ?? 0,
  };
  return (
    <>
      {state === OPENING && <GrowingBox {...box} look="reels" />}
      {state === OPEN && <Machine />}
    </>
  );
}
