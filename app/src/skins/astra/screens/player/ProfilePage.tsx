import type { Tab, TabProps } from "../../../../screens/pause/player/tabs";
import { Figures } from "./Figures";
import { MedalWall } from "./MedalWall";
import { Progress } from "./Progress";
import { Tamer } from "./Tamer";

interface ProfilePageProps extends TabProps {
  onTab: (tab: Tab) => void;
}

/** The player at a glance: who they are and what they carry, and how far they have come. */
export function ProfilePage({ mode, onMode, onTab }: ProfilePageProps) {
  return (
    <div className="astra-player-body">
      <Tamer turns={mode === "tabs"} />
      <div className="astra-player-side">
        <Figures />
        <Progress onTab={onTab} />
        <MedalWall mode={mode} onMode={onMode} />
      </div>
    </div>
  );
}
