import type { ReactNode } from "react";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import type { Face } from "../../../parts/text-width";
import { type PerSkin, useSkin } from "../../../skins/use-skin";
import { BoostedNumber } from "./BoostedNumber";
import { EffectMark, useRangeLetter } from "./TechRows";
import type { Technique } from "./use-techniques";

interface Rooms {
  heading: boolean;
  /** The range and the effect in words, instead of the original's letter and picture. */
  words: boolean;
  name: number;
  face: Face;
  size: number;
  label: number;
  labelSize: number;
}

const ROOMS: PerSkin<Rooms> = {
  pixel: {
    heading: false,
    words: false,
    name: 322,
    face: "body",
    size: 30,
    label: 200,
    labelSize: 26,
  },
  astra: {
    heading: true,
    words: true,
    name: 328,
    face: "small",
    size: 26,
    label: 150,
    labelSize: 22,
  },
};

function InfoRow({ name, children }: { name: string; children: ReactNode }) {
  const { label, labelSize } = useSkin(ROOMS);
  const text = useText(`partner_menu.tech.${name}`);
  return (
    <div className={`tech-info-row ${name}`}>
      <div className="tech-info-label">
        <FitText text={text} room={label} size={labelSize} face="small" />
      </div>
      <div className="tech-info-value">{children}</div>
    </div>
  );
}

function Range({ range }: { range: number }) {
  const letter = useRangeLetter(range);
  const word = useText(range > 0 ? `partner_menu.tech.range.${range}` : "");
  return <span>{useSkin(ROOMS).words ? word : letter}</span>;
}

function Effect({ effect }: { effect: number }) {
  const word = useText(effect > 0 ? `partner_menu.tech.effect.${effect}` : "");
  return useSkin(ROOMS).words ? <span>{word}</span> : <EffectMark effect={effect} />;
}

/** What the focused technique does, if the partner knows it. */
export function TechInfo({ choice }: { choice: Technique | null }) {
  const { heading, name: room, face, size } = useSkin(ROOMS);
  const name = useText(choice?.name ?? "");
  const title = useText("partner_menu.tech.data");
  return (
    <>
      {heading && <div className="tech-info-heading">{title}</div>}
      <div className="tech-info">
        <div className="tech-info-name">
          <FitText text={name} room={room} size={size} face={face} />
        </div>
        <InfoRow name="power">
          {choice && <BoostedNumber look="power" value={choice.power} boosted={choice.boosted} />}
        </InfoRow>
        <InfoRow name="mp">
          {choice && <BoostedNumber look="mp" value={choice.mp} boosted={choice.boosted} />}
        </InfoRow>
        <InfoRow name="range">{choice && <Range range={choice.range} />}</InfoRow>
        <InfoRow name="effect">{choice && <Effect effect={choice.effect} />}</InfoRow>
      </div>
    </>
  );
}
