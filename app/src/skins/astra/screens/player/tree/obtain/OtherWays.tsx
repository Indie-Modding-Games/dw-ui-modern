import { useText } from "../../../../../../contract/text";
import type { Deed } from "../../../../../../screens/pause/player/chart/other-ways";
import { ItemIcon } from "../../../parts/ItemIcon";
import { useTreeText } from "../texts";

interface OtherWaysProps {
  /** The key of the name of the item that gives the form, and of the stage it works on. */
  item: string | undefined;
  given: string;
  deed: Deed | undefined;
  /** Whether there is no other way to it. */
  only: boolean;
}

/** The ways to a form that are no requirement: an item, or something that has to happen. */
export function OtherWays({ item, given, deed, only }: OtherWaysProps) {
  const title = useTreeText(only ? "only" : "also");
  return (
    <div className={`astra-other-ways ${only ? "only" : ""}`}>
      <div className="astra-obtain-head">{title}</div>
      {item && <Gift item={item} given={given} />}
      {deed && <DeedText deed={deed} />}
    </div>
  );
}

function Gift({ item, given }: { item: string; given: string }) {
  const stage = useText(given);
  return (
    <div className="astra-gift">
      <ItemIcon name={item} size={40} />
      <div className="astra-gift-words">
        <span className="astra-gift-name">{useText(item)}</span>
        <span className="astra-gift-to">{useTreeText("given", "", { stage })}</span>
      </div>
    </div>
  );
}

function DeedText({ deed }: { deed: Deed }) {
  return (
    <div className="astra-deed">{useTreeText(`deed-${deed}`, "pause_menu.evoreq.special")}</div>
  );
}
