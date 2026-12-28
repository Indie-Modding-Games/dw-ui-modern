import { CardBack, DuelCard } from "../../parts/cards/DuelCard";
import { CARD_SHAPE } from "./motion/places";
import { useHeld } from "../../parts/motion/held";
import { Cut, type Picture, type Rect } from "../../parts/Sprite";
import astra from "../../skins/astra/art/card_lights.png";
import retro from "../../skins/pixel/art/card_lights.png";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import { countTo } from "./duel";
import { FIGHTER_WIDTH } from "./Fighter";
import { type Effect, effectId, EFFECTS } from "./motion/effects";
import { COPIES, looseId, type LooseCard } from "./motion/loose";
import { table } from "./motion/table";
import { CURTAIN_ID } from "./motion/table-motion";

const LIGHTS = { width: 1368, height: 330 };
const EFFECT_SHEETS: PerSkin<Picture> = {
  pixel: { src: retro, ...LIGHTS },
  astra: { src: astra, ...LIGHTS },
};
const EFFECT_CUTS: Readonly<Record<Effect, Rect>> = {
  light: [0, 0, 330, 330],
  burst: [342, 0, 330, 330],
  ring: [684, 0, 330, 330],
  dust: [1026, 0, 330, 330],
};

function Copy({ id }: { id: string }) {
  const card = useHeld<LooseCard>(table.held, id);
  if (!card) return null;
  const { face, back, width } = card;
  const moved = { mover: table, id, back };
  const place = { left: -width / 2, top: (-width * CARD_SHAPE) / 2, width };
  if (face)
    return (
      <DuelCard
        card={face}
        {...place}
        moved={moved}
        glow="shadow"
        look={width === FIGHTER_WIDTH ? "on-field" : ""}
      />
    );
  return (
    <div
      ref={table.poses.ref(id)}
      className="duel-card"
      style={{ left: place.left, top: place.top, fontSize: width / 10 }}
    >
      <CardBack name={back} />
    </div>
  );
}

function EffectPicture({ id }: { id: string }) {
  const sheet = useSkin(EFFECT_SHEETS);
  const kind = useHeld<Effect>(table.held, id);
  if (!kind) return null;
  return (
    <div className="table-effect" ref={table.poses.ref(id)}>
      <Cut of={sheet} rect={EFFECT_CUTS[kind]} look="effect-picture" />
    </div>
  );
}

/** The copies of the cards that leave their place, with the light and dust, over the table. */
export function LooseCards() {
  return (
    <div className="table-loose">
      {countTo(COPIES).map((copy) => (
        <Copy key={copy} id={looseId(copy)} />
      ))}
      {countTo(EFFECTS).map((at) => (
        <EffectPicture key={at} id={effectId(at)} />
      ))}
    </div>
  );
}

/** The dark the table comes out of when a duel opens, while its pictures arrive. */
export function Curtain() {
  if (!useHeld<boolean>(table.held, CURTAIN_ID)) return null;
  return <div className="table-curtain" ref={table.poses.ref(CURTAIN_ID)} />;
}
