import sheet from "../../assets/need_icons.png";
import { type Rect, Sprite } from "../../parts/Sprite";

const SHEET = { src: sheet, width: 640, height: 64 };
const SIZE = 48;
const SMALL = 2 / 3;

type Part = readonly [rect: Rect, left: number, top: number];

const centred = (...rect: Rect): readonly Part[] => [
  [rect, (SIZE - rect[2]) / 2, (SIZE - rect[3]) / 2],
];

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
  sleep: [
    [[576, 0, 32, 32], 14, 12],
    [[576, 32, 32, 32], 2, 8],
    [[608, 0, 32, 32], 10, 2],
  ],
};

/** The icon of a need or a care alert, in a square of 48 dp, or of 32 when small. */
export function NeedIcon({ need, small }: { need: string; small: boolean }) {
  const scale = small ? SMALL : 1;
  return (
    <div className="need-icon" style={{ width: SIZE * scale, height: SIZE * scale }}>
      {PARTS[need]?.map(([rect, left, top]) => (
        <div
          key={rect.join()}
          className="need-part"
          style={{ left: left * scale, top: top * scale }}
        >
          <Sprite of={SHEET} rect={rect} scale={scale} />
        </div>
      ))}
    </div>
  );
}
