import { send, useSetting } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import type { Rows } from "../../parts/use-rows";

export function CarePage({ rows }: { rows: Rows }) {
  return (
    <>
      <Entry
        id="care-praise"
        text="partner_menu.care.praise"
        focus={rows.row("care-praise")}
        onChoose={() => send("partner_praise")}
      />
      <Entry
        id="care-scold"
        text="partner_menu.care.scold"
        focus={rows.row("care-scold")}
        onChoose={() => send("partner_scold")}
      />
      <span className="hint">{useText("partner_menu.care.feed_hint")}</span>
      <span className="hint">{useText("partner_menu.care.training_hint")}</span>
      <span className="care-result">{useText(useSetting("partner.care_result") ?? "")}</span>
    </>
  );
}
