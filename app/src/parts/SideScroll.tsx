import { useRef } from "react";
import "../styles/side-scroll.css";

/** The first row seen of a list that scrolls just enough to show the focused one. */
export function useTopRow(focused: number, shown: number, total: number): number {
  const top = useRef(0);
  if (focused >= 0) top.current = Math.max(focused - shown + 1, Math.min(top.current, focused));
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
