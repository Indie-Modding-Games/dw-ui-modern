import { Bar, percentOf } from "../../parts/Bar";
import { CollectionCard } from "../../parts/Collection";
import { Ribbon } from "../../parts/Ribbon";
import type { CareEntry, CareRow } from "./overview";

const CARD_RIBBON = 72;

export function Progress({ entry, look }: { entry: CareRow; look: string }) {
  const { progress, goal } = entry;
  if (progress == null || !goal) return null;
  return <Bar look={look} fill={percentOf(progress, 0, goal)} />;
}

/** What the card tells of an entry of the carer's. */
export function CareCard({ entry }: { entry: CareEntry }) {
  return (
    <CollectionCard
      art={
        <div className="card-art care-art">
          <Ribbon height={CARD_RIBBON} held={entry.held} won={entry.held} />
        </div>
      }
      name={entry.name}
      tag={entry.tag}
      {...(entry.count ? { count: entry.count } : {})}
      dimmed={!entry.held && !entry.news}
      lines={entry.lines}
      origin={entry.origin}
    >
      <Progress entry={entry} look="card-progress" />
    </CollectionCard>
  );
}
