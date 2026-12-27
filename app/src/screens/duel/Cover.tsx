import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Leaving } from "../../parts/motion/Leaving";
import { changeCover } from "./motion/covers";
import { table } from "./motion/table";

interface CoverProps {
  id: string;
  on: boolean;
  children: ReactNode;
}

/** What comes over the table and goes. What was there as the duel opened is there at once. */
export function Cover({ id, on, children }: CoverProps) {
  const was = useRef(on);
  useLayoutEffect(() => {
    if (was.current !== on) changeCover(id, on);
    was.current = on;
  }, [id, on]);
  return (
    <Leaving mover={table} id={id} on={on}>
      {children}
    </Leaving>
  );
}
