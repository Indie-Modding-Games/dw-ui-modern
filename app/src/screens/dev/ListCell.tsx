import { FitText } from "../../parts/FitText";
import { PackIcon } from "../../parts/PackIcon";
import { usePicture } from "../../parts/Sprite";
import type { RowFocus } from "../../parts/use-rows";
import { Face } from "./Face";
import type { Entry, ListName } from "./lists";
import type { ChartIcon } from "./use-chart";

const PICTURE = 48;
const NAME = { small: 150, map: 192 };

/** The middle of the picture of a map. */
function MapView({ picture, name }: { picture: string; name: string }) {
  const found = usePicture(picture);
  return (
    <div className="dev-view">
      {found ? <img src={found.src} /> : <span>{[...name][0] ?? ""}</span>}
    </div>
  );
}

function CellPicture({ list, entry, face }: Pick<CellProps, "list" | "entry" | "face">) {
  const { picture, rect, name } = entry;
  if (list === "maps") return <MapView picture={picture} name={name} />;
  if (list === "items" && picture !== "") {
    return (
      <div className="dev-face" style={{ width: PICTURE, height: PICTURE }}>
        <PackIcon icon={picture} rect={rect} size={PICTURE} />
      </div>
    );
  }
  return <Face picture={face} name={name} size={PICTURE} />;
}

interface CellProps {
  list: ListName;
  entry: Entry;
  /** The picture of a species. */
  face: ChartIcon | undefined;
  /** How many the player has. */
  count: number;
  /** Where the player is, or what the partner is. */
  now: boolean;
  focus: RowFocus;
  onChoose: () => void;
}

export function ListCell({ list, entry, face, count, now, focus, onChoose }: CellProps) {
  const room = list === "maps" ? NAME.map : NAME.small;
  return (
    <button className={`dev-cell ${now ? "now" : ""}`} {...focus} onClick={onChoose}>
      <CellPicture list={list} entry={entry} face={face} />
      {count > 0 && <span className="dev-count">x{count}</span>}
      <div className="dev-cell-name" style={{ width: room }}>
        <FitText text={entry.name} room={room} size={18} held="center" />
      </div>
    </button>
  );
}
