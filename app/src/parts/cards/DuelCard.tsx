import { memo, type ReactNode } from "react";
import { useText } from "../../contract/text";
import "../../styles/duel-card.css";
import { useHeld } from "../motion/held";
import { type Mover, type Shade, shadeOf } from "../motion/mover";
import { backOf as backId, coverOf } from "../motion/poses";
import { Cut, type Picture, type Rect, usePicture } from "../Sprite";
import { CardCut } from "./CardCut";
import { backOf, frameOf } from "./card-sheet";
import { useCardName } from "./card-texts";
import { FittedName } from "./FittedName";

/** Of a card, in sizes of its letters. */
const CARD_WIDTH = 10;
/** Of its picture, whose taller part shows from a third down. */
const ART_SHAPE = 9.6 / 13.2;
const ART_FROM = { across: 0.5, down: 0.32 };
/** Under this width nothing on a card can be read. */
const READABLE = 74;
/** The large pictures of a pack, kept with the colours of the game's. */
const LARGE = "/large/";

export interface CardFace {
  id: number;
  kind: string;
  picture: string;
  /** The key of a card of the first game, whose picture is the whole card. */
  original: string;
  specialty: number;
  level: number;
  hp: number;
  attacks: readonly number[];
}

export type CardGlow = "shadow" | "play" | "chosen";

/** A card that something moves. */
export interface Moved {
  mover: Mover;
  id: string;
  /** What it shows from behind, for one that turns. */
  back?: string;
}

interface DuelCardProps {
  card: CardFace;
  left: number;
  top: number;
  width: number;
  /** In degrees. */
  turn?: number;
  /** How far over its place, in dp. */
  rise?: number;
  layer?: number;
  glow?: CardGlow;
  /** A light behind the card in place of its glow. */
  light?: ReactNode;
  look?: string;
  /** The back it shows, when it is face down. */
  down?: string;
  /** Whether it has its words even where a small window cannot show them. */
  worded?: boolean;
  moved?: Moved;
  onChoose?: () => void;
  /** The mouse comes over it or leaves. */
  onPoint?: (over: boolean) => void;
  /** Over the card. */
  children?: ReactNode;
}

function cover(picture: Picture): Rect {
  const width = Math.min(picture.width, picture.height * ART_SHAPE);
  const height = width / ART_SHAPE;
  return [
    (picture.width - width) * ART_FROM.across,
    (picture.height - height) * ART_FROM.down,
    width,
    height,
  ];
}

const sourceOf = (path: string): string => {
  if (path === "") return "";
  const large = path.includes(LARGE) ? "palette=0&upscale=smooth&" : "";
  return `${path}?${large}downscale=smooth`;
};

function CardArt({ card }: { card: CardFace }) {
  const picture = usePicture(sourceOf(card.picture));
  const whole = card.kind === "classic";
  return (
    <>
      <div className={`duel-art ${whole ? "whole" : ""}`}>
        {picture && (
          <Cut
            of={picture}
            rect={whole ? [0, 0, picture.width, picture.height] : cover(picture)}
            look="duel-picture"
          />
        )}
      </div>
      {card.picture === "" && <div className="duel-blank">{card.id}</div>}
    </>
  );
}

const WIDE_DAMAGE = 999;

function CreatureValues({ card }: { card: CardFace }) {
  const level = useText(`card_duel.level_short.${card.level}`);
  const word = useText("card_duel.hp_word");
  return (
    <>
      <div className="duel-level">{level}</div>
      <div className="duel-values">
        {card.attacks.map((damage, slot) => (
          <span key={slot} className={`duel-value ${damage > WIDE_DAMAGE ? "wide" : ""}`}>
            {damage}
          </span>
        ))}
      </div>
      <div className="duel-plate">
        <span className="duel-word">{word}</span>
        <span className="duel-hp">{card.hp}</span>
      </div>
    </>
  );
}

function CardKind({ kind }: { kind: string }) {
  return <div className="duel-kind">{useText(`card_duel.kind.${kind}`)}</div>;
}

function CardWords({ card }: { card: CardFace }) {
  return (
    <>
      <FittedName name={useCardName(card.id, card.original)} look="duel-title" />
      {card.kind === "creature" ? <CreatureValues card={card} /> : <CardKind kind={card.kind} />}
    </>
  );
}

const CardFront = memo(function CardFront({
  card,
  readable,
}: {
  card: CardFace;
  readable: boolean;
}) {
  return (
    <>
      <CardArt card={card} />
      {card.kind !== "classic" && (
        <CardCut
          rect={frameOf(card.kind === "creature" ? card.specialty : null)}
          look="duel-frame"
        />
      )}
      {card.kind !== "classic" && readable && <CardWords card={card} />}
    </>
  );
});

export function CardBack({ name }: { name: string }) {
  return <CardCut rect={backOf(name)} look="duel-back" />;
}

/** The light or shadow over a card that moves. */
function MovedCover({ mover, id }: Moved) {
  const shade = useHeld<Shade>(mover.held, shadeOf(id));
  return <div className={`card-cover ${shade ?? ""}`} ref={mover.poses.ref(coverOf(id))} />;
}

const OtherSide = ({ mover, id, back }: Moved) =>
  back === undefined ? null : (
    <div className="card-other-side" ref={mover.poses.ref(backId(id))}>
      <CardBack name={back} />
    </div>
  );

/** A card of the card game at a place of its table, `width` dp wide. */
export function DuelCard(props: DuelCardProps) {
  const {
    card,
    left,
    top,
    width,
    turn = 0,
    rise = 0,
    layer = 1,
    glow = "shadow",
    look = "",
    down,
    worded = false,
    moved,
    onPoint,
  } = props;
  const lies = `translate(0px, ${-rise}px) rotate(${turn}deg)`;
  return (
    <div
      ref={moved?.mover.poses.ref(moved.id, lies)}
      className={`duel-card ${look}`}
      style={{
        left,
        top,
        fontSize: width / CARD_WIDTH,
        zIndex: layer,
        ...(!moved && { transform: lies }),
      }}
      onPointerEnter={onPoint && (() => onPoint(true))}
      onPointerLeave={onPoint && (() => onPoint(false))}
      onClick={props.onChoose}
    >
      {props.light ?? <div className={`duel-glow ${glow}`} />}
      {down === undefined ? (
        <CardFront card={card} readable={worded || width >= READABLE} />
      ) : (
        <CardBack name={down} />
      )}
      {moved && <MovedCover {...moved} />}
      {props.children}
      {moved && <OtherSide {...moved} />}
    </div>
  );
}
