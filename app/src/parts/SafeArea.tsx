import type { ReactNode } from "react";
import { useInsets } from "../contract/safe-area";
import "../styles/safe-area.css";

interface SafeAreaProps {
  className?: string;
  opacity?: number;
  children: ReactNode;
}

/** The part of the window that nothing covers. What stands at a side of the window goes inside. */
export function SafeArea({ className = "", opacity = 1, children }: SafeAreaProps) {
  const insets = useInsets();
  return (
    <div className={`safe-area ${className}`} style={{ ...insets, opacity }}>
      {children}
    </div>
  );
}
