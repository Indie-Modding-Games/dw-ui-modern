import { type ReactNode, useContext } from "react";
import { Area, centredInsets, useInsets, useRoom } from "../contract/safe-area";
import { useTouch } from "../contract/touch";
import "../styles/safe-area.css";

interface SafeAreaProps {
  className?: string;
  opacity?: number;
  /** For what stands in the middle of the window, and stays there. */
  centred?: boolean;
  children: ReactNode;
}

/** The part of the window that nothing covers. What stands at a side of the window goes inside. */
export function SafeArea({
  className = "",
  opacity = 1,
  centred = false,
  children,
}: SafeAreaProps) {
  const insets = useInsets();
  const area = centred ? centredInsets(insets) : insets;
  return (
    <Area.Provider value={area}>
      <div className={`safe-area ${className}`} style={{ ...area, opacity }}>
        {children}
      </div>
    </Area.Provider>
  );
}

/** The least a window needs for its middle to move, in dp, and how far in the touch buttons reach. */
const ROOM = 1366;
const BUTTONS = 354;
const UNKNOWN = { width: 0, height: 0 };

interface BesideTouchProps {
  on?: boolean;
  /** How wide the menu is, in dp. */
  menu?: number;
  children: ReactNode;
}

/** Inside a SafeArea: moves a centred menu off the touch buttons at the right, as far as there is room. */
export function BesideTouch({ on = true, menu = 1012, children }: BesideTouchProps) {
  const area = useContext(Area);
  const { width } = useRoom(UNKNOWN);
  const moves = useTouch() && on && width >= ROOM;
  const right = moves ? Math.max(0, Math.min(menu + 2 * BUTTONS - width, width - menu)) : 0;
  return (
    <Area.Provider value={{ ...area, right: area.right + right }}>
      <div className="safe-area" style={{ left: 0, top: 0, right, bottom: 0 }}>
        {children}
      </div>
    </Area.Provider>
  );
}

/** The middle of the window inside a SafeArea, with no width, for what is drawn around it. */
export function Middle({ children }: { children: ReactNode }) {
  const { left, right } = useInsets();
  return (
    <div className="safe-middle" style={{ transform: `translate(${(right - left) / 2}px, 0)` }}>
      {children}
    </div>
  );
}

/** The whole width of the window inside a SafeArea, for a row that stands in its middle. */
export function Across({ children }: { children: ReactNode }) {
  const { left, right } = useInsets();
  return (
    <div className="safe-across" style={{ left: -left, right: -right }}>
      {children}
    </div>
  );
}
