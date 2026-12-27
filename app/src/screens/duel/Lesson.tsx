import { useLayoutEffect } from "react";
import { useText } from "../../contract/text";
import { isStill } from "../../parts/motion/timeline";
import { usePicture } from "../../parts/Sprite";
import "../../styles/duel-lesson.css";
import { useNumber, useWord } from "./duel";
import { press } from "./press";
import { table } from "./motion/table";
import { TableKey, Word } from "./TableParts";

type Zone = readonly [left: number, top: number, width: number, height: number];

/** The parts of the table it speaks of, and where its words go beside each. */
const ZONES: Readonly<Record<string, { at: Zone; box: readonly [number, number] }>> = {
  gems: { at: [526, 470, 192, 138], box: [734, 474] },
  hand: { at: [372, 566, 536, 200], box: [400, 398] },
  piles: { at: [12, 532, 224, 188], box: [252, 532] },
  numbers: { at: [164, 210, 438, 246], box: [640, 268] },
  points: { at: [250, 424, 146, 148], box: [412, 430] },
  creature: { at: [420, 196, 186, 264], box: [640, 268] },
  rival: { at: [674, 196, 186, 264], box: [160, 268] },
  attacks: { at: [160, 252, 262, 152], box: [160, 420] },
  clash: { at: [416, 196, 448, 264], box: [400, 476] },
};
const MIDDLE = [400, 290] as const;
/** The table with what a wider or taller window shows around it. */
const ALL = { left: -640, top: -360, right: 1920, bottom: 1080 };
/** Its line goes round the zone. */
const RING = 3;
const READ = "read";
const BOX = "lesson-box";

/** The key and the words of what the player has to do. */
const ASKS: Readonly<Record<string, readonly [action: string, text: string]>> = {
  [READ]: ["confirm", "card_duel.prompt.next"],
  place: ["confirm", "card_duel.option.place"],
  charge: ["card_charge", "card_duel.option.charge"],
  evolve: ["confirm", "card_duel.option.evolve"],
  attack: ["battle_slot_1", "card_duel.option.attack"],
  support: ["confirm", "card_duel.option.support"],
};

interface DarkProps {
  left: number;
  top: number;
  right: number;
  bottom: number;
  onClick: () => void;
}

function Dark({ left, top, right, bottom, onClick }: DarkProps) {
  const style = { left, top, width: right - left, height: bottom - top };
  return <div className="lesson-dark" style={style} onClick={onClick} />;
}

/** Four dark sheets leave the zone in the open; without one, all is dark. */
function DarkAround({ zone, onClick }: { zone: Zone | undefined; onClick: () => void }) {
  if (!zone) return <Dark {...ALL} onClick={onClick} />;
  const [left, top, width, height] = zone;
  const [right, bottom] = [left + width, top + height];
  return (
    <>
      <Dark {...ALL} bottom={top} onClick={onClick} />
      <Dark {...ALL} top={bottom} onClick={onClick} />
      <Dark {...ALL} top={top} bottom={bottom} right={left} onClick={onClick} />
      <Dark {...ALL} top={top} bottom={bottom} left={right} onClick={onClick} />
      <div
        className="lesson-ring"
        style={{
          left: left - RING,
          top: top - RING,
          width: width + 2 * RING,
          height: height + 2 * RING,
        }}
      />
    </>
  );
}

function Teacher() {
  const path = useWord("lesson.portrait");
  const picture = usePicture(path === "" ? "" : `${path}?downscale=smooth`);
  return picture && <img className="lesson-face" src={picture.src} />;
}

/** The duel's lesson: the teacher says a line at a time, over the part of the table it speaks of. */
export function Lesson() {
  const line = useWord("lesson.line");
  const zone = ZONES[useWord("lesson.zone")];
  const asked = useWord("lesson.do");
  const step = useNumber("lesson.step");
  const steps = useNumber("lesson.steps");
  const [action, text] = ASKS[asked] ?? ASKS[READ]!;
  const said = useText(line === "" ? "" : `card_duel.lesson.${line}`);
  const [left, top] = zone?.box ?? MIDDLE;
  useLayoutEffect(() => {
    if (line !== "" && !isStill()) table.poses.enter(BOX, 0.24, { y: 10, opacity: 0 });
  }, [line]);
  if (line === "") return null;
  // What has to be done is done on the table; the rest only reads on.
  const readOn = () => {
    if (asked === READ) press("confirm");
  };
  return (
    <div className="lesson">
      <DarkAround zone={zone?.at} onClick={readOn} />
      <div
        className="table-panel lesson-box"
        ref={table.poses.ref(BOX)}
        style={{ left, top }}
        onClick={readOn}
      >
        <Teacher />
        <div className="lesson-step">{`${step} / ${steps}`}</div>
        <div className="lesson-text">{said}</div>
        <div className="lesson-foot">
          <TableKey action={action} />
          <Word text={text} look="lesson-ask" />
          <span
            className="lesson-menu"
            onClick={(event) => {
              event.stopPropagation();
              press("cancel");
            }}
          >
            <TableKey action="cancel" />
            <Word text="hud.menu" />
          </span>
        </div>
      </div>
    </div>
  );
}
