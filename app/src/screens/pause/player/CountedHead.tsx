import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";

const LETTERS: PerSkin<{ face: Face; size: number; held: "left" | "right" }> = {
  pixel: { face: "body", size: 30, held: "left" },
  astra: { face: "small", size: 26, held: "right" },
};
const ROOM = 270;

/** What a page counts, with the count in its box. */
export function CountedHead({ text, count }: { text: string; count: number }) {
  const letters = useSkin(LETTERS);
  return (
    <>
      <div className={`count-label held-${letters.held}`}>
        <FitText text={useText(text)} room={ROOM} {...letters} />
      </div>
      <div className="player-inset count-box">{count}</div>
    </>
  );
}
