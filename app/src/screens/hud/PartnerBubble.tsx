import { memo, type ReactNode, useRef } from "react";
import { useSetting } from "../../contract/game";
import type { GameEvent } from "../../contract/names";
import { useQuery, useQueryPart } from "../../contract/query";
import { BUBBLE_LOOKS, type BubbleLayout } from "./bubble-looks";
import { NeedIcon } from "./NeedIcon";
import { useNeedStep } from "./need-motion";
import { useHang } from "./over-field";
import { useBubble } from "./use-bubble";

const MOVED: readonly GameEvent[] = ["partner.bubble_moved"];
const BURST_FRAME = 51;
const EVOLVING = ["evolving"];

/** Follows the partner's head; what it holds renders apart, so a step of the walk stays cheap. */
function OverPartner({ layout, children }: { layout: BubbleLayout; children: ReactNode }) {
  const head = useQuery("partner.bubble", MOVED);
  return (
    <div className="over-field" style={useHang(head?.x ?? 0, head?.y ?? 0, layout)}>
      {children}
    </div>
  );
}

function Frame({ layout }: { layout: BubbleLayout }) {
  if (layout.tail === null) {
    return (
      <>
        <div className="thought-dot far" />
        <div className="thought-dot near" />
      </>
    );
  }
  const { width, height } = layout.frame;
  return (
    <>
      <div className="bubble-frame" style={{ width, height }} />
      <div className="bubble-tail" style={{ top: layout.tail }} />
      {layout.pill > 0 && <div className="bubble-pill" style={{ width: layout.pill }} />}
    </>
  );
}

interface BubbleProps {
  look: string;
  layout: BubbleLayout;
  /** The needs, joined by a space. */
  needs: string;
  open: boolean;
  /** The frame of the evolution, 0 while there is none. */
  evolving: number;
}

interface MovingNeedProps {
  need: string;
  small: boolean;
  open: boolean;
  evolving: number;
}

const MovingNeed = ({ need, small, open, evolving }: MovingNeedProps) => (
  <NeedIcon need={need} small={small} step={useNeedStep(need, open, evolving)} />
);

const Bubble = memo(function Bubble({ look, layout, needs, open, evolving }: BubbleProps) {
  const company = layout.slots.length > 1 ? "company" : "";
  return (
    <div className={`bubble ${look} ${company} ${open ? "open" : ""}`}>
      <Frame layout={layout} />
      {needs.split(" ").map((need, at) => {
        const { small, ...box } = layout.slots[at]!;
        return (
          <div key={need} className={`bubble-slot ${at === 0 ? "first" : ""}`} style={box}>
            <MovingNeed need={need} small={small} open={open} evolving={evolving} />
          </div>
        );
      })}
    </div>
  );
});

/** What the partner needs, over its head. It keeps what it showed while it closes. */
export function PartnerBubble() {
  const look = useSetting("need_bubble_style") ?? "balloon_chips";
  const visible = useQueryPart("partner.bubble", (head) => head.visible, MOVED) === true;
  const evolving = useQueryPart("partner.bubble", (head) => head.evolving, MOVED) ?? 0;
  const bubble = useBubble(visible && evolving === 0);
  const icons = evolving > 0 ? EVOLVING : bubble.icons;
  const open = visible && (evolving > 0 ? evolving < BURST_FRAME : bubble.open);
  const kept = useRef("");
  if (icons.length > 0) kept.current = icons.join(" ");
  const layout = BUBBLE_LOOKS[look]?.(kept.current.split(" ").length);
  if (!layout || kept.current === "") return null;
  return (
    <OverPartner layout={layout}>
      <Bubble look={look} layout={layout} needs={kept.current} open={open} evolving={evolving} />
    </OverPartner>
  );
}
