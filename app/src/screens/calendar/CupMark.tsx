import { memo } from "react";
import { Cut, usePicture } from "../../parts/Sprite";
import { cellOf, type Sheet, SIGNS } from "./calendar-art";
import type { Cup } from "./cups";

/** One picture of a sheet, in the size of its class. */
export const Emblem = memo(function Emblem({
  of: cell,
  sheet,
  look,
}: {
  of: number;
  sheet: Sheet;
  look: string;
}) {
  const picture = usePicture(sheet.src);
  return picture && <Cut of={picture} rect={cellOf(cell, sheet)} look={look} />;
});

/** The class of a grade's letter: its colour, or grey while its cup is shut. */
export const gradeLook = ({ grade, shut }: Cup): string => (shut ? "" : `grade-${grade}`);

/** A cup's small sign: its class's letter or its emblem. */
export function CupMark({ cup }: { cup: Cup }) {
  return cup.grade ? (
    <div className={`calendar-grade ${gradeLook(cup)}`}>{cup.grade}</div>
  ) : (
    <Emblem of={cup.emblem} sheet={SIGNS} look="calendar-sign" />
  );
}
