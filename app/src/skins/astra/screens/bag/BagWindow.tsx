import { useEffect } from "react";
import { closeScreen, useSetting, useStep } from "../../../../contract/game";
import { useBag, useKindFilter, useWayBack } from "../../../../contract/screens/partner_menu";
import { useText } from "../../../../contract/text";
import { Key, Prompt } from "../../../../parts/Prompt";
import { BesideTouch, SafeArea } from "../../../../parts/SafeArea";
import { Scrim } from "../../../../parts/Scrim";
import { useRows } from "../../../../parts/use-rows";
import { FilterButton } from "./FilterButton";
import { ItemCard } from "./ItemCard";
import { SlotGrid, slotId } from "./SlotGrid";
import "./bag.css";

const close = () => closeScreen("partner_menu");

/** Two rows of slots over a card that tells the one chosen. Those of the kind looked for gather at the top. */
export function BagWindow({ inBattle }: { inBattle: boolean }) {
  const leave = useWayBack("items");
  const bag = useBag(inBattle, close, true);
  const filter = useKindFilter(bag.slots);
  const { slots, box, moving, picked } = bag;
  // An item may be put down on any slot.
  const shown = moving ? slots : slots.filter(filter.matches);
  const first = shown[0] ? slotId(shown[0]) : "";
  const rows = useRows(first, box === null);
  const chosen = slots.find((slot) => slotId(slot) === rows.focused);

  const seen = chosen !== undefined && shown.includes(chosen);

  // The one chosen may have gone out of sight, or to another row.
  useEffect(() => {
    if (box) return;
    rows.leave();
    rows.focus(seen ? slotId(chosen) : first);
  }, [filter.kind, moving, seen]);

  const back = () => {
    if (box) bag.back();
    else if (moving) bag.stopMoving();
    else leave();
  };
  useStep((step) => {
    if (step === "cancel") back();
    else if (step === "menu") close();
  });

  return (
    <SafeArea centred>
      <BesideTouch on={!inBattle}>
        <Scrim look="scrim bare">
          <div className={`astra-bag ${inBattle ? "fighting" : ""}`}>
            <div className="astra-bag-window">
              <div className="astra-bag-head">
                <span className="astra-bag-title">{useText("partner_menu.nav.bag")}</span>
                {filter.kinds.length > 1 && <FilterButton filter={filter} />}
                {!inBattle && <Money />}
              </div>
              <SlotGrid
                bag={bag}
                kind={filter.kind}
                shown={shown}
                chosen={chosen}
                rows={rows}
                inBattle={inBattle}
              />
            </div>
            <ItemCard
              slot={moving ?? (box ? picked : null) ?? chosen}
              moving={moving !== null}
              none={!shown[0]}
            />
            <div className="astra-bag-foot">
              <Result />
              <Prompt action="confirm" text="common.accept" />
              <button className="astra-bag-back" tabIndex={-1} onClick={back}>
                <Prompt action="cancel" text="common.back" />
              </button>
            </div>
          </div>
        </Scrim>
      </BesideTouch>
    </SafeArea>
  );
}

function Money() {
  const bits = useText("common.bits");
  return (
    <div className="astra-bag-money">
      <span className="astra-bag-bits">{bits}</span>
      <span>{String(useSetting("bag.money") ?? 0)}</span>
    </div>
  );
}

/** What came of the last item, or the keys that pick the partner that the next one flies to. */
function Result() {
  const item = useText(useSetting("bag.result_item") ?? "");
  const result = useText(useSetting("bag.result") ?? "", { name: item });
  const hint = useText("partner_menu.throw_target_hint");
  const throwing = useSetting("bag.throw_pick") === true;
  return (
    <div className="astra-bag-result">
      {throwing && <Key action="tab_previous" />}
      {throwing && <Key action="tab_next" />}
      <span>{throwing ? hint : result}</span>
    </div>
  );
}
