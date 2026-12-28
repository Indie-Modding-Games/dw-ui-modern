import accept from "../../assets/touch/icon_accept.png";
import back from "../../assets/touch/icon_back.png";
import { closeScreen, send, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { type RowFocus, useRows } from "../../parts/use-rows";
import "../../styles/second-screen.css";

const close = () => closeScreen("ds_settings");

const TILES = [
  { id: "select", icon: back, choose: () => send("ds_select") },
  { id: "layout", icon: accept, choose: () => send("touch_layout_edit") },
  { id: "debug", icon: accept, choose: () => send("open_dev_menu") },
  { id: "close", icon: back, choose: close },
] as const;

function Tile({
  of: { id, icon, choose },
  focus,
}: {
  of: (typeof TILES)[number];
  focus: RowFocus;
}) {
  const label = useText(`ds_settings.${id}`);
  return (
    <button className="tile" {...focus} onClick={choose}>
      <img className="tile-icon" src={icon} />
      <span className="tile-label">{label}</span>
    </button>
  );
}

/** The settings of the lower half of a phone folded in half. Nothing opens them until that half has its home. */
export function SecondScreen() {
  const rows = useRows(TILES[0].id);
  useStep((step) => {
    if (step === "cancel") close();
  });
  return (
    <div className="second-screen">
      {TILES.map((tile) => (
        <Tile key={tile.id} of={tile} focus={rows.row(tile.id)} />
      ))}
    </div>
  );
}
