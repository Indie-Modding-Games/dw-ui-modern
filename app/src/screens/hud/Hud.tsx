import { openScreen, send, useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { Ground } from "../../parts/Ground";
import { Key } from "../../parts/Prompt";
import { FieldStatus } from "./FieldStatus";
import { Minimap } from "./Minimap";
import "../../styles/hud.css";

const FADE_STEP = 5;

/** What the pointer reaches in the field, where no window takes it. */
export const HUD_BUTTONS = ["menu-button", "care-badge"] as const;

function Buttons() {
  const menu = useText("hud.menu");
  const care = useText("hud.care.badge");
  const urgent = useQuery("partner.care")?.urgent === true;
  const offered = useSetting("care_menu") !== false;
  return (
    <>
      <button className="hud-button menu-button" onClick={() => send("open_menu")}>
        <Key action="menu" />
        <span>{menu}</span>
      </button>
      {offered && urgent && (
        <button className="hud-button care-badge" onClick={() => openScreen("care_menu")}>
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

export function Hud() {
  const clock = useQuery("clock.now");
  const fade = useQuery("field.fade") ?? 0;
  const shown = Math.round(((1 - fade) * 100) / FADE_STEP) * FADE_STEP;
  return (
    <div className="hud">
      <div className={`hud-panels o-${shown}`}>
        <Ground />
        {clock?.running && <Buttons />}
        {clock && <Minimap clock={clock} />}
        {clock?.running && <FieldStatus clock={clock} />}
      </div>
      <MapTitle />
    </div>
  );
}
