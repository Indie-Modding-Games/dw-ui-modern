import { type ReactNode, useContext } from "react";
import { Area, Fit, type Room, useRoom } from "../contract/safe-area";
import "../styles/stage.css";

/** The size these screens are drawn at, in dp. */
export const STAGE = { width: 1280, height: 720 };

const scaleIn = ({ width, height }: Room): number =>
  Math.min(width / STAGE.width, height / STAGE.height);

/** Gives the point of the stage that a click's place in the window is. */
export function useStagePoint(): (x: number, y: number) => readonly [x: number, y: number] {
  const fit = useContext(Fit);
  const { left, top } = useContext(Area);
  const room = useRoom(STAGE);
  const scale = scaleIn(room);
  return (x, y) => [
    (x / fit - left - room.width / 2) / scale + STAGE.width / 2,
    (y / fit - top - room.height / 2) / scale + STAGE.height / 2,
  ];
}

/** What a screen of a fixed size shows, as large as the window lets it. */
export function Stage({ children }: { children: ReactNode }) {
  const room = useRoom(STAGE);
  const { width, height } = room;
  return (
    <div
      className="stage"
      style={{
        left: (width - STAGE.width) / 2,
        top: (height - STAGE.height) / 2,
        transform: `scale(${scaleIn(room)})`,
      }}
    >
      {children}
    </div>
  );
}
