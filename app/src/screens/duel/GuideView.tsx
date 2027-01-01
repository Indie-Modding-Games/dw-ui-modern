import type { ReactNode } from "react";
import { useText } from "../../contract/text";
import { CardBack, DuelCard } from "../../parts/cards/DuelCard";
import { FitText } from "../../parts/FitText";
import { useSameControl } from "../../parts/Prompt";
import "../../styles/duel-guide.css";
import { pressing } from "./press";
import { type DuelCardFace, useCards } from "./duel-cards";
import { type Guide, GUIDE_PAGES, type GuidePage } from "./guide-pages";
import { Piece, PIECES, SIGNS, STAGE_ICONS_LIT, TableKey, Word } from "./TableParts";

const TAB = { room: 258, size: 26, face: "small" } as const;
const ATTACK = { room: 126, size: 20 };
const BAR_WIDTH = 190;
const GEMS = [0, 1, 2];
const SLOTS = [0, 1, 2] as const;
const STAGES = ["prepare", "evolve", "battle"] as const;

/** The cards the game picks for it: a creature, the one it evolves into, a rival's and an option. */
const [CREATURE, EVOLVED, RIVAL, OPTION] = [0, 1, 2, 3] as const;

interface Shown {
  card: number;
  left: number;
  top?: number;
  turn?: number;
  width?: number;
  look?: string;
}

const CARD = { top: 32, width: 185 };
const SHOWN: Readonly<Record<GuidePage, readonly Shown[]>> = {
  goal: [
    { card: CREATURE, left: 60 },
    { card: RIVAL, left: 330, top: 44, turn: 9, look: "beaten" },
  ],
  table: [
    { card: CREATURE, left: 262, top: 40, width: 120 },
    { card: RIVAL, left: 408, top: 40, width: 120 },
  ],
  card: [{ card: EVOLVED, left: 90 }],
  turn: [],
  evolve: [
    { card: CREATURE, left: 110 },
    { card: EVOLVED, left: 495 },
  ],
  attack: [{ card: EVOLVED, left: 60 }],
  support: [
    { card: EVOLVED, left: 130 },
    { card: OPTION, left: 475 },
  ],
  end: [],
};

function Gems({ who, text, left }: { who: "you" | "rival"; text: string; left: number }) {
  return (
    <div className="guide-gems" style={{ left }}>
      <div className="guide-gem-row">
        {GEMS.map((gem) => (
          <Piece
            key={gem}
            rect={who === "you" ? PIECES.gemYou : PIECES.gemRival}
            look="guide-gem"
          />
        ))}
      </div>
      <Word text={text} look="guide-word" />
    </div>
  );
}

/** The backs of the table's piles and of the hand, each at its place in the style sheet. */
const BACKS = [
  "under-deck",
  "at-deck",
  "under-discard",
  "at-discard",
  "at-points",
  "at-hand-0",
  "at-hand-1",
  "at-hand-2",
  "at-hand-3",
];
const TAGS: readonly (readonly [string, string])[] = [
  ["deck", "card_duel.pile.deck"],
  ["discard", "card_duel.pile.discard"],
  ["points", "card_duel.points_word"],
  ["hand", "card_duel.guide.hand"],
  ["you", "card_duel.you"],
  ["rival", "card_duel.rival"],
];

function TablePicture() {
  return (
    <>
      {BACKS.map((place) => (
        <div key={place} className={`guide-back ${place}`}>
          <CardBack name="" />
        </div>
      ))}
      {TAGS.map(([name, text]) => (
        <div key={name} className={`table-tag guide-tag tag-${name}`}>
          <Word text={text} />
        </div>
      ))}
    </>
  );
}

function Fact({ at, label, children }: { at: number; label?: string; children: ReactNode }) {
  return (
    <div className={`guide-fact guide-line-${at}`}>
      {label && <Word text={label} look="guide-label" />}
      <span>{children}</span>
    </div>
  );
}

function CardPicture({ card }: { card: DuelCardFace }) {
  const level = useText(`card_duel.level.${card.level}`);
  const specialty = useText(`card_duel.specialty.${card.specialty}`);
  const cost = useText("card_duel.points", { value: card.cost });
  const worth = useText("card_duel.points", { value: card.points });
  return (
    <>
      <Fact at={0}>{`${level} · ${specialty}`}</Fact>
      <Fact at={1} label="card_duel.hp_word">
        {card.hp}
      </Fact>
      <Fact at={2} label="card_duel.fact.cost">
        {cost}
      </Fact>
      <Fact at={3} label="card_duel.fact.worth">
        {worth}
      </Fact>
    </>
  );
}

function TurnPicture() {
  return (
    <div className="guide-turn">
      {STAGES.map((stage, at) => (
        <div key={stage} className="guide-turn-part">
          {at > 0 && <div className="guide-arrow">›</div>}
          <div className="guide-stage">
            <Piece rect={STAGE_ICONS_LIT[at]!} look="guide-stage-icon" />
            <Word text={`card_duel.stage.${stage}`} look="guide-stage-name" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EvolvePicture({ card }: { card: DuelCardFace }) {
  return (
    <>
      <div className="guide-plate">
        <Word text="card_duel.points_word" look="guide-label" />
        <span>{card.cost}</span>
      </div>
      <div className="guide-arrow between">›</div>
    </>
  );
}

function AttackLine({ card, slot }: { card: DuelCardFace; slot: 0 | 1 | 2 }) {
  const name = useText(`card_duel.attack.${slot}`);
  const power = card.attacks[slot] ?? 0;
  const most = Math.max(1, card.attacks[0] ?? 0);
  return (
    <div className={`guide-attack guide-attack-${slot}`}>
      <Piece rect={SIGNS[slot]!} look="guide-sign" />
      <div className="guide-attack-name">
        <FitText text={name} {...ATTACK} />
      </div>
      <div className="guide-bar" style={{ width: Math.min(1, power / most) * BAR_WIDTH }} />
      <div className="guide-power">{power}</div>
    </div>
  );
}

function PagePicture({ page, card }: { page: GuidePage; card: DuelCardFace | null }) {
  if (page === "goal") return <Gems who="you" text="card_duel.result.won" left={572} />;
  if (page === "end") {
    return (
      <>
        <Gems who="you" text="card_duel.result.won" left={130} />
        <Gems who="rival" text="card_duel.result.lost" left={460} />
      </>
    );
  }
  if (page === "table") return <TablePicture />;
  if (page === "turn") return <TurnPicture />;
  if (page === "support") return <div className="guide-arrow between">+</div>;
  if (!card) return null;
  if (page === "card") return <CardPicture card={card} />;
  if (page === "evolve") return <EvolvePicture card={card} />;
  return (
    <>
      {SLOTS.map((slot) => (
        <AttackLine key={slot} card={card} slot={slot} />
      ))}
    </>
  );
}

function Tab({ page, on, choose }: { page: GuidePage; on: boolean; choose: () => void }) {
  const name = useText(`card_duel.guide.${page}.title`);
  return (
    <div className={`table-choice guide-tab ${on ? "focused" : ""}`} onClick={choose}>
      <FitText text={name} {...TAB} />
    </div>
  );
}

function GuideKeys({ page }: { page: number }) {
  const stick = useSameControl("nav_up", "nav_down");
  return (
    <div className="guide-keys">
      <TableKey action="nav_up" />
      {!stick && <TableKey action="nav_down" />}
      <span className="guide-count">{`${page + 1}/${GUIDE_PAGES.length}`}</span>
      <TableKey action="card_menu" />
      <span className="guide-close" onClick={pressing("cancel")}>
        {useText("card_duel.prompt.close")}
      </span>
    </div>
  );
}

/** How to play: the pages on the left, and what each speaks of over its words. */
export function GuideView({ page: at, turn }: Guide) {
  const cardAt = useCards("guide.<n>");
  const page = GUIDE_PAGES[at]!;
  return (
    <div className="table-panel guide-panel">
      <Word text="card_duel.guide.title" look="guide-title" />
      <div className="guide-tabs">
        {GUIDE_PAGES.map((name, place) => (
          <Tab key={name} page={name} on={place === at} choose={() => turn(place)} />
        ))}
      </div>
      <div className="guide-picture">
        <PagePicture page={page} card={cardAt(EVOLVED)} />
        {SHOWN[page].map(({ card, ...place }) => {
          const face = cardAt(card);
          return face && <DuelCard key={card} card={face} {...CARD} {...place} />;
        })}
      </div>
      <Word text={`card_duel.guide.${page}.title`} look="guide-heading" />
      <Word text={`card_duel.guide.${page}.body`} look="guide-text" />
      <GuideKeys page={at} />
    </div>
  );
}
