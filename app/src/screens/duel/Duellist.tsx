import { useText } from "../../contract/text";
import { badgeOf } from "../../parts/cards/card-sheet";
import { useCardText } from "../../parts/cards/card-texts";
import { Counted } from "../../parts/motion/Counted";
import { usePicture } from "../../parts/Sprite";
import { countTo, SIDE, useDuelPlaces, useNumber, type Who } from "./duel";
import { table } from "./motion/table";
import { Piece, PIECES, Word } from "./TableParts";

const HALOS = { you: PIECES.haloYou, rival: PIECES.haloRival };
const GEMS = { you: PIECES.gemYou, rival: PIECES.gemRival };

function Portrait({ who }: { who: Who }) {
  const at = `${SIDE[who]}`;
  const path = useDuelPlaces("side.<n>.portrait").text(at);
  const back = useDuelPlaces("side.<n>.back").text(at);
  const picture = usePicture(path === "" ? "" : `${path}?downscale=smooth`);
  if (picture) return <img className="face-portrait" src={picture.src} />;
  return path === "" ? <Piece rect={badgeOf(back)} look="face-portrait" /> : null;
}

/** The round portrait of a side with the duels it has won and its points. */
export function DuellistFace({ who }: { who: Who }) {
  const at = `${SIDE[who]}`;
  const wins = useDuelPlaces("side.<n>.wins").number(at);
  const points = useDuelPlaces("side.<n>.points").number(at);
  return (
    <div className={`table-face ${who}`}>
      <Piece rect={HALOS[who]} look="face-halo" />
      <Portrait who={who} />
      <Piece rect={PIECES.ring} look="face-ring" />
      {countTo(useNumber("wins_needed")).map((gem) => (
        <div key={gem} className={`gem gem-${gem}`} ref={table.poses.ref(`${who}-gem-${gem}`)}>
          <Piece rect={gem < wins ? GEMS[who] : PIECES.gemNone} look="gem-picture" />
        </div>
      ))}
      <div className="face-points">
        <Piece rect={PIECES.points} look="points-box" />
        <Word text="card_duel.points_word" look="points-word" />
        <span className="points-number">
          <Counted mover={table} name={`${who}-points`} value={points} />
        </span>
      </div>
    </div>
  );
}

/** Who plays on a side and with which deck. */
export function DuellistName({ who }: { who: Who }) {
  const deck = useDuelPlaces("side.<n>.deck_id").number(`${SIDE[who]}`);
  const you = useText("card_duel.you");
  const owner = useCardText("deck_owner", deck);
  const rival = useText("card_duel.rival");
  const deckName = useCardText("deck_name", deck);
  const deckTitle = useText("card_duel.deck.title");
  return (
    <div className={`table-who ${who}`}>
      <div className="who-name">{who === "you" ? you : owner || rival}</div>
      <div className="who-deck">{deckName || (who === "you" ? deckTitle : "")}</div>
    </div>
  );
}
