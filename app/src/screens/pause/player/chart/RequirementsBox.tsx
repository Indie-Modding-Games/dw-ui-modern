import { useText } from "../../../../contract/text";
import { FitText } from "../../../../parts/FitText";
import { textWidth } from "../../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../../skins/use-skin";
import type { Requirements, Row, Words } from "./requirements";

const ROOM = 266;
const GAP = 8;
const INDENTS = { title: 0, group: 24, item: 33, plain: 24 } as const;
const SIZES: PerSkin<number> = { pixel: 15, astra: 16 };

function useWords(words: Words | undefined): string {
  const name = useText(words?.name ?? "");
  const text = useText(words?.key ?? "", { ...words?.values, name });
  return text + (words?.after ?? "");
}

const lookOf = (met: boolean | undefined) => (met === undefined ? "" : met ? "met" : "unmet");

function Mark({ met }: { met: boolean }) {
  return (
    <div className={`req-mark ${lookOf(met)}`}>
      <div className="mark-a" />
      <div className="mark-b" />
    </div>
  );
}

function RequirementRow({ row: { look, words, value, met } }: { row: Row }) {
  const size = useSkin(SIZES);
  const text = useWords(words);
  const shown = useWords(value);
  const taken = shown === "" ? 0 : textWidth(shown, "body") * size + GAP;
  return (
    <div className={`req-row of-${look}`}>
      {look === "group" && met !== undefined && <Mark met={met} />}
      <div className="req-label" style={{ left: INDENTS[look] }}>
        <FitText text={text} room={ROOM - INDENTS[look] - taken} size={size} />
      </div>
      <div className={`req-value ${lookOf(met)}`}>{shown}</div>
    </div>
  );
}

function Foot({ words, look }: { words: Words; look: string }) {
  return (
    <div className={`req-foot held-center ${look}`}>
      <FitText text={useWords(words)} room={ROOM} size={useSkin(SIZES)} held="center" />
    </div>
  );
}

/** What the form under the cursor of the tree asks. */
export function RequirementsBox({ of: { rows, score, next } }: { of: Requirements }) {
  return (
    <div className="requirements">
      {rows.map((row, at) => (
        <RequirementRow key={at} row={row} />
      ))}
      {score && (
        <Foot
          words={{
            key: "pause_menu.evoreq.ready",
            values: { met: score.points, total: score.groups },
          }}
          look={`score ${lookOf(score.passes)}`}
        />
      )}
      {next && <Foot words={next} look="next" />}
    </div>
  );
}
