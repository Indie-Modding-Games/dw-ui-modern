import { type ReactNode, useContext } from "react";
import {
  Area,
  centredInsets,
  Fit,
  type Insets,
  type Room,
  useInsets,
  useRoom,
} from "../contract/safe-area";

const NONE: Insets = { left: 0, top: 0, right: 0, bottom: 0 };
const UNKNOWN: Room = { width: 0, height: 0 };

interface FittedProps {
  /** The least it is laid out for, in dp; nothing for what fits any window. */
  need?: Room | undefined;
  /** Whether what it holds keeps off the cut-outs by itself. */
  overWindow?: boolean;
  children: ReactNode;
}

/** What it stands in again, drawn smaller where there is less room than it needs. */
export function Fitted({ need, overWindow = false, children }: FittedProps) {
  const outer = useContext(Fit);
  const area = useContext(Area);
  const insets = centredInsets(useInsets());
  const { width, height } = useRoom(UNKNOWN);
  const cut = overWindow ? insets : NONE;
  const fit =
    need === undefined || width === 0
      ? 1
      : Math.min(
          1,
          (width - cut.left - cut.right) / need.width,
          (height - cut.top - cut.bottom) / need.height,
        );
  const [across, down] = [width / fit, height / fit];
  const box = {
    left: (width - across) / 2,
    top: (height - down) / 2,
    width: across,
    height: down,
    transform: `scale(${fit})`,
  };
  const inside = {
    left: area.left / fit,
    top: area.top / fit,
    right: area.right / fit,
    bottom: area.bottom / fit,
  };
  return (
    <Fit value={outer * fit}>
      <Area value={inside}>
        <div className="fitted" style={fit < 1 ? box : undefined}>
          {children}
        </div>
      </Area>
    </Fit>
  );
}
