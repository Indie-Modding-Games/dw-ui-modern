import { useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { CollectionCard } from "../../parts/Collection";
import { usePicture } from "../../parts/Sprite";
import { useCupRules } from "./cup-rules";
import type { Cup } from "./cups";

interface CupCardProps {
  cup: Cup;
  /** Whether the counter's last word was already read. */
  heard: boolean;
}

/** The picture a pack gives its cup; its place is kept until the game has it. */
function Banner({ of: banner }: { of: string }) {
  const picture = usePicture(banner);
  return <div className="cup-banner">{picture && <img src={picture.src} />}</div>;
}

export function CupCard({ cup, heard }: CupCardProps) {
  const admits = useText(cup.admits ? "collections.admits" : "collections.not_admits");
  const notice = useText(useSetting("collections.notice") ?? "");
  return (
    <CollectionCard
      art={cup.banner !== "" && <Banner of={cup.banner} />}
      name={useText(cup.name)}
      tag={useText(cup.won ? "collections.won" : "collections.not_won")}
      dimmed={!cup.won}
      lines={useCupRules(cup)}
      origin={useText(cup.added ? "collections.added" : "collections.classic")}
    >
      {(cup.entry || cup.added) && (
        <span className={`card-tag admits ${cup.admits ? "" : "dimmed"}`}>{admits}</span>
      )}
      {!heard && notice !== "" && <span className="cup-notice">{notice}</span>}
    </CollectionCard>
  );
}
