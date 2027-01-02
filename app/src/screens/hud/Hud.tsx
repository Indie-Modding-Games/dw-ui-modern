import { useHostState } from "@adoriona/orion-react";
import type { ReactNode } from "react";
import { openScreen, send, useSetting } from "../../contract/game";
import { useQuery, useQueryPart } from "../../contract/query";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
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

/** The care hint over the menu hint: on one plate, or each a button where the finger presses them. */
function Buttons() {
  const menu = useText("hud.menu");
  const care = useText("hud.care.badge");
  const urgent = useQuery("partner.care")?.urgent === true;
  const offered = useSetting("care_menu") !== false;
  const look = useTouch() ? "apart" : "plate";
  return (
    <div className={`field-hints ${look}`}>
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
      <button className="hud-button menu-button" tabIndex={-1} onClick={() => send("open_menu")}>
        <Key action="menu" />
        <span>{menu}</span>
      </button>
    </div>
  );
}

function MapTitle() {
  const key = useQuery("field.map_title") ?? "";
  const text = useText(key);
  return text ? (
    <div className="map-title">
      <span className="map-title-drop">{text}</span>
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
  const curling = useHostState("screen.curling_hud")?.open === true;
  return (
    <div className={`hud ${curling ? "under-curling" : ""}`}>
      <FarmBubble />
      <PartnerBubble />
      <FadedPanels>
        <Dangers />
        <SafeArea>
          {running && <Buttons />}
          {running !== undefined && <Minimap />}
          {running !== undefined && <FieldStatus shown={running} />}
        </SafeArea>
      </FadedPanels>
      <SafeArea centred>
        <ShopJob />
      </SafeArea>
      <MapTitle />
    </div>
  );
}
