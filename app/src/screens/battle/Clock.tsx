import { DropText } from "../../parts/DropText";

const MOST_SECONDS = 99;
const CLOCK_DROP = 3;

/** The time that is left, with the side of each player. */
export function Clock({ seconds }: { seconds: number }) {
  const shown = Math.min(MOST_SECONDS, Math.floor(seconds));
  const tens = Math.floor(shown / 10);
  return (
    <div className="fight-clock">
      <div className="clock-side mine" />
      <div className="clock-side theirs" />
      {tens > 0 && <DropText text={`${tens}`} drop={CLOCK_DROP} look="clock-digit tens" />}
      <DropText text={`${shown % 10}`} drop={CLOCK_DROP} look="clock-digit ones" />
    </div>
  );
}
