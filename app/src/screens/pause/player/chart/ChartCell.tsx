import { memo } from "react";
import { ICON_RATE, SmallSpecies } from "../SmallSpecies";
import { PAGE_HEIGHT } from "./layout";
import type { Cell } from "./use-chart";

const DOT = 3;
const ICON = 48;
const FLASH = ICON_RATE / 2;

export const isFlashing = (tick: number): boolean => tick % FLASH < FLASH / 2;

export const placeOf = ({ x, y, page }: Cell, inset: number) => ({
  left: (x - inset) * DOT,
  top: (y - 33) * DOT + page * PAGE_HEIGHT,
});

interface ChartCellProps {
  cell: Cell;
  second: boolean;
  onPick: (cell: Cell) => void;
}

export const ChartCell = memo(
  function ChartCell({ cell, second, onPick }: ChartCellProps) {
    return (
      <div className="chart-cell" style={placeOf(cell, 12)} onClick={() => onPick(cell)}>
        {cell.raised && (
          <SmallSpecies
            source={cell.source}
            left={cell.left}
            top={cell.top}
            size={ICON}
            second={second}
          />
        )}
      </div>
    );
  },
  (last, next) => last.cell === next.cell && last.second === next.second,
);
