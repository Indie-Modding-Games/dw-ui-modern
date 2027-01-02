import type { ReactNode } from "react";
import { Prompt } from "../../../../../parts/Prompt";
import type { Mode } from "../../../../../screens/pause/player/tabs";
import { WayKeys } from "../../parts/WayKeys";
import { useTreeText } from "./texts";

/** What the keys do in the tree, for the foot of the window. */
export function TreePrompts({ mode }: { mode: Mode }) {
  const point = useTreeText("point", "pause_menu.chart_select");
  const walk = useTreeText("walk", "pause_menu.chart_tree");
  if (mode !== "opened") return <Prompt action="confirm" text="pause_menu.chart_select" />;
  return (
    <>
      <Hint text={point}>
        <WayKeys back="nav_up" action="nav_down" />
      </Hint>
      <Hint text={walk}>
        <WayKeys back="nav_left" action="nav_right" />
      </Hint>
    </>
  );
}

function Hint({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="prompt">
      {children}
      <span>{text}</span>
    </div>
  );
}
