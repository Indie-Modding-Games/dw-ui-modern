import type { ReactNode } from "react";
import { useSpill } from "../contract/safe-area";
import "../styles/scrim.css";

interface ScrimProps {
  /** The classes of the background, "scrim" alone when left out. */
  look?: string;
  /** A picture under everything, as large as the window. */
  back?: ReactNode;
  onClick?: () => void;
  children?: ReactNode;
}

/**
 * The background of a menu, over the whole window, and what stands on it, in the part that no
 * cut-out covers.
 */
export function Scrim({ look = "scrim", back, onClick, children }: ScrimProps) {
  const spill = useSpill();
  return (
    <>
      {spill && (
        <div className={look} style={{ ...spill }} onClick={onClick}>
          {back}
        </div>
      )}
      <div className={spill ? `${look} clear` : look} onClick={onClick}>
        {!spill && back}
        {children}
      </div>
    </>
  );
}
