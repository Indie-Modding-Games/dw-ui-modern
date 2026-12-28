import { isFade } from "../../parts/Fade";
import { FitText } from "../../parts/FitText";
import {
  SCARCE,
  SCARCEST,
  shareOf,
  useChosenPack,
  useMarketPlaces,
  useNumber,
  useWord,
} from "./market";
import { GAVE } from "./motion/shop";
import { MarketBar, MarketBox, RarityIcon, usePackName, useShopText } from "./MarketParts";
import { BODY, SMALL } from "./letters";

/** The prize the purchase reached, or how many cards the next one takes. */
function usePrizeText(): string {
  const step = useWord("result.step");
  const owned = useNumber("album.owned");
  const wanted = useMarketPlaces("album.step.<n>.cards");
  const prize = useShopText(step === "" ? "" : `prize.${step}`);
  const reached = useShopText("result.prize", { prize });
  const cards = Array.from({ length: useNumber("album.step.count") }, (_, at) =>
    wanted.number(`${at}`),
  ).find((count) => owned < count);
  const next = useShopText(cards === undefined ? "" : "result.next", {
    count: (cards ?? 0) - owned,
  });
  return step === "" ? next : reached;
}

interface ProgressProps {
  left: string;
  middle: string;
  right: string;
  rooms: readonly [left: number, right: number];
  /** With the rarities the texts tell of. */
  lucky?: boolean;
}

/** What a purchase gave to the collection. */
export function Progress({ left, middle, right, rooms, lucky = false }: ProgressProps) {
  const pack = useChosenPack();
  const before = useNumber("result.before");
  const after = useNumber("result.after");
  const total = useNumber("result.total");
  const title = useShopText("result.progress", {
    pack: usePackName(pack.id),
    before,
    after,
    total,
  });
  return (
    <MarketBox look="result-progress" moves={GAVE}>
      <div className="progress-title market-body">
        <FitText text={title} room={600} {...BODY} />
      </div>
      <div className="progress-prize market-small mut">
        <FitText text={usePrizeText()} room={600} {...SMALL} held="right" />
      </div>
      <MarketBar
        look="progress-bar"
        fills={
          isFade(pack.id)
            ? [
                { name: pack.id, share: shareOf(before, total) },
                { name: "fresh", share: shareOf(after - before, total) },
              ]
            : []
        }
      />
      <div className="progress-left market-small soft">
        {lucky && <RarityIcon rarity={SCARCE} />}
        <FitText text={left} room={rooms[0]} {...SMALL} />
      </div>
      <div className="progress-middle market-small">
        {lucky && <RarityIcon rarity={SCARCEST} look="progress-best" />}
        {middle}
      </div>
      <div className="progress-right market-small soft">
        <FitText text={right} room={rooms[1]} {...SMALL} held="right" />
      </div>
    </MarketBox>
  );
}
