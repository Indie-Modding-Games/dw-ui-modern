import { send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { EmptyRow, LIST_ROWS, type ListShape, ListWindow, rowsOf } from "../../parts/ListWindow";
import { SpeakerBox } from "../../parts/SpeakerBox";
import { tapRow, useListWheel } from "../../parts/taps";
import { type PerSkin, useSkin } from "../../skins/use-skin";

const SHAPE: ListShape = { look: "songs", shown: LIST_ROWS, cursorTop: 51, row: 54, track: 270 };
const WAITING: readonly string[] = ["greeting", "farewell"];
/** How the number of a song under ten is filled. */
const FILLED_WITH: PerSkin<string> = { pixel: "0", astra: " " };
/** From the left of a name to the end of the chosen row, in dp. */
const NAME_ROOM = 510;
const NAME_SIZE = 30;
/** Where the line names the song that was chosen. */
const CHOSEN_SONG = /\{bgm:pstat=\d+\}/g;

const press = (step: string) => send("jukebox_action", step);

function Song({ number, name, playing }: { number: string; name: string; playing: boolean }) {
  return (
    <div className={`song-row ${playing ? "playing" : ""}`}>
      <span className="song-number">{number.padStart(2, useSkin(FILLED_WITH))}</span>
      <span className="song-name">
        <FitText text={useText(name)} room={NAME_ROOM} size={NAME_SIZE} />
      </span>
      <span className="song-mark" />
    </div>
  );
}

function Songs() {
  const numbers = usePlaces("jukebox.row.<n>.number");
  const names = usePlaces("jukebox.row.<n>.name");
  const playing = usePlaces("jukebox.row.<n>.playing");
  const place = {
    cursor: useSetting("jukebox.cursor") ?? 0,
    top: useSetting("jukebox.top") ?? 0,
    total: useSetting("jukebox.total") ?? 0,
  };
  useListWheel(press, place, LIST_ROWS, true);
  const labels = (
    <>
      <span className="list-label">{useText("list_labels.number")}</span>
      <span className="list-label second">{useText("list_labels.title")}</span>
    </>
  );
  return (
    <ListWindow
      shape={SHAPE}
      labels={labels}
      {...place}
      onRow={(row) => tapRow(press, place, row)}
    >
      {rowsOf(LIST_ROWS).map((at) =>
        names.text(at) === "" ? (
          <EmptyRow key={at} />
        ) : (
          <Song key={at} number={numbers.text(at)} name={names.text(at)} playing={playing.on(at)} />
        ),
      )}
    </ListWindow>
  );
}

/** The songs of the jukebox. */
export function Jukebox() {
  const phase = useSetting("jukebox.phase") ?? "";
  const song = useText(useSetting("jukebox.chosen_key") ?? "");
  const line = useText(useSetting("jukebox.line_key") ?? "").replace(CHOSEN_SONG, () => song);
  useStep(press);
  return (
    <>
      {phase === "list" && <Songs />}
      <SpeakerBox
        speaker={useText(useSetting("jukebox.speaker") ?? "")}
        text={line}
        waits={WAITING.includes(phase)}
      />
    </>
  );
}
