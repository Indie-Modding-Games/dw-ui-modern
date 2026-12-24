import type { ReactNode } from "react";
import { openScreen, send, useSetting } from "../../contract/game";
import { useQuery, useQueryPart } from "../../contract/query";
import { useText } from "../../contract/text";
import { Key } from "../../parts/Prompt";
import { Dangers } from "./Dangers";
import { FarmBubble } from "./FarmBubble";
import { FieldStatus } from "./FieldStatus";
import { Minimap } from "./Minimap";
import { PartnerBubble } from "./PartnerBubble";
import { ShopJob } from "./ShopJob";
import { SafeArea } from "../../parts/SafeArea";
import "../../styles/hud.css";
import "../../styles/over-field.css";

function Buttons() {
  const menu = useText("hud.menu");
  const care = useText("hud.care.badge");
  const urgent = useQuery("partner.care")?.urgent === true;
  const offered = useSetting("care_menu") !== false;
  return (
    <>
      <button className="hud-button menu-button" tabIndex={-1} onClick={() => send("open_menu")}>
        <Key action="menu" />
        <span>{menu}</span>
      </button>
      {offered && urgent && (
        <button
          className="hud-button care-badge"
          tabIndex={-1}
          onClick={() => openScreen("care_menu")}
        >
          <Key action="care" />
          <span>{care}</span>
        </button>
      )}
    </>
  );
}

function MapTitle() {
  const key = useQuery("field.map_title") ?? "";
  const text = useText(key);
  return text ? (
    <div className="map-title">
      <span>{text}</span>
    </div>
  ) : null;
}

/** It renders at every step of a fade; what is inside does not. */
function FadedPanels({ children }: { children: ReactNode }) {
  const fade = useQuery("field.fade") ?? 0;
  return (
    <div className="hud-panels" style={{ opacity: 1 - fade }}>
      {children}
    </div>
  );
}

export function Hud() {
  const running = useQueryPart("clock.now", (clock) => clock.running);
  return (
    <div className="hud">
      <FarmBubble />
      <PartnerBubble />
      <FadedPanels>
        <Dangers />
        <SafeArea>
          {running && <Buttons />}
          {running !== undefined && <Minimap />}
          {running && <FieldStatus />}
        </SafeArea>
      </FadedPanels>
      <SafeArea centred>
        <ShopJob />
      </SafeArea>
      <MapTitle />
    </div>
  );
}
