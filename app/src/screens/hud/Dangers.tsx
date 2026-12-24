import devil from "../../assets/danger.png";
import type { GameEvent, Row } from "../../contract/names";
import { useQuery } from "../../contract/query";
import { useHang } from "./over-field";

const ON: readonly GameEvent[] = ["field.danger"];
const MARK = { width: 32, height: 32 };

function Danger({ mark }: { mark: Row<"field.dangers"> }) {
  return (
    <div className="over-field" style={useHang(mark.x, mark.y, MARK)}>
      <img className="danger" src={devil} />
    </div>
  );
}

/** A mark over each wild monster that would crush the partner. */
export function Dangers() {
  const marks = useQuery("field.dangers", ON) ?? [];
  return marks.map((mark) => <Danger key={mark.slot} mark={mark} />);
}
