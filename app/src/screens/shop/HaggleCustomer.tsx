import { useSetting } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { rowsOf } from "../../parts/ListWindow";
import { PackIcon } from "../../parts/PackIcon";
import { CustomerFace } from "./CustomerFace";

const SPECIES_ICON = 64;
const FACE = 32;
const ITEM_ICON = 36;
const OFFER_FACE = 22;

function Portrait() {
  const icon = useSetting("shop_haggle.species_icon") ?? "";
  const rect = useSetting("shop_haggle.species_icon_rect") ?? "";
  const face = Math.floor(useSetting("shop_haggle.face") ?? 0);
  return (
    <div className="haggle-portrait">
      {icon !== "" && (
        <div className="haggle-species-icon">
          <PackIcon icon={icon} rect={rect} size={SPECIES_ICON} />
        </div>
      )}
      {face >= 0 && (
        <div className="haggle-face">
          <CustomerFace face={face} size={FACE} />
        </div>
      )}
    </div>
  );
}

const reactionKey = (reaction: string) => (reaction === "" ? "" : `shop_job.reaction.${reaction}`);

function Patience() {
  const left = Math.floor(useSetting("shop_haggle.patience") ?? 0);
  const most = Math.floor(useSetting("shop_haggle.patience_max") ?? 0);
  return (
    <div className="haggle-patience">
      <span className="haggle-patience-label">{useText("shop_job.haggle.patience")}</span>
      {rowsOf(most).map((at, pip) => (
        <div key={at} className={`patience-pip ${pip < left ? "on" : ""}`} />
      ))}
    </div>
  );
}

function Customer() {
  const mood = useText(useSetting("shop_haggle.mood") ?? "");
  const moodName = useSetting("shop_haggle.mood_name") ?? "";
  const reaction = useSetting("shop_haggle.reaction") ?? "";
  const said = useText(reactionKey(reaction));
  return (
    <div className="haggle-customer">
      <Portrait />
      <span className="haggle-species">{useText(useSetting("shop_haggle.species") ?? "")}</span>
      <span className="haggle-character">{useText(useSetting("shop_haggle.character") ?? "")}</span>
      <div className="haggle-tags">
        <span className={`haggle-tag ${moodName}`}>
          {useText("shop_job.haggle.mood", { mood })}
        </span>
        {said !== "" && <span className={`haggle-tag ${reaction}`}>{said}</span>}
      </div>
      <Patience />
    </div>
  );
}

function Wanted() {
  const item = useText(useSetting("shop_haggle.item") ?? "");
  const icon = useSetting("shop_haggle.item_icon") ?? "";
  const rect = useSetting("shop_haggle.item_icon_rect") ?? "";
  const price = Math.floor(useSetting("shop_haggle.regular_price") ?? 0);
  return (
    <div className="haggle-item">
      <div className="haggle-item-icon">
        {icon !== "" && <PackIcon icon={icon} rect={rect} size={ITEM_ICON} />}
      </div>
      <span className="haggle-wants">{useText("shop_job.haggle.wants", { item })}</span>
      <span className="haggle-regular">{useText("shop_job.haggle.regular", { price })}</span>
    </div>
  );
}

function Offer({ price, reaction, face }: { price: number; reaction: string; face: number }) {
  const said = useText(reactionKey(reaction));
  return (
    <div className={`haggle-offer ${reaction}`}>
      <CustomerFace face={face} size={OFFER_FACE} />
      <span>{useText("shop_job.haggle.offer", { price, reaction: said })}</span>
    </div>
  );
}

function Offers() {
  const count = Math.floor(useSetting("shop_haggle.offers") ?? 0);
  const prices = usePlaces("shop_haggle.offer.<n>.price");
  const reactions = usePlaces("shop_haggle.offer.<n>.reaction");
  const faces = usePlaces("shop_haggle.offer.<n>.face");
  const none = useText("shop_job.haggle.no_offers");
  return (
    <div className="haggle-history">
      <span className="haggle-history-title">{useText("shop_job.haggle.history")}</span>
      {count === 0 && <span className="haggle-no-offers">{none}</span>}
      {rowsOf(count).map((at) => (
        <Offer
          key={at}
          price={Math.floor(prices.number(at))}
          reaction={reactions.text(at)}
          face={Math.floor(faces.number(at))}
        />
      ))}
    </div>
  );
}

/** Who buys, what, and what was offered. */
export function HaggleCustomer() {
  return (
    <div className="haggle-side">
      <Customer />
      <Wanted />
      <Offers />
    </div>
  );
}
