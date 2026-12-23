import { useRef } from "react";
import "../styles/side-scroll.css";

/** The first row seen of a list, which scrolls as Orion does: a focused row out of view goes to its middle. */
export function useTopRow(focused: number, shown: number, total: number): number {
  const top = useRef(0);
  const seen = focused >= top.current && focused + 1 <= top.current + shown;
  if (focused >= 0 && !seen) top.current = focused - (shown - 1) / 2;
  top.current = Math.max(0, Math.min(top.current, total - shown));
  return top.current;
}

interface SideScrollProps {
  top: number;
  shown: number;
  total: number;
}

/** The thin bar beside a list that is longer than its place. */
export function SideScroll({ top, shown, total }: SideScrollProps) {
  if (total <= shown) return null;
  const percent = (rows: number) => `${(rows / total) * 100}%`;
  return (
    <div className="side-scroll">
      <div className="side-thumb" style={{ top: percent(top), height: percent(shown) }} />
    </div>
  );
}
