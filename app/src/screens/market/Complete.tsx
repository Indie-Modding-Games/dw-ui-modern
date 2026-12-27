import crown from "../../assets/market/crown.png";
import crownPrize from "../../assets/market/crown_square.png";
import table from "../../assets/market/table_square.png";
import title from "../../assets/market/title_square.png";
import { CardBack } from "../../parts/cards/DuelCard";
import { Lights } from "./Lights";
import { SCARCEST, useMarketPlaces, useNumber } from "./market";
import { Hints, MarketBox, Trophy, useShopText } from "./MarketParts";
import { ViewPanel } from "./ViewPanel";

/** Where the back of each set lies round the trophy, and how it is turned. */
const BACKS = [
  { left: 80, top: 300, turn: -22 },
  { left: 193.3, top: 277.3, turn: -16 },
  { left: 320, top: 256, turn: -9 },
  { left: 866.7, top: 260, turn: 12 },
  { left: 986.7, top: 280, turn: 18 },
  { left: 1093.3, top: 300, turn: 23 },
];
const PRIZES = [
  { prize: "back", art: crownPrize },
  { prize: "table", art: table },
  { prize: "title", art: title },
  { prize: "trophy", art: null },
] as const;

function Prize({ prize, art }: (typeof PRIZES)[number]) {
  return (
    <div className={`whole-prize of-${prize}`}>
      {art ? <img className="prize-art" src={art} /> : <Trophy look="prize-art trophy" />}
      <div className="prize-words">
        <div className="market-body gold">{useShopText(`complete.${prize}`)}</div>
        <div className="market-small">{useShopText(`complete.${prize}_name`)}</div>
      </div>
    </div>
  );
}

/** The whole collection and its prizes. */
export function Complete() {
  const backs = useMarketPlaces("album.set.<n>.back");
  const text = useShopText("have_cards", {
    owned: useNumber("album.owned"),
    total: useNumber("album.total"),
  });
  return (
    <ViewPanel>
      <Lights light={SCARCEST} look="complete" />
      {BACKS.map(({ left, top, turn }, set) => (
        <div
          key={set}
          className="whole-back"
          style={{ left, top, transform: `rotate(${turn}deg)` }}
        >
          <CardBack name={backs.text(`${set}`)} />
        </div>
      ))}
      <Trophy look="whole-trophy" />
      <img className="whole-crown" src={crown} />
      <MarketBox look="whole-head">
        <div className="market-title">{useShopText("complete.heading")}</div>
        <div className="market-small">{text}</div>
      </MarketBox>
      <MarketBox look="whole-prizes">
        {PRIZES.map((each) => (
          <Prize key={each.prize} {...each} />
        ))}
      </MarketBox>
      <Hints look="complete" hints={[{ step: "confirm", text: "next" }]} />
    </ViewPanel>
  );
}
