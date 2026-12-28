import { useHostState } from "@adoriona/orion-react";
import { act } from "../../contract/game";
import type { Answer } from "../../contract/names";
import { type Places, usePlaces } from "../../contract/places";
import { useQuery } from "../../contract/query";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { Key, Prompt, Prompts } from "../../parts/Prompt";
import "../../styles/naming.css";

type Naming = Answer<"naming.state">;

const NOTHING = " ";
/** The column the second alphabet starts at. */
const HALF = 5;
const upTo = (count: number) => Array.from({ length: count }, (_, index) => index);

function Letters({ naming, cells }: { naming: Naming; cells: Places }) {
  const { grid, cursor } = naming;
  const chosen = (row: number, column: number) => row === cursor.row && column === cursor.column;
  return (
    <div className="letter-grid">
      {upTo(grid.rows).map((row) => (
        <div className={`letter-row row-${row}`} key={row}>
          {upTo(grid.columns).map((column) => (
            <div
              key={column}
              className={`letter-cell cell-${row}-${column} ${column === HALF ? "second-half" : ""} ${
                chosen(row, column) ? "selected" : ""
              } ${cells.text(`${row}.${column}`).trim() === "" ? "empty" : ""}`}
            >
              <span>{cells.text(`${row}.${column}`)}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Button({ id, naming }: { id: "back" | "ok"; naming: Naming }) {
  const choose = () => act(id === "ok" ? "naming.accept" : "naming.erase");
  const look = naming.cursor.button === id ? "selected" : "";
  return (
    <div className={`naming-button button-${id} ${look}`} onClick={choose}>
      <span>{useText(`naming.${id}`)}</span>
    </div>
  );
}

function PageHint({ page }: { page: Naming["page"] }) {
  const name = useText(page.name_key);
  return (
    <div className="prompt">
      <div className="page-previous">
        <Key action="tab_previous" />
      </div>
      <span className="page-name">{name}</span>
      <div className="page-next">
        <Key action="tab_next" />
      </div>
    </div>
  );
}

function Hints({ naming }: { naming: Naming }) {
  const gamepad = useHostState("host.device") === "gamepad";
  return (
    <Prompts>
      {gamepad && <Prompt action="confirm" text="naming.write" />}
      <Prompt action="cancel" text="naming.back" />
      <Prompt action={gamepad ? "pause" : "menu"} text="common.accept" />
      {gamepad && <Prompt action="extra" text="naming.clear" />}
      {naming.page.count > 1 && <PageHint page={naming.page} />}
    </Prompts>
  );
}

/** The name so far, on the line that shows where the next letter goes. */
function Name({ naming, touch }: { naming: Naming; touch: boolean }) {
  const { letters, length } = naming;
  const typing = useText("naming.typing");
  const written = letters.reduce((end, letter, at) => (letter === "" ? end : at + 1), 0);
  const current = Math.min(written, length - 1);
  return (
    <div className={`name-box ${touch ? "touch" : ""}`}>
      <div className="name-letters">
        {upTo(length).map((at) => (
          <div key={at} className={`name-letter ${at === current ? "current" : ""}`}>
            <span>{letters[at] || NOTHING}</span>
          </div>
        ))}
      </div>
      {!touch && <span className="typing">{typing}</span>}
    </div>
  );
}

/**
 * The letters a name is written with. The game looks for the mouse itself, in the boxes of the
 * classes `row-<n>`, `cell-<row>-<column>`, `button-<id>`, `page-previous` and `page-next`. On a
 * phone its own keyboard writes: only the name and the two buttons are left, above it.
 */
export function NamingBox() {
  const naming = useQuery("naming.state");
  const cells = usePlaces("naming_box.cell.<n>.<n>");
  const title = useText("naming.title");
  const whose = useText(naming?.title_key ?? "");
  const touch = useTouch();
  if (!naming) return null;
  if (touch) {
    return (
      <>
        <div className="naming-touch">
          <Button id="back" naming={naming} />
          <Button id="ok" naming={naming} />
        </div>
        <Name naming={naming} touch />
      </>
    );
  }
  return (
    <>
      <div className="panel naming">
        <span className="title ruled">{title}</span>
        <span className="whose">{whose}</span>
        <div className="naming-letters">
          <div className="naming-buttons">
            <Button id="back" naming={naming} />
            <Button id="ok" naming={naming} />
          </div>
          <Letters naming={naming} cells={cells} />
        </div>
        <Hints naming={naming} />
      </div>
      <Name naming={naming} touch={false} />
    </>
  );
}
