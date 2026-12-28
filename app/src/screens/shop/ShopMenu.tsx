import { useEffect, useRef, useState } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useWindow } from "../../contract/safe-area";
import { useText } from "../../contract/text";
import { BitsBox } from "../../parts/BitsBox";
import { DescriptionBox } from "../../parts/DescriptionBox";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { pageStep, usePages } from "../../parts/use-pages";
import { useRows } from "../../parts/use-rows";
import { Scrim } from "../../parts/Scrim";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import "../../styles/page-turn.css";
import "../../styles/shop.css";
import { ShopAmount } from "./ShopAmount";
import { ShopDescription, ShopList } from "./ShopList";

const PAGE_SIZE = 8;
const NO_ROW = -1;
/** From this width there is room for the money beside the shop. */
const WIDE_FROM = 1100;
/** Where what the item under the cursor does is said: in a box of its own or under the list. */
const DESCRIBED_APART: PerSkin<boolean> = { pixel: true, astra: false };
const LISTED: readonly string[] = ["list", "description"];
/** The phases the list comes back from as it was. */
const KEPT_FROM: readonly string[] = [...LISTED, "amount"];

function useLine(): string {
  const bits = useSetting("shop.money") ?? 0;
  const shopvar = useSetting("shop.saved") ?? 0;
  return useText(useSetting("shop.line_key") ?? "", { bits, shopvar });
}

function Next() {
  const rows = useRows("next");
  return (
    <Entry
      id="next"
      text="shop.next"
      focus={rows.row("next")}
      onChoose={() => send("shop_next", true)}
    />
  );
}

/** The answers are lines of what the seller says; one it does not say has the shop's own words. */
function Choices({ line }: { line: string }) {
  const rows = useRows("choice-0");
  const count = Math.max(1, Math.min(3, useSetting("shop.choice_count") ?? 0));
  const [buy, sell, leave] = [useText("shop.buy"), useText("shop.sell"), useText("shop.leave")];
  const words = count < 3 ? [buy, leave] : [buy, sell, leave];
  const said = line.split("\n").filter((label) => label !== "");
  return (
    <>
      {words.slice(0, count).map((word, at) => (
        <Entry
          key={at}
          id={`choice-${at}`}
          focus={rows.row(`choice-${at}`)}
          onChoose={() => send("shop_choice", at)}
        >
          <span className="entry-text">{said[at] ?? word}</span>
        </Entry>
      ))}
    </>
  );
}

function Described() {
  const row = useSetting("shop.described") ?? -1;
  const texts = usePlaces("shop.row.<n>.description");
  const species = usePlaces("shop.row.<n>.description_species");
  if (row < 0) return null;
  return <DescriptionBox text={texts.text(`${row}`)} species={species.text(`${row}`)} look="low" />;
}

function useShopSteps(phase: string, turn: (step: number) => void): void {
  const step = useSetting("shop.amount.step") ?? 1;
  const amounts: Readonly<Record<string, number>> = { up: 1, down: -1, right: step, left: -step };
  useStep((name) => {
    const leaves = name === "cancel" || name === "menu";
    if (phase === "description") {
      if (name === "confirm" || name === "cancel") send("shop_back", true);
    } else if (phase === "list" && name === "menu") {
      return;
    } else if (leaves) {
      send(phase === "talk" ? "shop_next" : "shop_back", true);
    } else if (phase === "amount" && amounts[name] !== undefined) {
      send("shop_amount", amounts[name]);
    } else if (phase === "list" && pageStep(name) !== 0) {
      turn(pageStep(name));
    }
  });
}

/** What a shop says, sells and buys. */
export function ShopMenu() {
  const phase = useSetting("shop.phase") ?? "";
  const line = useLine();
  const pages = usePages(useSetting("shop.rows") ?? 0, PAGE_SIZE);
  const [row, setRow] = useState(NO_ROW);
  const apart = useSkin(DESCRIBED_APART);
  const narrow = (useWindow()?.width ?? WIDE_FROM) < WIDE_FROM ? "narrow" : "";
  const last = useRef("");
  useEffect(() => {
    if (phase === "list" && !KEPT_FROM.includes(last.current)) pages.show(0);
    last.current = phase;
  }, [phase]);
  useShopSteps(phase, (step) => pages.pages > 1 && pages.turn(step));
  const money = useSetting("shop.money") ?? 0;
  const moneyText = useSetting("shop.bits_key") || "shop.bits";
  const helped = apart ? phase === "list" : LISTED.includes(phase);
  const helps = useSetting("shop_extras") === true && helped && row !== NO_ROW;
  return (
    <Scrim look={`scrim shop at-${phase} ${narrow}`}>
      <div className="panel" data-focus-wrap="vertical">
        {phase !== "choice" && <span className="shop-line">{line}</span>}
        {phase === "talk" && <Next />}
        {phase === "choice" && <Choices line={line} />}
        {LISTED.includes(phase) && (
          <ShopList pages={pages} described={phase === "description"} onRow={setRow} />
        )}
        {helps && !apart && <ShopDescription row={row} />}
        {phase === "amount" && <ShopAmount />}
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
          <Prompt action="cancel" text="shop.back" />
        </Prompts>
      </div>
      {useSetting("shop.bits_shown") === true && (
        <BitsBox text={moneyText} money={money} look="shop" />
      )}
      {helps && apart && <ShopDescription row={row} look="low" />}
      {phase === "description" && <Described />}
    </Scrim>
  );
}
