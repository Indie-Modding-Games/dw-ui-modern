import sheet from "../../assets/need_icons.png";
import { type Rect, Sprite } from "../../parts/Sprite";
import type { NeedStep } from "./need-motion";

const SHEET = { src: sheet, width: 640, height: 64 };
const SIZE = 48;
const SMALL = 2 / 3;

interface Part {
  rect: Rect;
  left: number;
  top: number;
  /** How large it is on the icon, which a picture of more than 48 dp has to fit. */
  scale: number;
}

const part = (left: number, top: number, ...rect: Rect): Part => ({ rect, left, top, scale: 1 });

function centred(...rect: Rect): readonly Part[] {
  const [, , width, height] = rect;
  const scale = Math.min(1, SIZE / width, SIZE / height);
  return [{ rect, scale, left: (SIZE - width * scale) / 2, top: (SIZE - height * scale) / 2 }];
}

const PARTS: Readonly<Record<string, readonly Part[]>> = {
  hunger: centred(8, 4, 48, 52),
  toilet: centred(72, 8, 48, 48),
  tired: centred(140, 8, 36, 48),
  injured: centred(200, 8, 48, 44),
  sick: centred(264, 8, 48, 44),
  low_hp: centred(328, 8, 44, 44),
  low_mp: centred(392, 8, 44, 44),
  scold: centred(460, 12, 40, 40),
  evolving: centred(512, 16, 64, 32),
  sleep: [part(14, 12, 576, 0, 32, 32), part(2, 8, 576, 32, 32, 32), part(10, 2, 608, 0, 32, 32)],
};

/** The picture of the HP or the MP of a bar, `side` dp wide. */
export function VitalIcon({ of, side }: { of: "hp" | "mp"; side: number }) {
  const [{ rect }] = PARTS[`low_${of}`];
  return <Sprite of={SHEET} rect={rect} scale={side / rect[2]} />;
}

interface NeedIconProps {
  need: string;
  small: boolean;
  step: NeedStep;
}

/** The icon of a need or a care alert, in a square of 48 dp, or of 32 when small. */
export function NeedIcon({ need, small, step }: NeedIconProps) {
  const size = small ? SMALL : 1;
  const side = SIZE * size;
  const top = small ? step.smallDown : step.down;
  return (
    <div className="need-icon" style={{ width: side, height: side, top }}>
      {PARTS[need]?.map(({ rect, left, top: down, scale }, at) =>
        step.parts?.includes(at) === false ? null : (
          <div key={at} className="need-part" style={{ left: left * size, top: down * size }}>
            <Sprite of={SHEET} rect={rect} scale={scale * size} />
          </div>
        ),
      )}
    </div>
  );
}
