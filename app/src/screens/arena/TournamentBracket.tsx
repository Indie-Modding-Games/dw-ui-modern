import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { Cover } from "../../parts/Cover";
import { rowsOf } from "../../parts/ListWindow";
import { OutlinedText } from "../../parts/OutlinedText";
import { PackIcon } from "../../parts/PackIcon";
import "../../styles/tournament-bracket.css";
import { placeOf } from "./original-screen";

const SLOTS = 8;
const SLOT_SIZE = 48;
const SHOT_SIZE = 24;
const BOARD_WIDTH = 768;
const CARD_WIDTH = 765;
/** How far under the first row of fighters their names are. */
const NAME_DROP = 18;
/** The second half of a shot of two. */
const DOUBLED_DROP = 8;
/** The game fades in steps of these. */
const FADE_STEPS = 128;
const SHADE_STEPS = 256;
const WHOLE = "";

interface PieceProps {
  src: string;
  rect: string;
  x: number;
  y: number;
  size: number;
  flip?: boolean;
  look?: string;
}

function Piece({ src, rect, x, y, size, flip = false, look = "" }: PieceProps) {
  return (
    <div className={`bracket-piece ${look} ${flip ? "flipped" : ""}`} style={placeOf(x, y)}>
      <PackIcon icon={src} rect={rect} size={size} />
    </div>
  );
}

function Fighters() {
  const names = usePlaces("tournament_bracket.slot.<n>.name");
  const across = usePlaces("tournament_bracket.slot.<n>.x");
  const down = usePlaces("tournament_bracket.slot.<n>.y");
  const pictures = usePlaces("tournament_bracket.slot.<n>.src");
  const rects = usePlaces("tournament_bracket.slot.<n>.rect");
  const flips = usePlaces("tournament_bracket.slot.<n>.flip");
  const slots = rowsOf(SLOTS);
  const namesAt = Math.max(...slots.map((slot) => down.number(slot))) + NAME_DROP;
  return (
    <>
      {slots.map((slot) => (
        <Piece
          key={slot}
          src={pictures.text(slot)}
          rect={rects.text(slot)}
          x={across.number(slot)}
          y={down.number(slot)}
          size={SLOT_SIZE}
          flip={flips.on(slot)}
          look="bracket-slot"
        />
      ))}
      {slots.map((slot) => (
        <div
          key={slot}
          className="bracket-name-place"
          style={placeOf(across.number(slot), namesAt)}
        >
          <OutlinedText text={names.text(slot)} line={2} look="bracket-name" />
        </div>
      ))}
    </>
  );
}

function Shots() {
  const across = usePlaces("tournament_bracket.shot.<n>.x");
  const down = usePlaces("tournament_bracket.shot.<n>.y");
  const pictures = usePlaces("tournament_bracket.shot.<n>.src");
  const rects = usePlaces("tournament_bracket.shot.<n>.rect");
  const flips = usePlaces("tournament_bracket.shot.<n>.flip");
  const doubled = usePlaces("tournament_bracket.shot.<n>.doubled");
  const drops = (shot: string) => (doubled.on(shot) ? [0, DOUBLED_DROP] : [0]);
  return rowsOf(useSetting("tournament_bracket.shots") ?? 0).flatMap((shot) =>
    drops(shot).map((drop) => (
      <Piece
        key={`${shot}+${drop}`}
        src={pictures.text(shot)}
        rect={rects.text(shot)}
        x={across.number(shot)}
        y={down.number(shot) + drop}
        size={SHOT_SIZE}
        flip={flips.on(shot)}
      />
    )),
  );
}

function Flashes() {
  const across = usePlaces("tournament_bracket.flash.<n>.x");
  const down = usePlaces("tournament_bracket.flash.<n>.y");
  const src = useSetting("tournament_bracket.flash_src") ?? "";
  const rect = useSetting("tournament_bracket.flash_rect") ?? "";
  return rowsOf(useSetting("tournament_bracket.flashes") ?? 0).map((flash) => (
    <Piece
      key={flash}
      src={src}
      rect={rect}
      x={across.number(flash)}
      y={down.number(flash)}
      size={SLOT_SIZE}
    />
  ));
}

function Card() {
  const shown = (useSetting("tournament_bracket.card") ?? 0) / FADE_STEPS;
  const shade = (useSetting("tournament_bracket.shade") ?? 0) / SHADE_STEPS;
  return (
    <>
      <Cover look="bracket-black" opacity={shade} />
      <div className="bracket-frame">
        <div className="bracket-card" style={{ opacity: Math.min(1, shown) }}>
          <PackIcon
            icon={useSetting("tournament_bracket.card_src") ?? ""}
            rect={WHOLE}
            size={CARD_WIDTH}
          />
        </div>
      </div>
    </>
  );
}

/** The board of a cup: who fights whom, and the card that opens it. */
export function TournamentBracket() {
  const phase = useSetting("tournament_bracket.phase") ?? "";
  const lit = (FADE_STEPS - (useSetting("tournament_bracket.fade") ?? 0)) / FADE_STEPS;
  const board = useSetting("tournament_bracket.board") ?? "";
  const label = useSetting("tournament_bracket.label") ?? "";
  const intro = useSetting("tournament_bracket.intro") === true;
  const blackout = useSetting("tournament_bracket.blackout") ?? 0;
  if (phase === "" || phase === "hidden") return null;
  return (
    <>
      <Cover look="bracket-shade" />
      <div className="bracket-frame">
        <div className="bracket-lit" style={{ opacity: lit }}>
          <div className="bracket-board">
            <div className="bracket-print">
              <PackIcon icon={board} rect={WHOLE} size={BOARD_WIDTH} />
            </div>
          </div>
          <Fighters />
        </div>
        <Shots />
        <Flashes />
        <OutlinedText text={label} line={3} look="bracket-label" />
      </div>
      {intro && <Card />}
      <Cover look="bracket-black" opacity={blackout} />
    </>
  );
}
