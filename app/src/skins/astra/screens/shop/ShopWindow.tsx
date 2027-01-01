import { type Shop, useShop } from "../../../../contract/screens/shop_menu";
import { useText } from "../../../../contract/text";
import { SafeArea } from "../../../../parts/SafeArea";
import { Scrim } from "../../../../parts/Scrim";
import { useRows } from "../../../../parts/use-rows";
import { Choices } from "./Choices";
import { Foot } from "./Foot";
import { Goods } from "./Goods";
import { Money } from "./Money";
import "./shop.css";

/** The seller's words stay at the top of the window, and what is asked for comes under them. */
export function ShopWindow() {
  const shop = useShop();
  const { stage, trade } = shop;
  return (
    <SafeArea centred>
      <Scrim look="scrim bare">
        <div className="astra-shop">
          <Head shop={shop} />
          {stage === "talk" && <Next key={shop.line} onNext={shop.next} />}
          {stage === "choice" && <Choices shop={shop} />}
          {stage !== "talk" && stage !== "choice" && <Goods key={trade} shop={shop} />}
          <Foot shop={shop} />
        </div>
      </Scrim>
    </SafeArea>
  );
}

function Head({ shop }: { shop: Shop }) {
  const line = useText(shop.line, { bits: shop.money, shopvar: shop.saved });
  return (
    <div className="astra-shop-head">
      <span key={line} className="astra-shop-line">
        {line}
      </span>
      {shop.moneyShown && <Money money={shop.money} />}
    </div>
  );
}

function Next({ onNext }: { onNext: () => void }) {
  const rows = useRows("next");
  return (
    <div className="astra-shop-talk">
      <button className="astra-shop-button" {...rows.row("next")} onClick={onNext}>
        {useText("shop.next")}
      </button>
    </div>
  );
}
