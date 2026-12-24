import type { ReactNode } from "react";
import { Area, centredInsets, useInsets } from "../contract/safe-area";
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
