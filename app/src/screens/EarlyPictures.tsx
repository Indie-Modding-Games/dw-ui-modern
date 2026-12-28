import { useHostState } from "@adoriona/orion-react";
import { useRef } from "react";
import cardTable from "../assets/cards/table.png";
import crown from "../assets/market/crown.png";
import glow from "../assets/market/glow.png";
import rays from "../assets/market/rays.png";
import shine from "../assets/market/shine.png";
import sparks from "../assets/market/sparks.png";
import { CARD_SHEETS } from "../parts/cards/card-sheet";
import { useSkin } from "../skins/use-skin";
import "../styles/early-pictures.css";
import { ICONS, OWN_PACKS, SET_SIGNS } from "./market/market-pictures";

const PICTURES: readonly string[] = [
  cardTable,
  crown,
  glow,
  shine,
  ...Object.values(ICONS),
  ...Object.values(SET_SIGNS),
  ...Object.values(OWN_PACKS).flatMap((pack) => Object.values(pack)),
  rays,
  sparks,
];

/**
 * The large pictures of the card shop and the card duel. Both open from a talk or from the duel's
 * hub, and reading them on the frame that shows them would hold it.
 */
export function EarlyPictures() {
  const talking = useHostState("screen.story_textbox")?.open === true;
  const choosing = useHostState("screen.card_duel_hub")?.open === true;
  const cards = useSkin(CARD_SHEETS);
  const near = useRef(false);
  near.current ||= talking || choosing;
  if (!near.current) return null;
  return (
    <div className="early-pictures">
      <img src={cards.src} />
      {PICTURES.map((src) => (
        <img key={src} src={src} />
      ))}
    </div>
  );
}
