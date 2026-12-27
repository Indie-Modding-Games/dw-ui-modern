import { type ReactNode, useRef } from "react";
import { useHeld } from "./held";
import type { Mover } from "./mover";

interface LeavingProps {
  mover: Mover;
  /** What `Mover.leave` takes. */
  id: string;
  on: boolean;
  children: ReactNode;
}

/** Shows its children while it is on and, as they were, until they have left. */
export function Leaving({ mover, id, on, children }: LeavingProps) {
  const leaves = useHeld<boolean>(mover.held, id) === true;
  const last = useRef<ReactNode>(null);
  if (on) last.current = children;
  return on || leaves ? last.current : null;
}
