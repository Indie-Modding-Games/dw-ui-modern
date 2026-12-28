import { memo } from "react";
import type { Answer, GameEvent } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { Mark } from "../../parts/Mark";
import type { Rect } from "../../parts/Sprite";

type Intro = Answer<"battle.intro">;
type Piece = Intro["pieces"][number];

const EVENTS: readonly GameEvent[] = ["battle.phase"];
const PIXEL = 3;
const SHADOW = 2;
const LEFT = 1;

const sizeOf = ({ width, height }: Piece) => ({ width: width * PIXEL, height: height * PIXEL });
const moved = (x: number, y: number) => `translate(${x * PIXEL}px, ${y * PIXEL}px)`;

const BannerPiece = memo(function BannerPiece({ of: piece }: { of: Piece }) {
  const trail = piece.trail * PIXEL;
  const trailLeft = piece.left === LEFT ? -trail : piece.width * PIXEL;
  return (
    <div className="banner-piece" style={{ ...sizeOf(piece), transform: moved(piece.x, piece.y) }}>
      {trail > 0 && <div className="banner-trail" style={{ width: trail, left: trailLeft }} />}
    </div>
  );
});

const BannerShadow = memo(function BannerShadow({ of: piece }: { of: Piece }) {
  const transform = moved(piece.x + SHADOW, piece.y + SHADOW);
  return <div className="banner-shadow" style={{ ...sizeOf(piece), transform }} />;
});

/** The bubble of who picks the fight or runs from it, and the mark in it. */
interface Bubble {
  bubble: Rect;
  mark: Rect;
}
const ANGER: Bubble = { bubble: [456, 0, 72, 72], mark: [720, 120, 48, 48] };
const FLIGHT: Bubble = { bubble: [528, 0, 72, 72], mark: [768, 120, 48, 48] };

interface AngerProps {
  marks: Intro["anger"];
  look: Bubble;
  scale: number;
}

function Anger({ marks, look, scale }: AngerProps) {
  return marks
    .filter(({ shown }) => shown)
    .map(({ x, y }, at) => (
      <div
        key={at}
        className="anger"
        style={{ left: `${x}%`, top: `${y}%`, transform: `scale(${scale})` }}
      >
        <Mark rect={look.bubble} />
        <div className="anger-mark">
          <Mark rect={look.mark} />
        </div>
      </div>
    ));
}

/** The sign that flies in from both sides and bursts. */
export function Banner({ pieces }: { pieces: readonly Piece[] }) {
  return (
    <div className="banner">
      {pieces.map((piece, at) => (
        <BannerShadow key={at} of={piece} />
      ))}
      {pieces.map((piece, at) => (
        <BannerPiece key={at} of={piece} />
      ))}
    </div>
  );
}

/** Who picks the fight, and the banner that flies in from both sides and bursts. */
export function Opening() {
  const intro = useQuery("battle.intro", EVENTS);
  if (!intro) return null;
  const scale = intro.anger_scale / 100;
  return (
    <>
      {intro.step === "anger" && (
        <>
          <Anger marks={intro.anger} look={ANGER} scale={scale} />
          <Anger marks={intro.flee} look={FLIGHT} scale={scale} />
        </>
      )}
      <Banner pieces={intro.pieces} />
    </>
  );
}
