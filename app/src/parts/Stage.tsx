import { useHostState } from "@adoriona/orion-react";
import type { ReactNode } from "react";
import "../styles/stage.css";

/** The size these screens are drawn at, in dp. */
export const STAGE = { width: 1280, height: 720 };

/** What a screen of a fixed size shows, as large as the window lets it. */
export function Stage({ children }: { children: ReactNode }) {
  const { width = STAGE.width, height = STAGE.height } = useHostState("host.look") ?? {};
  const scale = Math.min(width / STAGE.width, height / STAGE.height);
  return (
    <div
      className="stage"
      style={{
        left: (width - STAGE.width) / 2,
        top: (height - STAGE.height) / 2,
        transform: `scale(${scale})`,
      }}
    >
      {children}
    </div>
  );
}
