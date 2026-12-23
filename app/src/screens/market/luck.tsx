import { countTo, useNumber } from "./market";
import { useShopText } from "./MarketParts";

/** In how many packs a scarce card comes. */
export function useScarceText(): string {
  const within = useNumber("luck.s_within");
  const left = within - useNumber("luck.since_s");
  const key = left <= 1 ? "luck.s_now" : "luck.s_within";
  return useShopText(within > 0 ? key : "", { count: left });
}

/** One box for each pack without a scarce card, up to the one that has it. */
export function ScarceBoxes({ look }: { look: string }) {
  const since = useNumber("luck.since_s");
  return (
    <div className={`luck-boxes ${look}`}>
      {countTo(useNumber("luck.s_within")).map((box) => (
        <div key={box} className={`luck-box ${box < since ? "filled" : ""}`} />
      ))}
    </div>
  );
}

export function useBestCount(): string {
  const at = useNumber("luck.ss_at");
  const since = useNumber("luck.since_ss");
  return useShopText(at > 0 ? "luck.ss_count" : "", { count: since, total: at });
}
